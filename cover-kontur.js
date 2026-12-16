// Standalone cover. No gameplay, persisted state or frame loop.
window.konturCover=(canvas,hero)=>{
  'use strict';
  const c=canvas.getContext('2d'),pi=Math.PI,tau=2*pi,{sin,cos}=Math;
  let seed=365;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ramp=(fill,colors)=>{
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
    return fill;
  };
  const lin=(x,y,u,v,...colors)=>ramp(c.createLinearGradient(x,y,u,v),colors);
  const rad=(x,y,r,...colors)=>ramp(c.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(fill,edge,w=1){
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
  }
  function poly(p,fill,edge,w){
    c.beginPath();c.moveTo(...p[0]);
    for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
    if(fill)c.closePath();paint(fill,edge,w);
  }
  const line=(x,y,u,v,color,w)=>poly([[x,y],[u,v]],null,color,w);
  function disc(x,y,r,fill,edge,w){
    c.beginPath();c.arc(x,y,r,0,tau);paint(fill,edge,w);
  }
  function arc(r,a,b,col,w){
    c.beginPath();c.arc(0,0,r,a,b);paint(null,col,w);
  }
  function at(x,y,rot,sx,sy,fn){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);fn();c.restore();
  }
  function glow(x,y,r,color,a=1,squash=1,angle=0){
    at(x,y,angle,r,r*squash,()=>{
      c.globalAlpha*=a;
      c.globalCompositeOperation='lighter';
      disc(0,0,1,rad(0,0,1,color,color+'77',color+'25',color+'00'));
    });
  }
  function star(x,y,r,color='#42fbff',rot=-.13){
    glow(x,y,2.1*r,color,.6);
    glow(x,y,3.8*r,color,.46,.046,rot);
    at(x,y,rot,r,r,()=>{
      poly([[-1,0],[-.1,-.07],[0,-.8],[.09,-.07],[1,0],[.09,.07],[0,.8],[-.1,.07]],'#ffffff');
    });
  }
  function tunnel(){
    c.fillStyle=rad(474,318,940,'#005ee7','#091867','#0a0838','#020821');c.fillRect(0,0,1280,720);
    at(495,348,-.16,1,1,()=>{
      const roof=[[-330,-270],[330,-270],[480,-120],[480,140],[330,290],[-330,290],[-480,140],[-480,-120]];
      for(let j=0;j<8;j++){
        const [x,y]=roof[j],[u,v]=roof[(j+1)%8];
        const point=(t,z)=>[(x+(u-x)*t)*z,(y+(v-y)*t)*z];
        const lamp=j===2||j===3?'#1a52ff':j===7?'#812aff':'#009cff';
        const panels=(j%4===0?5:3);
        for(let i=0;i<9;i++){
          const a=.1*1.52**i,b=a*1.52;
          for(let k=0;k<panels;k++){
            const l=k/panels,r=(k+1)/panels;
            const face=(f,g,h,d)=>[point(f,h),point(g,h),point(g,d),point(f,d)];
            poly(face(l,r,a,b),lin(...point(l,a),...point(l,b),'#172e6d','#0e1845','#040d33'),'#050722',4*a);
            poly(face(l+.012,r-.012,a*1.04,b*.97),rand()>.45?'#0952b627':'#00032655','#206bef42',2*a);
            if((i+j+k)%3===1){
              for(let h=0;h<3;h++)poly(face(l+.024,l+.087,a*(1.12+h*.06),a*(1.15+h*.06)),'#010720');
            }
          }
          if(i%2===0||j%2){
            for(const f of [.09,.91]){
              const q=[point(f,a*1.06),point(f,b*.975)];
              poly(q,null,lamp+'30',21*a);poly(q,null,lamp+'8f',10*a);
              poly(q,null,lamp,5*a);poly(q,null,'#99efff',1.8*a);
            }
          }
          if(i===6||i===3){
            poly([point(0,a),point(1,a)],null,'#010723',23*a);
            poly([point(0,a),point(1,a)],null,'#168aff98',3*a);
          }
          if(i%2)poly([point(.32,b*.988),point(.68,b*.988)],null,'#198fff9e',3*a);
        }
      }
      glow(0,0,590,'#004eff',.63);glow(0,0,300,'#158bfa',.87);
    });
    c.fillStyle=lin(0,0,0,720,'#07042445','#08051b52','#04061976');c.fillRect(0,0,1280,720);
  }
  function streaks(){
    for(let i=0;i<145;i++){
      const x=rand()*1280,y=rand()*720,d=.012+rand()**3*.25;
      const tint=i%6===0?'#edb7ff':'#76dfff';
      line(x,y,x+(x-510)*d,y+(y-355)*d,tint+(i%7===0?'c9':'4c'),.6+rand()*1.7);
    }
    for(let i=0;i<120;i++){
      const x=rand()*1280,y=rand()*720;
      disc(x,y,rand()**3*3+.4,i%3?'#cdffffa0':'#ad8affa0');
    }
  }
  function trail(y,spread,w,color){
    c.beginPath();c.moveTo(-100,560+spread);
    c.bezierCurveTo(250,680+spread,330,595+spread,687,y);
    paint(null,lin(0,0,635,0,color+'00',color+'70',color),w);
  }
  function tail(){
    c.save();c.globalCompositeOperation='lighter';
    trail(398,0,164,'#0030b7');trail(363,-10,125,'#004bfa');
    for(let i=0;i<32;i++){
      const d=(rand()-.5)*223;
      trail(375+d*.6,d,1+rand()**4*9,i%4?'#007afa':'#87fcff');
    }
    for(let i=0;i<95;i++){
      const x=rand()*620,y=580+sin(x/158)*48+(rand()-.5)*240;
      line(x,y,x+12+rand()**2*56,y-(x-170)*.04,'#86ecff85',1+rand()*3);
    }
    c.restore();glow(558,507,250,'#2fd5ff',.54,.48,-.5);
  }
  // Armoured hunters, with a bright central reactor matching their game sprite.
  function hunter(x,y,r,rot){
    at(x,y,rot,r/100,r/100,()=>{
      glow(-27,0,195,'#fd122d',.56);
      for(const d of [-1,1])at(0,d*60,0,1,1,()=>{
        glow(-190,0,170,'#ff0c31',1,.15);
        for(let k=-2;k<3;k++){
          line(-400,9*k,-66,k*4,lin(-400,0,-66,0,'#ff112200','#ff2929','#ffab5f'),k?2:6);
        }
      });
      const red=lin(-30,-75,40,67,'#ffb35a','#f93520','#ac0637','#f40422','#520e39');
      const dark=lin(0,-95,0,87,'#65476a','#120a2b','#391731','#1b0925');
      disc(-6,7,82,dark,'#10071a',10);disc(-8,3,68,'#130925','#ef4549',3);
      for(const d of [-1,1])at(-4,0,0,1,d,()=>{
        poly([[-52,22],[-111,22],[-135,3],[-108,70],[-62,98],[41,92],[99,46],[89,13],[25,45]],'#2a102f','#050615',6);
        poly([[-67,27],[-98,33],[-123,17],[-93,72],[-54,95],[38,88],[97,43],[85,18],[49,45],[8,58],[-26,54]],red,'#d4253a',3);
        poly([[-75,63],[-59,85],[21,83],[71,57],[-26,69]],'#580424');
        poly([[-122,19],[-100,60],[-62,86],[23,85],[47,73],[-59,76]],'#ff6c30');
        poly([[-120,21],[-94,67],[-53,85],[8,83]],null,'#ffbf6a',2.4);
        poly([[18,81],[73,35],[101,37],[98,49],[35,92]],'#bd1020','#620b30',2);
        line(43,72,93,36,'#ffbe75',3.8);
        for(let f=0;f<3;f++)line(-94+f*10,44,-85+f*10,57,'#35081e',5);
      });
      disc(-5,1,60,lin(-28,-63,40,79,'#fffced','#ac625d','#241432','#713550','#ff694f'),'#05081e',6);
      disc(-3,0,50,'#140720','#d9584a',2);
      disc(0,0,40,rad(6,-6,48,'#fffdf2','#ffb911','#fd4611','#c50315','#56041f'),'#ff4126',4);
      poly([[-8,2],[9,-25],[23,-2],[6,19]],'#fffcd2');
      arc(35,3.46,4.76,'#ffd991',4);
      glow(0,0,84,'#ff4611',.58);glow(10,-2,118,'#ff651c',.68,.083);
      star(-49,-78,14,'#ff4821');
    });
  }
  function mark(){
    const R=212,H=R*2/9,gap=R/45;
    const u=Math.asin(gap/R),v=Math.asin(gap/H);
    function shape(){
      c.beginPath();c.arc(0,0,R,u,tau-u);
      c.arc(0,0,H,tau-v,v,true);c.closePath();
    }
    const side=lin(-170,-150,82,185,'#004aa9','#2bdfff','#0320b3','#01083d','#032cb8','#00a6ff','#020f6c');
    for(let i=40;i>0;i-=2){
      c.save();c.translate(-i*.65,i*.82);shape();
      paint(side,i>=38?'#7ceaff':i===28?'#22dfff':i===16?'#030a5b':null,3);
      c.restore();
    }
    c.save();shape();c.clip();
    // Polished sapphire with a blue-metal bevel and fractured reflections.
    disc(0,0,215,rad(-83,-123,371,'#afffff','#20cfff','#007bff','#004fe5','#030c80','#0a0784'));
    for(let i=0;i<36;i++){
      const a=i*tau/36,b=a+tau/36;
      const p=(r,t)=>[cos(t)*r,sin(t)*r];
      poly([p(H,a),p(188,a),p(188,b)],i%3?'#98ffff11':'#09097111');
      poly([p(153,b),p(212,a),p(212,b)],i%2?'#abffff11':'#82c4ff0b');
    }
    const rim=lin(-129,-172,80,209,'#fff','#9afaff','#02c8ff','#0333c6','#050372','#3382fc','#4bdfff');
    const inset=lin(-29,-58,17,60,'#010938','#02137e','#0764e4','#19cdff','#d7ffff');
    disc(0,0,R-11,null,rim,27);disc(0,0,183,null,'#09097244',4);
    disc(0,0,H+7,null,inset,15);
    disc(0,0,H+15,null,'#8cecfe7c',2);
    disc(0,0,R-1,null,'#c7ffff',7);
    line(H,-gap,R,-gap,'#001051',11);line(H,gap,R,gap,'#b4ffff',10);
    c.beginPath();c.moveTo(-215,130);
    c.bezierCurveTo(-128,-49,36,-129,209,-120);c.lineTo(22,-275);c.lineTo(-209,-235);c.closePath();
    paint(lin(-91,-169,14,-38,'#f3ffff8c','#acebff11','#cbe9ff43'));
    arc(193,3.54,4.78,'#f2ffffe5',8);arc(168,3.77,4.28,'#ffffffaa',12);
    arc(192,.07,1.43,'#0eaeff',5);arc(191,.45,1.03,'#a5efff',4);
    arc(207,1.72,2.24,'#57fbff',6);
    arc(80,.74,2.42,'#001d8c38',4);
    glow(-119,-134,99,'#4efbff',.54);
    c.restore();
    star(-103,-172,46,'#57fcff',.11);star(119,163,26,'#35eaff',.01);
    star(205,7,20,'#1cfbff',.13);
  }
  function gem(x,y,r,rot,purple){
    const tones=purple?['#ffffff','#ffceff','#f98bff','#b835ff','#6f0af6','#34108d','#a931ff']:
      ['#f3ffff','#b0ffff','#51fbff','#00b9ff','#0058ef','#01229f','#00d2ff'];
    at(x,y,rot,r/32,r/32,()=>{
      glow(0,-4,57,tones[6],.52);
      const points=[[0,-32],[23,-12],[20,11],[0,32],[-20,11],[-23,-12],[-7,-13],[7,-13],[-12,4],[12,4],[0,14]];
      const face=(ids,k,j=k)=>{
        const verts=ids.map(id=>points[id]);
        poly(verts,lin(...verts[0],...verts.at(-1),tones[k],tones[j]),tones[k],.45);
      };
      face([0,5,6],0,1);face([0,6,7],0,2);face([0,7,1],2,4);
      face([5,6,8],2,0);face([1,7,9],3,1);face([6,7,8],0,2);
      face([8,7,9],1,3);face([5,4,8],2,5);face([9,1,2],5,3);
      face([8,4,3],4,6);face([2,9,3],3,4);face([8,9,10],2,4);
      face([8,10,3],5,2);face([9,10,3],3,5);
      poly([points[5],points[6],points[7],points[9],points[3]],null,'#ffffffb9',.8);
      poly([...points.slice(0,6),points[0]],null,tones[1],1.2);
      star(-11,-13,10,tones[6],.35);
    });
  }
  c.save();
  c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);c.lineJoin='round';c.lineCap='round';
  tunnel();streaks();
  glow(732,349,480,'#005dff',.73);glow(945,541,401,'#3113dc',.48);
  hunter(119,157,48,.23);
  hunter(312,294,hero?114:130,.155);
  hunter(1042,145,82,2.77);
  tail();
  gem(91,447,50,.29,true);gem(425,82,34,.5,false);
  gem(1191,322,52,.21,true);
  gem(872,611,46,.2,true);
  glow(702,627,282,'#008aff',.43,.2,-.18);
  glow(670,331,314,'#009aff',.8);
  at(hero?727:671,341,-.24,.963,1,mark);
  gem(1053,437,hero?96:108,-.27,false);
  gem(1254,634,138,.39,true);
  gem(158,673,133,-.33,false);
  star(882,207,14);star(460,499,22);star(1147,586,19);star(382,660,11);
  c.restore();
};

