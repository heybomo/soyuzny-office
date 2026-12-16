// Три двора. One logical pixel grid for the land, actors and every prop.
// Art is rasterised once; hover/picking uses that same opaque pixel mask.
window.FarmArt=(()=>{
  'use strict';
  const round=Math.round,abs=Math.abs,min=Math.min,max=Math.max,cos=Math.cos,sin=Math.sin,pi=Math.PI;
  const industry=window.FarmIndustryArt;
  const clamp=(n,a,b)=>max(a,min(n,b)),spriteBank=new Map(),views=new WeakMap();
  let background;
  const colors=new Map(),wood='#673832',edge='#392435',oak='#9c5330',bark='#753c2a',plank='#d4813d',beam='#f3b35b',sun='#ffe999',paper='#fffacf';
  const turf=['#3c8653','#67af50','#90ca51','#b5de55','#ddf365'];
  function rgb(key){
    if(colors.has(key))return colors.get(key);
    const c=parseInt(key.slice(1),16);
    const v=(255<<24)|((c&255)<<16)|(c&65280)|(c>>16);
    colors.set(key,v);return v;
  }
  function random(seed){
    let n=seed|0;
    return k=>{n=Math.imul(n,1664525)+1013904223;return Math.floor((n>>>0)*k/4294967296);};
  }
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function pixels(w,h,cx=w/2,cy=h/2){
    const el=canvas(w,h),ctx=el.getContext('2d'),image=ctx.createImageData(w,h);
    const buf=new Uint32Array(image.data.buffer);
    function rect(x,y,a,b,c){
      const x0=max(0,round(cx+x)),x1=min(w,round(cx+x+a)),y1=min(h,round(cy+y+b));
      if(x0>=x1)return;
      const col=rgb(c);
      for(let j=max(0,round(cy+y));j<y1;j++)buf.fill(col,w*j+x0,w*j+x1);
    }
    function line(x,y,u,v,c,r=1){
      const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
      for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,r,r,c);
    }
    function oval(x,y,a,b,c){
      for(let j=-Math.floor(b);j<=b;j++){
        const d=round(a*Math.sqrt(1-(j/(b+.35))**2));
        rect(x-d,y+j,2*d+1,1,c);
      }
    }
    function poly(points,c){
      let lo=Infinity,hi=-Infinity;
      for(const [,y] of points){lo=min(lo,y);hi=max(hi,y);}
      for(let y=Math.floor(lo)+.5;y<hi;y++){
        const cut=[];
        for(let i=0;i<points.length;i++){
          const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
          if((y0<=y)===(y1<=y))continue;
          cut.push(x0+(y-y0)*(x1-x0)/(y1-y0));
        }
        cut.sort((a,b)=>a-b);
        for(let i=0;i<cut.length-1;i+=2)rect(round(cut[i]),Math.floor(y),round(cut[i+1])-round(cut[i]),1,c);
      }
    }
    function tile(x,y,a,c){poly([[x-a,y],[x,y-a/2],[x+a,y],[x,y+a/2]],c);}
    function finish(){
      ctx.putImageData(image,0,0);
      return {el,w,h,cx,cy,image,opaque(x,y){
        const i=Math.floor(x+cx),j=Math.floor(y+cy);
        return i>=0&&j>=0&&i<w&&j<h&&!!buf[w*j+i];
      }};
    }
    return {rect,line,oval,poly,tile,finish,raster:{buf,w,cx,cy}};
  }
  function sprite(id,w,h,cy,fn){
    if(!spriteBank.has(id)){
      const a=pixels(w,h,w/2,cy);fn(a);spriteBank.set(id,a.finish());
    }
    return spriteBank.get(id);
  }
  const pos=(x,y)=>[(x-y)*32,(x+y-14)*16];
  const locate=(style,x,y)=>style?window.FarmIslands.project(style,...pos(x,y)):pos(x,y);
  const coords=(x,y)=>[7+x/64+y/32,7-x/64+y/32];
  function stamp(c,s,x,y,alpha=1,flip=false){
    c.globalAlpha=alpha;
    if(flip){c.save();c.translate(round(x),round(y));c.scale(-1,1);c.drawImage(s.el,-s.cx,-s.cy);c.restore();}
    else c.drawImage(s.el,round(x)-s.cx,round(y)-s.cy);
    c.globalAlpha=1;
  }
  function shadow(c,x,y,w,h,opacity=.28){
    const s=sprite('sh'+w+':'+h,w*2+4,h*2+4,h+2,p=>p.oval(0,0,w,h,'#233c42'));
    stamp(c,s,x,y,opacity);
  }
  function blob(p,x,y,w,h,pal,rng){
    const {oval,rect}=p;
    oval(x,y,w,h,pal[0]);oval(x,y-2,w-1,h-1,pal[1]);oval(x-2,y-3,w-3,h-2,pal[2]);
    for(let i=0;i<w*2;i++){
      const u=rng(w*2)-w,v=rng(h*2)-h;
      if(u*u/(w*w)+v*v/(h*h)>.84)continue;
      rect(x+u,y+v-1,2+rng(3),1+rng(2),pal[clamp(round(2.1-u/w-v/h+rng(3)*.65-.8),0,4)]);
    }
    rect(x-w*.5,y-h+1,w*.54,1,pal[4]);
  }
  const trees=[
    ['#175453','#23724b','#47a348','#85c742','#badc50'],
    ['#194b4e','#236550','#338c57','#69b259','#a3cc5c'],
    ['#35633b','#608533','#92b632','#bed539','#e5ed70'],
    ['#22485a','#20645c','#22856a','#48a369','#85c971']
  ];
  function tree(p,x,y,id,stump=false,fruit=false){
    const {oval,rect,line}=p,r=random(421*id+13),pal=trees[id%4];
    oval(x+1,y,8,3,wood);rect(x-5,y-(stump?7:34),11,stump?7:34,wood);
    rect(x-4,y-(stump?6:32),4,stump?7:34,oak);rect(x-3,y-6,1,7,plank);
    for(const d of [-1,1])line(x+d*2,y-6,x+d*7,y,oak,2);
    if(stump){oval(x,y-7,5,2,beam);oval(x,y-7,3,1,plank);return;}
    line(x-2,y-13,x-15,y-28,wood,3);line(x+1,y-14,x+12,y-27,wood,4);
    for(const [u,v,w,h] of [[0,-37,23,19],[15,-32,13,12],[-14,-30,13,11],[3,-27,15,12],[12,-42,12,11],[-12,-44,14,12],[0,-53,13,10]]){
      blob(p,x+u,y+v,w,h,pal,r);
    }
    if(fruit)for(const [u,v] of [[-18,-30],[3,-24],[13,-40],[-8,-47],[18,-29]]){
      oval(x+u,y+v,2,2,'#ae3024');rect(x+u-1,y+v-1,3,2,'#ff5533');rect(x+u-1,y+v-1,1,1,sun);
    }
  }
  function flowers(p,x,y,i){
    const {rect,line}=p;
    for(const s of [-1,1])line(x,y,x+s*3,y-2,turf[0]);
    rect(x,y-4,1,5,turf[0]);rect(x-1,y-5,3,2,['#ff6081',paper,'#ffaf1e','#c596ff'][i%4]);
    rect(x,y-5,1,1,sun);
  }
  function fence(p,x,y,s,style){
    const a=window.FarmIslands.project(style,x-16,y-8*s);
    const b=window.FarmIslands.project(style,x+16,y+8*s);
    for(const j of [-7,-3]){
      p.line(a[0],a[1]+j,b[0],b[1]+j,wood,3);
      p.line(a[0],a[1]+j,b[0],b[1]+j,beam,1);
    }
    for(const [u,v] of [a,b]){
      p.rect(u-2,v-11,5,13,wood);p.rect(u-2,v-10,3,11,plank);p.oval(u,v-11,2,1,sun);
    }
  }
  function channel(p,u,v,x,y,a,around,r,water,falls,tint='#3bc5cc'){
    const {rect,oval,line,tile}=p;
    tile(u,v,32,'#2ea5b0');tile(u,v-1,31,tint);
    for(let k=0;k<8;k++)rect(u+r(32)-18,v-6+r(12),3+r(7),1,k%2?'#8aeeee':'#2aadbf');
    if(falls&&(x===14||y===14)){
      const d=x===14?1:-1;
      for(let k=1;k<31;k++){
        const l=u+k*d,h=v+16-k/2;
        rect(l,h,1,55,['#58dce2','#aaffed','#69e3ea','#3ec2db'][r(4)]);oval(l,h+54,3,1,paper);
      }
      falls.push({u,v,d});
    }
    if(a==='bridge'){
      const d=around[0]==='water'||around[2]==='water'?-1:1;
      for(let i=-14;i<=14;i+=4){
        line(u+i*d-15,v-i/2-7,u+i*d+15,v-i/2+8,wood,4);
        line(u+i*d-15,v-i/2-8,u+i*d+15,v-i/2+7,i%3?plank:beam,3);
      }
      for(const [l,h] of [[-28,0],[28,0],[0,-14],[0,14]]){
        rect(u+l-2,v+h-8,5,10,wood);rect(u+l-2,v+h-8,2,9,plank);oval(u+l,v+h-8,2,1,sun);
      }
    }else{
      water.push([u,v]);
      for(let j=0;j<4;j++){
        const x=u+10+j*3,y=v-11+j;
        line(x,y,x-1,y-4-j%3,'#267e53');
        rect(x-1,y-4-j%3,1,2,j%2?'#e78727':'#adf049');
      }
      if(y%3===0){
        oval(u-12,v+2,6,3,'#178b70');oval(u-12,v+1,5,2,'#83cb3c');
        oval(u-6,v+5,4,2,'#4eaf43');rect(u-14,v-2,5,3,'#ff7b99');rect(u-13,v-3,3,2,paper);
      }
    }
  }
  function land(g){
    const key=g.grid.map(row=>row.map(v=>v.slice(0,2)).join('')).join('');
    if(background?.key===key)return background;
    const p=pixels(1664,1104),{rect,oval,tile,line,poly}=p,r=random(250),water=[],falls=[];
    // Rolling distant orchards frame the playable plateau.
    rect(-832,-552,1664,1104,'#a4e5e3');
    for(let i=0;i<28;i++)oval(-860+i*65,-328-r(84),140,70,'#82cda5');
    for(let i=0;i<28;i++)oval(-860+i*65,-308-r(78),114,64,'#64b892');
    for(let i=0;i<34;i++)oval(-850+i*51,-306-r(59),103,54,'#459877');
    rect(-832,-320,1664,880,'#539b60');
    for(let i=0;i<780;i++){
      const x=r(1664)-832,y=r(848)-300;
      oval(x,y,15+r(50),8+r(27),['#5ea361','#66ac5c','#6eb55e','#5ca058'][i%4]);
    }
    for(let j=0;j<26;j++)for(let i=0;i<38;i++){
      const x=-875+i*46+r(28),y=-319+j*36+r(21);
      if(abs(x)+abs(y)*2<557)continue;
      oval(x+3,y,18,6,'#41864f');
      if(r(14)<8)tree(p,x,y,r(100));
      else blob(p,x,y,11+r(12),8+r(6),trees[r(4)],r);
    }
    // A ribbon of spring water and mossy cliff ledges, lit from upper left.
    for(const [h,w,c] of [[56,516,'#286574'],[50,515,'#299695'],[42,519,'#41c3af'],[39,505,'#8de1c1'],[36,494,'#336c56'],[26,490,'#69473f'],[17,488,'#a36742'],[10,486,'#d58a48'],[6,485,'#49823d'],[3,484,'#68a63e'],[0,482,'#9bce51']])tile(0,h,w,c);
    for(let i=0;i<720;i++){
      const x=r(962)-481,y=240-abs(x)*.5,j=r(8);
      rect(x,y+14+r(17),3+r(10),1+r(3),['#784436','#e79d52','#7b503f','#ac6340'][i%4]);
      rect(x,y+43+r(19),2+r(17),1,i%3?'#88edcb':'#248990');
      if(!j)rect(x,y+6,3+r(3),4+r(10),'#538839');
    }
    for(let j=0;j<29;j++)for(let x=0;x<15;x++){
      const y=j-x;if(y<0||y>14)continue;
      const [u,v]=pos(x,y),a=g.grid[y][x],waterTile=a==='water'||a==='bridge';
      const around=[[1,0],[0,1],[-1,0],[0,-1]].map(([i,k])=>g.grid[y+k]?.[x+i]);
      if(waterTile){
        channel(p,u,v,x,y,a,around,r,water,falls);continue;
      }
      if(a==='path'){
        tile(u,v,32,'#c8944f');tile(u,v-1,31,'#f2c774');
        around.forEach((g,i)=>{
          if(g!=='path'&&g!=='bridge')return;
          const dx=[16,-16,-16,16][i],dy=i<2?8:-8;tile(u+dx,v+dy,22,'#ecc274');
        });
        for(let k=0;k<11;k++)oval(u+r(32)-16,v-7+r(14),1+r(3),r(2),k%3?'#daa25b':'#ffe19a');
        if((x+y)%4===0)for(let k=-1;k<=1;k++){
          oval(u+k*8,v+k*4,5,2,'#ba854d');oval(u+k*8,v+k*4-1,5,2,'#ffe095');
        }
      }else{
        tile(u,v,32,['#94c94b','#9ccd4d','#91c549','#a3d352','#a7d34d'][r(5)]);
        for(let i=0;i<19;i++){
          const l=r(56)-28,h=(14-abs(l)/2),z=v-h+r(h*2);
          rect(u+l,z,1+r(5),1,['#79b84a','#bee258','#aed751','#c2e75b'][i%4]);
          if(i%4===0){rect(u+l,z-2,1,3,'#6cac47');rect(u+l+2,z-1,1,2,'#6cac47');}
        }
        if(a==='flower'){
          for(let i=0;i<17;i++)flowers(p,u-17+r(35),v-4+r(12),r(4));
        }else if(!r(6))flowers(p,u+9,v-4,r(3));
      }
    }
    for(let i=0;i<15;i++)for(const d of [-1,1]){
      const [u,v]=pos(d===1?i:0,d===1?0:i);
      const k=g.grid[d===1?0:i][d===1?i:0];
      if(k!=='water'&&k!=='path'&&i%7!==3)fence(p,u+d*16,v-8,d);
    }
    // Paddock rails can be seen over the grass beyond the herd.
    for(let i=0;i<5;i++){
      const [x,y]=pos(i,5);
      if(i!==3)fence(p,x+16,y-8,1);
      if(i!==2)fence(p,x-112,y+56,1);
    }
    for(const [a,b] of [[.25,7.7],[.6,7.6],[3.7,7.9],[8.6,2.1]]){
      const [x,y]=pos(a,b);
      oval(x+2,y,10,5,'#799a3d');rect(x-9,y-9,19,10,'#b96526');oval(x,y-9,9,4,'#ffca34');
      for(let j=0;j<6;j++)rect(x-8+j*3,y-9+r(2),2,7,'#f4931c');
      for(const d of [-1,1]){rect(x+d*5,y-11,2,11,oak);rect(x+d*5,y-11,2,4,beam);}
    }
    return background={sprite:p.finish(),water,falls,key};
  }
  function crop(p,x,y,type,stage,k){
    const {rect,oval,line}=p;
    const green=['#25603d','#4c953b','#93cd34','#cbe83e'];
    if(stage==='seed'){oval(x,y,2,1,wood);rect(x-1,y-1,2,1,sun);return;}
    const grown=stage==='ripe',s=k?1:-1;
    if(type==='wheat'){
      for(let j=-1;j<=1;j++){
        const h=grown?14-abs(j)*3:8-abs(j);
        line(x,y,x+j*4+s,y-h+1,grown?'#924625':green[0],2);
        line(x,y,x+j*4+s,y-h+1,grown?'#ffbf2c':green[2]);
        for(let i=0;i<4;i++){
          const u=x+j*4+s+i%2*2-1;
          rect(u,y-h+i,2,2,grown?'#f68f1d':green[1]);rect(u,y-h+i,1,1,grown?sun:green[3]);
        }
      }
      return;
    }
    for(const j of [-1,0,1]){
      const u=x+4*j+s,v=y-(grown?7:4)+abs(j);
      line(x,y,u,v,green[0],2);oval(u,v,2,2,green[1]);rect(u-1,v-1,3,1,green[3]);
    }
    if(!grown)return;
    if(type==='berry'){
      for(const j of [-1,1]){oval(x+j*3,y-3,2,2,'#b62846');rect(x+j*3-1,y-5,3,3,'#ff3344');rect(x+j*3-1,y-5,1,1,paper);}
    }else if(type==='pumpkin'){
      oval(x,y-3,6,5,'#b04b1a');
      for(const j of [-3,0,3]){oval(x+j,y-4,2,3,'#ff8213');rect(x+j-1,y-6,1,3,'#ffd53d');}
      rect(x,y-10,2,3,green[0]);
    }else{
      oval(x,y-1,4,2,'#b94d19');oval(x,y-2,3,2,'#ff8122');rect(x-2,y-3,3,1,'#ffcb3d');
    }
  }
  function goods(p,type){
    if(industry?.goods(p,type))return;
    const {rect,oval,line,poly}=p;
    if(type==='coins'){
      for(const [x,y,a] of [[-5,4,4],[5,7,2]])for(let i=0;i<a;i++){
        oval(x,y-3*i,7,4,'#a24e16');oval(x,y-3*i-1,7,3,'#f8a918');
        oval(x,y-3*i-2,6,2,sun);rect(x-4,y-3*i,2,1,paper);
      }
    }else if(type==='egg'){
      oval(0,2,7,10,'#b27344');oval(0,0,7,10,'#ffe19f');oval(-1,-1,6,9,paper);
      oval(-3,-4,2,3,'#ffffff');
    }else if(type==='milk'||type==='flour'){
      const m=type==='milk';
      oval(0,7,8,4,wood);rect(-8,-4,17,12,m?'#799cb5':'#c78342');
      oval(0,-4,8,4,m?'#91c7d7':plank);rect(-5,-10,11,8,m?'#bbf7f6':beam);
      rect(-6,-9,13,3,m?'#e14938':oak);
      oval(-1,-1,6,6,paper);rect(-7,-3,13,10,paper);oval(-1,6,6,2,paper);
      if(m){rect(-7,-2,14,7,'#399aef');oval(-1,0,2,3,paper);}
      else{line(-3,4,2,-3,oak,2);rect(-3,-2,1,4,plank);rect(0,1,3,1,plank);}
    }else if(type==='wood'){
      for(const [x,y] of [[-6,7],[1,8],[-4,1]]){
        line(x,y-4,x+9,y-10,wood,7);line(x,y-4,x+9,y-10,plank,3);oval(x,y,4,4,wood);oval(x,y,3,3,beam);oval(x,y,1,1,oak);
      }
    }else if(type==='stone'){
      rock(p,1,5,8);rock(p,-6,9,5);
    }else if(type==='bread'||type==='pie'){
      oval(0,1,12,8,wood);oval(0,-1,12,8,plank);
      oval(0,-2,11,6,type==='bread'?'#ffb83b':'#ca3244');
      for(let i=-1;i<=1;i++){
        line(i*5-3,-6,i*5+1,1,sun,2);
        if(type==='pie')line(i*5+3,-6,i*5-2,1,beam,2);
      }
    }else if(type==='cheese'){
      poly([[-11,1],[3,-10],[11,-6],[11,7],[-11,8]],'#ad5424');
      poly([[-10,1],[3,-9],[10,-5],[10,6],[-10,7]],'#ffa514');
      poly([[-10,1],[3,-9],[10,-5],[3,0]],sun);
      for(const [x,y] of [[4,-5],[6,2],[-5,4],[0,2]])oval(x,y,1,1,'#d07715');
    }else if(type==='carrot'){
      line(-9,8,3,-4,'#bf4016',4);line(-3,0,2,-5,'#ff7514',6);line(-7,6,4,-5,'#ffbc32',2);
      for(const d of [0,1,2])line(5,-4,d*4+2,-11+d*4,'#65aa34',3);
    }else if(type==='wheat'){
      for(const i of [-1,0,1])crop(p,i*4,9-abs(i)*2,'wheat','ripe',i>0);
      rect(-4,3,10,3,'#ee5034');
    }else if(type==='berry'){
      for(const [x,y] of [[4,3],[-5,-1]]){
        oval(x,y,5,7,'#a12436');oval(x-1,y-1,5,6,'#fa3541');
        oval(x,y-6,5,2,turf[0]);rect(x,y-9,2,4,turf[2]);
        for(let j=0;j<4;j++)rect(x-3+j%2*4,y-2+Math.floor(j/2)*3,1,1,sun);
      }
    }else{
      line(-2,-5,2,-12,turf[0],3);oval(6,-8,4,2,turf[1]);
      oval(0,2,12,9,'#b74a19');for(let i=-2;i<=2;i++){oval(i*4,1,3,8-abs(i),'#fb7315');rect(i*4-1,-3,2,6,'#ffb72a');}
    }
  }
  const item=k=>sprite('item.'+k,28,28,14,p=>goods(p,k));
  const facilitySprite=k=>sprite('facility.'+k,64,88,70,p=>industry.building(p,k));
  const roofs={
    house:['#772f30','#aa3530','#da4630','#fc6a39','#ff9c45'],
    barn:['#373452','#28515b','#337278','#39938a','#71cbab'],
    mill:['#612c35','#98333b','#bc3132','#f2552e','#ff943d'],
    workshop:['#232444','#314675','#38599a','#5a86be','#8fcfdb'],
    well:['#453251','#684178','#914a7b','#c46780','#ffa073'],
    bakery:['#632732','#9b3633','#cf5226','#f88b26','#ffbe55'],
    dairy:['#273d53','#236088','#148eae','#37b6c4','#9ce6de']
  };
  function building(p,o){
    const {line,poly,rect,oval}=p,t=o.type,home=t==='house',barn=t==='barn',mill=t==='mill';
    const a=home?38:mill?16:24,b=mill?16:23,h=mill?55:home?35:29,k=home?32:mill?18:24;
    const at=(u,v,z)=>[u-v,(u+v)/2-z];
    const seg=(u,v,z,l,m,n,c,r=1)=>line(...at(u,v,z),...at(l,m,n),c,r);
    const front=(u,v,w,height,c,side=false)=>{
      const xy=(x,z)=>side?at(a,-x,z):at(x,b,z);
      poly([xy(u,v),xy(u+w,v),xy(u+w,v+height),xy(u,v+height)],c);
    };
    const trim=barn?'#ae3631':t==='workshop'?'#d38547':'#ffeba0',dark=barn?'#882735':t==='workshop'?'#985538':'#dfaa70';
    const pal=roofs[t]||roofs.house;
    // Foundation, plaster or painted boards, then inset leaded windows.
    front(-a,0,2*a,h,trim);front(-b,0,b*2,h,dark,true);
    poly([at(-a,b,h),at(0,b,h+k),at(a,b,h)],trim);
    for(const side of [false,true]){
      const w=side?b:a;
      front(-w,0,w*2,5,wood,side);front(-w,2,w*2,3,side?'#786063':'#a87d66',side);
      for(let z=6;z<h;z+=5)front(-w,z,w*2,1,side?barn?'#642735':'#c58e60':barn?'#dc4c38':'#efbd76',side);
      for(const u of [-w,w-3])front(u,3,3,h-2,side?wood:bark,side);
      front(-w,h-5,w*2,6,side?wood:bark,side);
      const n=side?(mill?1:2):home?2:0;
      for(let i=0;i<n;i++){
        const u=(i?1:-1)*(w*.5)-6;
        front(u-2,9,16,15,wood,side);front(u,11,12,11,'#1b4754',side);
        front(u+1,12,10,8,'#52b4bb',side);front(u+1,12,10,3,'#80ece2',side);
        front(u+5,11,2,11,beam,side);front(u,15,12,1,beam,side);
        front(u-3,8,18,2,beam,side);
        const point=side?at(a,-u-3,9):at(u+3,b,9);
        if(home||t==='bakery')for(let j=0;j<3;j++)flowers(p,point[0]+j*4,point[1]+(side?-2:2)*j,j);
      }
    }
    const door=barn?14:8;
    front(-door-2,1,2*door+4,24,wood);
    front(-door,2,2*door,21,barn?'#8f292b':'#90462b');
    for(let i=-door;i<door;i+=4)front(i,2,2,20,barn?'#ab332c':'#bd652f');
    if(barn){
      for(const dir of [-1,1])seg(-door*dir,b,3,door*dir,b,21,paper,2);
      front(-door,2,door*2,2,paper);front(-door,21,door*2,2,paper);
    }else front(4,10,2,2,sun);
    for(const d of [-1,1])seg(d*a,b,h,0,b,h+k,wood,3);
    seg(0,b,h-3,0,b,h+k-3,bark,3);
    seg(-a,b,h,a,b,h,bark,2);
    // Each run of shingles is staggered, shaded and capped by a clay ridge.
    const A=a+5,B=b+4;
    for(const d of [-1,1]){
      const roof=(x,y)=>at(x*d,y,h+k-(k+3)*x/A);
      poly([roof(0,-B),roof(A,-B),roof(A,B),roof(0,B)],pal[d<0?4:1]);
      const rows=home?9:6;
      for(let j=rows-1;j>=0;j--){
        const r0=j*A/rows,r1=(j+1)*A/rows;
        for(let i=-B-j%2*4;i<B;i+=9){
          const l=max(i,-B),r=min(B,i+9);
          poly([roof(r0,l),roof(r0,r),roof(r1,r),roof(r1,l)],pal[d<0?3:2+Number((j*7+i)%4===0)]);
          line(...roof(r0,l),...roof(r1,l),pal[1]);
          line(...roof(r0,l),...roof(r0,r),pal[d<0?4:3]);
          line(...roof(r1,l),...roof(r1,r),pal[1]);
        }
      }
      line(...roof(A,-B),...roof(A,B),pal[0],3);
      line(...roof(0,B),...roof(A,B),wood,5);
      line(...roof(0,B),...roof(A,B),beam,2);
    }
    seg(0,-B,h+k,0,B,h+k,pal[0],5);
    seg(0,-B,h+k+1,0,B,h+k+1,pal[4],3);
    const [x,y]=at(0,b,h+8);
    oval(x,y,7,7,bark);oval(x,y,5,5,'#305163');rect(x-4,y-1,9,2,beam);rect(x-1,y-4,2,9,beam);
    if(home||t==='bakery'||t==='workshop'){
      const x=b,y=-h-k-13;
      rect(x-6,y,12,20,wood);rect(x-5,y+2,7,17,plank);
      for(let j=0;j<3;j++)rect(x-5,y+4+j*5,10,1,oak);
      rect(x-8,y,16,5,wood);rect(x-8,y,16,2,beam);
    }
    if(t==='bakery'||t==='dairy'||t==='workshop'){
      const x=a+4,y=-h+7;
      line(x-4,y-9,x+2,y-16,wood,2);oval(x,y,13,12,bark);oval(x,y,11,10,t==='dairy'?'#77d6e8':beam);
      if(t==='dairy'){
        rect(x-4,y-5,9,12,'#dcf6ec');rect(x-2,y-7,5,3,paper);rect(x-3,y-8,7,2,'#cf3e30');rect(x-4,y,9,4,'#3891bf');
      }else if(t==='bakery'){
        oval(x,y,9,5,oak);oval(x,y-1,8,4,'#ff9b23');
        for(let i=-1;i<=1;i++)line(x+i*4-2,y-4,x+i*4,y,sun,2);
      }else{line(x-6,y+5,x+4,y-5,wood,3);line(x-1,y-8,x+6,y-2,'#334557',5);line(x-1,y-8,x+6,y-2,'#6f8499',2);}
    }
    for(let i=0;i<o.level-1;i++){oval(-a-b+4+i*6,-h-2+i*3,3,3,wood);oval(-a-b+4+i*6,-h-2+i*3,2,2,sun);}
  }
  function market(p){
    const {line,oval,poly,rect}=p;
    for(const d of [-1,1]){rect(d*36-2,-30,5,32,wood);rect(d*36-2,-29,2,30,beam);}
    poly([[-41,0],[0,19],[41,0],[41,-12],[-41,-12]],wood);
    for(let i=0;i<5;i++)for(const d of [-1,1])line(0,3*i+4,d*40,3*i-15,d<0?beam:plank,2);
    for(let i=-4;i<=4;i++)for(let j=-2;j<2;j++){
      const x=i*7+j%2*2,y=-10-abs(i)*2+j*4;
      oval(x,y,4,4,wood);oval(x,y-1,3,3,['#f8443f','#ffd128','#8abb26'][Math.floor((i+4)/3)]);rect(x-1,y-3,2,1,paper);
    }
    for(let i=0;i<9;i++){
      const x=-45+i*10,c=i%2?'#fff5b4':'#e44137';
      poly([[x,-28],[x+10,-28],[x*.65+6.6,-53],[x*.65,-53]],c);
      rect(x,-28,10,4,c);oval(x+5,-24,5,3,i%2?beam:'#ac2c3b');
      line(x,-29,x+9,-29,i%2?paper:'#ff8060');
    }
    line(-31,-53,31,-53,wood,3);rect(-1,-67,2,14,bark);
    poly([[1,-67],[18,-63],[1,-59]],'#ff3c33');
  }
  function well(p,o){
    const {oval,rect,line,poly}=p;
    oval(0,0,17,8,wood);rect(-17,-12,35,13,'#6c686c');oval(0,-12,17,8,'#e1cc9a');
    oval(0,-12,13,6,'#216376');oval(0,-11,11,4,'#45e2d9');
    for(let i=-2;i<=2;i++)rect(i*6-2,-4-abs(i)*2,5,8,'#bc9d83');
    for(const d of [-1,1])rect(13*d-1,-31,4,26,wood);
    rect(-14,-25,30,3,plank);rect(3,-23,1,13,wood);
    poly([[0,-45],[-24,-30],[0,-23],[24,-30]],'#452239');
    for(let j=2;j>=0;j--){
      const a=j*7,b=(j+1)*7;
      for(const d of [-1,1]){
        poly([[a*d,-44+j*6],[b*d,-38+j*6],[0,-24+j],[0,-26+j]],d<0?'#d16056':'#953857');
        line(0,-44,d*b,-25,'#ea795a');
      }
    }
    line(-22,-29,0,-23,beam,2);line(0,-23,21,-29,plank,2);
    for(const j of [0,1,2])line(-6-j*5,-40+j*4,5+j*5,-40+j*4,'#e5825c');
    rect(3,-21,1,13,wood);rect(0,-15,8,6,oak);rect(0,-15,8,2,beam);rect(1,-10,7,1,wood);
    for(let i=1;i<o.level;i++)oval((i-1)*6,-29,2,2,sun);
  }
  function rock(p,x,y,s){
    const {poly,line}=p;
    poly([[x-s,y],[x-s,y-s*.6],[x-.4*s,y-1.6*s],[x+s*.5,y-s*1.5],[x+s,y-s*.4],[x+s,y],[x,y+.3*s]],'#514756');
    poly([[x-s+1,y-1],[x-s+1,y-s*.6],[x-.4*s,y-1.6*s],[x+.6*s,y-s*.9],[x+.2*s,y]],'#86818b');
    poly([[x-.8*s,y-s*.9],[x-.4*s,y-1.6*s],[x+s*.5,y-1.5*s],[x+.6*s,y-s*.9]],'#bcbab1');
    line(x-.4*s,y-1.6*s,x+.35*s,y-1.5*s,'#f4deae');
  }
  function animal(p,o,frame){
    const {rect,oval,line,poly}=p,f=frame===1?2:0,wake=frame===3&&o.stage==='fed';
    if(o.type==='cow'){
      line(11,-16,18,-15+f,wood,2);line(18,-15+f,20,-7+f,oak,2);oval(21,-6+f,2,2,edge);
      for(const x of [-10,-6,6,11]){rect(x,-9,4,10,wood);rect(x,-8,3,7,beam);}
      oval(5,-6,5,3,'#ea8284');
      oval(2,-13,15,10,edge);oval(2,-13,14,9,'#e5b678');oval(2,-15,14,7,paper);
      oval(1,-19,5,3,'#5e3b38');oval(12,-14,4,5,'#5e3b38');
      rect(-6,-19,3,12,'#d03627');oval(-6,-8,2,2,'#ffb11a');
      const y=-18+f;
      oval(-20,y-3,4,3,wood);oval(-3,y-3,5,3,wood);oval(-20,y-3,2,1,'#ff9979');
      poly([[-19,y-5],[-19,y-10],[-13,y-5]],sun);poly([[-5,y-5],[-4,y-10],[-10,y-5]],sun);
      oval(-12,y,9,8,wood);oval(-12,y,8,7,paper);oval(-8,y-3,4,4,wood);
      for(const i of [-16,-9]){rect(i,y-1,2,wake?1:3,edge);rect(i,y-2,1,1,paper);}
      oval(-13,y+4,7,4,wood);oval(-13,y+4,6,3,'#f49381');
      rect(-16,y+3,1,2,wood);rect(-10,y+3,1,2,wood);
    }else{
      for(const x of [-4,3]){rect(x,-5,2,7,bark);rect(x-1,0,3,1,plank);}
      oval(9,-12,4,5,oak);oval(0,-8,10,7,wood);oval(0,-9,9,6,paper);
      oval(2,-8+f,6,4,'#e5af60');oval(2,-9+f,6,3,'#ffe79d');
      const y=-15+f;
      for(let j=0;j<3;j++)oval(-9+j*3,y-5-Number(j===1),2,3,'#dc352f');
      oval(-6,y,5,5,paper);oval(-10,y+4,2,2,'#e93826');rect(-14,y+1,5,2,'#f99723');
      rect(-9,y-1,2,wake?1:2,edge);
    }
  }
  function person(p,h,frame,back,action){
    const {oval,rect,line,poly}=p,i=h.id,girl=i!==1,step=h.moving?[0,3,0,-3][frame]:0;
    const rise=abs(step)?-1:0,y=-22+rise+(h.working&&frame===2?2:0);
    const skin='#ffb06a',light='#ffcf91',hair=['#934429','#592f2f','#422649'][i],bright=['#df7331','#a94c27','#82425c'][i];
    const shirt=['#ec5142','#54a76c','#5071ae'][i],shine=['#ff8b57','#a5d049','#8ea8d5'][i];
    const pants=i===2?'#663756':'#2f4967',jeans=i===2?'#a9535d':'#4878a0';
    // Alternating heels, bent elbows and tool arcs follow the simulation.
    for(const d of [1,-1]){
      const x=d*3+step*d,lift=step*d<0?-2:0;
      line(d*3-2,-10,x-2,-5+lift,edge,5);
      line(d*3-1,-9,x-1,-5+lift,pants,3);rect(x-1,-7+lift,2,3,jeans);
      rect(x-3,-4+lift,6,5,edge);rect(x-2,-3+lift,4,2,oak);rect(x-2,-3+lift,2,1,beam);
    }
    if(girl)for(let k=0;k<4;k++){
      const u=7+round(2*sin(frame*pi/2+k)),v=y-2+k*4;
      oval(u,v,3,4,hair);oval(u-1,v-1,1,2,bright);if(k===2)rect(u-3,v,6,2,shirt);
    }
    rect(-6,y+5,13,12,edge);rect(-5,y+5,11,10,shirt);rect(-4,y+7,2,7,shine);
    rect(-5,y+13,11,4,pants);rect(-5,y+12,11,3,jeans);
    if(i===1){poly([[-6,y+6],[6,y+6],[-1,y+11]],'#fb5a39');rect(-5,y+13,11,2,wood);rect(-1,y+13,3,2,sun);}
    else{for(const x of [-4,3]){rect(x,y+6,2,8,pants);rect(x,y+10,1,1,sun);}rect(-2,y+11,5,4,pants);}
    for(const d of [-1,1]){
      const tool=h.working&&d===-1;
      const x=(tool?-12:d*7-step),v=tool?y+[9,2,13,15][frame]:y+13+step*d;
      line(d*5-2,y+7,x-2,v-2,edge,5);line(d*5-1,y+7,x-1,v-2,shirt,3);rect(d*5-1,y+7,3,2,shine);
      if(tool){
        const m=v-(frame<2?8:-6);
        line(x+3,v+2,x-6,m,wood,2);
        if(action==='water'||action==='tend'){
          rect(x-8,v-1,9,7,'#305971');rect(x-7,v,8,4,'#44afce');line(x-8,v+2,x-12,v,'#76cef1',2);
          for(let j=0;j<3;j++)rect(x-13-j,v+(j*4+frame*2)%12+1,1,2,'#a5f5ff');
        }else if(i===1||action==='feed'){
          oval(x-4,v-1,6,4,wood);oval(x-4,v-3,6,3,'#fdac28');rect(x-6,v-6,5,2,sun);
        }else{
          line(x-9,m+1,x-5,m-3,edge,4);line(x-9,m+1,x-5,m-3,'#bbd1cd',2);
        }
      }
      oval(x,v,2,2,wood);rect(x-1,v-1,3,3,light);
    }
    oval(0,y-1,9,9,edge);oval(0,y-2,8,8,hair);oval(-2,y-5,6,4,bright);
    if(!back){
      oval(-1,y+1,7,6,skin);oval(-2,y+1,6,5,light);oval(6,y+1,2,2,skin);
      for(const x of [-5,1]){
        rect(x,y-1,2,3,edge);rect(x,y-1,1,1,'#fffdf4');rect(x-1,y+3,3,1,'#f48662');
      }
      rect(-3,y+4,3,1,wood);rect(4,y-4,2,5,hair);
      for(let j=0;j<4;j++)oval(-6+j*3,y-5-(j%2),2,2,hair);
      if(i===1){rect(-6,y+5,9,2,hair);rect(-4,y+3,5,1,hair);}
    }
    if(i===0){
      oval(0,y-7,13,4,wood);oval(0,y-8,13,3,'#efaa36');
      oval(0,y-11,8,5,'#e89125');oval(-1,y-12,7,4,'#ffcf50');
      rect(-7,y-10,15,3,'#cf382f');rect(-8,y-7,16,1,sun);rect(-10,y-8,3,1,paper);rect(-5,y-15,7,1,paper);
      oval(7,y-10,2,2,paper);rect(7,y-11,1,2,plank);
    }else if(i===1){
      oval(0,y-8,9,5,edge);oval(0,y-9,8,4,'#346754');oval(-2,y-10,6,3,'#69a849');
      oval(-5,y-6,7,1,'#254a4c');rect(-10,y-7,10,1,turf[3]);
    }else{
      oval(5,y-11,5,5,hair);oval(4,y-13,3,2,bright);rect(1,y-10,7,2,'#f8704c');
      rect(-9,y-8,18,3,oak);
      if(!back)for(const x of [-5,2]){oval(x,y-7,3,3,beam);oval(x,y-7,2,2,'#226178');rect(x-1,y-8,2,1,'#9bfff1');}
    }
  }
  function plot(p,o,i){
    const {tile,rect,line,oval}=p;
    const wild=o.stage==='wild',pal=wild?['#587738','#95ba3d','#dac65c']:['#79382a','#a45630','#d78440'];
    tile(0,1,31,wood);tile(0,-1,31,pal[0]);tile(0,-2,28,pal[1]);
    for(let j=-1;j<2;j++){
      line(j*9-13,j*5-7,j*9+13,j*5+5,pal[0],3);
      line(j*9-13,j*5-8,j*9+13,j*5+4,pal[2],2);
    }
    for(let n=0;n<9;n++){
      const x=n%3-1,y=Math.floor(n/3)-1,u=(x-y)*10,v=(x+y)*5-1;
      if(wild){
        for(let j=-1;j<=1;j++)line(u,v,u+4*j,v-5+n%3,'#45763a',2);
        rect(u-1,v-5,2,3,turf[3]);if(n%3===0)oval(u,v,2,1,'#a3936f');
      }else if(o.stage!=='tilled')crop(p,u,v,o.crop,o.stage,i);
    }
  }
  function site(p,o){
    const a=o.type==='site'?51:26;
    p.tile(0,0,a,'#9d9844');p.tile(0,0,a-3,'#c7c858');
    for(let d=-1;d<=1;d+=2)for(let j=-1;j<=1;j+=2){
      p.line(a*d,0,0,j*a/2,'#eece77',2);
      p.rect(d*a-1,-6,3,7,oak);p.rect(-1,j*a/2-6,3,7,oak);
    }
    if(a>30){
      p.rect(-2,-22,5,22,wood);p.rect(-14,-29,29,20,wood);p.rect(-13,-28,27,17,beam);
      const c=roofs[o.build]?.[2]||plank;
      p.rect(-10,-20,11,7,paper);p.poly([[-12,-20],[0,-20],[-5,-26]],c);
      p.rect(-6,-17,3,4,oak);
    }
    const x=a>30?8:0,y=a>30?-19:-2;
    p.oval(x,y,6,6,'#557238');p.rect(x-1,y-4,3,9,paper);p.rect(x-4,y-1,9,3,paper);
  }
  function art(o,frame){
    const t=o.type,small=t==='plot'||t==='plotSite',trees=t==='tree';
    const k=frame%2;
    const id=[t,o.build||'',o.stage||'',o.level,o.crop||'',trees?(o.x+7*o.y)%4:0,t==='plot'?k:t==='cow'||t==='chicken'?frame:0].join('/');
    return sprite(id,small?72:164,small?60:164,small?38:118,p=>{
      if(t==='plot')plot(p,o,k);
      else if(t==='plotSite'||t==='site')site(p,o);
      else if(trees)tree(p,0,0,(o.x+7*o.y)%4,o.stage==='empty',true);
      else if(t==='rock'){
        if(o.stage!=='empty'){rock(p,3,0,11);rock(p,-7,4,7);}
        rock(p,11,4,5);rock(p,-1,6,3);
      }else if(t==='cow'||t==='chicken')animal(p,o,frame);
      else if(t==='market')market(p);
      else if(t==='well')well(p,o);
      else if(t==='chest'){
        p.oval(0,-13,12,6,wood);p.rect(-12,-13,25,14,wood);p.rect(-11,-9,23,8,plank);
        p.rect(-10,-14,21,4,o.stage==='ready'?beam:edge);
        for(const x of [-9,7])p.rect(x,-15,3,14,sun);
        p.rect(-2,-11,5,6,edge);p.rect(-1,-10,3,3,sun);
      }else building(p,o);
    });
  }
  // Positions are relative to the owner's 15×15 yard so local orders, paths
  // and saves keep their original coordinates, including when a guest joins.
  function offset(slot,owner){
    const dx=(slot%5-owner%5)*18,dy=(Math.floor(slot/5)-Math.floor(owner/5))*18;
    return {dx,dy,x:(dx-dy)*32,y:(dx+dy)*16};
  }
  function frameTown(cv,camera){
    const W=cv.width||1,H=cv.height||1,z=clamp(camera.zoom||1,.23,2.6);
    const scale=camera.overview?min(W/5350,H/3340):max(W/1040,H/740,min(W/620,H/398))*z;
    const w=round(W/scale),a=offset(0,camera.owner);
    // Steeper projection makes the map targets easier to tap on portrait phones.
    const h=round(H/scale/(camera.overview?clamp(H/W,1,1.9):1));
    const [sx,sy]=camera.overview?pos(43+a.dx,34+a.dy):pos(camera.x??7,camera.y??7);
    return {w,h,ox:round(w*.5-sx),oy:round(h*.5-sy+(camera.overview?0:18))};
  }
  const landscapes=new WeakMap();
  function island(scene){
    const key=scene.style;
    if(!landscapes.has(key)){
      const buffer=pixels(1040,590,520,264);
      landscapes.set(key,window.FarmIslands.terrain(buffer,scene.model.grid,key,pos,fence,channel));
    }
    return landscapes.get(key);
  }
  function wind(c,s,t){
    const snow=s.id===5||s.id===10,leaf=[1,4,13,16,19].includes(s.id);
    if(!snow&&!leaf&&![7,14,17].includes(s.id))return;
    c.save();
    for(let i=0;i<16;i++){
      const n=i*171+s.id*7,u=n%672-336,ry=248-abs(u)*.5;
      const phase=(n*.071+t*(snow?.17:.11))%1;
      const x=round(u+17*sin(n+t*1.6)+phase*44),y=round((phase*2-1)*ry);
      c.globalAlpha=sin(pi*phase)*.91;c.fillStyle=leaf?s.bloom:snow?'#ffffff':sun;
      c.fillRect(x,y,leaf?5:3,2);
      c.fillStyle=snow?paper:s.light;c.fillRect(x+(leaf?3:1),y-1,2,4);
    }
    c.restore();
  }
  function lake(c,ox,oy,w,h,t){
    const waves=sprite('ripples',512,384,192,p=>{
      const r=random(1525);p.rect(-256,-192,512,384,'#38a7ac');
      for(let i=0;i<220;i++){
        const x=r(512)-256,y=r(384)-192;
        p.oval(x,y,r(32)+3,r(5)+1,['#35a1ac','#3babaa','#3eb3b1'][i%3]);
        if(i%3===0)p.rect(x,y,5+r(14),1,i%2?'#7de1c7':'#6bcbc4');
      }
      for(let i=0;i<6;i++){
        const x=r(472)-236,y=r(340)-170;
        p.oval(x,y,8,4,'#247263');p.oval(x,y-2,8,4,'#72b94f');p.oval(x-3,y-3,3,1,'#b7dd56');
        if(i%2===0){p.rect(x-2,y-7,5,4,'#ff8480');p.rect(x-1,y-9,3,3,paper);}
      }
    });
    for(let x=Math.floor(-ox/512)*512;x<w-ox;x+=512)for(let y=Math.floor(-oy/384)*384;y<h-oy;y+=384){
      stamp(c,waves,x+256,y+192);
      c.fillStyle='#a1f6df';
      const k=round(9*sin(t*1.6+x+y));
      c.fillRect(x+113+k,y+100,8,2);c.fillRect(x+123+k,y+97,4,1);
    }
  }
  function archipelago(c,town,view,t){
    const {w,h,ox,oy}=view,decor=window.FarmDecor;
    lake(c,ox,oy,w,h,t);
    const visible=[];
    for(const scene of town.scenes){
      const {x,y}=offset(scene.slot,town.slot);
      if(x+ox<-536||x+ox>w+536||y+oy<-330||y+oy>h+351)continue;
      visible.push({scene,x,y});
    }
    visible.sort((a,b)=>a.y-b.y);
    for(const {scene,x,y} of visible)stamp(c,island(scene).sprite,x,y);
    for(const {scene,x,y} of visible){
      if(scene.slot%5!==4)decor.bridge(c,x+288+96,y+144-48,0);
      if(scene.slot<15)decor.bridge(c,x-288-64,y+144-32,1);
    }
    for(const {scene,x,y} of visible){
      if(scene.slot===town.slot)continue;
      c.save();c.translate(x,y);
      const time=t?t+scene.slot*.42:0;
      for(const entry of entries(scene.model,time,scene.style)){
        const {obj:o,x:u,y:v,hero,s,flip}=entry;
        if(x+u+ox<-95||x+u+ox>w+95||y+v+oy<-60||y+v+oy>h+126)continue;
        if(hero){
          shadow(c,u,v+1,11,5);stamp(c,decor.variant(s,scene.style.id,'hero'),u,v,1,flip);
          continue;
        }
        if(!o.type.startsWith('plot')&&o.type!=='site')shadow(c,u+3,v+2,o.w>1?40:14,o.w>1?17:6);
        const house=o.type==='house';
        const faded=scene.online&&abs(scene.hero.x-o.x)<3&&abs(scene.hero.y-o.y)<3&&s.opaque(...heroDiff(scene.hero,u,v,scene.style));
        stamp(c,s,u,v,faded?.5:1);
        if(house&&!scene.online)decor.home(c,u,v,time);
        if(o.type==='mill')stamp(c,blades(time),u-18,v-53);
        if(scene.site===o)decor.site(c,u,v,scene.progress,time,scene.slot);
      }
      if(t&&w<2700)wind(c,scene.style,t);
      c.restore();
    }
    return visible;
  }
  function heroDiff(hero,x,y,style){
    const [u,v]=locate(style,hero.x,hero.y);return [u-x,v-y-17];
  }
  function signs(ctx,visible,town,v,wide,now,motion,ownNeed){
    const cv=ctx.canvas,r=cv.width/v.w,px=cv.width/(cv.clientWidth||cv.width),small=(cv.clientWidth||cv.width)<650;
    const compact=wide&&small||r/px<.15;
    ctx.save();ctx.scale(px,px);ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';
    function tag(x,y,label,bg,border,fg,sz,need=false){
      ctx.font='800 '+sz+'px "Trebuchet MS",sans-serif';
      const extra=need?sz+4:0,width=round(ctx.measureText(label).width)+14+extra,h=sz+9;
      x=round(x);y=round(y);
      ctx.fillStyle='#28202bc9';ctx.fillRect(x-width/2-2,y-h/2-2,width+4,h+5);
      ctx.fillStyle=border;ctx.fillRect(x-width/2-1,y-h/2-1,width+2,h+2);
      ctx.fillStyle=bg;ctx.fillRect(x-width/2,y-h/2,width,h);
      if(need)ctx.drawImage(item('heart').el,round(x-width/2)+3,round(y-extra/2),extra,extra);
      ctx.fillStyle=fg;ctx.fillText(label,x+extra/2,y+.5);
    }
    for(const {scene,x,y} of visible){
      const {slot,online,player}=scene,mine=slot===town.slot;
      const need=industry&&(mine?ownNeed:scene.model.eco?.need);
      const X=round((x+v.ox)*r/px),Y=round((y+v.oy)*cv.height/v.h/px),z=r/px;
      const marker=wide||z<.42;
      const name=mine?'Вы':compact?String(slot+1):scene.name;
      const ring=mine?sun:scene.site&&marker?'#ffbf3b':!online?'#d1ceff':player?'#84fbff':'#bafd88';
      const bg=mine?'#a4461c':scene.site&&marker?'#834a18':!online?'#44406c':player?'#154f74':'#1e543b';
      if(marker){
        tag(X,Y-(compact?0:132*z),name+(!mine&&!online&&!compact?' · zZ':''),bg,ring,'#fffada',compact?10:12,need);
        if(!compact&&!mine&&online){
          const [u,q]=locate(scene.style,scene.hero.x,scene.hero.y);
          const ax=round(X+u*z),ay=max(round(Y-132*z)+17,round(Y+(q-16)*z));
          ctx.fillStyle='#153629';ctx.fillRect(ax-4,ay-4,8,8);
          ctx.fillStyle=scene.site?'#ffd337':ring;ctx.fillRect(ax-3,ay-3,6,6);
        }
        continue;
      }
      if(mine)continue;
      if(online){
        const [u,q]=locate(scene.style,scene.hero.x,scene.hero.y);
        tag(X+u*z,Y+(q-51)*z,name,bg,ring,'#fffdeb',12,need);
      }else{
        const [u,q]=locate(scene.style,7,2.5);
        tag(X+u*z,Y+(q-103)*z,name+' · дома',bg,ring,'#fffdeb',12,need);
      }
      if(scene.finished?.obj&&motion){
        const f=scene.finished,k=(now-f.time)/1800;
        if(k>=0&&k<1){
          const [u,q]=locate(scene.style,f.obj.x+(f.obj.w-1)/2,f.obj.y+(f.obj.h-1)/2);
          ctx.globalAlpha=min(1,(1-k)*3);
          tag(X+u*z,Y+(q-70-k*32)*z,'Построено!',wood,sun,paper,12);
          ctx.globalAlpha=1;
        }
      }
    }
    ctx.restore();
  }
  function view(cv,camera={}){
    if(Number.isInteger(camera.owner))return frameTown(cv,camera);
    const W=cv.width||1,H=cv.height||1,z=clamp(camera.zoom||1,.45,2.6);
    const scale=max(W/1640,H/1050,max(W/1040,H/740,min(W/620,H/398))*z);
    const w=max(1,round(W/scale)),h=max(1,round(H/scale));
    const [sx,sy]=pos(camera.x??7,camera.y??7);
    return {w,h,ox:clamp(round(w*.5-sx),w-832,832),oy:clamp(round(h*.5-sy+18),h-552,552)};
  }
  function world(cv,camera,x,y){
    const {w,h,ox,oy}=view(cv,camera),r=cv.getBoundingClientRect();
    return [w*((x-r.left)/(r.width||1))-ox,h*((y-r.top)/(r.height||1))-oy];
  }
  function shift(cam,a,b){
    if(Number.isInteger(cam.owner)){
      const home=offset(0,cam.owner);
      cam.x=clamp(cam.x+a,home.dx,home.dx+86);cam.y=clamp(cam.y+b,home.dy,home.dy+68);
      return cam;
    }
    cam.x=clamp((cam.x??7)+a,0,14);cam.y=clamp((cam.y??7)+b,0,14);
    return cam;
  }
  function pan(cv,cam,dx,dy){
    const r=cv.getBoundingClientRect(),{w,h}=view(cv,cam);
    const x=dx*w/(r.width||1),y=dy*h/(r.height||1);
    return shift(cam,-x/64-y/32,x/64-y/32);
  }
  function zoom(cv,cam,z,x,y){
    if(!Number.isFinite(z))return cam;
    if(x===undefined||y===undefined){cam.zoom=clamp(z,Number.isInteger(cam.owner)?.23:.45,2.6);return cam;}
    const [a,b]=coords(...world(cv,cam,x,y));
    cam.zoom=clamp(z,Number.isInteger(cam.owner)?.23:.45,2.6);
    const [u,v]=coords(...world(cv,cam,x,y));
    return shift(cam,a-u,b-v);
  }
  function portrait(hero,frame=0,back=false){
    const f=hero.moving||hero.working?frame:0,tool=hero.task?.code||'';
    const id=['hero',hero.id,+!!hero.moving,+!!hero.working,back,f,hero.working?tool:''].join('/');
    return sprite(id,64,52,45,p=>person(p,hero,f,back,tool));
  }
  function entries(g,t,style){
    const list=[];
    for(const obj of g.objects){
      const [x,y]=locate(style,obj.x+(obj.w-1)/2,obj.y+(obj.h-1)/2);
      const frame=Math.floor(2.4*t+obj.x*.7+obj.y)%4;
      let s;
      const facility=industry&&(obj.type==='tree'||obj.type==='rock')&&window.FarmEco?.facility(g,obj);
      if(facility)s=facilitySprite(facility);
      else if(style&&obj.type==='tree'&&obj.stage!=='empty'){
        const variant=(style.seed+obj.x+7*obj.y)%4;
        s=sprite('grove/'+style.id+'/'+variant,84,86,73,p=>window.FarmGroves.paint(p,style.id,variant));
      }else{
        s=art(obj,frame);
        if(style)s=window.FarmDecor.variant(s,style.id,obj.type);
      }
      list.push({x,y,obj,s,facility,depth:y+(obj.type==='site'||obj.type.startsWith('plot')?-18:0)});
    }
    for(const hero of g.heroes){
      const [u,v]=locate(style,hero.x,hero.y),x=round(u),y=round(v);
      const flip=hero.dx>hero.dy,back=hero.dx+hero.dy<0;
      const s=portrait(hero,Math.floor(t*9)%4,back);
      list.push({x,y,hero,s,depth:y+1,flip});
    }
    return list.sort((a,b)=>a.depth-b.depth);
  }
  function pick(cv,g,cx,cy,cam={}){
    const [x,y]=world(cv,cam,cx,cy),[a,b]=coords(x,y);
    if(Number.isInteger(cam.owner)){
      const start=offset(0,cam.owner);
      const col=round((a-start.dx-7)/18),row=round((b-start.dy-7)/18);
      if(col<0||col>4||row<0||row>3)return null;
      const slot=Math.max(0,col+row*5);
      if(slot!==cam.owner||cam.overview||cam.zoom<.37)return {slot};
    }
    const last=views.get(cv);
    const style=last?.game===g?last.style:null;
    const [localX,localY]=style?coords(...window.FarmIslands.project(style,x,y,true)):[a,b];
    const list=last?.game===g?last.list:entries(g,0);
    for(let i=list.length-1;i>=0;i--){
      const k=list[i];
      if(!k.hero)continue;
      if(k.s.opaque(k.flip?k.x-x:x-k.x,y-k.y)||abs(x-k.x)<8&&y<=k.y+2&&y>k.y-22)
        return {x:round(k.hero.x),y:round(k.hero.y),hero:k.hero.id};
    }
    for(let i=list.length-1;i>=0;i--){
      const {x:u,y:v,s,obj}=list[i];if(!obj||!s.opaque(x-u,y-v))continue;
      return {x:clamp(round(localX),obj.x,obj.x+obj.w-1),y:clamp(round(localY),obj.y,obj.y+obj.h-1),id:obj.id};
    }
    if(localX<-.5||localY<-.5||localX>=14.5||localY>=14.5)return null;
    const u=max(0,round(localX)),v=max(0,round(localY)),o=g.objects.find(k=>u>=k.x&&v>=k.y&&u<k.x+k.w&&v<k.y+k.h);
    return o?{x:u,y:v,id:o.id}:{x:u,y:v};
  }
  function blades(t){
    const n=Math.floor(t*6)%20;
    return sprite('rotor'+n,88,88,44,p=>{
      for(let j=0;j<4;j++){
        const a=pi*(j/2+n/40),u=cos(a),v=sin(a);
        const point=(r,w)=>[r*u-w*v,r*v+w*u];
        p.line(0,0,...point(37,0),wood,3);
        p.poly([point(10,0),point(39,0),point(39,9),point(10,9)],paper);
        p.line(...point(10,9),...point(39,9),oak);
        for(let l=10;l<=39;l+=7)p.line(...point(l,0),...point(l,9),beam);
      }
      p.oval(0,0,5,5,wood);p.oval(0,0,3,3,plank);p.oval(-1,-1,1,1,sun);
    });
  }
  function badge(c,x,y,k){
    const s=sprite('bubble.'+k,22,25,11,p=>{
      p.poly([[-4,8],[4,8],[0,13]],wood);p.oval(0,0,10,10,wood);p.oval(0,-1,9,9,k==='egg'||k==='milk'?'#317d7a':paper);
      if(k==='!'){p.rect(-2,-7,4,8,'#de4a28');p.rect(-2,3,4,3,'#de4a28');}
      if(k==='water'){p.oval(0,1,4,4,'#2397d4');p.poly([[-4,1],[0,-7],[4,1]],'#2397d4');p.rect(-2,0,2,2,paper);}
    });
    stamp(c,s,x,y);
    if(k!=='!'&&k!=='water')c.drawImage(item(k).el,x-7,y-8,14,14);
  }
  function bar(c,x,y,f){
    c.fillStyle=edge;c.fillRect(x-13,y-1,26,5);
    c.fillStyle='#abfb54';c.fillRect(x-12,y,round(24*clamp(f,0,1)),2);
  }
  function draw(ctx,g,timeMs=0,options={}){
    const cv=ctx.canvas,{camera={},hover,selected=g.selected}=options;
    const fx=options.effects!==false&&options.quality!=='eco',t=options.motion===false?0:timeMs/1000;
    const v=view(cv,camera),{w,h,ox,oy}=v,town=options.town;
    // Very wide views are rasterized at screen resolution, never at the size of the whole world.
    const W=town?min(w,cv.width):w,H=town?min(h,cv.height):h;
    let frame=views.get(cv);
    if(!frame||frame.el.width!==W||frame.el.height!==H){
      const el=canvas(W,H);frame={el,c:el.getContext('2d')};views.set(cv,frame);
    }
    const {c}=frame;
    c.imageSmoothingEnabled=w>W;c.setTransform(W/w,0,0,H/h,ox*W/w,oy*H/h);
    c.fillStyle='#5eab66';c.fillRect(-ox,-oy,w,h);
    const home=town?.scenes[town.slot];
    const landArt=town?island(home):land(g);
    const visible=town?archipelago(c,town,v,t):null;
    if(!town)stamp(c,landArt.sprite,0,0);
    if(fx){
      for(const [x,y] of landArt.water){
        c.fillStyle='#bcffff';
        c.fillRect(x-6+round(8*sin(t*1.7+x)),y+1,6,1);
        c.fillRect(x-12+round(5*cos(t*2+y)),y-4,4,1);
      }
      for(const {u,v,d,cascades} of landArt.falls){
        c.fillStyle=paper;
        if(cascades){
          for(let j=0;j<cascades.length;j+=2){
            const {x,y,len}=cascades[j];
            c.fillRect(x,y+Math.floor((t*42+j*17)%(len-3)),1,4);
          }
        }else for(let j=0;j<14;j++)c.fillRect(u+(j*2+2)*d,v+14-j+Math.floor((t*42+j*17)%47),1,4);
      }
    }
    const list=entries(g,t,home?.style);frame.list=list;frame.game=g;frame.style=home?.style;
    const heroes=list.filter(k=>k.hero),focus=heroes.find(k=>k.hero.id===selected)?.hero;
    const glow=(x,y,n=32,target=false)=>{
      stamp(c,sprite('sel'+n+target,n*2+8,n+8,n/2+4,p=>{
        for(const a of [-1,1])for(const b of [-1,1])p.line(a*n,0,0,b*n/2,target?sun:paper,2);
      }),x,y);
    };
    function tileBorder(cell,target){
      const [x,y]=pos(cell.x,cell.y),n=target?30:32;
      if(!home)return glow(x,y,n,target);
      c.fillStyle=target?sun:paper;
      for(let i=0;i<n;i++)for(const a of [-1,1])for(const b of [-1,1]){
        const [u,v]=window.FarmIslands.project(home.style,x+a*i,y+b*(n-i)/2);
        c.fillRect(round(u),round(v),2,2);
      }
    }
    if(hover&&!hover.id)tileBorder(hover,false);
    if(focus?.target&&!focus.target.id)tileBorder(focus.target,true);
    if(focus?.path?.length){
      c.fillStyle=paper;
      for(const point of focus.path){const [x,y]=locate(home?.style,point.x,point.y);c.fillRect(x-1,y-1,3,3);}
    }
    for(const k of list){
      const {obj:o,x,y,hero}=k;
      if(hero){shadow(c,x,y+1,10,4);continue;}
      if(o.type.startsWith('plot')||o.type==='site')continue;
      const n=o.w>1?o.w*21:o.type==='chicken'?10:17;
      shadow(c,x+3,y+1,n,Math.floor(n*.46),.25);
      if(!k.facility&&o.type==='tree'&&o.stage!=='empty')shadow(c,x+10,y-4,23,10,.18);
    }
    const indicators=[];
    for(const k of list){
      const {obj:o,x,y,hero,s,flip}=k;
      if(x+ox<-100||x+ox>w+100||y+oy<-80||y+oy>h+140)continue;
      if(hero){
        if(hero.id===selected){
          stamp(c,sprite('heroRing',36,22,11,p=>{
            for(let i=0;i<64;i++){
              const a=i/32*pi;p.rect(cos(a)*14-1,sin(a)*6,2,2,paper);
            }
          }),x,y);
        }
        stamp(c,s,x,y,1,flip);
        if(camera.overview)continue;
        if(hero.working)indicators.push(()=>bar(c,x,y-43,hero.progress));
        else if(hero.id===selected)indicators.push(()=>{
          const yy=y-49+round(sin(t*4)*2);
          stamp(c,sprite('pointer',22,16,6,p=>{
            p.poly([[-9,-3],[10,-3],[0,8]],edge);
            p.poly([[-7,-2],[8,-2],[0,6]],paper);
            p.poly([[-5,-1],[6,-1],[0,4]],'#ec3133');
          }),x,yy);
        });
        continue;
      }
      const active=hover?.id===o.id,target=focus?.target?.id===o.id;
      const faded=heroes.some(a=>a.y<y&&s.opaque(a.x-x,a.y-y-17));
      stamp(c,s,x,y,faded?.43:1);
      const key=k.facility||o.type;
      if(key==='mill')stamp(c,blades(t),x-18,y-53,faded?.43:1);
      if(fx&&(key==='house'||key==='bakery'||key==='workshop')){
        const h=key==='house'?80:66;
        for(let j=0;j<3;j++){
          const r=(t*.36+j/3)%1;
          const smoke=sprite('steam',20,16,8,p=>{p.oval(0,0,7,5,paper);p.oval(4,-3,4,3,paper);});
          stamp(c,smoke,x+22+r*14,y-h-25*r,.55*(1-r));
        }
      }
      if(camera.overview)continue;
      const bob=round(1.5*sin(t*3+x));
      if(key==='cow'||key==='chicken'){
        if(o.stage==='fed')bar(c,x,y+5,o.progress);
        else badge(c,x,y-(key==='cow'?41:35)+bob,o.stage==='hungry'?'!':key==='cow'?'milk':'egg');
      }
      if(key==='plot'&&o.stage==='seed')badge(c,x,y-21+bob,'water');
      if(key==='plot'&&o.stage==='growing')bar(c,x,y+7,o.progress);
      if(fx&&(key==='plot'&&o.stage==='ripe'||key==='chest'&&o.stage==='ready')){
        for(let j=0;j<3;j++){
          const r=round(2*(1+sin(t*3+j*2)));
          c.fillStyle=paper;c.fillRect(x+j*12-13-r,y-18-j*3,2*r+1,1);c.fillRect(x+j*12-13,y-18-j*3-r,1,2*r+1);
        }
      }
      const batch=g.production?.find(a=>a.building===key);
      if(batch){
        const top=k.facility?y-53:y-80;
        badge(c,x,top,batch.key);bar(c,x,top+15,1-batch.remaining/batch.seconds);
      }
      if(key==='mine'||key==='lodge'){
        if(g.eco.stopped===key)badge(c,x+(batch?21:0),y-55+bob,'!');
        else bar(c,x,y+12,g.eco[key]/20);
      }
      if(active||target)glow(x,y,(o.w+o.h)*16,target);
    }
    if(t&&fx&&home&&w<2700)wind(c,home.style,t);
    if(t&&fx&&g.eco?.weather&&w<2700)industry?.weather(c,g.eco.weather,t);
    const day=(g.dayTime||0)/(g.dayLength||120);
    if(day>.52){
      const evening=clamp((day-.52)*7,0,1)*(1-clamp((day-.92)*12.5,0,1));
      c.fillStyle=day<.68?'#ba5828':'#2a236c';c.globalAlpha=evening*(day<.68?.14:.29);
      c.fillRect(-ox,-oy,w,h);c.globalAlpha=1;
      if(fx&&day>=.68)for(let i=0;i<54;i++){
        c.globalAlpha=.5+.4*sin(i+t*2);c.fillStyle=sun;
        c.fillRect(round((i*73%842)-420+4*sin(t+i)),round((i*47%441)-221+5*sin(t*1.2+i)),2,2);
      }
      c.globalAlpha=1;
    }
    for(const fn of indicators)fn();
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(frame.el,0,0,cv.width,cv.height);
    if(visible)signs(ctx,visible,town,v,camera.overview,timeMs,fx,g.eco?.need);
    if(!camera.overview&&fx&&g.fx?.length){
      ctx.font='bold '+max(12,round(10*cv.width/w))+'px sans-serif';
      ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=max(3,round(2*cv.width/w));
      ctx.strokeStyle=edge;ctx.fillStyle=paper;
      for(const f of g.fx){
        if(!f.text)continue;
        const [u,v]=locate(home?.style,f.x,f.y),k=clamp(f.age/f.duration,0,1);
        const x=round((u+ox)*cv.width/w),y=round((v+oy-30-28*k)*cv.height/h);
        ctx.globalAlpha=min(1,(1-k)*3);
        ctx.strokeText(f.text,x,y);ctx.fillText(f.text,x,y);
      }
    }
    ctx.restore();
  }
  function icon(ctx,key,themeId){
    const {width:w,height:h}=ctx.canvas;
    let s,crop;
    if(/^hero[0-2]$/.test(key)){
      s=portrait({id:Number(key.at(-1))});crop=[16,5,32,32];
    }else if(industry?.buildings.has(key)){
      s=facilitySprite(key);
      const r=key==='tower'?80:key==='hospital'?68:key==='dam'||key==='loom'?54:60;
      crop=[s.cx-r/2,s.cy+14-r,r,r];
    }else if(roofs[key]||key==='plot'||key==='market'){
      s=art({type:key,level:1,stage:'ripe',crop:'wheat'},0);
      if(Number.isInteger(themeId))s=window.FarmDecor.variant(s,themeId,key);
      const r=key==='plot'?64:key==='well'?56:key==='house'?138:key==='mill'?108:104;
      const cy=key==='plot'?-5:key==='well'?-18:key==='house'?-26:-24;
      crop=[s.cx-r/2,s.cy+cy-r/2,r,r];
    }else{s=item(key);crop=[0,0,28,28];}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(s.el,...crop,0,0,w,h);
    if(key==='mill')ctx.drawImage(blades(0).el,-8*w/108,-19*h/108,88*w/108,88*h/108);
    ctx.restore();
  }
  return {draw,icon,pick,pan,zoom,offset};
})();
