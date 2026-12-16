// Artwork for the launcher. Each face is sampled from one of the six channel marks.
// The face and its raised edge are projected independently from a rotating disc.
window.gemsCover=(canvas,atlas)=>{
  'use strict';
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,W=1600,H=900;
  const surface=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const bg=surface(canvas.width,canvas.height),screen=canvas.getContext('2d',{alpha:false});
  let c=bg.getContext('2d',{alpha:false});
  const transform=()=>c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  const ramp=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  const linear=(x,y,u,v,...colors)=>ramp(c.createLinearGradient(x,y,u,v),colors);
  const disc=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  function ring(x,y,r,color,w,a=0,b=tau){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
  }
  function bloom(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shine(x,y,r,color='#b9ffff'){
    c.save();c.translate(x,y);bloom(0,0,r*2.7,color+'7f');
    c.rotate(.15);c.fillStyle='#fff';c.beginPath();c.moveTo(-r,0);
    for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,0,-r);c.rotate(pi/2)}
    c.fill();c.restore()
  }
  const palette=['#d7f8ff','#008aff','#070919','#141632','#844bff','#fbfdff'];
  // Small raised discs for the circular board, and glossy textured fronts for the three hero pieces.
  function face(id){
    const size=600,part=surface(size,size),g=part.getContext('2d');
    g.drawImage(atlas,id%3*size,Math.floor(id/3)*size,size,size,0,0,size,size);
    g.globalCompositeOperation='source-atop';
    const lacquer=g.createLinearGradient(94,8,388,593);
    lacquer.addColorStop(0,'#ffffff95');lacquer.addColorStop(.24,'#c7e4ff18');
    lacquer.addColorStop(.55,'#2523ad00');lacquer.addColorStop(.91,'#1a09572e');lacquer.addColorStop(1,'#82eaff9e');
    g.fillStyle=lacquer;g.fillRect(0,0,size,size);
    const edge=g.createRadialGradient(300,300,256,300,300,300);
    edge.addColorStop(0,'#ffffff00');edge.addColorStop(.51,'#30307d14');edge.addColorStop(.78,'#b5faff30');
    edge.addColorStop(.9,'#efffffcd');edge.addColorStop(.96,'#12245333');edge.addColorStop(1,'#2143c4');
    g.fillStyle=edge;g.fillRect(0,0,size,size);
    const rim=g.createRadialGradient(300,300,64,300,300,82);
    rim.addColorStop(0,'#092881ab');rim.addColorStop(.52,'#bfeaff7d');rim.addColorStop(1,'#7aa3ff00');
    g.fillStyle=rim;g.fillRect(150,150,300,300);
    const spot=g.createLinearGradient(77,20,245,263);
    spot.addColorStop(0,'#ffffffcd');spot.addColorStop(.5,'#ffffff36');spot.addColorStop(1,'#e1fcff03');
    g.fillStyle=spot;g.beginPath();g.ellipse(145,52,327,154,-.4,0,tau);g.fill();
    return part
  }
  const faces=palette.map((_,i)=>face(i));
  function planeMark(id,x,y,r){c.drawImage(faces[id],x-r,y-r,2*r,2*r)}
  function paintBoard(){
    c.save();c.translate(804,587);c.rotate(-.128);c.scale(1,.345);
    const edge=linear(-756,0,750,0,'#0e1263','#347df9','#07134a','#38219a','#12215e','#4dafff','#070a51');
    disc(0,133,758,edge);
    for(let i=0;i<5;i++)ring(0,108-i*20,757,i===1?'#13d5ff':'#080345',i===1?10:4,0,pi);
    disc(0,12,762,'#196cff');
    disc(0,0,760,linear(-700,0,740,0,'#107aff','#bbfaff','#0077ff','#1190ff','#66f7ff','#95ffff'));
    disc(0,0,746,'#04114c');
    for(let i=0;i<20;i++){
      const a=i*tau/20;
      for(const [low,high,one,two] of [[292,484,'#28217d','#301968'],[493,709,'#153e92','#0f2567']]){
        c.fillStyle=i%2?one:two;
        c.beginPath();c.arc(0,0,high,a-.15,a+.15);c.arc(0,0,low,a+.15,a-.15,true);c.fill()
      }
    }
    for(const r of [738,711,492,294,263]){
      const tint=r>500?'#00ceff':'#b96bff';
      c.shadowColor=tint;c.shadowBlur=14;ring(0,0,r,tint,10);c.shadowBlur=0;ring(0,-2,r,'#c6faff',3)
    }
    disc(0,0,265,linear(-170,-120,140,170,'#070a4a','#2027aa','#060636'));
    ring(0,0,195,'#584eee',7);ring(0,0,160,'#159fff',4);
    for(const [r,s] of [[585,78],[384,50]]){
      const ids=r>500?[4,0,2,1,5,5,5,1,3,4,0,3,1,2,5,4,2,1,0,2]:[2,1,4,3,0,1,2,4,5,3,4,5,2,0,4,5,3,1,4,2];
      for(let i=0;i<20;i++){
        const a=i*tau/20,x=r*cos(a),y=r*sin(a),id=ids[i];
        const combo=r>500&&i>=4&&i<=6;
        if(combo){bloom(x,y,s*2.05,'#04edffb5');ring(x,y,s+8,'#7cffff',5)}
        disc(x,y,s+1,'#050a28');disc(x,y-13,s,palette[id]);
        disc(x,y-17,s,linear(x-s,0,x+s,0,'#4c45ca','#020625','#2842aa'));
        if(id===0||id===3)disc(x,y-29,s,id===0?'#384478':'#75caf8');
        planeMark(id,x,y-37,s);ring(x,y-37,s,'#bce3ff60',2.4)
      }
    }
    c.restore()
  }
  function orbit(x,y,rx,ry,angle,start,end,color,w){
    c.save();c.translate(x,y);c.rotate(angle);
    const shine=linear(-rx,0,rx,0,color+'00',color+'6a',color+'00',color+'cb',color+'ff');
    c.lineCap='round';c.beginPath();c.ellipse(0,0,rx,ry,0,start,end);
    c.strokeStyle=shine;c.lineWidth=w;c.shadowColor=color;c.shadowBlur=16;c.stroke();
    c.strokeStyle='#ffffff86';c.shadowBlur=0;c.lineWidth=w*.2;c.stroke();c.restore()
  }
  function backdrop(){
    transform();c.fillStyle=linear(0,0,1240,880,'#080c45','#112d9b','#120958','#071142');c.fillRect(0,0,W,H);
    bloom(710,360,760,'#185affdc');bloom(1170,395,560,'#681bffba');bloom(385,495,485,'#008affbd');
    let seed=2384;const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<175;j++){
      const x=random()*W,y=random()*H,r=random()*2.9;
      disc(x,y,r,'#c0f6ff6a');if(j%18===0)bloom(x,y,35,'#30f0ff52')
    }
    orbit(810,381,829,216,-.255,-2.72,.99,'#2bf7ff',6);
    orbit(826,370,737,235,-.32,-3.1,-.12,'#ba6cff',3);
    orbit(793,385,841,252,-.3,-1.62,.76,'#256dff',2);
    paintBoard();
    c.save();c.translate(827,436);c.scale(1,.5);bloom(0,0,560,'#6416ff94');c.restore();
    shine(112,435,18);shine(1378,136,18);shine(574,134,14);shine(1298,710,12)
  }
  backdrop();c=screen;transform();
  const tau3=tau/3;
  function token(id,x,y,r,tilt,yaw,roll,t){
    // Orthographic projection Rz * Ry * Rx, with the rim extending behind its face.
    const a=cos(roll)*cos(yaw),b=sin(roll)*cos(yaw);
    const d=cos(roll)*sin(yaw)*sin(tilt)-sin(roll)*cos(tilt);
    const e=sin(roll)*sin(yaw)*sin(tilt)+cos(roll)*cos(tilt);
    const z=cos(roll)*sin(yaw)*cos(tilt)+sin(roll)*sin(tilt);
    const v=sin(roll)*sin(yaw)*cos(tilt)-cos(roll)*sin(tilt);
    const depth=r*.23,dx=-depth*z,dy=-depth*v;
    c.save();c.translate(x,y);
    bloom(0,0,r*1.65,id===4?'#d85fff93':'#18ebff87');
    // Back lip, cut-out, and a continuous band of individually lit edge facets.
    c.save();c.translate(dx,dy);c.transform(a,b,d,e,0,0);
    disc(0,0,r,'#170c64');ring(0,0,r,'#62dcff',3);c.restore();
    const sheen=linear(-r,0,r,0,'#a0f7ff','#237eda','#211488','#1143b0','#2c0f65','#7c58ff','#d5ffff');
    const side=(u,k)=>{
      const h=cos(u)*r,j=sin(u)*r;
      return [h*a+j*d+dx*k,h*b+j*e+dy*k]
    };
    c.fillStyle=sheen;
    for(let i=0;i<90;i++){
      const start=i*tau/90,end=(i+1.12)*tau/90;
      c.beginPath();c.moveTo(...side(start,0));c.lineTo(...side(end,0));c.lineTo(...side(end,1));c.lineTo(...side(start,1));c.fill()
    }
    c.transform(a,b,d,e,0,0);
    disc(0,0,r,linear(0,-r,0,r,'#123c94','#060738','#1c1956'));
    const h=r*2/9;
    disc(0,0,h+1,linear(-h*.6,-h,h,h,'#040c42','#080937','#1264cb','#8b81f9'));
    c.save();c.beginPath();c.arc(0,0,h,0,tau);c.clip();disc(dx*.75,dy*.75,h,'#10165b');c.restore();
    planeMark(id,0,0,r);
    ring(0,0,r,'#ffffffac',2);
    ring(0,0,r*.973,'#fff',3.3,3.54+t*.055,4.43+t*.055);
    ring(0,0,r*.962,'#ffffff74',r*.032,3.69+t*.055,4.21+t*.055);
    ring(0,0,r*.965,'#a4fcffab',2.3,.57,1.51);
    if(id===4){
      c.save();c.globalAlpha=.78;c.fillStyle=linear(h,0,r,0,'#28004f','#200254','#560481');
      c.fillRect(h-1,-1.2,r-h+1,2.4);c.restore()
    }
    const a0=3.98+.26*t;
    shine(r*.976*cos(a0),r*.976*sin(a0),r*(.089+.034*t));
    c.restore()
  }
  return function render(t=0){
    c.drawImage(bg,0,0,W,H);
    const lift=sin(t),swing=cos(t*.7);
    token(5,410-7*lift,375+16*sin(t+tau3),148,.38+.1*lift,.52+.1*swing,-.19+.075*lift,swing);
    token(1,1218+7*lift,331+17*sin(t-tau3),158,.42+.09*swing,-.44-.13*lift,.22-.06*swing,lift);
    token(4,812+9*swing,304+14*lift,233,.28+.075*swing,.3-.13*lift,-.085+.08*swing,-lift);
    orbit(744,359,771,251,-.21,.04,2.57,'#16dfff',5);
    orbit(755,369,753,246,-.21,.43,2.17,'#d292ff',2);
    shine(791,736,15+6*swing);shine(1382,439,20+6*lift);shine(340,671,11+6*lift)
  }
};