// Transparent layer over konturCover(canvas,false), in the same 1280 × 720 space.
window.konturHighlights=(ctx,t)=>{
  const {sin,cos,PI}=Math,alpha=ctx.globalAlpha;
  function halo(x,y,r){
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'#edffff');
    light.addColorStop(.28,'#5bffff99');
    light.addColorStop(1,'#00cbff00');
    ctx.fillStyle=light;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  // Two streaks receding from the tunnel's vanishing point.
  function streak(p,slope,length){
    const d=465+335*p*p,x=510+d,y=355-d*slope;
    ctx.globalAlpha=alpha*.72*sin(PI*p)**2;
    ctx.fillStyle='#b9faff';
    ctx.beginPath();ctx.moveTo(x-length,y+length*slope);
    ctx.lineTo(x,y-1.6);ctx.lineTo(x,y+1.6);ctx.fill();
  }
  streak((t/2.5+.62)%1,.186,110);
  streak((t/2.5+.39)%1,.143,73);

  // Catch the light on successive vertices of the large cyan crystal.
  function glint(x,y,r,phase){
    const strength=Math.max(0,cos(phase))**8;
    if(strength<.005)return;
    ctx.globalAlpha=alpha*strength;
    r*=.58+.42*strength;
    halo(x,y,1.35*r);
    ctx.fillStyle='#fff';
    ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r*.1,y-r*.08);
    ctx.lineTo(x,y-r*.72);ctx.lineTo(x+r*.1,y-r*.08);
    ctx.lineTo(x+r,y);ctx.lineTo(x+r*.1,y+r*.08);
    ctx.lineTo(x,y+r*.72);ctx.lineTo(x-r*.1,y+r*.08);ctx.fill();
  }
  glint(1117,377,43,t*1.65-.9);
  glint(1096,439,25,t*1.65-1.62);

  // Match the disc's tilt and foreshortening before rotating the pulse.
  ctx.translate(671,341);ctx.rotate(-.24);ctx.scale(.963,1);
  ctx.rotate(t*1.43+.76);
  const r=183,trail=ctx.createLinearGradient(r*cos(1),-r*sin(1),r,0);
  trail.addColorStop(0,'#00dfff00');
  trail.addColorStop(.66,'#30faffbd');
  trail.addColorStop(1,'#f5ffff');
  ctx.lineCap='round';ctx.strokeStyle=trail;
  ctx.beginPath();ctx.arc(0,0,r,-1,0);
  ctx.globalAlpha=alpha*.3;ctx.lineWidth=17;ctx.stroke();
  ctx.globalAlpha=alpha;ctx.lineWidth=6;ctx.stroke();
  halo(r,0,38);
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.ellipse(r,0,5,10,0,0,2*PI);ctx.fill();
};
