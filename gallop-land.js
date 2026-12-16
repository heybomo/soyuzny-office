/* A distant citadel, the stands, iron braziers, a moving track and
   the near verge. Every layer pans rigidly at its own depth. */
window.GallopLand=(()=>{
  'use strict';
  const sw=1672,sh=941,edge=638,tau=Math.PI*2;
  const mod=(v,n)=>((v%n)+n)%n;
  let cache;
  function layer(w,h,paint){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;paint(el.getContext('2d'));return el;
  }
  function veil(c,w,y,b,stops){
    const g=c.createLinearGradient(0,y,0,b);
    for(const [at,col] of stops)g.addColorStop(at,col);
    c.fillStyle=g;c.fillRect(0,y,w,b-y);
  }
  // Blend a narrow overlap once at source resolution. No per-frame
  // resampling, scrolling in either direction has the same repeat point.
  function tile(source,y,h,overlap){
    const w=sw-overlap;
    return layer(w,h,c=>{
      c.drawImage(source,0,y,w,h,0,0,w,h);
      const blend=layer(overlap,h,b=>{
        b.drawImage(source,w,y,overlap,h,0,0,overlap,h);
        b.globalCompositeOperation='destination-in';
        const g=b.createLinearGradient(0,0,overlap,0);
        g.addColorStop(0,'#000');g.addColorStop(1,'#0000');
        b.fillStyle=g;b.fillRect(0,0,overlap,h);
      });
      c.drawImage(blend,0,0);
    });
  }
  function prepare(image){
    const source=layer(sw,sh,b=>b.drawImage(image,0,0,sw,sh));
    const road=tile(source,edge,sh-edge,97);
    // The boundary fence moves between the track and the crowd.
    const bank=tile(source,520,127,99);
    const b=bank.getContext('2d');
    b.globalCompositeOperation='destination-in';
    veil(b,bank.width,0,127,[[0,'#0000'],[.16,'#000'],[.91,'#000'],[1,'#0000']]);
    // Extract the silhouette of the rough grass verge, keeping its natural
    // broken contour. This narrow section passes close to the camera.
    const verge=tile(source,579,60,101);
    const v=verge.getContext('2d');
    v.globalCompositeOperation='destination-in';v.beginPath();
    v.moveTo(0,60);
    for(let i=0;i<verge.width;i+=2){
      const x=i/verge.width*tau;
      v.lineTo(i,23+5*Math.sin(5*x)+7*Math.cos(9*x)+2*Math.cos(16*x)+Math.sin(i*1.77)*2);
    }
    v.lineTo(verge.width,60);v.fill();
    v.globalCompositeOperation='source-atop';
    veil(v,verge.width,0,60,[[0,'#100d1373'],[1,'#070611e8']]);
    const fog=layer(500,100,b=>{
      b.translate(250,50);b.scale(5,1);
      const g=b.createRadialGradient(0,0,0,0,0,50);
      g.addColorStop(0,'#d7c8b87d');g.addColorStop(.55,'#d3d9d940');g.addColorStop(1,'#d9d5d400');
      b.fillStyle=g;b.fillRect(-50,-50,100,100);
    });
    const rim=layer(360,120,b=>{
      const g=b.createRadialGradient(180,42,38,180,42,186);
      g.addColorStop(0,'#0e061500');g.addColorStop(.7,'#06011016');g.addColorStop(1,'#0c020f63');
      b.fillStyle=g;b.fillRect(0,0,360,120);
    });
    // Continue the forest and outer arches on panoramic screens, never
    // repeating the sun, hanging standards or central keep.
    const extra=840;
    const skyline=layer(sw+2*extra,edge+3,b=>{
      const w=sw+2*extra;
      b.fillStyle='#242123';b.fillRect(0,0,w,edge+3);
      for(const [x,y,a] of [[extra,1040,-1],[extra+sw,141,1]]){
        const g=b.createLinearGradient(x,0,x+a*extra,0);
        const ratio=1.81;
        b.save();
        b.translate(x,edge);
        b.scale(ratio,ratio);
        b.drawImage(source,y,179,423,460,a<0?-422:-1,-459,423,460);
        b.restore();
        g.addColorStop(0,'#120d1abd');g.addColorStop(.24,'#0c09164d');
        g.addColorStop(.75,'#0d081594');g.addColorStop(.9,'#100d15');
        b.fillStyle=g;b.fillRect(x,0,a*extra,edge+3);
      }
      b.drawImage(source,extra,0);
      const trim=90;
      for(const [x,side] of [[extra,-1],[extra+sw,1]]){
        const transition=layer(trim,edge+3,d=>{
          d.save();d.translate(trim,0);d.scale(-1,1);
          d.drawImage(source,side<0?0:sw-trim,0,trim,edge+3,0,0,trim,edge+3);
          d.restore();d.globalCompositeOperation='destination-in';
          const alpha=d.createLinearGradient(0,0,trim,0);
          alpha.addColorStop(0,side<0?'#0000':'#000');alpha.addColorStop(1,side<0?'#000':'#0000');
          d.fillStyle=alpha;d.fillRect(0,0,trim,edge+3);
        });
        b.drawImage(transition,side<0?x-trim:x,0);
        const fade=b.createLinearGradient(x-84,0,x+84,0);
        fade.addColorStop(0,'#110e1300');fade.addColorStop(.5,'#110e134a');fade.addColorStop(1,'#110e1300');
        b.fillStyle=fade;b.fillRect(x-84,0,168,edge+2);
      }
    });
    // A fixed depth of field keeps the moving tack separate from the crowd.
    // Filter only once, while assembling the distant layers.
    function defocus(input,radius){
      return layer(input.width,input.height,g=>{
        g.filter='blur('+radius+'px)';
        g.drawImage(input,0,0);
      });
    }
    return {image,skyline:defocus(skyline,1.9),road,bank:defocus(bank,1.6),verge,fog,rim};
  }
  function ribbon(c,el,w,x,y,s){
    const stride=el.width*s;
    for(let u=-mod(x,stride);u<w;u+=stride)c.drawImage(el,u-.5,y,stride+1,el.height*s);
  }
  function glow(c,x,y,size,center,halo){
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,center);g.addColorStop(.23,halo);g.addColorStop(1,'#f9740e00');
    c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2);
  }
  function fire(c,x,y,s,t,seed,cold){
    c.save();c.translate(x,y);c.scale(s,s);
    // Cast-iron basket supported by a weathered metal stake.
    const metal=c.createLinearGradient(-7,0,7,0);
    for(const [v,col] of [[0,'#191416'],[.32,'#443634'],[.44,'#826046'],[.65,'#352423'],[1,'#0d0e15']])metal.addColorStop(v,col);
    c.fillStyle='#18101498';c.beginPath();c.ellipse(6,0,25,4,0,0,tau);c.fill();
    c.fillStyle=metal;c.fillRect(-4,-73,8,74);
    for(const a of [-4,-9,-18,-47,-54,-64]){
      c.fillStyle='#1b1314';c.fillRect(-6,a,12,4);c.fillStyle='#825438';c.fillRect(-5,a,9,1);
    }
    c.translate(0,-86);
    c.fillStyle='#180e0d';c.beginPath();c.moveTo(-20,0);c.lineTo(20,0);c.lineTo(6,20);c.lineTo(-7,20);c.fill();
    c.fillStyle='#be521f';c.fillRect(-18,1,36,4);c.fillStyle='#4d2a20';c.fillRect(-14,6,28,5);
    c.strokeStyle='#1b1716';c.lineWidth=3;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*3,19);c.lineTo(i*10,-6);c.stroke();}
    const pulse=.98+.14*Math.sin(t*18+seed)+.08*Math.sin(t*23+seed*.5);
    c.globalCompositeOperation='lighter';
    glow(c,0,-12,111*pulse,cold?'#ff8b27b0':'#ff7514ae','#fb680a43');
    for(let i=0;i<8;i++){
      const a=i*11+seed,z=a+t*(9+i*.6),h=19+13*Math.cos(a)+14*Math.sin(z*.79);
      const u=11*Math.sin(a),d=-7+7*Math.sin(z);
      c.fillStyle=i<3?'#ff5704b0':i<6?'#ff9b0f95':'#ffdb6077';
      c.beginPath();c.moveTo(u-5,1);
      c.bezierCurveTo(u-10,-9,u+4,-13,u+d,-h);
      c.quadraticCurveTo(u+14,-11,u+4,0);c.fill();
    }
    glow(c,0,-3,27,'#fff097e2','#ff8c1aaa');
    for(let i=0;i<8;i++){
      const a=i*13+seed,f=mod(a+t*(.4+i*.13),1);
      c.globalAlpha=1-f;c.fillStyle='#ffae48';
      c.fillRect(Math.sin(a)*8-24*f+Math.sin(a+f*10)*5,-8-f*(44+26*Math.sin(a)),1.6,2.4);
    }
    c.restore();
  }
  function draw(c,{width:w,height:h,phase:t=0,scroll=0,arena=false}){
    if(!(w>0&&h>0))return;
    const img=document.getElementById('field');
    if(!img||!img.naturalWidth)return;
    if(cache?.image!==img)cache=prepare(img);
    const {skyline,road,bank,verge,fog,rim}=cache;
    const track=.555*h;
    const far=Math.max(track/edge,Math.min(w/sw,.565*h/edge),w/skyline.width);
    const dx=Math.abs(w-sw*far);
    const pan=Math.min((skyline.width*far-w)*.48,dx*.32,.072*w)*Math.sin(scroll*.00039);
    const left=(w-skyline.width*far)*.5-pan,top=track-edge*far;
    c.save();c.imageSmoothingEnabled=true;
    c.drawImage(skyline,left,top,skyline.width*far,skyline.height*far+1);
    for(let i=0;i<8;i++){
      const a=i*19.93,f=mod(a-t*.015-.025*scroll/w,1.52)-.26;
      c.globalAlpha=.15+.11*Math.cos(a+t*.45);
      c.drawImage(fog,w*f-h*.32,h*(.35+.024*i+.008*Math.cos(a+t*.52)),h*.8,h*.088);
    }
    c.globalAlpha=1;
    const roadScale=(h-track+1)/road.height;
    ribbon(c,road,w,scroll,track-.5,roadScale);
    const bankScale=far;
    ribbon(c,bank,w,scroll*.56,track-118*bankScale,bankScale);
    veil(c,w,0,track+1,[[0,'#1b111000'],[.46,'#502f1410'],[.9,'#77442635'],[1,'#88603511']]);
    // Indigo in the shaded stands, the last apricot light on the citadel.
    // Anchor the haze to the painted sun when the sky is cropped on mobile.
    if(arena){
      veil(c,w,0,h,[[0,'#24195191'],[.13,'#b04b582d'],[.27,'#80395938'],
        [.52,'#1c17449f'],[.62,'#2d173c92'],[.77,'#26112f55'],[1,'#1b102abd']]);
      glow(c,(w-sw*far)*.5-pan+562*far,top+105*far,590*far,'#fff7bed1','#ffb2544a');
    }
    const flame=Math.min(h/970,w/670);
    for(let i=0;arena&&i<2;i++){
      const x=w*(i?.94:.06);
      if(x>-120*flame&&x<w+120*flame)fire(c,x,track-.017*h,flame,t,1.27*i,arena);
    }
    veil(c,w,0,h,[[0,'#0b061530'],[.16,'#08061400'],[.6,'#1309130c'],[.8,'#0b05122b'],[1,'#090414ac']]);
    ribbon(c,verge,w,scroll*1.35,h-h*.094,h*.00181);
    c.drawImage(rim,0,0,w,h);
    // Backlit ash and dust move independently of the road.
    c.globalCompositeOperation='lighter';
    for(let i=0;i<38;i++){
      const a=i*2.39,b=i*33.19;
      const x=mod(w*a-t*(12+6*Math.sin(a))-scroll*(.22+i*.025),w);
      const y=h*(.57+.29*Math.sin(b)+.03*Math.sin(t*.86+a));
      const size=h*(.0007+i%4*.0004);
      c.globalAlpha=(.16+.38*Math.abs(Math.sin(a)))*(.66+.34*Math.cos(2*t+b));
      c.fillStyle=i%4?'#eea34d':'#ffeeae';
      c.fillRect(x,y,size*(1.3+.6*Math.sin(b)),size);
    }
    c.restore();
  }
  // Two bays of the tournament rail. The paint, bevels and embroidery are
  // baked once, so crossing the rail costs only a few blits per frame.
  let rail;
  function makeRail(){
    return layer(600,120,b=>{
      function path(pts){
        b.beginPath();b.moveTo(...pts[0]);
        for(let i=1;i<pts.length;i++)b.lineTo(...pts[i]);
        b.closePath();
      }
      function diamond(x,y,r){
        path([[x-r,y],[x,y-r],[x+r,y],[x,y+r]]);b.fill();
      }
      function stripe(w,colors){
        const g=b.createLinearGradient(-w,0,w,0);
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
        return g;
      }
      veil(b,600,90,120,[[0,'#1d0c1800'],[.36,'#19091778'],[1,'#23112100']]);
      const oak=stripe(16,['#241726','#97633c','#623926','#412632','#261522']);
      for(const x of [150,450]){
        b.save();b.translate(x,0);
        b.fillStyle='#160b14a0';b.beginPath();b.ellipse(6,100,46,5,0,0,tau);b.fill();
        b.fillStyle=oak;b.fillRect(-16,7,32,93);
        for(const y of [84,92]){
          b.fillStyle='#1c1020';b.fillRect(-18,y,36,6);
          b.fillStyle='#99542e';b.fillRect(-18,y,36,3);
          b.fillStyle='#f9c977';b.fillRect(-15,y,15,1);
        }
        b.restore();
      }
      // Carved walnut beams with long cuts in the grain and gilt arrises.
      for(const [y,h] of [[61,14],[0,24]]){
        veil(b,600,y,y+h,[[0,'#461f1d'],[.08,'#f3c681'],[.16,'#bd7940'],
          [.23,'#51221e'],[.32,'#935039'],[.78,'#482020'],[.85,'#ad693a'],[1,'#241421']]);
        b.lineWidth=1;
        for(let j=0;j<57;j++){
          const x=mod(j*113,520),v=y+h*(.33+.4*mod(j*.63,1));
          b.strokeStyle=j%3?'#1e0e1666':'#efaf5d5c';
          b.beginPath();b.moveTo(x,v);b.quadraticCurveTo(x+31,v+3*Math.sin(j),x+76,v);b.stroke();
        }
      }
      for(let x=30;x<600;x+=60){
        b.fillStyle='#39161b';diamond(x,13,7);
        b.fillStyle='#b87338';diamond(x,12,5);
        b.fillStyle='#ffe2a1';diamond(x,11,2.4);
      }
      // Two woven pennants, one in each team's colours. The cut hems cast
      // shadows onto the lower beam, with a bright thread along the fold.
      for(const blue of [false,true]){
        b.save();b.translate(blue?450:150,0);
        const cloth=blue?'#173783':'#96222b',thread=blue?'#ffcd70':'#fff0c8';
        const cut=[[-40,6],[40,6],[38,66],[0,96],[-38,66]];
        b.save();b.translate(6,5);path(cut);b.fillStyle='#180b1d85';b.fill();b.restore();
        path(cut);b.fillStyle=cloth;b.fill();b.clip();
        b.lineWidth=7;b.strokeStyle='#c89143';b.stroke();
        b.strokeStyle=thread;b.lineWidth=2;
        path([[-33,12],[33,12],[31,62],[0,87],[-31,62]]);b.stroke();
        b.fillStyle=thread;
        for(let i=-2;i<=2;i++)diamond(i*11,16,3.8);
        for(const sign of [-1,1]){
          diamond(24*sign,46,4);diamond(19*sign,25,3);diamond(19*sign,67,3);
        }
        diamond(0,46,20);b.fillStyle=cloth;diamond(0,46,14);
        b.fillStyle=thread;diamond(0,46,8);
        for(const x of [-10,10])for(const y of [36,56])diamond(x,y,5);
        diamond(0,75,4);
        b.fillStyle=stripe(40,['#30101977','#ffdb8938','#09051e5e','#ffeaaa26',
          '#36142835','#ffdb8d1c','#1a071971','#ffd18839','#220b1d46']);
        b.fillRect(-40,6,80,90);
        b.fillStyle='#25132b88';b.fillRect(-40,5,80,7);
        for(const x of [-32,32]){
          b.fillStyle='#48211f';diamond(x,10,5);
          b.fillStyle='#ffe2a6';diamond(x,9,3);
        }
        b.restore();
      }
    });
  }
  function divider(c,w,groundY,span){
    if(!(w>0&&span>0))return;
    rail??=makeRail();
    const height=span*.115;
    c.save();c.imageSmoothingEnabled=true;
    ribbon(c,rail,w,-w*.5,groundY-height,height/100);
    c.restore();
  }
  return {draw,divider};
})();
