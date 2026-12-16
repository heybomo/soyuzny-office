// null means the die is waiting for a roll. Zero is a real, blank result.
const Die=(()=>{
  'use strict';
  let skin='ivory',redraw=()=>{};
  function equip(id){skin=id;redraw();}
  const active=()=>document.documentElement.dataset.effects!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cadence=()=>({eco:82,high:41,ultra:30})[document.documentElement.dataset.quality]||41;
  const vertex=`
    attribute vec3 point;
    uniform vec3 angle;
    uniform mediump float legend;
    varying vec3 normal,local;
    mat3 turn(vec3 a) {
      vec3 c=cos(a), s=sin(a);
      return mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.)
           * mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x)
           * mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y);
    }
    void main() {
      mat3 rot=turn(angle);
      vec3 center=clamp(point,-.738,.738);
      vec3 n=normalize(point-center);
      local=center+.262*n;
      normal=rot*n;
      vec3 shape=local;
      if(legend>5.5){
        // The flats stay level for the pips, but the peel is thicker and
        // irregular at the bevels, including its rotating silhouette.
        float peel=smoothstep(.72,1.,min(length(local.xz),length(local.yz)));
        float hand=.035*sin(6.*local.x+3.*local.z)*cos(5.*local.y);
        shape*=1.+peel*(hand-.12*smoothstep(1.16,1.58,length(local)));
        shape.x*=1.025;
        normal=rot*normalize(n+peel*hand*vec3(2.,-3.,1.));
      }
      vec3 view=rot*shape;
      gl_Position=vec4(view.xy/1.61,-view.z*.35,1.-view.z*.041);
    }`;
  const fragment=`
    precision mediump float;
    varying vec3 normal,local;
    uniform float dots,legend,phase;
    uniform sampler2D motif,finish;
    uniform vec3 inkColor,glint;
    // Face-local coordinates keep the radial cut pointing right on every side.
    vec2 faceUV(vec3 p){
      if(abs(p.z)>=max(abs(p.x),abs(p.y)))return vec2(p.x*sign(p.z),p.y);
      if(abs(p.x)>=abs(p.y))return vec2(-p.z*sign(p.x),p.y);
      return vec2(p.x,-p.z*sign(p.y));
    }
    // Sample the material under the enamel, in the coordinates of each
    // physical face. The normal supplies a view-dependent refraction offset.
    vec3 inlay(vec3 c,vec2 tex,vec3 n){
      vec2 p=tex*2.-1.;
      float r=length(p);
      if(legend<1.5){
        float f=sin(p.x*5.+sin(3.*p.y+phase*2.)*1.6+phase*2.);
        float g=sin(p.y*6.-phase*3.+f*1.7);
        float lava=smoothstep(.22,1.85,f+g);
        vec3 rock=texture2D(finish,tex+.035*vec2(g,f)).rgb;
        c=mix(rock*.78,vec3(1.,.29+.57*lava,.085),lava);
        c+=vec3(.25,.03,0.)*(.45+.45*sin(4.*phase+r*5.));
      }else if(legend<2.5){
        c=mix(c,texture2D(finish,tex+n.xy*.048).rgb,.6);
        for(int i=0;i<10;i++){
          float j=float(i);
          vec2 b=vec2(fract(.178+j*.614)+.035*sin(3.*phase+j),fract(j*.39-phase*.159155*(1.+mod(j,2.))));
          vec2 d=(tex-b+n.xy*.025)/(.016+.007*mod(j,4.));
          c+=vec3(.47,.59,.65)*(1.-smoothstep(.085,.29,abs(length(d)-.86)));
          c+=vec3(.72)*(1.-smoothstep(.13,.41,length(d+vec2(.34))));
        }
      }else if(legend<3.5){
        vec2 shift=.044*n.xy+.008*vec2(sin(phase),cos(phase));
        c=texture2D(finish,tex+shift).rgb;
        float resin=sin(7.*p.x+phase*2.+3.*sin(4.*p.y-phase));
        c+=vec3(.22,.15,.067)*smoothstep(.51,1.,resin)*c.r;
      }else if(legend<4.5){
        float a=phase+.35*sin(phase*2.+r*3.);
        vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
        c=texture2D(finish,.5+.483*u).rgb;
        c+=vec3(.1,.12,.34)*pow(max(0.,1.-r),2.);
      }else if(legend<5.5){
        float a=3.*phase+4.*p.x+2.5*p.y;
        vec2 u=tex+vec2(.08*sin(a),.12*sin(a+1.6)+.047*cos(10.*p.y-2.*phase))+.18*n.xy;
        c=texture2D(finish,u).rgb;
        c+=vec3(.28,.29,.34)*pow(max(0.,sin(12.*u.x+9.*u.y)),8.);
      }else{
        c*=.98+.07*sin(p.x*8.+phase+p.y*5.);
      }
      return c;
    }
    vec3 emblem(vec3 porcelain,vec2 uv,float light){
      float radius=length(uv);
      float edge=max(radius-.54,.12-radius);
      if(uv.x>0.)edge=max(edge,.017-abs(uv.y));
      float mask=1.-smoothstep(-.012,.012,edge);
      vec3 ink=inkColor*(.95+.1*light);
      return mix(porcelain,ink,mask);
    }
    // Material face, bevel highlights and recessed enamel.
    void main() {
      vec3 n=normalize(normal);
      float light=dot(n,normalize(vec3(-.48,.81,.56)));
      float gleam=dot(n,normalize(vec3(-.25,.68,1.)));
      float rim=pow(1.-clamp(n.z,0.,1.),2.);
      vec2 tex=faceUV(local)*vec2(.5,-.5)+vec2(.5);
      vec3 c=texture2D(finish,tex).rgb;
      if(legend>.5)c=inlay(c,tex,n);
      c*=.69+.38*smoothstep(-.66,.58,light);
      float planarity=max(max(abs(local.x),abs(local.y)),abs(local.z));
      vec3 bevel=mix(glint*.33,glint,.5+.48*light);
      if(legend>5.5)bevel=mix(vec3(.44,.195,.055),vec3(.85,.55,.21),.45+.23*sin(local.x*31.+local.y*39.)+.28*light);
      c=mix(bevel,c,smoothstep(.958,.998,planarity));
      c+=vec3(.39,.38,.35)*pow(max(0.,gleam),32.)+rim*glint*.34;
      if(dots<0.){
        if(max(max(abs(local.x),abs(local.y)),abs(local.z))>.995)
          c=emblem(c,faceUV(local),light);
      }else if(local.z>.995||local.x<-.995||local.y<-.995||(legend>.5&&local.y>.995)){
        float count=local.z>.995?dots:(local.x<-.995?(dots==1.?3.:1.):(dots==2.?3.:2.));
        vec2 uv=local.z>.995?local.xy:(local.x<-.995?local.zy:local.xz);
        vec2 p=uv;
        if(count>1.){
          vec2 offset=vec2(uv.x+uv.y>0.?.467:-.467);
          if(count<3.||length(p-offset)<length(p)) p-=offset;
        }
        float d=length(p);
        if(local.z>.995&&dots>3.){
          vec4 paint=texture2D(motif,vec2(.5+uv.x*.67,.5-uv.y*.67));
          c=mix(c,vec3(1.,.98,.89),1.-smoothstep(.65,.69,length(uv)));
          c=mix(c,paint.rgb*(1.-uv.y*.18+light*.12),paint.a);
        }else if(count>0.){
          vec3 enamel=inkColor*(.82+.2*smoothstep(-.2,.14,p.y));
          enamel+=vec3(.52,.38,.25)*(1.-smoothstep(.015,.09,length(p-vec2(-.054,.041))));
          vec3 lip=p.y<0.?glint:vec3(.17,.09,.08);
          if(legend>.5)lip=inkColor.r>.9?vec3(.13,.03,.072):vec3(1.,.96,.79);
          c=mix(c,lip,1.-smoothstep(.167,legend>.5?.207:.185,d));
          c=mix(c,enamel,1.-smoothstep(.146,.166,d));
        }
      }
      if(dots>=0.&&local.x>.995)c=emblem(c,faceUV(local),light);
      gl_FragColor=vec4(c,1.);
    }`;
  function renderer(canvas){
    const gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true,alpha:true});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,code){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    // Concentrate the subdivisions around the bevels, not the flat faces.
    const edge=[.738,.781,.825,.869,.912,.956,1];
    const ticks=edge.map(n=>-n).reverse().concat([-.48,-.24,0,.24,.48],edge);
    const points=[];
    for(const axis of [0,1,2])for(const side of [-1,1]){
      const push=(i,j)=>{
        const p=[0,0,0];
        p[axis]=side;p[(axis+1)%3]=ticks[i];p[(axis+2)%3]=ticks[j];
        points.push(...p);
      };
      for(let i=1;i<ticks.length;i++)for(let j=1;j<ticks.length;j++){
        push(i-1,j-1);push(i,j-1);push(i,j);push(i-1,j-1);push(i,j);push(i-1,j);
      }
    }
    const point=gl.getAttribLocation(program,'point');
    const angle=gl.getUniformLocation(program,'angle'),dots=gl.getUniformLocation(program,'dots');
    const phase=gl.getUniformLocation(program,'phase'),legend=gl.getUniformLocation(program,'legend');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point,3,gl.FLOAT,false,0,0);
    gl.enable(gl.DEPTH_TEST);
    const tile=document.createElement('canvas');
    tile.width=tile.height=256;
    const ctx=tile.getContext('2d');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    const upload=()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
    upload();
    ctx.scale(256/24,256/24);
    const coat=gl.createTexture();
    const inkLoc=gl.getUniformLocation(program,'inkColor'),rimLoc=gl.getUniformLocation(program,'glint');
    gl.uniform1i(gl.getUniformLocation(program,'finish'),1);
    const rgb=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
    let printed,painted;
    return (n,x,y,z,id=skin)=>{
      if(id!==painted){
        const t=Studio.material(id);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,coat);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,Studio.surface(id));
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform3fv(inkLoc,rgb(t.ink));gl.uniform3fv(rimLoc,rgb(t.spark));
        gl.uniform1f(legend,t.legend);
        painted=id;
      }
      if(Art.marks[n]&&printed!==n){
        const {ink,path}=Art.marks[n];
        ctx.clearRect(0,0,24,24);
        ctx.fillStyle=ink;
        ctx.fill(new Path2D(path),'evenodd');
        upload();printed=n;
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angle,x,y,z);
      gl.uniform1f(phase,active()?performance.now()*.00054%tau:0);
      gl.uniform1f(dots,n===null?-1:Art.marks[n]?4:n);
      gl.drawArrays(gl.TRIANGLES,0,points.length/3);
    };
  }
  // Use the same pose and six faces when WebGL is unavailable.
  function cssRenderer(el){
    el.innerHTML='<span class="poly">'+'<i></i>'.repeat(6)+'</span>';
    el.hidden=false;
    const model=el.firstElementChild;
    let previous;
    return (n,x,y,z)=>{
      if(n!==previous){
        previous=n;
        model.classList.toggle('branded',n===null);
        model.firstElementChild.innerHTML=n===null?'':Art.cube(n);
      }
      model.style.transform='rotateZ('+(-z)+'rad) rotateX('+(-x)+'rad) rotateY('+y+'rad)';
    };
  }
  const tau=Math.PI*2;
  // A single, reusable preview context. The gallery never changes the
  // equipped material or borrows the canvas belonging to the live game.
  let sample,paintSample,previewFrame;
  function preview(stage,id){
    cancelAnimationFrame(previewFrame);
    const dialog=stage.closest('dialog'),button=stage.querySelector('.showDie');
    if(button?.relicSpin)button.removeEventListener('click',button.relicSpin);
    const host=button?.querySelector('.relic');
    if(!host||dialog?.dataset.tab!=='die'||!Studio.material(id).legend){
      sample?.remove();
      return;
    }
    if(!sample){
      sample=document.createElement('canvas');
      sample.width=sample.height=460;sample.className='legendPreview';
      try{paintSample=renderer(sample);}catch{paintSample=null;}
      sample.addEventListener('webglcontextlost',()=>{
        sample.remove();cancelAnimationFrame(previewFrame);paintSample=null;
      });
    }
    if(!paintSample)return;
    host.append(sample);
    let start=-Infinity,last=0;
    const loop=now=>{
      if(!dialog.open||!host.isConnected||sample.parentElement!==host)return;
      const live=active(),t=Math.min(1,(now-start)/770),turn=live?tau*(1-(1-t)**3):0;
      if(!last||t<1||now-last>=cadence()){
        last=now;
        paintSample(3,.39+turn,.53-turn+(live?Math.sin(now*.001)*.18:0),-.08,id);
      }
      if(live)previewFrame=requestAnimationFrame(loop);
    };
    button.relicSpin=()=>{
      if(!active()||sample.parentElement!==host||stage.dataset.dieArt!==id)return;
      start=performance.now();
      cancelAnimationFrame(previewFrame);loop(start);
      if(typeof Spectacle!=='undefined')Spectacle.land(button,id,490);
    };
    button.addEventListener('click',button.relicSpin);
    loop(performance.now());
  }
  const landed={x:0,y:0,z:0,lift:0,scale:1};
  // Velocities in CSS px/s. Substeps keep a fast flick inside the viewport
  // even when a mobile browser drops animation frames.
  function advance(p,dt,width,height,hit){
    const r=p.size*.41;
    for(let left=dt;left>0;left-=1/120){
      const step=Math.min(left,1/120),decay=Math.exp(-.86*step);
      p.x+=p.vx*step;p.y+=p.vy*step;
      p.ax+=p.vy*step/r;p.ay+=p.vx*step/r;p.az+=p.spin*step;
      p.vx*=decay;p.vy*=decay;p.spin*=decay;
      for(const [key,v,max] of [['x','vx',width-r],['y','vy',height-r]]){
        if(p[key]<r||p[key]>max){
          const sign=p[key]<r?1:-1;
          p[key]=sign>0?r:max;
          if(sign*p[v]<0){
            hit(Math.abs(p[v]),p.x,p.y);
            p[v]*=-.81;p.spin=-.69*p.spin+sign*2;
          }
        }
      }
    }
    return p;
  }
  function hover(ms){
    const phase=tau*ms/3400;
    return {
      x:.42+.068*Math.sin(phase+.44),
      y:-.56-tau*(ms%25400)/25400,
      z:.125+.085*Math.cos(phase*.5),
      lift:5.7+4.4*Math.sin(phase),scale:.91
    };
  }
  function create(button,release,hit){
    const canvas=button.querySelector('canvas'),fallback=button.querySelector('.flatDie');
    const orbit=button.querySelector('.orbit'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const dialog=document.getElementById('modal');
    let draw,frame,face,moving=false,pose=landed,visible=true,startIdle=0;
    let surface=canvas,drag=null,flight=null;
    const felt=button.closest('#felt');
    try{draw=renderer(canvas);}catch{draw=null;}
    function useCSS(){
      canvas.hidden=true;surface=fallback;draw=cssRenderer(fallback);
    }
    if(!draw)useCSS();
    function show(n,next){
      pose=next;
      draw(n,next.x,next.y,next.z);
      surface.style.transform=next===landed?'':'translateY(-'+next.lift+'%) scale('+next.scale+')';
      orbit.style.transform=next.lift?'scale('+(1.04-next.lift*.016)+')':'';
      orbit.style.opacity=next.lift?String(1-next.lift*.025):'';
    }
    let lastRedraw=0;
    function float(now){
      if(moving||drag||flight||!active()||document.hidden||!visible||dialog?.open)return;
      if(face!==null&&(surface!==canvas||!Studio.material(skin).legend))return;
      if(now-lastRedraw>=(face===null?cadence()*.53:cadence())){
        if(face===null)show(null,hover(now-startIdle));
        else show(face,landed);
        lastRedraw=now;
      }
      frame=requestAnimationFrame(float);
    }
    function resumeHover(){
      if(face===undefined||moving||drag||flight)return;
      cancelAnimationFrame(frame);
      if(!active())show(face,face===null?hover(0):landed);
      else float(performance.now());
    }
    if(typeof MutationObserver!=='undefined')new MutationObserver(resumeHover)
      .observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-quality']});
    reduce.addEventListener?.('change',resumeHover);
    document.addEventListener('visibilitychange',resumeHover);
    dialog?.addEventListener('close',resumeHover);
    if(typeof IntersectionObserver!=='undefined'){
      const observer=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;resumeHover();
      });
      observer.observe(button);
    }
    function dock(){
      cancelAnimationFrame(frame);
      drag=flight=null;
      if(surface.parentElement!==button)button.append(surface);
      surface.classList.remove('freeDie');
      surface.style.removeProperty('width');surface.style.removeProperty('height');
      surface.style.removeProperty('left');surface.style.removeProperty('top');
      button.classList.remove('tossing');
      document.body.classList.remove('aiming');
      show(face,face===null?hover(0):landed);
      resumeHover();
    }
    let trailTime=0;
    function position(p){
      const now=performance.now();
      if(active()&&now-trailTime>Math.max(20,cadence()*.65)&&Element.prototype.animate){
        trailTime=now;
        if(typeof Spectacle!=='undefined'&&Studio.material(skin).legend){
          Spectacle.trail(p,skin);
        }else{
        const dust=document.createElement('span');
        dust.className='dieTrail '+skin;dust.style.left=p.x+'px';dust.style.top=p.y+'px';
        dust.style.background=Studio.material(skin).spark;
        document.body.append(dust);
        dust.animate([{transform:'scale(1) rotate(0deg)',opacity:.78},
          {transform:'translate(0,20px) rotate(99deg) scale(.08)',opacity:0}],{duration:270}).onfinish=()=>dust.remove();
        }
      }
      surface.style.left=p.x-p.size/2+'px';
      surface.style.top=p.y-p.size/2+'px';
      show(face,{x:p.ax,y:p.ay,z:p.az,scale:1,lift:0});
    }
    function fly(p,duration){
      const start=performance.now(),homeTime=duration-300;
      let prev=start,home;
      const short=a=>Math.atan2(Math.sin(a),Math.cos(a));
      function tick(now){
        if(!flight)return;
        const time=now-start;
        if(time>=duration||reduce.matches||document.hidden||dialog?.open){dock();return;}
        if(time<homeTime){
          advance(p,Math.min(.06,(now-prev)/1000),innerWidth,innerHeight,hit);
        }else{
          if(!home)home={...p,ax:short(p.ax),ay:short(p.ay),az:short(p.az)};
          const rect=button.getBoundingClientRect();
          const k=1-(time-homeTime)/300,t=k*k*(3-2*k);
          p.x=home.x*t+(rect.left+rect.width/2)*(1-t);
          p.y=home.y*t+(rect.top+rect.height*.45)*(1-t);
          p.ax=home.ax*t;p.ay=home.ay*t;p.az=home.az*t;
          p.size=home.size*t+rect.width*(1-t);
          surface.style.width=surface.style.height=p.size+'px';
        }
        prev=now;position(p);frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    felt.addEventListener('pointerdown',e=>{
      if(face!==null||button.disabled||drag||flight||moving||!e.isPrimary||e.button!==0||dialog?.open)return;
      const rect=button.getBoundingClientRect();
      const x=rect.left+rect.width/2,y=rect.top+rect.height*.45;
      drag={id:e.pointerId,x,y,ax:pose.x,ay:pose.y,az:pose.z,size:rect.width,
        startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,
        samples:[[e.timeStamp,e.clientX,e.clientY]],active:false};
      felt.setPointerCapture(e.pointerId);
      cancelAnimationFrame(frame);
    });
    function follow(e){
      const p=drag;
      if(!p||p.id!==e.pointerId)return;
      const {clientX:x,clientY:y,timeStamp:now}=e;
      p.samples.push([now,x,y]);
      while(p.samples.length>2&&p.samples[1][0]<now-95)p.samples.shift();
      if(!p.active){
        if(Math.hypot(x-p.startX,y-p.startY)<6)return;
        p.active=true;
        button.classList.add('tossing');
        document.body.classList.add('aiming');
        surface.classList.add('freeDie');
        surface.style.width=surface.style.height=p.size+'px';
        document.body.append(surface);
      }
      const r=p.size*.41;
      p.x=Math.max(r,Math.min(innerWidth-r,x));
      p.y=Math.max(r,Math.min(innerHeight-r,y));
      if(!reduce.matches){
        p.ax+=(y-p.lastY)/r;p.ay+=(x-p.lastX)/r;
      }
      p.lastX=x;p.lastY=y;position(p);
    }
    felt.addEventListener('pointermove',follow);
    felt.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      follow(e);
      const p=drag;drag=null;
      document.body.classList.remove('aiming');
      if(!p.active||reduce.matches||button.disabled){dock();if(!button.disabled)release(580);return;}
      const [at,x,y]=p.samples[0];
      const dx=e.clientX-x,dy=e.clientY-y,dist=Math.hypot(dx,dy);
      const power=Math.min(1,dist/Math.max(14,e.timeStamp-at)/2.3);
      const speed=(.24+2.6*power)*Math.hypot(innerWidth,innerHeight);
      const duration=Math.round(760+520*power);
      p.vx=dist?speed*dx/dist:0;p.vy=dist?speed*dy/dist:0;
      p.spin=(dx>=0?1:-1)*(2+power*9);
      flight=p;fly(p,duration);release(duration);
    });
    for(const type of ['pointercancel','lostpointercapture'])felt.addEventListener(type,e=>{
      if(drag?.id===e.pointerId)dock();
    });
    window.addEventListener('blur',()=>{if(drag||flight)dock();});
    window.addEventListener('resize',()=>{if(drag||flight)dock();});
    dialog?.addEventListener('beforetoggle',()=>{if(drag||flight)dock();});
    canvas.addEventListener('webglcontextlost',()=>{
      if(drag||flight)dock();
      useCSS();show(face,pose);
    });
    redraw=()=>{if(face!==undefined){show(face,pose);resumeHover();}};
    return function render(n,rolling,ms){
      if(drag&&(button.disabled||n!==null))dock();
      if(flight){
        face=n;moving=rolling;
        if(n===null&&button.disabled&&!rolling)return;
        if(rolling){button.classList.remove('floating');return;}
        dock();
      }
      if(n===face&&rolling===moving)return;
      cancelAnimationFrame(frame);
      const old=face,from=pose;face=n;moving=rolling;
      button.classList.toggle('floating',n===null);
      if(n===null){
        startIdle=performance.now();
        show(null,hover(0));
        if(!reduce.matches)frame=requestAnimationFrame(float);
        return;
      }
      if(!rolling||!ms||reduce.matches){show(n,landed);resumeHover();return;}
      // Start at the actual floating angle. Unwrap yaw to avoid extra turns.
      const dy=Math.atan2(Math.sin(from.y-landed.y),Math.cos(from.y-landed.y));
      const start=performance.now();
      function tick(now){
        const t=Math.max(0,Math.min(1,(now-start)/(.76*ms)));
        if(t>=1||reduce.matches){show(n,landed);return;}
        const a=t*(1.55-.55*t),r=tau*a,fade=1-a;
        show(a<.45?old:n,{
          x:landed.x+r+(from.x-landed.x)*fade,
          y:landed.y-r+dy*fade,
          z:landed.z+.68*Math.sin(r)+(from.z-landed.z)*fade,
          lift:from.lift*fade,scale:1+(from.scale-1)*fade
        });
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    };
  }
  return {create,advance,equip};
})();
