// The standing and mounted figures share the same face landmarks and material.
// Coordinates are measured in each 627 px cell, from brow to chin.
window.GallopHead=(pet,role,head,kit,mounted)=>{
  const {grid,vertex,solid,bead}=kit,{sin,cos,abs,min,max,exp,PI}=Math;
  const host=window.Gallop.host(pet,role),blue=pet.kind==='bear',knight=role==='knight';
  const profiles={
    rebizova:{cx:328,half:183,jaw:.92,nose:7,hair:[.59,.36,.15],rows:[41,100,176,219,268,298,342,380,404,460,487,540,569,580]},
    galperin:{cx:305,half:198,jaw:1.04,nose:9,hair:[.29,.15,.075],rows:[41,102,183,233,269,300,335,367,388,440,478,548,581,593]},
    gasilin:{cx:324,half:202,jaw:.99,nose:9,hair:[.85,.54,.365],rows:[41,94,168,218,259,291,340,376,401,464,494,552,579,589]},
    dudulina:{cx:315,half:189,jaw:.84,nose:7.8,hair:[.102,.056,.03],rows:[41,100,178,217,272,306,354,387,410,470,492,536,563,576]}
  };
  const profile=host&&profiles[host.id],cell=host?.cell??(Number(blue)+2*Number(knight));
  const brown=profile?.hair||(blue?[.14,.075,.04]:knight?[.35,.15,.07]:[.52,.3,.135]);
  const skull=[[0,15,-1,40],[12,26,-2,67],[23,28,0,143],[29,28,-1,184],[34,27,-2,221],
    [38,27,-1,252],[43,27,-1,296],[48,26,0,337],[51,26,-1,364],[57,24,0,412],
    [61,23,-1,449],[68,19,0,509],[72,12,2,553],[74,4,8,570]];
  const tint=host?[1.04,1.045,1.055]:[1.11,1.1,1.08];
  grid(skull.length-1,48,(u,v,i)=>{
    const [y,r,d,row]=skull[i],t=(v-.5)*PI*2,s=abs(t);
    const nose=exp(-t*t*19)*max(0,1-abs(y-47)/17)*(profile?.nose??9);
    const z=d+(r+4)*cos(t)+nose+(y>57?(y-57)*.86:0);
    const jaw=1+((profile?.jaw??1)-1)*min(1,max(0,(y-43)/19));
    const pos=head(r*jaw*sin(t),profile?y+max(0,y-23)*.084:y,z);
    if(s>=1.53){
      const bare=profile&&(host.id==='gasilin'||y>48);
      return bare?solid(...pos,[.83,.51,.34],.96):solid(...pos,brown,.84+.16*cos(25*t));
    }
    const dx=profile?profile.half*1.03*(1-.38*min(1,max(0,(y-48)/19)))*(.82*sin(t)+.18*t/1.53):Math.sign(t)*min(209,143*s);
    const tx=cell%2*627+(profile?.cx??316)+dx;
    const ty=(cell>>1)*627+(profile?.rows[i]??row);
    const p=vertex(...pos,host?3:2,tx/1254,ty/1254,tint,.95+.08*cos(t));
    if(y===34&&s<.93&&s>.25)p.blink=(host?24:33)/1254;
    return p;
  });
  if(host)return window.GallopHair(host.id,knight,head,kit,mounted);
  const ball=(x,y,z,a,b,c,color)=>bead(...head(x,y,z),mounted?c:a,b,mounted?a:c,color);
  for(const s of [-1,1]){
    ball(s*27,40,-1,5,9,5,[.74,.44,.28]);
    ball(s*25,23,-9,5,13,16,brown);
  }
  ball(0,30,-12,28,26,23,brown);
};

