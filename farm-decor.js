// Три двора · distant homesteads in the same 64 × 32 pixel grid as FarmArt.
window.FarmDecor=(()=>{
  'use strict';
  const ink='#392435',wood='#673832',oak='#9c5330',plank='#d4813d',beam='#f3b35b',sun='#ffe999',paper='#fffacf';
  const palettes=[
    '653420 924328 d44926 f27c2e ffca63','852862 ac3d72 e56c9f ff96be ffd9dd',
    '175061 187674 21a88a 50d9ac a0f9cb','54315f 7d4486 9954bc bf7cf2 f3b1ff',
    '753634 ab512d de791f f8ac37 ffe884','334f87 5379b3 70a9d8 b0e6ff fffbfa',
    '7e213d b53644 ed5851 ff9872 ffc294','1c2753 343574 5343a0 7573ec c3b7ff',
    '284f37 3c7341 5e9d39 89c744 cdf276','642946 943859 bd4b83 e077a5 ffb5c2',
    '285580 3579a2 2fadd2 88e7ff e3fffe','482840 703440 965152 c07862 eeb880',
    '243954 29505d 397572 60998d a8cebf','73332b ae3f2a dd4f27 ff7938 ffb840',
    '113c42 0b594e 10865e 3ec77b a7f567','582953 86366a b34a9b e06ec1 ffb4ec',
    '60432b 966326 c68a21 f5bc36 fff38c','342763 552894 8239c2 b564fd f4b7ff',
    '203965 165e98 1284bd 27b7e9 93ebff','772739 a82133 d73744 ff6061 ffa477'
  ].map(row=>row.split(' '));
  // FarmArt keeps its RGBA data. Swap only clothing or shingles, preserving
  // face, wood, glass, all outlines and the original sprite's picking mask.
  function rgba(hex){
    const n=parseInt(hex,16);
    return (0xff000000|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;
  }
  const sources={
    house:['772f30','aa3530','da4630','fc6a39','ff9c45'],
    barn:['373452','28515b','337278','39938a','71cbab'],
    mill:['612c35','98333b','bc3132','f2552e','ff943d'],
    workshop:['232444','314675','38599a','5a86be','8fcfdb'],
    well:['452239','953857','d16056','ea795a','e5825c'],
    bakery:['632732','9b3633','cf5226','f88b26','ffbe55'],
    dairy:['273d53','236088','148eae','37b6c4','9ce6de'],
    market:['ac2c3b','','e44137','ff3c33','ff8060'],
    hero:['254a4c','346754 e89125','ec5142 54a76c 5071ae 69a849 efaa36','ffcf50 cf382f f8704c fb5a39','ff8b57 a5d049 8ea8d5 b5de55']
  };

  // Leave some of a shop's usual roof tint so it remains recognisable.
  function tint(hex,target,k){
    const src=parseInt(hex,16),dst=parseInt(target,16);
    const channel=s=>Math.round((src>>s&255)*(1-k)+(dst>>s&255)*k);
    return (0xff000000|(channel(0)<<16)|(channel(8)<<8)|channel(16))>>>0;
  }
  const maps=palettes.map(colors=>Object.fromEntries(Object.entries(sources).map(([kind,groups])=>{
    const map=new Map();
    const amount={barn:.61,workshop:.68,bakery:.73,dairy:.66,mill:.75}[kind]??1;
    groups.forEach((list,k)=>list&&list.split(' ').forEach(hex=>map.set(rgba(hex),tint(hex,colors[k],amount))));
    if(kind==='house'){
      map.set(rgba('ffeba0'),tint('ffeba0',colors[4],.52));
      map.set(rgba('dfaa70'),tint('dfaa70',colors[3],.38));
      map.set(rgba('90462b'),tint('90462b',colors[0],.72));
      map.set(rgba('bd652f'),tint('bd652f',colors[2],.70));
    }
    return [kind,map];
  })));
  // Miniature stained glass in the dormer. Each pane is two pixels across.
  // Island IDs follow the same order as the land palettes.
  const panes=[
    ['ea3420 ffa53b 8bda43 518837','....d.cc./.c..dcc../..ccdc.../.aaadaa../abbaaaba./abaaaaaa./aaaaaaaa./.aabaaa../..aa.aa..'],
    ['ff6593 fff4de ffc6d7 ffa630','...cbc.../...ccc.../bc.cc.cb./bccacccb./.ccddcc../..cadcc../.ccc.ccc./.cbc.cbc./..b...b..'],
    ['63e9ae b5ff96 fff4bf ff7a9c','....c..../.c.cdc.c./.dcdddc../..cddcc../a..ccc.aa/aba...aba/.aabbaa../..aaaa.../.........'],
    ['ca72ff f3c7ff a4fc61 38b775','....b..../.b.aa..b./aa.bab.a./.ab.a.ba./..a.d.a../cc.dddc../.cd.d.c../..cddd.../....d....'],
    ['df642c fdb039 fff09c 9f4d24','...ccccc./..cbbbbd./.bbbcbd../.bacbbd../.acabbd../.bcbbd.../.cddd..../c......../.........'],
    ['ffffff 9aeaff 79bcff d3fcff','....a..../.a.bab.a./..a.a.a../.b.aaa.b./aaaaaaaaa/.b.aaa.b./..a.a.a../.a.bab.a./....a....'],
    ['fa4d51 ff9d76 fff9be ffe077','....b..../.c..b..c./.b..b.cb./.bb.a.b../..baaab../.b.aa..b./.baaaab../...aa..../..ddd....'],
    ['fff897 ffa844 ffffff 958aff','....aa.../..aaa..c./.aaa..ccc/.aa....c./.aa....../.aab...d./..aaa.a../...aabb../....bb...'],
    ['68aa34 abea40 ffff98 15bc90','..bb..d../..ac.dd../..bb.dc../c.bb.dd../.dab.dd.c/..cb.ccd./..bb.dd../..bb.dd../..bb.dd..'],
    ['ff3c89 ffb8dc 84e549 a70e5d','..c..ccc./...ccc.../.aaaaaa../abababaa./daadaaad./.aaaaad../.adadad../..aaaa.../...dd....'],
    ['43d4ff 8cfaff ffffff 4290eb','....c..../...bcc.../..cbaba../.cbababa./abacaaabd/.aabdaab./..badaa../...bd..../....d....'],
    ['ca4124 ff8441 fff997 ffb969','...ccc.../...aaa.../...abb.../..ccccc../.bbbabbb./.bacada../.bbaaaa../..ccca.../...aaa...'],
    ['25785c 6ec78a ccf5c4 c17839','....c..../...cbb.../..cbbaa../...bba.../..cbbba../.cbbbaaa./..bbaba../cbbbaaaaa/....d....'],
    ['ed3822 ff8327 ffdc43 c45930','....c..../...bcb.../.b.abaa.b/.baabaaab/abbabaaba/.aaaaaaa./..bbaba../.ba.d.ab./....d....'],
    ['2ddc8d 93ffc4 ffffb1 149671','...baa.../..babaa../.babdbba./babdcdbba/abdcacdba/abbdcdbaa/.aabdbba./..aabaa../...ada...'],
    ['fe3f49 fff4d9 ffe19d f8903c','...aaa.../.aabbaa../.abaaaab./aabaabaaa/aaaaaaaaa/.ddddddd./...bcb.../..bbcbc../..bccbc..'],
    ['ffc222 ffff98 af4917 90cb3a','....b..../.b.aaa.b./..aacaa../.aacccaa./baacccaab/.aacccaa./..aacaa../.d.aaa.d./..ddadd..'],
    ['c161eb fcc2ff 9552d8 ffffff','....b..../...bba.../.d.baac../.baaaacb./.aacbacb./..acbac../..acbac../...cbc.../....b....'],
    ['fffcde ffcd5e 75dbff d5fffa','...bbb.../...b.b.../...bbb.../.aaaaaaa./....a..../a...a...a/aa..a..aa/.aaaaaaa./...aaa...'],
    ['f83327 ff7551 ffce48 b8e642','..ba.aa../.abaaaaa./.aaaaaaa./.aac.caa./..a.c.aa./.aaa.aaa./.baaaaaa./..aa.aa../....d....']
  ];
  function facade(out,{w,h,cx,cy},id){
    const pal=palettes[id];
    // Clip to existing pixels. Roof decorations and tassels keep the exact
    // silhouette that FarmArt uses for depth sorting and pointer tests.
    function box(x,y,a,b,hex){
      const color=rgba(hex);
      for(let j=cy+y;j<cy+y+b;j++)for(let i=cx+x;i<cx+x+a;i++){
        const k=j*w+i;if(i>=0&&i<w&&j>=0&&j<h&&out[k])out[k]=color;
      }
    }
    function disk(x,y,r,hex){
      for(let j=-r;j<=r;j++){
        const dx=Math.round(Math.sqrt(r*r-j*j));
        box(x-dx,y+j,2*dx+1,1,hex);
      }
    }
    const frost=id===5||id===10;
    const vine=[0,1,3,8,9,12,15,16,19].includes(id);
    const [colors,glyph]=panes[id],glass=colors.split(' ');
    // Follow the ridge and both eaves, not the sprite bounding box.
    for(let i=0;i<53;i++){
      const x=17+i,y=3-Math.round(i/2);
      if(frost){
        const len=(i*17%11);
        box(x,y-7-len%4,1,11+len%3,'91d0ee');
        box(x,y-8-len%3,1,10,'f9fdff');
        if(i%5===1)box(x,y,2,4+len%7,'cefcff');
        box(i-26,-56-Math.round(i/2),1,7+len%4,'ecfcff');
      }else if(vine&&i<49){
        const drop=(i*7%5)+(i%13===1?6:0);
        box(x,y-1,2,drop,'2b7142');
        box(x,y-2,2,drop>>1,'94c447');
        if(i%7===0){disk(x,y+3,2,glass[0]);box(x-1,y+1,2,2,glass[1]);}
      }else if((i%8===0)&&i<49){
        box(x,y-1,2,4,pal[0]);box(x-1,y+2,4,4,pal[1]);box(x,y+2,2,3,'ffeb89');
      }
    }
    // Chimney caps, bands and a small pennant under the ridge.
    box(16,-80,14,2,frost?'ffffff':pal[4]);
    box(18,-76,10,3,pal[1]);box(18,-76,6,2,pal[3]);
    box(18,-70,10,2,pal[2]);
    for(let i=0;i<13;i++){
      box(-18+i,-53-Math.floor(i/2),1,5+i%5,pal[0]);
      box(-18+i,-54-Math.floor(i/2),1,5+i%5,pal[4]);
    }
    const x=20,y=-37;
    if(vine){
      box(x-12,y,25,17,wood.slice(1));box(x-10,y,21,15,pal[1]);
      for(let i=-16;i<=16;i++){
        const v=Math.abs(i);
        box(x+i,y-19+v,1,6,'582d2d');box(x+i,y-20+v,1,3,'ffd78a');
      }
    }else if(frost||id===11||id===18){
      box(x-14,y-13,29,30,pal[0]);box(x-12,y-11,25,27,pal[3]);
      box(x-16,y-15,33,3,frost?'edffff':'f5b65d');
      box(x-16,y-12,33,2,pal[1]);
    }else{
      disk(x,y+3,15,pal[0]);disk(x,y-2,15,pal[4]);disk(x,y-1,14,pal[1]);
      for(const d of [-1,1])box(x+d*16-1,y-2,3,5,'ffd35f');
    }
    disk(x,y+1,14,'4f2c37');disk(x,y,13,'ffd77a');disk(x,y,11,'293351');
    glyph.split('/').forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]!=='.')box(x+2*i-8,y+2*j-8,2,2,glass[row.charCodeAt(i)-97]);
    });
    box(x-14,y+13,29,4,'5f3031');box(x-14,y+13,29,2,frost?'ffffff':'f4b161');
  }
  const variants=new WeakMap();
  function variant(sprite,slot,kind){
    const map=maps[slot]?.[kind];
    if(!map)return sprite;
    let cache=variants.get(sprite);
    if(!cache)variants.set(sprite,cache=new Map());
    if(cache.has(map))return cache.get(map);
    const {w,h}=sprite,el=document.createElement('canvas');
    el.width=w;el.height=h;
    const c=el.getContext('2d'),image=c.createImageData(w,h);
    const src=sprite.image||sprite.el.getContext('2d').getImageData(0,0,w,h);
    const from=new Uint32Array(src.data.buffer),out=new Uint32Array(image.data.buffer);
    for(let i=0;i<out.length;i++)if(from[i])out[i]=map.get(from[i])??from[i];
    if(kind==='house')facade(out,sprite,slot);
    c.putImageData(image,0,0);
    const result={...sprite,el,image};
    cache.set(map,result);
    return result;
  }

  // Bake stationary timbers once. Coordinates u,v are tile axes measured in
  // 32nds of a tile. The deck lies in their plane, z is vertical in pixels.
  const scenery=new Map(),round=Math.round;
  function bake(key,paint,dir=0){
    if(scenery.has(key))return scenery.get(key);
    const el=document.createElement('canvas');el.width=160;el.height=144;
    const c=el.getContext('2d'),d=dir?-1:1;
    c.translate(80,96);
    function rect(x,y,w,h,color){
      c.fillStyle=color;c.fillRect(round(x),round(y),w,h);
    }
    function bar(u,v,z,a,b,h,color,width=2){
      const x=d*(u-v),y=(u+v)/2-z,dx=d*(a-b)-x,dy=(a+b)/2-h-y;
      const n=Math.max(Math.abs(dx),Math.abs(dy),1);
      for(let i=0;i<=n;i++)rect(x+dx*i/n,y+dy*i/n,width,width,color);
    }
    function deck(u,v,a,b,z,color){
      for(let x=u-b;x<=a-v;x++){
        const lo=round(Math.max(u-x/2,v+x/2)),hi=round(Math.min(a-x/2,b+x/2));
        rect(d*x,lo-z,1,hi-lo+1,color);
      }
    }
    function post(u,v,z,h){
      const x=d*(u-v),y=(u+v)/2-z-h;
      rect(x-3,y,7,h+2,wood);rect(x-2,y+1,4,h,plank);rect(x-2,y+1,1,h,beam);
      rect(x-4,y-2,9,5,ink);rect(x-3,y-2,7,3,beam);rect(x-2,y-2,3,2,sun);
    }
    paint({rect,bar,deck,post});
    scenery.set(key,el);return el;
  }
  function bridge(c,x,y,dir){
    const el=bake('span'+dir,({bar,deck,post})=>{
      deck(-51,-22,51,22,-7,'#257783');
      deck(-51,-22,51,22,0,wood);deck(-51,-22,51,22,3,oak);
      for(let i=-51;i<51;i+=6){
        deck(i,-22,i+5,22,4,(i+51)%12?'#df9048':beam);
        bar(i,-21,4,i,21,4,'#ffe091',1);
        for(const v of [-16,16])bar(i+3,v,4,i+3,v,4,wood);
      }
      for(const v of [-21,21]){
        bar(-48,v,16,48,v,16,wood,4);bar(-48,v,17,48,v,17,beam);
        bar(-48,v,11,48,v,11,oak);
        for(let i=-48;i<=48;i+=24)post(i,v,4,16);
      }
    },dir);
    c.drawImage(el,round(x)-80,round(y)-96);
  }
  function scaffold(stage){
    return bake('frame'+stage,({bar,deck,post,rect})=>{
      deck(-24,-24,24,24,0,wood);deck(-24,-24,24,24,4,oak);
      for(let i=-24;i<24;i+=6)deck(i,-24,i+4,24,5,i%12?beam:plank);
      post(-21,-21,5,33);
      for(const d of [-1,1]){
        const seg=(u,v,z,a,b,h,col,w)=>d>0?bar(u,v,z,a,b,h,col,w):bar(v,u,z,b,a,h,col,w);
        seg(-22,-22,31,20,-22,31,wood,4);
        seg(-22,-22,32,20,-22,32,beam);
        seg(-20,-20,7,20,-20,30,oak,3);
        // Plank walls fill upwards, leaving the central doorway open.
        for(let z=6;z<6+stage*5;z+=5){
          seg(-21,20,z,-6,20,z,wood,5);
          seg(-21,20,z,-6,20,z,d<0?'#cd8945':'#ffd36a',4);
          seg(6,20,z,21,20,z,wood,5);
          seg(6,20,z,21,20,z,d<0?'#cd8945':'#ffd36a',4);
        }
        seg(-21,21,6,20,21,30,wood,4);seg(-21,21,6,20,21,30,beam);
        seg(-21,21,31,21,21,31,wood,5);seg(-21,21,32,21,21,32,beam);
        post(21*d,-21*d,5,32);
      }
      post(21,21,5,32);
      if(stage>=3){
        for(const v of [-20,20])for(const u of [-20,20]){
          bar(u,v,34,0,v,53,wood,4);bar(u,v,35,0,v,54,beam);
        }
        bar(0,-20,53,0,20,53,wood,4);bar(0,-20,54,0,20,54,sun);
      }
      // A ladder leans against the front crossbeam.
      for(const u of [-15,-5])bar(u,29,1,u,21,35,wood,3);
      for(let i=0;i<6;i++)bar(-15,29-i,4+i*5,-5,29-i,4+i*5,beam);
      rect(-3,-74,3,18,wood);
    });
  }
  function site(c,x,y,progress,t,slot){
    x=round(x);y=round(y);
    const f=Math.max(0,Math.min(1,progress)),stage=Math.floor(f*5);
    c.drawImage(scaffold(stage),x-80,y-96);
    const step=t?Math.floor(t*5+slot):0,colors=palettes[slot];
    function block(u,v,w,h,color){c.fillStyle=color;c.fillRect(x+u,y+v,w,h);}
    for(let i=0;i<5;i++){
      const v=-74+round(Math.sin(i+step));
      block(i*3,v,3,9,'#'+colors[1]);block(i*3,v,3,7,'#'+colors[3]);
      block(i*3,v+1,3,1,paper);
    }
    for(let i=0;i<4;i++){
      const phase=t?(t*1.1+i*.25+slot*.17)%1:.3;
      const u=(i%2?1:-1)*round(23+phase*18),v=round(-18*f-phase*22),n=round(4*(1-phase));
      block(u-n,v,n*2,n+1,'#e69b4d');block(u,v-1,n,n,paper);
      if(phase<.38){block(u-2,v-7,5,1,sun);block(u,v-9,1,5,paper);}
    }
    block(-19,-87,38,7,ink);block(-17,-85,round(f*34),3,'#abfb54');
  }

  function home(c,x,y,t){
    x=round(x);y=round(y);
    // Trim light to the glass panes, letting the wooden crossbars show.
    for(const dir of [-1,1])for(const side of [false,true]){
      const u=side?38:dir*19,v=side?-dir*11.5:23;
      for(let j=-5;j<5;j++){
        if(j===-1||j===0)continue;
        const px=x+round(u-v+j),py=y+round((u+v+(side?-j:j))/2);
        c.fillStyle=sun;c.fillRect(px,py-20,1,4);
        c.fillStyle='#ffae3c';c.fillRect(px,py-15,1,3);
      }
    }
    const letters=bake('sleep',({rect})=>{
      for(let i=0;i<3;i++){
        const u=-50+i*12,v=-64-i*8,n=7+i*2;
        for(const a of [1,0]){
          const col=a?'#28314c':paper,w=a*2+2;
          rect(u-a,v-a,n+2*a,w,col);rect(u-a,v+n-2-a,n+2*a,w,col);
          for(let j=1;j<n-2;j++)rect(u+n-2-j-a,v+j-a,w,w,col);
        }
      }
    });
    c.drawImage(letters,x-80,y-96+round(Math.sin(t*2)*2));
  }
  return {variant,site,home,bridge};
})();
