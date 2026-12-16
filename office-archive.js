// The archive camera plate is drawn once at 480 × 270. All marks use native pixels.
window.OfficeArchive=function(ctx){
  'use strict';
  const {round,sin,cos,abs,PI}=Math;
  const black='#150e1c',dark='#291924',wood='#563123',brass='#c4813b',gold='#ffd082',cream='#fff0bb';
  let seed=1985;
  function roll(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
  function r(x,y,w,h,t){
    ctx.fillStyle=t;ctx.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(x,y,a,b,t){
    const n=Math.max(abs(a-x),abs(b-y),1);
    for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,1,1,t)
  }
  function oval(x,y,w,h,t){
    for(let j=-h;j<=h;j++){
      const d=round(w*Math.sqrt(1-(j/(h+.2))**2));
      r(x-d,y+j,2*d+1,1,t)
    }
  }
  function glow(x,y,radius,color,strength=1){
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(.42,color+'68');g.addColorStop(1,color+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=strength;
    r(x-radius,y-radius,radius*2,radius*2,g);ctx.restore()
  }
  function frame(x,y,w,h,fill,edge=wood){
    r(x-1,y-1,w+3,h+4,black);r(x,y,w,h,edge);
    r(x+1,y,w-2,1,'#ffb45b70');r(x+1,y+1,1,h-2,'#ffb45b45');
    r(x+2,y+2,w-4,h-4,black);r(x+3,y+3,w-6,h-6,fill);
    r(x+3,y+h-3,w-6,1,'#ffc46066')
  }
  function flecks(x,y,w,h,n){
    for(let j=0;j<n;j++)r(x+roll(w),y+roll(h),1+roll(3),1,roll(2)?'#ffda9912':'#08051925')
  }
  function light(x,y){
    r(x-1,0,2,y,black);r(x,0,1,y,'#b67a4555');
    glow(x,y+5,28,'#ff6a09',.44);oval(x,y+5,5,8,'#be572a');
    oval(x,y+5,4,7,'#ffb048');oval(x,y+5,2,6,cream);
    r(x-3,y+1,1,6,'#ffe7be');r(x-3,y-6,7,6,black);
    for(let j=0;j<3;j++)r(x-2,y-6+2*j,5,1,brass);
    glow(x,y+5,11,'#ffac34',.67)
  }
  ctx.save();
  r(0,0,480,270,'#32222a');
  for(let i=0;i<480;i+=13){r(i,0,1,160,'#160d1844');r(i+1,0,1,160,'#b4683420')}
  flecks(0,0,480,200,8300);
  glow(122,99,180,'#fc5e13',.22);glow(265,95,120,'#ce6516',.15);
  for(let j=0;j<3;j++){
    r(0,j*6,480,5,j===2?wood:dark);r(0,j*6,480,1,'#845031')
  }
  // Old floorboards and the last bands of afternoon sunlight.
  for(let j=0;j<7;j++){
    const y=216+6*j+j*j;
    r(0,y,480,6+2*j,j%2?'#492c26':'#54352a');r(0,y,480,1,black);
    for(let i=0;i<72;i++)r(roll(480),y+1+roll(4+2*j),4+roll(42),1,roll(2)?'#ff96372e':'#20151c45')
  }
  for(let j=0;j<10;j++)line(56+41*j,217,-30+60*j,269,black);
  for(let k=0;k<8;k++){
    const y=219+k*7;
    for(let j=0;j<3;j++)r(78-k*8-j,y+j,85+j*2,1,'#ffac4145')
  }
  // Window with three banks of slats and uneven bands of reflected light.
  frame(61,41,98,118,'#542722');
  for(let i=0;i<3;i++){
    const x=66+i*30;
    r(x,46,28,106,'#ff972d');
    for(let j=0;j<26;j++){
      const y=47+j*4;
      r(x,y,28,1,'#ffce64');r(x,y+1,28,2,'#54221a');
      r(x+4,y+1,23,1,'#943919');r(x+2+roll(8),y,8+roll(9),1,'#ffe898')
    }
    for(const a of [x+3,x+24]){
      r(a,46,1,105,'#693220c4');r(a+1,46,1,106,'#ffda714f')
    }
  }
  for(let i=0;i<32;i++){
    r(65+i,46,1,106,'#260d1d'+(99-3*i).toString(16).padStart(2,'0'));
    r(154-i,46,1,106,'#260d1d'+(78-2*i).toString(16).padStart(2,'0'))
  }
  r(65,46,89,6,'#2f102a66');r(65,138,89,14,'#5e231c3d');
  r(154,49,1,58,'#ffdb8d');oval(154,109,1,3,'#56281c');
  glow(104,100,81,'#ff821c',.24);
  for(let j=0;j<16;j++){
    const y=74+5*j;
    for(let k=0;k<40;k++)r(159+k,y+k*.51,1,2,k<22?'#ff8c233b':'#ffb24315')
  }
  // The board behind the host is left clear under the picture lamp.
  frame(183,45,113,83,'#2c282c','#895234');frame(187,49,105,75,'#242329','#472f26');
  flecks(191,53,95,67,1800);
  for(let j=0;j<6;j++){
    line(192,61+j,199,54+j,'#98745452');line(279,118-j,286,111-j,'#7c615438')
  }
  r(189,124,101,2,'#a46b3c');r(273,123,8,1,cream);r(198,122,16,2,'#73422a');
  r(237,35,5,10,black);r(220,39,39,6,'#ad632e');r(222,40,35,1,gold);
  r(218,43,43,2,'#583223');r(220,45,39,2,'#ffe491');
  for(let i=0;i<36;i++)r(221-i*.54,47+i,37+i,1,i<16?'#ffbc461b':'#ffbe3610');
  glow(239,48,55,'#ff8c27',.53);glow(239,46,18,'#ffdfa2',.74);
  // Amber, red and green bulbs behind the glass of the date display.
  frame(303,59,90,75,'#191523','#77472b');
  const font={'0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
    O:'75557',C:'74447',T:'72222',N:'57775',V:'55552',':':'02020'};
  ['OCT 26 1985 01:21','OCT 21 2015 07:28','NOV 12 1955 06:38'].forEach((date,j)=>{
    const y=65+21*j,t=['#ff5649','#89fa67','#ffbd4e'][j];
    frame(308,y,80,17,'#180f18','#4e3535');
    let x=312;
    for(const ch of date){
      if(ch===' '){x+=5;continue}
      r(x-1,y+3,4,11,t+'19');
      for(let a=0;a<5;a++)for(let b=0;b<3;b++)
        if(font[ch][a]&(4>>b))r(x+b,y+4+a*2,1,2,t);
      x+=4
    }
    r(310,y+2,76,1,'#ffffff25');glow(381,y+9,13,t,.15)
  });
  for(const x of [306,389])for(const y of [62,130])r(x,y,2,2,gold);
  line(315,64,351,125,'#ffffff16');line(317,64,353,125,'#ffffff14');
  // Filing cabinets with brass label holders and two open drawers.
  r(59,157,353,66,black);r(59,156,353,3,'#9d5733');r(59,159,353,3,'#402422');
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){
    const x=62+i*34,y=163+j*14;
    frame(x,y,33,13,j%2?'#412b29':'#452b23','#56332a');
    r(x+10,y+3,12,5,'#28191f');r(x+11,y+4,10,3,'#b87a44');r(x+12,y+4,8,2,'#e3b674');
    r(x+12,y+5,3+(j*7+i*3)%5,1,'#8755469c');
    r(x+13,y+8,6,2,black);r(x+13,y+8,6,1,'#ffa449');
    for(let n=0;n<3;n++)r(x+3+(i*9+n*5+j)%16,y+4+n*2,3+n*4,1,'#f3c07810');
    r(x,y,33,13,'#180f1e'+(12+((i*7+j)%5)*13).toString(16).padStart(2,'0'))
  }
  for(const [x,y] of [[96,163],[300,177]]){
    r(x,y,34,26,black);
    for(let j=0;j<9;j++)r(x+3+roll(3),y+4+j,26,1,j%2?'#e79239':'#ffe19b');
    frame(x-1,y+12,36,14,'#613c2c');r(x+12,y+15,9,3,gold);r(x+13,y+19,7,1,brass);
    glow(x+16,y+7,27,'#ff9416',.45)
  }
  glow(119,158,82,'#e87c20',.27);
  for(let j=0;j<7;j++)for(let k=0;k<52;k++){
    r(70+14*j-k*.55,161+k,5,1,'#ffa72f18')
  }
  light(157,30);light(355,30);
  // Carved bookcase, brass globe and an old ceramic vase.
  frame(2,27,61,210,'#211420','#613323');
  for(let j=0;j<5;j++){
    const y=70+j*39;
    r(7,y-31,51,29,'#170f1b');r(6,y-2,54,4,'#814226');
    r(6,y-2,53,1,brass);r(7,y+3,52,2,black);
    if(!j)continue;
    let x=9;
    while(x<54){
      const w=4+roll(4),h=17+roll(13),t=['#7b3734','#475456','#844527','#76472d','#4a3041','#865e31'][roll(6)];
      r(x,y-2-h,w-1,h,t);r(x,y-2-h,1,h,'#ffb25447');
      r(x+1,y-h,w-2,1,brass);r(x+1,y-6,w-2,1,brass);
      if(w>5){r(x+1,y-h+4,w-2,5,wood);r(x+2,y-h+5,w-4,2,gold)}
      x+=w
    }
  }
  for(const x of [3,58,406,473]){
    r(x,27,4,210,'#492421');r(x,29,1,205,brass);r(x+2,29,1,205,'#281721')
  }
  oval(23,66,8,2,brass);r(22,56,3,9,'#b97542');r(23,58,1,6,gold);
  oval(23,51,11,11,brass);oval(23,51,10,10,black);oval(23,51,8,8,'#43605b');
  oval(20,48,5,3,'#c58241');oval(25,53,3,4,'#ae713c');
  line(15,59,31,43,gold);line(14,58,30,42,'#663529');
  oval(46,58,6,9,'#c28645');r(43,46,7,10,'#bb7431');r(41,46,11,2,gold);
  oval(46,57,5,5,'#85452e');r(42,53,2,9,'#ffdc7f');
  light(34,24);glow(41,54,38,'#f29730',.28);
  // Three analogue gauges with enamel faces, bakelite knobs and patch cables.
  frame(406,27,71,210,'#2b1d22','#593420');
  for(let x=416;x<472;x+=19){
    const y=65;
    oval(x+5,y,9,13,black);oval(x+5,y-2,9,12,'#bb7c43');oval(x+5,y-2,8,11,'#3f2826');
    oval(x+5,y-2,7,10,'#f4cb87');
    for(let i=0;i<9;i++){
      const a=i*PI/8;
      r(x+5-6*cos(a),y-2-8*sin(a),1,i%2?1:2,dark)
    }
    line(x+5,y+1,x+5+round(4*sin(x)),y-7,'#ad3325');oval(x+5,y+1,1,1,black);
    r(x,y+15,11,2,brass);r(x+2,y+15,7,1,gold)
  }
  for(let j=0;j<3;j++){
    const y=84+32*j;
    frame(412,y,59,30,'#322329','#75452c');
    for(let i=0;i<5;i++){
      const x=420+11*i;
      oval(x,y+11,4,5,black);oval(x,y+10,3,4,'#7c5846');
      line(x,y+10,x+roll(5)-2,y+7,cream);
      r(x-2,y+18,5,7,black);r(x-1,y+17+roll(4),3,4,roll(2)?'#e56b3f':brass);
      r(x-1,y+17,3,1,gold)
    }
  }
  frame(412,180,59,46,'#301d22');
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=419+i*9,y=188+j*12;
    oval(x,y,3,3,brass);oval(x,y,2,2,black)
  }
  for(let i=0;i<3;i++){
    const x=419+9*i,y=188+12*i,t=['#bb4935','#be8239','#557f87'][i];
    for(let j=0;j<30;j++){
      const a=j*PI/29;
      r(x+13-13*cos(a),y+16*sin(a),2,3,t)
    }
  }
  light(442,29);
  for(let i=0;i<64;i++){
    const x=66+roll(124),y=55+roll(145);
    r(x,y,1,1,'#ffee9977')
  }
  // The return walls angle into the set. Resample each strip on the pixel grid
  // so even the small book spines and gauges retain their hard edges.
  if(ctx.canvas?.width===480&&ctx.canvas.height===270&&ctx.getImageData){
    const plate=ctx.getImageData(0,0,480,270),pixels=plate.data,src=pixels.slice();
    for(let y=0;y<270;y++)for(let x=0;x<480;x++){
      const side=Math.max(0,1-Math.min(x,479-x)/62);
      const sy=round(131+(y-131)/(1+.28*side));
      const k=(y*480+x)*4,l=(sy*480+x)*4;
      const shade=y>156&&y<222 ? .12+.22*(y-156)/66 : 0;
      const scale=1-.28*side-.16*((y-132)/142)**2-shade*(1-side),grain=roll(9)-4;
      for(let j=0;j<3;j++)pixels[k+j]=src[l+j]*scale+grain
    }
    ctx.putImageData(plate,0,0)
  }
  ctx.restore()
};
