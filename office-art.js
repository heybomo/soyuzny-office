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
  // Seamless green cyclorama. The cove joins both walls and the entire floor.
  // Light falloff is baked into the static floor, never into the mobile flats.
  function chroma(){
    for(let x=-191;x<=191;x++){
      const d=Math.abs(x),edge=round(d/2)-16,base=d<72?round(2+d*d/288):edge;
      const roof=edge-86,top=base-85;
      rect(x,roof,1,top-roof+2,'#192e42');
      rect(x,top-1,1,2,'#81aeb0');
      const wash=c.createLinearGradient(0,top,0,base+94);
      for(const [k,col] of [[0,'#10703f'],[.08,'#159947'],[.32,'#1db153'],
        [.44,'#1ca953'],[.54,'#2fbf5d'],[.68,'#32c35e'],[1,'#23ac54']])wash.addColorStop(k,col);
      const depth=177-round(d/2)-top;
      rect(x,top+1,1,depth,wash);
      if(x>0)rect(x,top+1,1,depth,'rgba(0,49,32,'+Math.min(.13,x/650)+')')
    }
  }
  function tally(ctx){
    const prev=c;c=ctx;
    rect(-21,-98,42,18,ink);rect(-19,-96,38,14,'#dc2852');
    rect(-19,-96,38,2,'#ff8294');letters('ЭФИР',-11,-93);
    c=prev
  }
  function ground(){
    const a=surface(1120,680);c=a.getContext('2d');c.translate(560,128);
    // Suspended studio plinth and radio-blue strip lighting.
    box(-18,-18,516,516,-23,14,['#787692','#383d66','#505483']);
    box(-18,-18,516,516,-10,3,['#86faff','#30bddd',cyan]);
    box(-18,-18,516,516,-7,7,['#e2edf1','#585581','#7b80ac']);
    for(let x=0;x<N;x++)for(let y=0;y<N;y++){
      const studio=x<=5&&y<=5,edit=x>=7&&y<5,cafe=x>=12&&y>=10;
      const tones=studio?['#485799','#5061a2','#5264a7']:edit?['#8891bf','#8e97c4','#95a1ce']:cafe?['#f7bd78','#fac688','#ffd293']:['#babdd1','#c4c6d6','#c4c8db','#bdc3d6','#bfc1d2'];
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
          plane(u,l,32,1,0,'#fff2f720');
          if(rnd(2))plane(u+(y%2?7:22),l,1,7,0,'#46447115');
          for(let k=0;k<3;k++)plane(u+rnd(22),l+2+rnd(5),3+rnd(7),1,0,rnd(2)?'#fff5e32b':'#354c8b13')
        }
      }
    }
    function rug(x,y,w,d,col,edge){
      const u=32*x-16,v=32*y-16;
      for(const [b,t] of [[0,'#271b4940'],[1,col],[4,edge],[6,col]])plane(u+b,v+b,w*32-2*b,d*32-2*b,0,t);
      for(let i=9;i<w*32-10;i+=8)for(const z of [0,d*32-1])plane(u+i,v+z-1,2,3,0,edge)
    }
    rug(.3,10.3,4.1,5.25,'#57b0ac','#b7edcd');
    rug(7.05,10.08,2.9,3.85,'#587ca8','#9dd6e7');
    rug(12.15,6.12,3.7,3.7,'#ad759e','#ffccca');
    rug(12.2,.25,3.6,4.5,'#627eae','#9ec0e0');
    // L-shaped gallery from the kitchen to the two signs at the studio door.
    flat(10,5,2,11,0,'#d9d8df');flat(6,5,10,1,0,'#d9d8df');
    for(let i=0;i<10;i++){
      plane(32*i+180,146,17,2,0,'#aab4ce');
      plane(365,32*i+185,2,17,0,'#aab4ce')
    }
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
    for(const dir of [-1,1]){wall(dir,6,11,'glass');wall(dir,11,16,dir===1?'tv':'glass')}
    for(const dir of [-1,1])for(const x of [190,351,507]){
      const y=x/2-18;rect(dir*x-3,y-88,7,90,'#363f67');rect(dir*x-2,y-87,3,88,'#899ab7');rect(dir*x-2,y-87,2,88,'#b4d2ec');rect(dir*x-3,y-90,7,3,white)
    }
    // Cobalt pillars, linear lights and vertical blinds along the row of desks.
    for(let i=196;i<506;i++){
      const y=i/2-16;
      if(i%64>4&&i%64<61&&i%6<3)rect(-i,y-81,1,60,'#fbf8e394');
      if([0,1,2,3,4,5,6,7,8].includes(i%116))rect(-i,y-86,1,84,i%116===2?'#638bee':'#1740be');
      if(i%92>9&&i%92<77){rect(-i,y-88,1,5,ink);rect(-i,y-88,1,3,'#fffada')}
    }
    // Channel-painted end wall in reception with a round, slit brand mark.
    for(let i=360;i<507;i++){
      const y=i/2-16;
      rect(i,y-82,1,78,i%64?'#1a43b9':'#1a3eab');
      const dx=i-434,outer=Math.round(Math.sqrt(Math.max(0,535-dx*dx)));
      if(outer)rect(i,y-46-outer,1,outer*2,white);
      const inner=Math.round(Math.sqrt(Math.max(0,28-dx*dx)));
      if(inner)rect(i,y-46-inner,1,inner*2,'#1a43b9');
      if(dx>0&&outer)rect(i,y-46,1,1,'#1a43b9')
    }
    // A wall clock, blinds and real cast shadows along the back of the set.
    oval(-302,89,17,17,'#414372');oval(-302,88,15,15,white);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(-303+Math.sin(a)*12,87+Math.cos(a)*12,2,2,shade)}
    line([-302,88],[-306,81],ink,2);line([-302,88],[-293,81],ink,2);rect(-303,87,3,3,'#f35257');
    for(let x=360;x<507;x++){rect(-x,x/2-99,1,5,'#5f6ea2');for(let i=0;i<3;i++)rect(-x,x/2-92+i*4,1,2,'#ceddec')}
    for(let i=0;i<3;i++){plane(-15,-15,506,3+i*2,0,'#1d224518');plane(-15,-15,3+i*2,506,0,'#1d224518')}
    chroma();
    rect(-393,110,28,21,ink);rect(-392,111,26,19,blue);letters('24',-390,114,0,2);
    // Suspended lighting truss and a glowing tally light.
    for(const dir of [-1,1])for(const x of [42,138]){
      const u=dir*x,v=x/2-108;
      rect(u-2,v,4,11,ink);rect(u-9,v+7,18,8,shade);rect(u-7,v+13,14,4,white);
      poly([[u-6,v+17],[u+6,v+17],[u+29,v+82],[u-29,v+82]],'#cffbff16')
    }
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
    if(type==='tv'||type==='design'){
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
  // Paint little 8 fps loops once, then blit a single frame per occupied desk.
  // Keep the pixels left-to-right even when the desk sprite is mirrored.
  const monitorW=36,monitorH=22,monitorFrames=64,monitorSheets=new Map();
  function cutScreen(f){
    const head=1+Math.floor(f*34/monitorFrames),clip=head<12?0:head<25?1:2;
    rect(0,0,36,22,'#111831');
    // Media bin with three thumbnails, the active clip and a moving preview.
    const clips=['#32d3fa','#fb78a4','#ab96ff'];
    for(let i=0;i<3;i++){
      const y=1+i*3;
      rect(1,y,8,2,i===clip?'#4167bb':'#252f50');rect(1,y,3,2,clips[i]);
      rect(5,y+1,i===clip?4:3,1,i===clip?white:'#8aa2c8');
    }
    const sky=['#2e98f1','#f68868','#584cc5'][clip];
    rect(10,1,18,9,sky);rect(10,6,18,4,clips[clip]);
    const sun=23-Math.floor(f%21/6);
    rect(sun,2,2,4,white);rect(sun-1,3,4,2,white);
    for(let i=0;i<9;i++){
      const h=[3,5,4,2,4,6,2,3,1][(i+clip*3+Math.floor(f/9))%9];
      rect(10+i*2,10-h,2,h,'#233067');if(h>3)rect(10+i*2,11-h,1,1,'#ffec92')
    }
    for(let i=0;i<2;i++){
      const h=3+round(3*(1+Math.sin(f*Math.PI/4+i*2)));
      rect(30+i*3,1,2,9,'#27445a');rect(30+i*3,10-h,2,h,'#35efad');
      if(h>=6)rect(30+i*3,10-h,2,2,h===9?'#ff6469':'#ffe155')
    }
    // Video clips, audio track and playhead.
    for(let i=1;i<35;i+=3)rect(i,11,1,1,'#738abe');
    rect(1,13,10,3,clips[0]);rect(12,13,12,3,clips[1]);rect(25,13,10,3,clips[2]);
    rect(1,17,34,4,'#186562');
    for(let i=1;i<35;i+=2){
      const h=1+round(2*Math.abs(Math.sin(i*i)));
      rect(i,20-h,1,h,'#57eac7')
    }
    rect(head-1,11,3,2,white);rect(head,13,1,9,white)
  }
  function designScreen(f){
    const swatches=[cyan,'#ff77ba','#ffca55','#bca4ff'],active=f>>4;
    rect(0,0,36,22,'#201c48');
    // Tools, the channel symbol on an artboard, alignment handles and palette.
    for(let j=0;j<4;j++){
      rect(1,2+j*5,3,3,j===1?'#bd79ff':'#847dc3');
      rect(1+j%2,3+j*5,2,1,white);
      const y=2+j*5;
      if(j===active)rect(29,y-1,7,5,white);
      rect(30,y,5,3,swatches[j])
    }
    rect(5,1,23,20,'#493393');rect(6,2,21,18,'#382576');
    rect(16,2,1,18,'#6042a0');rect(6,10,21,1,'#6042a0');
    logo(16,10,6,'#382576',swatches[active]);
    for(const x of [8,23])for(const y of [3,17])rect(x,y,2,2,white);
    // Pause on each swatch, then move back over the graphic.
    const u=f%16,travel=Math.min(1,Math.max(0,(Math.abs(u-8)-2)/5));
    const x=round(13+travel*18),y=round(10+travel*((u<8?active:(active+1)%4)*5-8));
    for(let i=0;i<4;i++)rect(x-1,y+i,i+2,1,ink);
    rect(x,y,1,4,white);rect(x+1,y+1,1,2,white);rect(x+2,y+2,1,1,white);
    rect(x+2,y+3,1,2,white)
  }
  function typingScreen(f){
    rect(0,0,36,22,'#85b9eb');rect(0,0,36,3,'#0064df');
    rect(1,1,2,1,cyan);rect(5,1,8,1,ice);rect(32,1,3,1,white);
    rect(0,3,36,2,ice);
    for(let i=2;i<30;i+=4)rect(i,3,2,1,'#608acc');
    rect(6,6,24,16,'#5787bd');rect(6,5,24,16,'#fcfbf5');
    rect(8,6,12,2,'#275eae');rect(8,9,20,1,'#a5b8d0');
    // Wrap typed words, scroll completed lines up and blink at each pause.
    const step=f%16,chars=Math.floor(step*1.6);
    const lines=['1111 1111111 111111','11111111 1111 11','111 111111 111 111','11111 1111 11 1111'];
    for(let row=0;row<5;row++){
      const words=lines[(row+(f>>4))%4],typing=row===4;
      const len=typing?Math.min(chars,words.length):words.length;
      for(let k=0;k<len;k++)if(words[k]==='1')rect(8+k,11+row*2,1,1,typing?'#182f62':'#426493');
      if(typing&&step<14)rect(8+len,18,1,3,blue)
    }
    rect(34,5,1,17,'#5b87be');rect(34,6+(f>>4)*3,1,4,white)
  }
  function workScreen(ctx,prop,kind,time){
    let sheet=monitorSheets.get(kind);
    if(!sheet){
      const paint=kind==='cut'?cutScreen:kind==='design'?designScreen:typingScreen;
      sheet=surface(monitorW*monitorFrames,monitorH);
      const previous=c;c=sheet.getContext('2d');
      for(let i=0;i<monitorFrames;i++){
        paint(i);c.translate(monitorW,0)
      }
      c=previous;monitorSheets.set(kind,sheet)
    }
    const frame=Math.floor(time*8+prop.seat.x*7+prop.seat.y*13)%monitorFrames;
    ctx.drawImage(sheet,frame*monitorW,0,monitorW,monitorH,
      prop.u+5*prop.seat.dx-monitorW/2,prop.v-30-monitorH,monitorW,monitorH)
  }
  function desk(type,workstation=false){
    const dark=['cut','sound','design'].includes(type),palette=dark?navy:wood;
    for(const j of [-19,11]){
      box(j,-9,8,19,0,20,steel);
      for(const z of [6,12,17]){plane(j,9,8,1,z,shade);plane(j+3,9,3,2,z-2,ice)}
    }
    box(-23,-12,46,24,17,3,dark?steel:navy);box(-24,-13,48,26,20,3,palette);
    plane(-23,12,46,1,23,dark?cyan:'#fff3ae');
    plane(-9,2,18,8,23,shade);for(let i=0;i<3;i++)plane(-8,3+i*2,15,1,23,'#8199ab');
    plane(12,5,3,4,23,white);
    if(workstation)display(5,-30,type,monitorW,monitorH);
    else display(5,-30,type,dark?32:25,17);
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
    waitHost:[11,7],waitOperator:[6,6],waitSound:[6,1],
    editor:[7,7],producer:[7,9],reporter:[4,8],operator:[4,5],artist:[2,9],montage:[2,7],host:[2,2],makeup:[13,7],sound:[5,4],coffee:[14,11],printer:[9,7],archive:[7,1]
  };
  const names={coffee:'Кофемашина',printer:'Принтер',archive:'Видеотека',sofa:'Диван',mirror:'Гримёрное зеркало',plan:'Планёрка',camera:'Камера',plant:'Фикус'};
  function build(){
    seed=298;
    const floor=ground(),props=[],seats=[],blocked=new Set();
    function add(x,y,fn,key='',flip=false,n=1,dy=0){
      const el=surface(144,112);c=el.getContext('2d');c.translate(72,85);if(flip)c.scale(-1,1);
      oval(0,1,fn===fern?16:22,8,'#26164030');fn();
      let [u,v]=project(x,y);props.push({x,y,u,v:v+dy,el,key,label:names[key],depth:x+y+.18});
      for(let j=0;j<n;j++)blocked.add((x+(!flip?j:0))+','+(y+(flip?j:0)))
    }
    const computer=(x,y,t,flip=false)=>add(x,y,()=>desk(t),'',flip);
    function workstation(x,y,t,dx,bank=false){
      const sx=x+(dx<0?1:0),sy=y+(dx>0?1:0);
      const seat={x:sx,y:sy,dx,bank,mobile:false,screenKind:t};
      const [u,v]=project(sx,sy);
      seats.push(seat);
      add(x,y,()=>desk(t,true),'computer',dx<0);
      Object.assign(props.at(-1),{seat,label:'Рабочий компьютер'});
      props.push({x:sx,y:sy,u,v,key:'chair',label:'Рабочее кресло',seat,depth:sx+sy+.16})
    }
    add(0,4,()=>tripod(true));add(4,0,()=>tripod(true), '',true);
    add(3,5,()=>tripod(false),'camera',true);add(5,3,()=>tripod(false),'camera');
    add(0,6,fern);add(6,0,fern);
    add(1,6,board,'plan');add(5,6,fern,'plant');
    // Desks face each other in banks, parallel to the office windows.
    workstation(1,7,'cut',-1);workstation(1,9,'design',-1);
    workstation(3,8,'text',1);
    computer(5,7,'text',true);computer(5,9,'cut',true);
    computer(7,6,'text',true);computer(7,8,'tv',true);
    add(9,6,printer,'printer');
    computer(6,10,'tv');add(6,11,seat);add(10,9,fern);
    // Shared legal office, file shelves and the adjoining reception.
    add(7,0,bookcase,'archive');add(9,0,bookcase,'archive');
    computer(9,1,'text',true);computer(7,2,'text');add(10,3,fern);
    computer(12,1,'text',true);add(14,1,fern);
    add(15,2,sofa,'sofa',true,2);add(12,3,seat);
    // Two banks along the windows. The centre aisle leads to the gallery.
    add(0,10,bookcase,'',true);add(5,13,divider,'',true);
    for(const x of [0,3])for(const [i,y] of [11,13,15].entries()){
      workstation(x,y,(x?['cut','design','text']:['text','design','text'])[i],-1,true)
    }
    // Chairs, vanity lights, clothing rack and a make-up case.
    add(13,6,vanity,'mirror');add(15,7,vanity,'mirror',true);
    add(15,6,seat);
    add(15,9,()=>{
      for(const i of [-14,14]){rect(i,-46,2,47,ink);rect(i-3,-1,8,2,ink)}
      rect(-14,-46,30,2,ice);
      for(let j=0;j<4;j++){
        const x=-14+j*7;rect(x+3,-44,1,5,ink);rect(x,-40,9,4,white);
        rect(x+1,-38,7,27,[blue,'#3b3e67','#f59d8f','#9055b7'][j]);rect(x+3,-38,1,23,'#ffffff8c')
      }
    });
    const table=()=>{box(-16,-15,32,31,0,16,wood);box(-16,-16,32,32,16,3,wood);
      plane(-9,-4,12,9,19,white);plane(-7,-3,9,2,19,'#699ded');mug(-9,-18,'#3191f7')};
    for(let y=10;y<=12;y++)add(8,y,table,'plan',true);
    add(7,10,seat);add(9,10,seat);
    computer(7,15,'text');computer(9,15,'text',true);
    add(10,13,()=>{
      box(-5,-5,10,10,0,9,wood);
      for(let j=0;j<5;j++){
        const w=20-j*3,y=-6-j*10;
        poly([[-w,y],[0,y-23],[w,y],[0,y+6]],'#0c4c49');
        poly([[-w,y-2],[0,y-25],[w-4,y-4],[-5,y]],j%2?'#218a70':'#17a674');
        for(let i=-1;i<=1;i++){
          const dx=Math.round(w*i*.55),dy=y-3-Math.abs(i)*3;
          oval(dx,dy,2,2,['#ffbd3c','#e93e61','#86faff'][(i+j+1)%3]);rect(dx-1,dy-1,2,1,white)
        }
      }
      rect(-1,-72,3,11,'#ffd44a');rect(-5,-68,11,3,'#ffb724');rect(-2,-69,5,5,'#fff2a1')
    });
    add(15,10,coffee,'coffee',true);add(13,10,()=>{
      box(-12,-10,23,20,0,49,steel);box(-12,-10,23,20,49,2,steel);
      rect(-12,-40,3,17,shade);rect(-4,-41,7,7,'#ffec87');rect(3,-31,5,6,'#ed6f81')
    });
    for(let i=13;i<=14;i++)add(i,12,table,'plan');
    add(12,10,seat);add(14,13,seat);add(15,14,fern);
    add(12,15,sofa,'sofa','',2);add(15,15,fern);
    const free=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!blocked.has(x+','+y);
    return {floor,props,seats,free,canStep:OfficeRooms.canStep}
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
  // The input is local minutes on the Moscow studio clock. These are art
  // direction cues, independent of the device's timezone and of the seasons.
  function phase(minute=720){
    const ramp=(a,b)=>{const t=Math.max(0,Math.min(1,(minute-a)/(b-a)));return t*t*(3-2*t)};
    const dawn=1-ramp(330,480),dusk=ramp(1050,1245),night=dawn+dusk;
    return {night,glow:4*night*(1-night),morning:dawn>0}
  }
  function mix(a,b,t){
    if(t<=0)return a;
    if(t>=1)return b;
    let result='#';
    for(let i=1;i<a.length;i+=2){
      const channel=s=>parseInt(s.slice(i,i+2),16);
      result+=round(channel(a)*(1-t)+channel(b)*t).toString(16).padStart(2,'0')
    }
    return result
  }
  function highrise(x,y,w,h,near,tone,night){
    const dark=near?tone('#4b62ac','#111a4e','#553b78'):tone('#859ed5','#263675','#8a568a');
    const face=near?tone('#728bd0','#203572','#88598e'):tone('#a3b8e4','#435499','#bb7b90');
    const light=tone(ice,'#748de0','#ffc694'),lamp=tone('#ffde9e','#ffe6a2','#ffc86f');
    const panels=tone('#ccf6ff64','#739def45','#ffcda95c');
    const side=round(w*.3);
    rect(x,y,w,h,face);rect(x+w-side,y,side,h,dark);
    rect(x+2,y-3,w-4,4,light);rect(x+w*.16,y-9,w*.52,6,dark);
    rect(x+w*.38,y-28,2,24,dark);rect(x+w*.38,y-29,2,2,tone('#ffb178','#ff668a','#fff191'));
    for(let i=9;i<h;i+=12){
      rect(x+3,y+i,w-side-5,7,'#33499961');
      rect(x+w-side+2,y+i,side-4,7,'#25358955');
      for(let j=6;j<w-6;j+=8){
        const n=rnd(12);
        if(n<2)rect(x+j,y+i,5,7,lamp);
        else if(n<6&&night>0){
          c.globalAlpha=night;rect(x+j,y+i,5,7,n===2?'#7fe3ff':'#ffb474');
          rect(x+j,y+i+5,5,2,'#632e806e');c.globalAlpha=1
        }
      }
    }
    for(let i=4;i<w-side;i+=9)rect(x+i,y,2,h,panels)
  }
  function celestial(w,h,night,glow,morning){
    // Keep the stars on a separate seed. Buildings never rearrange at sunrise.
    const r=round(Math.min(w,h)*.044),x=round(w*.26),y=round(h*.165);
    c.save();seed=1984;c.globalAlpha=night*night;
    for(let i=0;i<w*h/1700;i++){
      const a=rnd(w),b=rnd(h*.49);
      if(Math.hypot(a-x,b-y)<r*1.25)continue;
      rect(a,b,1,1,i%3?'#d8fbff':'#9ab6ff');
      if(i%11===0){rect(a-2,b,5,1,'#fffcd892');rect(a,b-2,1,5,'#fffcd892')}
    }
    c.globalAlpha=night;
    for(const k of [3,2,1.4])oval(x,y,round(r*k),round(r*k),'#71ceff13');
    // A cutout crescent keeps the gradient and stars intact behind the moon.
    for(let j=-r;j<=r;j++){
      const half=t=>round(Math.sqrt(Math.max(0,r*r-t*t)));
      const l=half(j),b=j+r*.28,right=b>r?l:Math.min(l,round(r*.56)-half(b));
      if(right>=-l)rect(x-l,y+j,right+l+1,1,j<r*.62?'#fffbd9':'#d6ecff')
    }
    if(!glow){c.restore();return}
    const sun=morning?x:w-x,base=round(h*(.16+.2*night));
    c.globalAlpha=glow;
    for(const k of [3.5,2.7,2,1.5])oval(sun,base,round(r*k),round(r*k),'#ffd97823');
    oval(sun,base,r+3,r+3,'#fff5b0');
    for(const j of [3,7,10])rect(sun-r-5,base+j,2*r+10,1,'#ff9b758f');
    c.restore()
  }
  function skyline(w,h,minute){
    const sky=surface(w,h);c=sky.getContext('2d');
    const {night,glow,morning}=phase(minute);
    const tone=(day,dark,evening,dawn=evening)=>mix(mix(day,dark,night),morning?dawn:evening,glow);
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,tone('#7494ec','#080e38','#704795','#735fa6'));
    g.addColorStop(.4,tone('#94d6fa','#233778','#ff9566','#ffb29f'));
    g.addColorStop(.7,tone('#ffd3c2','#884c94','#ffdb81','#ffe7a2'));
    g.addColorStop(1,tone('#a8b8ea','#455397','#ab6fa7'));
    rect(0,0,w,h,g);
    if(night>0)celestial(w,h,night,glow,morning);
    seed=184;
    const cloud=tone('#effaff69','#8591da15','#ffbd8469','#ffdbc580'),rim=tone('#fffefa5f','#9dafff20','#ffde956d');
    for(let i=0;i<Math.max(14,w/55);i++){
      let x=rnd(w),y=rnd(h*.63);
      for(let j=0;j<9;j++){let v=rnd(56);rect(x+v,y-rnd(9),10+rnd(41),3+rnd(10),cloud)}
      rect(x-12,y+7,120,2,rim)
    }
    const blocks=[tone('#aebdec','#434987','#be7690'),tone('#8496d9','#282e69','#945782'),tone('#596eaf','#141c50','#5b447e')];
    const lit=tone('#fff2bda6','#ffda86ff','#ffdb8dce'),unlit=tone('#d5faff48','#98c4ff30','#ffddb747');
    for(let l=0;l<3;l++){
      let x=0;
      while(x<w){
        let size=23+rnd(47),y=round(h*(.5+l*.21))-rnd(h*.21),col=blocks[l];
        rect(x,y,size,h-y,col);rect(x+size*.7,y,size*.3,h-y,'#233c882d');rect(x,y,size,2,'#ffffff6b');
        rect(x+7,y-7,14,7,col);if(rnd(2))rect(x+11,y-20,1,18,col);
        for(let j=y+6;j<h;j+=8)for(let k=x+4;k<x+size-4;k+=6)rect(k,j,3,4,rnd(7)?unlit:lit);
        x+=size+1
      }
    }
    highrise(4,h*.3,round(w*.077),h,true,tone,night);
    highrise(w*.93,h*.35,round(w*.068),h,true,tone,night);
    highrise(w*.84,h*.19,round(w*.05),h,false,tone,night);
    highrise(w*.126,h*.16,round(w*.05),h,false,tone,night);
    highrise(w*.05,h*.56,round(w*.08),h,true,tone,night);
    highrise(w*.866,h*.55,round(w*.08),h,true,tone,night);
    return sky
  }
  // The glass is part of the back wall. Draw behind props and people to keep
  // their silhouettes clean even when the camera is zoomed all the way in.
  const glass=[],lights=[];
  let dial,lastMinute,reflection;
  function panes(atNight){
    const layer=surface(1032,262);
    c=layer.getContext('2d');c.translate(516,8);
    for(const dir of [-1,1])for(let x=194;x<(dir<0?504:348);x++){
      if(x%64<4||Math.abs(x-351)<4)continue;
      const strip=(z,h,col)=>rect(dir*x,x/2-16-z-h,1,h,col);
      const block=Math.floor(x/21),h=18+round(Math.sin(block*2.1)*12);
      strip(12,49,atNight?'#423e88':'#fd9b83');strip(64,18,atNight?'#1e2d6d':'#ce83ae');
      strip(12,31,atNight?'#625293':'#ffce87');
      strip(12,h,atNight?'#253369':'#855578');
      const u=x%21;
      if(u%5<3)for(let y=16;y<h+10;y+=6){
        const on=(block*11+Math.floor(u/5)*7+y)%5>1;
        strip(y,3,on?'#ffc775':atNight?'#5964a4':'#c8848a')
      }
      for(let z=12;z<82;z++){
        const k=(x+round(z/2))%64;
        if((z>=61&&z<64)||!(k<3||k>=8&&k<16))continue;
        strip(z,1,atNight?'#76caff46':'#ffe6c054')
      }
      if(dir<0&&x>=360){
        strip(78,5,'#4e518b');
        for(let i=0;i<3;i++)strip(74-i*4,2,atNight?'#9ca8d8':'#ffe9de')
      }
    }
    rect(-393,110,28,21,ink);rect(-392,111,26,19,blue);letters('24',-390,114,0,2);
    return layer
  }
  function windows(ctx,minute=720){
    const {night,glow}=phase(minute);
    ctx.save();
    if(night>0){ctx.globalAlpha=night;ctx.drawImage(glass[1]??=panes(true),-516,-8)}
    if(glow>0){ctx.globalAlpha=glow;ctx.drawImage(glass[0]??=panes(false),-516,-8)}
    // Both hands track the simulated time, including midnight and fast-forward.
    const now=Math.floor(minute);
    if(now!==lastMinute){
      lastMinute=now;
      dial??=surface(36,36);c=dial.getContext('2d');
      oval(18,18,17,17,'#414372');oval(18,17,15,15,white);
      for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(17+Math.sin(a)*12,16+Math.cos(a)*12,2,2,shade)}
      for(const [period,len] of [[720,8],[60,11]]){
        const a=now*Math.PI*2/period;
        line([18,17],[18+round(Math.sin(a)*len),17-round(Math.cos(a)*len)],ink,2)
      }
      rect(17,16,3,3,'#f35257')
    }
    ctx.globalAlpha=1;ctx.drawImage(dial,-320,71);ctx.restore()
  }
  // Bake the light pools in native pixels once. The moving cast and the
  // architecture then take the same tint without filtering the sprites.
  function lightMap(atNight){
    const layer=surface(1040,1232);
    c=layer.getContext('2d');c.translate(520,110);
    poly([[0,-107],[515,151],[515,1098],[468,1122],[-468,1122],[-515,1098],[-515,151]],
      atNight?'#0c114986':'#fc673b29');
    if(atNight){
      // Cold reflection on the tower glass, leaving its light boxes legible.
      for(const dir of [-1,1])for(let i=6;i<512;i++){
        const y=525-i/2;
        rect(dir*i,y-20,1,3,'#42e5ffbd');
        if(i>215&&i<407)continue;
        for(let l=0;l<6;l++){
          if((Math.floor(i/43)*13+l*11+dir)%9===4&&i%43>2&&i%43<41&&i%43!==22){
            rect(dir*i,y+18+l*83,1,50,'#ffb36942')
          }
          if((i+l*32)%97<2)rect(dir*i,y+7+l*83,1,60,'#2fb7ff32')
        }
      }
      // Monitors at the edit bays, warm task lamps and the meeting table.
      const pools=[
        [0,48,154,87,'#7bdcff'],[347,176,145,86,'#72ddff'],
        [-160,146,96,59,'#ffbc5a'],[32,173,104,64,'#ffd781'],[-128,225,98,60,'#80e5ff'],
        [-350,205,120,86,'#ffa14d'],[-187,277,76,59,'#ffd98a'],[0,352,149,81,'#ffb855'],[-117,394,80,54,'#ffc86a']
      ];
      for(const [x,y,w,h,tint] of pools){
        c.save();c.translate(x,y);c.scale(1,h/w);
        const gradient=c.createRadialGradient(0,0,0,0,0,w);
        gradient.addColorStop(0,tint+'de');gradient.addColorStop(.46,tint+'a0');gradient.addColorStop(1,tint+'00');
        c.globalCompositeOperation='destination-out';rect(-w,-w,w*2,w*2,gradient);
        c.globalCompositeOperation='source-over';c.globalAlpha=.16;rect(-w,-w,w*2,w*2,gradient);
        c.restore()
      }
    }else{
      // Low sun falls in strips between the mullions.
      for(let i=0;i<5;i++)plane(-14,191+i*60,161,39,0,'#ffda782e');
      for(let i=0;i<3;i++)plane(190+i*48,-14,31,128,0,'#ffd27a35')
    }
    return layer
  }
  function lighting(ctx,minute,time=0){
    const {night,glow}=phase(minute);
    if(!night)return;
    ctx.save();
    ctx.globalAlpha=night;ctx.drawImage(lights[1]??=lightMap(true),-520,-110);
    if(glow>0){ctx.globalAlpha=glow;ctx.drawImage(lights[0]??=lightMap(false),-520,-110)}
    // Slow, subtle pulses on the two light strips below the floor.
    if(!reflection){
      reflection=surface(816,96);c=reflection.getContext('2d');
      for(const d of [-1,1])line([408+d*218,93],[408+d*405,0],cyan,2)
    }
    ctx.globalAlpha=night*(.23+.16*Math.sin(time*1.35));ctx.drawImage(reflection,-408,374);
    ctx.restore()
  }
  // Each prop has its own native-size sprite and a local floor anchor.
  function piece(x,y,w,h,paint){
    const prev=c,img=surface(w,h);
    c=img.getContext('2d');c.translate(-x,-y);paint();c=prev;
    return {img,x,y}
  }
  function ease(t,a=0,b=1){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u)
  }
  function place(sprite,x,y,alpha=1,flip=false){
    if(alpha<=0)return;
    c.save();c.translate(round(x),round(y));if(flip)c.scale(-1,1);
    c.globalAlpha*=alpha;c.drawImage(sprite.img,sprite.x,sprite.y);c.restore()
  }
  function slide(sprite,u,x,y,dx,dy,flip=false){
    place(sprite,x+(1-u)*dx,y+(1-u)*dy,ease(u,0,.4),flip)
  }
  // Three mobile backdrops. All artwork is drawn once at its native pixel size.
  let studio;
  function podcastSet(){
    const gold='#ffd07e',warm='#fff3c8',deep='#1d234a';
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const casters=[-59,-26,26,59];
    function books(x,y,colors,n){
      for(let j=0;j<5;j++){
        const h=7+(j*7+n)%5,w=j===3?3:2;
        rect(x,y-h,w,h,colors[(n+j)%colors.length]);
        rect(x,y-h+2,w,1,'#ffecbe66');rect(x,y-2,w,1,'#1b112f88');
        x+=w+1
      }
    }
    function mapWall(facts){
      const edge=facts?'#398dff':'#6653ff',spines=['#31387b','#5556af','#242960','#51468f'];
      rect(-68,-105,137,76,'#0e1128');
      for(let x=-66;x<=66;x+=3)rect(x,-103,1,71,'#212043');
      // Raking light picks out the relief behind the neon channel lettering.
      const coast=[[-45,-74],[-40,-78],[-41,-83],[-36,-90],[-30,-87],[-32,-84],
        [-28,-81],[-25,-86],[-18,-83],[-16,-89],[-13,-89],[-11,-83],[-9,-90],
        [-5,-89],[-4,-93],[4,-98],[8,-95],[4,-92],[11,-90],[14,-86],[22,-89],
        [25,-86],[32,-89],[37,-94],[46,-90],[42,-85],[45,-82],[38,-80],[35,-75],
        [38,-70],[37,-64],[33,-69],[33,-78],[29,-74],[21,-73],[18,-67],[24,-65],
        [26,-55],[23,-48],[20,-55],[12,-56],[6,-51],[0,-54],[-5,-50],[-11,-55],
        [-18,-54],[-21,-60],[-27,-57],[-30,-60],[-33,-55],[-40,-60],[-37,-65],[-43,-67]];
      c.save();c.translate(0,2);poly(coast,'#244fc2');c.restore();
      poly(coast,'#283865');
      for(let j=0;j<coast.length;j++){
        const a=coast[j],b=coast[(j+1)%coast.length];
        line(a,b,b[0]>a[0]?'#50669e':'#142041')
      }
      for(let n=0;n<200;n++){
        const x=(n*43)%75-37,y=-82+(n*29)%22;
        rect(x,y,1+n%4,1,n%3?'#98cfff29':'#02052d55')
      }
      for(const x of [-21,0,21])halo(x,-72,23,'#1152ff');
      for(const d of [-1,1]){
        letters('СОЮЗНЫЙ',-21+d,-75,0,1,'#072e9a');
        letters('СОЮЗНЫЙ',-21,-75+d,0,1,'#0e44d0')
      }
      letters('(СОЮЗНЫЙ)',-25,-75,0,1,'#ddf5ff');
      for(const x of [-67,48]){
        rect(x,-103,20,73,'#0e0e29');
        for(let j=0;j<4;j++){
          const y=-87+j*17;
          if((j+Number(x<0)+Number(facts))%2)books(x+2,y,spines,j);
          else{
            const a=x+10;
            oval(a,y-7,4,4,'#323967');oval(a-1,y-8,3,3,'#6577b7');
            rect(a-1,y-4,2,4,'#6962a3');rect(a-4,y-1,8,1,'#9283f0')
          }
          rect(x,y,20,4,edge+'42');rect(x,y,20,1,edge);rect(x+2,y+1,16,1,'#aaaaff')
        }
      }
      rect(-47,-38,95,6,'#163da4');rect(-47,-37,95,2,edge);rect(-47,-36,95,1,'#7aaaff')
    }
    function archiveWall(){
      rect(-68,-105,137,76,'#291d25');
      for(let x=-65;x<67;x+=5)rect(x,-104,2,72,'#382528');
      for(let j=0;j<4;j++){
        const y=-87+j*17;
        books(-65,y,['#8d4431','#604338','#896036','#6f3632'],j);
        rect(-67,y,20,2,'#9b6343');rect(-67,y,20,1,'#d69c5c')
      }
      // Sunlit wooden blinds, blackboard and brass picture light.
      rect(-46,-100,24,49,'#170f1b');
      for(let j=0;j<15;j++){
        const y=-97+j*3;
        rect(-44,y,20,2,'#be6631');rect(-44,y,20,1,'#ffc16b');
        line([-22,y],[-9,y+6],'#fea63740')
      }
      for(const x of [-41,-29])rect(x,-97,1,45,'#4e2818');
      rect(-17,-94,32,32,'#996439');rect(-16,-93,30,30,'#452e2c');rect(-14,-91,26,26,'#242328');
      rect(-10,-97,18,3,gold);rect(-9,-96,16,2,warm);halo(-1,-93,20,'#ffad44');
      // Three rows of dates on a three-by-five LED grid.
      rect(17,-91,31,29,'#7c5039');rect(18,-90,29,27,'#110f1b');
      const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
      ['261985','212015','121955'].forEach((date,j)=>{
        const col=['#ff5b50','#8fff6b','#ffca55'][j],y=-88+j*8;
        rect(19,y-1,27,7,col+'18');
        for(let k=0;k<6;k++){
          const x=20+k*4+(k>1?2:0),s=digits[date[k]];
          for(let n=0;n<5;n++)for(let bit=0;bit<3;bit++){
            if(s[n]&(4>>bit))rect(x+bit,y+n,1,1,col)
          }
        }
      });
      // Instrument panel and drawers of the card catalogue.
      rect(50,-101,16,67,'#19141c');
      for(let j=0;j<4;j++){
        const x=54+7*(j%2),y=-93+12*(j>>1);
        oval(x,y,3,4,'#b67a43');oval(x,y,2,3,warm);line([x,y],[x+(j%2?1:-1),y-2],ink)
      }
      for(let j=0;j<16;j++)rect(52+4*(j%3),-73+5*Math.floor(j/3),2,3,j%3?'#89512f':gold);
      for(let j=0;j<3;j++)for(let i=0;i<8;i++){
        const x=-45+12*i,y=-53+j*7;
        rect(x,y,11,6,'#593935');rect(x,y,11,1,'#89543a');rect(x+4,y+2,4,1,gold)
      }
      for(const x of [-21,45]){
        rect(x,-104,1,8,ink);halo(x,-95,11,'#ff8b21');oval(x,-95,1,2,warm)
      }
    }
    function fabric(){
      // Overlapping arcs woven into the grey cloth. The gobo projects the channel mark.
      for(let j=0;j<74;j++){
        const y=-104+j,bend=round((j-42)**2*.008);
        let start=-67,prev=-1;
        for(let x=-67;x<=68;x++){
          const a=Math.abs(x),band=((a+bend+6)%32<11)+((a-bend+38)%32<11);
          if(prev!==band||x===68){
            if(x>start)rect(start,y,x-start,1,['#919da7','#727e89','#5b6673'][prev]);
            start=x;prev=band
          }
        }
        rect(-67,y,135,1,j%3?'#29415b09':'#eaffff0f')
      }
      for(const d of [-1,1])for(let i=0;i<3;i++)rect(d*(54+i*5)-2,-104,5,74,'#18344834');
      oval(0,-79,22,22,'#fcffff29');oval(0,-79,21,21,'#ffffff3d');
      oval(0,-79,20,20,'#ffffff9e');oval(0,-79,5,5,'#465661');rect(0,-80,21,2,'#465661')
    }
    function backdrop(i){
      // A single frame rolls on a low steel dolly. The side casters stay visible.
      oval(0,-20,72,8,'#25193550');
      for(const x of casters){
        rect(x-1,-29,3,6,shade);oval(x,-21,4,4,ink);oval(x,-21,2,2,'#abb8c7');rect(x,-21,1,1,ink)
      }
      rect(-70,-106,141,79,ink);rect(-69,-107,139,2,'#5e6578');
      rect(-68,-105,137,76,'#1a1b29');
      if(i===2)archiveWall();else if(i===3)fabric();else mapWall(i===0);
      rect(-70,-29,141,2,'#627589');rect(-66,-27,133,2,deep);
      for(const x of [-68,68])for(const y of [-104,-29])rect(x,y,1,1,ice)
    }
    function rollIn(sprite,u){
      const progress=ease(u,.17,.54);
      if(reduced?.matches){place(sprite,0,0,progress);return}
      slide(sprite,progress,0,0,80,-40);
      if(progress<=0||progress>=1)return;
      const distance=80*(1-progress),angle=distance/4;
      c.save();c.globalAlpha*=ease(progress,0,.4);
      c.translate(round(distance),round(-distance/2));
      for(const x of casters)rect(x+2*Math.cos(angle),-21+2*Math.sin(angle),1,1,white);
      c.restore()
    }
    // Side flats travel with the central rolling wall, then open into a bay.
    // Foreshorten each outer edge to give the side returns their own perspective.
    function wings(sprite,u){
      const amount=ease(u,.49,.73);
      if(amount<=0)return;
      const width=reduced?.matches?30:round(30*amount);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        c.globalAlpha*=ease(amount,0,.24);
        for(let i=0;i<width;i++){
          const x=70+i,y=-106+round(i*.52);
          const sx=round(i*28/width);
          c.drawImage(sprite.img,d>0?136-sx:10+sx,3,1,77,x,y,1,77);
          rect(x,y,1,77,d===1?'#20193835':'#16142f17');
          rect(x,y-1,1,2,ink);rect(x,y+76,1,3,'#21243b');rect(x,y+76,1,1,'#8691a9')
        }
        const x=69+width,y=-106+round(width*.52);
        rect(x,y,3,79,ink);rect(x,y,1,78,'#a0afc4');
        for(const h of [2,72])rect(x,y+h,2,2,ice);
        rect(x-1,y+78,3,4,shade);oval(x,y+83,3,3,ink);oval(x,y+83,1,1,ice);
        c.restore()
      }
    }
    function chair(){
      oval(0,0,17,5,'#18133066');
      for(const x of [-11,9])rect(x,-8,3,10,ink);
      oval(-4,-20,13,10,ink);rect(-17,-20,27,12,ink);
      oval(-4,-20,12,9,'#46445b');rect(-16,-20,25,11,'#383346');
      oval(-1,-6,16,6,ink);oval(-1,-8,15,5,'#655765');
      rect(-17,-16,5,10,ink);rect(-16,-16,1,8,'#a5a1aa')
    }
    function stand(){
      for(const j of [-1,1])line([0,-19],[10*j,1],ink,2);
      rect(-1,-40,3,42,ink);rect(0,-20,1,22,'#95abc8')
    }
    function lamp(){
      oval(0,-42,15,16,ink);oval(0,-42,14,15,'#596887');
      oval(2,-42,12,14,gold);oval(2,-42,11,13,warm);oval(2,-42,9,11,white);
      rect(-4,-39,2,3,'#fff0c9');rect(-3,-43,1,4,'#fff0c9')
    }
    function mic(x,y,dir){
      oval(x,y+1,4,2,'#633548');oval(x,y,4,2,shade);
      const joint=[x-3*dir,y-10],tip=[x+7*dir,y-17];
      line([x,y],joint,ink,3);line(joint,tip,ink,3);
      line([x+1,y],joint,'#9b95b6');line(joint,tip,'#b0c1db');
      oval(joint[0]+1,joint[1]+1,2,2,deep);rect(joint[0],joint[1],2,2,gold);
      oval(tip[0],tip[1],4,5,ink);oval(tip[0],tip[1]-1,3,3,'#48567d');
      rect(tip[0]-2,tip[1]-3,4,1,'#b6cbde');rect(tip[0]-3,tip[1]+2,7,1,cyan)
    }
    function rug(i){
      const edge=['#3473e5','#524dd5','#d09253','#b6c8ce'][i];
      oval(0,0,69,32,ink);oval(0,0,67,31,edge);
      oval(0,0,65,30,['#26365c','#29294a','#603c33','#5c6974'][i]);
      if(i===2)for(let j=0;j<52;j++){
        const a=j*Math.PI/26;
        rect(61*Math.cos(a)-1,27*Math.sin(a)-1,2,2,gold)
      }
    }
    function table(i){
      const history=i===2;
      oval(0,14,39,9,'#19152e66');
      for(const x of [-30,25])rect(x,1,6,16,history?'#4a2d2b':ink);
      const top=[[-27,-8],[27,-8],[39,7],[-39,7]];
      rect(-39,6,78,6,ink);rect(-38,7,76,3,history?'#915234':'#383748');
      poly(top,history?'#b66f41':'#43485f');
      rect(-38,6,76,1,history?'#efaa5c':'#969cae');
      if(history){
        for(let j=0;j<4;j++)rect(-26+j*11,-5+3*j,18,1,'#56222155');
        rect(-3,-3,14,7,'#542c2d');rect(-3,-2,13,4,'#eac48b');rect(-4,-5,15,5,'#733634');
        rect(-2,-4,2,3,gold);rect(17,-4,10,7,warm);rect(18,-2,7,1,'#b59264');
        oval(-15,1,5,2,'#633525');oval(-15,0,4,1,gold);
        rect(-16,-11,2,11,'#81502e');rect(-15,-11,1,11,gold);
        halo(-13,-10,12,'#ffc251');
        oval(-13,-11,7,5,'#7c422d');oval(-13,-12,6,4,'#cf8744');
        oval(-13,-9,6,2,gold);rect(-17,-9,9,1,warm)
      }else{
        rect(-28,-7,57,1,'#547afd');rect(-20,-6,41,2,'#5373ee56');
        for(const x of [-24,21]){
          oval(x+1,-1,4,2,shade);rect(x-1,-7,6,6,'#7699b8');
          rect(x,-5,4,3,'#493532');rect(x,-7,4,1,ice)
        }
        rect(-8,-2,15,6,'#c8dbed');rect(-7,0,10,1,'#6885a6');
        rect(-11,5,23,9,ink);rect(-10,6,21,7,'#1d3056');rect(-9,12,19,1,'#627496')
      }
    }
    function camera(turn){
      oval(0,1,16,5,'#26164042');
      for(const [x,y] of [[4,-6],[11,2],[-12,2]]){
        line([0,-29],[x,y],ink,3);line([0,-27],[x,y],'#7483a1');
        oval(x,y,3,2,ink);rect(x-1,y,2,1,ice)
      }
      rect(-2,-32,5,14,ink);
      // Rotate the housing and matte box in floor coordinates around the pan head.
      const cs=Math.cos(turn),sn=Math.sin(turn);
      const q=(x,y,z)=>p(x*cs-y*sn,x*sn+y*cs,z);
      function part(x,y,w,d,z,h,[top,l,r]){
        const a=x+w,b=y+d,t=z+h;
        poly([q(x,b,z),q(a,b,z),q(a,b,t),q(x,b,t)],l);
        poly([q(a,y,z),q(a,b,z),q(a,b,t),q(a,y,t)],r);
        poly([q(x,y,t),q(a,y,t),q(a,b,t),q(x,b,t)],top)
      }
      part(-9,-7,16,15,29,13,navy);
      part(-16,-4,9,8,31,9,['#333751',ink,'#505477']);
      part(-18,-7,3,14,29,13,navy);
      line(q(-8,8,42),q(6,8,42),ice);
      const [x,y]=q(7,-2,41);
      rect(x-3,y-6,10,7,ink);rect(x-2,y-5,8,5,blue);
      rect(x,y-4,2,2,ice);rect(-5,-52,10,5,ink);rect(-4,-51,8,3,shade);
      line(q(5,1,34),q(16,2,28),ink,2)
    }
    const looks=[];
    function recordingSet(i){
      if(!Number.isInteger(i)||i<0||i>3)i=0;
      return looks[i]??={
        backdrop:piece(-73,-108,146,98,()=>backdrop(i)),
        rug:piece(-70,-33,140,66,()=>rug(i)),
        table:i===3?null:piece(-41,-24,82,49,()=>table(i)),
        spill:piece(-32,-32,64,64,()=>halo(0,0,32,['#4287ff','#575bff','#ffb947','#deefff'][i]))
      }
    }
    return {recordingSet,rollIn,wings,chair:piece(-22,-34,44,42,chair),
      mic:piece(-6,-23,18,28,()=>mic(0,0,1)),
      stand:piece(-12,-41,25,45,stand),lamp:piece(-16,-59,32,34,lamp),
      cameras:Array.from({length:9},(_,i)=>piece(-30,-57,55,64,()=>camera((i-4)*.085)))
    }
  }
  // Ease between the wide, left and right marks. A seek starts at its new mark.
  const tracks=new WeakMap();
  function framing(ctx,scene,time,layout){
    const goal=layout.shot===1?-1:layout.shot===2?1:0;
    let track=tracks.get(ctx);
    if(!track||track.show!==scene.start||time<track.time||time-track.time>1){
      track={show:scene.start,from:goal,to:goal,start:time};tracks.set(ctx,track)
    }
    const pos=track.from+(track.to-track.from)*ease(time-track.start,0,1.15);
    if(track.to!==goal){track.from=pos;track.to=goal;track.start=time}
    track.time=time;return pos
  }
  function podcast(ctx,scene,time,layer,layout){
    const two=scene.count===2,m=scene.minutes,live=scene.phase==='recording';
    const u=layout?.progress??1;
    if(u<=0)return;
    const history=scene.backdrop==='archive',meet=scene.backdrop==='cloth';
    const kit=studio??=podcastSet(),set=kit.recordingSet(history?2:meet?3:0),prev=c;
    const focus=layout?framing(ctx,scene,time,layout):0;
    const elapsed=Number.isFinite(layout?.minute-scene.start)?layout.minute-scene.start:m;
    const search=layout?1-.68*ease(elapsed,-1,0)*(1-ease(elapsed,60,61)):0;
    const cyclorama=scene.venue==='studio';
    c=ctx;c.save();c.translate(cyclorama?0:-320,cyclorama?80:240);
    if(layer!=='front'){
      slide(set.rug,ease(u,cyclorama ? .23:0,cyclorama ? .42:.3),0,0,37,19);
      kit.rollIn(set.backdrop,u);
      if(cyclorama)kit.wings(set.backdrop,u);
      if(!history){
        if(two)slide(kit.chair,ease(u,.31,.61),0,-16,55,28);
        slide(kit.chair,ease(u,.36,.67),-32,0,-42,21);
        slide(kit.chair,ease(u,.44,.72),32,0,49,25,true)
      }
      for(const side of [-1,1]){
        const a=layout?ease(u,side<0 ? .48 : .54,.84):Number(m>=-12&&m<63);
        if(!a)continue;
        const sweep=side*focus+search*Math.sin(1.6*time+side);
        const x=side*(76+round((1-a)*36+3*sweep)),y=round((1-a)*18+2*sweep);
        const alpha=ease(a,0,.4),dx=round(2*sweep);
        place(kit.stand,x,y,alpha);
        place(kit.lamp,x+dx,y,alpha,side>0);
        place(set.spill,x+dx,y-42,alpha*ease(a,.6,1)*(.35+.12*side*focus))
      }
    }else{
      const table=ease(u,.5,.79);
      if(set.table)slide(set.table,table,0,0,0,43);
      const sound=layout?ease(u,.75,.98):Number(m>=-8&&m<62);
      if(!history&&sound){
        const microphone=(x,y)=>{
          if(meet){
            const base=y+round((1-sound)*14);
            c.save();c.globalAlpha*=ease(sound,0,.4);
            oval(x,base+9,6,2,ink);rect(x-1,base,3,9,ink);rect(x,base,1,8,'#8894ac');
            c.restore()
          }
          slide(kit.mic,sound,x,y,meet?0:Math.sign(x)*4,14,x<0)
        };
        if(two)microphone(1,-6);
        microphone(-14,0);microphone(14,0)
      }
      for(const side of [-1,1]){
        const a=layout?ease(u,side<0 ? .57 : .64,side<0 ? .94 : 1):Number(m>=-10&&m<63);
        if(!a)continue;
        const active=side*focus,sweep=search*Math.sin(time*1.35+side*2);
        const x=side*round(77+(1-a)*33-4*active+4*sweep);
        const y=round(35+(1-a)*17-5*active+6*sweep);
        const turn=round(4+2*active+2*sweep);
        const alpha=ease(a,0,.4);
        place(kit.cameras[turn],x,y,alpha,side<0);
        if(live)rect(x-4,y-51,8,3,active<-.45?'#9b2746':'#ff3a52')
      }
      if(live)recording(time,!history&&!meet,cyclorama)
    }
    c.restore();c=prev
  }
  function recording(time,mixer,cyclorama){
    const on=Math.sin(time*4)>-.55;
    c.save();c.translate(0,cyclorama?-114:-61);
    for(const x of [-10,8])rect(x,-48,3,7,ink);
    rect(-15,-58,31,11,'#4e193f');rect(-14,-57,29,9,'#c91f44');
    oval(-9,-53,2,2,on?white:'#ff8291');
    const rec=['11001110111','10101000100','11001100100','10101000100','10101110111'];
    rec.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]==='1')rect(i-3,-55+j,1,1,white)});
    c.restore();
    if(!mixer)return;
    for(let i=0;i<7;i++){
      const n=1+Math.floor(2.4*(1+Math.sin(i*1.6+time*8)*Math.cos(i+time*3)));
      rect(i*3-9,12-n,2,n,'#32f8c3');if(n>3)rect(i*3-9,12-n,2,1,'#ffba3d')
    }
  }
  // The after-hours set is only built when the first night begins. Artwork is
  // kept in native pixel units. No changes to the daytime floor or hit map.
  const clubInk='#180f40',brass='#ffb749',rose='#ff4fa6',mint='#55ffe7';
  const neon=[cyan,'#45afff','#aa87ff','#f06dff','#ff609c','#ffc270',mint];
  function halo(x,y,r,col){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,col+'8a');glow.addColorStop(.4,col+'40');glow.addColorStop(1,col+'00');
    rect(x-r,y-r,2*r,2*r,glow)
  }
  function sparkle(x,y,n,col){
    rect(x-n,y,2*n+1,1,col);rect(x,y-n,1,2*n+1,col);
    if(n>=3)rect(x-1,y-1,3,3,col);
    rect(x,y,1,1,white)
  }
  function nightCurtain(){
    // Velvet pleats follow the two 45-degree walls. Two pairs of swags
    // are tied back at their sides and edged with amber braid.
      for(let i=0;i<180;i++){
        const x=i,top=round(i/2)-99,bottom=top+80;
        rect(x,top,1,80,clubInk);
        const fold=Math.floor((Math.sin(i*.53)+1)*1.99);
        rect(x,top+3,1,75,['#21114f','#32186c','#3d2178','#482780'][fold]);
        const swag=19+Math.sin(i*Math.PI/90)*9*(i<90?1:-1);
        for(let j=0;j<=81;j++){
          const width=15+Math.min(50,Math.abs(j-52)*1.1);
          if(j<swag||i>178-width){
            const f=Math.floor((Math.sin(.55*i+j*.14)+1)*1.99);
            rect(x,top+j,1,1,['#5e123d','#951643','#bd2551','#dc3d53'][f]);
            if((j===51||j===52)&&i>178-width)rect(x,top+j,1,1,brass)
          }
        }
        rect(x,top,1,2,brass);rect(x,top+3,1,1,'#ffec9b');
        rect(x,top+swag,1,2,'#ee8747');rect(x,top+swag,1,1,'#ffdf89');
        if(i%6===0)rect(x,top+swag+2,1,2,brass);
        if(i%11===5){rect(x-2,top+6,5,4,'#a34542');rect(x-1,top+6,3,3,'#fff9b8')}
        if(i%14===7&&i<144)sparkle(x,bottom-7-(i*7%34),2,'#ffe7a1')
      }
      for(const i of [48,113]){
        const x=i,y=i/2-75;
        rect(x-1,y,3,10,ink);rect(x-7,y+6,15,8,ink);
        rect(x-6,y+7,13,2,'#7164bc');rect(x-6,y+12,13,4,brass);
        rect(x-5,y+13,11,2,white);halo(x,y+15,19,i===48?rose:brass)
      }
  }
  function festoon(){
      // Festoon bulbs follow the window soffits towards the outer bays.
      for(let i=186;i<=505;i++){
        const y=i/2-92+9*Math.abs(Math.sin((i-186)*Math.PI/80));
        rect(i,y,1,2,clubInk);
        if(i%12===2){
          const col=neon[((i-2)/12)%neon.length];
          const x=i;rect(x-1,y+1,3,5,ink);
          halo(x,y+7,10,col);oval(x,y+7,3,3,col);rect(x-1,y+5,2,3,white)
        }
      }
  }
  function nightStage(){
    // A bulb-lined riser with an inlaid channel emblem.
    for(const [y,w,h,col] of [[65,104,50,ink],[63,103,50,'#710e4c'],[59,103,50,brass],[58,102,49,'#b82255'],[56,96,46,'#f77c64'],[56,94,45,'#6e185a'],[56,87,41,'#84205e']])oval(0,y,w,h,col);
    for(let i=0;i<21;i++){
      const a=i*Math.PI/20;rect(101*Math.cos(a)-1,62+50*Math.sin(a),3,2,'#fff2a1')
    }
    oval(0,59,48,22,'#ac255e');oval(0,59,12,5,'#802260');rect(0,58,50,2,'#802260');
  }
  function marquee(){
    rect(-37,-67,75,25,ink);rect(-38,-66,77,23,ink);
    rect(-36,-66,73,23,brass);rect(-35,-65,71,21,'#930d4f');rect(-33,-62,67,15,'#2b1052');
    for(let i=-31;i<=31;i+=5)for(const y of [-64,-46])rect(i,y,2,2,'#fff2b0');
    letters('(СОЮЗНЫЙ)',-26,-58);
    for(const d of [-1,1])sparkle(d*30,-55,2,brass)
  }
  function danceFloor(shift,row){
    // Drop-in LED tiles on the meeting room rug. Blend two palettes rather
    // than flashing between frames. Each light has its own dark gasket.
    if(row===undefined||row===-1){
      plane(-65,-57,130,114,0,clubInk);plane(-63,-55,126,110,0,shift?rose:cyan);
      plane(-62,-54,124,108,0,'#2f2469')
    }
    for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      if(row!==undefined&&i!==row)continue;
      const col=neon[(i+2*j+shift)%7],x=i*15-60,y=j*15-52;
      plane(x,y,14,14,0,col);plane(x+1,y+1,12,12,0,'#19106540');
      plane(x+2,y+2,10,10,0,'#fff4fa38');
      plane(x+1,y+1,11,1,0,'#fcfff889')
    }
  }
  function bottleRack(){
    // The old drinks trolley stays in place. The bar is fitted into its
    // window bay, keeping the tower clock and the floor number visible.
    c.save();c.translate(-453,209);
    box(-2,-40,4,80,10,42,['#d8a1ff','#472467','#381c50']);
    for(let i=0;i<2;i++){
      const z=9+i*21;
      box(0,-40,8,80,z,3,['#e38688','#881c5f','#773d6f']);
      line(p(8,-40,z+1),p(8,40,z+1),i?mint:rose,2);
      for(let j=0;j<9;j++){
        const [x,y]=p(5,-35+8*j,z+3),col=[brass,rose,'#b495ff',mint,cyan][(i+j)%5];
        const h=7+(j*7+i*2)%5;
        rect(x-2,y-h+3,5,h-3,col);rect(x-1,y-h,3,4,col);
        rect(x-2,y-h,4,1,white);rect(x-1,y-4,3,2,'#fffada')
      }
    }
    c.translate(-3,-57);
    halo(0,0,35,rose);rect(-20,-8,41,17,clubInk);rect(-19,-9,39,19,clubInk);
    for(const d of [-1,1]){rect(-18,d*8,37,1,rose);rect(d*19,-7,1,15,rose)}
    const sign=['111100111001110','100001000101001','111001000101001','100101111101110','100101000101000','100101000101000','111001000101000'];
    sign.forEach((s,y)=>{for(let x=0;x<s.length;x++)if(s[x]==='1')rect(x-3,y-3,1,1,'#ffeeae')});
    line([-16,-3],[-12,1],mint);line([-8,-3],[-12,1],mint);rect(-16,-4,9,1,mint);
    rect(-12,1,1,4,mint);rect(-15,4,7,1,mint);rect(-11,-5,2,2,brass);
    c.restore()
  }
  function gamesTable(){
    // The existing conference table is three joined tiles. Place a felt
    // runner over it, with cards, stacks of tokens and a miniature board.
    c.save();c.translate(0,365);
    plane(-47,-15,94,30,0,'#8e3f40');plane(-46,-14,92,28,0,brass);
    plane(-45,-13,90,26,0,'#075761');plane(-42,-11,84,22,0,'#128572');
    const card=(x,y,n)=>{
      plane(x,y,8,11,1,ice);plane(x+1,y+1,6,9,1,white);
      const [u,v]=p(x+4,y+5,1);
      rect(u-1,v-1,3,3,n%2?'#e83351':ink);rect(u,v+2,1,1,n%2?'#e83351':ink)
    };
    for(let i=0;i<3;i++)card(-40+i*10,-6,i);
    for(const [x,y,n,col] of [[-6,1,3,rose],[0,2,2,cyan],[-2,5,2,brass],[7,6,4,'#98aaff']]){
      for(let i=0;i<n;i++){
        oval(x,y-i*2,3,2,ink);oval(x,y-i*2-1,3,1,col);rect(x-1,y-i*2-1,2,1,white)
      }
    }
    plane(15,-13,26,26,0,ink);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)plane(16+i*4,-12+j*4,4,4,0,(i+j)%2?'#8f5268':'#ffeebc');
    for(const [x,y,col] of [[20,5,white],[17,10,rose],[35,14,white],[32,18,rose],[23,18,white],[42,13,rose]]){
      oval(x,y,3,1,ink);rect(x-1,y-3,3,4,col);oval(x,y-4,2,2,col);rect(x-1,y-5,1,1,white)
    }
    c.restore();
  }
  function drinksTray(){
    // Two flutes, a lime cocktail and bottles on the low table in the lounge.
    c.save();c.translate(-320,244);
    plane(-15,-10,30,20,0,'#50204c');plane(-14,-9,28,18,0,'#a74569');
    for(const [x,y,col] of [[-3,-4,'#0eb397'],[4,-1,'#ae369b']]){
      rect(x-3,y-10,7,10,ink);rect(x-1,y-16,3,7,ink);
      rect(x-2,y-9,5,8,col);rect(x,y-15,1,6,col);rect(x-2,y-6,5,3,'#ffeabb');
      rect(x-1,y-16,3,2,brass);rect(x-1,y-9,1,3,mint)
    }
    for(const [x,y,col] of [[-13,1,brass],[0,6,rose],[13,1,mint]]){
      rect(x-3,y,7,1,white);rect(x,y-5,1,5,ice);
      poly([[x-5,y-11],[x+5,y-11],[x,y-4]],ice);
      poly([[x-4,y-10],[x+4,y-10],[x,y-5]],col);
      rect(x-5,y-12,11,1,white);oval(x+4,y-12,2,2,'#c7fc71')
    }
    c.restore()
  }
  const club={};
  function buildClub(){
    const prev=c;
    club.back=surface(1040,524);c=club.back.getContext('2d');c.translate(520,16);
    poly([[0,-16],[512,240],[0,496],[-512,240]],'#2a085764');
    for(const [x,y,r,col] of [[-320,215,100,'#ff6048'],[0,366,114,'#6885ff'],[-16,240,126,'#9b37ff'],[352,177,106,'#2b53ff']])halo(x,y,r,col);
    for(const dir of [-1,1]){
      for(let x=0;x<506;x++){
        const y=496-x*.5;
        rect(dir*x,y,1,2,dir===1?rose:mint);rect(dir*x,y+4,1,1,'#e3ceff')
      }
    }
    club.curtain=piece(-1,-101,184,177,nightCurtain);
    club.lights=piece(182,-4,337,196,festoon);
    club.stage=piece(-106,5,212,114,nightStage);
    club.sign=piece(-40,-69,80,30,marquee);
    club.bar=piece(-498,115,98,118,bottleRack);
    club.games=piece(-64,331,128,68,gamesTable);
    club.tray=piece(-348,220,56,40,drinksTray);
    club.tiles=[0,3].map(shift=>piece(-124,-62,248,124,()=>danceFloor(shift)));
    club.base=piece(-124,-62,248,124,()=>danceFloor(0,-1));
    club.rows=Array.from({length:8},(_,i)=>
      piece(i*15-114,Math.floor(i*7.5)-57,124,62,()=>danceFloor(0,i)));
    club.ball=mirrorBall();
    c=prev
  }
  function mirrorBall(){
    const sphere=surface(116,116);c=sphere.getContext('2d');c.translate(58,58);
    halo(0,0,58,'#35adff');halo(0,0,36,'#d684ff');
    oval(0,0,22,22,clubInk);oval(0,0,21,21,'#593d9d');
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const x=i*4,y=j*4;
      if(x*x+y*y>366)continue;
      const col=['#9c7ff9','#e197ff','#278dff',mint,'#81dbff','#f4e3ff'][(i*i+4*j*j+3*i+j+32)%6];
      rect(x-1,y-1,3,3,col);
      if(i+j>3)rect(x-1,y-1,3,3,'#3f187b70')
    }
    sparkle(-7,-8,5,white);
    return sphere
  }
  function nightlife(ctx,minute,time=0,layer='back',layout){
    if(minute>=300&&minute<1170)return;
    const u=layout?.progress??1;
    if(u<=0)return;
    const prev=c;
    if(!club.back)buildClub();
    c=ctx;c.save();
    const glow=ease(u,.67,1);
    if(layer==='back'){
      c.globalAlpha=ease(u,0,.62);c.drawImage(club.back,-520,-16);
      c.globalAlpha=1;
      for(const d of [-1,1]){
        const flip=d<0;
        slide(club.curtain,ease(u,flip ? .03 : .08,.4),flip?1:0,0,d*68,34,flip);
        slide(club.lights,ease(u,.28,.59),flip?1:0,0,0,-29,flip)
      }
      slide(club.stage,ease(u,.15,.46),0,0,0,44);
      slide(club.sign,ease(u,.35,.62),0,0,0,-38);
      slide(club.bar,ease(u,.31,.66),0,0,56,-28);
      // Slide each bank of LEDs into its socket, then use the two complete
      // cached palettes for the rest of the night.
      if(u<.77){
        slide(club.base,ease(u,.15,.43),-16,244,48,24);
        for(let i=0;i<8;i++){
          const a=.34+i*.035;
          slide(club.rows[i],ease(u,a,a+.18),-16,244,36,-18)
        }
      }else{
        place(club.tiles[0],-16,244);
        place(club.tiles[1],-16,244,ease(u,.77,.94)*(.5+.48*Math.sin(time*1.65)))
      }
      c.globalAlpha=glow;
      for(const d of [-1,1]){
        const x=d*(43+28*Math.sin(time*.85+d*.8));
        oval(x,59,29,14,'#ffcc6d77');oval(x,59,20,9,'#ffeca684');
        for(const [a,y,w,col] of [[d*48,-35,31,'#ffdf9166'],[d*113,-3,25,'#ea74fc55']]){
          c.fillStyle=col;c.beginPath();c.moveTo(a-6,y);c.lineTo(a+6,y);
          c.lineTo(x+w,59);c.lineTo(x-w,59);c.closePath();c.fill()
        }
      }
    }else{
      slide(club.games,ease(u,.62,.9),0,0,-33,-17);
      slide(club.tray,ease(u,.69,.97),0,0,30,15);
      // The moving reflections travel in offset lanes rather than strobing.
      for(let i=0;i<54;i++){
        const a=time*.3+i*1.31,r=82+(i*79)%323;
        const x=Math.cos(a)*r,y=241+Math.sin(a)*r*.49;
        c.globalAlpha=glow*(.28+.22*Math.sin(time*1.9+i));
        rect(x-2,y,5,2,neon[i%7]);rect(x-1,y-1,3,1,white)
      }
      const drop=ease(u,.45,.82),bx=-16,by=140-round((1-drop)*42);
      c.globalAlpha=ease(drop,0,.5);
      rect(bx-1,by-27,3,11,ink);rect(bx,by-27,1,11,ice);
      c.drawImage(club.ball,bx-58,by-58);
      for(const d of [-1,1]){
        for(let x=194;x<497;x+=24){
          const y=x/2-85+9*Math.abs(Math.sin((x-186)*Math.PI/80));
          c.globalAlpha=glow*(.55+.3*Math.sin(time*1.35+x*.08));
          sparkle(x*d,round(y),2,neon[((x-2)/12)%7])
        }
      }
      for(let i=0;i<5;i++){
        const a=time*.78+i*1.26;
        const x=bx+Math.sin(a)*16,y=by+i*5-10;
        c.globalAlpha=glow*(.6+.35*Math.cos(a*2));
        sparkle(round(x),y,2,white)
      }
    }
    c.restore();c=prev
  }
  return {project,build,skyline,stations,tower,windows,lighting,podcast,nightlife,tally,workScreen}
})();
