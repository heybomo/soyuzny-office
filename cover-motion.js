// Transparent artwork in each original poster's coordinate space. Nothing moves the UI.
window.catalogMotion=(()=>{
  'use strict';
  const {sin,cos,PI}=Math;
  const pulse=x=>.5+.5*sin(x);
  function light(c,x,y,r,color,strength){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;
    c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function glint(c,x,y,r,t,color){
    const brightness=pulse(t)**6;
    if(brightness<.01)return;
    c.save();c.translate(x,y);c.globalAlpha*=brightness;
    light(c,0,0,r*1.65,color,.76);
    c.rotate(.28*sin(t+.7));c.fillStyle='#fff';
    c.beginPath();c.moveTo(r,0);
    for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,0,r);c.rotate(PI/2)}
    c.fill();c.restore();
  }
  function gallop(c,t){
    // Three swifts pass above the distant town. Fade into the treeline.
    const u=((t+2.7)%12)/12;
    light(c,389,188,95,'#ffeaa7',.18+.26*pulse(t*1.4));
    c.save();c.globalAlpha=.78*sin(PI*u)**2;
    c.strokeStyle='#4b2c21';c.lineWidth=1.65;c.lineCap='round';
    for(let i=0;i<3;i++){
      const x=263+253*u-17*i, y=145-44*u+7*sin(6*u+i)+[0,-11,5][i];
      const tip=1.3+3.4*sin(9.7*t+i*2);
      c.beginPath();c.moveTo(x-6,y-tip);c.quadraticCurveTo(x-3,y-3,x,y);
      c.quadraticCurveTo(x+2,y-3,x+5,y-tip);c.stroke();
    }
    c.restore();
    for(let i=0;i<22;i++){
      const v=(i*.382+t*(.16+.014*(i%4)))%1;
      const x=315+(i*137)%183+13*v,y=411-(29+(i%6)*5)*v;
      c.globalAlpha=.7*sin(PI*v);
      c.fillStyle='#ffe69c';c.beginPath();c.arc(x,y,1+i%3*.55,0,2*PI);c.fill();
    }
    c.globalAlpha=1;
    glint(c,246,284,11,t*1.34+.5,'#ffb346');
    glint(c,650,327,16,t*1.1-1,'#ffcc6d');
    glint(c,524,186,10,t*1.76+2,'#ffdf95');
  }
  function farm(c,t){
    light(c,744,2,117,'#fffba5',.28*pulse(t*1.6));
    glint(c,343,19,21,t*1.93,'#fff9aa');
    glint(c,705,76,15,t*1.76-2,'#ffe998');
    glint(c,481,321,11,t*1.34+2.1,'#ffb131');
    glint(c,562,335,11,t*1.34+.7,'#ffb131');
    // Two butterflies weave between the fence and the daisies.
    for(let i=0;i<2;i++){
      const a=t*(i ? .86 : .67)+i*2;
      c.save();c.translate(103+57*sin(a)+i*17,307+28*cos(1.7*a)+8*sin(3*a)-61*i);
      c.rotate(.43*sin(1.93*a)+.3);c.scale(i ? .69 : 1,i ? .69 : 1);
      const flap=.16+.84*pulse(19*t+i);
      for(const side of [-1,1]){
        c.save();c.scale(side*flap,1);
        c.strokeStyle=i?'#9c4622':'#285063';c.lineWidth=1.35;
        c.fillStyle=i?'#ffbf2e':'#47daff';
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(14,-21,18,-6,8,1);
        c.bezierCurveTo(13,10,3,11,0,1);c.fill();c.stroke();
        c.fillStyle='#fffcd3';c.beginPath();c.ellipse(9,-6,2,3,.52,0,2*PI);c.fill();
        c.restore();
      }
      c.fillStyle='#66321c';c.beginPath();c.ellipse(0,1,1.4,6,0,0,2*PI);c.fill();
      c.restore();
    }
  }
  function chess(c,t){
    // Follow the two painted orbital paths with a short tapered tail.
    for(let side=0;side<2;side++){
      const s=(t*.245+.52*side)%1;
      if(s>.72)continue;
      c.save();
      const p=side?[[605,161],[825,245],[674,335],[422,401]]:
                   [[166,168],[-48,281],[98,336],[365,401]];
      const color=side?'#f676ff':'#22ffff';
      for(let i=12;i>=0;i--){
        const v=Math.max(0,s/.72-i*.009),w=1-v;
        const pos=k=>p[0][k]*w*w*w+3*p[1][k]*w*w*v+3*p[2][k]*w*v*v+p[3][k]*v*v*v;
        const x=pos(0),y=pos(1);
        c.globalAlpha=(1-i/13)*sin(PI*s/.72);
        light(c,x,y,15,color,.75);
        c.fillStyle='#fff';c.beginPath();c.arc(x,y,5-i*.32,0,PI*2);c.fill();
      }
      c.restore();
    }
    glint(c,395,112,37,1.79*t,'#2dddff');
    glint(c,616,222,22,1.35*t+3.3,'#ea9fff');
    glint(c,341,331,15,t*1.71+1,'#d392ff');
    glint(c,229,50,16,t*1.34+3,'#85eeff');
    light(c,414,326,52,'#63ddff',.27*pulse(t*1.97));
  }
  const scenes={
    office:[320,180,window.officeHighlights],gallop:[768,433,gallop],
    farm:[768,432,farm],chess:[768,512,chess],gems:[1280,720,null],
    kontur:[1280,720,window.konturHighlights]
  };

  // One clock for the visible covers. Inactive slides retain the original artwork.
  return (button,paused,onChange)=>{
    if(!('IntersectionObserver' in window))return ()=>{};
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const layers=new Map(),active=new Set(),atlas=new Image();
    let frame=0,last=0,time=0;
    function tick(now){
      if(!last||now-last>=32){
        if(last)time+=Math.min(80,now-last)/1000;
        last=now;
        for(const entry of active){
          if(now<entry.next)continue;
          entry.draw(time);
          entry.next=now+entry.interval;
        }
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      const modal=document.querySelector('dialog[open]');
      const stopped=paused||reduce.matches||document.hidden;
      button.hidden=reduce.matches;
      button.dataset.paused=String(paused);
      button.title=paused?'Включить анимацию обложек':'Остановить анимацию обложек';
      button.setAttribute('aria-label',button.title);
      active.clear();
      for(const [poster,entry] of layers){
        const enabled=!stopped&&entry.visible&&!poster.hidden&&(!modal||modal.contains(poster));
        if(!enabled){
          entry.layer.hidden=true;
          entry.next=0;
        }else if(poster.dataset.art!=='gems'||atlas.naturalWidth){
          active.add(entry);
        }else if(!atlas.src)atlas.src='soyuznye-marks.webp?v=38';
      }
      if(active.size&&!frame)frame=requestAnimationFrame(tick);
      if(!active.size){
        cancelAnimationFrame(frame);
        frame=last=0;
      }
    }
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        const state=layers.get(e.target);
        if(state)state.visible=e.isIntersecting;
      }
      sync();
    });
    function watch(poster){
      const key=poster.dataset.art,[width,height,render]=scenes[key];
      const small=!!poster.closest('article');
      const scale=key==='office'?1:small ? .5 : 1;
      const layer=Object.assign(document.createElement('canvas'),{
        className:'cover-motion',width:Math.round(width*scale),height:Math.round(height*scale),hidden:true
      });
      layer.dataset.scene=key;
      layer.setAttribute('aria-hidden','true');
      poster.after(layer);
      let paint;
      const draw=t=>{
        if(!paint){
          if(key==='gems'){
            const tokens=window.gemsCover(layer,atlas);
            paint=seconds=>tokens(seconds*1.57);
          }else{
            const c=layer.getContext('2d');
            c.scale(layer.width/width,layer.height/height);
            paint=seconds=>{
              c.clearRect(0,0,width,height);
              c.save();render(c,seconds);c.restore();
            };
          }
        }
        paint(t);
        if(layer.hidden)layer.hidden=false;
      };
      layers.set(poster,{draw,layer,visible:false,interval:small||key==='office'?58:0,next:0});
      observer.observe(poster);
      return ()=>{
        observer.unobserve(poster);
        layers.delete(poster);
        layer.remove();
        sync();
      };
    }
    for(const poster of document.querySelectorAll('.banner [data-art], #cards [data-art]'))watch(poster);
    const modals=new MutationObserver(sync);
    for(const sheet of document.querySelectorAll('dialog'))modals.observe(sheet,{attributes:true,attributeFilter:['open']});
    atlas.onload=sync;
    button.onclick=()=>{paused=!paused;onChange(paused);sync()};
    reduce.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
    return watch;
  };
})();
