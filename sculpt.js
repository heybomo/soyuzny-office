// A shared 3D renderer for the pieces. Coordinates are in model space, +Y up, +Z towards the player.
// The mesh and lighting are the same in the viewer, on the board, and during a move.
const Sculpt3D=(()=>{
  'use strict';
  const geometry=new Map(),rad=Math.PI/180;
  const canvas=()=>document.createElement('canvas');
  const bound=(x,min,max)=>Math.min(max,Math.max(min,x));
  const vertex=`
    attribute vec3 position, normal;
    attribute vec4 surface;
    uniform vec4 axes;
    uniform vec2 lens;
    varying vec3 vN, vP;
    varying vec4 vColor;
    varying float altitude;
    vec3 rotate(vec3 p) {
      vec3 a=vec3(p.x*axes.x+p.z*axes.y,p.y,p.z*axes.x-p.x*axes.y);
      return vec3(a.x,a.y*axes.z-a.z*axes.w,a.z*axes.z+a.y*axes.w);
    }
    void main() {
      vColor=surface;
      vN=rotate(normal);
      altitude=position.y;
      vP=rotate(position-vec3(0.,lens.x,0.));
      gl_Position=vec4(vP.xy*lens.y,-vP.z,1.-vP.z*.15);
    }`;
  const fragment=`
    precision mediump float;
    varying vec3 vN, vP;
    varying vec4 vColor;
    varying float altitude;
    float softbox(vec3 r,vec3 aim,vec3 scale) {
      vec3 d=(r-normalize(aim))*scale;
      return exp(-dot(d,d));
    }
    void main() {
      vec3 n=normalize(vN), eye=normalize(vec3(0.,0.,6.67)-vP);
      vec3 base=vColor.rgb;
      float gloss=vColor.a;
      vec3 r=reflect(-eye,n);
      float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
      float key=max(0.,dot(n,normalize(vec3(-.62,.82,.57))));
      float fill=max(0.,dot(n,normalize(vec3(.8,.21,.24))));
      float occlusion=.81+.19*smoothstep(0.,.17,altitude);
      vec3 c=base*(vec3(.39,.405,.47)+key*vec3(.76,.71,.64)+fill*vec3(.19,.22,.28));
      c*=.84+.16*smoothstep(-.68,.22,n.y);
      vec3 shine=vec3(1.,.96,.84)*(softbox(r,vec3(-.65,.85,.39),vec3(4.,4.,3.))*.89+
        softbox(r,vec3(-.92,.1,-.38),vec3(6.,1.4,6.))*.49);
      shine+=vec3(.52,.78,1.)*softbox(r,vec3(.9,.28,-.38),vec3(6.,1.8,5.))*.84;
      shine+=vec3(.62,.75,1.)*(.105*pow(max(0.,r.y),4.)+.18*rim);
      shine+=vec3(.8,.52,.34)*softbox(r,vec3(.32,-.53,.61),vec3(1.7,9.,4.))*.24;
      c+=shine*(.19+gloss*.88)*mix(vec3(1.),base,.28*gloss);
      c+=vec3(.35,.47,.63)*rim*smoothstep(-.4,.7,n.y)*.65;
      // Roll off the highlights to retain detail in the ivory and white helmets.
      c*=occlusion;
      c=min(c,vec3(.84))+.16*(1.-exp(-6.25*max(vec3(0.),c-.84)));
      gl_FragColor=vec4(c,1.);
    }`;
  let renderer,disabled=false;
  function createGL(){
    const target=canvas();
    const gl=target.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,code){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    const axes=gl.getUniformLocation(program,'axes'),lens=gl.getUniformLocation(program,'lens');
    const inputs=[['position',3,0],['normal',3,12],['surface',4,24]].map(([key,size,offset])=>{
      const index=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(index);return {index,size,offset};
    });
    target.addEventListener('webglcontextlost',e=>{
      e.preventDefault();disabled=true;
      for(const mesh of geometry.values())mesh.buffer=null;
    });
    target.addEventListener('webglcontextrestored',()=>{renderer=undefined;disabled=false;});
    target.width=target.height=640;
    return {
      release(mesh){if(mesh.buffer)gl.deleteBuffer(mesh.buffer);mesh.buffer=null;},
      draw(ctx,mesh,pose,size){
        if(gl.isContextLost())return false;
        if(!mesh.buffer){
          mesh.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
          gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
        }else gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
        for(const {index,size:n,offset} of inputs)gl.vertexAttribPointer(index,n,gl.FLOAT,false,40,offset);
        const {cos,sin,up,bend,center,scale}=pose;
        gl.uniform4f(axes,cos,sin,up,bend);gl.uniform2f(lens,center,scale);
        gl.viewport(0,target.height-size,size,size);
        gl.enable(gl.SCISSOR_TEST);gl.scissor(0,target.height-size,size,size);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/10);
        ctx.drawImage(target,0,0,size,size,0,0,ctx.canvas.width,ctx.canvas.height);
        return !gl.isContextLost();
      }
    };
  }
  function model(id,t,s){
    const custom=id&&typeof id==='object'&&id.data?id:null;
    const key=(custom?custom.id:id)+':'+t+s;
    let mesh=geometry.get(key);
    if(mesh)geometry.delete(key);
    else{
      if(custom)mesh=custom;
      else{
        const m=Mesh3D();
        if(id==='ice')IceModels(m,t,s);else RoyalModels(m,t,s,id);
        const data=m.finish();
        let height=0;
        for(let i=1;i<data.length;i+=10)height=Math.max(height,data[i]);
        mesh={data,height,buffer:null};
      }
      if(geometry.size>=28){
        const first=geometry.keys().next().value;
        renderer?.release(geometry.get(first));geometry.delete(first);
      }
    }
    geometry.set(key,mesh);
    return mesh;
  }
  function view(height,yaw,elevation,inspect){
    const up=Math.cos(elevation*rad),bend=Math.sin(elevation*rad);
    const center=inspect?height*.49:.49;
    const extent=inspect?Math.max(1.02,height*up+.64*Math.abs(bend)+.13):1.24;
    return {cos:Math.cos(yaw*rad),sin:Math.sin(yaw*rad),up,bend,center,scale:2/extent};
  }
  // Depth-buffered triangle rasterizer for devices without WebGL. Use the same meshes,
  // transform, local normals and materials, with vertex lighting on the CPU.
  let depths=new Float32Array(0),tri=new Float32Array(18);
  function raster(ctx,mesh,pose){
    const w=ctx.canvas.width,img=ctx.createImageData(w,w),rgba=img.data;
    const {cos,sin,up,bend,center,scale}=pose;
    if(depths.length<w*w)depths=new Float32Array(w*w);
    depths.fill(-Infinity,0,w*w);
    const v=mesh.data;
    for(let i=0;i<v.length;i+=30){
      for(let j=i,k=0;k<18;j+=10,k+=6){
        const x=v[j]*cos+v[j+2]*sin,z=v[j+2]*cos-v[j]*sin,y=v[j+1]-center;
        const depth=z*up+y*bend,mag=scale/(1-depth*.15);
        tri[k]=(1+x*mag)*w*.5-.5;tri[k+1]=(1-(y*up-z*bend)*mag)*w*.5-.5;
        tri[k+2]=depth;
        const nx=v[j+3]*cos+v[j+5]*sin,n0=v[j+5]*cos-v[j+3]*sin;
        const ny=v[j+4]*up-n0*bend,nz=v[j+4]*bend+n0*up;
        const lit=Math.max(0,-nx*.526+ny*.696+nz*.483);
        const fill=Math.max(0,nx*.93+ny*.24+nz*.28);
        const shine=(.21+v[j+9])*(Math.max(0,-.303*nx+.392*ny+.868*nz)**38*.81+
          Math.max(0,.801*nx+.166*ny+.574*nz)**27*.51+(1-Math.max(0,nz))**3*.13);
        const ao=(.85+.15*bound(v[j+1]*7,0,1))*(.82+.18*bound(ny+.72,0,1));
        tri[k+3]=255*ao*(v[j+6]*(.39+.76*lit+.19*fill)+shine);
        tri[k+4]=255*ao*(v[j+7]*(.405+.71*lit+.22*fill)+shine);
        tri[k+5]=255*ao*(v[j+8]*(.47+.64*lit+.28*fill)+shine*1.1);
      }
      const ax=tri[0],ay=tri[1],bx=tri[6],by=tri[7],cx=tri[12],cy=tri[13];
      const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if(Math.abs(den)<1e-6)continue;
      const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(w-1,Math.floor(Math.max(ay,by,cy)));
      for(let y=top;y<=bottom;y++)for(let x=l;x<=r;x++){
        const a=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den;
        const b=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;
        const c=1-a-b;
        if(a<-.00001||b<-.00001||c<-.00001)continue;
        const d=tri[2]*a+tri[8]*b+tri[14]*c,index=y*w+x;
        if(d<depths[index])continue;
        depths[index]=d;
        for(let k=0;k<3;k++)rgba[4*index+k]=tri[3+k]*a+tri[9+k]*b+tri[15+k]*c;
        rgba[4*index+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
  }
  function draw(target,id,t,s,yaw,elevation,size,inspect=false){
    const mesh=model(id,t,s),pose=view(mesh.height,yaw,elevation,inspect);
    if(renderer===undefined&&!disabled)try{renderer=createGL();}catch{disabled=true;}
    if((!renderer||disabled)&&size>400)size=400;
    if(target.width!==size||target.height!==size)target.width=target.height=size;
    const ctx=target.getContext('2d');
    ctx.clearRect(0,0,size,size);
    if(!disabled&&renderer){
      try{if(renderer.draw(ctx,mesh,pose,size))return;}catch{disabled=true;}
    }
    raster(ctx,mesh,pose);
  }
  return {draw,model,view,raster};
})();
