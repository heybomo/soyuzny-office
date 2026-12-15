// 64×32 logical pixels per tile, the same projection as Три двора.
// Static surfaces and movable occluders are cached independently.
window.OfficeArt = (() => {
  'use strict';
  const round=Math.round, N=16, project=(x,y)=>[(x-y)*32,(x+y)*16];
  const shade='#30324e', ink='#22223e', ice='#cde8ff', blue='#0077ff', cyan='#24f1ff', white='#fffbee',
        wood=['#ffda96','#cf824d','#f2a968'],navy=['#57648a','#24304a','#394463'],steel=['#eaf6ff','#7791b5','#a0bad3'];
  const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
  let seed=298, c;
  const rnd=(n)=>{seed=1664525*seed+1013904223>>>0;return Math.floor(n*seed/4294967296)};
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
  function line(a,b,col,w=1){
    const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.abs(dx),Math.abs(dy));
    for(let i=0;i<=n;i++)rect(a[0]+i*dx/n,a[1]+i*dy/n,w,w,col)
  }
  function poly(p,col){
    const min=Math.min(...p.map(a=>a[1])),max=Math.max(...p.map(a=>a[1]));
    for(let y=Math.floor(min);y<max;y++){
      const xx=[];let a=p.at(-1);
      for(const b of p){
        if((a[1]>y+.5)!==(b[1]>y+.5))xx.push(a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1]));
        a=b;
      }
      if(xx.length>1){let l=round(Math.min(...xx));rect(l,y,round(Math.max(...xx))-l,1,col)}
    }
  }
  function oval(x,y,w,h,col){
    for(let y1=-h;y1<=h;y1++){let t=round(w*Math.sqrt(1-(y1/(h+.25))**2));rect(x-t,y+y1,t*2+1,1,col)}
  }
  const p=(a,b,h=0)=>[a-b,(a+b)/2-h];
  const plane=(a,b,w,d,z,col)=>poly([p(a,b,z),p(a+w,b,z),p(a+w,b+d,z),p(a,b+d,z)],col);
  function box(a,b,w,d,z,h,colors){
    const [top,l,r]=colors,A=a+w,B=b+d,t=z+h;
    poly([p(a,B,z),p(A,B,z),p(A,B,t),p(a,B,t)],l);
    poly([p(A,b,z),p(A,B,z),p(A,B,t),p(A,b,t)],r);
    plane(a,b,w,d,t,top)
  }
  function logo(x,y,r,bg,fg=white){
    oval(x,y,r,r,fg);oval(x,y,Math.ceil(r*.21),Math.ceil(r*.21),bg);rect(x,y,r+1,1,bg)
  }
  const glyphs={
    'С':'01111/10000/10000/10000/10000/10000/01111','О':'01110/10001/10001/10001/10001/10001/01110',
    'Ю':'100110/101001/101001/111001/101001/101001/100110','З':'11110/00001/00001/01110/00001/00001/11110',
    'Н':'10001/10001/10001/11111/10001/10001/10001','Ы':'100001/100001/100001/111001/100101/100101/111001',
    'Й':'01010/00100/10001/10011/10101/11001/10001','(':'001/010/100/100/100/010/001',')':'100/010/001/001/001/010/100',
    'Э':'11110/00001/00001/01111/00001/00001/11110','Ф':'00100/01110/10101/10101/01110/00100/00100','И':'10001/10001/10011/10101/11001/10001/10001','Р':'11110/10001/10001/11110/10000/10000/10000',
    '0':'01110/10001/10011/10101/11001/10001/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/10001/00001/00010/00100/01000/11111','4':'00010/00110/01010/10010/11111/00010/00010'
  };
  function letters(word,x,y,slant=0,n=1,col=white){
    let u=0;
    for(const ch of word){
      const rows=glyphs[ch].split('/');
      rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='1')for(let k=0;k<n;k++){
        const a=u+i*n+k;
        rect(x+a,y+j*n+a*slant,1,n,'()'.includes(ch)?cyan:col)
      }}));u+=(rows[0].length+1)*n
    }
  }
  function flat(x,y,w,d,z,color){plane((x-.5)*32,(y-.5)*32,w*32,d*32,z,color)}
  function ground(){
    const a=surface(1120,680);c=a.getContext('2d');c.translate(560,128);
    // Suspended studio plinth and radio-blue strip lighting.
    box(-18,-18,516,516,-23,14,['#787692','#383d66','#505483']);
    box(-18,-18,516,516,-10,3,['#86faff','#30bddd',cyan]);
    box(-18,-18,516,516,-7,7,['#e2edf1','#585581','#7b80ac']);
    for(let x=0;x<N;x++)for(let y=0;y<N;y++){
      const studio=x<=5&&y<=5,edit=x>9&&y<6,cafe=x<5&&y>9;
      const tones=studio?['#485799','#5061a2','#5264a7']:edit?['#8891bf','#8e97c4','#95a1ce']:cafe?['#f7bd78','#fac688','#ffd293']:['#edb681','#efbd8d','#f8cb99','#f7c392','#f4be8e'];
      flat(x,y,1,1,0,tones[0]);
      const u=x*32-16,v=y*32-16;
      if(studio||edit){
        plane(u,v,31,31,0,tones[1+rnd(2)]);
        plane(u,v,1,32,0,'#ffffff25');
        if(studio)plane(u+30,v+30,2,2,0,'#95c9ff')
      }else{
        for(let i=0;i<32;i+=8){
          const l=v+i;
          plane(u,l,32,7,0,tones[rnd(tones.length)]);
          plane(u,l,32,1,0,'#fff2c64f');
          if(rnd(2))plane(u+(y%2?7:22),l,1,7,0,'#8e47222d');
          for(let k=0;k<3;k++)plane(u+rnd(22),l+2+rnd(5),3+rnd(7),1,0,rnd(2)?'#fff5c345':'#ad643521')
        }
      }
    }
    function rug(x,y,w,d,col,edge){
      const u=32*x-16,v=32*y-16;
      for(const [b,t] of [[0,'#271b4940'],[1,col],[4,edge],[6,col]])plane(u+b,v+b,w*32-2*b,d*32-2*b,0,t);
      for(let i=9;i<w*32-10;i+=8)for(const z of [0,d*32-1])plane(u+i,v+z-1,2,3,0,edge)
    }
    rug(.3,10.3,4.1,5.25,'#57b0ac','#b7edcd');
    rug(10.3,10.5,4.8,4.75,'#bd6a7c','#ffc2a3');
    rug(6.3,6.45,3.8,3.75,'#6f91b8','#a7d7e5');
    // Glass walls with clerestory, distant city and sunbeams.
    function wall(dir,start,end,mode){
      const u=start*32,v=end*32;
      for(let x=u;x<v;x++){
        const k=x-u, y=x/2-16, X=dir*x;
        const strip=(z,h,col)=>rect(X,y-z-h,1,h,col);
        strip(0,89,dir===1?'#5979a0':'#6d8cb4');
        if(mode==='glass'){
          strip(10,73,'#83cef1');strip(11,46,'#afe7fa');strip(11,31,'#def7fa');
          const h=12+Math.sin(Math.floor(x/21)*2.1)*12;
          strip(11,h+6,'#a1cce3');
          if(x%21%5<3)for(let s=5;s<h+4;s+=6)strip(s+11,3,'#daeff1');
          if(x%64<3)strip(7,79,'#47567a');
          if(x%64===3)strip(7,79,white);
          if(x%64>3)for(let j=13;j<80;j++)if([1,2,3,8,9,10,11,12,13,14,15,16].includes((k+round(j/2))%64))strip(j,1,'#ffffff44');
          strip(62,2,'#7899b8');strip(61,1,white);strip(7,5,'#fff7e2');
          strip(1,6,'#9b95aa')
        }else if(mode==='tv'){
          strip(3,81,dir===1?'#14296b':'#203689');
          strip(13,62,dir===1?'#2046a1':'#2547a5');
          for(let j=14;j<75;j++){
            const l=((k+(j-44)**2*.012)%44+44)%44;
            if(l<17)strip(j,1,'#115cd3');else if(l<24)strip(j,1,'#3338b5');
          }
          if(x%48===1)strip(12,65,'#08195555');
          strip(10,2,cyan);strip(76,2,'#63cdff');strip(82,2,'#3470ee')
        }else{
          strip(5,79,dir===1?'#60537d':'#997ba3');strip(10,66,x%5?'#4c466a':'#383258');
          strip(7,2,'#eb95c2');strip(78,2,'#ffc2d4')
        }
        strip(0,2,'#36416d');strip(85,3,'#a8b8d7');strip(88,3,white);
      }
    }
    for(const dir of [-1,1]){wall(dir,0,6,'tv');wall(dir,6,11,'glass');wall(dir,11,16,dir===1?'sound':'glass')}
    // Backlit identity on set and a live, stepped skyline on the studio video wall.
    letters('(СОЮЗНЫЙ)',13,-67,.5,2);
    for(let x=12;x<171;x++){
      const y=x/2-16,X=-x;
      rect(X,y-68,1,46,'#172854');rect(X,y-66,1,42,'#4e86f1');
      rect(X,y-49,1,25,'#91eaff');rect(X,y-42,1,18,'#ffdea7');
      const h=5+round(Math.cos(Math.floor(x/12)*7.94)*5);
      rect(X,y-29-h,1,h+5,'#5654a6');
      if(x%4<2)rect(X,y-27-h,1,2,'#ffcd85')
    }
    oval(-118,-6,9,9,'#fff39b');
    for(let i=0;i<3;i++){const u=-64+i*6;rect(u,-89-4*i,5,20,'#304684')}
    for(const dir of [-1,1])for(const x of [0,190,351,507]){
      const y=x/2-18;rect(dir*x-3,y-88,7,90,'#363f67');rect(dir*x-2,y-87,3,88,'#899ab7');rect(dir*x-2,y-87,2,88,'#b4d2ec');rect(dir*x-3,y-90,7,3,white)
    }
    // Each bay of the control room carries a separate studio feed.
    for(let i=0;i<3;i++){
      const left=361+i*46;
      for(let j=0;j<42;j++){
        const x=left+j,y=x/2-89;
        rect(x,y,1,39,ink);rect(x,y+1,1,1,'#8796bf');
        if(j<3||j>38)continue;
        if(!i){
          const h=5+round(Math.sin(Math.floor(j/5)*17)*4);
          rect(x,y+4,1,29,'#80dfff');rect(x,y+17,1,14,'#ffc7ad');rect(x,y+29-h,1,h,'#4e4e9a')
        }else if(i===1){
          rect(x,y+4,1,28,blue);
          if(Math.abs(j-21)<12){const d=round(Math.sqrt(144-(j-21)**2));rect(x,y+18-d,1,2*d,white)}
          if(Math.abs(j-21)<3)rect(x,y+15,1,6,blue);
          if(j>21)rect(x,y+18,1,1,blue)
        }else{
          rect(x,y+4,1,29,['#dedfee','#f8db58','#22ddea','#44de8d','#fc7fac','#c34264','#7181d6'][Math.floor((j-3)/5.2)])
        }
        rect(x,y+29,1,5,'#18234a');if(j<13)rect(x,y+30,1,3,'#eb385b');else if(j%7)rect(x,y+31,1,1,white)
      }
    }
    // A wall clock, blinds and real cast shadows along the back of the set.
    oval(-302,89,17,17,'#414372');oval(-302,88,15,15,white);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(-303+Math.sin(a)*12,87+Math.cos(a)*12,2,2,shade)}
    line([-302,88],[-306,81],ink,2);line([-302,88],[-293,81],ink,2);rect(-303,87,3,3,'#f35257');
    for(let x=360;x<507;x++){rect(-x,x/2-99,1,5,'#5f6ea2');for(let i=0;i<3;i++)rect(-x,x/2-92+i*4,1,2,'#ceddec')}
    for(let i=0;i<3;i++){plane(-15,-15,506,3+i*2,0,'#1d224518');plane(-15,-15,3+i*2,506,0,'#1d224518')}
    for(let i=0;i<3;i++){
      const x=-80+i*11;
      rect(x,-39+i,10,2,white);rect(x+3,-41+i,6,3,white)
    }
    rect(-393,110,28,21,ink);rect(-392,111,26,19,blue);letters('24',-390,114,0,2);
    // Suspended lighting truss and a glowing tally light.
    for(const dir of [-1,1])for(const x of [42,138]){
      const u=dir*x,v=x/2-108;
      rect(u-2,v,4,11,ink);rect(u-9,v+7,18,8,shade);rect(u-7,v+13,14,4,white);
      poly([[u-6,v+17],[u+6,v+17],[u+29,v+82],[u-29,v+82]],'#cffbff16')
    }
    rect(-21,-98,42,18,ink);rect(-19,-96,38,14,'#dc2852');rect(-19,-96,38,2,'#ff8294');letters('ЭФИР',-11,-93);
    for(const [r,h,t] of [[101,50,ink],[101,49,'#243970'],[99,48,cyan],[99,48,'#294ac3'],[97,46,'#3984f8'],[92,43,ice],[89,42,'#5796ee']])
      oval(0, r===101&&t===ink?65:t===cyan?61:t==='#243970'?63:58,r,h,t);
    // Woven wool rug in the break room.
    for(let i=0;i<8;i++)for(let j=0;j<9;j++){
      const u=i*14+4,b=325+j*16;
      plane(u,b,6,6,0,'#9bdebe4a');plane(u+1,b+1,4,4,0,'#49a5a2')
    }
    // Soft pools of sunlight on the floor.
    for(let i=0;i<6;i++)plane(-15,185+i*48,135,40,0,'#fffee544');
    for(let i=0;i<4;i++)plane(185+i*39,-15,28,133,0,'#fff7c427');
    return a
  }
  function fern(small=false){
    const u=small?4:8, h=small?6:14;
    oval(0,0,u+1,3,'#2018404d');
    box(-u/2,-u/2,u,u,0,h,small?wood:steel);
    box(-u/2-1,-u/2-1,u+2,u+2,h-2,3,small?wood:steel);
    oval(0,-h,u-1,u/2-1,'#61404b');
    for(let i=0;i<18;i++){
      const x=rnd(4*u)-2*u,y=-h-4-rnd(3*u),d=small?2:4;
      line([0,-h],[x,y],'#2d6c5a');
      oval(x,y,d,d+1,'#1a5e5c');oval(x+1,y-2,d,d,['#349f73','#41b969','#84cf56','#afe45e'][rnd(4)]);
      rect(x-1,y-d,2,1,'#bde763')
    }
  }
  function display(x,y,type,w=26,h=17){
    const z=y-h;
    oval(x,y+5,7,2,shade);rect(x-2,y-2,5,8,ink);rect(x-1,y,1,6,'#888aa9');
    x-=w/2;rect(x-2,z-2,w+4,h+5,ink);rect(x-1,z-1,w+2,h+2,'#4d5977');rect(x,z,w,h,'#172d55');
    rect(x+w-4,y+1,2,1,cyan);
    if(type==='tv'){
      rect(x,z,w,h,blue);logo(x+w/2,z+h/2,5,blue)
    }else if(type==='cut'){
      rect(x+1,z+1,w/2,h/2,'#7864cd');rect(x+w/2+2,z+1,w/2-3,h/2,'#dea875');
      for(let j=0;j<3;j++)for(let i=1;i<w-3;i+=4)rect(x+i,y-3-j*3,3,2,['#ed94d4',cyan,'#b0e491'][rnd(3)]);
      rect(x+10,y-9,1,9,white)
    }else if(type==='sound'){
      for(let i=0;i<w-2;i+=2){const n=rnd(h-5);rect(x+i+1,y-1-n,1,n,'#37ebad');rect(x+i+1,y-2-n,1,1,'#ffb252')}
    }else{
      rect(x+1,z+1,w-2,h-2,ice);
      rect(x+1,z+1,w-2,3,blue);
      for(let i=6;i<h-1;i+=2)rect(x+3,z+i,3+rnd(w-8),1,'#7c93c8')
    }
  }
  function mug(x,y,col){
    rect(x+3,y-4,4,4,col);rect(x,y-5,5,6,col);rect(x,y-5,5,1,white);rect(x+1,y-4,3,1,'#996053');rect(x+4,y-3,1,4,'#81443a88')
  }
  function desk(type){
    const dark=['cut','sound'].includes(type),palette=dark?navy:wood;
    for(const j of [-19,11]){
      box(j,-9,8,19,0,20,steel);
      for(const z of [6,12,17]){plane(j,9,8,1,z,shade);plane(j+3,9,3,2,z-2,ice)}
    }
    box(-23,-12,46,24,17,3,dark?steel:navy);box(-24,-13,48,26,20,3,palette);
    plane(-23,12,46,1,23,dark?cyan:'#fff3ae');
    plane(-9,2,18,8,23,shade);for(let i=0;i<3;i++)plane(-8,3+i*2,15,1,23,'#8199ab');
    plane(12,5,3,4,23,white);
    display(5,-30,type,dark?32:25,17);
    if(!dark){plane(-21,-7,8,12,23,white);plane(-19,-6,5,1,23,'#528bdb');mug(-23,-27,'#f56553')}
    else for(let j=0;j<3;j++)for(let k=0;k<4;k++)rect(-19+k*3-j*2,-34+j+k*1.5,2,2,[cyan,'#da6382',white,'#ffe065'][rnd(4)])
  }
  function tripod(light){
    for(const [x,y] of [[11,2],[-12,2],[4,-6]]){
      line([0,-29],[x,y],ink,3);line([0,-27],[x,y],'#7483a1');rect(x-1,y-1,5,2,ink)
    }
    rect(-2,-32,5,14,ink);
    if(light){
      rect(-13,-49,26,20,ink);rect(-11,-47,22,16,'#a4edff');rect(-10,-46,20,14,'#fffde6');
      for(let i=0;i<5;i++)rect(-9+i*4,-45,1,12,'#ffecb3')
    }else{
      box(-9,-7,16,15,29,13,navy);box(-16,-4,9,8,31,9,['#333751',ink,'#505477']);
      box(-18,-7,3,14,29,13,navy);rect(6,-45,10,7,ink);rect(7,-44,8,5,blue);
      rect(-5,-52,10,5,ink);rect(-4,-51,8,3,'#ff4356');rect(-3,-34,5,3,white);
      line([4,-32],[14,-19],ink,2)
    }
  }
  function bookcase(){
    box(-19,-7,38,14,0,33,wood);
    for(let z=0;z<33;z+=11){
      for(let x=-18;x<17;x+=4){
        const h=7+rnd(4);
        const color=['#6c70c2','#f25563','#276792','#ffdf7b','#84b895','#df8050'][rnd(6)];
        box(x,5,3,3,z+1,h,[white,color,'#6f4054']);plane(x,8,3,1,z+3,white)
      }
    }
    box(-20,-8,40,16,33,2,wood)
  }
  function cushion(x,y,w,d,h,col){box(x,y,w,d,2,h,col);plane(x+1,y+1,w-2,1,h+2,'#fff6dd99')}
  function sofa(){
    const col=['#f79765','#b0444d','#d6534a'];
    cushion(-31,-13,62,26,9,col);cushion(-31,-13,62,6,24,col);
    for(let j of [-31,24])cushion(j,-7,7,21,15,col);
    for(let j of [-23,-7,9])cushion(j,-5,15,17,11,['#ffb575','#ce6148','#e9744f']);
    box(-22,-7,11,6,12,10,['#ffe391','#f9b548','#e28d3e']);box(11,-7,10,6,12,9,steel)
  }
  function coffee(){
    box(-20,-10,40,20,0,21,wood);box(-21,-11,42,22,21,3,steel);
    box(-10,-7,17,13,24,17,navy);rect(-11,-40,15,16,ink);rect(-10,-39,13,4,'#575b76');
    rect(-8,-38,3,2,'#97e874');rect(-4,-38,3,2,'#ea795a');rect(-6,-35,5,3,'#c8d6ed');mug(-7,-25,white);
    for(let i=0;i<3;i++)mug(13+i*3,-20-i*2,['#ffc98d','#ec684d',white][i])
  }
  function counter(){
    for(let i=7;i>=0;i--){
      const r=46-i;
      oval(0,-i,r,12,i===4?cyan:'#303872')
    }
    for(let i=5;i<23;i++)oval(0,-i,43,11,i===18?cyan:blue);
    oval(0,-23,47,13,'#c1d9ff');oval(0,-25,47,13,white);oval(0,-25,41,11,ice);
    logo(0,-3,6,blue);
    rect(-11,-27,23,4,'#7883a9');rect(-10,-31,20,7,'#4a5373');mug(21,-26,'#2a72d8');
    for(let i=0;i<2;i++){rect(-26+50*i,-33,1,8,shade);rect(-27+i*50,-34,3,4,ink)}
  }
  function vanity(){
    box(-20,-11,40,22,0,19,wood);box(-21,-12,42,24,19,2,steel);
    rect(-14,-63,38,38,'#864766');rect(-13,-62,36,36,'#ffb671');
    rect(-9,-59,28,30,'#85c5dc');rect(-8,-58,26,28,'#bde8f4');
    for(let i=0;i<5;i++)for(let j of [-11,21])oval(j,-59+7*i,2,2,white);
    for(let i=0;i<4;i++){line([-7+i,-48],[3+i,-58],white);oval(-6+i*7,-60,2,2,white)}
    for(let i=0;i<6;i++)rect(-19+i*4,-29+i*2,3,6,['#ed4872',white,'#723459'][i%3]);
    oval(9,-17,6,3,'#ea6986');oval(9,-18,4,2,'#ffd9a1')
  }
  function printer(){
    box(-13,-12,26,24,0,21,steel);box(-12,-11,24,22,21,6,navy);box(-13,-12,26,24,27,6,steel);box(-12,-11,24,22,33,2,navy);
    plane(-9,-6,14,10,35,white);rect(-9,-29,5,2,cyan);plane(-10,6,16,10,22,white)
  }
  function divider(){box(-31,-2,62,4,0,14,navy);box(-31,-2,62,4,14,16,['#ddffff','#b4edff8c','#654277']);box(-32,-2,64,4,30,1,ice)}
  function seat(){
    for(let x of [-7,6])line([0,-6],[x,0],ink,2);rect(-1,-12,3,9,shade);
    oval(0,-9,10,5,ink);oval(0,-11,10,4,'#465980');rect(-9,-26,18,13,ink);
    rect(-8,-27,16,12,'#6582aa');rect(-7,-25,14,10,'#3e4c78');rect(-5,-22,10,2,shade)
  }
  function board(){
    box(-21,-6,42,12,0,6,wood);rect(-27,-50,55,42,shade);rect(-25,-48,51,38,'#cd8559');
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=-23+j*12+rnd(3),y=-46+i*12+rnd(3);rect(x,y,9,9,[white,'#ffe778','#99e8d2','#ff988f'][rnd(4)]);
      rect(x+3,y,2,2,'#c84147');rect(x+1,y+3,7,1,'#765463');rect(x+1,y+5,5,1,'#765463')
    }
    for(let x of [-20,20])rect(x,-9,3,9,wood[1])
  }
  const stations={
    editor:[7,7],producer:[7,10],reporter:[4,8],operator:[4,4],artist:[12,5],montage:[14,4],host:[2,2],makeup:[7,14],sound:[12,2],coffee:[2,12],printer:[9,7],archive:[14,10]
  };
  const names={coffee:'Кофемашина',printer:'Принтер',archive:'Видеотека',sofa:'Диван',mirror:'Гримёрное зеркало',broadcast:'Студия',plan:'Планёрка',camera:'Камера',plant:'Фикус'};
  function build(){
    seed=298;
    const floor=ground(),props=[],blocked=new Set();
    function add(x,y,fn,key='',flip=false,n=1,dy=0){
      const el=surface(144,112);c=el.getContext('2d');c.translate(72,85);if(flip)c.scale(-1,1);
      oval(0,1,fn===fern?16:fn===counter?46:22,fn===counter?14:8,'#26164030');fn();
      let [u,v]=project(x,y);props.push({x,y,u,v:v+dy,el,key,label:names[key],depth:x+y+.18});
      for(let j=0;j<n;j++)blocked.add((x+(!flip?j:0))+','+(y+(flip?j:0)))
    }
    const computer=(x,y,t,flip=false)=>add(x,y,()=>desk(t),'',flip);
    add(2.84,2.84,counter,'broadcast');blocked.add('3,3');blocked.add('2,3');blocked.add('3,2');
    add(0,4,()=>tripod(true));add(4,0,()=>tripod(true), '',true);
    add(3,5,()=>tripod(false),'camera',true);add(5,3,()=>tripod(false),'camera');
    add(0,6,fern);add(6,0,fern);
    add(1,6,board,'plan');add(3,6,divider);
    add(6,1,divider,'',true);add(6,3,divider,'',true);
    computer(3,8,'text');add(3,9,seat);
    add(5,6,fern,'plant');computer(7,6,'text',true);add(9,6,printer,'printer');
    computer(6,10,'tv');add(6,11,seat);add(10,9,fern);
    add(10,6,divider);add(13,6,divider);add(15,6,fern);
    add(8,0,bookcase);add(10,0,fern);
    computer(12,1,'sound',true);computer(14,1,'cut',true);
    computer(15,4,'cut',true);computer(11,4,'tv');add(11,5,seat);
    add(10,2,()=>tripod(false));add(15,2,seat);
    add(0,10,bookcase,'',true);add(0,12,fern);
    add(1,11,coffee,'coffee',true);add(1,14,sofa,'sofa',true,2);
    add(3,13,()=>{box(-15,-10,30,20,0,11,wood);mug(-9,-12,white);oval(2,-11,6,3,white);oval(2,-12,4,2,'#cf663c')});
    add(4,15,fern);add(5,13,divider,'',true);
    add(7,13,vanity,'mirror');add(6,15,fern);
    add(9,14,bookcase);add(10,13,seat);add(12,13,seat);add(14,12,seat);
    for(let i=11;i<=13;i++)add(i,12,()=>{
      box(-16,-15,32,31,0,16,wood);box(-16,-16,32,32,16,3,wood);
      plane(-9,-4,12,9,19,white);plane(-7,-3,9,2,19,'#699ded');mug(-9,-18,'#3191f7')
    },'plan');
    add(15,10,bookcase,'archive',true);add(15,8,bookcase,'archive',true);add(15,14,fern);
    add(11,15,sofa,'sofa','',2);add(13,15,fern);
    const free=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!blocked.has(x+','+y);
    return {floor,props,free}
  }
  // The cutaway belongs to the top of a glass office tower. Curtain-wall
  // modules continue down the building, including the narrow corner mullions.
  function tower(){
    const a=surface(1120,1250);c=a.getContext('2d');c.translate(560,128);
    for(const dir of [-1,1]){
      const day=dir<0;
      for(let i=0;i<516;i++){
        const x=i*dir, y=525-i/2, u=i%43;
        for(let l=0;l<10;l++){
          const top=y+l*83;
          rect(x,top,1,84,day?'#244583':'#152b5e');
          rect(x,top+6,1,66,day?'#619bce':'#2d5795');
          rect(x,top+7,1,15,day?'#3764a0':'#223974');
          rect(x,top+20,1,2,day?'#84c4ef':'#477ab0');
          const h=13+Math.abs(Math.sin(Math.floor((i+l*17)/33)*15.9))*15;
          rect(x,top+71-h,1,h,day?'#457eb7':'#21447e');
          if(u%11<5)rect(x,top+52,1,4,'#ffffde20');
          if((Math.floor(i/43)*13+l*11+dir)%9===4){
            rect(x,top+18,1,50,'#ecae71');rect(x,top+29,1,23,'#ffe9ae');rect(x,top+20,1,6,'#ffd989');
            if(u>19&&u<34)rect(x,top+46,1,13,'#845061');
            if(u>12&&u<38)rect(x,top+58,1,6,'#553c63')
          }
          if(u===0||u===1||u===22)rect(x,top+3,1,70,'#13295c');
          if(u===2||u===23)rect(x,top+3,1,70,day?'#aff7ff':'#5398cd');
          if(u===41)rect(x,top+3,1,70,'#274170');
          if(i%129<5)rect(x,top,1,84,i%129===2?'#aec5e7':'#4b659b');
          for(let j=7;j<72;j++){
            const t=(i+Math.floor(j*.63)+l*33)%146;
            if(t<18||t>23&&t<28)rect(x,top+j,1,1,'#c7ffff29')
          }
          rect(x,top+70,1,3,'#152c58');rect(x,top+74,1,2,day?'#c3d9ef':'#75a5d3');
          rect(x,top+76,1,5,day?'#6a89b9':'#3b5f96')
        }
        if(i>215&&i<407){
          rect(x,y+6,1,47,'#152550');rect(x,y+8,1,42,'#124288');rect(x,y+10,1,38,'#133678');rect(x,y+51,1,2,'#44dcff')
        }
      }
      const x=dir<0?-394:229;
      letters('(СОЮЗНЫЙ)',x,542-Math.abs(x)/2,dir<0?.5:-.5,3);
    }
    rect(-4,525,9,650,'#142d59');rect(-3,525,3,650,'#89b2d8');rect(0,525,1,650,ice);
    return a
  }
  function highrise(x,y,w,h,near){
    const dark=near?'#4b62ac':'#859ed5',face=near?'#728bd0':'#a3b8e4';
    const side=round(w*.3);
    rect(x,y,w,h,face);rect(x+w-side,y,side,h,dark);
    rect(x+2,y-3,w-4,4,ice);rect(x+w*.16,y-9,w*.52,6,dark);
    rect(x+w*.38,y-28,2,24,dark);rect(x+w*.38,y-29,2,2,'#ffb178');
    for(let i=9;i<h;i+=12){
      rect(x+3,y+i,w-side-5,7,'#33499961');
      rect(x+w-side+2,y+i,side-4,7,'#25358955');
      for(let j=6;j<w-6;j+=8)if(rnd(12)<2)rect(x+j,y+i,5,7,'#ffde9e')
    }
    for(let i=4;i<w-side;i+=9)rect(x+i,y,2,h,'#ccf6ff64')
  }
  function skyline(w,h){
    const sky=surface(w,h);c=sky.getContext('2d');seed=184;
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7494ec');g.addColorStop(.4,'#94d6fa');g.addColorStop(.7,'#ffd3c2');g.addColorStop(1,'#a8b8ea');rect(0,0,w,h,g);
    for(let i=0;i<Math.max(14,w/55);i++){
      let x=rnd(w),y=rnd(h*.63);
      for(let j=0;j<9;j++){let v=rnd(56);rect(x+v,y-rnd(9),10+rnd(41),3+rnd(10),'#effaff69')}
      rect(x-12,y+7,120,2,'#fffefa5f')
    }
    for(let l=0;l<3;l++){
      let x=0;
      while(x<w){
        let size=23+rnd(47),y=round(h*(.5+l*.21))-rnd(h*.21),col=['#aebdec','#8496d9','#596eaf'][l];
        rect(x,y,size,h-y,col);rect(x+size*.7,y,size*.3,h-y,'#233c882d');rect(x,y,size,2,'#ffffff6b');
        rect(x+7,y-7,14,7,col);if(rnd(2))rect(x+11,y-20,1,18,col);
        for(let j=y+6;j<h;j+=8)for(let k=x+4;k<x+size-4;k+=6)rect(k,j,3,4,rnd(7)?'#d5faff48':'#fff2bda6');
        x+=size+1
      }
    }
    highrise(4,h*.3,round(w*.077),h,true);
    highrise(w*.93,h*.35,round(w*.068),h,true);
    highrise(w*.84,h*.19,round(w*.05),h,false);
    highrise(w*.126,h*.16,round(w*.05),h,false);
    highrise(w*.05,h*.56,round(w*.08),h,true);
    highrise(w*.866,h*.55,round(w*.08),h,true);
    return sky
  }
  return {project,build,skyline,stations,tower}
})();
