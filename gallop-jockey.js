// Mounted version of the two athletes. All joints are in the animal's
// rest space (+X is forward, +Y down). The material and face atlases are
// shared with the wardrobe. Foot contacts belong to the animal alone.
window.GallopJockey=(pet,role,kit)=>{
  'use strict';
  const {grid,solid,cloth,bead,tube,fabric,hue,thread,section,bind}=kit;
  const {sin,cos,PI,abs}=Math,tau=PI*2;
  const knight=role==='knight',bear=pet.kind==='bear',saddle=pet.gear?.[1]||0;
  const [cap,coat,cape,boots]=pet[role];
  const leather=[.235,.118,.074],dark=[.093,.068,.07],pewter=[.6,.68,.75],iron=[.25,.285,.32];
  const cream=[.62,.49,.33],skin=[.74,.44,.28];
  const gold=thread(coat),trim=thread(cap),braid=thread(cape),welt=thread(boots);
  const mix=(a,b,t)=>a+(b-a)*t;
  const pitch=knight?.53:.77,C=cos(pitch),S=sin(pitch);
  const base=(bear?37:84)-(saddle?22:9)-34;
  // Tailor's coordinates: lateral, height below the crown, forward.
  // The head is level with the horizon even when the shoulders are low.
  const body=(a,b,d)=>[350+(235-b)*S+d*C,base+(b-235)*C+d*S,-a];
  const [nx,ny]=body(0,62,0);
  const gaze=knight?.037:.094,sg=sin(gaze),cg=cos(gaze);
  const head=(a,b,d)=>[nx+(62-b)*sg+d*cg,ny+(b-62)*cg+d*sg,-a];
  const plain=(x,y,z)=>[x,y,z];
  const ring=(n,fn,col,r,h=.33)=>tube(Array.from({length:n+1},(_,i)=>[...fn(tau*i/n),r]),col,5,h);
  function loft(space,rows,mat,shine=0,n=22){
    grid(rows.length-1,n,(u,v,i,j)=>{
      const [y,cx,cz,a,b,k=1]=rows[i],t=tau*(v-.5);
      const pos=space(cx+a*sin(t),y,cz+b*cos(t));
      return typeof mat==='function'?mat(...pos,t,u,i,j):solid(...pos,mat,k*(.95+.06*cos(6*t)),shine);
    });
  }
  function disk(space,x,y,z,r,id){
    ring(18,t=>space(x+r*sin(t),y+r*cos(t),z),thread(id),1.85,.56);
    grid(20,4,(u,v)=>{
      const a=v*sin(tau*u),b=v*cos(tau*u);
      return cloth(...space(x+r*a,y+r*b,z+3.1-v*v),.5+.28*a,.5+.455*b,1,fabric(id));
    });
  }
  function band(space,y,x,z,w,d,height,id){
    loft(space,[[y,x,z,w,d],[y+height,x,z,w,d]],(X,Y,Z,t,u)=>
      cloth(X,Y,Z,(t/PI+1)/2,u*.096,1.03,fabric(id)),0,28);
    for(const dy of [0,height])ring(20,t=>space(x+w*sin(t),y+dy,z+d*cos(t)),thread(id),1.1);
  }
  // 20: torso. The bottom of the coat wraps the seated pelvis, with the
  // broadest part of the back inclined forward from the saddle.
  bind(20);
  const cut=knight?1.09:1;
  const chest=[[79,0,1,27,24],[91,0,0,54*cut,32],[110,0,0,60*cut,38],[131,0,1,58*cut,40],
    [155,0,1,52*cut,34],[180,0,0,46*cut,30],[204,0,0,48*cut,32],[212,0,0,50*cut,33],
    [235,0,0,56*cut,35],[250,0,-6,57*cut,35],[259,0,-9,45*cut,29],[264,0,-6,19,21]];
  loft(body,chest,(x,y,z,t,u)=>solid(x,y,z,hue(coat),.92+.19*cos(12*t)+.06*sin(31*u),.05),0,36);
  grid(18,20,(u,v)=>{
    const y=95+u*100,[,,,a,b]=section(chest,y),t=(v-.5)*2.12;
    return cloth(...body((a+2)*sin(t),y,(b+2)*cos(t)),v,u,.94,fabric(coat));
  });
  // Side tailoring and articulated silver scales on the tournament doublet.
  for(const s of [-1,1]){
    if(knight){
      for(let n=0;n<6;n++)grid(3,14,(u,v)=>{
        const y=102+n*14+15*u+5*(1-v),t=(.82+1.92*v)*s,[,,,a,b]=section(chest,y);
        return solid(...body((a+5+3*u)*sin(t),y,(b+6+3*u)*cos(t)),u===1?gold:pewter,.96-.38*u,.46);
      });
    }else{
      grid(14,15,(u,v)=>{
        const y=117+u*79,t=(1.03+.99*v)*s,[,,,a,b]=section(chest,y);
        return cloth(...body((a+2)*sin(t),y,(b+2)*cos(t)),v,u,.97,fabric(coat));
      });
    }
  }
  loft(body,[[193,0,0,53*cut,36],[201,0,0,53*cut,37],[214,0,0,54*cut,37]],leather,.21,30);
  for(const y of [194,213])ring(28,t=>body(54*cut*sin(t),y,37*cos(t)),gold,1.8);
  disk(body,0,203,38,12,coat);
  for(const s of [-1,1])for(let i=1;i<=5;i++)
    bead(...body(54*cut*sin(.32*i)*s,203,37*cos(.32*i)),2.4,2.4,2.7,gold,.6,6);
  loft(body,[[43,0,0,19,20],[74,0,0,21,20],[99,0,0,26,23]],skin);
  // Scarf rolls, shoulder folds and a pair of brooches at the collar.
  for(let n=0;n<3;n++){
    const r=31+n*5;
    ring(26,t=>body(r*sin(t),80+n*6+5*cos(t+n*.4),(r-3)*cos(t)),hue(cape),7,.06);
  }
  for(const s of [-1,1]){
    const collar=[[s*17,83,-34,14],[s*50,91,-34,14],[s*64,102,5,12],[s*48,103,27,10],[s*30,104,34,8]];
    tube(collar.map(([a,b,d,r])=>[...body(a,b,d),r]),hue(cape),10);
    tube(collar.map(([a,b,d])=>[...body(a,b+8,d+5),2]),braid,5);
    disk(body,34*s,104,37,10,cape);
  }
  bind(21);
  window.GallopHead(pet,role,head,kit,true);
  const hat=knight?
    [[-21,0,-2,.1,.1],[-12,0,-3,13,15],[0,0,-4,25,28],[12,0,-3,31,33],[24,0,-3,32,34]]:
    [[-8,0,-4,.2,.2],[-2,0,-3,19,22],[6,0,-2,27,30],[13,0,-1,31,34],[24,0,-1,30,33]];
  loft(head,hat,(x,y,z,t,u)=>solid(x,y,z,knight&&cos(6*t)<.45?pewter:hue(cap),.95+.13*cos(t*6),knight?.62:.12),0,42);
  band(head,15,0,-2,32,35,9,cap);
  if(knight){
    for(let i=0;i<8;i++){
      const t=i*tau/8;
      tube(hat.map(([y,,z,a,b])=>[...head((a+1)*sin(t),y,z+(b+1)*cos(t)),1.4]),trim,6,.45);
    }
    bead(...head(0,-19,-2),5,7,5,trim,.6);
    for(const s of [-1,1]){
      loft(head,[[22,s*28,-3,6,17],[37,s*29,1,6,16],[54,s*27,4,6,14],[65,s*25,5,3,7]],iron,.4);
      tube([[s*29,22,17],[s*29,42,18],[s*25,64,13]].map(p=>[...head(...p),2]),trim,6,.5);
    }
  }else{
    bead(...head(0,-5,-3),5,4,5,trim,.25);
    grid(13,5,(u,v)=>{
      const t=(u-.5)*PI;
      return solid(...head(29*sin(t),20+v*5-3*cos(t),14+cos(t)*(20+20*v)),v===1?trim:hue(cap),.95,.16);
    });
  }
  disk(head,0,17,33,knight?7:5,cap);
  // 22: a trailing mantle divided into two curved, embroidered wings.
  // Pinned seam at the shoulders, free trailing hem in the local -X direction.
  bind(22);
  const [pinX,pinY]=body(0,87,-30),length=(knight?298:211)+cape*7;
  for(const s of [-1,1]){
    function fold(u,v){
      const scallop=16*v*v+7*cos(v*PI*4);
      const x=pinX-(length-scallop)*u+14*v*v;
      const flute=sin(PI*v*5+u*5)*(4+5*u)*v;
      const y=pinY+u*(knight?50:34)+v*v*(knight?60:41)+7*sin(u*tau+v*.6)-7+flute;
      const z=sin(v*1.76)*(56+u*(knight?66:34))+flute*.74;
      return [x,y,z*s];
    }
    grid(24,16,(u,v)=>cloth(...fold(u,v),1-u,v,.88+.13*cos(PI*v*5+u*5),fabric(cape)));
    tube(Array.from({length:25},(_,j)=>[...fold(j/24,1),2.3]),braid,5,.3);
    tube(Array.from({length:17},(_,j)=>[...fold(1,j/16),2.1]),braid,5,.3);
  }
  for(const s of [-1,1]){
    const legZ=bear?199:174;
    // 24: hip, flexed knee, calf and foot. Leather straps are tensioned
    // above the iron and the ball of the foot rests on its tread.
    bind(24);
    const leg=(x,y,z)=>[x,base+y,s*z];
    tube([[350,4,36,36],[367,14,66,34],[393,34,96,32],[420,60,125,29],
      [440,77,legZ-27,26],[443,88,legZ-22,25],[442,96,legZ-20,21],
      [431,106,legZ-13,19],[410,133,legZ-5,20]].map(([x,y,z,r])=>[...leg(x,y,z),r]),
      knight?iron:cream,21,.08);
    // Folds above the knee and the cloth stripe down the breeches.
    tube([[350,3,69,3],[374,9,92,3],[395,28,125,3],[422,52,148,3],
      [442,76,legZ-2,3],[444,90,legZ+1,3]].map(([x,y,z,r])=>[...leg(x,y,z),r]),hue(coat),6,.1);
    const shin=[[100,437,legZ-16,22,22],[113,427,legZ-12,25,24],[125,416,legZ-6,26,24],
      [138,404,legZ-2,23,22],[171,378,legZ,17,17],[180,374,legZ,16,16],[190,370,legZ,16,16],
      [200,368,legZ,15,16],[211,369,legZ,18,16]];
    loft(leg,shin,(x,y,z,t,u,i)=>solid(x,y,z,i>1&&i<7&&cos(t)>.2?hue(boots):leather,
      .89+.12*cos(t*4)+.06*cos(28*u),.16),0,16);
    for(const direction of [-1,1]){
      tube(shin.map(([y,x,z,w,d])=>[...leg(x+direction*w*.89,y,z+d*.52),1.6]),welt,5,.34);
    }
    band(leg,108,430,legZ-12,29,25,12,boots);
    band(leg,182,373,legZ,19,18,7,boots);
    disk(leg,420,129,legZ+19,9,boots);
    if(knight){
      bead(...leg(452,85,legZ-20),18,24,24,pewter,.52);
      disk(leg,448,85,legZ+1,9,coat);
    }
    loft(leg,[[193,372,legZ,15,16],[204,378,legZ,23,18],[210,388,legZ,34,19],
      [216,391,legZ,39,19],[222,391,legZ,40,19]],leather,.16,18);
    loft(leg,[[220,391,legZ,41,20],[227,391,legZ,41,20],[227,391,legZ,.1,.1]],dark,.04,18);
    if(knight)bead(...leg(412,215,legZ),20,10,19,iron,.46);
    // The stirrups stay with the saddle when the two meshes separate.
    bind(26);
    const girth=[[394,15,49,6],[393,40,101,6],[390,87,legZ-37,6],
      [388,135,legZ-10,6],[390,184,legZ,6]];
    tube(girth.map(([x,y,z,r])=>[...leg(x,y,z),r]),leather,7);
    tube([[389,178,legZ,4],[396,188,legZ+22,4],[400,218,legZ+28,4],
      [400,229,legZ+25,4],[400,229,legZ-25,4],[400,218,legZ-28,4],
      [396,188,legZ-22,4],[389,178,legZ,4]].map(([x,y,z,r])=>[...leg(x,y,z),r]),welt,7,.54);
    // 25: the elbow stays outside the chest, with the forearm directed to
    // the same grip used as the first point of the reins below.
    bind(25);
    const handX=knight?560:584,handY=base-56;
    const [sx,sy]=body(0,106,0),elbowX=handX-98,elbowY=handY+(knight?16:31);
    const arm=(x,y,z)=>[x,y,z*s];
    const sleeve=[[sx-12,sy-10,49,15],[sx-4,sy-5,61,23],[sx+6,sy+7,68,25],
      [mix(sx,elbowX,.38),mix(sy,elbowY,.38),76,23],[mix(sx,elbowX,.55),mix(sy,elbowY,.55),80,20],
      [mix(sx,elbowX,.68),mix(sy,elbowY,.68),82,21],[elbowX-3,elbowY-8,83,18],
      [elbowX,elbowY,83,18],[elbowX+14,elbowY-3,79,18],[elbowX+28,elbowY-7,76,17]];
    tube(sleeve.map(([x,y,z,r])=>[...arm(x,y,z),r]),hue(coat),19,.06,
      (x,y,z,k,i,v)=>solid(x,y,z,i===4?gold:hue(coat),(.85+.21*k)*(.93+.12*cos(v*PI*14)),.1));
    if(knight){
      for(let j=0;j<3;j++){
        const w=30-2*j,x=sx+4+j*5,y=sy-26+j*12;
        loft(arm,[[y,x,65,j?24:8,j?22:9],[y+8,x,65,w,29],[y+19,x,65,w+2,30]],pewter,.56,16);
        ring(18,t=>arm(x+(w+2)*sin(t),y+19,65+30*cos(t)),gold,2);
      }
    }else{
      bead(...arm(sx,sy,62),26,25,26,hue(coat),.08);
    }
    disk(arm,sx+3,sy+2,knight?96:88,14,coat);
    // A ribbed leather glove with a turned cuff and separate fingers.
    tube([[elbowX+9,elbowY-1,79,19],[elbowX+16,elbowY-2,78,20],
      [elbowX+25,elbowY-4,76,19],[handX-25,handY+5,61,14],
      [handX-17,handY+3,59,15],[handX-9,handY+1,57,14]].map(([x,y,z,r])=>[...arm(x,y,z),r]),
      knight?iron:leather,16,.22,(x,y,z,k,i)=>solid(x,y,z,i===1||i===4?gold:knight?iron:leather,.81+.21*k,.26));
    bead(...arm(handX-1,handY,54),18,14,13,leather,.17,12);
    for(let i=0;i<4;i++)bead(...arm(handX+7-i*6,handY+6,51),4.6,10-i,10,leather,.12,7);
    bead(...arm(handX+8,handY-9,50),11,6,7,leather,.18,8);
    // 23: split reins, rising around the withers before turning down to
    // the bridle. The terminal points are in the skull's unposed space.
    bind(23);
    const ringX=bear?813:848,ringY=bear?163:255;
    const stops=[[0,handX,handY,54],[.18,handX+37,handY+21,91],
      [.4,handX+86,handY+65,135],[.63,ringX-113,ringY*.55,147],
      [.84,ringX-54,ringY-29,112],[1,ringX-10,ringY-6,65]];
    const rein=Array.from({length:22},(_,j)=>{
      const [,x,y,z]=section(stops,j/21);
      return [...arm(x,y,z),j===20?5.3:3.5];
    });
    tube(rein,leather,8,.13,(x,y,z,k,i,v)=>solid(x,y,z,i===20||v===.5?thread(pet.tack?.[0]??pet.skin):leather,k+.15,.23));
  }
  bind(0);
};
