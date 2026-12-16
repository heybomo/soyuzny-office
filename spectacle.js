// Local effects only. Nothing here changes the match, turn timing or die result.
const Spectacle=(()=>{
  'use strict';
  const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const on=()=>!reduced.matches&&root.dataset.effects!=='off'&&!document.hidden;
  const level=()=>({eco:0,high:1,ultra:2})[root.dataset.quality]??1;
  const tau=Math.PI*2,{sin,cos}=Math;
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=t=>1-(1-t)**3;
  const rand=i=>{const n=sin(i*71.97+83.21)*19783;return n-Math.floor(n);};

  // A single short-lived transparent canvas per contact, in hundredths of a
  // square. Track the DOM anchor through both camera zoom and die docking.
  function play(anchor,delay,duration,span,paint){
    if(!on()||!anchor)return false;
    const c=document.createElement('canvas'),g=c.getContext('2d');
    if(!g)return false;
    const q=level(),dialog=anchor.closest('dialog');
    const size=Math.round(Math.min(740,Math.max(210,anchor.offsetWidth*span*[.94,1.42,1.92][q])));
    c.width=c.height=size;c.className='contactFX';c.setAttribute('aria-hidden','true');
    const start=performance.now()+delay;
    let last=-Infinity;
    function frame(now){
      if(now<start){requestAnimationFrame(frame);return;}
      if(!on()||now-start>=duration||!anchor.isConnected||dialog&&!dialog.open){
        c.remove();return;
      }
      if(now-last>=[40,20,12][q]){
        last=now;
        if(!c.parentElement)(dialog?anchor:document.body).append(c);
        if(dialog){
          c.classList.add('sampleImpact');c.style.width=span*100+'%';
        }else{
          const box=anchor.getBoundingClientRect();
          if(!box.width){c.remove();return;}
          c.style.left=box.left+box.width/2+'px';c.style.top=box.top+box.height/2+'px';
          c.style.width=box.width*span+'px';
        }
        g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size);
        const k=size/(span*100);
        g.setTransform(k,0,0,k,size/2,size/2);
        g.save();paint(g,(now-start)/duration,q);g.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);return true;
  }
  function disc(g,c,x,y,w,h=w,a=0){
    g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=c;g.fill();
  }
  function ray(g,c,w,...xy){
    g.beginPath();g.moveTo(xy[0],xy[1]);g.lineWidth=w;g.strokeStyle=c;
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.stroke();
  }
  function glow(g,c,x,y,r){
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,c);fill.addColorStop(.32,c+'97');fill.addColorStop(1,c+'00');
    disc(g,fill,x,y,r);
  }
  function ring(g,c,r,w,s=1){
    g.beginPath();g.ellipse(0,0,r,r*s,0,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function facet(g,c,...xy){
    g.beginPath();
    for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.closePath();g.fillStyle=c;g.fill();
  }
  // Palette, material and signature motion by army. Legendary dice share
  // the particle renderer with their corresponding physical materials.
  const themes={
    empire:['#ffe990','#d48b23','gold','sun'],
    ice:['#b8ffff','#26aaff','ice','slam'],
    bulba:['#ffd979','#713917','potato','earth'],
    tractors:['#ffe090','#6c4930','soil','tread'],
    kupala:['#ffce48','#ff470b','ember','fire'],
    gzhel:['#e8ffff','#1260d2','china','porcelain'],
    orbit:['#dfbaff','#7448eb','star','gravity'],
    honey:['#ffeb79','#f08d0c','bee','comb'],
    flax:['#fff1c8','#c02f30','thread','stitch'],
    forest:['#e4f690','#349952','leaf','wind'],
    berry:['#ffd23e','#ce092f','berry','vine'],
    folk:['#ffdc96','#da6223','note','strings'],
    capitals:['#fff2ad','#e5454f','spark','salute'],
    draniki:['#ffd288','#a74514','cake','sizzle'],
    storks:['#fffcdd','#3b6386','feather','wing'],
    tea:['#ffedbc','#b44d1d','drop','steam'],
    heroes:['#ffecad','#cb371d','gold','shield'],
    north:['#a7ffd9','#2b92f4','star','aurora'],
    train:['#ffb869','#bc3920','spark','rail'],
    winter:['#e4feff','#4992ff','snow','frost'],
    magma:['#ffda67','#fa3611','ember','fire'],
    glacier:['#caffff','#54c1ff','bubble','frost'],
    fossil:['#ffef99','#d67710','resin','sun'],
    nebula:['#f5c7ff','#9376ff','star','gravity'],
    mercury:['#f6ffff','#6486b3','silver','ripple'],
    tuber:['#ffd37b','#79401c','potato','earth']
  };
  function chip(g,type,a,b,i,t){
    const odd=i%2,col=odd?a:b;
    switch(type){
      case 'gold':case 'ice':case 'china':case 'resin':
        facet(g,type==='china'?a:col,-.82,-.63,.37,-1.47,.85,.66,-.13,1.25);
        facet(g,'#ffffffaa',-.82,-.63,.37,-1.47,-.13,1.25);
        if(type==='china')ray(g,b,.25,-.63,-.44,-.16,.19,.56,-.44);
        else ray(g,'#fffada',.15,-.82,-.63,.37,-1.47);
        break;
      case 'soil':case 'potato':case 'cake':
        if(type!=='cake'&&i%3){
          facet(g,i%2?'#593829':'#975226',-.75,-.4,.4,-.92,.8,.41,-.5,.58);
          break;
        }
        disc(g,b,0,0,1.15,.85);disc(g,type==='cake'?'#d47519':'#db963e',-.05,-.13,1.1,.78);
        disc(g,a,-.19,-.25,.84,.59);
        for(let j=0;j<4;j++)disc(g,b,.65*cos(j*2.7),.4*sin(j*2.7),.095);
        if(type==='cake')disc(g,'#fffdf1',-.26,-.32,.42,.29);
        break;
      case 'bee':
        if(i%3){chip(g,'drop',a,b,i,t);break;}
        disc(g,'#382118',0,0,1,.65);disc(g,'#ffb71d',-.35,0,.24,.63);disc(g,a,.23,0,.17,.59);
        for(const d of [-1,1])disc(g,'#f3ffffee',-.18,d*.7,.75,.22+.18*Math.abs(sin(t*66)),d*-.73);
        break;
      case 'leaf':case 'feather':
        disc(g,col,0,0,.57,1.31);disc(g,a,-.2,-.08,.32,1.06);
        ray(g,type==='leaf'?'#657823':'#c6c7b5',.11,0,1.58,0,-1);
        for(const d of [-1,1])for(let j=0;j<3;j++)ray(g,'#ffffffaa',.07,0,.67-.38*j,.52*d,.26-.38*j);
        break;
      case 'berry':
        disc(g,'#771025',0,0,1);disc(g,b,-.12,-.17,.82);disc(g,'#fff8cd',-.46,-.53,.26);
        disc(g,'#72872d',.25,-1,.49,.21,-.5);break;
      case 'note':
        disc(g,a,-.58,.65,.56,.4,-.4);disc(g,a,.63,.29,.56,.4,-.4);
        ray(g,a,.24,-.11,.63,-.11,-.89,1.07,-1.2,1.07,.3);break;
      case 'thread':
        facet(g,col,0,-1.2,.83,0,0,1.2,-.83,0);facet(g,odd?b:a,0,-.52,.38,0,0,.52,-.38,0);break;
      case 'snow':
        for(let j=0;j<6;j++){
          g.rotate(tau/6);ray(g,a,.2,0,0,0,1.42);ray(g,a,.14,-.38,.98,0,.66,.38,.98);
        }break;
      case 'bubble':case 'silver':case 'drop':
        disc(g,type==='bubble'?'#e4ffff3b':b,0,0,1);
        if(type!=='bubble')disc(g,a,-.14,-.11,.85);
        if(type==='silver')disc(g,'#445672',0,.21,.85,.33,-.14);
        ring(g,a,1,.16);disc(g,'#fff',-.34,-.41,.27);break;
      case 'ember':
        glow(g,b,0,0,2.4);disc(g,a,0,0,.4,1.24);break;
      case 'spark':
        ray(g,col,.5,0,-2.16,0,1.3);ray(g,'#fff',.25,0,-2,0,0);break;
      default:
        glow(g,b,0,0,2.4);facet(g,a,-.22,.24,0,1.6,.24,.23,1.2,0,.26,-.2,0,-1.44,-.25,-.23,-1.2,0);
    }
  }
  function signature(g,motion,a,b,t,angle,royal){
    const fade=(1-t)**1.44,p=ease(t),r=19+p*88;
    g.save();g.globalAlpha=fade;
    if(motion==='slam'){
      g.rotate(angle);
      for(let j=-1;j<2;j++)ray(g,a,4-j,-79+86*p,j*19,28+72*p,j*22);
      disc(g,'#14223b',r,5,14,9);disc(g,'#36516b',r,1,14,8);
      disc(g,a,r-1,0,9,3);
      for(let i=0;i<9;i++){
        const y=(rand(i)-.5)*110;
        ray(g,'#e6ffff',1.8,24,y*.27,r*.59,y*.55-6,r,y);
      }
    }else if(motion==='tread'||motion==='rail'){
      g.rotate(angle);
      for(const d of [-1,1]){
        for(let j=0;j<9;j++){
          const x=-119+j*18+p*35;
          if(motion==='rail')ray(g,'#633b25',6,x,0,x,28*d);
          else ray(g,'#503020',7,x,12*d,x+9,36*d);
        }
        if(motion==='rail')ray(g,a,3,-115,d*19,67,d*19);
      }
      for(let i=0;i<7;i++){
        const d=(i%2?1:-1)*37;
        glow(g,i%2?'#c3c4b8':'#55575d',-93+rand(i)*140,d*(1+t),16+22*p);
      }
    }else if(motion==='gravity'||motion==='ripple'||motion==='strings'){
      if(motion==='gravity'){
        glow(g,b,0,0,92);disc(g,'#09051c',0,0,39*(1-t));
      }
      for(let i=0;i<4;i++){
        if(motion==='gravity')g.rotate(.39+t*2);
        ring(g,i%2?a:b,r-i*5,3.8-i*.66,motion==='gravity'?.33:.63);
      }
    }else if(motion==='comb'||motion==='stitch'||motion==='porcelain'){
      const stitch=motion==='stitch',n=stitch?4:motion==='comb'?6:8;
      g.rotate(.25*p);
      for(let i=0;i<n;i++){
        g.rotate(tau/n);g.save();g.translate(r*.8,0);
        if(motion==='porcelain'){
          disc(g,a,0,0,23,11);disc(g,b,3,0,14,5);
        }else{
          g.beginPath();for(let j=0;j<n;j++)g.lineTo(26*cos(j*tau/n),26*sin(j*tau/n));
          g.closePath();g.strokeStyle=i%2?a:b;g.lineWidth=4;g.stroke();
        }
        g.restore();
      }
    }else if(['fire','steam','sizzle','wind','aurora','vine','wing'].includes(motion)){
      const count=motion==='wing'?2:motion==='steam'?3:5;
      for(let j=0;j<count;j++){
        g.save();
        if(motion==='wing'){
          g.scale(j?1:-1,1);g.rotate(-.8*p);
          for(let k=0;k<6;k++)disc(g,k%2?a:b,r*.79,k*8-12,r*.52,6,.22*k-.47);
        }else{
          const vapor=motion==='steam'||motion==='sizzle',sky=motion==='aurora';
          g.rotate(vapor||sky?0:j*tau/count+p*1.6);
          const x=(j-count/2)*(sky?19:14);
          g.beginPath();g.moveTo(x,25);
          g.bezierCurveTo(x-43*sin(5*t+j),-18,x+64,-41,x-18,-r);
          g.lineWidth=sky?17:vapor?8:12;
          g.strokeStyle=(j%2?a:b)+(vapor?'a5':'cb');g.stroke();
          g.lineWidth=2;g.strokeStyle='#fffee1';g.stroke();
        }
        g.restore();
      }
    }else if(motion==='salute'){
      for(let j=0;j<3;j++){
        const x=(j-1)*73,y=-r*(j===1?1.03:.73);
        for(let k=0;k<12;k++){
          const h=tau*k/12;
          ray(g,[a,b,'#acecff'][j],3,x+cos(h)*r*.18,y+sin(h)*r*.18,x+cos(h)*r*.43,y+sin(h)*r*.43);
        }
      }
    }else{
      const n=motion==='frost'?6:motion==='earth'?9:16;
      for(let i=0;i<n;i++){
        g.rotate(tau/n);
        if(motion==='earth')glow(g,i%2?'#c4854a':'#663517',r*.68,0,r*.39);
        else if(motion==='frost'){
          ray(g,a,3,19,0,r,0);ray(g,b,3,r*.8,-19,r*.67,0,r*.8,19);
        }else facet(g,i%2?a:b,26,-3,r*(i%2?.83:1.2),0,26,4);
      }
      if(motion==='shield'){
        disc(g,b,0,0,42*p);ring(g,a,49*p,5);ring(g,a,32*p,3);
      }
    }
    g.restore();
    // The captured monarch's coronet splits in the colours of the victor.
    if(royal){
      g.save();g.globalAlpha=unit(4*(1-t));
      for(const d of [-1,1]){
        g.save();g.scale(d,1);g.translate(77*p*p,15-88*p+49*t*t*t);
        g.rotate(p*.83);
        facet(g,'#985816',0,-43,18,-16,44,-34,36,9,0,9);
        facet(g,'#ffd04a',0,-36,18,-11,41,-29,33,3,0,3);
        ray(g,'#fff9ce',3,0,-35,17,-11,40,-27);ray(g,a,5,0,1,34,1);
        disc(g,'#fff6b8',43,-30,5);disc(g,b,18,-3,6);disc(g,a,16,-5,2);
        g.restore();
      }
      g.globalAlpha=fade;
      ring(g,'#ffde81',40+p*123,5);ring(g,a,46+p*129,2);
      g.restore();
    }
  }
  function burst(g,t,q,id,angle,royal,die){
    const [a,b,type,motion]=themes[id],fade=unit((1-t)*2.8);
    const count=Math.floor([11,21,34][q]*(royal?1.58:die?.81:1));
    g.globalAlpha=unit(1-3*t);
    glow(g,a,0,0,85);glow(g,'#ffffff',0,0,46);
    g.globalAlpha=1;
    signature(g,motion,a,b,t,angle,royal);
    g.globalAlpha=(1-t)**2;ring(g,a,12+ease(t)*105,6-4*t,.77);
    for(let i=0;i<count;i++){
      const u=unit((t-rand(i+23)*.115)*1.17);
      if(!u||u===1)continue;
      let h=tau*i/count+rand(i)*.45;
      const scale=royal?1.31:1;
      let r=scale*(18+(55+rand(i+8)*65)*(1-(1-u)**2));
      if(motion==='gravity'){r=scale*(23+124*(1-u)**1.7);h+=u*5.7;}
      if(motion==='fire'||motion==='wind'||motion==='vine')h+=u*2.31;
      let x=cos(h)*r,y=sin(h)*r*.8;
      if(['fire','sizzle','steam','aurora'].includes(motion))y-=u*58;
      if(['earth','tread','porcelain','sun','shield'].includes(motion))y+=u*(u-.78)*222;
      if(type==='bee'){x+=sin(13*u+i)*14;y+=cos(19*u+i)*8;}
      if(motion==='slam'){x+=cos(angle)*u*44;y+=sin(angle)*u*44;}
      const size=(type==='cake'||type==='potato'||type==='bee'?10:6)*(rand(i+61)*.83+.67)*(1-u*.48);
      g.save();g.globalAlpha=fade*unit((1-u)*3.2);
      g.translate(x,y);g.rotate(type==='bee'?sin(i+t*20)*.4:h+u*(i%2?4:-5));g.scale(size,size);
      chip(g,type,a,b,i,u);g.restore();
    }
  }
  function capture(part,img,ghost,delay,flip,anchor){
    if(!on()||!part.hit)return false;
    const skin=root.dataset[part.man.s?'black':'white']||root.dataset.skin;
    const id=themes[skin]?skin:'empire',royal=part.hit.t==='k';
    const direction=flip?-1:1;
    const angle=Math.atan2(direction*((part.to>>3)-(part.from>>3)),direction*(part.to%8-part.from%8));
    const duration=royal?880:level()===0?405:625;
    if(!play(anchor||img.parentNode,delay,duration,royal?4.7:3.85,(g,t,q)=>burst(g,t,q,id,angle,royal,false)))return false;
    const distance=id==='ice'?119:id==='tractors'||id==='train'?78:royal?60:34;
    const spin=id==='orbit'?252:id==='ice'?39:id==='kupala'?96:18;
    const finish='translate('+distance*cos(angle)+'%,'+(distance*sin(angle)-(id==='orbit'?0:38))+'%) '+
      'rotate('+spin+'deg) scale('+(id==='orbit'?.015:id==='ice'?.78:.4)+')';
    ghost.animate([{opacity:1,transform:'none'},
      {opacity:1,transform:id==='ice'?'scale(1.16,.82)':'scale(1.045)',offset:.18},
      {opacity:0,transform:finish}],{delay,duration:royal?385:245,easing:'ease-out',fill:'both'}).onfinish=()=>ghost.remove();
    return true;
  }
  function land(button,id,delay=70){
    if(!Studio.material(id).legend||!on())return;
    play(button,delay,590,2.5,(g,t,q)=>{
      g.scale(.59,.59);burst(g,t,q,id,0,false,true);
    });
  }
  function trail(p,id){
    if(!on())return;
    const particle=document.createElement('span');
    const tilt=Math.atan2(p.vy||0,p.vx||1),width=Math.max(9,Math.min(31,p.size*.145));
    particle.className='relicWake '+id;particle.setAttribute('aria-hidden','true');
    const k=level();
    particle.style.cssText='left:'+p.x+'px;top:'+p.y+'px;width:'+width+'px';
    document.body.append(particle);
    const angle=tilt+(Math.random()-.5)*.8;
    const dx=-cos(angle)*width*2,dy=-sin(angle)*width*2+(id==='glacier'||id==='magma'?-28:id==='tuber'?42:4);
    particle.animate([{transform:'translate(-50%,-50%) rotate('+tilt+'rad)',opacity:.91},
      {transform:'translate('+dx+'px,'+dy+'px) rotate('+(tilt+3)+'rad) scale(.08)',opacity:0}],
      {duration:255+k*84,easing:'ease-out'}).onfinish=()=>particle.remove();
  }
  // Anchors measured against the 420 × 280 contact sheets. The full image
  // shares their composition, including the two edge crops on narrow screens.
  function scene(id){
    let markup='';
    function prop(kind,x,y,w,speed=1,lag=0,extra=''){
      const style='left:'+x/4.2+'%;top:'+y/2.8+'%;width:'+w/4.2+'%;--period:'+speed+'s;--lag:-'+lag+'s';
      markup+='<span class="'+kind+'" style="'+style+'">'+extra+'</span>';
    }
    const steam=(x,y,w)=>{
      for(let i=0;i<4;i++)prop('teaMist'+(i>1?' fineDetail':''),x+(i-1.5)*w*.67,y,w,3.8+i*.23,i*1.12);
    };
    const candle=(x,y,w,k)=>{
      prop('poolLight',x,y-w,8*w,1.98,k);
      prop('waxFlame',x,y,w,1.03+k*.39,1+k);
    };
    const mote=(i,kind,x,y,w,h,size,speed)=>prop(kind+(i%3?' fineDetail':''),
      x+rand(i+9)*w,y+rand(i+42)*h,size*(.58+rand(i+5)*.8),speed*(.65+rand(i)*.78),rand(i+13)*speed);
    if(id==='yard'){
      steam(382,34,11);
      for(let i=0;i<4;i++){
        prop('limeLeaf'+(i>1?' fineDetail':''),14+i*23,-14,9+i*2,16+i,4*i,
          '<svg viewBox="0 0 40 44"><path fill="#8f6e1d" d="M37 1Q22 9 10 7Q-5 8 3 22Q.5 39 19 34Q33 28 37 1Z"/>'+
          '<path fill="#d2a53a" d="M37 1Q22 9 10 7Q-5 8 3 22L17 19Z"/>'+
          '<path d="M0 39L4 24L33 6M10 19L10 12M14 16L22 23M21 12L27 15" fill="none" stroke="#67431f" stroke-width="1.8"/></svg>');
      }
      for(let i=0;i<4;i++)prop('yardAnt'+(i>1?' fineDetail':''),-8,263-i*2.7,5.1,19+i,3*i,
        '<svg viewBox="0 0 30 18" fill="#130c09" stroke="#130c09" stroke-width="1.7">'+
        '<path fill="none" d="M17 8L10 2M17 8L19 0M17 9L10 16M17 9L19 18M21 9L29 3M21 9L29 16"/>'+
        '<ellipse cx="7" cy="9" rx="6" ry="4"/><circle cx="16" cy="9" r="3"/><circle cx="23" cy="9" r="3"/></svg>');
    }else if(id==='palace'){
      candle(19,24,7,0);candle(35,81,8,.93);
      prop('goldGlint',372,126,8,7.3);
      for(let i=0;i<12;i++)mote(i,'dustGold',5,52,66,167,1.2,8);
    }else if(id==='north'){
      for(let i=0;i<3;i++)prop('polarLight ribbon'+i+(i===2?' fineDetail':''),85+i*33,3+i*8,222-i*33,12+i*4,i*6);
      prop('poolLight',399,116,53,4.2);
      for(let i=0;i<18;i++)mote(i,'iceStar',i%2?334:4,9,65,251,2.1,6);
    }else if(id==='hearth'){
      steam(22,126,12);steam(2,177,7);
      prop('goldGlint',378,57,9,6.1);
      for(let i=0;i<11;i++)mote(i,'dustGold',17,12,101,93,1.7,7);
    }else if(id==='bonfire'){
      prop('poolLight',21,107,93,1.9);
      for(let i=0;i<14;i++)mote(i,'coalSpark',4,106,38,10,1.9,3.6);
      for(let i=0;i<15;i++)mote(i,'fireBug',i%2?339:5,34,60,220,2.5,8.12);
    }else if(id==='field'){
      prop('goldGlint',92,84,7,5.9);prop('goldGlint',62,77,5,5.9,.26);
      for(let i=0;i<4;i++)prop('engineSmoke'+(i>1?' fineDetail':''),58,38,9,3.8+i*.11,i*1.1);
      for(let i=0;i<19;i++)mote(i,'dustGold',i%2?341:2,13,70,230,1.8,6.3);
      for(let i=0;i<5;i++)mote(i,'wheatSeed',19,21,79,134,3.7,9.2);
    }
    return markup;
  }
  function dress(el,id){
    const fitting=el.classList.contains('fitting'),host=fitting?el.querySelector('.tablePhoto'):el;
    if(!host)return;
    host.querySelector('.livingScene')?.remove();
    if(id==='quiet')return;
    const children=scene(id);
    if(!children)return;
    const layer=document.createElement('span');
    layer.className='livingScene';layer.setAttribute('aria-hidden','true');
    const canvas='<span class="scenePlane">'+children+'</span>';
    layer.innerHTML=fitting?canvas:canvas+canvas;
    host.append(layer);
  }
  return {capture,land,trail,dress};
})();
