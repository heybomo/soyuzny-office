// The same indexed triangles are drawn in WebGL or in a software z-buffer.
window.GallopStudio=(()=>{
  'use strict';
  function renderer(canvas,images){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl)return null;
    const program=gl.createProgram();
    function shader(type,src){
      const s=gl.createShader(type);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 position, surface, tint;
      uniform vec2 extent;
      varying vec3 uv, rgb;
      void main(){
        gl_Position=vec4((position.xy/extent*2.-1.)*vec2(1.,-1.),-position.z/700.,1.);
        uv=surface;rgb=tint;
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec3 uv, rgb;
      uniform sampler2D coat, velvet, portraits, hosts;
      void main(){
        vec3 tex=uv.z<-.5?vec3(1.):(uv.z<.5?texture2D(coat,uv.xy).rgb:uv.z<1.5?texture2D(velvet,uv.xy).rgb:uv.z<2.5?texture2D(portraits,uv.xy).rgb:texture2D(hosts,uv.xy).rgb);
        gl_FragColor=vec4(rgb*tex,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const extent=gl.getUniformLocation(program,'extent');
    images.forEach((img,i)=>{
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,field,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.uniform1i(gl.getUniformLocation(program,['coat','velvet','portraits','hosts'][i]),i);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    ['position','surface','tint'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);
    });
    let last;
    return (vertices,indices)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(extent,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
      if(indices!==last)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      last=indices;
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }
  function shadow(canvas,model,{size,ground,cy,sy,pitch,cx,rider}){
    const g=canvas.getContext('2d');
    g.clearRect(0,0,canvas.width,canvas.height);
    g.save();g.translate(canvas.width/2,ground);g.scale(size,size);
    function pool(x,z,r,d,alpha){
      g.save();g.translate((x-cx)*cy-z*sy,pitch*((x-cx)*sy+z*cy));g.scale(1,rider?.17:pitch);
      g.rotate(Math.atan2(sy,cy));g.scale(r,d);
      const shade=g.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'rgba(22,10,7,'+alpha+')');shade.addColorStop(1,'rgba(22,10,7,0)');
      g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
    }
    if(rider){
      pool(0,0,201,146,.92);
      for(const [x,z] of model.feet){pool(x,z,54,76,.94);pool(x,z,32,55,.98);}
      g.restore();return;
    }
    pool(477,0,490,300,.89);pool(460,0,372,205,.59);
    for(const [x,z] of model.feet){pool(x,z,126,106,.84);pool(x,z,68,74,.98);}
    g.restore();
  }
  // Keep a single canvas across repeated trips to the wardrobe. A model rebuild
  // does not reset the player's chosen camera angle or the breathing phase.
  const images=['fur','brocade','faces','hosts'].map(name=>{
    const img=new Image();img.src='gallop-'+name+'.webp?v=30';return img;
  });
  const canvas=document.createElement('canvas'),floor=document.createElement('canvas');
  canvas.id='preview';floor.id='ground';
  let draw,scene,model,gesture,signature='',still,software=false;
  let time=0,yaw=.59,goal=yaw,last=0,frame=0,dirty=true,zoom=1,closeup=false,cheer=0;
  const portraitZoom=3.42;
  const portraitFocus=()=>role==='knight'?201:188;
  let role='mount',slot=-1,focus=0,pan=0;
  let width=0,height=0,serial=0;
  const request=()=>{dirty=true;if(scene&&!frame)frame=requestAnimationFrame(loop);};
  function cpu(){
    software=true;
    const fallback=document.createElement('canvas');
    const render=window.GallopCPU(fallback,images);
    canvas.hidden=true;fallback.className='soft';
    // The fallback replaces the visible surface when WebGL is unavailable.
    draw=(v,i)=>{
      if(fallback.parentElement!==scene)scene.insertBefore(fallback,canvas);
      if(fallback.width!==width||fallback.height!==height){
        fallback.width=width;fallback.height=height;
      }
      render(v,i);
    };
    request();
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    if(!software)cpu();
  });
  function loop(now){
    frame=0;
    if(!scene?.isConnected||!scene.closest('dialog[open]'))return;
    if(!model||!draw||document.hidden)return;
    const quiet=still(),dt=Math.max(0,Math.min(.075,(now-last)/1000));
    if(!dirty&&now-last<(gesture?12:software?46:32)){frame=requestAnimationFrame(loop);return;}
    const size={width:scene.clientWidth,height:scene.clientHeight};
    const d=Math.min(devicePixelRatio||1,software?1.35:2,(software?740:1310)/Math.max(size.width,1));
    const w=Math.round(size.width*d),h=Math.round(size.height*d);
    if(w<2||h<2)return;
    const change=width!==w||height!==h;
    if(change){
      width=canvas.width=floor.width=w;height=canvas.height=floor.height=h;
    }
    if(!quiet)time+=dt;
    const k=quiet||gesture?1:1-Math.exp(-dt*13);
    // Keep the selected garment in frame while orbiting the animal.
    const mount=role==='mount';
    const portrait=slot===-4;
    const target=closeup?(portrait?portraitZoom:mount?1.52:1.75):1;
    const targetFocus=!closeup?0:portrait?portraitFocus():mount?[53,65,84,38][slot+1]:[102,102,72,14,-113][slot+1];
    const targetPan=mount&&closeup?[36,-112,211,65][slot+1]:0;
    pan+=(targetPan-pan)*k;
    // Interpolate the projected offset to keep the face visible while zooming.
    const offset=focus*zoom;
    zoom+=(target-zoom)*k;
    focus=(offset+(targetFocus*target-offset)*k)/zoom;
    const prev=yaw;
    yaw+=(goal-yaw)*k;
    if(Math.abs(yaw-goal)<.0008)yaw=goal;
    const pulse=quiet?0:Math.max(0,cheer-now)/600;
    const pos=model.pose(yaw,quiet?0:time,w,h,zoom,pulse,focus,pan);
    if(dirty||change||prev!==yaw||Math.abs(zoom-target)>.0001||Math.abs(focus-targetFocus)>.001||Math.abs(pan-targetPan)>.001)shadow(floor,model,pos);
    draw(model.vertices,model.indices);
    dirty=false;last=now;
    if(!quiet)frame=requestAnimationFrame(loop);
  }
  const resize=new ResizeObserver(request);
  function close(){
    if(!scene)return;
    serial++;resize.disconnect();cancelAnimationFrame(frame);frame=0;
    gesture=null;scene=null;model=null;signature='';
  }
  function turn(by){
    goal+=by;request();
  }
  function magnify(){
    closeup=!closeup;request();return closeup;
  }
  function wear(p,feed,next=role,part=slot){
    if(role!==next||slot!==part){
      if(part===-4||slot===-4)closeup=part===-4;
      role=next;slot=part;
      const view=slot===-4?.325:role==='mount'?[.59,.16,1.1,.37][slot+1]:[.59,.36,.61,Math.PI+.48,.87][slot+1];
      turn(Math.atan2(Math.sin(view-goal),Math.cos(view-goal)));
    }
    const key=[p.kind,role,p[role+'Face'],p.breed,p.xp,...window.Gallop.outfit(p,role),...p.gear].join('-');
    if(signature!==key){model=window.GallopModel(p,role);signature=key;}
    if(feed)cheer=performance.now()+600;
    request();return closeup;
  }
  async function open(el,p,reduced,initial='mount',part=-1){
    close();scene=el;still=reduced;last=performance.now();goal=yaw=.59;closeup=false;zoom=1;role=initial;slot=-1;focus=pan=0;
    const id=++serial;
    el.append(floor,canvas);resize.observe(el);
    el.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      el.setPointerCapture(e.pointerId);
      gesture={id:e.pointerId,x:e.clientX,from:yaw};
      goal=yaw;
    };
    el.onpointermove=e=>{
      if(gesture?.id!==e.pointerId)return;
      goal=gesture.from-(e.clientX-gesture.x)*Math.PI*2/el.clientWidth;
      request();
    };
    el.onlostpointercapture=()=>{gesture=null;};
    el.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();turn((e.key==='ArrowLeft'?1:-1)*Math.PI/6);
      }
    };
    try{
      wear(p,false,initial,part);
      if(part===-4){zoom=portraitZoom;focus=portraitFocus();yaw=goal;}
      if(!draw){
        await Promise.all(images.map(img=>img.decode()));
        if(serial!==id)return;
        try{draw=renderer(canvas,images);}catch{draw=null;}
        if(!draw)cpu();
      }
      el.querySelector('span').hidden=true;
      request();
    }catch{
      if(id===serial)el.querySelector('span').textContent='Не удалось загрузить модель. Откройте гардероб ещё раз.';
    }
  }
  document.addEventListener('visibilitychange',request);
  return {open,close,wear,turn,magnify,renderer,images};
})();
