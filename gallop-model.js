// The two orthographic studies are UV atlases, not billboards. All surfaces
// below are built in the same model space: X towards the nose, Y down, Z left.
window.GallopModel=(pet,role='mount',mounted=false)=>{
  const rider=!mounted&&role!=='mount';
  'use strict';
  const bear=pet.kind==='bear',skin=pet.skin,[rein,saddle,gem]=pet.gear;
  const breed=pet.breed??1,build=breed-1;
  const {growth,stage}=window.Gallop.stats(pet);
  // A young animal is fine-boned. Build sets the frame, training develops it.
  const muscle=.55*build+.89*growth-.32;
  const stature=rider?1:.884+.134*growth+.016*stage+.046*build;
  const {sin,cos,PI,abs,min,max,pow,sqrt}=Math,tau=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x));
  const points=[],indices=[];
  let seed=9107;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function grid(n,m,fn){
    const base=points.length;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const a=points.length;
      points.push(fn(i/n,j/m,i,j));
      if(i&&j)indices.push(a-m-2,a-m-1,a,a-m-2,a,a-1);
    }
    return base;
  }
  function section(rows,x){
    let i=1;
    while(i<rows.length-1&&x>rows[i][0])i++;
    const a=rows[i-1],b=rows[i],q=clamp((x-a[0])/(b[0]-a[0]));
    return a.map((v,k)=>mix(v,b[k],q));
  }
  const [brow,prize]=pet.tack||[skin,skin];
  const fabric=id=>2*id+Number(bear);
  const hue=id=>[bear?[.11,.22,.46]:[.53,.08,.08],[.02,.37,.22],[.06,.46,.74],[.36,.055,.49]][id];
  const thread=id=>id===2?[.77,.88,1]:[1,.74,.34];
  const pale=skin===2;
  const gold=pale?[.77,.88,1]:[1,.74,.34],trim=pale?[.41,.56,.73]:[.6,.33,.13],
    leather=[.24,.105,.05],velvet=fabric(skin);
  let joint=0;
  function vertex(x,y,z,tex,u,v,color,light=1,shine=0){
    return {x,y,z,tex,u,v,r:color[0]*light,g:color[1]*light,b:color[2]*light,shine,joint};
  }
  const white=[1,1,1];
  const fur=(x,y,z,u,v,k=1)=>vertex(x,y,z,0,u/1536,(v+(bear?504:0))/1024,white,k);
  const solid=(x,y,z,c,k=1,h=0)=>vertex(x,y,z,-1,0,0,c,k,h);
  function cloth(x,y,z,u,v,k=1,id=velvet){
    const top=[4,366,727,1074][id>>1],bottom=[355,717,1060,1441][id>>1];
    return vertex(x,y,z,1,((id%2)*543+6+531*u)/1086,mix(top,bottom,v)/1448,white,k);
  }
  function bead(x,y,z,a,b,c,col,bright=0,n=10){
    grid(6,n,(s,t)=>{
      const h=sin(s*PI),light=.72+.35*cos(s*PI)+.17*sin(t*tau);
      return solid(x+a*h*cos(t*tau),y-b*cos(s*PI),z+c*h*sin(t*tau),col,light,bright);
    });
  }
  // Loft a swept tube along the polyline, with a continuously transported frame.
  const norm=([x,y,z])=>{const d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d];};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  function tube(path,col,n=7,shine=0,paint=null){
    let prev=[0,0,1],ax,ay;
    grid(path.length-1,n,(u,v,i,j)=>{
      const [x,y,z,r]=path[i],a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
      if(!j){
        const d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
        if(!i&&abs(d[2])>.94)prev=[1,0,0];
        ax=norm(cross(d,prev));ay=prev=norm(cross(ax,d));
      }
      const A=cos(tau*v),B=sin(tau*v),dx=A*ax[0]+B*ay[0],dy=A*ax[1]+B*ay[1],dz=A*ax[2]+B*ay[2];
      const k=(.79-.38*dy-.14*dx)*(path[i][4]??1);
      return paint?paint(x+dx*r,y+dy*r,z+dz*r,k,i,v):solid(x+dx*r,y+dy*r,z+dz*r,col,k,shine);
    });
  }
  const feet=[];
  let riderStart=0,kitStart=0;
  if(rider){
    window.GallopRider(pet,role,{feet,grid,vertex,solid,cloth,bead,tube,fabric,hue,thread,section,
      bind:id=>{joint=id;}});
  }else{
  // Body rings: station, withers, underside, half-width.
  const body=bear?
    [[119,217,282,3],[130,173,323,54],[157,126,351,92],[196,93,364,124],[249,63,357,140],[315,42,339,137],[370,34,342,132],[453,43,330,127],[505,38,331,138],[564,18,332,147],[606,17,294,141],[652,36,260,116],[714,32,220,93],[758,44,174,66],[797,80,148,5]]:
    [[151,179,224,4],[166,144,266,48],[200,118,287,86],[267,91,291,106],[317,90,302,104],[393,76,340,104],[462,49,332,118],[519,30,383,131],[581,21,422,146],[642,24,396,136],[701,35,345,112],[763,77,293,76],[800,132,244,20],[805,170,213,3]];
  for(const row of body){
    const x=row[0],shoulder=clamp((x-444)/126)*clamp((751-x)/101);
    row[1]-=muscle*shoulder*(bear?34:49);
    row[2]+=muscle*(15+shoulder*19)-(bear?0:shoulder*32);
    row[3]*=1+muscle*(.14+.09*shoulder);
  }
  const start=body[0][0],end=body.at(-1)[0];
  const widthAt=(x,y)=>{
    const [,t,b,r]=section(body,x);
    return r*sqrt(max(0,1-((2*y-t-b)/(b-t))**2));
  };
  grid(62,42,(u,v)=>{
    const x=mix(start,end,u),[,a,b,r]=section(body,x),t=tau*v;
    const k=rand()-.5,y=mix(a,b,.5-.5*cos(t)),z=r*sin(t);
    const endFace=clamp((x-470)/320),rump=clamp((269-x)/141);
    const tx=mix(x-101*endFace+endFace**3*(92-abs(z))*.35,
      start+44+.73*abs(z),rump);
    return fur(x,y+k*4,z+k*5,tx,mix(y,(a+b)*.5,.08+.17*endFace),.965+.08*cos(t)+k*.055);
  });
  // Haunches, pasterns and paws each have their own load-bearing sections.
  const legs=bear?[
    [[146,191,325,43],[204,146,331,64],[281,132,316,72],[332,137,302,72],[381,143,259,59],[442,134,225,47],[468,146,224,44],[476,146,255,41],[488,151,280,42],[497,159,287,37],[500,164,282,30]],
    [[95,554,590,7],[176,526,626,54],[239,500,658,70],[313,500,652,77],[382,512,635,64],[440,540,614,41],[466,550,619,41],[475,548,654,46],[490,554,682,48],[498,562,682,37],[500,575,678,27]]]:
    [[[119,231,283,15],[150,192,316,41],[204,169,314,57],[258,180,302,53],[305,187,269,41],[350,165,233,34],[374,170,213,24],[433,172,196,16],[461,165,201,20],[476,180,201,17],[493,179,222,21],[500,182,227,22]],
    [[117,543,606,38],[172,511,634,68],[238,505,649,75],[317,503,633,63],[365,527,619,48],[412,550,587,22],[450,555,583,16],[465,551,591,20],[480,563,596,18],[498,567,613,23],[500,569,613,22]]];

  for(const [front,rows] of legs.entries())for(const side of [-1,1]){
    joint=10+front*2+(side>0?1:0);
    const depth=front?bear?87:83:bear?74:61,step=(front?1:-1)*side*(bear?23:19);
    const legZ=y=>side*(depth+clamp((y-310)/170)*12);
    grid(28,18,(u,v)=>{
      const y=mix(rows[0][0],500,u),[,a,b,r]=section(rows,y),t=v*tau;
      const mass=1+muscle*(.21-.11*clamp((y-395)/90));
      const x=mix(a,b,.5+.5*cos(t)*mass),z=legZ(y)+mass*r*sin(t),shift=clamp((y-270)/205)*step;
      return fur(x+shift,y,z,mix(a,b,.93-.86*Math.acos(cos(t))/PI),y,.89+.1*sin(t)*side);
    });
    const [,a,b]=rows.at(-1);
    feet.push([(a+b)/2+step,legZ(500)]);
    for(let j=0;j<(bear?5:2);j++){
      const dz=(j-(bear?2:.5))*(bear?14:21),x=b+step-(bear?14:11)-abs(dz)*.34,z=legZ(500)+dz;
      if(bear){
        bead(x-2,491,z,20,9,9,[.185,.1,.06]);
        tube([[x+10,490,z,4.2],[x+19,493,z,2.5],[x+23,499,z,.3]],[.44,.32,.21],6);
      }else{
        grid(5,10,(u,v)=>solid(x-12+u*7+(16+10*u)*cos(v*tau),476+24*u,z+(8+2*u)*sin(v*tau),[.28,.19,.125],.65+.27*cos(v*tau)+.2*u,.19));
      }
    }
  }
  joint=0;
  if(!bear){
    joint=3;
    tube([[215,128,0,13],[156,166,0,16],[131,224,3,12],[118,281,9,12],[119,314,14,24],[124,356,16,15],[126,383,20,.8]],null,13,0,
      (x,y,z,k)=>fur(x,y,z,137+z*.23,min(348,max(197,y)),k));
    for(let i=0;i<32;i++){
      const d=rand()*tau,k=rand();
      grid(2,1,(u,v)=>fur(120+(24-15*u)*cos(d)+(v-.5)*8*(1-u)+8*u,302+u*(52+k*32),14+(20-11*u)*sin(d),135+(v-.5)*17,276+u*50,.7));
    }
    joint=0;
  }
  // Uneven locks at the brisket, mane and belly break up the groomed outline.
  for(let i=0;i<390+stage*24;i++){
    const sign=i%2?1:-1,x=mix(start+22,bear?726:746,rand()),[,a,b,r]=section(body,x),
      t=(rand()<.26?.13*rand():.43+.56*rand())*PI,up=t<.6;
    const y=mix(a,b,.5-.5*cos(t)),z=r*sin(t)*sign;
    const len=(bear?16:x>480?29:13)*(.4+rand())*(1+.35*muscle),wid=4+rand()*6;
    const tx=min(x,690),ty=mix(y,(a+b)/2,.18);
    grid(2,1,(u,v)=>{
      const d=(v-.5)*wid*(1-u)*2;
      return fur(x+d-u*len*.43,y+(up?-1:1)*len*(u-.49),z+u*8*sign,
        tx+d,ty+len*(u-.5),.91+.14*rand());
    });
  }
  // The head uses a separate frontal atlas with dedicated eye and muzzle rings.
  joint=1;
  // y, atlas row, occiput, cheek, tip, reach, half atlas
  const head=bear?
    [[26,44,734,746,761,4,10],[36,54,680,747,797,58,98],[53,92,668,751,832,80,155],[75,147,662,765,851,89,177],[86,175,662,775,861,91,185],[94,190,666,778,868,90,186],[100,208,667,775,876,90,186],[110,237,663,771,895,90,187],[124,260,667,769,919,87,181],[133,282,677,774,925,84,175],[143,308,680,778,918,78,171],[152,325,684,781,912,74,164],[161,338,694,785,906,67,156],[175,367,700,765,881,56,130],[189,398,718,756,821,39,92],[203,426,739,756,782,5,14]]:
    [[67,34,752,785,804,9,18],[80,55,707,783,840,55,84],[100,88,688,794,873,77,119],[136,143,681,791,888,88,128],[159,182,680,790,897,87,134],[168,197,684,789,899,87,133],[176,208,684,785,899,85,134],[182,219,687,783,901,84,138],[194,237,689,783,910,82,141],[211,265,695,789,922,78,142],[232,298,700,800,927,76,139],[244,319,704,804,920,72,131],[256,336,718,810,910,67,125],[277,360,745,815,881,56,116],[298,387,771,822,873,46,99],[329,427,795,825,855,35,70],[359,468,815,829,844,15,37],[382,490,826,831,833,2,7]];
  for(const row of head){
    row[5]*=1+.14*muscle;
    row[4]+=muscle*(bear?12:6);
    row[2]-=muscle*14;
  }
  const face=(y,t)=>{
    const [,f,a,b,c,r,d]=section(head,y),w=cos(t),s=sin(t),q=abs(t)/PI;
    // Raised central nasal bridge, flatter forehead.
    const tip=clamp((y-(bear?97:174))/(bear?29:51));
    const x=b+w*(w>0?c-b:b-a)-(w>0?tip*(bear?42:18)*sin(2*t)**2:0);
    const z=s*r;
    return [x,y,z,(bear?1236:1233)+Math.sign(t)*d*(q<.5?sin(abs(t)*.77)/.935:1-(q-.5)*1.5),f];
  };
  grid(head.length-1,48,(u,v,i)=>{
    const t=(v-.5)*tau,[x,y,z,tx,ty]=face(head[i][0],t);
    const p=fur(x,y,z,tx,ty,.99-.28*clamp((abs(t)-1.4)*1.25));
    if(abs(tx-(bear?1236:1233))>43&&abs(tx-(bear?1236:1233))<95&&abs(ty-(bear?190:208))<10)
      p.blink=13/1024;
    return p;
  });
  for(const side of [-1,1]){
    // Inset amber eyes with a clear cornea and a tiny catchlight.
    const [ex,ey,ez]=face(bear?94:176,(bear?.58:.76)*side);
    joint=6;
    const rx=bear?8:9.2,ry=bear?5.8:6.7;
    bead(ex,ey,ez,rx,ry,rx,[.09,.044,.026]);
    bead(ex+rx*.51,ey+.4,ez+rx*.39*side,.62*rx,ry*.86,.64*rx,[.7,.32,.073],.13);
    bead(ex+rx*.86,ey,ez+rx*.58*side,rx*.41,ry*.72,rx*.41,[.075,.031,.011],.13);
    bead(ex+rx*1.14,ey-ry*.37,ez+rx*.65*side,1.52,1.46,1.55,[1.5,1.42,1.3],.3,6);
    joint=side<0?4:5;
    grid(12,18,(u,v)=>{
      const t=v*tau,l=sin(u*PI),dx=cos(t)*l,dy=cos(u*PI),dz=sin(t)*l;
      if(bear)return fur(754+dx*25,48-37*dy,side*(61+27*dz+12*dy),1108+dx*43,70-50*dy,.9+.14*dx);
      return fur(743+dx*32,183-19*dy+10*dz,side*(93+dz*37),1091+41*dx,214-22*dy,.87+.14*dx);
    });
    joint=1;
    if(!bear){
      const curve=[[0,777,134,59,27],[.18,775,135,105,29],[.37,784,128,134,24],[.56,803,106,153,18],[.71,813,77,154,12],[.85,807,52,143,8],[1,782,28,119,.3]];
      const path=Array.from({length:42},(_,i)=>{
        const u=i/41,[,x,y,z,r]=section(curve,u);
        const scale=.83+.24*growth+.16*build;
        return [777+(x-777)*scale,134+(y-134)*scale,side*(58+(z-58)*scale),r*(.94+.16*muscle)*(1+.02*sin(i*3)),(.5+.65*sin(PI*u*.81))*(i%4===0?.85:1)];
      });
      tube(path,[.97,.78,.52],17,.4);
    }
  }
  // Tufts along the neck pick up the light behind the cheek.
  for(let i=0;i<285;i++){
    const side=i%2?1:-1,y=(bear?75:124)+rand()*(bear?132:219),d=rand();
    const [x0,,z0]=face(y,side*(1.22+d*1.14));
    const x=x0-5,z=z0+side*(4+rand()*7),tx=620+rand()*53;
    const len=(bear?22:34)*(1+rand())*(1+muscle*.46),off=rand()*8;
    grid(2,1,(u,v)=>{
      const w=(v-.5)*(1-u)*30;
      return fur(x+w-u*(10+off),y+(u-.4)*len,z+u*side*6,tx+w,(bear?117:196)+d*59+u*len,.8+.17*u);
    });
  }
  if(!bear)for(let i=0;i<105;i++){
    const a=rand()*tau,h=272+rand()*67,[x,y,z,tx,ty]=face(h,a);
    const n=(20+rand()*29)*(1+muscle*.61);
    grid(3,1,(u,v)=>{
      const w=(v-.5)*(1-u)*22,f=1-.31*u;
      return fur(830+(x-830)*f+w+3*sin(a+u*8),y+u*n,z*f+w*.42,tx+w,ty-17+u*46,.9);
    });
  }
  // Embroidered caparison follows the back and hangs free below the ribcage.
  joint=0;
  const left=bear?212:205,right=bear?542:513;
  function drape(u,v,side){
    const sw=sin(PI*u);
    const x=mix(left,right,u)+(u-.5)*v*(skin===3?74:37)+16*sin(v*PI);
    const [,a,b,r]=section(body,x);
    const hem=[10*sw,49*sw-14*cos(u*PI*4),25*(1-abs(u-.5)*2)+16*abs(sin(PI*u*5)),30*sw+16*cos(u*PI*6)][skin];
    const y=a-9+v*(bear?239:208)+hem*v*v-26*pow(2*u-1,4)*v;
    const frac=clamp((y-a+9)/(b-a)),depth=(r+11)*sqrt(max(0,1-max(0,1-2*frac)**2));
    return [x,y,side*(depth+v*(13+5*sin(9*PI*u))+v*v*(skin===3?9:0))];
  }
  for(const side of [-1,1]){
    grid(36,24,(u,v)=>{
      const h=v*v*.6+.4*v,[x,y,z]=drape(u,h,side);
      return cloth(x,y,z,u,h,.854+.09*sin(9*PI*u)+.05*cos(h*PI));
    });
    const edge=Array.from({length:49},(_,i)=>[...drape(i/48,1,side),4]);
    tube(edge,trim,6,.35);
    const n=skin===3?48:32;
    for(let i=0;i<n;i++){
      const [x,y,z]=drape((i+.5)/n,1,side),len=(skin===3?28:skin===1?18:13)+rand()*6;
      tube([[x,y,z,2],[x-1,y+len*.5,z+2*side,2.4],[x-3,y+len,z+side,skin===2?.1:3.5]],i%4?gold:trim,5,.31);
    }
    // A broad sash around the chest, with a folded rosette and ribbons on each side.
    const cx=bear?624:600,cy=bear?163:193,cz=side*((bear?162:161)+31*muscle);
    function sash(u,v){
      const x=mix(500,745,u)+(v-.5)*15;
      const y=cy+89*sin(PI*u)-94*u+(v-.5)*30;
      return [x,y,side*mix(max(widthAt(x,y)+14,174+muscle*31-abs(x-cx)*.38)+(1-u)**6*22,32,clamp((u-.76)/.24))];
    }
    grid(29,6,(u,v)=>cloth(...sash(u,v),u,v*.093,.92));
    for(const j of [0,1])tube(Array.from({length:30},(_,i)=>[...sash(i/29,j),3.2]),gold,6,.42);
    const x=cx,y=cy+39,z=cz+22*side;
    const silk=hue(prize),metal=thread(prize);
    for(let j=-1;j<2;j++){
      grid(7,3,(u,v)=>{
        const X=x+(v-.5)*22+j*(8+u*27)-12*u*u,Y=y+u*(j?101:114)-u**5*(12-abs(v-.5)*23);
        return solid(X,Y,z+side*(4+6*sin(6*u)-u*u*12),j?silk:metal,.79+.21*sin(5*v+u));
      });
    }
    grid(40,4,(u,v)=>{
      const t=tau*u,r=(22+23*v)*(1-.066*cos(20*t));
      return solid(x+r*cos(t),y+r*sin(t),z+side*(7+4*cos(20*t)-v*9),v<.6?metal:silk,.82+.3*cos(20*t),.1);
    });
    const disc=(X,Y,Z,R,tex)=>grid(32,5,(u,v)=>{
      const a=tau*u,dx=v*cos(a),dy=v*sin(a);
      return cloth(X+R*dx,Y+R*dy,Z+side*(5-5*v*v),.5+dx*.32,.5+.48*dy,1.05,tex);
    });
    disc(x,y,z+side*13,29,fabric(prize));
    for(const [radius,depth] of [[30,13],[25,15]])
      tube(Array.from({length:33},(_,i)=>[x+radius*cos(i*PI/16),y+radius*sin(i*PI/16),z+side*depth,2]),gold,6,.57);
    if(gem){
      const stone=[[.91,.37,.025],[.12,.62,1],[.98,.11,.25]][gem-1];
      bead(x,y,z+side*20,13+gem*2,16+gem*2,9,gold,.5);
      bead(x,y,z+side*26,9+gem*2,12+gem*2,10,stone,.83,8);
      for(let j=0;j<gem;j++){
        const X=x+(j-(gem-1)/2)*23;
        tube([[x,y+24,z+11*side,2],[X,y+61,z+19*side,2]],gold,6,.25);
        bead(X,y+64,z+19*side,9,13,7,gold,.7);
        bead(X,y+64,z+24*side,6,9,6,stone,.6);
      }
    }
    if(saddle){
      // Padded saddle, gilded cantle, stirrup leathers and irons.
      const seat=(u,v)=>{
        const x=mix(253,465,u),[,a,b,r]=section(body,x);
        const t=v*1.06,raise=(14+4*saddle)*pow(abs(2*u-1),5)*(1-.83*v);
        return [x,a-22-raise+(b-a)*.52*(1-cos(t)),(r+29+raise*.4)*sin(t)*side];
      };
      grid(25,11,(u,v)=>cloth(...seat(u,v),u,v*.51,.48+.105*saddle,velvet));
      tube(Array.from({length:26},(_,j)=>[...seat(j/25,1),6]),saddle>1?gold:leather,8,.35);
      for(const u of [0,1]){
        grid(11,2,(v,q)=>{
          const [x,y,z]=seat(u,v);
          return solid(x+(u-.5)*4*q,y+q*(53-28*v),z*(1-.18*q),leather,1.3-q*.74);
        });
        tube(Array.from({length:12},(_,j)=>[...seat(u,j/11),5+1.6*saddle]),saddle>1?trim:leather,8,.18);
      }
      if(!mounted){
      const strap=Array.from({length:9},(_,j)=>{
        const [x,y,z]=drape(.63-j*.008,.22+j*.07,side);
        return [x,y,z+side*26,7];
      });
      tube(strap,leather,7);
      const [bx,by,bz]=strap.at(-1);
      tube([[bx,by,bz,4],[bx-19,by+36,bz+12*side,4],[bx+19,by+36,bz+12*side,4],[bx,by,bz,4]],saddle>1?gold:trim,8,.6);
      }
      if(saddle===3)for(let i=0;i<7;i++)bead(...seat(.1+i*.133,1),7,8,7,gold,.6,7);
    }
  }
  // The browband and cheek pieces share the skull's transform and facial rings.
  joint=1;
  const border=thread(brow);
  function band(y0,rise,w,length,material){
    grid(40,4,(u,v)=>{
      const t=(u-.5)*length,y=y0+rise*cos(t)+(v-.5)*w;
      const [x,,z]=face(y,t);
      return cloth(x+4*cos(t),y,z+5*sin(t),u,v*.094,1,material);
    });
    for(const m of [-1,1]){
      tube(Array.from({length:41},(_,j)=>{
        const t=(j/40-.5)*length,y=y0+rise*cos(t)+m*w/2,[x,,z]=face(y,t);
        return [x+4*cos(t),y,z+5*sin(t),1.6];
      }),border,5,.48);
    }
  }
  band(bear?69:149,bear?-12:-17,bear?15:19,3.8,fabric(brow));
  if(rein>1)band(bear?116:210,-6,9+rein,2.15,fabric(brow));
  for(const side of [-1,1]){
    const path=Array.from({length:15},(_,j)=>{
      const v=j/14,t=side*mix(1.59,1.07,v),y=mix(bear?69:149,bear?163:255,v);
      const [x,,z]=face(y,t);
      return [x+cos(t)*6,y,z+sin(t)*7,4.7+rein];
    });
    tube(path,rein>1?hue(brow):leather,7,.14);
    for(let j=0;j<=12;j+=rein?3:12)bead(...path[j].slice(0,3),j?5:10,j?5:10,j?7:10,gold,.65,7);
    const [x,y,z]=path.at(-1);
    tube(Array.from({length:19},(_,j)=>[x+14*sin(j*PI/9),y+14*cos(j*PI/9),z,3]),gold,6,.5);
    if(rein){
      const chain=[[x,y+12,z,4],[x-26,y+38,z+side*22,4],[733,bear?244:320,side*91,4],[707,bear?252:331,side*103,4],[665,bear?246:325,side*126,5],[636,bear?220:301,side*144,5],[610,bear?191:245,side*150,5]];
      tube(chain,rein===3?gold:leather,7,.32);
    }
  }
  if(rein||brow===3){
    const y=bear?56:132,[x]=face(y,0),r=9+rein*3;
    bead(x+6,y,0,9,r*1.2,r,gold,.54);
    bead(x+11,y,0,8,r*.79,r*.7,hue(brow),.81);
  }
  // Light through a warm undercoat, cool charcoal tips and a silver ruff.
  for(const pt of points){
    if(pt.tex!==0)continue;
    const mane=clamp((pt.x-396)/173)*clamp((822-pt.x)/140);
    const silver=clamp((pt.y-100)/205)*mane*(.05+growth*.38)*(.35+rand()*.65);
    const toe=clamp((pt.y-380)/114);
    if(breed===0){
      const cream=(1-toe*.72)*(1-.18*growth)*(bear?.8:1);
      pt.r*=1+.52*cream;pt.g*=1+(.84+silver)*cream;pt.b*=1+(.88+silver)*cream;
    }else if(breed===2){
      const k=.61+silver+.048*growth;
      pt.r*=k;pt.g*=k+.1+silver;pt.b*=k+.25+silver;
    }else{
      pt.r*=1.08+silver;pt.g*=1.05+silver;pt.b*=1+silver;
    }
  }
  riderStart=points.length;kitStart=indices.length;
  if(mounted)window.GallopJockey(pet,role,{feet,grid,vertex,solid,cloth,bead,tube,fabric,hue,thread,section,
    bind:id=>{joint=id;}});
  }
  const host=window.Gallop.host(pet,role);
  if(host?.id==='rebizova'||host?.id==='dudulina'){
    // Tailor the coat, belt and sleeves together before computing the normals.
    for(const pt of points){
      if(rider&&pt.joint!==1)pt.x*=1-.15*clamp((pt.y-48)/41)*clamp((296-pt.y)/100);
      if(mounted&&pt.joint===20)pt.z*=.9;
    }
  }
  if(points.length>=65536)throw Error('Vertex count exceeds mesh budget');
  // Bake local surface normals once. Adjacent patches need not share winding.
  for(const p of points)p.nx=p.ny=p.nz=0;
  for(let i=0;i<indices.length;i+=3){
    const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]];
    const [x,y,z]=norm(cross([b.x-a.x,b.y-a.y,b.z-a.z],[c.x-a.x,c.y-a.y,c.z-a.z]));
    for(const p of [a,b,c]){p.nx+=x;p.ny+=y;p.nz+=z;}
  }
  const stride=14,source=new Float32Array(stride*points.length),v=new Float32Array(9*points.length);
  for(const [i,p] of points.entries()){
    const n=norm([p.nx,p.ny,p.nz]);
    source.set([p.x,p.y,p.z,p.joint,...n,p.r,p.g,p.b,p.shine,p.blink||0,p.u,p.v],i*stride);
    v.set([p.u,p.v,p.tex],i*9+3);
  }
  const px=bear?683:701,py=bear?130:192;
  const strideRig=mounted?window.GallopStride(pet,role):null;
  const seat=mounted?(bear?37:84)-(saddle?22:9)-34:0;
  const tournament=mounted&&role==='knight';
  const bareIndices=tournament?new Uint16Array(indices.slice(0,kitStart).concat(indices.slice(kitStart).filter(i=>points[i].joint===26))):null;
  const riderIndices=tournament?new Uint16Array(indices.slice(kitStart).filter(i=>points[i].joint!==23&&points[i].joint!==26)):null;
  // A separate rider pass keeps the mount in its own running cycle. Local
  // rotations are about the pelvis, with independent cape, arms and boots.
  function dismount(time){
    const t=clamp(time/1.12),u=clamp((time-1.12)/.77);
    const lift=4*t*(1-t),settle=u*u*(3-2*u);
    const bounce=sin(PI*clamp((time-1.12)/.26));
    const blend=clamp(time/.24),take=blend*blend*(3-2*blend);
    const arc=-1.82*(1-(1-t)**2)+.88*settle-.12*bounce;
    const cs=cos(arc),sn=sin(arc);
    const hip=seat+(500-seat)*t*t-4*115*t*(1-t)-bounce*29;
    function drop(x,y,z,bone,run){
      const sign=z<0?-1:1;
      x-=350;y-=seat;
      let extra=0;
      if(bone===24){
        const weight=clamp((y+6)/105);
        extra=(.37*lift*sign-.16*t-.386*settle)*weight;
        z*=1-.56*t;
      }else if(bone===25){
        extra=clamp((x-76)/105)*(.67*sign*lift+.77*t+settle*.14);
        z+=sign*clamp((x-73)/120)*lift*116;
      }else if(bone===21){
        extra=.12*lift+.14*t;
      }else if(bone===22){
        const trailing=clamp((70-x)/210);
        x+=trailing*(156*t+38*lift);
        y-=trailing*(74*t+34*lift);
        z+=sin(.025*x+time*11)*lift*trailing*27;
      }
      const c=extra?cos(arc+extra):cs,s=extra?sin(arc+extra):sn;
      const ax=bone===25?64:bone===21?85:0,ay=bone===25?-111:bone===21?-137:0;
      const px=350+ax*cs-ay*sn+(x-ax)*c-(y-ay)*s;
      const py=hip+ax*sn+ay*cs+(x-ax)*s+(y-ay)*c;
      run.x=mix(run.x,px,take);run.y=mix(run.y,py,take);run.z=mix(run.z,z,take);
      run.ca=mix(run.ca,c,take);run.sa=mix(run.sa,s,take);
    }
    drop.land=clamp((t-.72)/.28);
    drop.rebound=bounce*29;
    return drop;
  }
  function pose(yaw,t,w,h,zoom,cheer=0,focus=0,pan=0,race=null){
    const cx=rider?0:(bear?512:520)+pan;
    const angle=yaw-(rider?.29:0);
    const size=mounted?w/1220*stature:rider?min(w/355,h/590)*zoom:min(w/1000,h/754)*zoom*stature;
    const sy=sin(angle),cy=cos(angle),pitch=mounted?.068:rider?.038:.123;
    const ground=mounted?h-w*.107:h*.5+min(w/1000,h/754)*(rider?0:264)+size*((rider?253:0)+focus);
    const run=mounted&&strideRig(t,race);
    const drop=tournament&&race?.flight>=0?dismount(race.flight):null;
    let sole=-Infinity;
    const lamp=race?.mirror?-1:1,night=role==='knight'&&mounted;
    const breath=sin(t*2.08),nod=sin(t*1.34+.4)*.036+.012*breath+.22*sin(cheer*PI)**2;
    const glance=.14+.083*sin(t*1.06)+.038*sin(t*2.3),cg=cos(glance),sg=sin(glance);
    const blink=max(0,1-abs(t%4.8-3.68)*10);
    const flick=[0,0,0,0,max(0,sin(t*1.9))**12,max(0,sin(t*2.45))**18];
    const tail=sin(t*1.79)*.34,turn=sin(t*1.12)*2;
    const first=drop?riderStart:0;
    for(let i=first*stride,j=first*9;i<source.length;i+=stride,j+=9){
      let x=source[i],y=source[i+1],z=source[i+2],nx=source[i+4],ny=source[i+5],nz=source[i+6];
      const bone=source[i+3];
      if(mounted){
        if(bone===1||bone>=4&&bone<=6){
          const dx=x-px;
          x-=z*.128;z+=dx*.128;
        }
        run(x,y,z,bone===26?24:bone);
        if(drop)drop(x,y,z,bone,run);
        x=run.x;y=run.y;z=run.z;
        const ax=nx;
        nx=nx*run.ca-ny*run.sa;
        ny=ny*run.ca+ax*run.sa;
        v[j+4]=source[i+13]+blink*source[i+11];
      }else if(rider){
        const lift=clamp((235-y)/115);
        if(bone===1){
          const a=glance-.14,dx=x-z*a;
          z+=x*a+nod*(y-62);y-=z*nod;x=dx;
          v[j+4]=source[i+13]+blink*source[i+11];
        }
        if(bone===2)z+=sin(t*2.7+.022*x-.014*y)*max(0,y-119)*.043;
        if(bone===3)z+=turn*clamp((y-124)/120);
        x+=turn*clamp((400-y)/240);
        y-=lift*breath*1.95;
        z+=lift*breath*1.3;
      }else if(bone===1||bone>=4&&bone<=6){
        if(bone===6)y=mix(y,bear?94:176,blink);
        else if(bone>=4){x+=flick[bone]*8;y+=flick[bone]*9;}
        x=px+(x-px)*1.064;y=py+(y-py)*1.064;z*=1.064;
        const dx=x-px-(y-py)*nod;
        y+=nod*(x-px)+breath*3;
        x=px+cg*dx-sg*z;
        z=sg*dx+cg*z+turn;
        const nn=cg*nx-sg*nz;nz=sg*nx+cg*nz;nx=nn;
        v[j+4]=source[i+13]+blink*source[i+11];
      }else if(bone>=10){
        const anchor=clamp((500-y)/205);x+=anchor*breath*1.6;z+=anchor*turn*.62;
      }else if(bone===3){
        z+=tail*max(0,y-185);y-=tail*tail*max(0,y-185)*.5;
      }else{
        const weight=clamp((x-250)/320)*clamp((480-y)/190);
        y+=breath*weight*3;z*=1+.021*weight*breath;
      }
      const depth=(x-cx)*sy+z*cy;
      v[j]=w*.5+size*((x-cx)*cy-z*sy);
      v[j+1]=ground+size*(y-500+depth*pitch);
      if(drop&&bone!==22&&bone!==23&&bone!==26)sole=max(sole,v[j+1]);
      v[j+2]=depth-pitch*(y-250);
      const dx=nx*cy-nz*sy,dz=nz*cy+nx*sy-pitch*ny,sign=dz>0?1:-1;
      const lambert=sign*(.57*dz-.51*dx*lamp-.67*ny);
      const glint=max(0,sign*(.854*dz-.31*dx*lamp-.41*ny));
      const shine=source[i+10]*glint**14;
      const rim=max(0,.35-abs(dz))*clamp(-ny*sign+.32);
      const mixLight=(.81+.31*lambert+.14*rim)*(mounted?.80+.16*clamp((z+34)/120):1);
      v[j+6]=mixLight*source[i+7]+shine+rim*.47;
      v[j+7]=mixLight*source[i+8]+shine*.84+rim*.31;
      v[j+8]=mixLight*source[i+9]+shine*.56+rim*.12;
      if(mounted){
        const fill=bone>=20?1.13:1;
        v[j+6]*=fill;v[j+7]*=fill;v[j+8]*=fill;
        const key=max(0,-sign*(ny*.73+dx*.61*lamp)-.12);
        const sun=key*key*(.91-.75*abs(dz));
        v[j+6]=v[j+6]*(night?.91:1)+sun*(night?.17:.69);
        v[j+7]+=sun*(night?.36:.44);
        v[j+8]=v[j+8]*(night?1.22:1)+sun*(night?.84:.19);
      }
    }
    if(drop){
      const adjust=max(0,sole-ground+size*drop.rebound)*drop.land;
      for(let j=riderStart*9+1;j<v.length;j+=9)v[j]=min(ground,v[j]-adjust);
    }
    let grip;
    if(tournament&&!drop){
      run(560,seat-56,54,25);
      const depth=(run.x-cx)*sy+run.z*cy;
      grip={x:size*((run.x-cx)*cy-run.z*sy)/w,y:size*(run.y-500+depth*pitch)/w};
    }
    return {size,ground,cy,sy,pitch,cx,rider,grip};
  }
  return {feet,pose,stature,vertices:v,bareIndices,riderIndices,indices:new Uint16Array(indices)};
};
