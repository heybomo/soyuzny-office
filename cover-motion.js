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
  function sparks(c,t,x,y,width,rise,color){
    c.save();c.fillStyle=color;
    for(let i=0;i<11;i++){
      const v=(i*.382+t*(.21+.023*(i%4)))%1;
      const px=x+width*((i*.618)%1)+8*sin(4*v+i);
      const py=y-9*cos(i*7)-rise*v;
      c.globalAlpha=.78*sin(PI*v)**2;
      c.beginPath();c.arc(px,py,1+i%3*.55,0,2*PI);c.fill();
    }
    c.restore();
  }
  function office(c,t){
    const tally=pulse(t*3.1);
    c.save();c.translate(389,76);c.rotate(.12);
    light(c,0,0,44,'#ff3148',.22+.35*tally);
    c.scale(1,.36);light(c,0,0,33,'#fff6d5',.57*tally);
    c.restore();
    light(c,546,205,50,'#3fefff',.24*pulse(1.7*t));
    glint(c,546,205,20,1.7*t,'#77f9ff');
    glint(c,634,265,14,1.35*t+3,'#da9cff');
    glint(c,181,51,13,1.5*t+1,'#73deff');
    glint(c,657,71,12,1.85*t-1,'#c7afff');
  }
  function gallop(c,t){
    sparks(c,t,280,374,182,61,'#ffe7a3');
    glint(c,100,138,13,t*1.35+.5,'#ffcf68');
    glint(c,706,185,15,t*1.44-1,'#ffcc6d');
    glint(c,350,24,13,t*1.76+2,'#9bdeff');
    glint(c,316,298,11,t*1.57-2,'#d7adff');
    glint(c,524,338,11,t*1.28+3,'#ffe493');
  }
  function farm(c,t){
    light(c,410,94,44,'#ffd966',.16+.29*pulse(t*1.5));
    sparks(c,t,340,324,180,59,'#ffef9c');
    glint(c,151,55,14,t*1.5,'#ceebff');
    glint(c,563,64,10,t*1.28+2,'#fff5b0');
    glint(c,185,378,13,t*1.43-1,'#62eeff');
    glint(c,423,392,13,t*1.74+.8,'#85eeff');
    glint(c,571,371,15,t*1.36+3,'#d99cff');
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
    office:[768,432,office],gallop:[768,432,gallop],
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
      const scale=small ? .5 : 1;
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
      layers.set(poster,{draw,layer,visible:false,interval:small?58:0,next:0});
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
