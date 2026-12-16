// Artwork is presentation-only. Every collection has exactly six fixed IDs.
const TargetSkins=(()=>{
  'use strict';
  const tables=globalThis.TargetTables;
  // Each pair of sector colours is indexed by the score multiplier.
  const fallback={
    neon:{name:'Неон',ink:'#04091e',rim:'#02dfff',glow:'#d539ff',core:'#1144ac',
      tiles:[['#142049','#23366b'],['#073964','#045d82'],['#482179','#702d97']]},
    north:{name:'Русский Север',ink:'#021f33',rim:'#60fff0',glow:'#a396ff',core:'#008c99',
      tiles:[['#234663','#3b6386'],['#087078','#109293'],['#3c498e','#566bc0']]},
    heroes:{name:'Богатыри',ink:'#290d14',rim:'#ffcd6a',glow:'#ff5254',core:'#a74b1c',
      tiles:[['#48202b','#672e36'],['#89501d','#b6742d'],['#861a34','#ad233c']]},
    candy:{name:'Леденцы',ink:'#4b104e',rim:'#ff93d6',glow:'#53f1ff',core:'#cd2c86',
      tiles:[['#692994','#923aad'],['#bc347b','#e359a7'],['#097fa0','#40bbcb']]},
    cosmos:{name:'Галактика',ink:'#0a092b',rim:'#c574ff',glow:'#ffad52',core:'#6a27df',
      tiles:[['#1f2155','#343079'],['#512394','#8a38ae'],['#7f3347','#bd6143']]},
    classic:{name:'Классика',ink:'#080e23',rim:'#007bff',glow:'#9155ff',core:'#244696',
      tiles:[['#435375','#8496b4'],['#2863a5','#5083b5'],['#423481','#6964a6']]}
  };
  // Keep the original palettes as an offline fallback for older cached pages.
  const boards=tables?{...tables.boards,classic:fallback.classic}:fallback;
  const sets=Object.fromEntries(Object.keys(boards).map(id=>[id,{names:Jewels.names}]));
  const aliases={neon:'orbit',cosmos:'orbit',candy:'honey'};
  function resolve(id,defaultId){
    if(typeof id!=='string')return defaultId;
    if(Object.hasOwn(boards,id))return id;
    return Object.hasOwn(aliases,id)?aliases[id]:defaultId;
  }
  const savedKey='puziblinchiki.style.v1';
  function valid(data){
    const board=resolve(data?.board,tables?'empire':'neon');
    const signs=resolve(data?.signs,'auto');
    return {board,signs,effects:data?.effects!==false};
  }
  function load(){
    try{return valid(JSON.parse(localStorage.getItem(savedKey)));}catch{return valid();}
  }
  function save(style){
    try{localStorage.setItem(savedKey,JSON.stringify(valid(style)));return true;}catch{return false;}
  }
  const setId=style=>style.signs==='auto'?style.board:style.signs;
  // Existing saves can still select a set. Every set now uses the same six marks.
  function image(set,id){return Jewels.image(id);}
  function tint(el,id){
    const theme=boards[id];
    for(const k of ['ink','rim','glow','core'])el.style.setProperty('--'+k,theme[k]);
    el.style.setProperty('--single',theme.tiles[0][1]);
    el.dataset.board=id;
    if(tables?.boards[id])tables.tint(el,id);
    else tables?.clear(el);
  }
  // Carved, frosted, striped and illuminated rims. Units match the board radius.
  function trim(c,id){
    if(id==='classic')return;
    if(tables?.boards[id])return tables.trim(c,id);
    const {ink,rim,glow}=boards[id],turn=2*Math.PI;
    const stroke=(color,lineWidth,...xy)=>{
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let n=2;n<xy.length;n+=2)c.lineTo(xy[n],xy[n+1]);
      c.strokeStyle=color;c.lineWidth=lineWidth;c.stroke();
    };
    function bead(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill();
    }
    c.save();c.lineJoin='round';
    for(let i=0;i<20;i++){
      c.rotate(turn/20);
      if(id==='cosmos'){
        for(let n=0;n<12;n++){
          const x=Math.sin(57*n+325*i)*.088,r=.35+.51*(.5+.5*Math.cos(n*74+i*17));
          bead(x,-r,.0015+.0025*(n%3),'#d9b8ff85');
        }
        c.save();c.rotate(.157);
        bead(0,-.912,.016,i%2?rim:glow);
        stroke('#fff9',.004,-.026,-.896,.026,-.929);
        c.restore();
      }
      if(id==='heroes'){
        c.save();c.rotate(.157);
        for(const y of [-.91,-.662,-.49]){
          const z=y===-.91?1:.63;
          c.save();c.translate(0,y);c.scale(z,z);
          c.fillStyle=ink;c.beginPath();c.moveTo(0,-.048);c.lineTo(.027,0);c.lineTo(0,.048);c.lineTo(-.027,0);c.fill();
          stroke(rim,.004,0,-.043,.024,0,0,.043,-.024,0,0,-.043);
          bead(0,0,.011,glow);c.restore();
        }
        c.restore();
      }
      if(id==='north'){
        c.save();c.rotate(.157);
        for(const y of [-.921,-.787]){
          stroke('#caffff99',.005,-.024,y-.024,0,y,.024,y-.024);
          stroke('#dfffff99',.005,-.024,y+.024,0,y,.024,y+.024);
          stroke(rim,.005,0,y-.037,0,y+.037);
        }
        c.restore();
      }
      if(id==='candy'){
        for(let j=0;j<5;j++){
          c.save();c.rotate(j*turn/100);
          stroke('#fff7ee',.015,-.017,-.974,.012,-.989);
          c.restore();
        }
        c.save();c.rotate(.157);
        bead(0,-.915,.022,i%2?rim:glow);
        bead(-.005,-.922,.007,'#ffffffcd');c.restore();
      }
      if(id==='neon'){
        c.save();c.rotate(.157);
        stroke(rim+'a8',.006,-.028,-.954,0,-.934,0,-.895,.019,-.876);
        bead(0,-.934,.009,glow);
        stroke(glow+'a0',.006,-.028,-.848,-.009,-.829,-.009,-.751);
        bead(-.009,-.75,.008,rim);c.restore();
      }
    }
    c.restore();
  }

  // Light travels from the hit sector around the rim. A bull lights the full ring.
  function lightEdge(c,id,angle,t,level,centre,rim,glow){
    const turn=Math.PI*2;
    const spread=centre?Math.PI:Math.min(Math.PI,1.08+level*.38);
    const head=spread*(1-(1-t)**2);
    const strength=Math.min(1,t*14,(1-t)*2)*(centre?1:.8);
    c.save();c.translate(470,470);c.rotate(angle);
    c.lineCap='round';
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      const start=Math.max(0,head-(centre?1.9:.95));
      const color=dir===1?rim:glow;
      c.globalAlpha=strength*.38;
      c.lineWidth=15;c.strokeStyle=color;
      c.beginPath();c.arc(0,0,456,start,head);c.stroke();
      c.globalAlpha=strength;
      if(id==='north'){
        // Shifting green and blue curtains.
        for(let i=0;i<42;i++){
          const a=start+(head-start)*i/42;
          const h=14+17*(1+Math.sin(17*a+9*t));
          c.save();c.rotate(a);
          c.globalAlpha=strength*(.22+.58*i/42);
          c.lineWidth=7;c.strokeStyle=i%3?rim:'#8fffa9';
          c.beginPath();c.moveTo(461,0);c.lineTo(461-h,-7);c.stroke();c.restore();
        }
      }else if(id==='heroes'){
        c.lineWidth=4;c.strokeStyle='#ffda65';
        c.beginPath();c.arc(0,0,458,start,head);c.stroke();
        for(let i=0;i<12;i++){
          c.save();c.rotate(head-(head-start)*i/12);c.translate(451,0);
          c.rotate(Math.PI/4);c.fillStyle=i%2?'#ff8b23':'#fff4af';
          c.fillRect(-6,-6,12,12);c.restore();
        }
      }else if(id==='candy'){
        c.lineWidth=12;
        for(let i=0;i<16;i++){
          const a=start+(head-start)*i/16;
          c.strokeStyle=[rim,'#fff',glow,'#ffec6e'][i%4];
          c.beginPath();c.arc(0,0,454,a,a+(head-start)/16);c.stroke();
        }
      }else{
        const orbit=id==='cosmos',neon=id==='neon';
        c.lineWidth=neon?6:3;c.strokeStyle=orbit?'#fff':color;
        if(neon)c.setLineDash([25,10,5,10]);
        c.beginPath();c.arc(0,0,453,start,head);c.stroke();
        c.setLineDash([]);c.rotate(head);c.translate(453,0);
        if(orbit){
          c.fillStyle=color;c.beginPath();c.arc(0,0,13,0,turn);c.fill();
          c.strokeStyle='#fff9';c.lineWidth=2;
          c.beginPath();c.ellipse(0,0,21,5,-.6,0,turn);c.stroke();
        }
        c.fillStyle='white';c.beginPath();c.arc(0,0,orbit?8:5,0,turn);c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  // A single short-lived particle loop per canvas, including consecutive cascades.
  const running=new WeakMap();
  function stop(canvas){
    const frame=running.get(canvas);
    if(frame)cancelAnimationFrame(frame);
    running.delete(canvas);
    canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
  }
  function burst(canvas,id,centres,level=1){
    stop(canvas);
    if(!centres.length)return;
    const c=canvas.getContext('2d'),{rim,glow}=boards[id],tau=2*Math.PI;
    if(tables?.boards[id])id=tables.effect(id);
    const start=performance.now(),size=canvas.width,scale=size/940;
    const centre=centres.some(([x,y])=>!x&&!y);
    const angle=centre?-Math.PI/2:Math.atan2(centres[0][1],centres[0][0]);
    const life=centre?920:level===0?250:480+Math.min(level,4)*38;
    const sparks=[],count=centre?36:level===0?5:12;
    const palette=[rim,glow,'#ffffff',id==='candy'?'#ffeb49':rim];
    for(const [x,y] of centres.slice(0,12)){
      for(let i=0;i<count;i++){
        const a=(i+.45*Math.random())*tau/count;
        const radius=(.4+.6*Math.random())*(centre?244:!level?32:68+Math.min(3,level)*11);
        sparks.push({x:470*(1+x),y:470*(1+y),offset:!x&&!y?94:0,u:Math.cos(a)*radius,v:Math.sin(a)*radius,
          a,color:palette[i%4],phase:Math.random()*5,r:(centre?11:!level?3.5:6)*(1+Math.random()*.65)});
      }
    }
    function frame(now){
      const t=Math.max(0,Math.min(1,(now-start)/life)),e=1-(1-t)**3;
      c.clearRect(0,0,size,size);
      if(t===1){running.delete(canvas);return;}
      c.save();c.scale(scale,scale);
      if(level)lightEdge(c,id,angle,t,level,centre,rim,glow);
      for(const [x,y] of centres.slice(0,12)){
        c.save();c.translate((x+1)*470,(y+1)*470);
        c.globalAlpha=.88*(1-t);
        const wave=16+e*(centre?394:level?72:22);
        c.lineWidth=(1-t)*4+.5;c.strokeStyle=rim;
        c.beginPath();c.arc(0,0,wave,0,tau);c.stroke();
        if(id==='neon'||id==='heroes'){
          c.rotate(t*(id==='neon'?2:-1));c.strokeStyle=glow;
          const n=id==='neon'?6:8;
          c.beginPath();
          for(let j=0;j<n;j++){
            const a=j*tau/n;c.lineTo(wave*.84*Math.cos(a),wave*.84*Math.sin(a));
          }
          c.closePath();c.stroke();
        }else if(id==='north'||id==='cosmos'){
          c.rotate(-.43+t);c.strokeStyle=glow;
          c.beginPath();c.ellipse(0,0,wave*1.4,wave*.47,0,0,tau);c.stroke();
        }
        c.restore();
      }
      c.lineCap='round';
      for(const p of sparks){
        const {x,y,u,v,a,color,phase,r}=p;
        c.save();
        const fall=(id==='candy'?94:id==='north'?40:id==='heroes'?54:4)*t*t;
        c.translate(x+u*e+Math.cos(a)*p.offset,y+v*e+Math.sin(a)*p.offset+fall);
        c.globalAlpha=Math.min(1,(1-t)*1.8);
        c.fillStyle=c.strokeStyle=color;
        c.rotate(a);
        if(id==='neon'||id==='cosmos'){
          const tail=Math.min(centre?28+e*67:45,Math.max(0,1-t*1.4)*r*(centre?7:4));
          c.lineWidth=r*.43;c.beginPath();c.moveTo(0,0);c.lineTo(-tail,0);c.stroke();
        }
        c.rotate(phase+t*4);c.scale(r*(1-.5*t),r*(1-.5*t));
        if(id==='north'){
          c.lineWidth=.24;
          for(let k=0;k<6;k++){
            c.rotate(tau/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-1);
            c.moveTo(-.35,-.84);c.lineTo(0,-.57);c.lineTo(.35,-.84);c.stroke();
          }
        }else if(id==='candy'){
          c.scale(Math.max(.35,Math.abs(Math.cos(t*9+phase))),1);
          if(phase<2.5){c.beginPath();c.arc(0,0,.82,0,tau);c.fill();c.fillStyle='white';c.fillRect(-.46,-.45,.32,.28);}
          else c.fillRect(-.46,-1,.92,2);
        }else if(id==='heroes'){
          c.fillStyle=phase<2?'#fff5b4':color;
          c.beginPath();c.moveTo(0,-1.34);c.lineTo(.68,0);c.lineTo(0,1.34);c.lineTo(-.68,0);c.fill();
          c.fillStyle='#ff9400';c.fillRect(-.24,-.24,.48,.48);
        }else if(id==='neon'){
          c.lineWidth=.28;c.strokeRect(-.57,-.57,1.14,1.14);
        }else{
          c.beginPath();c.moveTo(-1.25,0);
          for(let k=0;k<4;k++){c.quadraticCurveTo(0,0,0,-1.25);c.rotate(Math.PI/2);}
          c.fill();
        }
        c.restore();
      }
      c.restore();running.set(canvas,requestAnimationFrame(frame));
    }
    running.set(canvas,requestAnimationFrame(frame));
  }
  return {boards,sets,load,save,setId,image,tint,trim,burst,stop};
})();
