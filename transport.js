// Транспорт для двух игроков. Данные игры не отправляются через сервер сигнализации.
const RoomTransport=(()=>{
  'use strict';
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  const newId=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
  const valid=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s);
  const HEARTBEAT=3000,DEAD=21000;

  function open({id,host,onStatus,onMessage}){
    let closed=false,sleeping=false,ready=false,cloud='',secret='',state='';
    let bus=null,peer=null,member=null,local=null,attempt=null,session=newId();
    let lastSeen=0,lastSent=0,nextPeer=0,nextDial=0,nextHello=0,openedAt=0,backoff=1400;
    let interval,startedAt=Date.now(),wasConnected=false,serverReady=false;
    const pending=new Set(),me=newId();
    const alive=()=>!closed&&!sleeping;
    function status(next){
      if(!alive()||state===next)return;
      state=next;
      onStatus(next);
    }
    function idle(){
      if(member||!alive()||state==='busy')return;
      if(wasConnected)return status('lost');
      if(host&&serverReady)return status('waiting');
      if(!serverReady&&(!cloud||!window.Peer||Date.now()-startedAt>8000))return status(bus?'local':'error');
      if(!host&&Date.now()-startedAt>15500)status('error');
    }
    // seq идентифицирует попытку входа. Старые сообщения не влияют на новую партию.
    function tx(link,kind,body){
      if(!link||!link.seq)return false;
      const m={kind,seq:link.seq,source:me,target:link.remote,proof:secret,body};
      try{
        if(link.conn){
          if(!link.conn.open)return false;
          link.conn.send(m);
        }else if(bus)bus.postMessage(m);
        else return false;
        if(link===member)lastSent=Date.now();
        return true;
      }catch{return false;}
    }
    function dispose(link){
      if(!link)return;
      pending.delete(link);
      if(attempt===link)attempt=null;
      if(local===link)local=null;
      clearTimeout(link.lifetime);
      if(link.conn&&!link.closing){
        link.closing=true;
        try{link.conn.close();}catch{}
      }
    }
    function lost(link){
      if(!link||link.closing)return;
      const current=link===member;
      if(current){
        member=null;
        session=newId();
        nextHello=Date.now()+250;
        nextDial=Date.now()+600;
      }
      dispose(link);
      if(!alive()||member)return;
      if(current)status('lost');
      else idle();
    }
    function accept(link){
      member=link;
      lastSeen=lastSent=Date.now();
      wasConnected=true;
      clearTimeout(link.lifetime);
      pending.delete(link);
      for(const other of [...pending])if(!host)dispose(other);
      if(!host&&link!==local)local=null;
      // Приветствие уже передано. Оба канала сохраняют порядок сообщений.
      status('connected');
    }
    function receive(link,m){
      if(!alive()||link.closing||!m||m.proof!==secret||!valid(m.seq)||!valid(m.source))return;
      if(m.source===me||m.target!==me&&!(host&&m.kind==='hello'&&m.target===''))return;
      if(link.remote&&m.source!==link.remote||link.seq&&m.seq!==link.seq)return;
      if(host&&m.kind==='hello'){
        link.remote=m.source;
        link.seq=m.seq;
        if(member&&member!==link){
          tx(link,'busy');
          if(link.conn)setTimeout(()=>dispose(link),600);
          return;
        }
        if(!tx(link,'welcome'))return lost(link);
        if(!member)accept(link);
        return;
      }
      if(!host&&!member&&link.seq===session){
        if(m.kind==='busy'){
          status('busy');
          nextHello=nextDial=Date.now()+6000;
          dispose(link);
          return;
        }
        if(m.kind==='welcome'){
          link.remote=m.source;
          accept(link);
          return;
        }
      }
      if(member!==link)return;
      lastSeen=Date.now();
      if(m.kind==='bye')lost(link);
      else if(m.kind==='ping')tx(link,'pong');
      else if(m.kind==='game'&&m.body&&typeof m.body==='object'&&!Array.isArray(m.body))onMessage(m.body);
    }
    function startBus(){
      try{
        bus=new BroadcastChannel('nardo-tab-v1-'+secret);
        bus.onmessage=({data:m})=>{
          if(!m||m.proof!==secret||m.source===me)return;
          if(host&&m.kind==='hello'){
            const same=member&&!member.conn&&member.remote===m.source&&member.seq===m.seq;
            receive(same?member:{remote:'',seq:''},m);
          }else{
            const link=member||local;
            if(link&&!link.conn)receive(link,m);
          }
        };
      }catch{bus=null;}
    }
    function attach(conn,incoming){
      if(!conn)return;
      if(!alive()||incoming!==host||pending.size>=6){try{conn.close();}catch{}return;}
      const link={conn,remote:'',seq:host?'':session};
      pending.add(link);
      if(!host)attempt=link;
      link.lifetime=setTimeout(()=>lost(link),14500);
      const greet=()=>{if(!host&&!member&&!link.closing&&!tx(link,'hello'))lost(link);};
      conn.on('data',m=>receive(link,m));
      conn.on('close',()=>lost(link));
      conn.on('error',()=>lost(link));
      if(conn.open)greet();else conn.on('open',greet);
    }
    function dropCloud(){
      const previous=peer;
      peer=null;serverReady=false;
      for(const link of [...pending])dispose(link);
      if(previous)try{previous.destroy();}catch{}
    }
    function startPeer(){
      if(!cloud||!window.Peer||peer||!alive())return;
      nextPeer=Date.now()+backoff;
      backoff=Math.min(18000,backoff*2);
      openedAt=Date.now();
      let p;
      try{
        const options={secure:true,debug:0};
        p=host?new window.Peer(cloud,options):new window.Peer(options);
      }catch{idle();return;}
      peer=p;
      p.on('open',()=>{
        if(p!==peer)return;
        serverReady=true;
        backoff=1400;
        if(host&&!member&&state==='busy')status('waiting');
        idle();
        tick();
      });
      p.on('connection',conn=>{
        if(peer!==p||!host){try{conn.close();}catch{}return;}
        attach(conn,true);
      });
      p.on('disconnected',()=>{
        if(p!==peer)return;
        serverReady=false;
        nextPeer=Date.now()+1800;
        idle();
      });
      p.on('close',()=>{
        if(p!==peer)return;
        peer=null;serverReady=false;
        if(member?.conn)lost(member);
        nextPeer=Date.now()+backoff;
        idle();
      });
      p.on('error',err=>{
        if(p!==peer)return;
        if(err?.type==='peer-unavailable'||err?.type==='webrtc'){
          if(attempt)lost(attempt);
          nextDial=Date.now()+3000;
        }else if(err?.type==='unavailable-id'&&host&&!member){
          status('busy');
          nextPeer=Date.now()+6500;
        }
        if(p.destroyed||p.disconnected)serverReady=false;
        idle();
      });
    }
    function tick(){
      if(!alive()||!ready)return;
      const now=Date.now();
      if(member){
        if(now-lastSeen>DEAD){
          tx(member,'bye');lost(member);
        }else if(now-lastSent>=HEARTBEAT&&!tx(member,'ping'))lost(member);
      }
      if(!host&&!member&&bus&&now>=nextHello){
        local ||= {remote:'',seq:session};
        tx(local,'hello');nextHello=now+1800;
      }
      // При игре в соседних вкладках гость может обойтись вообще без WebRTC.
      if(!host&&member&&!member.conn)return;
      if(peer?.destroyed)dropCloud();
      if(peer&&!serverReady&&now>=nextPeer){
        if(peer.disconnected&&member?.conn){
          nextPeer=now+6000;
          try{peer.reconnect();}catch{}
        }else if(!member?.conn&&(peer.disconnected||now-openedAt>=14000))dropCloud();
      }
      if(!peer&&now>=nextPeer)startPeer();
      if(!host&&peer&&serverReady&&!member&&!attempt&&now>=nextDial){
        nextDial=now+3800;
        try{attach(peer.connect(cloud,{reliable:true,serialization:'json'}),false);}catch{}
      }
      idle();
    }
    function start(){
      if(!alive()||!ready)return;
      startedAt=Date.now();nextPeer=nextDial=startedAt+(host?0:300);nextHello=0;
      status('connecting');
      if(!alive())return;
      startBus();
      interval=setInterval(tick,600);
      tick();
    }
    function stop(){
      clearInterval(interval);
      const old=member;
      if(old)tx(old,'bye');
      member=local=null;
      dispose(old);dropCloud();
      if(bus)bus.close();
      bus=null;
    }
    function sleep(){sleeping=true;stop();}
    function wake(){if(!sleeping||closed)return;sleeping=false;session=newId();start();}
    window.addEventListener('pagehide',sleep);
    window.addEventListener('pageshow',wake);
    window.addEventListener('online',tick);
    Promise.resolve().then(async()=>{
      if(!valid(id)){status('error');return;}
      try{
        // Первая половина хеша нужна для PeerServer, вторая — для проверки приглашения.
        const digest=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nardo-v1:'+id))));
        cloud='nardo-'+digest.slice(0,32);
        secret=digest.slice(32);
      }catch{
        // Если Web Crypto недоступен, секрет остаётся только в этой группе вкладок.
        secret=id;
      }
      ready=true;start();
    });
    return {
      send(obj){
        if(!alive()||!member||!obj||typeof obj!=='object'||Array.isArray(obj))return false;
        if(tx(member,'game',obj))return true;
        lost(member);return false;
      },
      close(){
        if(closed)return;
        closed=true;stop();
        window.removeEventListener('pagehide',sleep);
        window.removeEventListener('pageshow',wake);
        window.removeEventListener('online',tick);
      },
      retry(){
        if(!alive()||!ready||member)return;
        dropCloud();session=newId();local=null;
        wasConnected=false;backoff=1400;nextPeer=nextDial=nextHello=0;startedAt=Date.now();
        status('connecting');tick();
      }
    };
  }
  return {newId,open};
})();
