// Контур. All paths use the same local unit. A tile is 100 × 100 and its
// visible centre exactly coincides with the engine's collision centre.
window.CircuitArt=(()=>{
  'use strict';
  const pi=Math.PI,tau=2*pi,N=17,W=N*100,clamp=x=>Math.min(1,Math.max(0,x));
  const sin=Math.sin,cos=Math.cos,cyan='#55f6ff',white='#efffff',ink='#030a20';
  const sheets=new Map(),boards=new WeakMap();
  function surface(w,h=w){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function grad(g,colors){
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  const linear=(c,x,y,u,v,...colors)=>grad(c.createLinearGradient(x,y,u,v),colors);
  const radial=(c,x,y,r,...colors)=>grad(c.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(c,fill,line,w=1){
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke();}
  }
  function poly(c,p,fill,line,w){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(fill)c.closePath();paint(c,fill,line,w);
  }
  function rect(c,x,y,w,h,r,fill,line,width){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(c,fill,line,width);
  }
  function disc(c,x,y,r,fill,line,w){
    c.beginPath();c.arc(x,y,r,0,tau);paint(c,fill,line,w);
  }
  function ring(c,x,y,r,from,to,color,w=2){
    c.beginPath();c.arc(x,y,r,from,to);paint(c,null,color,w);
  }
  function oct(c,x,y,r,k,fill,line,w){
    const m=r-k;
    poly(c,[x-m,y-r,x+m,y-r,x+r,y-m,x+r,y+m,x+m,y+r,x-m,y+r,x-r,y+m,x-r,y-m],fill,line,w);
  }
  function light(c,x,y,r,color,strength=.44){
    c.save();c.globalAlpha*=strength;
    disc(c,x,y,r,radial(c,x,y,r,color,color+'80',color+'23',color+'00'));c.restore();
  }
  function flare(c,x,y,r,color=white){
    light(c,x,y,r*1.4,color,.45);
    poly(c,[x-r,y,x-r*.17,y-r*.14,x,y-r,x+r*.16,y-r*.14,x+r,y,x+r*.15,y+r*.13,x,y+r,x-r*.17,y+r*.13],color);
  }
  const metal=c=>linear(c,-35,-42,33,45,'#d7f0ff','#8398b9','#314974','#14223c','#678cc3');
  function cached(name,draw,pixels=176){
    if(sheets.has(name))return sheets.get(name);
    const el=surface(pixels),c=el.getContext('2d');
    c.setTransform(pixels/128,0,0,pixels/128,pixels/2,pixels/2);
    c.lineJoin='round';c.lineCap='round';draw(c);sheets.set(name,el);return el;
  }
  function stamp(c,key,draw,r=64,pixels=176){
    c.drawImage(cached(key,draw,pixels),-r,-r,r*2,r*2);
  }
  function floor(c){
    c.fillStyle=radial(c,736,655,1260,'#142d52','#092141','#071734','#040b1e');
    c.fillRect(0,0,W,W);
    for(let i=0;i<N*N;i++){
      const x=(i%N)*100,y=Math.floor(i/N)*100,u=(i*41+37)%61;
      rect(c,x+1,y+1,98,98,4,u<28?'#18337117':'#00041316','#00061858',2);
      poly(c,[x+3,y+98,x+3,y+3,x+96,y+3],null,'#6eb8ff12',1.8);
      if(u%3===0){
        c.save();c.translate(x+50,y+50);c.rotate(pi/2*(i%4));
        for(let j=0;j<2;j++)poly(c,[-51,27-j*9,-19,27-j*9,8-j*9,-j*9,23,-j*9],null,'#6aaaff18',2);
        disc(c,24,0,4,'#335b884d');c.restore();
      }
      if(u%8===0)for(let j=0;j<3;j++)rect(c,x+16,y+16+j*6,27,3,1,'#010b20a3');
      if(u%4===0)disc(c,x,y,2.4,'#529ad661');
    }
    for(const [x,y,t] of [[120,260,'#1441cd'],[1680,1270,'#371990'],[802,1600,'#177991']])light(c,x,y,660,t,.21);
  }
  function wall(c,id,links){
    // Recessed cables, interlocking bulkheads and two distinct breakable seams.
    const [n,e,s,w]=links,x=w?-51:-47,y=n?-51:-47;
    const rw=(e?51:47)-x,rh=(s?51:42)-y;
    rect(c,x,y+7,rw,rh,6,'#010919');
    if(!s){
      rect(c,x,y+9,rw,rh,6,linear(c,0,31,0,51,'#293b62','#122343','#060d20'));
      poly(c,[-36,47,37,47],null,'#3673ac',1.4);
    }
    rect(c,x,y,rw,rh,6,linear(c,-31,-50,20,45,'#6589b7','#254672','#162e50','#416aa1'),'#050e24',2);
    rect(c,x+4,y+4,rw-8,rh-9,4,linear(c,-29,-52,17,40,'#405f87','#273f65','#192d52'),'#7fa7d846',1.5);
    rect(c,x+8,y+7,rw-16,3,1.4,'#bde6ff37');
    if(!n)rect(c,x+13,y+1,rw-26,3,1.5,'#adcfff9c');
    if(!w)rect(c,x+2,y+11,2,rh-19,1,'#9bdeff5d');
    const vertical=n&&s&&!w&&!e;
    if(vertical||w&&e&&!n&&!s){
      c.save();if(vertical)c.rotate(pi/2);
      for(const r of [-1,1]){
        rect(c,-28,r*22-3,56,6,2,'#0c1d38');
        rect(c,-27,r*22+3,54,1.8,1,'#a8cdff35');
      }
      if(id%3===0){
        rect(c,-22,-5,44,10,3,'#081833');
        rect(c,-15,-2,30,3,1,'#5bbfff');
        light(c,0,0,28,'#20a8fe',.23);
      }
      c.restore();
    }else if(id%3===0){
      oct(c,0,-1,26,10,'#101e3a','#5885b3',1.5);
      oct(c,0,-3,19,7,'#253c64','#0b1c3e',2);
      disc(c,0,-3,8,'#0a1c36','#3c5a81',2);disc(c,0,-3,4,'#6bafe6');
    }else{
      for(let j=-1;j<=1;j++){
        rect(c,-23,j*11-6,46,6,3,'#101f3a');
        rect(c,-22,j*11,44,1.8,1,'#93b7d534');
      }
    }
    for(const dx of [-1,1])for(const dy of [-1,1]){
      disc(c,dx*34,dy*30-2,3.8,'#10203e');disc(c,dx*34-.6,dy*30-3,2,'#6483a9');
    }
  }
  function crate(c){
    oct(c,0,5,45,10,'#291729','#0d0b1b',3);
    oct(c,0,-3,45,10,linear(c,-37,-43,26,47,'#ffa04c','#a55b38','#60343e'),'#301829',2);
    oct(c,0,-3,38,10,linear(c,0,-42,0,34,'#744134','#41263b'),'#ffbb7459',2);
    for(let j=0;j<4;j++){
      c.save();c.translate(0,-3);c.rotate(j*pi/2);
      poly(c,[-34,-33,-17,-33,0,-15,17,-33,34,-33,7,-5,-7,-5],
        linear(c,-31,-33,29,-5,'#ffb566','#a45a39','#e18240'),'#361c27',2.2);
      poly(c,[-32,-32,-18,-32,-6,-19],null,'#ffd7a3a6',2);
      disc(c,-33,-33,4,'#361626');disc(c,-34,-34,2,'#ffcf85');c.restore();
    }
    oct(c,0,-3,14,5,'#291e2a','#bc6934',2);
    poly(c,[-5,-12,7,-12,1,-4,8,-4,-5,8,-2,-1,-9,-1],'#ffbc50');
    light(c,0,-3,26,'#ff7b13',.33);
  }
  function stage(c,g,q){
    const rows=g.grid.map(row=>typeof row==='string'?row:row.join(''));
    const size=c.canvas.width,key=rows.join('').replace(/\*/g,'.');
    let cache=boards.get(c.canvas);
    if(cache?.key===key&&cache.size===size&&cache.q===q)return cache.el;
    const el=cache?.el||surface(size);
    if(el.width!==size)el.width=el.height=size;
    const p=el.getContext('2d');
    p.setTransform(size/W,0,0,size/W,0,0);p.lineJoin='round';p.lineCap='round';floor(p);
    for(let i=0;i<N*N;i++){
      const x=i%N,y=(i/N)|0;
      if(rows[y][x]!=='#'&&rows[y][x]!=='+')continue;
      rect(p,x*100-4,y*100+11,108,102,12,'#00041694');
      if(q!=='eco')rect(p,x*100-9,y*100+9,118,112,14,'#03041d48');
    }
    for(let j=0;j<N*N;j++){
      const x=j%N,y=(j/N)|0,b=rows[y][x];
      if(b!=='#'&&b!=='+')continue;
      p.save();p.translate(100*x+50,100*y+50);
      if(b==='+')stamp(p,'crate',crate);
      else wall(p,j,[rows[y-1]?.[x],rows[y][x+1],rows[y+1]?.[x],rows[y][x-1]].map(v=>v==='#'));
      p.restore();
    }
    p.strokeStyle='#6fc1ff49';p.lineWidth=4;p.strokeRect(2,2,W-4,W-4);
    boards.set(c.canvas,{key,size,q,el});return el;
  }
  const palettes=[
    ['#ccfdff','#78faff','#20c1ff','#2388ff','#1850d7','#182485','#189aff'],
    ['#ffffff','#ebffff','#b0e8ff','#79b6ff','#7893eb','#313f9d','#bddaff'],
    ['#fff8ff','#ffc9ff','#cd7bff','#963dff','#5822c1','#380c9d','#922cff']
  ];
  function crystal(c,i){
    const a=palettes[i];
    light(c,0,0,62,a[6],.54);
    const edge=[0,-32,23,-12,20,11,0,32,-20,11,-23,-12];
    poly(c,edge,a[4],a[1],1.3);
    for(const [k,p] of [
      [0,[0,-32,-7,-13,-23,-12]],[1,[0,-32,7,-13,-7,-13]],[2,[0,-32,23,-12,7,-13]],
      [2,[-23,-12,-7,-13,-12,4]],[4,[7,-13,23,-12,12,4]],[5,[23,-12,20,11,12,4]],
      [3,[-23,-12,-12,4,-20,11]],[4,[-20,11,-12,4,0,32]],[3,[-12,4,12,4,0,32]],
      [5,[12,4,20,11,0,32]],[0,[-7,-13,7,-13,-12,4]],[1,[-12,4,7,-13,12,4]],
      [2,[-12,4,3,9,0,32]]
    ])poly(c,p,a[k],a[k],.8);
    poly(c,edge,null,a[1],1.3);poly(c,[-21,-12,-6,-13,6,-13,12,4,0,32],null,'#ffffffaa',1.5);
    flare(c,-9,-12,7);
  }
  // The cut has parallel sides, exactly 2R/45 apart. The inner and outer
  // arcs share a centre even while the player changes heading.
  function sign(c){
    const R=42,H=2*R/9,gap=R/45,u=Math.asin(gap/R),v=Math.asin(gap/H);
    c.save();c.beginPath();c.arc(0,0,R,u,tau-u);
    c.arc(0,0,H,tau-v,v,true);c.closePath();c.clip();
    const sapphire=radial(c,-15,-19,68,'#77faff','#1ec5ff','#007bff','#0759ec','#002893');
    c.fillStyle=sapphire;c.fillRect(-R,-R,2*R,2*R);
    for(let i=0;i<24;i++){
      const a=i*tau/24,b=a+tau/24;
      poly(c,[cos(a)*15,sin(a)*15,cos(a)*34,sin(a)*34,cos(b)*34,sin(b)*34],
        i%3?'#ececff0e':'#070da011');
    }
    disc(c,0,0,39,null,linear(c,-20,-37,17,39,'#f8ffff','#46e7ff','#0188ff','#092d93','#37bcff'),6);
    disc(c,0,0,35,null,'#001c981f',1.5);
    disc(c,0,0,H+2,null,linear(c,0,-11,0,12,'#001468','#0747d4','#a0fdff'),4.6);
    disc(c,0,0,R-.9,null,'#adffff',1.8);
    ring(c,0,0,37,3.72,4.52,'#ffffffd2',2);
    ring(c,0,0,30,3.91,4.34,'#ffffff72',2.8);
    poly(c,[H,-gap,R,-gap],null,'#001650',2.6);
    poly(c,[H,gap,R,gap],null,white,2.5);
    c.restore();
  }
  function patrol(c,type){
    const steel=metal(c),plate=linear(c,-13,-43,27,40,'#ffb35e','#ff4e28','#e81a22','#7e0b28','#ff5e2a');
    const coal=linear(c,-18,-41,24,46,'#664354','#291e39','#100d20','#552b40');
    disc(c,0,1,29,coal,'#070720',6);
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      if(type==='scout'){
        poly(c,[-43,7,-46,37,8,24,42,0,-13,0],plate,ink,4);
        poly(c,[-45,36,-21,12,16,15,-9,24],coal,'#ff7134',2);
        poly(c,[-33,31,-16,16,6,16,-24,24],'#ff4421');
        poly(c,[-39,32,-14,18,0,18],null,'#ffdb78',1.8);
      }else if(type==='guard'){
        poly(c,[-35,3,-41,28,-15,43,20,41,44,21,45,0],steel,ink,4);
        poly(c,[-31,22,-9,37,17,34,37,17,39,0,-22,0],plate,ink,3);
        poly(c,[19,3,20,21,33,32,49,22,47,0],plate,ink,4);
        poly(c,[26,3,26,18,35,23,42,17],null,'#ffbd42',3);
        for(let i=0;i<3;i++)rect(c,-23+i*10,26,6,9,2,ink);
      }else if(type==='siege'){
        rect(c,-43,13,85,32,8,coal,ink,4);
        for(let i=0;i<6;i++)rect(c,-39+13*i,32,10,10,2,steel,ink,1);
        rect(c,-32,14,66,21,6,plate,'#772133',3);
        poly(c,[-27,29,-17,32,20,32,28,21],null,'#ffad57',2.4);
        rect(c,14,0,26,21,5,coal,ink,2);
        rect(c,27,5,8,14,2,'#ff5325','#ffbd5a',1.7);
      }else{
        poly(c,[-36,4,-42,25,-25,38,10,41,36,26,41,13,23,18,10,14,2,0],plate,ink,4);
        poly(c,[-40,23,-23,27,-16,12,-27,4],coal,'#ffa237',1.8);
        poly(c,[-15,33,6,34,30,23],null,'#ffbe53',3);
        poly(c,[6,19,32,12,25,26,9,30],coal);
      }
      c.restore();
    }
    const r=type==='scout'?18:type==='siege'?24:21;
    oct(c,-2,0,r+6,10,coal,ink,2);
    disc(c,-2,0,r,steel,ink,2);
    disc(c,-2,0,r-3,'#370e25','#920b25',3);
    disc(c,-2,0,r-6,radial(c,2,0,r,'#ffffcd','#ffb10b','#ff2713','#870325'));
    poly(c,[2,-10,11,0,2,10,-4,0],'#fffab9');
    light(c,0,0,r*1.6,'#ff4312',.34);
    ring(c,-2,0,r-5,pi*.96,pi*1.46,'#fff3c9',2);
    if(type==='hunter'||type==='scout')poly(c,[16,-8,32,-4,41,0,32,4,16,8],plate,ink,2);
  }
  function basePlate(c){
    const trim=metal(c);
    oct(c,0,4,46,16,'#050b1e','#03071c',4);
    oct(c,0,0,46,16,trim,'#000212',2.4);
    oct(c,0,0,43,15,'#152343','#162443',2);
    for(let i=0;i<4;i++){
      c.save();c.rotate(i*pi/2);
      poly(c,[-32,-32,-20,-45,20,-45,32,-32,24,-19,-24,-19],trim,ink,3);
      rect(c,-19,-42,38,9,4,'#0a1a33');
      rect(c,-13,-40,26,4,1,cyan);
      c.restore();
    }
    disc(c,0,0,36,'#031427','#558fad',3);
    disc(c,0,0,27,trim,ink,2);
    disc(c,0,0,23,radial(c,0,-5,27,'#f9ffff','#b6fffa','#10ffe3','#007095'),'#08284f',2);
    poly(c,[0,-17,15,-9,12,7,0,17,-12,7,-15,-9],'#005679','#f4ffff',2.5);
    poly(c,[0,-12,10,-6,9,3,0,10,-8,3,-10,-6],white);
    poly(c,[0,-12,10,-6,9,3,0,10],'#00eedc');
  }
  function shield(c,t,r){
    const outline=radial(c,0,0,r,'#40dfff02','#00d9ff09','#33dfff13','#8affff66');
    disc(c,0,0,r,outline,cyan,2.4);
    ring(c,0,0,r-3,t,t+1.39,white,2);
    ring(c,0,0,r-3,pi+t,pi+t+1.39,white,2);
  }
  function base(c,b,t){
    const low=b.hp<=1,accent=low?'#ff3e27':'#15ffe7';
    light(c,0,0,95,accent,.41);
    stamp(c,'home',basePlate);
    for(let i=0;i<b.maxHp;i++){
      const a=i*tau/b.maxHp-pi/2;
      ring(c,0,0,31.8,a+.101,a+tau/b.maxHp-.101,i<b.hp?accent:'#314466',4);
    }
    light(c,0,0,46,accent,.24+.11*sin(t*4));
    if(b.shield>0)shield(c,-t*1.2,54);
    if(low)ring(c,0,0,49,0,tau,'#ff653a',2+sin(t*5));
  }
  const boosts={shield:'#23e7ff',repair:'#44ee97',speed:'#faff52',power:'#ff54dc'};
  function bonus(c,type){
    const color=boosts[type]||cyan;
    light(c,0,0,63,color,.48);
    oct(c,0,3,30,15,'#030f22','#050c2c',5);
    oct(c,0,0,30,15,linear(c,-21,-21,20,29,white,color,'#233776'));
    oct(c,0,0,25,12,linear(c,0,-24,0,23,'#264062','#081b32'),ink,2);
    if(type==='repair'){
      rect(c,-6,-18,12,36,3,color);rect(c,-18,-6,36,12,3,color);
    }else if(type==='shield'){
      poly(c,[0,-18,17,-12,14,6,0,19,-14,6,-17,-12],color);
      poly(c,[0,-12,11,-8,9,4,0,12],'#0676b6');
    }else if(type==='speed'){
      for(const x of [-14,3])poly(c,[x,-14,x+11,0,x,14],null,color,7);
    }else poly(c,[2,-19,-16,4,-2,4,-6,20,15,-5,3,-5,10,-19],color);
    ring(c,0,0,34,pi*1.13,pi*1.54,white,2);
  }
  function portal(c,p,t){
    const k=clamp(1-p.ttl/1.5);
    light(c,0,0,84,'#ff3f1b',.48);
    disc(c,0,0,33,'#380d2ba0','#f4553d',3);
    ring(c,0,0,39,-pi/2,-pi/2+tau*k,'#ffcb64',5);
    for(let j=0;j<4;j++){
      const a=t*3+j*pi/2;
      ring(c,0,0,23,a,a+.92,'#ff9944',3);
    }
    rect(c,-3,-14,6,18,3,'#ffe9a8');disc(c,0,11,3.8,'#ffe9a8');
  }
  function actor(c,p,t,hero,fx){
    const a=Math.atan2(p.dy||0,p.dx||0),stun=p.stun>0;
    const glow=hero?(p.power>0?'#ff65ec':'#0088ff'):(stun?'#88caff':'#ff2b0d');
    if(fx){
      c.save();c.translate(2,12);c.scale(1,.79);light(c,0,0,61,'#000213',.97);c.restore();
      light(c,0,0,82,glow,p.windup>0?.83:.44);
    }
    c.save();c.rotate(a);
    if(p.moving&&fx){
      for(const dy of [-1,1]){
        const len=(hero&&p.speedBoost>0?81:53)+8*sin(t*20);
        poly(c,[-27,dy*9,-len,dy*18,-25,dy*24],linear(c,-29,0,-len,0,hero?cyan:'#ffcf29',glow,glow+'00'));
        if(hero)poly(c,[-33,dy*25,-len*.89,dy*26],null,'#c8ffff9a',1.8);
      }
    }
    if(hero){
      if(p.invulnerable>0)c.globalAlpha=.73+.23*sin(t*17);
      stamp(c,'player',sign,64,256);
      if(p.cooldown>0){
        ring(c,0,0,46,-pi/2,-pi/2+tau*clamp(1-p.cooldown/p.pulseCD),cyan,2.9);
      }else if(p.charge>0){
        for(const y of [-1,1])ring(c,0,0,46,y*.43-.29,y*.43+.29,p.power>0?'#ffb4fa':cyan,2.4);
      }
      if(p.shield>0)shield(c,t*1.15,51);
    }else{
      stamp(c,'enemy-'+p.type,k=>patrol(k,p.type),p.type==='scout'?57:64);
      if(p.windup>0){
        ring(c,0,0,48,0,tau,'#ffac29',2.5);
        light(c,10,0,43,'#ff401d',.56+.13*sin(t*15));
      }
      if(stun){
        disc(c,0,0,39,'#47d5ff60');shield(c,-t,44);
      }
    }
    c.restore();
    if(!hero&&p.maxHp>1){
      for(let j=0;j<p.maxHp;j++)rect(c,-20+j*21,-46,18,6,2,j<p.hp?'#ffd06a':'#562335',ink,2);
    }
  }
  function ray(c,r,fx){
    const p=[r.x*100,r.y*100,r.x2*100,r.y2*100];
    c.save();
    const k=clamp(r.age/r.duration);
    c.globalAlpha=clamp(1-k*k);
    if(fx){
      poly(c,p,null,'#455cff42',46-24*k);
      poly(c,p,null,'#1294ff9c',28-14*k);
    }
    poly(c,p,null,'#44e9ff',16-9*k);poly(c,p,null,white,8-5*k);
    if(fx)flare(c,p[2],p[3],21*(1-k));
    c.restore();
  }
  const accents={hit:'#ffab3d',damage:'#ff3b18',kill:'#ff5919',break:'#ff8d32',
    shield:'#10e6ff',pulse:'#22bcff',spawn:'#ff366b',collect:'#74daff',bonus:'#55ffbd',clear:'#c594ff'};
  function effect(c,f,t){
    const age=clamp(f.age/f.duration);
    if(age>=1)return;
    const color=accents[f.type]||cyan;
    const size=f.type==='clear'?375:f.type==='pulse'?124:f.type==='kill'?88:f.type==='collect'?56:67;
    const q=1-age,w=size*(1-q*q);
    const outward=f.type!=='spawn';
    c.save();c.translate(f.x*100,f.y*100);c.globalAlpha=q;
    light(c,0,0,size*.9,color,.61);
    ring(c,0,0,3+(outward?w:size-w),0,tau,color,2+5*q);
    const n=f.type==='clear'?36:14;
    for(let j=0;j<n;j++){
      const a=tau*(j+.45*sin(j*91.7))/n;
      const r=(outward?w:size-w)*(.6+.65*Math.abs(sin(j*34.8)));
      const x=cos(a)*r,y=sin(a)*r+(f.type==='collect'?-16*age:0);
      if(f.type==='break'||f.type==='kill'){
        c.save();c.translate(x,y);c.rotate(a+age*7);c.scale(q,q);
        poly(c,[-7,-1,2,-5,9,0,1,6],j%2?color:'#ffd784');
        c.restore();
      }else poly(c,[x*.74,y*.74,x,y],null,j%3?color:white,1+3*q);
      if(j%4===0)flare(c,x,y,9*q);
    }
    c.restore();
  }
  function draw(c,g,timeMs=0,options={}){
    const t=options.motion===false?0:timeMs*.001;
    const fx=options.effects!==false&&options.quality!=='eco';
    const animate=fx&&options.motion!==false;
    c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/W,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineJoin='round';c.lineCap='round';
    c.imageSmoothingEnabled=true;
    c.drawImage(stage(c,g,options.quality),0,0,W,W);
    const at=(p,fn)=>{c.save();c.translate(p.x*100,p.y*100);fn();c.restore();};
    if(animate&&options.quality==='ultra'){
      for(let j=0;j<26;j++){
        const x=(j*411+t*11)%W,y=(j*641+t*18)%W;
        if(g.grid[Math.floor(y/100)]?.[Math.floor(x/100)]==='.')disc(c,x,y,1.9,'#94d4ff70');
      }
    }
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(g.grid[y][x]!=='*')continue;
      const i=(x*7+y*13+x*y+g.level)%3,k=x*.7+y*1.6;
      c.save();c.translate(x*100+50,y*100+50);
      if(fx){
        c.save();c.translate(0,27);c.scale(1,.31);
        light(c,0,0,42,palettes[i][6],.44);c.restore();
      }
      if(animate)c.translate(0,3.8*sin(t*2.9+k));
      stamp(c,'g'+i,k=>crystal(k,i));
      const blink=sin(t*2.16+k);
      if(animate&&blink>.87)flare(c,-9,-12,14*(blink-.87)/.13);
      c.restore();
    }
    for(const p of g.bonuses||[])at(p,()=>{
      if(animate)c.translate(0,3*sin(t*3+p.x));
      if(p.ttl<4)c.globalAlpha=.77+.23*sin(t*9);
      stamp(c,'bonus'+p.type,k=>bonus(k,p.type));
    });
    for(const p of g.portals||[])at(p,()=>portal(c,p,t));
    at(g.base,()=>base(c,g.base,t));
    for(const p of g.enemies)at(p,()=>actor(c,p,t,false,fx));
    for(const r of g.rays||[])ray(c,r,fx);
    if(animate)for(const f of g.fx||[])effect(c,f,t);
    at(g.player,()=>actor(c,g.player,t,true,fx));
    c.restore();
  }
  function icon(c,type,timeMs=0){
    const t=timeMs*.001;
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.translate(c.canvas.width/2,c.canvas.height/2);c.scale(c.canvas.width/108,c.canvas.height/108);
    c.lineJoin='round';c.lineCap='round';
    if(type==='player')stamp(c,'player',sign,73,256);
    if(type==='enemy'){
      c.rotate(-.27);stamp(c,'enemy-hunter',k=>patrol(k,'hunter'),70);
    }
    if(type==='base')base(c,{hp:5,maxHp:5},t);
    if(type==='crystal'){
      stamp(c,'g2',k=>crystal(k,2),90);
      flare(c,-14,-18,11+3*sin(t*4));
    }
    c.restore();
  }
  return {draw,icon};
})();
