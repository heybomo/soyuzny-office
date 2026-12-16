// Measurements from the six supplied marks. Radius 1, bore 2/9. Solid signs
// have a straight parallel cut. The gradient disc is closed at the colour seam.
const Jewels=(()=>{
  'use strict';
  const names=['Белый контур','Синий','Чёрный','Чёрный контур','Сине-фиолетовый','Белый'];
  const outlines=[0,3],pi=Math.PI,TAU=2*pi,hole=2/9,slit=1/45;
  const shapes=[],stills=[];
  const max=Math.max,min=Math.min;
  // Revolve smooth profiles for the six rotating signs in the inspector.
  function mesh(id){
    if(shapes[id])return shapes[id];
    const tris=[];
    const outline=outlines.includes(id);
    function face(a,b,c,phase,plane){
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const l=Math.hypot(...n);
      if(l>1e-8)tris.push({p:[a,b,c],normal:n.map(k=>k/l),phase,plane});
    }
    function quad(a,b,c,d,phase,plane){
      face(a,b,c,phase,plane);face(c,d,a,phase,plane);
    }
    function band(profile,cut){
      const steps=96;
      const col=i=>profile.map(([r,z])=>{
        const gap=cut?Math.asin(slit/r):0;
        const t=gap+(TAU-gap*2)*i/steps;
        return [r*Math.cos(t),r*Math.sin(t),z];
      });
      const first=col(0);let a=first;
      for(let i=1;i<=steps;i++){
        const b=col(i),angle=(i-.5)/steps;
        for(let j=0;j<a.length;j++){
          const k=(j+1)%a.length;
          quad(a[j],b[j],b[k],a[k],angle,j);
        }
        a=b;
      }
      if(cut)for(let j=1;j<first.length-1;j++){
        face(first[0],first[j],first[j+1],0,-1);
        face(a[0],a[j+1],a[j],1,-1);
      }
    }
    if(outline){
      for(const r of [hole,1-2*slit]){
        const end=r+2*slit;
        band([[end,.025],[end-.009,.048],[r+.009,.048],[r,.025],[r,-.048],[r+.01,-.063],[end-.01,-.063],[end,-.048]],false);
      }
      const l=hole+slit,r=1-slit;
      const rails=[[slit,.024],[.012,.05],[-.012,.05],[-slit,.024],[-slit,-.06],[slit,-.06]];
      for(let i=0;i<rails.length;i++){
        const a=rails[i],b=rails[(i+1)%rails.length];
        quad([l,...a],[l,...b],[r,...b],[r,...a],0,1);
        if(i>0&&i<rails.length-1){
          face([r,...rails[0]],[r,...a],[r,...b],0,1);
          face([l,...rails[0]],[l,...b],[l,...a],0,1);
        }
      }
    }else{
      band([[1,.016],[.986,.063],[.93,.098],[.86,.11],[.31,.11],[.254,.096],
        [hole,.04],[hole,-.04],[.254,-.096],[.31,-.11],[.93,-.098],[.986,-.063],[1,-.016]],id!==4);
    }
    return shapes[id]=tris;
  }
  function base(id,h){
    if(id===1)return [0,119,255];
    if(id===2||id===3)return [0,0,0];
    if(id===4)return [90*h,119*(1-h),255-129*h];
    return [255,255,255];
  }
  // Camera-space lighting keeps the bore and the cut transparent.
  function render(canvas,id,tilt=0,turn=0,spark=0,tier=2){
    const c=canvas.getContext('2d'),size=canvas.width;
    const sx=Math.sin(tilt),cx=Math.cos(tilt),sy=Math.sin(turn),cy=Math.cos(turn);
    function view(v){
      const x=v[0]*cy+v[2]*sy,z=v[2]*cy-v[0]*sy;
      return [x,v[1]*cx-z*sx,z*cx+v[1]*sx];
    }
    const black=id===2||id===3,white=id===0||id===5,outline=outlines.includes(id);
    const list=[];
    for(const f of mesh(id)){
      const [x,y,z]=view(f.normal);
      if(z<.00001)continue;
      const p=f.p.map(view);
      const h=f.phase,light=max(0,-x*.48+y*.60+z*.63);
      const glint=max(0,-x*.34+y*.24+z*.909)**42+
        .76*max(0,x*.67-y*.49+z*.558)**46+
        .47*max(0,x*.61+y*.28+z*.74)**34;
      const shine=max(0,Math.cos((h-.34)*TAU*tier+spark))**18;
      const reflected=min(1,glint*(.48+tier*.16)+shine*(.02+.018*tier)+max(0,1-z)**5*.26);
      const tone=.47+.72*light;
      const shade=base(id,h).map(v=>{
        if(black)return min(255,1+(outline?4:15)*light+reflected*(outline?95:220));
        const cut=white?(outline?.97:.38+.63*tone):tone;
        return max(0,min(255,v*cut+(255-v*cut)*reflected*(white?.7:.78)));
      });
      list.push({p,d:p[0][2]+p[1][2]+p[2][2],color:'rgb('+shade.map(Math.round).join(',')+')'});
    }
    list.sort((a,b)=>a.d-b.d);
    c.clearRect(0,0,size,size);c.save();c.translate(size/2,size/2);
    const r=size*.481;c.scale(r,-r);c.lineJoin='round';c.lineWidth=.86/r;
    for(const {p,color} of list){
      c.beginPath();c.moveTo(p[0][0],p[0][1]);c.lineTo(p[1][0],p[1][1]);c.lineTo(p[2][0],p[2][1]);c.closePath();
      c.fillStyle=c.strokeStyle=color;c.fill();c.stroke();
    }
    c.restore();return canvas;
  }
  // Paint tiny chips directly from the brand proportions, without mesh seams.
  // A cool backing makes either outline legible over light and dark sectors.
  function image(id){
    if(stills[id])return stills[id];
    const out=document.createElement('canvas');out.width=out.height=320;
    const c=out.getContext('2d'),outline=outlines.includes(id);
    c.translate(160,160);c.scale(154,154);
    function circle(r){c.beginPath();c.arc(0,0,r,0,TAU);}
    function gradient(...colors){
      const g=c.createLinearGradient(-.36,-.95,.36,.95);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    const paints=[
      gradient('#7f9ec4d9','#3a5b88db','#172947d9'),
      gradient('#329eff','#0077ff','#0047b8'),
      gradient('#283345','#05070e','#000'),
      gradient('#f5fcffec','#b1c2d4eb','#859ab3ee'),
      null,
      gradient('#fff','#fff','#cadcf7')
    ];
    if(id===4){
      const g=c.createConicGradient(0,0,0);
      g.addColorStop(0,'#5a007e');g.addColorStop(.52,'#303fb9');g.addColorStop(1,'#0077ff');
      paints[id]=g;
    }
    circle(1);c.fillStyle=paints[id];c.fill();
    c.save();c.clip();
    if(!outline){
      const gleam=c.createRadialGradient(-.4,-.64,0,-.4,-.64,.53);
      gleam.addColorStop(0,'#ffffff3d');gleam.addColorStop(1,'#fff0');
      c.fillStyle=gleam;c.fillRect(-1,-1,2,2);
    }
    c.strokeStyle=outline?(id===0?'#fff':'#000'):gradient('#ffffffdb','#b6ddff63','#7cbcff90');
    c.lineWidth=2*slit;
    for(const r of [1-slit,hole+slit]){circle(r);c.stroke();}
    if(outline){
      c.beginPath();c.moveTo(hole+slit,0);c.lineTo(1-slit,0);c.stroke();
    }
    c.restore();
    c.globalCompositeOperation='destination-out';
    c.fillStyle='#000';circle(hole);c.fill();
    if(!outline&&id!==4)c.fillRect(0,-slit,1.1,2*slit);
    return stills[id]=out;
  }
  return {names,base,mesh,render,image};
})();
