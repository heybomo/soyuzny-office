// The recording monitor is a different view of the same session, cast and clock.
// One logical pixel grid for the set and sprites. Never capture the editor's floor.
window.OfficeMonitor=(()=>{
  'use strict';
  const w=480,h=270,cache=new Map(),actors=[];
  const surface=()=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const composite=surface(),g=composite.getContext('2d');
  g.imageSmoothingEnabled=false;
  const round=Math.round,clamp=x=>Math.min(1,Math.max(0,x));
  const rect=(x,y,b,d,t)=>{g.fillStyle=t;g.fillRect(round(x),round(y),b,d)};
  function stroke(x,y,u,v,col,size=1){
    const steps=Math.max(1,Math.abs(u-x),Math.abs(y-v));
    for(let i=0;i<=steps;i++)rect(x+(u-x)*i/steps,y+(v-y)*i/steps,size,size,col)
  }
  function oval(x,y,rx,ry,col){
    for(let j=-ry;j<=ry;j++){
      const span=round(rx*Math.sqrt(1-j*j/(ry*ry)));
      rect(x-span,y+j,2*span+1,1,col)
    }
  }
  function glow(x,y,r,color){
    const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#ffb12700');
    rect(x-r,y-r,2*r,2*r,a)
  }
  // The gobo is a single round projection with a central cut-out. Let the
  // woven grain, vertical folds and overlapping brackets show through the light.
  function cloth(c,trio){
    const pixels=c.createImageData(w,h),b=pixels.data;
    const cy=trio?74:112,r=trio?51:72;
    let seed=3421;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=x-240,dy=y-cy,sy=(y-132)/178;
      const arc=115*(1-Math.sqrt(1-sy*sy));
      const bands=(dx+arc+353)%110<40;
      const reverse=(dx-arc+457)%110<40;
      const pattern=1-.17*bands-.14*reverse;
      const brightness=1-.36*(dx/240)**2-.22*((y-98)/158)**2;
      const folds=Math.sin(x*.116)+Math.sin(x*.034+y*.002)*2+Math.cos(x*.68)*.48;
      const d=Math.hypot(dx,dy),circle=clamp(.5+(r-d)/9);
      const core=clamp(.5+(r*.218-d)/3);
      const line=dx>0?clamp(.5+(1.45-Math.abs(dy))/2.4):0;
      const shadow=Math.max(core,line),light=circle*(1-shadow);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const grain=(seed/4294967296-.5)*8+(y%3===0?2:0);
      const intensity=(164+6*folds)*pattern*brightness;
      const a=intensity*(1-light*.6)+light*154-circle*shadow*36+grain;
      const i=(y*w+x)*4;
      b[i]=a-13;b[i+1]=a+2-light*10;b[i+2]=a+14-light*17;b[i+3]=255
    }
    c.putImageData(pixels,0,0)
  }
  function setFor(scene){
    const {backdrop,count}=scene,variant=backdrop==='cloth'&&count===2?'trio':backdrop;
    if(!cache.has(variant)){
      const image=surface(),c=image.getContext('2d');
      if(backdrop==='archive')OfficeArchive(c);
      else if(backdrop==='relief')OfficeRelief(c);
      else cloth(c,count===2);
      cache.set(variant,image)
    }
    return cache.get(variant)
  }
  function chair(x,dir,two){
    g.save();g.translate(x,0);g.scale(dir,1);
    const mid=two?'#414459':'#2b2c47',rim=two?'#aab4bb':'#686da4';
    const left=two?-41:-51;
    for(let y=155;y<248;y++){
      const radius=round(Math.sqrt(Math.max(0,20**2-(Math.max(0,174-y))**2)));
      const a=left-round(radius*.5)+round((y-155)*.14);
      rect(a,y,28+radius,1,'#101322');rect(a+3,y,25+radius,1,mid);
      rect(a+3,y,2,1,rim);rect(a+7,y,2,1,'#20202d')
    }
    rect(-42,227,82,25,'#191725');rect(-40,228,76,6,mid);
    stroke(-35,246,-42,269,'#151326',5);stroke(26,246,31,269,'#151326',5);
    g.restore()
  }
  function speaker(actor,x,foot,size,direction,t){
    const speaking=actor.activity==='speaking';
    g.save();g.translate(x,foot);g.scale(size,size);
    OfficeCast.draw(g,{...actor,moving:false,dx:direction,dy:1,activity:speaking?'speaking':'podcast'},0,0,t);
    g.restore();
    actors.push({actor,x,y:foot-24*size,w:size*14,h:size*23})
  }
  function mic(x,side,lower=0,stand=false){
    g.save();g.translate(x,lower);g.scale(side,1);
    if(!stand){
      oval(0,209,13,3,'#050818');oval(0,207,12,2,'#464d6a');oval(-1,206,10,2,'#161832')
    }
    stroke(0,206,0,177,'#0c1021',4);stroke(1,204,1,179,'#657697');
    stroke(0,178,-16,160,'#101227',4);stroke(0,176,-16,158,'#6a7a9a');
    oval(1,178,4,4,'#0e1223');oval(1,178,2,2,'#8997b2');
    stroke(-20,155,-8,168,'#0c0f1b',8);stroke(-18,155,-8,166,'#465078',3);
    oval(-18,157,6,6,'#15162b');oval(-19,156,4,4,'#384054');
    rect(-21,153,4,1,'#bcd3ec');stroke(-9,167,-5,163,'#68bdff');
    stroke(-6,172,4,182,'#10142c',2);stroke(4,182,5,205,'#12162e',2);
    g.restore()
  }
  function interviewTable(){
    const reflection=g.createLinearGradient(0,192,0,232);
    for(const [a,col] of [[0,'#444c83'],[.1,'#151733'],[.7,'#242a50'],[1,'#0e1020']])reflection.addColorStop(a,col);
    for(let j=0;j<34;j++)rect(154-j*1.25,192+j,172+round(j*2.5),1,reflection);
    for(let j=0;j<20;j++)rect(201+j%4,196+j,76+(j%6)*3,1,j%2?'#4975d636':'#98aeff20');
    rect(111,225,258,45,'#0d1022');rect(111,225,258,1,'#90a3ea');
    rect(111,226,258,4,'#242846');rect(114,231,252,1,'#364391');
    for(const x of [154,326]){
      oval(x,215,7,2,'#060922');rect(x-5,204,11,11,'#6773ab');
      rect(x-4,205,9,9,'#171b3c');rect(x-4,208,9,5,'#284ebc');rect(x-3,205,1,8,'#bbc7fc');
      oval(x,204,5,1,'#b2c2ec')
    }
    mic(191,1);mic(289,-1)
  }
  function archiveDesk(){
    for(let j=0;j<65;j++){
      const left=round(129-j*.94),b=480-2*left;
      rect(left,205+j,b,1,j<2?'#d18449':j%12===1?'#563226':'#844425');
      for(let p=0;p<7;p++)rect(left+(p*51+j*13)%(b-27),205+j,9+(j+p)%19,1,p%2?'#33172344':'#e69b4c37')
    }
    // A brass desk light and its pool of reflected light on wood and paper.
    glow(176,216,62,'#ffc252b0');
    oval(166,220,15,4,'#4e291d');oval(167,218,14,4,'#d58639');oval(168,217,12,3,'#74401d');
    stroke(164,216,156,187,'#442526',5);stroke(167,215,159,187,'#ffcf6a',2);
    stroke(158,187,172,179,'#ab6821',5);oval(158,188,4,4,'#ffde91');
    oval(178,184,19,12,'#70361f');oval(180,184,17,11,'#d2802e');oval(181,185,15,9,'#ffb848');
    oval(178,190,20,6,'#783914');oval(178,189,19,5,'#ffe898');oval(178,189,12,4,'#fffada');
    glow(177,196,45,'#ffcb539a');
    rect(192,219,72,23,'#834626');rect(194,217,70,21,'#ffe5ac');
    for(let j=0;j<4;j++)rect(201,221+j*4,50-(j%2)*16,1,'#bb8d58');
    for(const [x,y,t] of [[277,231,'#462124'],[282,220,'#2d413a'],[275,209,'#722e24']]){
      rect(x,y,53,12,'#2f1814');rect(x,y,52,9,t);rect(x+5,y+5,45,5,'#e4be84');
      rect(x+7,y+7,42,1,'#b69057');rect(x+11,y+1,31,1,'#b67e3e')
    }
  }

  function floorMic(x,side){
    oval(x,263,16,3,'#151826');
    stroke(x,262,x,209,'#111522',4);
    stroke(x+1,258,x+1,209,'#8e98ac');
    mic(x,side,2,true)
  }
  function stage({host,guests,scene},t){
    actors.length=0;
    g.drawImage(setFor(scene),0,0);
    if(scene.backdrop==='archive'){
      speaker(host,232,248,3.8,1,t);
      archiveDesk();return
    }
    const trio=guests.length===2,left=trio?104:119,right=w-left,size=trio?3.35:3.55;
    chair(left,1,trio);chair(right,-1,trio);
    if(trio)chair(240,-1,true);
    speaker(host,left,254,size,1,t);
    speaker(guests[0],right,254,size,-1,t);
    if(trio)speaker(guests[1],240,254,size,-1,t);
    if(scene.backdrop==='relief')interviewTable();
    else{
      const space=trio?58:68;
      floorMic(left+space,1);floorMic(right-space,-1);
      if(trio)floorMic(193,-1)
    }
  }
  const frame={x:0,y:0,scale:1};
  function pick(px,py){
    const u=(px-frame.x)/frame.scale,v=(py-frame.y)/frame.scale;
    return actors.find(a=>Math.abs(a.x-u)<a.w&&Math.abs(a.y-v)<a.h)?.actor
  }
  // A soft matte frames the 16:9 feed on portrait and ultrawide displays.
  function matte(c,width,height,x,y,b,d,color){
    if(x<=0&&y<=0)return;
    const paint=c.createLinearGradient(0,0,x>0?width:0,y>0?height:0);
    for(const [k,t] of [[0,'#080d20'],[.47,color],[1,'#080d20']])paint.addColorStop(k,t);
    c.fillStyle=paint;c.fillRect(0,0,width,height);
    c.fillStyle='#070c1e75';c.fillRect(0,0,width,height);
    c.fillStyle='#98ccff80';
    if(y>0){
      c.fillRect(0,y-1,width,1);c.fillRect(0,y+d,width,1)
    }else{
      c.fillRect(x-1,0,1,height);c.fillRect(x+b,0,1,height)
    }
  }
  function subtitles(c,width,height,t){
    const active=actors.filter(a=>a.actor.say&&a.actor.until>t).sort((a,b)=>b.actor.until-a.actor.until)[0];
    if(!active||height<480)return;
    const px=width<620?14:17;
    c.font='bold '+px+'px system-ui, sans-serif';
    const portrait=height>=width;
    const limit=Math.min(width-(portrait?56:148),690),lines=[];
    let line='';
    for(const word of active.actor.say.split(' ')){
      const next=line?line+' '+word:word;
      if(c.measureText(next).width>limit&&line){lines.push(line);line=word}else line=next
    }
    lines.push(line);
    const step=px+5,box=Math.ceil(Math.max(...lines.map(s=>c.measureText(s).width)))+26;
    // On portrait phones the horizontal tool strip sits above the footer.
    const bottom=height-(portrait?181:width<680?135:111);
    const y=Math.min(bottom,frame.y+h*frame.scale+(frame.y>68?54:-18))-lines.length*step;
    c.fillStyle='#07091ce0';c.fillRect(round((width-box)/2),round(y-5),box,lines.length*step+10);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff9ea';
    for(const [j,l] of lines.entries())c.fillText(l,width/2,round(y+(j+.5)*step),limit)
  }
  function draw(c,pod,t,width,height,shot,reduced){
    stage(pod,t);
    const ramp=clamp((t%8)/1.15),ease=ramp*ramp*(3-2*ramp);
    const focus=reduced||t<8?0:shot?(shot===1?-1:1)*ease:(Math.floor(t/8)%4===0?1:-1)*(1-ease);
    const scale=Math.min(Math.max(width/w,height/h)*(1+.045*Math.abs(focus)),width/390,height/220);
    const b=round(w*scale),d=round(h*scale);
    const pan=Math.min(Math.max(0,(b-width)/2),6*scale);
    const x=round((width-b)/2-focus*pan),y=round((height-d)/2);
    Object.assign(frame,{x,y,scale});
    c.save();c.imageSmoothingEnabled=false;
    const tone={relief:'#2c4298',archive:'#ac6834',cloth:'#6d859e'};
    matte(c,width,height,x,y,b,d,tone[pod.scene.backdrop]);
    c.drawImage(composite,x,y,b,d);
    subtitles(c,width,height,t);
    c.restore()
  }
  return {draw,pick}
})();
