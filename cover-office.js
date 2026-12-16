// The studio at sunset. All copies in the launcher share this one 320×180 drawing.
window.officeCover=canvas=>{
  'use strict';
  const c=canvas.getContext('2d'),round=Math.round;
  const ink='#0b1037',navy='#151e54',blue='#2945ad',ice='#a5d6ff',white='#efffff',teal='#28fcff';
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,u,v,col,size=1){
    const steps=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=steps;i++)rect(x+(u-x)*i/steps,y+(v-y)*i/steps,size,size,col);
  }
  function quad(a,b,d,e,col){
    const points=[a,b,d,e],ys=points.map(p=>p[1]),bottom=Math.max(...ys);
    for(let y=Math.min(...ys);y<=bottom;y++){
      let left=Infinity,right=-Infinity;
      for(let i=0;i<4;i++){
        const [x0,y0]=points[i],[x1,y1]=points[(i+1)%4];
        if(y<Math.min(y0,y1)||y>Math.max(y0,y1)||y1===y0)continue;
        const x=round(x0+(x1-x0)*(y-y0)/(y1-y0));
        left=Math.min(left,x);right=Math.max(right,x);
      }
      if(left<=right)rect(left,y,right-left+1,1,col);
    }
  }
  function oval(x,y,rx,ry,col){
    for(let i=-ry;i<=ry;i++){
      const r=round(rx*Math.sqrt(1-(i/(ry+.25))**2));
      rect(x-r,y+i,2*r+1,1,col);
    }
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function ramp(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function sign(x,y,r,col,bg){
    oval(x,y,r,r,col);oval(x,y,round(r*.22),round(r*.22),bg);rect(x,y,r+1,1,bg);
  }
  function spark(x,y,r){
    line(x-r,y,x+r,y,ice);line(x,y-r,x,y+r,ice);oval(x,y,1,1,white);
  }

  // Panorama beyond the presenter desk.
  rect(0,0,320,180,ramp(0,114,'#221b83','#3c5dea','#d084e5','#ffbd8b','#f764a4'));
  glow(72,89,61,'#ffb369df');oval(72,89,18,18,'#ffdf9a');
  let seed=942;
  const pick=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n;
  for(let i=0;i<36;i++)rect(pick(147),43+pick(49),4+pick(30),1+pick(2),'#ffbcd04d');
  for(let i=0;i<2;i++)for(let x=0;x<320;){
    const w=7+pick(12),y=66+15*i+pick(30),col=i?'#3e429e':'#8c67bd';
    rect(x,y,w,124-y,col);rect(x,y,2,124-y,i?'#6c63cb':'#b77acb');
    if(pick(2)){rect(x+3,y-3,w-6,3,col);rect(x+4,y-8,1,8,col);}
    for(let j=x+3;j<x+w-1;j+=3)for(let k=y+2;k<119;k+=5)
      if(!pick(3))rect(j,k,2,2,i?'#ffa99b':'#ffd89c');
    x+=w+1;
  }
  for(const x of [15,60,106,261,308]){
    rect(x,0,4,125,navy);rect(x,0,1,119,'#ab9dff');
    line(x+6,53,x+36,23,'#fffaff2d',3);
  }
  rect(0,113,320,67,ramp(113,64,blue,'#5258d3',navy));
  rect(0,115,320,3,ice);rect(0,119,320,4,navy);
  for(let x=-100;x<440;x+=53)line(148+(x-148)*.42,123,x,180,'#956eff');
  for(const y of [125,132,147,170])rect(0,y,320,1,'#778cff');

  // Curved LED wall and overhead light rig.
  rect(228,27,92,104,ink);
  rect(231,30,89,95,ramp(30,95,'#05177f','#1554f2','#6e14a6'));
  for(let i=0;i<4;i++){
    const x=224+i*31;
    oval(x,78,25,55,'#09c4ff47');oval(x-8,78,24,55,'#2420998f');
  }
  for(let x=244;x<320;x+=24)rect(x,30,1,96,'#14185e7a');
  for(let y=44;y<125;y+=21)rect(231,y,89,1,'#1217606e');
  glow(284,76,45,'#3bceffcd');sign(284,76,20,white,'#2064ec');
  rect(232,123,88,2,teal);rect(240,130,80,3,'#ac78ff');
  rect(0,0,320,21,ink);
  for(let x=0;x<320;x+=17)line(x,x%2?6:17,x+16,x%2?17:6,blue,2);
  for(const y of [4,17]){rect(0,y,320,2,blue);rect(0,y,320,1,'#7979dd');}
  function lamp(x){
    rect(x-2,14,4,14,navy);
    rect(x-12,22,25,14,ink);rect(x-9,24,19,10,blue);
    rect(x-7,25,15,7,white);
    quad([x-7,32],[x+7,32],[x+28,107],[x-28,107],'#85cfff17');
    glow(x,29,25,'#79feffac');
  }
  for(const x of [19,86,151,284])lamp(x);
  // A real pixel alphabet keeps the sign sharp on every screen.
  const glyphs=[[14,17,1,7,1,17,14],[4,14,21,21,21,14,4],[17,17,19,21,25,17,17],[30,17,17,30,16,16,16]];
  for(const x of [182,241])rect(x,0,3,20,navy);
  glow(211,27,55,'#ff1a6c88');
  rect(175,13,74,30,ink);rect(177,15,70,26,'#be164b');rect(178,16,68,22,'#ff9b91');
  rect(179,17,66,20,ramp(17,20,'#ff4359','#ed063e','#fc2254'));
  glyphs.forEach((rows,i)=>rows.forEach((bits,y)=>{
    for(let x=0;x<5;x++)if(bits&(16>>x))rect(186+i*14+x*2,20+y*2,2,2,'#ffffe5');
  }));
  glow(211,25,33,'#ff826035');spark(178,16,3);

  // The host and the light strips on the desk.
  oval(51,143,58,8,'#202678');
  oval(46,111,19,16,'#302885');rect(31,109,33,12,'#5752bf');
  rect(43,95,10,9,'#e78167');rect(44,100,8,7,'#fff7dd');
  oval(46,87,12,13,ink);rect(34,84,24,19,ink);
  oval(48,89,9,10,'#ffb086');rect(42,86,15,8,'#ffd3a0');
  oval(43,80,8,6,navy);line(37,79,46,76,'#ac63b9',2);
  rect(46,88,2,3,ink);rect(54,88,2,3,ink);rect(49,94,4,1,'#be455e');
  rect(44,99,9,2,'#efaa8c');line(42,101,49,110,ice,2);line(54,101,49,110,ice,2);
  line(65,118,67,103,ink,2);oval(67,103,2,3,navy);
  quad([10,116],[102,116],[123,125],[-12,125],ice);
  rect(0,125,116,22,'#142d90');rect(0,124,116,3,white);rect(0,129,116,2,teal);
  rect(0,136,116,8,blue);rect(0,144,116,1,'#f77ee6');
  quad([33,115],[54,115],[59,119],[27,119],white);
  glow(31,129,24,'#1cfbff61');

  // Pedestal, patch cable and camera handle.
  const metal=ramp(114,54,'#5266de','#2f3283',ink);
  for(const x of [115,157,200]){
    line(151,144,x,180,ink,13);line(154,147,x+3,180,'#364297',6);line(154,147,x+3,180,'#a6b0fa',2);
  }
  rect(130,131,49,21,ink);rect(133,138,43,11,metal);rect(134,139,15,8,blue);
  rect(132,136,46,2,'#829af7');rect(163,139,11,8,navy);
  rect(119,119,70,17,ink);rect(121,121,63,12,metal);
  oval(151,134,11,10,ink);oval(151,133,8,8,blue);oval(151,133,6,6,navy);oval(151,133,3,3,ice);
  for(const [x,y,a,b] of [[108,92,82,102],[82,102,75,140],[75,140,109,155],[109,155,134,141]]){
    line(x,y,a,b,ink,5);line(x+1,y+1,a+1,b+1,'#655da8');
  }
  line(94,57,139,44,ink,9);rect(94,57,9,16,ink);rect(137,44,9,20,ink);
  line(96,57,139,45,'#858eca',2);
  rect(82,68,31,26,ink);rect(84,69,18,23,'#4e68bc');rect(84,71,7,18,navy);
  rect(81,70,6,21,ink);rect(83,72,2,14,'#5e83d1');
  for(let i=0;i<5;i++)rect(92+2*i,71,1,18,ice);

  // The pearl camera body with a studio badge.
  quad([98,65],[174,49],[174,124],[98,113],ink);
  quad([174,49],[211,58],[211,118],[174,124],ink);
  quad([101,66],[172,52],[172,120],[101,111],ramp(52,70,'#fafbff','#ffefff','#b6c8ff','#879af3'));
  quad([101,66],[172,52],[163,75],[101,84],white);
  quad([104,103],[172,109],[172,119],[104,110],'#6674cc');
  line(101,65,171,51,white,2);line(102,68,102,99,'#f8efff',2);
  line(103,103,170,109,blue,2);line(103,106,170,112,ice);
  quad([174,52],[209,60],[209,114],[174,120],blue);
  rect(166,56,4,50,ice);
  for(let i=0;i<7;i++)line(109+i*4,69-i*.8,109+i*4,73-i*.8,navy,2);
  rect(108,83,10,15,'#14225d');rect(110,85,6,5,'#fc3665');
  for(let i=0;i<3;i++)rect(110+i*2,93,1,3,i===0?teal:ice);
  sign(141,86,14,'#1450e3',white);
  for(const x of [109,121,133,145,157])rect(x,106+round((x-109)/10),6,2,navy);
  spark(162,54,4);
  rect(144,40,22,17,ink);rect(146,42,18,12,blue);rect(148,43,14,9,'#ff1757');
  rect(149,44,12,3,'#fffde1');glow(154,47,19,'#ff234f99');

  // Matte box and nested glass reflections.
  quad([159,62],[181,69],[181,132],[159,110],ink);
  quad([161,66],[176,71],[176,124],[161,110],navy);
  for(let i=0;i<4;i++)line(162+i*3,72+i,162+i*3,106+i*3,'#3f50ac',2);
  quad([158,62],[209,52],[244,58],[176,70],ink);
  quad([163,62],[209,54],[237,59],[177,68],'#4259c0');
  line(166,62,209,54,ice);line(176,65,221,57,'#7883e5',2);
  quad([174,68],[244,57],[244,127],[174,134],ink);
  quad([177,70],[241,60],[241,124],[177,131],blue);
  quad([179,72],[239,62],[239,122],[179,129],navy);
  line(178,69,242,59,'#a5eaff');line(241,62,241,123,'#657aff');
  line(181,74,237,65,ink,2);line(181,125,236,120,'#5660be',2);
  for(const [r,color] of [[30,ink],[28,'#716fe0'],[26,navy],[24,'#050931'],[22,'#307fdf'],[21,ink]]){
    oval(209,96,r-3,r,color);
  }
  oval(209,96,16,19,ramp(77,38,'#6dc8ff','#143ebd','#151270','#b04cd1','#ff87c9'));
  oval(209,96,13,16,'#193390');oval(209,96,11,13,'#0c0c49');
  oval(209,96,7,8,'#060626');oval(209,96,3,4,'#212072');
  oval(202,85,5,4,teal);rect(201,82,6,3,white);rect(196,90,3,3,ice);
  oval(218,104,4,3,'#bb5be4');rect(214,108,3,2,'#ffadfe');
  glow(203,83,20,'#27efff80');spark(207,82,5);spark(240,60,6);
  for(const [x,y] of [[182,75],[235,68],[182,125],[235,117]])rect(x,y,2,2,ice);

  // A mixing desk in the foreground frames the camera.
  for(const side of [0,1]){
    c.save();
    if(side){c.translate(320,8);c.scale(-1,1);}
    quad([0,151],[70,151],[103,180],[0,180],ink);
    quad([0,153],[68,153],[94,179],[0,179],'#374195');
    line(1,153,67,153,ice);
    for(let i=0;i<7;i++){
      const x=6+i*9;
      line(x,161,x+15,179,ink,3);rect(x,156,6,3,[teal,'#f763aa','#ffcb67'][i%3]);
      const k=pick(12);rect(x+k,161+k,7,5,ink);rect(x+k,161+k,7,3,ice);
    }
    rect(2,124,39,26,ink);rect(4,126,35,20,navy);
    for(let i=0;i<10;i++){
      const h=3+pick(14);
      rect(7+i*3,144-h,2,h,i===9?'#fe699f':teal);
    }
    rect(6,148,5,1,'#ed4668');glow(17,140,22,'#22bde466');
    c.restore();
  }
};

// Transparent overlay. The launcher owns the clock and the reduced-motion setting.
window.officeHighlights=(ctx,t)=>{
  const {sin,round}=Math;
  const rect=(x,y,w,h,color)=>{
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  };

  // Match the static meters, including the mirrored console and its blue spill.
  for(let side=0;side<2;side++){
    const base=144+side*8,cx=side?303:17;
    const screen=ctx.createRadialGradient(cx,base-4,0,cx,base-4,22);
    screen.addColorStop(0,'#1a5e8e');screen.addColorStop(1,'#151e54');
    for(let i=0;i<10;i++){
      const x=side?311-i*3:7+i*3;
      const h=round(9+3.6*sin(4*t+i*.83+side*.6)+2.8*sin(6.7*t-i*2.4+side));
      rect(x,base-16,2,16-h,screen);
      rect(x,base-h,2,h,i===9?'#fe699f':'#28ebf9');
      rect(x,base-h,2,1,i===9?'#ffbbb8':'#c3ffff');
    }
  }

  // Keep the sign legible. Only the camera's tally lights change intensity.
  ctx.globalAlpha=.28+.22*sin(t*2.2);
  rect(149,44,12,4,'#fff7dd');rect(110,85,6,2,'#ffd3a0');
  rect(146,41,18,13,'#ff496439');

  // A brief glint crosses the violet reflection in the lower lens.
  const phase=(t%4.8)-.7;
  if(phase>0&&phase<1){
    const x=216+round(4*phase),y=106-round(4*phase);
    ctx.globalAlpha=sin(Math.PI*phase)**2;
    rect(x-4,y,9,1,'#ffcefc');rect(x,y-4,1,9,'#ffcefc');
    rect(x-1,y-1,3,3,'#efffff');
  }

  ctx.globalAlpha=1;
  const blink=Math.abs(t%5.3-2.4);
  if(blink<.105)for(const x of [46,54]){
    rect(x,88,2,blink<.062?3:1,'#ffd3a0');
    if(blink<.062)rect(x-1,90,4,1,'#0b1037');
  }
};
