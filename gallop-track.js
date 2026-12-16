// Race renderer. A pair of lit, articulated meshes shares one depth buffer.
// Cache only the current field's repeating gait. Build a single pose per
// spare countdown frame, keeping input timing independent of drawing speed.
window.GallopTrack=(()=>{
  'use strict';
  const {min,max,sin,cos,PI,round}=Math,tau=2*PI;
  const studio=window.GallopStudio;
  let surface,render,cast,soft=false;
  const grips=new WeakMap();
  function fallback(){
    soft=true;
    surface=document.createElement('canvas');
    render=window.GallopCPU(surface,studio.images);
  }
  function ensureRenderer(){
    if(render)return;
    surface=document.createElement('canvas');
    try{render=studio.renderer(surface,studio.images);}catch{render=null;}
    if(!render)fallback();
    else surface.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      const {width,height}=surface;
      fallback();surface.width=width;surface.height=height;
    },{once:true});
  }
  function release(){
    if(!cast)return;
    for(const actor of cast.actors){
      for(const frame of [...actor.frames,actor.idle])if(frame)frame.width=frame.height=0;
    }
    cast=null;
  }
  async function prepare(match,span){
    release();
    const team=cast={actors:[],next:0};
    await Promise.all(studio.images.map(i=>i.decode()));
    if(team!==cast)return;
    ensureRenderer();
    surface.width=min(soft?320:match.mode==='duel'?498:432,max(240,round(span*1.35)));
    surface.height=round(surface.width*.9);
    team.steps=soft?28:36;
    const duel=match.mode==='duel';
    for(const [i,r] of match.players.entries()){
      team.actors.push({mesh:window.GallopModel(r.p,duel?'knight':'runner',true),
        mirror:duel&&i===1,bear:r.p.kind==='bear',frames:[],idle:0});
    }
  }
  function frame(actor,phase,effort,time,bare=false){
    const steps=cast.steps,{mesh,mirror}=actor;
    const loop=effort===1&&!bare,key=round(phase*steps/tau)%steps;
    if(!bare&&!effort&&actor.idle&&Math.abs(time-actor.idleAt)<.065)return actor.idle;
    if(loop&&actor.frames[key])return actor.frames[key];
    const {width,height}=surface;
    const cycle=loop?key*tau/steps:phase;
    // Keep both the far legs and the near eye visible in three-quarter profile.
    const {grip}=mesh.pose(actor.bear?.428:.386,loop?cycle/2.7:time,width,height,1,0,0,0,
      {phase:cycle,effort,mirror});
    render(mesh.vertices,bare?mesh.bareIndices:mesh.indices);
    if(bare)return surface;
    if(grip)grips.set(surface,grip);
    if(!effort){
      if(!actor.idle){
        actor.idle=document.createElement('canvas');
        actor.idle.width=width;actor.idle.height=height;
      }
      const rest=actor.idle.getContext('2d');
      rest.clearRect(0,0,width,height);rest.drawImage(surface,0,0);
      if(grip)grips.set(actor.idle,grip);
      actor.idleAt=time;
      return actor.idle;
    }
    if(!loop)return surface;
    const layer=document.createElement('canvas');
    layer.width=width;layer.height=height;
    const coat=layer.getContext('2d');
    coat.shadowColor=mirror?'#0c0a23a0':'#2b130bb3';
    coat.shadowBlur=width*.015;coat.shadowOffsetY=width*.006;
    coat.drawImage(surface,0,0);
    if(grip)grips.set(layer,grip);
    actor.frames[key]=layer;
    return layer;
  }
  function preheat(){
    if(!cast||cast.next>=cast.steps*2)return;
    const i=cast.next++;
    frame(cast.actors[i%2],tau*(i>>1)/cast.steps,1,0);
  }
  function shade(c,x,y,rx,ry,alpha){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(24,11,4,'+alpha+')');
    g.addColorStop(.64,'rgba(36,16,6,'+alpha*.53+')');
    g.addColorStop(1,'rgba(26,12,8,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function draw(c,i,x,y,span,m,time,quiet){
    if(cast?.actors.length!==2)return;
    const actor=cast.actors[i],r=m.players[i],stride=actor.bear?.758:.708;
    const active=m.time>0&&!m.end;
    const bare=m.fallen===i&&m.clash>0;
    const slow=m.winner===i&&m.clash>1.17?max(0,1-(m.clash-1.17)*1.95):1;
    const effort=quiet||!active?0:min(1,m.time*3.1)*slow;
    const phase=quiet?0:r.phase*stride+(actor.bear?1.67:.1);
    const movingFrame=frame(actor,phase,effort,quiet?0:time,bare);
    const size=actor.mesh.stature;
    c.save();c.translate(x,y);c.scale((actor.mirror?-1:1)*span/1000,span/1000);
    const lift=effort*(1-cos(2*phase));
    shade(c,-19,8,410*size,54*size,.57-lift*.1);
    shade(c,-12,6,304*size,23*size,.58-lift*.14);
    if(effort){
      const burst=min(1,(r.boost||0)/6);
      c.save();
      const dust=c.createRadialGradient(0,0,0,0,0,1);
      dust.addColorStop(0,m.mode==='duel'?'#d7c6ae':'#ffce87');
      dust.addColorStop(1,'rgba(199,133,68,0)');
      c.fillStyle=dust;
      // Dust disperses backwards from each rear foot on push-off.
      for(let j=0;j<20;j++){
        const life=(phase/tau+.8+j*.143)%1;
        const radius=14+life*(24+17*(j%3)+23*burst);
        const dx=-204*size-life*(288+burst*142)+(j%4-2)*24;
        const dy=8-life*(31+sin(7*j)**2*121);
        c.save();c.translate(dx,dy);c.scale(radius*1.36,radius);
        c.globalAlpha=effort*(1-life)*(.38+.27*burst);
        c.fillRect(-1,-1,2,2);c.restore();
        c.save();c.translate(dx-26,dy-life*45);c.scale(4+j%4,3);
        c.globalAlpha=effort*(1-life)*.76;
        c.fillRect(-1,-1,2,2);c.restore();
      }
      c.restore();
    }
    c.imageSmoothingEnabled=true;
    const height=1000*movingFrame.height/movingFrame.width;
    c.drawImage(movingFrame,-500,107-height,1000,height);
    c.restore();
    const grip=grips.get(movingFrame);
    if(grip&&!bare)return {x:x+(actor.mirror?-1:1)*span*grip.x,y:y+span*grip.y};
  }
  function dismount(c,i,x,y,span,m,time,quiet){
    if(cast?.actors.length!==2)return;
    const {bear,mesh,mirror}=cast.actors[i],r=m.players[i];
    const flight=quiet?2:m.clash;
    // Recover the pose at contact. Neither the mount's later stride nor
    // dropped display frames should change the rider's takeoff or landing.
    const phase=quiet?0:(r.phase-(m.clash-.001)*17*(1+r.bonus/160))*(bear?.758:.708)+(bear?1.67:.1);
    const {width,height}=surface;
    mesh.pose(bear?.428:.386,0,width,height,1,0,0,0,{phase,effort:quiet?0:1,mirror,flight});
    render(mesh.vertices,mesh.riderIndices);
    c.save();c.translate(x,y);c.scale((mirror?-1:1)*span/1000,span/1000);
    shade(c,-122,5,248,35,.12+.59*min(1,flight**3));
    const size=1000*height/width;
    c.drawImage(surface,-500,107-size,1000,size);
    c.restore();
  }
  return {prepare,release,draw,preheat,dismount};
})();
