// A four-beat gallop in model coordinates. A full leg has a planted phase,
// push-off, tucked recovery and reach. Each end of a stride matches its start.
window.GallopStride=(pet,role)=>{
  'use strict';
  const {sin,cos,PI,max,min}=Math,tau=2*PI;
  const bear=pet.kind==='bear',knight=role==='knight';
  const clamp=x=>max(0,min(1,x)),smooth=x=>x*x*(3-2*x);
  const seat=(bear?37:84)-(pet.gear[1]?22:9)-34;
  const legs=Array.from({length:4},()=>new Float32Array(512*4));

  // Offsets and joint angles for each horizontal section of the leg.
  // The foot drives the lower chain, the hip or shoulder drives the top.
  function plant(table,index,q,effort,bounce,tilt){
    const front=index>=2;
    const side=index%2?1:-1;
    const hip=front?573:237;
    const landing=(front?.48:0)+side*(bear?.087:.074);
    const f=(q-landing+2)%1,contact=bear?.33:.274;
    const air=clamp((f-contact)/(1-contact));
    const s=sin(PI*air),arc=s*s;
    const reach=front?(bear?159:190):(bear?139:161);
    const angle=(air-.5)*PI;
    const stride=f<=contact?1-2*f/contact:sin(angle)-.25*sin(2*PI*air);
    const dx=effort*(reach*stride+(front?44:-17));
    const lift=effort*(bear?(front?100:109):(front?85:121))*arc;
    const body=bounce+(hip-419)*tilt;
    const flex=(front?-1:1)*effort*(12+45*arc);
    const dz=effort*(front?16:12)*side*s;
    const roll=effort*(front?1:.7)*s*(.36-.48*sin(angle));
    // Bend the elbow, carpus and hock independently. The final section is
    // rigid, so toes/claws stay attached through the entire support phase.
    for(let i=0;i<512;i++){
      const a=clamp((i-170)/302),b=smooth(a);
      const bend=4*a*(1-a),wrist=smooth(clamp((i-313)/145));
      const hinge=flex*bend*(1-wrist*1.55)+effort*arc*(front?1:-1)*51*wrist*(1-clamp((i-386)/80));
      const ang=-dx/389*(.4+.68*bend)-flex/168*(1-2*a)+roll*b*b*b;
      const t=max(0,i-426);
      const j=i*4;
      table[j]=dx*(a*.59+b*.41)+hinge-t*roll*.57;
      table[j+1]=body-(body+lift)*b;
      table[j+2]=ang;table[j+3]=dz*b;
    }
  }
  return (time,{phase,effort})=>{
    const f=phase/tau;
    const step=sin(phase),stride=cos(phase),beat=sin(2*phase-.2);
    const breath=sin(time*2.7),gaze=sin(time*1.83);
    const bounce=effort*((bear?17:21)*sin(2*phase-.54)-14-6*stride);
    const tilt=(bear?.063:.071)*effort*cos(phase-.9);
    const nod=(bear?.092:.119)*effort*sin(phase-.52)+.028*gaze*(1-effort);
    const headX=effort*11*stride+gaze*2*(1-effort);
    const rise=effort*(-10*beat-5*step-1);
    const lean=effort*(.094*stride+.04*beat)+(1-effort)*(-.08+.012*breath);
    const turn=(bear?4:8)*step*effort;
    const headY=bear?130:192;
    const wind=sin(phase+.7)*effort;
    for(let j=0;j<4;j++)plant(legs[j],j,f,effort,bounce,tilt);
    function deform(x,y,z,bone){
      let rot=tilt;
      if(bone>=10&&bone<=13){
        const index=bone-10,table=legs[index],i=min(511,max(0,y|0))*4;
        const axis=index>=2?578:215;
        const weight=clamp((y-224)/238);
        rot=table[i+2];
        // Blend the sole towards the ground at contact.
        const sole=smooth(clamp((y-429)/56));
        y+=table[i+1]+(x-axis)*(rot*weight*(1-clamp((y-351)/122)*.92)+sole*effort*clamp(-table[i+1]/95)*.43);
        x+=table[i];z+=table[i+3];
      }else{
        const ox=x,oy=y;
        const driver=bone>=20;
        if(driver){
          const hands=bone===23?clamp((x-(knight?560:584))/253):0;
          const weight=bone===24?clamp(1-(y-seat)/224):1-hands;
          const neck=bone===21?.7:1;
          const pivot=clamp((seat+126-y)/255);
          x+=weight*(-(oy-seat)*lean*neck+7*effort*stride);
          y+=weight*(rise+(ox-350)*lean*(1-pivot*.56));
          if(bone===21)y-=8*effort*stride;
          if(bone===22){
            const tail=clamp((431-ox)/300);
            y+=tail*(effort*(24*sin(2*phase+.019*ox)+12*sin(phase+.027*ox))+12*breath*(1-effort));
            z+=tail*(wind*16+8*step);
          }
          if(hands>0){
            x-=hands*((oy-headY)*nod-headX);
            y+=hands*(ox-685)*nod;
          }
          rot+=weight*lean;
        }else if(bone===1||(bone>=4&&bone<=6)){
          x+=headX-(oy-headY)*nod;
          y+=(ox-685)*nod;
          z+=turn;
          rot+=nod;
        }else if(bone===3){
          const w=clamp((y-134)/242);
          x-=w*(effort*(86+28*stride)+6*breath);
          y-=w*effort*(71+32*step);
          z+=w*(turn*2+8*gaze);
        }else{
          const chest=clamp((ox-361)/275);
          y+=chest*(breath*2+effort*beat*6);
          z+=chest*turn*.62;
          x+=clamp((ox-220)/460)*headX*.44;
        }
        y+=bounce+tilt*(ox-419);
        x-=tilt*(oy-187);
      }
      deform.x=x;deform.y=y;deform.z=z;
      const r=rot*rot;deform.ca=1-.5*r+.04166*r*r;deform.sa=rot*(1-r*.1666);
    }
    return deform;
  };
};