window.GallopRider=(pet,role,kit)=>{
  'use strict';
  const {feet,grid,solid,cloth,bead,tube,fabric,hue,thread,section,bind}=kit;
  const {sin,cos,PI,abs,max,min}=Math,tau=PI*2;
  const knight=role==='knight';
  const [cap,coat,cape,boots]=pet[role],cut=knight?1.09:1;
  const leather=[.235,.118,.074],dark=[.093,.068,.07],pewter=[.53,.61,.68],iron=[.25,.285,.32];
  const cream=[.96,.84,.64],skin=[.74,.44,.28];
  const gleam=thread(coat);
  const mix=(a,b,t)=>a+(b-a)*t;
  function loop(n,fn,c,r,l=.35){
    tube(Array.from({length:n+1},(_,i)=>[...fn(tau*i/n),r]),c,7,l);
  }
  // Ring data: y, centre X, centre Z, lateral and sagittal radii.
  function loft(rows,mat,shine=0,n=22){
    grid(rows.length-1,n,(u,v,i,j)=>{
      const [y,cx,cz,a,b,k=1]=rows[i],t=tau*(v-.5);
      const x=cx+a*sin(t),z=cz+b*cos(t);
      return typeof mat==='function'?mat(x,y,z,t,u,i,j):solid(x,y,z,mat,k*(.94+.07*cos(6*t)),shine);
    });
  }
  function disk(x,y,z,r,id){
    bead(x,y,z,r+1.3,r+1.3,3,thread(id),.58,15);
    grid(24,5,(u,v)=>{
      const a=v*sin(tau*u),b=v*cos(tau*u);
      return cloth(x+r*a,y+r*b,z+4-v*v,.5+.28*a,.5+.455*b,1,fabric(id));
    });
  }
  function band(y,x,z,w,d,height,id){
    loft([[y,x,z,w,d],[y+height,x,z,w,d]],(X,Y,Z,t,u)=>
      cloth(X,Y,Z,(t/PI+1)/2,u*.096,1.03,fabric(id)),0,32);
    for(const dy of [0,height])loop(28,t=>[x+w*sin(t),y+dy,z+d*cos(t)],thread(id),1.1);
  }
  bind(0);
  // Weight is set back over one heel, boots turned slightly outwards.
  for(const s of [-1,1]){
    const x=s*47,z=s*11,base=boots===2?[.16,.19,.25]:leather;
    feet.push([x,z+10]);
    loft([[215,s*25,1,29,30],[251,s*26,0,30,31],[285,s*31,2,27,29],[324,s*36,z+6,21,24],
      [337,s*36,z+6,23,23,.7],[343,s*36,z+7,21,22],[351,s*36,z+6,23,23],[374,s*39,z+3,19,22]],knight?iron:[.24,.18,.16]);
    loft([[349,s*38,z+5,23,25],[362,s*38,z+4,25,24],[371,s*39,z+4,24,24,.6],[395,s*41,z,22,22],
      [433,x,z-3,16,16],[449,x,z-2,15,16,.72],[455,x,z-1,16,16],[460,x,z,15,15,.74],[475,x,z,17,17]],base,.18);
    band(350,s*38,z+5,25,26,13,boots);
    loft([[365,s*38,z+4,26,27],[390,s*41,z,24,25],[430,x,z-3,18,18]],
      (X,Y,Z,t,u)=>solid(X,Y,Z,abs(t)<1.07?hue(boots):base,.89+.12*cos(t*4),.15));
    for(const d of [-1,1])tube([[s*38+21*d,365,z+17,1.6],[s*41+19*d,391,z+11,1.6],[x+15*d,430,z+5,1.2]],thread(boots),6,.46);
    disk(s*38,371,z+29,7,boots);
    band(439,x,z-1,17,18,8,boots);
    loft([[454,x,z,15,16],[467,x+s*2,z+5,17,22],[477,x+s*5,z+13,18,32],
      [482,x+s*6,z+16,18,38],[489,x+s*6,z+16,18,39],[494,x+s*6,z+16,19,39]],base,.18);
    loft([[492,x+s*6,z+16,19,39],[500,x+s*6,z+16,19,39],[500,x+s*6,z+16,.1,.1]],dark);
    if(knight)bead(x+s*7,481,z+37,17,10,19,iron,.46);
  }
  // A lined, fluted cape folds behind the independent sleeves.
  bind(2);
  const drop=(knight?280:132)+cape*13;
  function fold(u,v){
    const t=2*u-1,w=(knight?83:69)+v*(knight?38:29);
    const y=89+v*(drop-22*t*t+6*cos(10*PI*u));
    const z=-53-39*v+6*t*t+sin(11*PI*u)*mix(4,11,v);
    return [t*w,y,z];
  }
  grid(38,25,(u,v)=>{
    const [x,y,z]=fold(u,v);
    return cloth(x,y,z,u,v,.79+.21*sin(u*PI*11),fabric(cape));
  });
  for(const k of [0,1])tube(Array.from({length:26},(_,j)=>[...fold(k,j/25),2.1]),thread(cape),6,.25);
  tube(Array.from({length:39},(_,j)=>[...fold(j/38,1),2.4]),thread(cape),6,.32);
  bind(0);
  const body=[[79,0,1,27,24],[91,0,0,54*cut,32],[110,0,0,60*cut,38],[131,0,1,58*cut,40],
    [155,0,1,52*cut,34],[180,0,0,46*cut,30],[204,0,0,48*cut,32],[212,0,0,50*cut,33],
    [235,0,0,56*cut,35],[knight?279:254,0,0,63*cut,39]];
  loft(body,(x,y,z,t,u)=>solid(x,y,z,hue(coat),.92+.19*cos(12*t),.05));
  // Embroidered front panel with heraldic motif and folded brocade skirt.
  grid(21,19,(u,v)=>{
    const y=100+u*99,[,cx,cz,a,b]=section(body,y),t=(v-.5)*2.12;
    return cloth(cx+(a+2)*sin(t),y,cz+(b+2)*cos(t),v,u,.94,fabric(coat));
  });
  const hem=body.at(-1)[0];
  grid(11,46,(u,v)=>{
    const y=mix(213,hem,u),t=(v-.5)*tau,[,,,a,b]=section(body,y),flute=3*u*sin(t*16);
    const x=(a+3+flute)*sin(t),z=(b+4+flute)*cos(t);
    if(u>.84)return cloth(x,y,z,(.5+v*3)%1,(u-.84)*.56,1,fabric(coat));
    return solid(x,y,z,knight&&abs(t)>.55?iron:hue(coat),.91+.18*cos(t*16),knight?.2:.05);
  });
  if(knight){
    // Curved overlapping silver side panels, gold piping and the coloured tabard.
    for(const side of [-1,1])for(let n=0;n<6;n++){
      grid(3,14,(u,v)=>{
        const y=102+n*14+15*u+5*(1-v),t=(.82+1.92*v)*side,[,,,a,b]=section(body,y);
        return solid((a+5+3*u)*sin(t),y,(b+6+3*u)*cos(t),u===1?gleam:pewter,.96-.38*u,.46);
      });
    }
  }
  loft([[193,0,0,53*cut,36],[201,0,0,53*cut,37],[214,0,0,54*cut,37]],leather,.21,32);
  for(const y of [194,213])loop(32,t=>[54*cut*sin(t),y,37*cos(t)],gleam,1.8);
  disk(0,203,38,12,coat);
  for(const s of [-1,1]){
    for(let i=1;i<=5;i++)bead(54*cut*sin(.32*i)*s,203,37*cos(.32*i),2.4,2.4,2.7,gleam,.6,6);
    bind(3);
    const arm=s*(knight?74:68),hand=arm+s*13;
    loft([[91,arm*.81,0,11,12],[96,arm*.95,0,17,21],[105,arm,-1,21,24],[131,arm,-5,21,22],[160,arm+s*7,-7,19,22],
      [182,hand,-9,16,18],[190,hand,-9,18,19],[198,hand,-6,16,18],[211,hand,-3,17,18],[247,hand,8,13,14]],
      (x,y,z,t,u)=>solid(x,y,z,hue(coat),.94+.18*cos(t*9)+.06*cos(32*u),.05));
    if(knight){
      for(let j=0;j<3;j++){
        const yy=86+j*13,w=26-j*1.6;
        loft([[yy,arm,-1,j?21:8,j?22:8],[yy+8,arm,-1,w,29],[yy+19,arm,-1,w+2,30]],pewter,.56);
        loop(22,t=>[arm+(w+2)*sin(t),yy+19,30*cos(t)-1],gleam,2);
      }
    }else{
      band(121,arm,-3,22,25,11,coat);
      band(169,arm+s*9,-8,20,22,9,coat);
    }
    loft([[201,hand,-6,18,20],[214,hand,-3,18,20],[243,hand,8,15,15],[248,hand,9,15,15]],knight?iron:leather,.24);
    band(202,hand,-6,19,21,8,coat);band(237,hand,7,16,18,8,coat);
    bead(hand,258,10,13,19,15,leather,.17);
    for(let j=0;j<4;j++)bead(hand+s*(6-j*1.8),269+cos(j-1)*3,21-7*j,6,11-j,4.6,leather,.13,7);
    bead(hand-s*7,261,23,6,13,6,leather,.12,8);
    bind(0);
  }
  loft([[48,0,0,17,20],[74,0,0,21,20],[92,0,0,26,23]],skin);
  for(let n=0;n<4;n++){
    const r=31+n*4;
    loop(36,t=>[r*sin(t),78+n*5+4*cos(t+n*.4),(r-3)*cos(t)],hue(cape),7,.06);
  }
  for(const s of [-1,1]){
    const collar=[[s*17,83,-34,14],[s*50,91,-34,14],[s*64,102,5,12],[s*48,103,27,10],[s*30,104,34,8]];
    tube(collar,hue(cape),13);
    tube(collar.map(([x,y,z])=>[x,y+8,z+5,2]),thread(cape));
    disk(34*s,104,37,10,cape);
  }
  if(!knight){
    grid(15,8,(u,v)=>{
      const t=u*4;
      return cloth(-32-11*sin(t)+20*(v-.5),106+75*u-abs(v-.5)*10*u,40+6*sin(PI*u),v,u*.7,.91,fabric(cape));
    });
  }
  bind(1);
  window.GallopHead(pet,role,(x,y,z)=>[x,y,z],kit,false);
  const trim=thread(cap);
  const hat=knight?
    [[-21,0,-2,.1,.1],[-12,0,-3,13,15],[0,0,-4,25,28],[12,0,-3,31,33],[24,0,-3,32,34]]:
    [[-8,0,-4,.2,.2],[-2,0,-3,19,22],[6,0,-2,27,30],[13,0,-1,31,34],[24,0,-1,30,33]];
  loft(hat,(x,y,z,t,u)=>solid(x,y,z,knight&&cos(6*t)<.45?pewter:hue(cap),.95+.13*cos(t*6),knight?.62:.12),0,48);
  band(15,0,-2,32,35,9,cap);
  if(knight){
    for(let i=0;i<8;i++){
      const t=i*tau/8;
      tube(hat.map(([y,,z,a,b])=>[(a+1)*sin(t),y,z+(b+1)*cos(t),1.4]),trim,6,.45);
    }
    bead(0,-19,-2,5,7,5,trim,.6);
    for(const s of [-1,1]){
      loft([[22,s*28,-3,6,17],[37,s*29,1,6,16],[54,s*27,4,6,14],[65,s*25,5,3,7]],iron,.4);
      tube([[s*29,22,17,2],[s*29,42,18,2],[s*25,64,13,2]],trim,6,.5);
    }
  }else{
    bead(0,-5,-3,5,4,5,trim,.25);
    grid(13,5,(u,v)=>{
      const t=(u-.5)*PI;
      return solid(29*sin(t),20+v*5-3*cos(t),14+cos(t)*(20+20*v),v===1?trim:hue(cap),.95,.16);
    });
  }
  disk(0,17,33,knight?7:5,cap);
};
