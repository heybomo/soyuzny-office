// Tournament scene in two lanes. The glove positions are projected from the
// current articulated pose, including any bob, different build and saddle.
window.GallopTournament=(()=>{
  'use strict';
  const {min,max,sin,cos,PI}=Math;
  const clamp=x=>min(1,max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
  const team=[
    ['#641315','#ce3725','#ff8d59','#380e14'],
    ['#102452','#1c59ab','#6caef2','#0f173a']
  ];
  function path(c,pts,fill,line,width){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
  }
  function grad(c,a,b,tones){
    const g=c.createLinearGradient(0,a,0,b);
    tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));
    return g;
  }
  const brass=['#a45c22','#fff0ad','#ce8629','#6d340f','#ffc861'];
  function shield(c,x,y,unit,dir,colors,tilt){
    c.save();c.translate(x,y);c.scale(dir*unit,unit);c.rotate(tilt);
    c.lineJoin='round';
    const crest=[[-49,-47],[0,-64],[49,-47],[46,1],[32,33],[0,62],[-32,33],[-46,1]];
    path(c,crest,grad(c,-62,61,brass),'#281709',5);
    c.scale(.86,.86);path(c,crest,grad(c,-64,51,[colors[2],colors[1],colors[0],colors[3]]),'#4a240d',2);
    path(c,[[0,-59],[44,-44],[41,2],[28,30],[0,58]],'#0002');
    c.scale(.87,.87);path(c,crest,'#0000','#f0c46b',2.4);
    c.translate(0,-6);
    for(let i=0;i<8;i++){
      path(c,[[-7,-15],[0,i%2?-30:-39],[7,-15],[0,-9]],'#ffdd85');
      c.rotate(PI/4);
    }
    c.fillStyle=grad(c,-12,12,brass);
    c.beginPath();c.arc(0,0,13,0,PI*2);c.fill();c.restore();
  }
  function colours(c,p,t){
    // Split silk pennon, in local shaft coordinates.
    const wave=sin(t*9)*7;
    const tail=[[-104,33+wave],[-69,14+wave],[-115,-4+wave],[-52,-2],[0,-3],[0,32],[-42,25]];
    path(c,tail,grad(c,-4,36,[p[0],p[2],p[1],p[0]]),'#efbc5a',2);
    for(let i=0;i<3;i++){
      const x=-17-i*19,y=13+wave*i/4;
      path(c,[[x-7,y],[x,y-8],[x+7,y],[x,y+8]],'#ffe59d');
    }
  }
  function baton(c,x,y,dir,span,angle,length,p,t,broken,release){
    c.save();c.translate(x,y);c.scale(dir*span/1000,span/1000);c.rotate(angle);
    c.lineJoin='round';
    const n=length*1000;
    const end=broken?182:n;
    const wood=grad(c,-10,10,['#50230b','#f2a444','#ffecaa','#d68b39','#7c3d13','#3d1c0c']);
    const gold=grad(c,-15,15,brass);
    const stripe=grad(c,-10,10,[p[0],p[2],p[1],p[0],p[3]]);
    path(c,[[-154,-9],[-72,-11],[65,-12],[end,-7],[end,7],[65,12],[-72,11],[-154,9]],wood,'#341d12',3);
    for(let i=-135;i<end-34;i+=65){
      const a=i<66?10:12-(i-65)*.0085;
      path(c,[[i,-a],[i+16,-a],[i+35,a],[i+19,a]],stripe);
      path(c,[[i+20,-a],[i+24,-a],[i+43,a],[i+39,a]],'#ffda89');
    }
    for(const d of [-154,-141,33,49,85,end-23]){
      c.fillStyle=gold;c.fillRect(d,-13,8,26);
    }
    path(c,[[35,-11],[69,-32],[79,-31],[73,-14],[73,14],[79,31],[69,32],[35,11]],gold,'#613012',2);
    c.fillStyle=stripe;c.fillRect(65,-23,6,46);
    if(!broken){
      c.save();c.translate(end-66,6);colours(c,p,t);c.restore();
      path(c,[[end-19,-12],[end-3,-14],[end+7,-7],[end+7,7],[end-3,14],[end-19,12]],gold,'#552910',2);
      c.fillStyle=p[0];c.fillRect(end-14,-12,6,24);
    }else{
      path(c,[[end-8,-7],[end+17,-6],[end,0],[end+8,8],[end-11,6]],'#fbc779');
    }
    if(!release){
      c.fillStyle=grad(c,-17,16,['#ffce87','#895830','#452716','#21100c']);
      for(let j=0;j<4;j++){
        c.beginPath();c.ellipse(-13+j*8,2,5.4,14-j*.58,-.12,0,2*PI);c.fill();
      }
    }
    c.restore();
  }
  function burst(c,x,y,s,t,ground){
    const f=t/(ground?.65:.59);
    if(f<0||f>=1)return;
    c.save();c.translate(x,y);c.scale(s,s);
    const glow=c.createRadialGradient(0,0,0,0,0,.135);
    glow.addColorStop(0,ground?'#facd93ac':'#fffbe0');
    glow.addColorStop(.32,ground?'#ffd18a79':'#ffb634c5');
    glow.addColorStop(1,'#ff912500');
    c.globalAlpha=(1-f)**3;
    c.fillStyle=glow;c.fillRect(-.14,-.14,.28,.28);
    for(let j=0;j<22;j++){
      const a=j*2.39,d=(1-(1-f)**2)*(.07+.021*(j%9));
      const xx=d*cos(a),yy=ground?-Math.abs(d*sin(a))*.49:d*sin(a)+.21*f*f;
      c.save();c.translate(xx,yy);c.rotate(a+f*(j%2?7:-6));
      c.globalAlpha=(1-f)**1.25;
      if(ground){
        c.globalAlpha*=.25;c.fillStyle='#ffcb87';
        c.beginPath();c.arc(0,0,.014+.027*f,0,2*PI);c.fill();
      }else{
        c.fillStyle=['#fffed0','#c57827','#fff2ab','#f5b651'][j%4];
        c.fillRect(-.012,-.003,.014+.01*(j%4),.004+.004*(j%3));
      }
      c.restore();
    }
    c.restore();
  }
  function layout(w,h,m,quiet){
    const t=m.clash,k=clamp(m.time/m.until),impact=m.fallen>=0;
    const full=min(.645*w,(h<490?.58:.635)*h);
    const narrow=smooth((full/w-.38)/.265);
    const span=full*(quiet?1:mix(.88-.10*narrow,1,smooth(k)));
    const base=mix(h*(h<490?.683:.733),h*.622,smooth((.99-w/h)/.55));
    const gap=mix(w*(.298-.046*narrow),full*.257,quiet?.25:k*(.29+.71*k));
    const seats=m.players.map((r,i)=>{
      const dir=i?-1:1,fall=i===m.fallen;
      const finish=impact&&!fall?(quiet&&t?1:smooth((t-.72)/.85)):0;
      const scale=span*(i?.957:1)*(1-.13*narrow*finish);
      const y=base+(i?-.095:.095)*span;
      let x=w/2-dir*gap;
      if(t){
        const distance=w*(impact&&!fall?.336-.067*narrow:.56)+full*(impact&&!fall?.257:.73);
        const f=clamp(t/(fall?1.77:impact?1.47:1.55));
        // Brief anticipation at contact, then travel through on opposite sides.
        const pass=impact&&!fall?smooth(f):f*(.08+f*(1.72-.8*f));
        x=w/2+dir*(distance*(quiet?1:pass)-full*.257);
      }
      const fly=quiet?1:clamp(t/1.12);
      const seat=w/2-dir*full*(.257-(.254+.119*narrow)*(1-(1-fly)**2));
      return {x,y,dir,fall,seat,scale,team:team[Number(r.p.kind==='bear')]};
    });
    return {seats,span,base,k};
  }
  function draw(c,w,h,m,time,quiet){
    const cast=window.GallopTrack;
    const {seats,span,base,k}=layout(w,h,m,quiet);
    const t=m.clash;
    for(const i of [1,0]){
      const a=seats[i],{x,y,seat,scale,dir,fall}=a;
      const onScreen=x>-.52*span&&x<w+.52*span;
      if(onScreen)a.hand=cast.draw(c,i,x,y,scale,m,time,quiet);
      if(fall){
        if(!quiet){
          const f=clamp(t/.83);
          const px=w/2-dir*span*(.25+.28*f);
          const py=y-scale*(.42+.10*f-(i?.455:.54)*f*f);
          baton(c,px,py,dir,span,(i?.26:-.26)*(1-f)+PI*f,.58,a.team,time,true,true);
        }
        const yy=y+dir*(quiet?1:min(t*1.6,1))*.065*span;
        cast.dismount(c,i,seat,yy,scale,m,time,quiet);
        if(!quiet)burst(c,seat-dir*span*.115,yy,span,t-1.11,true);
      }
      if(i)window.GallopLand.divider(c,w,base+.023*span,span);
    }
    const contact=smooth((k-.45)/.55);
    for(const a of seats){
      const {hand,dir,team:p,scale}=a;
      if(!hand)continue;
      const tilt=-.21+.18*contact+.04*sin(time*3);
      shield(c,hand.x-dir*.093*scale,hand.y+.019*scale,scale/1250,dir,p,tilt);
    }
    for(const i of [1,0]){
      const a=seats[i],b=seats[1-i];
      const {hand,dir,team:p,scale}=a;
      if(hand){
        const dy=(b.hand?b.hand.y+.02*b.scale:b.y-.42*b.scale)-hand.y;
        const pitch=Math.asin(max(-.58,min(.58,dy/(span*.58))));
        const ready=-min(.86,Math.asin(clamp((hand.y-.16*h)/(.59*span))))+.023*sin(time*5+i);
        const angle=t?mix(i?.23:-.26,-.77,smooth(t*1.45)):mix(ready,pitch,contact);
        baton(c,hand.x,hand.y,dir,span,angle,.58,p,time,!!t,false);
      }
      if(t&&!quiet)burst(c,w/2-dir*span*.32,a.y-.414*scale,span,t,false);
    }
  }
  return {layout,draw};
})();
