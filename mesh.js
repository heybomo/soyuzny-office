// Y-up, +Z faces the viewer. Non-indexed vertices allow a sharp crease
// and a smooth curved surface to share the same position.
const Mesh3D=()=>{
  'use strict';
  const tau=Math.PI*2,eps=1e-12;
  const len=v=>Math.hypot(v[0],v[1],v[2]);
  const scale=(v,s)=>[v[0]*s,v[1]*s,v[2]*s];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const plus=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const unit=v=>scale(v,1/(len(v)||1));
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const steps=n=>Math.max(3,Math.round(n));
  const up=[0,1,0],front=[0,0,1];
  let buffer=new Float32Array(30720),used=0,yaw=0,s=0,c=1;
  function material(color){
    let [hex,gloss=.45]=Array.isArray(color)?color:[color];
    if(hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
    const rgb=parseInt(hex.slice(1),16);
    return [(rgb>>16&255)/255,(rgb>>8&255)/255,(rgb&255)/255,Math.min(1,Math.max(0,gloss))];
  }
  function vertex(m,p,n){
    buffer[used++]=c*p[0]+s*p[2];buffer[used++]=p[1];buffer[used++]=c*p[2]-s*p[0];
    buffer[used++]=c*n[0]+s*n[2];buffer[used++]=n[1];buffer[used++]=c*n[2]-s*n[0];
    buffer[used++]=m[0];buffer[used++]=m[1];buffer[used++]=m[2];buffer[used++]=m[3];
  }
  function face(m,a,b,d,na,nb=na,nd=na){
    const area=cross(sub(b,a),sub(d,a)),size=len(area);
    if(size<eps)return; // Pole or collapsed end of a cone.
    if(used+30>buffer.length){
      const bigger=new Float32Array(buffer.length*2);
      bigger.set(buffer);buffer=bigger;
    }
    if(!na)na=nb=nd=scale(area,1/size);
    vertex(m,a,na);
    if(dot(area,na)+dot(area,nb)+dot(area,nd)<0){
      vertex(m,d,nd);vertex(m,b,nb);
    }else{
      vertex(m,b,nb);vertex(m,d,nd);
    }
  }
  function quad(m,a,b,d,e,na,nb=na,nd=na,ne=na){
    face(m,a,b,d,na,nb,nd);face(m,a,d,e,na,nd,ne);
  }
  function tri(color,a,b,d,na,nb=na,nd=na){
    face(material(color),a,b,d,na&&unit(na),nb&&unit(nb),nd&&unit(nd));
  }
  function turn(angle,fn){
    const old=yaw;
    yaw+=angle;s=Math.sin(yaw);c=Math.cos(yaw);
    try{return fn();}finally{yaw=old;s=Math.sin(yaw);c=Math.cos(yaw);}
  }
  // Reuse the first sample at the seam, including its normal.
  const circle=n=>Array.from({length:n},(_,i)=>[Math.sin(i*tau/n),Math.cos(i*tau/n)]);
  const radial=([x,z],r,y)=>[x*r,y,z*r];
  function strip(m,a,b,na,nb){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i],na[i],na[j],nb[j],nb[i]);
    }
  }
  function cap(m,row,center,n){
    for(let i=0;i<row.length;i++)face(m,center,row[i],row[(i+1)%row.length],n);
  }
  function lathe(color,profile,segments=32){
    const m=material(color),samples=circle(steps(segments));
    const rows=profile.map(([y,r])=>samples.map(v=>radial(v,r,y)));
    const last=rows.length-1;
    if(last<1)return;
    const slopes=[];
    for(let i=0;i<last;i++){
      const [y,r]=profile[i],[v,t]=profile[i+1];
      slopes.push(unit([v-y,r-t,0]));
    }
    // Blend shallow changes of slope, retaining flat steps and sharp rims.
    function normals(i,adjacent){
      let n=slopes[i],other=slopes[adjacent];
      if(other&&dot(n,other)>.68)n=unit(plus(n,other));
      return samples.map(v=>radial(v,n[0],n[1]));
    }
    for(let i=0;i<last;i++){
      if(len(slopes[i])>0)strip(m,rows[i],rows[i+1],normals(i,i-1),normals(i,i+1));
    }
    if(profile[0][1]>0)cap(m,rows[0],[0,profile[0][0],0],[0,-1,0]);
    if(profile[last][1]>0)cap(m,rows[last],[0,profile[last][0],0],up);
  }
  function ball(color,x,y,z,rx,ry=rx,rz=rx,segments=16){
    if(Math.min(rx,ry,rz)<=0)return;
    const m=material(color),samples=circle(steps(segments)),bands=Math.max(3,Math.round(segments/2));
    let prev,pn;
    for(let i=0;i<=bands;i++){
      const a=(i/bands-.5)*Math.PI,r=i===0||i===bands?0:Math.cos(a),v=Math.sin(a);
      const row=samples.map(([u,w])=>[x+rx*r*u,y+ry*v,z+rz*r*w]);
      const normals=samples.map(([u,w])=>unit([r*u/rx,v/ry,r*w/rz]));
      if(i)strip(m,prev,row,pn,normals);
      prev=row;pn=normals;
    }
  }
  function ring(color,y,majorRadius,tubeRadius,segments=32){
    if(majorRadius<=0||tubeRadius<=0)return;
    const m=material(color),samples=circle(steps(segments)),tube=circle(8);
    const rows=tube.map(([v,u])=>samples.map(p=>radial(p,majorRadius+u*tubeRadius,y+v*tubeRadius)));
    const normals=tube.map(([v,u])=>samples.map(p=>radial(p,u,v)));
    for(let i=0;i<tube.length;i++){
      const j=(i+1)%tube.length;
      strip(m,rows[i],rows[j],normals[i],normals[j]);
    }
  }
  function rod(color,ax,ay,az,bx,by,bz,radius,topRadius=radius,segments=12){
    const a=[ax,ay,az],b=[bx,by,bz],dir=sub(b,a),h=len(dir);
    if(h<eps)return;
    const m=material(color),axis=scale(dir,1/h);
    const u=unit(cross(axis,Math.abs(axis[2])<.8?front:up)),w=cross(u,axis);
    const circleVectors=circle(steps(segments)).map(([x,z])=>plus(scale(u,x),w,z));
    const base=circleVectors.map(v=>plus(a,v,radius)),top=circleVectors.map(v=>plus(b,v,topRadius));
    const normals=circleVectors.map(v=>unit(plus(scale(v,h),axis,radius-topRadius)));
    strip(m,base,top,normals,normals);
    if(radius>0)cap(m,base,a,scale(axis,-1));
    if(topRadius>0)cap(m,top,b,axis);
  }
  function box(color,x,y,z,w,h,d,bevel=0,rx=0,ry=0,rz=0){
    if(Math.min(w,h,d)<=0)return;
    const m=material(color),center=[x,y,z],b=Math.min(Math.max(0,bevel),.499*Math.min(w,h,d));
    const half=[w/2-b,h/2-b,d/2-b],signs=[-1,1];
    const [sx,sy,sz]=[rx,ry,rz].map(Math.sin),[cx,cy,cz]=[rx,ry,rz].map(Math.cos);
    function rotate([u,v,t]){
      const a=v*cx-t*sx,l=v*sx+t*cx,p=u*cy+l*sy;
      return [p*cz-a*sz,p*sz+a*cz,l*cy-u*sy];
    }
    const axes=[[1,0,0],[0,1,0],[0,0,1]].map(rotate);
    function corner(sign,i){
      return plus(center,rotate(half.map((r,j)=>sign[j]*(r+(i===j?b:0)))));
    }
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      const sign=(a,p,q)=>{const v=[];v[i]=a;v[j]=p;v[k]=q;return v;};
      for(const a of signs){
        const side=(p,q)=>corner(sign(a,p,q),i);
        quad(m,side(-1,-1),side(1,-1),side(1,1),side(-1,1),scale(axes[i],a));
      }
      if(!b)continue;
      // Twelve bevel strips around six flat faces.
      for(const p of signs)for(const q of signs){
        const a=sign(-1,p,q),t=sign(1,p,q);
        const nj=scale(axes[j],p),nk=scale(axes[k],q);
        const n1=unit(plus(nj,nk,.27)),n2=unit(plus(nk,nj,.27));
        quad(m,corner(a,j),corner(a,k),corner(t,k),corner(t,j),n1,n2,n2,n1);
      }
    }
    if(b)for(const u of signs)for(const v of signs)for(const t of signs){
      const sign=[u,v,t];
      face(m,corner(sign,0),corner(sign,1),corner(sign,2),unit(rotate(sign)));
    }
  }
  const orient=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
  function triangulate(p){
    const ids=p.map((_,i)=>i),out=[];
    while(ids.length>3){
      const count=ids.length;
      let ear=false;
      for(let j=0;j<count;j++){
        const a=ids[(j+count-1)%count],b=ids[j],d=ids[(j+1)%count];
        if(orient(p[a],p[b],p[d])<=eps)continue;
        if(ids.some(i=>i!==a&&i!==b&&i!==d&&orient(p[a],p[b],p[i])>=-eps&&
          orient(p[b],p[d],p[i])>=-eps&&orient(p[d],p[a],p[i])>=-eps))continue;
        out.push([a,b,d]);ids.splice(j,1);ear=true;break;
      }
      if(!ear)return null;
    }
    if(orient(p[ids[0]],p[ids[1]],p[ids[2]])<=eps)return null;
    out.push(ids);return out;
  }
  function prism(color,outline,zCenter,depth,bevel=0){
    const p=outline.map(([x,y])=>[x,y,0]);
    if(depth<=0)return;
    // Remove closing repeats and straight-line samples before ear clipping.
    for(let i=0;i<p.length&&p.length>=3;){
      if(Math.abs(orient(p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]))<=eps){
        p.splice(i,1);i=Math.max(0,i-1);
      }else i++;
    }
    const n=p.length;
    if(n<3)return;
    const origin=[0,0,0],m=material(color);
    if(p.reduce((sum,v,i)=>sum+orient(origin,v,p[(i+1)%n]),0)<0)p.reverse();
    const edges=p.map((v,i)=>sub(p[(i+1)%n],v));
    const out=edges.map(([dx,dy])=>unit([dy,-dx,0]));
    const miters=out.map((v,i)=>{
      const prev=out[(i+n-1)%n];
      return scale(plus(prev,v),-1/Math.max(eps,1+dot(prev,v)));
    });
    // An inset can close a narrow notch. Reduce the bevel until the inset
    // retains the original edge directions and has no crossing edges.
    function valid(q){
      for(let i=0;i<n;i++){
        const a=q[i],b=q[(i+1)%n];
        if(dot(sub(b,a),edges[i])<=eps)return false;
        for(let j=i+2;j<n;j++){
          if(!i&&j===n-1)continue;
          const d=q[j],e=q[(j+1)%n];
          if(orient(a,b,d)*orient(a,b,e)<=0&&orient(d,e,a)*orient(d,e,b)<=0&&
            [0,1].every(k=>Math.max(a[k],b[k])>=Math.min(d[k],e[k])&&Math.max(d[k],e[k])>=Math.min(a[k],b[k])))return false;
        }
      }
      return true;
    }
    let b=Math.min(depth*.499,Math.max(0,bevel)),q,faces;
    for(let tries=0;b>eps&&tries<12;tries++){
      q=p.map((v,i)=>plus(v,miters[i],b));
      if(valid(q)&&(faces=triangulate(q)))break;
      b*=.5;
    }
    if(!faces){q=p;b=0;faces=triangulate(q);}
    if(!faces)return; // A self-intersecting outline has no unambiguous inside.
    const layer=(path,z)=>path.map(([x,y])=>[x,y,z]);
    const z0=zCenter-depth/2,z1=zCenter+depth/2;
    const back=layer(q,z0),near=layer(q,z1),lo=layer(p,z0+b),hi=layer(p,z1-b);
    for(const [i,j,k] of faces){
      face(m,near[i],near[j],near[k],front);
      face(m,back[k],back[j],back[i],[0,0,-1]);
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(m,lo[i],lo[j],hi[j],hi[i],out[i]);
      if(b){
        quad(m,hi[i],hi[j],near[j],near[i],unit(plus(out[i],front)));
        quad(m,back[i],back[j],lo[j],lo[i],unit(sub(out[i],front)));
      }
    }
  }
  return {turn,lathe,ball,box,rod,prism,tri,ring,finish:()=>buffer.slice(0,used)};
};
