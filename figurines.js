// Every visible piece keeps its own original keyboard and pointer target. One GPU context
// draws all the meshes. Reuse an identical pose for repeated pawns and unchanged turns.
const Figurines=(()=>{
  'use strict';
  const root=document.documentElement;
  const poses=new Map(),thumbs=new Map(),cards=new Set();
  const element=()=>document.createElement('canvas');
  let waiting=0;
  function paint(node,small=false){
    const white=node.classList.contains('side0'),s=white?0:1,t=node.dataset.man;
    const owner=small?node.closest('[data-skin]'):node.closest('.fitting')||root;
    const army=small?owner.dataset.skin:owner.dataset[white?'white':'black'];
    if(!army||!t)return;
    const onboard=!!node.closest('#board');
    const card=node.closest('[data-camera-id]');
    const angle=card?.dataset.cameraId||(onboard?root.dataset.camera:'tilt');
    // The camera is lower at the far end of the tilted table.
    const rank=onboard?Number(node.closest('.sq')?.className.match(/\brow(\d)/)?.[1]||0):3;
    const tilt=angle==='player'?12+rank:angle==='top'?27:16+rank;
    const yaw=Number(root.dataset.turnAngle||0)+(t==='n'?18:12)*(white?1:-1);
    const selected=onboard&&node.parentElement.classList.contains('selected');
    const heading=small?(white?12:-12):yaw+(selected?(white?14:-14):0);
    const model=small||owner!==root||typeof Forge==='undefined'?army:Forge.resolve(army,t,s);
    const size=small?92:({eco:136,high:208,ultra:288})[root.dataset.quality]||208;
    const key=[model.id||model,t,s,heading,tilt,size].join('.');
    let out=node.querySelector('canvas');
    if(out&&out.dataset.pose===key)return;
    const cache=small?thumbs:poses;
    let picture=cache.get(key);
    if(!picture){
      picture=element();Sculpt3D.draw(picture,model,t,s,heading,tilt,size);
      if(cache.size>=(small?240:58))cache.delete(cache.keys().next().value);
      cache.set(key,picture);
    }
    if(!out){out=element();out.width=out.height=size;out.setAttribute('aria-hidden','true');}
    if(out.width!==size)out.width=out.height=size;
    const ctx=out.getContext('2d');
    ctx.clearRect(0,0,size,size);ctx.drawImage(picture,0,0,size,size);
    out.dataset.pose=key;
    if(!out.parentNode)node.append(out);
    node.classList.add('sculpted');
  }
  // A wardrobe preview can use a different renderer until the user applies it.
  function flat(element){
    const preview=element.closest('.wardrobe')?.dataset.preview;
    return (preview||root.dataset.models)==='flat';
  }
  function block(container){
    if(flat(container))return;
    for(const node of container.querySelectorAll('.piece[data-man]')){
      if(!node.closest('[hidden],.sampleArt'))paint(node);
    }
  }
  function drain(){
    waiting=0;
    const start=performance.now();
    for(const card of cards){
      if(card.isConnected&&card.closest('dialog[open]')&&!flat(card)){
        for(const node of card.querySelectorAll('.piece[data-man]'))paint(node,true);
      }
      cards.delete(card);
      if(performance.now()-start>10)break;
    }
    if(cards.size)waiting=requestAnimationFrame(drain);
  }
  function enqueue(card){
    cards.add(card);
    if(!waiting)waiting=requestAnimationFrame(drain);
  }
  const lazy=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const item of entries){
      if(item.isIntersecting)enqueue(item.target);else cards.delete(item.target);
    }
  },{rootMargin:'70px'}):null;
  function watchCards(container){
    lazy?.disconnect();cards.clear();
    if(flat(container))return;
    for(const card of container.querySelectorAll('.sampleArt')){
      if(lazy)lazy.observe(card);else enqueue(card);
    }
  }
  function updateBoard(){
    const main=document.querySelector('main');
    if(main)block(main);
  }
  function mount(){
    // The game rebuilds buttons on every move. Paint the new cells, captured pieces,
    // settings and transient capture fragments before the next browser frame.
    const changes=new MutationObserver(records=>{
      let board=false,menu=false;
      for(const r of records){
        if(r.type==='attributes'){if(r.oldValue!==root.getAttribute(r.attributeName))board=true;continue;}
        for(const el of r.addedNodes){
          if(el.nodeType!==1||el.tagName==='CANVAS')continue;
          if(el.matches('.piece[data-man],.sq,.rail,.departing'))board=true;
          else if(el.matches('.trophy,.duelArt,.cameraGrid'))menu=true;
        }
      }
      if(board)updateBoard();
      if(menu)block(document.getElementById('modalBody'));
    });
    changes.observe(document.body,{subtree:true,childList:true});
    changes.observe(root,{attributes:true,attributeOldValue:true,attributeFilter:['data-camera','data-white','data-black','data-models','data-turn-angle','data-quality']});
    document.getElementById('modal').addEventListener('close',()=>{lazy?.disconnect();cards.clear();});
    updateBoard();
  }
  const types='prnbqk';
  function markup(){
    return '<div class="exhibit" hidden>'+
      '<div class="exhibitHead"><div class="viewSide" role="group" aria-label="Цвет фигуры">'+
      '<button data-team="0" aria-pressed="true">Белые</button><button data-team="1" aria-pressed="false">Чёрные</button></div>'+
      '<button class="homePose" aria-label="Вернуть исходный ракурс" title="Вернуть исходный ракурс">'+Art.icon('undo')+'</button></div>'+
      '<div class="spinRoom"><canvas class="turntable" width="600" height="600" tabindex="0" aria-label="Вращайте модель мышью, пальцем или стрелками"></canvas></div>'+
      '<div class="spinFooter"><button class="prevMan" aria-label="Предыдущая фигура">'+Art.icon('arrow')+'</button>'+
      '<div><b aria-live="polite"></b><small>Потяните, чтобы вращать</small></div>'+
      '<button class="nextMan" aria-label="Следующая фигура">'+Art.icon('arrow')+'</button></div></div>';
  }
  function viewer(host){
    const room=host.querySelector('.exhibit'),spin=room.querySelector('.turntable');
    const teams=room.querySelectorAll('[data-team]');
    let type='n',side=0,yaw=22,angle=16,drag=null,frame=0,last=null;
    function draw(){
      frame=0;
      if(room.hidden||!room.isConnected)return;
      const army=host.dataset[side?'black':'white'];
      if(!army)return;
      const key=[army,type,side,yaw,angle,!!drag].join(':');
      if(last===key)return;
      Sculpt3D.draw(spin,army,type,side,yaw,angle,drag?400:600,true);
      last=key;
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function show(t=type,s=side){
      type=t;side=s;
      const name=Game.typeNames[t];
      room.querySelector('.spinFooter b').textContent=name;
      spin.setAttribute('aria-label',name+' · '+(side?'Чёрные':'Белые')+'. Вращайте мышью, пальцем или стрелками.');
      for(const b of teams)b.setAttribute('aria-pressed',String(Number(b.dataset.team)===side));
      schedule();
    }
    const reset=()=>{yaw=22;angle=16;schedule();};
    const orbit=(x,y)=>{yaw=(yaw+x)%360;angle=Math.max(-8,Math.min(68,angle+y));schedule();};
    spin.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      spin.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,ratio:260/Math.max(150,spin.getBoundingClientRect().width)};
    };
    spin.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      orbit((e.clientX-drag.x)*drag.ratio,(e.clientY-drag.y)*drag.ratio*.44);
      drag.x=e.clientX;drag.y=e.clientY;
    };
    spin.onlostpointercapture=spin.onpointerup=spin.onpointercancel=e=>{
      if(drag?.id===e.pointerId){drag=null;schedule();}
    };
    spin.onkeydown=e=>{
      const delta={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];
      if(delta){e.preventDefault();orbit(...delta);}
      if(e.key==='Home'){e.preventDefault();reset();}
    };
    spin.ondblclick=reset;
    for(const b of teams)b.onclick=()=>show(type,Number(b.dataset.team));
    room.querySelector('.homePose').onclick=reset;
    room.querySelector('.prevMan').onclick=()=>show(types[(types.indexOf(type)+5)%6]);
    room.querySelector('.nextMan').onclick=()=>show(types[(types.indexOf(type)+1)%6]);
    return {show,reset,hide:()=>{room.hidden=true;},open:(t,s)=>{room.hidden=false;show(t,s);}};
  }
  return {mount,block,watchCards,markup,viewer};
})();
