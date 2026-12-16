// Randomize the whole map, not individual frames. One unique landscape per seat.
window.FarmIslands=(()=>{
  'use strict';
  // ground / shade / highlight / path / cliff / flowers / stream
  const themes=[
    ['Яблоневый сад',    '91cc4b 5ea846 cbeb6c efbe70 985034 e54e39 3abfbc'],
    ['Цветущая сакура', 'f6adbc c7809b ffdae4 ffe4ad 8f5365 fff7f9 69ccd9'],
    ['Мятная лагуна',    '67dbad 369c90 abf7bb ffe690 397881 fff6b4 02b7da'],
    ['Лавандовые холмы','ac8fde 8567c6 dcc2f9 f5c899 645180 773aaf 69ceef'],
    ['Золотая осень',    'ec9c39 b36327 ffd965 ffe1a2 914835 cf3f24 47b8bf'],
    ['Снежный берег',    'eaf8ff aec9f3 ffffff 95bddc 546399 d85175 5aabe1'],
    ['Коралловый риф',   'ffd38d f6a265 fff0ae f18766 ad5751 f1416e 0accc5'],
    ['Лунная роща',      '6267b1 434784 98a3ec ae9bdc 3c326a ffe36b 5791ec'],
    ['Бамбуковый лес',   '62aa47 337445 9cd859 e4bd6e 5e633a dbff74 11ad97'],
    ['Ягодная поляна',   'abab4d 6f953e d6d774 f7c895 83523b d82162 59c3e1'],
    ['Ледяные скалы',    '80dce7 488cca c7faff d2f6ff 3e62a1 b7a1fc 4476e4'],
    ['Терракотовая бухта','da7252 a94439 ffab69 f6c685 763440 ffdd84 6acdc2'],
    ['Туманные сосны',   '86aca1 517b77 a4d9b8 e0b68a 43596b e0ebfb 4fa5b7'],
    ['Кленовый лист',    'c27937 8b4526 eca134 f4bc68 69393a f34522 60ccd8'],
    ['Малахитовый мыс',  '42ab83 187564 81e996 d7cf8e 25586a 7bffdd 3bd4bf'],
    ['Грибная сказка',   'cd7bba 945895 fca8df f4c59b 6c3e66 fff1a1 9594f5'],
    ['Подсолнухи',       'e7cd41 b79431 fff38c c9873b 8b5234 ff970a 40bcb3'],
    ['Аметистовые горы', '8b55be 5d3b86 c983fb d9addb 4a3667 e6aaff 5498fa'],
    ['Голубая гавань',   '5eb4da 437ab8 94e4ec f4dfb7 36588c fffbca 3165c7'],
    ['Маковый луг',      'bada59 85b341 e1f883 f7bf79 8d5941 f03331 43cfbf']
  ].map(([title,row],id)=>{
    const [grass,shade,light,path,cliff,bloom,river]=row.split(' ').map(v=>'#'+v);
    return {title,id,grass,shade,light,path,cliff,bloom,river};
  });
  const letters=n=>('0'+n.toString(16)).slice(-2);
  function blend(a,b,t){
    return '#'+[1,3,5].map(i=>letters(Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t))).join('');
  }
  function random(seed){
    let v=seed|0;
    return n=>{v=(Math.imul(v,1664525)+1013904223)|0;return Math.floor((v>>>0)*n/4294967296);};
  }
  function deal(key){
    let seed=2166136261;
    for(const ch of key)seed=Math.imul(seed^ch.charCodeAt(0),16777619);
    const r=random(seed);
    const deck=themes.slice();
    for(let i=deck.length-1;i>0;i--){
      const k=r(i+1);[deck[i],deck[k]]=[deck[k],deck[i]];
    }
    return deck.map(style=>({...style,seed:r(0x100000000)}));
  }

  // Pixel displacements clockwise from the north tip, alternating headlands
  // with bays. The four bridge landings have reserved, straight stretches.
  const profiles=[
    [-130, 25,-128, 28,-130, 25,-128, 25], // orchard, round
    [  12,-117,   5,-121,  10,-120,   8,-116], // cherry petals
    [ -76, 11,-139,-86,-116, 22, -42,-89],
    [ -38,-84,-120, 26, -20,-74,-100, 19],
    [-148, -7,  12, 11,-148,  1,   6, 17],
    [-106, 19,-138,-11,   7,-16, -99, 16],
    [   8,-98, -44, 13,-114,-93,  -5, 15],
    [ -69, 26,-130, 23,-105,-85,  -9,-79],
    [   7,-19,-151,-36,   9,-30,-150,-32],
    [-125,-75, -16, 20, -14,-78, -87, 21],
    [ -19,-70, -51,-88, -77, 12,  -4,-80],
    [ -60, 25, -13,-107,-15, 15,-128, 10],
    [   8,-17, -84, 23,-151, 22, -72,-20],
    [ -21,-97,   5,-86, -90,-96, -10,-84],
    [-141, 23,  13,-35,  15,-92,-116,  8],
    [ -88, 23, -83,-95,   1,-91, -88, 20],
    [ -92,-65, -91,-60, -92,-68, -90,-63],
    [   9,-82,-126,-93,  11, 12, -28, 22],
    [ -58, -7, -21, 21,  -8,-127,-23, 18],
    [ -94,-87, -13, 14,-129, 25, -29,-87]
  ];
  const outlines=new WeakMap(),radius=480,core=185;
  function outline(style){
    if(outlines.has(style))return outlines.get(style);
    // Four samples per pixel keep roads and steps crisp at maximum zoom.
    const curve=new Float32Array(4*radius*4+1),r=random(style.seed^0x57f9);
    const points=profiles[style.id].map(v=>v+r(11)-5);
    for(let i=0;i<4;i++){
      const port=[160,144,304,352][i],mid=[307,300,163,187][i];
      const keys=[[0,points[2*i]],[mid,points[2*i+1]],[port-31,0],[port+31,0],[480,points[(2*i+2)%8]]];
      keys.sort((a,b)=>a[0]-b[0]);
      const phase=r(500);
      for(let j=1;j<keys.length;j++){
        const [from,a]=keys[j-1],[to,b]=keys[j],span=to-from;
        const start=from===0&&a<-55?(1+a/radius)*span:0;
        const end=to===radius&&b<-55?-(1+b/radius)*span:0;
        for(let q=from;q<=to;q+=.25){
          const t=(q-from)/span,curveT=t*t*(3-2*t);
          const shore=a+(b-a)*curveT+t*(1-t)*((1-t)*start-t*end);
          const wave=Math.sin(q*.085+phase)*3+Math.sin(q*.172+phase)*1.5;
          curve[(i*radius+q)*4]=radius+shore+4*t*(1-t)*wave*(a||b?1:0);
        }
      }
    }
    outlines.set(style,curve);return curve;
  }
  function limit(curve,x,y,d){
    const part=(x<0?-x:x)*radius/d;
    const q=y<0?(x<0?4*radius-part:part):(x<0?2*radius+part:2*radius-part);
    return curve[(q*4+.5)|0];
  }
  // Directions are unchanged and distances are strictly increasing. The centre
  // stays square, covering the first crop beds. The inverse also handles hit testing.
  function project(style,x,y,inverse=false){
    const d=Math.abs(x)+2*Math.abs(y);
    if(!style||d<=core)return [x,y];
    const edge=limit(outline(style),x,y,d);
    const scale=(core+(d-core)*(inverse?(radius-core)/(edge-core):(edge-core)/(radius-core)))/d;
    return [x*scale,y*scale];
  }
  // Resample only the ground texture, once per island. Each visible interval
  // along a column gets its own cliff, so concave bays leave open water.
  function coast(p,style,r,water,falls){
    const {w,cx,cy,buf}=p.raster,texture=buf.slice(),curve=outline(style);
    const {cliff,grass,shade,light,id}=style,{rect,oval,line}=p;
    const snow=id===5||id===10,reef=id===2||id===6||id===18;
    const deep=blend(cliff,'#13234a',.43),face=blend(cliff,light,.36),glint=blend(light,'#ffffff',.54);
    const depth=snow?43:reef?16:21+r(18),cascades=[];
    buf.fill(0);
    let span=0,slab,fringe,split;
    for(let x=-cx;x<w-cx;x++){
      const ax=x<0?-x:x;
      if(!span){
        span=9+r(21);slab=r(4)?cliff:face;fringe=2+r(7);split=span>>1;
      }
      span--;
      let inside=false;
      const bound=((cx-ax)>>1)+2;
      for(let y=-bound;y<=bound;y++){
        const d=ax+(y<0?-2*y:2*y);
        const edge=d<=core?radius:limit(curve,x,y,d);
        if(d<=edge){
          const inv=d<=core?1:(core+(d-core)*(radius-core)/(edge-core))/d;
          const u=(cx+x*inv+.5)|0,v=(cy+y*inv+.5)|0;
          if(!inside){
            rect(x,y-5,1,6,'#57d3ca');rect(x,y-3,1,3,'#b9faea');
            rect(x,y-2,1,2,shade);inside=true;
          }
          buf[(cy+y)*w+cx+x]=texture[v*w+u];
        }else if(inside){
          inside=false;
          const base=y+depth,ext=fringe+(span>split?1:0);
          rect(x,y,1,depth+13,'#237a89');
          rect(x,y,1,depth+9,'#52d3c8');
          rect(x,y,1,depth+6,span>3?'#98f6dc':'#ebfff9');
          rect(x,y,1,depth+2,deep);
          rect(x,y,1,depth-2,slab);
          if(span<split)rect(x,y+3,1,depth*.53,face);
          if(!span)rect(x,y+3,1,depth-4,deep);
          if(span===2)rect(x,y+4,1,depth*.68,face);
          rect(x,y-1,1,ext,shade);
          rect(x,y-1,1,ext*.5,grass);
          if(snow){
            const icicle=6+Math.abs(6-Math.abs(x%12))*(2+split%3);
            rect(x,y,1,icicle+(x%12===0?8:0),x%3?glint:light);
          }else if(span===4&&!r(3)){
            const length=3+r(depth-6);
            line(x,y,x,y+length,shade,2);rect(x,y+length-3,1,3,grass);
          }
          if(!span)oval(x,base+6,3+r(4),1,'#edffff');
          // The river occupies x=13 on a 15-wide grid. Its mouth follows
          // the actual cliff lip, even on a short or rounded promontory.
          const k=-radius*x/d;
          if(y>0&&k>=32&&k<64){
            const len=depth+5;
            rect(x,y-2,1,len+2,['#58dce2','#aaffed','#69e3ea','#3ec2db'][r(4)]);
            oval(x,y+len,2,1,'#fffacf');cascades.push({x,y,len});
          }
        }
      }
    }
    for(let i=0;i<water.length;i++)water[i]=project(style,...water[i]);
    if(cascades.length)falls.push({cascades});
  }
  function terrain(p,grid,s,position,fence,channel){
    const r=random(s.seed),{id,grass,shade,light,path,cliff,bloom}=s;
    const {rect,oval,line,tile,poly}=p;
    const stone=blend(path,cliff,.46),rim=blend(path,'#ffffff',.38),white='#fff9de';
    const colors=[grass,blend(grass,light,.18),blend(grass,shade,.17),blend(grass,shade,.09)];
    const plants=[bloom,bloom,light,white];
    const water=[],falls=[];
    tile(0,0,486,grass);
    const road=r(5),surface=(id+road)%4,clusters=r(8)+8;
    const routes=grid.map((row,y)=>row.map((v,x)=>{
      if(v==='water'||v==='bridge')return v;
      // Four fixed bridge approaches plus several different lanes inland.
      if(y===4||x===5||y===10&&x>10)return 'path';
      if(road===0)return y===9||x===10?'path':'grass';
      if(road===1)return x===9||y===11&&x>4||y===8&&x<5?'path':'grass';
      if(road===2)return y===7&&x>=5||x===11&&y>4||y===12?'path':'grass';
      if(road===3)return (y===9&&x<11)||(x===10&&y<10)||x===3&&y>9?'path':'grass';
      return x===9&&y>4||y===10&&x>8||y===9&&x<5?'path':'grass';
    }));
    function flower(x,y,k){
      const h=3+r(4);
      rect(x,y-h,1,h+1,shade);rect(x-2,y-2,2,1,shade);rect(x+1,y-3,2,1,shade);
      const color=plants[k];
      if(id===17||id===10||id===14){
        poly([[x-2,y],[x-3,y-h],[x+1,y-h-4],[x+3,y-h],[x+2,y]],color);
        line(x,y-h-2,x,y-1,white);
      }else if(id===15){
        rect(x-1,y-h,2,h,white);oval(x,y-h,4,2,bloom);rect(x-2,y-h-2,2,1,white);
      }else if(id===3){
        rect(x-1,y-h-4,3,6,bloom);rect(x-1,y-h-4,1,3,white);
      }else{
        oval(x,y-h,id===16||id===19?3:2,2,color);
        rect(x-1,y-h,2,1,id===19||id===16?'#6c3129':'#ffd051');
      }
    }
    for(let j=0;j<29;j++)for(let x=0;x<15;x++){
      const y=j-x;if(y<0||y>14)continue;
      const [u,v]=position(x,y),cell=routes[y][x];
      const around=[[1,0],[0,1],[-1,0],[0,-1]].map(([i,k])=>routes[y+k]?.[x+i]);
      if(cell==='water'||cell==='bridge'){
        channel(p,u,v,x,y,cell,around,r,water,null,s.river);
      }else if(cell==='path'){
        tile(u,v,32,stone);tile(u,v-1,31,path);
        around.forEach((g,i)=>{
          if(g!=='path'&&g!=='bridge')return;
          const dx=[16,-16,-16,16][i],dy=i<2?8:-8;tile(u+dx,v+dy,21,path);
        });
        if(surface===0){
          for(let i=-12;i<=12;i+=6)line(u+i-13,v-i/2-7,u+i+13,v-i/2+6,stone,1);
          rect(u-7,v-2,2,2,rim);rect(u+11,v+3,2,2,rim);
        }else if(surface===1){
          for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){
            tile(u+(i-k)*10,v+(i+k)*5,10,stone);tile(u+(i-k)*10,v+(i+k)*5-1,9,k===0&&i===0?rim:path);
          }
        }else if(surface===2){
          for(let i=0;i<9;i++){
            const a=u+r(28)-14,b=v+r(14)-7;
            oval(a,b,4,2,stone);oval(a,b-1,4,1,rim);
          }
        }else for(let i=0;i<15;i++)rect(u+r(36)-18,v-6+r(12),1+r(4),1,i%3?stone:rim);
      }else{
        tile(u,v,32,colors[r(4)]);
        for(let i=0;i<18;i++){
          const a=r(54)-27,h=13.5-Math.abs(a)/2,b=v-h+r(h*2);
          rect(u+a,b,1+r(5),1,i%4?light:shade);
          if(i%5===0)rect(u+a,b-2,1,3,shade);
        }
        const dense=r(clusters)<3;
        for(let i=0,n=dense?6+r(9):r(3);i<n;i++)flower(u-17+r(35),v-5+r(13),r(4));
        if(!r(9)){
          const dx=u+r(14)-7;
          oval(dx,v+3,7,3,shade);oval(dx,v,6,3,stone);oval(dx-2,v-2,3,1,rim);
        }
      }
    }
    coast(p,s,r,water,falls);
    // Keep fence posts vertical even on sloped sections of coast.
    for(let i=0;i<15;i++)for(const d of [-1,1]){
      const [u,v]=position(d===1?i:0,d===1?0:i);
      const k=routes[d===1?0:i][d===1?i:0];
      if(k!=='water'&&k!=='path'&&r(6)!==0){
        if(surface!==2)fence(p,u+d*16,v-8,d,s);
        else for(let j=0;j<6;j++)flower(...project(s,u+d*(j*6+2),v+j*3-16),r(4));
      }
    }
    for(let i=0;i<5;i++){
      const [x,y]=position(i,5);
      if(i!==3)fence(p,x+16,y-8,1,s);
      if(i!==2)fence(p,x-112,y+56,1,s);
    }
    // Keep only the canvas. Terrain doesn't need an RGBA picking mask.
    return {sprite:{el:p.finish().el,cx:520,cy:264},water,falls};
  }
  return {deal,terrain,project};
})();
