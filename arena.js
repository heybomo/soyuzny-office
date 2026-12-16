// The orbit camera uses the same legal-move buttons and army registry as the
// tabletop view. All geometry, including the board, is in board-square units.
const Arena=(()=>{
  'use strict';
  const pi=Math.PI,rad=pi/180,distance=29,half=4.4,floor=-.31,dieEdge=.395;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const xy=i=>[i%8-3.5,(i>>3)-3.5];
  const face=g=>g.dice.length?Game.face(g):null;
  const vertex=`
    attribute vec3 point,normal;
    attribute vec4 surface;
    uniform mat3 rotation;
    uniform vec4 origin,view;
    uniform vec3 lens;
    uniform float pass;
    varying vec3 world,vN,local;
    varying vec4 paint;
    void main(){
      local=point;
      world=origin.xyz+(rotation*point)*origin.w;
      vN=rotation*normal;
      paint=surface;
      if(pass==1.){
        // Parallel projection from the key light onto the board.
        vec2 st=(world.xz+world.y*vec2(.56,-.39))/7.6;
        gl_Position=vec4(st,-world.y*.31,1.);
      }else{
        vec3 p=world;
        if(pass==2.)p.y=-p.y;
        float z=p.z*view.x-p.x*view.y;
        vec3 v=vec3(p.x*view.x+p.z*view.y,p.y*view.z-z*view.w,z*view.z+p.y*view.w);
        float w=1.-v.z/29.;
        gl_Position=vec4(v.xy*lens.x+lens.yz*w,w-1.,w);
      }
    }`;
  const fragment=`
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 world,vN,local;
    varying vec4 paint;
    uniform sampler2D squares,tableArt,dieSkin,shadows,mirrorMap;
    uniform vec3 eye;
    uniform vec2 screen,hover;
    uniform float kind,pass,texel,reflections,hasTable,lit;
    float testHeight(vec2 st){
      return smoothstep(.003,.025,texture2D(shadows,st).r-(world.y+1.)*.25);
    }
    float shade(){
      vec2 st=(world.xz+world.y*vec2(.56,-.39))/15.2+.5;
      if(max(abs(st.x-.5),abs(st.y-.5))>.496)return 0.;
      vec2 d=vec2(texel,0.);
      return .28*testHeight(st)+.18*(testHeight(st+d)+testHeight(st-d)+testHeight(st+d.yx)+testHeight(st-d.yx));
    }
    vec3 reflection(){
      vec2 st=gl_FragCoord.xy/screen;
      vec2 du=vec2(.0021,.0013);
      vec4 r=(texture2D(mirrorMap,st+du)+texture2D(mirrorMap,st-du)
        +texture2D(mirrorMap,st+du.yx)+texture2D(mirrorMap,st-du.yx))*.25;
      return r.rgb;
    }
    float beam(vec3 r,vec3 aim,vec3 scale){
      vec3 v=(r-normalize(aim))*scale;
      return exp(-dot(v,v));
    }
    vec3 diePaint(){
      vec3 q=local/.395;
      vec2 uv,cell;
      if(abs(q.y)>=max(abs(q.z),abs(q.x))){
        uv=vec2(q.x,q.z*sign(q.y));cell=q.y>0.?vec2(0.,0.):vec2(0.,1.);
      }else if(abs(q.x)>=abs(q.z)){
        uv=vec2(-q.z*sign(q.x),-q.y);cell=q.x>0.?vec2(1.,0.):vec2(1.,1.);
      }else{
        uv=vec2(q.x*sign(q.z),-q.y);cell=q.z>0.?vec2(2.,0.):vec2(2.,1.);
      }
      return texture2D(dieSkin,(cell+.5+.493*uv)/vec2(3.,2.)).rgb;
    }
    void main(){
      if(pass==1.){
        gl_FragColor=vec4((world.y+1.)*.25,0.,0.,1.);
        return;
      }
      vec3 n=normalize(vN),v=normalize(eye-world);
      float ao=shade();
      vec3 light=normalize(vec3(-.56,1.,.39));
      float key=max(0.,dot(n,light));
      vec3 color;
      if(kind==2.){
        vec2 uv=world.xz/vec2(13.45,12.85)+vec2(.5,.505);
        vec2 d=abs(world.xz)-vec2(4.4);
        float edge=max(d.x,d.y);
        vec3 wood=texture2D(tableArt,uv).rgb;
        float vignette=1.-smoothstep(.38,.57,max(abs(uv.x-.5),abs(uv.y-.5)));
        float spill=max(0.,1.-length((world.xz-vec2(-3.2,-4.))/vec2(8.,4.)));
        color=mix(vec3(.115,.087,.09),wood,hasTable*vignette);
        color*=vec3(.85,.82,.83)+vec3(.28,.2,.11)*spill;
        color+=vec3(.055,.041,.025)*spill*spill;
        color*=1.-.7*exp(-max(edge,0.)*4.5);
        color*=1.-.44*ao;
      }else if(kind==1.&&n.y>.99){
        color=texture2D(squares,world.xz/8.8+.5).rgb;
        float spec=pow(max(0.,dot(reflect(-v,n),light)),8.);
        color=color*(.96-.42*ao)+vec3(.075,.067,.06)*spec;
        if(reflections>.0&&max(abs(world.x),abs(world.z))<4.){
          vec3 shine=reflection();
          color+=shine*reflections*(.25+.75*(1.-n.y*v.y))*(1.-color*.8);
        }
        float border=max(abs(world.x-hover.x),abs(world.z-hover.y));
        if(border>.448&&border<.491)color=mix(color,vec3(1.,.91,.54),.93);
      }else{
        vec3 base=paint.rgb;
        if(kind==3.)base=diePaint();
        float gloss=paint.a;
        vec3 r=reflect(-v,n);
        float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
        float fill=max(0.,dot(n,normalize(vec3(.7,.31,-.49))));
        color=base*(vec3(.39,.405,.47)+key*vec3(.79,.74,.68)+fill*vec3(.19,.22,.28));
        vec3 shine=vec3(1.,.93,.79)*(beam(r,vec3(-.62,.83,.44),vec3(4.,4.,3.))*.98
          +beam(r,vec3(-.89,.12,-.28),vec3(6.,1.4,6.))*.62);
        shine+=vec3(.51,.8,1.)*beam(r,vec3(.9,.26,-.37),vec3(5.,1.5,5.))*.97;
        shine+=vec3(.66,.8,1.)*(.15*pow(max(0.,r.y),4.)+.18*rim);
        if(r.y<-.05){
          vec3 bounce=texture2D(squares,(world.xz+r.xz*max(.01,world.y)/(-r.y))/8.8+.5).rgb;
          shine+=bounce*.13*smoothstep(0.,.5,-r.y);
        }
        color+=shine*(.19+gloss*.88)*mix(vec3(1.),base,.28*gloss);
        color*=1.-.21*ao;
        color+=vec3(.46,.58,.79)*rim*smoothstep(-.4,.7,n.y)*.65;
        color+=vec3(.98,.58,.12)*lit*(.11+.68*rim);
        if(kind==0.)color*=.76+.24*smoothstep(.0,.17,local.y);
        color=min(color,vec3(.86))+.14*(1.-exp(-7.14*max(vec3(0.),color-.86)));
      }
      gl_FragColor=vec4(color,1.);
    }`;
  function rotation(yaw=0,tilt=0,roll=0){
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt),u=Math.cos(roll),v=Math.sin(roll);
    return [c*u-s*b*v,c*v+s*b*u,-s*a,-v*a,u*a,b,s*u+c*b*v,s*v-c*b*u,c*a];
  }
  function geometry(paint){
    const m=Mesh3D();paint(m);return {data:m.finish()};
  }
  function table(){
    const a=[-48,floor,-48],b=[48,floor,-48],c=[48,floor,48],d=[-48,floor,48];
    return geometry(m=>{m.tri('#302327',a,d,c);m.tri('#302327',a,c,b);});
  }
  function plinth({rim,trim}){
    return geometry(m=>{
      m.box(['#'+rim,.55],0,-.099,0,8.8,.198,8.8,.029);
      m.box(['#'+trim,.92],0,-.205,0,8.775,.038,8.775,.009);
      m.box(['#'+rim,.49],0,-.261,0,8.7,.095,8.7,.021);
      for(const x of [-4.195,4.195])for(const z of [-4.195,4.195]){
        m.box(['#'+trim,.9],x,.013,z,.188,.057,.188,.015,0,pi/4);
        m.box('#'+rim,x,.042,z,.095,.028,.095,.01,0,pi/4);
      }
    });
  }
  const sheet=(w,h=w)=>{
    const el=document.createElement('canvas');
    el.width=w;el.height=h;return el.getContext('2d');
  };
  function dieTexture(id,value,mode){
    const c=sheet(768,512),{ink,spark}=Studio.material(id);
    const dice=[...Game.sets[mode]];
    if(value!==null)dice.splice(dice.indexOf(value),1);
    else dice.pop();
    const faces=[value,dice[3],dice[0],dice[2],dice[4],dice[1]];
    if(value===null)faces.fill(null);
    const disc=(x,y,r,fill)=>{
      c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();
    };
    for(let i=0;i<6;i++){
      c.save();c.translate((i%3)*256,Math.floor(i/3)*256);
      c.drawImage(Studio.surface(id),0,0);
      const n=faces[i];
      if(n===null){
        c.fillStyle=ink;
          c.save();c.beginPath();c.rect(0,0,256,256);c.rect(138,126,118,4);c.clip('evenodd');
          c.beginPath();c.arc(128,128,91,0,pi*2);c.arc(128,128,91*2/9,0,pi*2,true);c.fill('evenodd');c.restore();
      }else if(Art.marks[n]){
        disc(128,128,88,'#fff9e8');c.translate(45,45);c.scale(166/24,166/24);
        c.fillStyle=Art.marks[n].ink;c.fill(new Path2D(Art.marks[n].path),'evenodd');
      }else if(n>0){
        for(const d of n===1?[0]:n===2?[-52,52]:[-52,0,52]){
          const x=128+d,y=128-d;
          disc(x,y+3,24,spark);disc(x,y,23,ink);disc(x-7,y-8,4,'#ffffff8a');
        }
      }
      c.restore();
    }
    return c.canvas;
  }
  function deckTexture(theme,size,flip){
    const c=sheet(size),k=size/8.8;
    c.translate(size/2,size/2);
    c.scale(k,k);
    c.fillStyle='#'+theme.rim;c.fillRect(-half,-half,8.8,8.8);
    const bevel=c.createLinearGradient(-half,-half,half,half);
    bevel.addColorStop(0,'#fff3');bevel.addColorStop(.31,'#15111715');bevel.addColorStop(.74,'#08061245');bevel.addColorStop(1,'#fff1');
    c.fillStyle=bevel;c.fillRect(-half,-half,8.8,8.8);
    for(const w of [4.027,4.067,4.31,4.363]){
      c.lineWidth=w===4.067?.009:.021;c.strokeStyle='#'+theme.trim;c.strokeRect(-w,-w,2*w,2*w);
    }
    c.font='bold .238px Georgia, serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#fff0cc';
    for(let i=0;i<8;i++){
      const n=flip?7-i:i;
      for(const d of [-4.193,4.193]){
        c.fillText('abcdefgh'[n],i-3.5,d);
        c.fillText(String(8-n),d,i-3.5);
      }
    }
    const cells=c.createLinearGradient(-4,-4,4,4);
    cells.addColorStop(0,'#fff1');cells.addColorStop(.6,'#ffffff00');cells.addColorStop(1,'#19102012');
    let rng=127;
    const random=()=>((rng=16807*rng%2147483647)/2147483647);
    for(let j=0;j<64;j++){
      const x=j%8-4,y=(j>>3)-4;
      c.fillStyle='#'+((x+y)%2?theme.deep:theme.pale);c.fillRect(x-.003,y-.003,1.006,1.006);
      c.fillStyle=cells;c.fillRect(x,y,1,1);
      c.lineWidth=.014;c.strokeStyle='#11061735';c.strokeRect(x,y,1,1);
      c.strokeStyle='#fff4';c.beginPath();c.moveTo(x+.013,y+.99);c.lineTo(x+.013,y+.013);c.lineTo(x+.988,y+.013);c.stroke();
      c.save();c.beginPath();c.rect(x,y,1,1);c.clip();
      const wood=['wood','rail','furrows'].includes(theme.finish),stitch=theme.finish==='stitch';
      for(let d=0;d<32;d++){
        const a=x+d/31,b=y+random();
        c.beginPath();
        if(wood){c.moveTo(x,b);c.bezierCurveTo(x+.33,b+.09,x+.57,b-.09,x+1,b);}
        else if(stitch){c.moveTo(a-.51,y);c.lineTo(a+.51,y+1);}
        else{c.moveTo(a,b);c.lineTo(a+random()*.15,b-random()*.26);}
        c.strokeStyle=d%2?'#ffffff12':'#1106110c';c.lineWidth=random()*.016;c.stroke();
      }
      c.restore();
    }
    return c.canvas;
  }
  function annotated(c,base,squares,g,flip,guide,focus){
    const size=base.width;
    c.drawImage(base,0,0);
    c.save();c.translate(size/2,size/2);c.scale(size/8.8,size/8.8);
    const pos=i=>xy(flip?63-i:i);
    const ring=(x,y,r,w,color,fill=false)=>{
      c.beginPath();c.arc(x,y,r,0,2*pi);
      if(fill){c.fillStyle=color;c.fill();}
      else{c.strokeStyle=color;c.lineWidth=w;c.stroke();}
    };
    for(let i=0;i<64;i++){
      const cl=squares[i]?.classList;if(!cl)continue;
      const [x,y]=pos(i);
      const mark=(fill,rim,p=.014)=>{
        c.fillStyle=fill;c.fillRect(x-.491,y-.491,.982,.982);
        c.strokeStyle=rim;c.lineWidth=.043;c.strokeRect(x-.474+p,y-.474+p,.948-2*p,.948-2*p);
      };
      if(cl.contains('last'))mark('#ffb52363','#ffce53d7');
      if(cl.contains('threat'))mark('#ff24309c','#b80419');
      if(cl.contains('can')){ring(x,y,.364,.066,'#084363');ring(x,y,.365,.035,'#5ff1ff');}
      if(cl.contains('selected')){
        mark('#ffe376b9','#ac5700');
        ring(x,y,.398,.064,'#884c0c');ring(x,y,.398,.036,'#ffec89');
      }
      if(cl.contains('goal')){
        const hit=cl.contains('hit');
        mark(hit?'#ff16289b':'#34fff59c',hit?'#b10217':'#176679');
        if(hit){
          ring(x,y,.392,.059,'#830d11');ring(x,y,.392,.032,'#ffe6b4');
        }else{
          ring(x,y,.153,0,'#f3ffff',true);ring(x,y,.108,0,'#064463',true);
        }
      }
      if(cl.contains('exampleTarget'))mark('#ffdf4985','#fb7806');
      if(focus===i)mark('#ffffff2c','#08284e',.035);
      if(g.b[i]){
        const ao=c.createRadialGradient(x,y,.12,x,y,.458);
        ao.addColorStop(0,'#0e0606cd');ao.addColorStop(.51,'#0d040991');ao.addColorStop(1,'#0a010500');
        c.fillStyle=ao;c.fillRect(x-.46,y-.46,.92,.92);
      }
      if(cl.contains('used')){
        const a=x+.32,b=y-.318;
        ring(a,b,.137,0,'#113a55',true);ring(a,b,.127,.016,'#ffe6b9');
        c.beginPath();c.moveTo(a-.065,b);c.lineTo(a-.019,b+.052);c.lineTo(a+.072,b-.05);
        c.strokeStyle='#ffedbe';c.lineWidth=.029;c.stroke();
      }
    }
    if(guide){
      const [x,z]=pos(guide[0]),[u,v]=pos(guide[1]);
      const end=Math.hypot(u-x,v-z)-(g.b[guide[1]]?.31:.081);
      c.translate(x,z);c.rotate(Math.atan2(v-z,u-x));c.beginPath();
      c.moveTo(.23,-.063);c.lineTo(end-.24,-.063);c.lineTo(end-.24,-.175);c.lineTo(end,0);
      c.lineTo(end-.24,.175);c.lineTo(end-.24,.063);c.lineTo(.23,.063);c.closePath();
      c.fillStyle='#ffdf62';c.lineWidth=.032;c.strokeStyle='#30213d';c.fill();c.stroke();
    }
    c.restore();return c.canvas;
  }
  function gpu(canvas){
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false});
    if(!gl)throw Error('WebGL недоступен');
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.DITHER);
    const inputs=[['point',3,0],['normal',3,12],['surface',4,24]].map(([k,n,offset])=>{
      const i=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(i);return {i,n,offset};
    });
    const uniforms={};
    const uni=k=>uniforms[k]||(uniforms[k]=gl.getUniformLocation(program,k));
    const set=(k,value)=>gl.uniform1f(uni(k),value);
    const meshes=new Map(),layers=[],T=gl.TEXTURE_2D,B=gl.ARRAY_BUFFER,F=gl.FRAMEBUFFER;
    const bind=(slot,tex)=>{gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(T,tex);};
    function texture(){
      const tex=gl.createTexture();
      bind(0,tex);
      gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      return tex;
    }
    const empty=texture();
    for(const [i,name] of ['squares','tableArt','dieSkin','shadows','mirrorMap'].entries()){
      gl.uniform1i(uni(name),i);layers[i]=texture();
    }
    for(const [i,tex] of layers.entries())bind(i,tex);
    function upload(i,source,mip=false){
      bind(i,layers[i]);
      gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      if(mip){
        gl.generateMipmap(T);
        gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      }
    }
    function target(i){
      const f=gl.createFramebuffer(),depth=gl.createRenderbuffer();
      let size=0;
      return function begin(width){
        gl.bindFramebuffer(F,f);
        if(size!==width){
          bind(i,layers[i]);size=width;
          gl.texImage2D(T,0,gl.RGBA,width,width,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,layers[i],0);
          gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
          gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,width);
          gl.framebufferRenderbuffer(F,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
          if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)throw Error('3D render target incomplete');
        }
        // An attachment must never simultaneously be sampled in WebGL 1.
        bind(i,empty);gl.viewport(0,0,width,width);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      };
    }
    const shadowPass=target(3),mirrorPass=target(4);
    let shadowSize=0;
    function draw(obj){
      let b=meshes.get(obj.mesh);
      if(!b){
        b=gl.createBuffer();gl.bindBuffer(B,b);gl.bufferData(B,obj.mesh.data,gl.STATIC_DRAW);
        meshes.set(obj.mesh,b);
      }else gl.bindBuffer(B,b);
      for(const {i,n,offset} of inputs)gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,offset);
      set('kind',obj.kind);set('lit',obj.lit?1:0);
      gl.uniform4f(uni('origin'),obj.x,obj.y,obj.z,obj.scale);
      gl.uniformMatrix3fv(uni('rotation'),false,obj.rot);
      gl.drawArrays(gl.TRIANGLES,0,obj.mesh.data.length/10);
    }
    function render(scene,camera,quality,fast,dirty,tableReady,hover){
      if(gl.isContextLost())throw Error('WebGL context lost');
      const {ca,sa,ce,se,scale,dx,dy}=camera,size=canvas.width;
      const eco=quality==='eco',ultra=quality==='ultra';
      const shadow=eco?512:ultra?1536:1024;
      const reflect=!eco&&!fast;
      gl.uniform4f(uni('view'),ca,sa,ce,se);
      gl.uniform3f(uni('lens'),scale,dx,dy);
      gl.uniform2f(uni('screen'),size,size);
      gl.uniform2f(uni('hover'),hover[0],hover[1]);
      gl.uniform3f(uni('eye'),-sa*ce*distance,se*distance,ca*ce*distance);
      set('texel',2.2/shadow);
      set('reflections',reflect?(ultra?.38:.29):0);
      set('hasTable',tableReady?1:0);
      const shapes=scene.slice(1);
      if(dirty||shadow!==shadowSize){
        shadowSize=shadow;shadowPass(shadow);set('pass',1);
        for(const o of shapes)draw(o);
        bind(3,layers[3]);
      }
      if(reflect){
        mirrorPass(Math.min(ultra?960:576,size));set('pass',2);
        for(let i=2;i<scene.length;i++)draw(scene[i]);
        bind(4,layers[4]);
      }
      gl.bindFramebuffer(F,null);gl.viewport(0,0,size,size);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      set('pass',0);
      for(const o of scene)draw(o);
      // Release stale skins immediately even if the global model cache retains them.
      const current=new Set(scene.map(o=>o.mesh));
      for(const [m,b] of meshes)if(!current.has(m)){gl.deleteBuffer(b);meshes.delete(m);}
    }
    return {render,upload};
  }

  function projection(pose){
    const ca=Math.cos(pose.yaw),sa=Math.sin(pose.yaw),ce=Math.cos(pose.elevation),se=Math.sin(pose.elevation);
    // Fit the near corners at any azimuth. Use the same homogeneous divide
    // for the renderer, the pointer ray and the keyboard focus indicator.
    let extent=0;
    for(const x of [-half,half])for(const z of [-half,half]){
      const zz=z*ca-x*sa,w=1-zz*ce/distance;
      extent=Math.max(extent,Math.abs((x*ca+z*sa)/w),Math.abs(zz*se/w)*1.062);
    }
    const scale=.964*pose.zoom/extent;
    const dx=pose.x,dy=pose.y+.12*(1-clamp((se-.71)*2.9,0,1));
    function intersect(u,v,y){
      const a=(2*u-1-dx)/scale,b=(1-2*v-dy)/scale;
      const zz=(y*ce-b*(1-y*se/distance))/(se-b*ce/distance);
      const xx=a*(1-(zz*ce+y*se)/distance);
      return [xx*ca-zz*sa,xx*sa+zz*ca];
    }
    const project=(x,y,z)=>{
      const zz=z*ca-x*sa,w=1-(zz*ce+y*se)/distance;
      return [.5+(dx+scale*(x*ca+z*sa)/w)*.5,.5-(dy+scale*(y*ce-zz*se)/w)*.5];
    };
    return {ca,sa,ce,se,scale,dx,dy,project,intersect};
  }
  function hitTest(camera,scene,flip,u,v,accurate=true){
    const [x,z]=camera.intersect(u,v,0),[x1,z1]=camera.intersect(u,v,1);
    const i=Math.floor(z+4)*8+Math.floor(x+4);
    const ground=Math.max(Math.abs(x),Math.abs(z))<4?(flip?63-i:i):-1;
    let best=ground,height=ground<0?-1:0;
    const dx=x1-x,dz=z1-z;
    for(const o of scene){
      if(o.kind!==0&&o.kind!==3||!o.scale)continue;
      if(o.kind===3){
        const dist=Math.hypot(x+dx*o.y-o.x,z+dz*o.y-o.z);
        if(dist<.68)return 64;
        continue;
      }
      const top=o.y+o.mesh.height*o.scale;
      if(top<=height)continue;
      // Broad phase against the local cylinder, then intersect its real triangles.
      const mid=clamp(((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz||1),o.y,top);
      if(Math.hypot(x+dx*mid-o.x,z+dz*mid-o.z)>.401*o.scale)continue;
      if(!accurate){
        if(Math.hypot(x+dx*mid-o.x,z+dz*mid-o.z)<.25){best=o.cell;height=mid;}
        continue;
      }
      const m=o.rot,p=o.mesh.data;
      // Ground x/z is the origin; y increases toward the eye.
      const a=((x-o.x)*m[0]+(z-o.z)*m[2])/o.scale,b=-o.y/o.scale,c=((x-o.x)*m[6]+(z-o.z)*m[8])/o.scale;
      const vx=(dx*m[0]+dz*m[2])/o.scale,vy=1/o.scale,vz=(dx*m[6]+dz*m[8])/o.scale;
      for(let j=0;j<p.length;j+=30){
        const ax=p[j],ay=p[j+1],az=p[j+2];
        const e=p[j+10]-ax,f=p[j+11]-ay,g=p[j+12]-az;
        const h=p[j+20]-ax,k=p[j+21]-ay,l=p[j+22]-az;
        const rx=vy*l-vz*k,ry=vz*h-vx*l,rz=vx*k-vy*h;
        const det=e*rx+f*ry+g*rz;
        if(Math.abs(det)<1e-10)continue;
        const tx=a-ax,ty=b-ay,tz=c-az;
        const s=(tx*rx+ty*ry+tz*rz)/det;
        if(s<0||s>1)continue;
        const qx=ty*g-tz*f,qy=tz*e-tx*g,qz=tx*f-ty*e;
        const t=(vx*qx+vy*qy+vz*qz)/det;
        if(t<0||t+s>1)continue;
        const y=(h*qx+k*qy+l*qz)/det;
        if(y>height){height=y;best=o.cell;}
      }
    }
    return best;
  }
  const home=()=>({yaw:-.045,elevation:49*rad,zoom:1,x:0,y:0});
  const idle=()=>({x:-2.89,z:5.49,y:floor+dieEdge,rot:rotation(.17)});
  const vector=rotation();
  function object(kind,mesh,x=0,y=0,z=0,rot=vector,scale=1){return {kind,mesh,x,y,z,rot,scale};}
  let api;
  function mount({state,resolve=id=>id,roll,fail}){
    if(api)return api;
    const root=document.documentElement,frame=document.querySelector('main .frame'),board=document.getElementById('board');
    const die=document.querySelector('#dice .die'),decor=document.querySelector('.standards');
    const window3d=document.createElement('div');
    window3d.className='arenaWindow';window3d.hidden=true;
    window3d.innerHTML='<canvas tabindex="0" aria-label="Арена 3D. Тяните для поворота, меняйте масштаб колесом или двумя пальцами. Стрелки поворачивают камеру, Home возвращает исходный вид."></canvas>'+
      '<div class="arenaControls" role="group" aria-label="Камера арены">'+
      '<button class="arenaFar" aria-label="Отдалить" title="Отдалить">−</button>'+
      '<button class="arenaHome" aria-label="Вернуть исходный вид" title="Вернуть исходный вид">'+Art.icon('camera')+'</button>'+
      '<button class="arenaNear" aria-label="Приблизить" title="Приблизить">+</button></div>'+
      '<span class="arenaTip">Тяните для поворота</span>';
    frame.append(window3d);
    const canvas=window3d.querySelector('canvas'),near=window3d.querySelector('.arenaNear'),far=window3d.querySelector('.arenaFar');
    let ready=false,device=null,waiting=0,pose=home(),camera=projection(pose),scene=[],data=null;
    let dieStamp='',tableURL=null,tableReady=false,deckStamp='',base=null,paint=null,baseMesh=null;
    let dirty=true,hover=-1,movement=null,toss=null,aim=null,push=null;
    let settle=0,timer=0,quick=false,focused=null,quality='high',squares=[];
    const pointers=new Map();
    const get=i=>squares[i];
    const motion=()=>root.dataset.effects!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const schedule=()=>{if(ready&&!waiting)waiting=requestAnimationFrame(draw);};
    const pause=()=>{
      if(waiting)cancelAnimationFrame(waiting);
      waiting=0;clearTimeout(settle);clearTimeout(timer);
      ready=quick=false;window3d.hidden=true;delete root.dataset.arena;
      pointers.clear();movement=toss=aim=push=data=null;scene=[];hover=-1;
    };
    function fallback(e){
      if(!ready)return;
      console.warn('Арена 3D недоступна',e?.message||e?.type||'WebGL');
      pause();device=null;deckStamp=dieStamp='';tableURL=null;
      root.dataset.camera='top';fail?.();
    }
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();device=null;deckStamp=dieStamp='';tableURL=null;
      fallback(e);
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      device=null;deckStamp=dieStamp='';tableURL=null;
      if(root.dataset.camera==='arena')refresh();
    });
    const deck=table();
    const bone=geometry(m=>m.box(['#fff4d1',.84],0,0,0,dieEdge*2,dieEdge*2,dieEdge*2,.08));
    function side(id,t,s){
      const chosen=resolve(id,t,s)||id;
      return typeof chosen==='object'&&chosen.data?chosen:Sculpt3D.model(chosen,t,s);
    }
    function background(){
      const src=Studio.photo(decor.dataset.scene||'quiet');
      if(src===tableURL)return;
      tableURL=src;tableReady=false;
      if(!src)return;
      const image=new Image();
      image.onload=()=>{
        if(tableURL!==src||!device)return;
        try{device.upload(1,image);tableReady=true;}catch{tableReady=false;}
        schedule();
      };
      image.src=src;
    }
    function loadDeck(){
      const {g,flip,guide}=data;
      const theme=Livery.sets.find(t=>t.id===root.dataset.skin)||Livery.sets[0];
      const size=quality==='ultra'?2048:1024;
      const key=[theme.id,size,flip].join(':');
      if(key!==deckStamp){
        baseMesh=plinth(theme);
        base=deckTexture(theme,size,flip);paint=sheet(size);deckStamp=key;
      }
      device.upload(0,annotated(paint,base,squares,g,flip,guide,focused),true);
      const dieId=Livery.die(),value=face(g),mode=Game.mode(g);
      const stamp=[dieId,value,mode].join(':');
      if(stamp!==dieStamp){
        device.upload(2,dieTexture(dieId,value,mode));dieStamp=stamp;
      }
      background();
    }
    function refresh(){
      if(root.dataset.camera!=='arena'){if(ready)pause();return;}
      if(!ready){
        ready=true;
        try{
          if(!device)device=gpu(canvas);
        }catch(e){fallback(e);return;}
        window3d.hidden=false;root.dataset.arena='on';pose=home();
        window3d.classList.add('arenaWelcome');
        timer=setTimeout(()=>window3d.classList.remove('arenaWelcome'),4100);
      }
      try{
        const prev=data;data=state();
        const {g,flip,rolling,duration}=data;
        quality=root.dataset.quality||'high';
        squares=[];
        for(const square of board.querySelectorAll('[data-cell]'))squares[Number(square.dataset.cell)]=square;
        loadDeck();
        const latest=g.steps.at(-1),now=performance.now();
        const move=latest?.castle?.king!=null?{...latest,to:latest.castle.king}:latest;
        if(prev?.flip!==flip){movement=null;pose.x=pose.y=0;}
        else if(prev&&prev.g.b!==g.b){
          if(move&&prev.g.b[move.from]&&g.b[move.to]&&motion()){
            movement={move,start:now,ms:move.hit?.t==='k'?690:move.castle?360:move.man.t==='n'?315:255};
          }else if(!move||prev.g.ply!==g.ply||prev.g.steps.length!==g.steps.length)movement=null;
        }
        if(rolling&&!prev?.rolling&&motion())toss={start:now,ms:duration||580,...push};
        if(!rolling)toss=null;
        if(rolling||face(g)!==null){push=null;aim=null;}
        const heading=Number(root.dataset.turnAngle||0)*rad;
        data.pieces=[];
        for(let i=0;i<64;i++){
          const man=g.b[i];if(!man)continue;
          const {s,t}=man,id=root.dataset[s?'black':'white'];
          const mesh=side(id,t,s),[x,z]=xy(flip?63-i:i);
          const selected=get(i)?.classList.contains('selected');
          const rot=rotation(heading+(s?-1:1)*(t==='n'?.26:.17));
          data.pieces.push({...object(0,mesh,x,selected?.091:0,z,rot),cell:i,lit:selected});
        }
        if(movement?.move.hit){
          const {t,s}=movement.move.hit;
          movement.ghost=side(root.dataset[s?'black':'white'],t,s);
        }
        dirty=true;schedule();
      }catch(e){fallback(e);}
    }
    function flying(now){
      if(aim)return aim;
      const dock=idle();
      if(!toss)return dock;
      const t=clamp((now-toss.start)/toss.ms,0,1);
      if(t>=1){toss=null;return dock;}
      const {startPose=dock,force=.55,dx=1,dz=-.4}=toss;
      const jump=Math.sin(t*pi),velocity=1-(1-t)**1.5;
      const turns=2+Math.floor(force*3);
      // A curved throw crosses the near rim above the men and settles on the felt.
      const x=dock.x+(startPose.x-dock.x)*(1-t)+(2.41+dx*1.35)*jump;
      const z=dock.z+(startPose.z-dock.z)*(1-t)-(2.49-dz*1.13)*jump;
      const lift=jump**.52*(2.08+force*.84)+Math.abs(Math.sin(t*pi*3))*.22;
      const y=dock.y+lift+(startPose.y-dock.y)*(1-t);
      return {x,y,z,rot:rotation(.17+2*pi*turns*velocity,2*pi*(turns-1)*velocity,pi*.7*jump)};
    }
    function arrange(now){
      scene=[object(2,deck),object(1,baseMesh)];
      if(!movement)scene.push(...data.pieces);
      else{
        const {start,ms,move,ghost}=movement;
        const t=clamp((now-start)/ms,0,1),k=t*t*(3-2*t);
        for(const obj of data.pieces){
          const part=obj.cell===move.to?move:obj.cell===move.castle?.to?move.castle:null;
          if(!part){scene.push(obj);continue;}
          const [a,b]=xy(data.flip?63-part.from:part.from);
          const y=(move.man.t==='n'?.81:move.castle?.43:.19)*Math.sin(t*pi);
          if(part===move&&ghost&&t<.84){
            const r=clamp((t-.47)/.37,0,1);
            scene.push(object(0,ghost,obj.x,r*.36,obj.z,rotation(r*2),1-r));
          }
          scene.push({...obj,x:a+(obj.x-a)*k,y,z:b+(obj.z-b)*k});
        }
        if(t===1)movement=null;
      }
      const d=flying(now);
      scene.push(object(3,bone,d.x,d.y,d.z,d.rot));
    }
    function draw(now){
      waiting=0;
      if(!ready)return;
      try{
        const css=canvas.getBoundingClientRect().width;
        if(!css)return;
        const fast=quick||!!movement||!!toss||!!aim;
        const limit=quality==='eco'?800:quality==='ultra'?2048:1400;
        const density=(window.devicePixelRatio||1)*(quality==='ultra'?1.5:quality==='high'?1.22:1);
        const size=Math.max(2,Math.round(Math.min(limit,css*density)));
        if(size!==canvas.width||canvas.height!==size){canvas.width=canvas.height=size;}
        camera=projection(pose);
        const dynamic=!!(movement||toss||aim);
        for(const node of window3d.querySelectorAll('.arenaContact'))position(node);
        arrange(now);
        const at=hover>=0&&hover<64?xy(data.flip?63-hover:hover):[99,99];
        device.render(scene,camera,quality,fast,dirty||dynamic,tableReady,at);
        dirty=false;
        if(movement||toss||dynamic&&!aim)schedule();
      }catch(e){fallback(e);}
    }
    function tip(){
      window3d.classList.remove('arenaWelcome');
      window3d.classList.toggle('arenaDragged',!!pointers.size);
    }
    function navigate(){
      quick=true;clearTimeout(settle);
      settle=setTimeout(()=>{quick=false;schedule();},140);
      pose.x=clamp(pose.x,-.94,.94);pose.y=clamp(pose.y,-.92,.92);
      pose.elevation=clamp(pose.elevation,19*rad,82*rad);
      pose.yaw%=pi*2;near.disabled=pose.zoom>=2.3;far.disabled=pose.zoom<=.68;
      hover=-1;tip();schedule();
    }
    function zoom(factor,u=.5,v=.5){
      const old=pose.zoom;
      pose.zoom=clamp(old*factor,.68,2.3);
      const k=1-pose.zoom/old;
      pose.x+=(u*2-1-pose.x)*k;pose.y+=(1-v*2-pose.y)*k;
      navigate();
    }
    const reset=()=>{pose=home();navigate();};
    window3d.querySelector('.arenaHome').onclick=reset;
    near.onclick=()=>zoom(1.18);far.onclick=()=>zoom(1/1.18);
    function point(e){
      const r=canvas.getBoundingClientRect();
      return {u:(e.clientX-r.left)/r.width,v:(e.clientY-r.top)/r.height};
    }
    const pick=(p,exact=true)=>hitTest(camera,scene,data.flip,p.u,p.v,exact);
    let span=0,center=null;
    function pinch(){
      const [a,b]=pointers.values();
      const width=Math.hypot(a.u-b.u,a.v-b.v),u=(a.u+b.u)/2,v=(a.v+b.v)/2;
      if(center&&span>.01){
        pose.x+=2*(u-center.u);pose.y-=2*(v-center.v);zoom(width/span,u,v);
      }
      center={u,v};span=width;
    }
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onwheel=e=>{
      if(!ready)return;
      e.preventDefault();const p=point(e);
      zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?18:1),-180,180)*.00165),p.u,p.v);
    };
    canvas.onpointerdown=e=>{
      if(!ready||!data||pointers.size>=2)return;
      canvas.setPointerCapture(e.pointerId);
      const p=point(e),cell=pick(p);
      const pan=e.button!==0||e.shiftKey;
      pointers.set(e.pointerId,{...p,cell,pan,start:p,last:e.timeStamp,moved:pan,
        throwing:!pan&&cell===64&&!die.disabled&&face(data.g)===null&&!data.rolling});
      if(pointers.size===2){
        for(const entry of pointers.values()){entry.moved=true;entry.throwing=false;}
        if(aim){aim=null;dirty=true;schedule();}
        pinch();
      }
      tip();
    };
    canvas.onpointermove=e=>{
      if(!ready||!data)return;
      const p=point(e),entry=pointers.get(e.pointerId);
      if(!entry){
        if(pointers.size||e.pointerType!=='mouse')return;
        const cell=pick(p,false);
        if(hover!==cell){
          hover=cell;
          canvas.title=cell===64?die.title:get(cell)?.title||'';
          canvas.style.cursor=cell===64||cell>=0?'pointer':'grab';
          schedule();
        }
        return;
      }
      if(!entry.moved&&Math.hypot(entry.start.u-p.u,entry.start.v-p.v)*canvas.clientWidth<5)return;
      const dx=p.u-entry.u,dy=p.v-entry.v;
      entry.moved=true;entry.u=p.u;entry.v=p.v;
      if(pointers.size===2){pinch();return;}
      if(entry.throwing){
        const [x,z]=camera.intersect(p.u,p.v,1.56);
        const dt=Math.max(8,e.timeStamp-entry.last);
        entry.vx=(entry.vx||0)*.35+dx/dt*.65;entry.vz=(entry.vz||0)*.35+dy/dt*.65;
        entry.last=e.timeStamp;
        aim={x:clamp(x,-4,4),y:1.56,z:clamp(z,-4,5.5),rot:rotation(x*.5,z*.6)};
        dirty=true;schedule();return;
      }
      if(entry.pan){pose.x+=2*dx;pose.y-=2*dy;}
      else{pose.yaw+=dx*4.4;pose.elevation+=dy*1.92;}
      navigate();
    };
    canvas.onpointerleave=()=>{if(hover!==-1){hover=-1;schedule();}};
    function release(e){
      const entry=pointers.get(e.pointerId);
      if(!entry)return;
      pointers.delete(e.pointerId);span=0;center=null;tip();
      const allowed=e.type==='pointerup'&&ready&&!document.getElementById('modal')?.open;
      if(entry.throwing&&aim){
        const startPose=aim;aim=null;dirty=true;schedule();
        if(allowed&&!die.disabled&&face(data.g)===null){
          const speed=Math.hypot(entry.vx||0,entry.vz||0);
          const force=clamp(speed*canvas.clientWidth/2.1,0,1);
          const angle=Math.atan2(entry.vz||0,entry.vx||0);
          push={startPose,dx:Math.cos(angle),dz:Math.sin(angle),force};
          if(roll)roll(Math.round(770+500*force));else die.click();
        }
        return;
      }
      if(!allowed||entry.moved)return;
      if(entry.cell===64){if(!die.disabled)die.click();}
      else if(entry.cell>=0)get(entry.cell)?.click();
    }
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
    canvas.onkeydown=e=>{
      const key=e.key;
      if(key==='Home')reset();
      else if(key==='+'||key==='=')zoom(1.15);
      else if(key==='-')zoom(1/1.15);
      else if(key==='Enter'||key===' '){if(!die.disabled)die.click();}
      else if(key==='ArrowLeft'||key==='ArrowRight'){pose.yaw+=(key==='ArrowLeft'?-1:1)*.18;navigate();}
      else if(key==='ArrowUp'||key==='ArrowDown'){pose.elevation+=(key==='ArrowUp'?1:-1)*.12;navigate();}
      else return;
      e.preventDefault();
    };
    board.addEventListener('focusin',e=>{
      focused=e.target.dataset.cell===undefined?null:Number(e.target.dataset.cell);
      if(ready)refresh();
    });
    board.addEventListener('focusout',()=>{focused=null;if(ready)refresh();});
    const observer=new MutationObserver(records=>{
      if(records.some(r=>r.type==='childList'||r.target.getAttribute(r.attributeName)!==r.oldValue))refresh();
    });
    observer.observe(root,{attributes:true,attributeOldValue:true,attributeFilter:[
      'data-camera','data-white','data-black','data-models','data-turn-angle','data-quality','data-skin']});
    observer.observe(board,{childList:true});
    observer.observe(decor,{attributes:true,attributeOldValue:true,attributeFilter:['data-scene']});
    if(typeof ResizeObserver==='function')new ResizeObserver(schedule).observe(frame);
    window.addEventListener('resize',schedule);
    document.getElementById('modal').addEventListener('close',()=>{if(ready)refresh();});
    // A projected anchor follows the target square even while the player orbits.
    function position(node){
      const index=Number(node.dataset.at);
      const [x,z]=index===64?[-2.89,5.49]:xy(data.flip?63-index:index);
      const [u,v]=camera.project(x,index===64?.33:.24,z);
      node.style.left=u*100+'%';node.style.top=v*100+'%';
      node.style.width=camera.scale*(index===64?40:48)+'%';
    }
    function anchor(at){
      if(!ready||!data)return;
      const node=document.createElement('span');
      node.className='arenaContact';node.dataset.at=at;
      node.style.cssText='position:absolute;pointer-events:none;aspect-ratio:1;transform:translate(-50%,-50%)';
      window3d.appendChild(node);position(node);
      setTimeout(()=>node.remove(),1700);
      return node;
    }
    api={reset,refresh,anchor,active:()=>ready};
    refresh();return api;
  }
  return {mount,anchor:i=>api?.anchor(i),reset:()=>api?.reset(),active:()=>api?.active()||false,refresh:()=>api?.refresh()};
})();
