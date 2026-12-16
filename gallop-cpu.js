// Orthographic fallback for WebViews without WebGL. The GPU and CPU share
// projected, lit vertices: xy, depth (near is larger), uv, atlas, rgb.
window.GallopCPU=(canvas,images)=>{
  'use strict';
  const ctx=canvas.getContext('2d');
  const atlases=images.map(image=>{
    const temp=document.createElement('canvas');
    const w=temp.width=image.naturalWidth,h=temp.height=image.naturalHeight;
    const c=temp.getContext('2d',{willReadFrequently:true});
    c.drawImage(image,0,0);
    const pixels=c.getImageData(0,0,w,h);
    temp.width=temp.height=0;
    return pixels;
  });
  let frame,depth;
  return (v,indices)=>{
    const w=canvas.width,h=canvas.height;
    if(!w||!h)return;
    if(frame?.width!==w||frame.height!==h){
      frame=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
    }
    const rgba=frame.data;
    rgba.fill(0);depth.fill(-Infinity);
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*9,b=indices[i+1]*9,c=indices[i+2]*9;
      const x=v[a],y=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1];
      // Clip to pixel centres before setting up the interpolation gradients.
      const left=Math.max(0,Math.ceil(Math.min(x,bx,cx)-.5));
      const right=Math.min(w-1,Math.floor(Math.max(x,bx,cx)-.5));
      const top=Math.max(0,Math.ceil(Math.min(y,by,cy)-.5));
      const bottom=Math.min(h-1,Math.floor(Math.max(y,by,cy)-.5));
      if(left>right||top>bottom)continue;
      const det=(bx-x)*(cy-y)-(cx-x)*(by-y);
      if(Math.abs(det)<1e-8)continue;
      const du=(cy-y)/det,dv=(y-by)/det,eu=(x-cx)/det,ev=(bx-x)/det;
      let u0=(left+.5-x)*du+(top+.5-y)*eu,v0=(left+.5-x)*dv+(top+.5-y)*ev;
      const img=atlases[v[a+5]],tex=img?.data,tw=img?.width,th=img?.height;
      for(let j=top;j<=bottom;j++,u0+=eu,v0+=ev){
        let u=u0,t=v0,p=j*w+left;
        for(let k=left;k<=right;k++,p++,u+=du,t+=dv){
          const s=1-u-t;
          if(s< -1e-7||u< -1e-7||t< -1e-7)continue;
          const z=s*v[a+2]+u*v[b+2]+t*v[c+2];
          if(z<=depth[p])continue;
          depth[p]=z;
          let r=255,g=255,blue=255;
          if(tex){
            // Opaque atlases. Match LINEAR filtering and CLAMP_TO_EDGE.
            const tx=Math.max(0,Math.min(tw-1,(s*v[a+3]+u*v[b+3]+t*v[c+3])*tw-.5));
            const ty=Math.max(0,Math.min(th-1,(s*v[a+4]+u*v[b+4]+t*v[c+4])*th-.5));
            const ix=tx|0,iy=ty|0,fx=tx-ix,fy=ty-iy;
            const l=(iy*tw+ix)*4,m=l+(ix<tw-1?4:0),n=l+(iy<th-1?tw*4:0),q=n+(m-l);
            const tl=(1-fx)*(1-fy),tr=fx*(1-fy),bl=(1-fx)*fy,br=fx*fy;
            r=tl*tex[l]+tr*tex[m]+bl*tex[n]+br*tex[q];
            g=tl*tex[l+1]+tr*tex[m+1]+bl*tex[n+1]+br*tex[q+1];
            blue=tl*tex[l+2]+tr*tex[m+2]+bl*tex[n+2]+br*tex[q+2];
          }
          const dst=p*4;
          rgba[dst]=r*(s*v[a+6]+u*v[b+6]+t*v[c+6]);
          rgba[dst+1]=g*(s*v[a+7]+u*v[b+7]+t*v[c+7]);
          rgba[dst+2]=blue*(s*v[a+8]+u*v[b+8]+t*v[c+8]);
          rgba[dst+3]=255;
        }
      }
    }
    ctx.putImageData(frame,0,0);
  };
};
