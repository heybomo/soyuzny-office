// Local pixel art for the four newsroom incidents. The demo owns the clock.
window.OfficeEventArt=(()=>{
  'use strict';
  const {round,sin,cos,abs,PI}=Math,ink='#23233f',white='#fffbee',ice='#cde8ff',
    cyan='#24f1ff',gold='#ffbb32',red='#f54a50',mint='#55f1b1',shadow='#281c493d';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.min(1,Math.max(0,n));
  const ease=n=>{const v=clamp(n);return v*v*(3-2*v)};
  const hic=['100101001001','100101010001','101101100001','110101010000','100101001001'];
  function draw(ctx,event,time,layer){
    if(!event)return;
    const [u,v]=OfficeArt.project(event.x,event.y),{id,stage,progress}=event;
    const alarm=stage==='alarm',won=stage==='victory',quiet=reduced?.matches;
    const t=quiet ? .52 : Math.floor(time*12)/12;
    const p=quiet ? (won ? .9 : alarm ? .08 : .48) : progress;
    const clearing=ease((p-.64)/.16),win=clamp((p-.8)*5);
    ctx.save();ctx.translate(round(u),round(v));
    function r(x,y,w,h,color){
      ctx.fillStyle=color;ctx.fillRect(round(x),round(y),round(w),round(h))
    }
    function oval(x,y,a,b,color){
      a=round(a);b=round(b);
      for(let j=-b;j<=b;j++){
        const n=round(a*Math.sqrt(1-(j/(b+.2))**2));
        r(x-n,y+j,n*2+1,1,color)
      }
    }
    function star(x,y,n,color){
      r(x-n,y,2*n+1,1,color);r(x,y-n,1,2*n+1,color);
      if(n>2)r(x-1,y-1,3,3,color);
      r(x,y,1,1,white)
    }
    function smoke(x,y,size){
      for(let i=0;i<4;i++){
        const f=(t*.69+i*.25)%1,a=round((3+4*sin(PI*f))*size*(1-f*f));
        if(a<1)continue;
        const xx=x+f*10+5*sin(f*8),yy=y-f*34;
        oval(xx,yy,a+1,a,'#685c85');oval(xx,yy-1,a,a,'#b3b0cb');
        oval(xx-2,yy-2,a*.65,a*.65,'#efebff')
      }
    }
    function leak(){
      const pool=(.64+.36*ease(p/.22))*(1-clearing);
      if(pool>.04){
        for(const [x,y,a,b] of [[-16,-3,23,10],[5,4,27,12],[26,-4,12,6],[-24,7,9,4]]){
          const x0=x*pool,y0=y*pool;
          oval(x0,y0+1,a*pool,b*pool,'#2370c4');
          oval(x0,y0,a*pool,b*pool,'#5edaff');
          oval(x0,y0,a*pool*.85,b*pool*.72,'#35aeef')
        }
        for(let i=0;i<5;i++){
          const x=pool*(i*13-28),y=pool*(i%2?10:-4);
          r(x-3,y,6,1,ice);if(sin(t*4+i*3)>.4)star(x,y,2,white)
        }
      }
      // The bucket slides under the falling drops and fills up.
      const x=round(31*(1-ease((p-.1)/.18)));
      oval(x+2,3,15,6,shadow);
      oval(x,0,10,5,ink);oval(x,-1,9,5,'#9b3049');
      for(let j=0;j<15;j++){
        const a=10+Math.floor(j/6);
        r(x-a,-j,2*a+1,1,ink);r(x-a+1,-j,2*a-1,1,'#b22a4d');
        r(x-a+3,-j,a+3,1,red);r(x-a+4,-j,3,1,'#ff9870')
      }
      oval(x,-14,13,6,ink);oval(x,-15,12,5,'#ffae6c');
      oval(x,-15,10,4,'#79284b');
      if(!alarm){
        oval(x,-14,9,3,'#298be4');oval(x,-14,7,2,cyan);
        r(x-5,-15,5,1,white)
      }
      for(let i=-11;i<=11;i++){
        const y=-11+round(10*Math.sqrt(1-(i/11)**2));
        r(x+i,y,1,3,ink);r(x+i,y,1,1,ice)
      }
      r(x-4,-3,9,3,ink);r(x-3,-3,7,1,gold);
      if(won){star(-8,-18,3,white);return}
      for(let i=0;i<3;i++){
        const f=(t*1.36+i*.33)%1,dx=[0,-6,5][i],end=x>12?-1:-15;
        if(f<.77){
          const y=-59+(end+59)*(f/.77)**2;
          r(dx-1,y-5,3,6,'#2457b2');oval(dx,y,3,3,'#2457b2');
          oval(dx,y,2,2,'#44e8ff');r(dx-1,y-1,2,2,white)
        }else{
          const s=(f-.77)/.23;
          for(const d of [-1,1])r(dx+d*7*s,end-6*sin(s*PI),2,3,white);
          r(dx-4,end,9,1,cyan)
        }
      }
    }
    // Isometric slabs with different left and right faces.
    function slab(y,w,h,top,left,right){
      for(let x=-w;x<=w;x++){
        const d=(w-abs(x))>>1;
        if(h)r(x,y+d-h,1,h,x<0?left:right);
        r(x,y-d-h,1,2*d+1,top)
      }
    }
    function sheet(x,y,slope,width){
      for(let i=0;i<width;i++){
        const yy=y+i*slope;
        r(x+i,yy,1,12,'#586493');r(x+i,yy,1,10,i?white:ice);
        if(i>1&&i<width-1){
          r(x+i,yy+2,1,1,'#4083dc');r(x+i,yy+5,1,1,'#97a3cb')
        }
      }
    }
    function fallenPage(x,y){
      for(let j=0;j<8;j++){
        const w=Math.min(j,7-j)*2+2;
        r(x-w,y+j+1,2*w,1,'#596b91');r(x-w,y+j,2*w,1,j<3?white:ice);
        if(j>=2&&j<=4)r(x-6+j*2,y+j,2,1,'#4083dc')
      }
    }
    function blast(){
      oval(1,2,28,12,shadow);
      const pop=sin(PI*clamp((p-.014)/.17));
      ctx.save();ctx.translate(round(pop*2*sin(29*t)),round(-pop*4));
      slab(1,22,18,ink,ink,ink);
      slab(-2,21,15,ice,'#8292b6','#b0c9df');
      for(let x=-18;x<=-4;x++){
        const y=round(x/2);
        r(x,y-2,1,5,ink);r(x,y+3,1,1,ice);
        if(x>-17&&x<-5)r(x,y+1,1,2,white)
      }
      for(let i=0;i<4;i++)r(10+2*i,-6-i,1,5,'#61749d');
      r(3,-4,5,4,ink);r(4,-3,3,2,won?mint:red);
      slab(-17,23,4,'#f3fcff','#434c72','#596b91');
      slab(-22,17,0,'#55688c');slab(-23,14,0,'#283454');
      sheet(-5,-38,.5,13);
      ctx.restore();
      if(won){star(18,-21,3,white);return}
      smoke(0,-29,(1-clearing)*1.16);
      if(pop>.05){
        for(let i=0;i<12;i++){
          const a=i*PI/6+.19;
          for(let j=0;j<9;j++){
            const d=(9+j*2)*pop;
            r(d*cos(a),-34+d*sin(a),j<5?4:2,j<5?4:2,j<6?gold:red)
          }
        }
        oval(0,-34,14*pop,12*pop,gold);oval(0,-34,10*pop,9*pop,white)
      }
      // Pages turn edge-on during their arc and settle beside the printer.
      for(let i=0;i<5;i++){
        const f=clamp((p-.025*i)/(.3+.068*i));
        if(f<=0||clearing>.6+i*.09)continue;
        const d=i%2?-1:1,flip=cos(11*f+i);
        const x=d*(f*(29+4*i)+3*sin(f*13));
        const y=-32+(i%3)*6*f+25*f-(26+i*7)*4*f*(1-f);
        if(f===1)fallenPage(x,y+3);
        else sheet(x-5,y,.5*flip,round(4+7*abs(flip)))
      }
    }
    function fire(){
      const heat=1-clearing;
      if(heat>.05){
        oval(0,0,34*heat,15*heat,'#ff50143a');
        oval(0,0,23*heat,10*heat,'#ffcd4499')
      }
      oval(1,2,15,6,shadow);
      oval(0,0,10,5,ink);oval(0,-1,9,4,'#34406c');
      for(let j=0;j<17;j++){
        const a=10+Math.floor(j/6);
        r(-a,-j,a*2+1,1,ink);r(-a+1,-j,a*2-1,1,'#475378');
        r(-1,-j,a,1,'#718ab2');
        for(let x=-6;x<=6;x+=4)r(x,-j,2,1,j<2?'#475378':'#a2bdd6')
      }
      oval(0,-17,14,6,ink);oval(0,-18,13,5,ice);oval(0,-18,11,4,'#333150');
      if(heat<.36)smoke(0,-19,won ? .62*(1-win) : .6);
      if(won||heat<.02)return;
      // Offset tongues of light curl at different rates.
      for(const i of [-1,1,0]){
        const h=round((i?22+5*sin(9*t+i*2):33+5*sin(t*7))*heat);
        for(let j=0;j<h;j++){
          const k=j/h,a=round((i?6:9)*Math.sqrt(1-k)*(1-k*.42));
          const x=i*(7+3*k)+sin(t*8+i+k*6)*k*6,y=-16-j;
          r(x-a,y,2*a+1,1,'#dc3449');
          if(a>1)r(x-a+1,y,2*a-1,1,'#ff7725');
          if(a>2)r(x-a+2,y,2*a-3,1,'#ffda34');
          if(a>4)r(x-a+4,y,2*a-7,1,'#fff6b0')
        }
      }
      for(let i=0;i<7;i++){
        const f=(t*.91+i/7)%1;
        r(17*sin(5*i+2*f),-21-37*f*heat,2,3,i%2?gold:red)
      }
    }
    function outbreak(){
      // A newsroom teacup hiccups in short hops, then smiles.
      const hop=won?0:Math.max(0,sin(6*t))**5,y=-round(hop*8);
      oval(1,3,20,8,shadow);oval(0,0,18,7,ink);
      oval(0,-1,17,6,ice);oval(0,-2,15,5,white);oval(0,-2,12,4,'#8e98c4');
      oval(12,y-11,7,7,ink);oval(12,y-11,6,6,'#d7c6ff');oval(12,y-11,3,4,ink);
      oval(0,y-4,10,5,ink);oval(0,y-5,9,5,'#8b64cf');
      r(-12,y-20,25,16,ink);r(-11,y-20,23,15,'#9774d8');r(-8,y-20,19,16,'#ebc4ff');
      r(7,y-18,3,7,white);oval(0,y-20,12,5,ink);oval(0,y-20,11,4,white);
      oval(0,y-20,9,3,'#754055');r(-4,y-21,8,1,'#ffbf6a');
      for(const d of [-1,1]){
        r(d*5-1,y-13,3,hop>.44?1:4,ink);r(d*8-1,y-9,3,2,'#ff7995')
      }
      if(won){
        r(-2,y-7,5,1,ink);r(-3,y-9,1,2,ink);r(3,y-9,1,2,ink)
      }else oval(0,y-8,2,hop>.3?3:2,ink)
    }
    function bubbles(){
      for(let i=0;i<3;i++){
        const f=(t*.47+i/3)%1;
        if(f>.79||f<clearing*.8)continue;
        const d=i===1?-1:1,x=i===2?0:round(d*(22+22*f));
        const y=round(i===2 ? -39-(alarm?11:27)*f : -31-31*f);
        const col=i===0?'#abfff1':i===1?'#fff3a7':'#ffc5e4';
        for(let j=0;j<2;j++){
          const a=10-j,b=6-j,c=j?col:ink;
          r(x-a,y-b+2,a*2+1,2*b-3,c);r(x-a+2,y-b,2*a-3,b*2+1,c);
          r(x-d*5-1,y+b,3,2,c);r(x-d*7,y+b+2,2,1,c)
        }
        for(let row=0;row<5;row++)for(let k=0;k<12;k++)
          if(hic[row][k]==='1')r(x-6+k,y-2+row,1,1,ink)
      }
    }
    function badge(){
      const y=won?-43-round(5*sin(PI*win)):-68+round(2*sin(t*7));
      if(won){
        for(let i=0;i<12;i++){
          const a=i*PI/6,d=12+29*win;
          star(cos(a)*d,y+sin(a)*d*.61+win*win*19,round(3-2*win),[mint,gold,cyan][i%3])
        }
      }
      oval(0,y+1,10,10,ink);oval(0,y,9,9,white);oval(0,y,8,8,won?'#148667':'#d92b4b');
      if(won){
        for(let i=0;i<5;i++)r(-6+i,y-1+i,3,3,white);
        for(let i=0;i<8;i++)r(-2+i,y+3-i,3,3,white)
      }else{
        r(-1,y-5,3,7,white);r(-1,y+3,3,3,white);
        for(const d of [-1,1])star(15*d,y-2,2,gold)
      }
    }
    if(layer==='back'){
      if(id==='leak')leak();
      if(id==='blast')blast();
      if(id==='fire')fire();
      if(id==='outbreak')outbreak()
    }else if(layer==='front'){
      if(id==='outbreak'&&!won)bubbles();
      if(alarm||won)badge()
    }
    ctx.restore()
  }
  return {draw}
})();
