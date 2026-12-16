// Broadcast backdrop for the two interview programmes. The carved backdrop and all
// reflections are generated at native pixel resolution, once per offscreen canvas.
window.OfficeRelief=function(ctx){
  'use strict';
  const w=480,h=270, image=ctx.createImageData(w,h), buf=image.data;
  let seed=127;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const {min,max,round,floor,abs,hypot,sin,cos,exp}=Math;
  function pix(x,y,r,g,b){
    const i=(y*w+x)*4;
    buf[i]=r;buf[i+1]=g;buf[i+2]=b;buf[i+3]=255;
  }
  function glow(x,y,r,g,b){
    const i=(y*w+x)*4;
    buf[i]+=r;buf[i+1]+=g;buf[i+2]+=b;
  }
  const sq=x=>x*x;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x-240;
    const beam=exp(-sq(u/110)-sq(y/90))*.72+exp(-sq(u/150)-sq((y-165)/38));
    const slats=[.2,.7,.5,.4,.32,.28,.05,0][x%8];
    const v=(2+slats*9+rand()*2)*(beam+.3);
    const led=exp(-abs(y-172)*.09)*max(0,1-sq(u/180));
    pix(x,y,3+v*.54+led*15,4+v*.84+led*54,12+v*1.9+led*219);
    if(y>219){
      const f=exp(-((y-219)/38))*rand();
      pix(x,y,3+3*f,4+6*f,13+f*(14+23*exp(-sq(u/110))));
    }
  }
  // Fragmented coastline and offshore islands in a compressed wall relief.
  const rock=new Uint8Array(w*h), z=new Float32Array(w*h);
  function shape(p){
    for(let y=0;y<180;y++){
      const cuts=[];
      for(let j=0;j<p.length;j+=2){
        const k=(j+2)%p.length;
        if((p[j+1]>y)!==(p[k+1]>y))cuts.push(p[j]+(y-p[j+1])*(p[k]-p[j])/(p[k+1]-p[j+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let k=0;k<cuts.length;k+=2){
        const l=round(cuts[k]+rand()*2-1),r=round(cuts[k+1]+rand()*2-1);
        rock.fill(1,y*w+l,y*w+max(l+1,r));
      }
    }
  }
  shape([105,99,113,89,109,78,119,72,114,64,123,58,120,47,126,37,137,32,151,36,157,42,
    149,44,138,41,144,49,155,52,157,46,161,50,165,44,171,47,181,40,188,42,189,37,
    198,38,195,32,202,34,209,46,206,29,211,27,217,46,221,41,221,29,228,27,232,33,
    234,24,243,24,247,20,255,22,260,17,268,16,273,21,266,25,271,31,264,37,273,38,
    275,44,281,41,285,45,290,38,297,39,302,43,305,37,311,35,316,37,322,35,326,29,
    331,32,335,26,342,26,349,17,354,20,365,14,370,19,365,25,372,31,376,31,381,36,
    375,40,370,37,365,39,371,45,368,48,363,44,356,50,351,52,346,66,351,68,346,77,
    341,79,340,86,335,90,331,84,334,74,341,65,344,52,336,59,329,56,322,62,317,62,
    311,72,300,75,295,89,293,97,299,98,303,95,307,102,313,107,319,105,322,115,
    316,123,313,130,307,135,308,144,301,150,297,147,300,141,299,136,302,131,
    295,131,288,125,280,123,270,131,260,130,255,137,248,142,244,138,236,139,
    229,133,220,135,219,140,214,139,209,144,201,141,193,137,188,128,184,127,
    183,121,174,119,167,122,163,116,158,115,153,107,155,100,147,103,143,108,
    143,116,136,117,131,114,127,116,122,111,118,116,125,121,125,125,132,133,
    125,136,118,132,113,128,109,123,105,121,103,115,108,108,103,106]);
  shape([170,35,174,25,183,22,190,13,195,14,190,21,179,27,175,35]);
  shape([197,15,199,9,204,10,205,16]);shape([248,12,250,6,261,8,257,14]);
  shape([292,32,299,26,305,26,307,29,297,34]);shape([305,21,306,17,314,17,316,21]);
  shape([318,89,322,92,326,102,327,111,323,109,320,100]);shape([103,89,99,88,102,84,106,84]);
  // Sum several octaves of ridged noise, then rake cold light over the resulting height field.
  function relief(size,amplitude){
    const stride=2+floor(w/size);
    const lattice=Float32Array.from({length:stride*(2+floor(h/size))},()=>rand()*2-1);
    for(let y=0;y<175;y++)for(let x=94;x<390;x++){
      const i=y*w+x;if(!rock[i])continue;
      const a=x/size,b=y/size,j=floor(a)+floor(b)*stride;
      const s=a%1,t=b%1;
      const v=(lattice[j]*(1-s)+lattice[j+1]*s)*(1-t)+(lattice[j+stride]*(1-s)+lattice[j+stride+1]*s)*t;
      z[i]+=amplitude*(1-abs(v));
    }
  }
  relief(18,9);relief(8,6);relief(4,4);relief(2,2.1);relief(1,1.3);
  for(let y=4;y<165;y++)for(let x=94;x<392;x++){
    const i=y*w+x;
    const basin=exp(-sq((x-238)/105)-sq((y-76)/19));
    if(!rock[i]){
      if(rock[i-w]||rock[i-2*w-1]||rock[i-4*w-2]||rock[i-6*w-3])pix(x,y,3,6,17+40*basin);
      else if(rock[i+w]||rock[i+1])glow(x,y,8,13,26);
      continue;
    }
    const a=rock[i-w]?z[i]-z[i-w]:3.4,b=rock[i-1]?z[i]-z[i-1]:2.2;
    const slope=rock[i-3*w-1]?(z[i]-z[i-3*w-1])*.50:1;
    const gradient=max(-1.3,min(3,a*.79+b*.34+slope));
    const edge=!rock[i+w]||!rock[i+1];
    const light=exp(-sq((x-215)/105)-sq((y-5)/76));
    const shine=exp(-sq((y-147)/31))*max(0,.3-gradient)*.72;
    const c=max(2,(.74+.7*light)*(z[i]*1.8-11+gradient*14))*(1-basin*.62);
    pix(x,y,4+c*.68+basin*5,9+c*.91+basin*18+shine*12,20+c*1.39+basin*93+shine*47+(edge?12:0));
  }
  ctx.putImageData(image,0,0);
  function r(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),a,b)}
  function oval(x,y,a,b,c){
    for(let j=-b;j<=b;j++){
      const width=round(a*Math.sqrt(1-sq(j/(b+.2))));
      r(x-width,y+j,2*width+1,1,c);
    }
  }
  const black='#06081a',violet='#353183',rim='#676fe3';
  function books(x,y,n){
    const tones=['#242454','#1b326b','#38235a','#442575','#343281'];
    for(let i=0;i<n;i++){
      const a=4+floor(3*rand()),b=18+floor(rand()*13),c=tones[floor(rand()*tones.length)];
      r(x,y-b,a,b,c);r(x,y-b,1,b,'#5352a4');r(x+a-1,y-b,1,b,black);
      for(const u of [3,5,b-4])r(x+1,y-b+u,a-2,1,i%3?'#7873b8':'#ae79ac');
      if(i%2)r(x+2,y-b+8,1,6,'#685ca7');
      x+=a;
    }
  }
  function spire(x,y){
    for(let k=0;k<4;k++){
      const a=9-2*k,v=y-k*6-7;
      r(x-a,v,2*a+1,7,violet);r(x-a,v,3,7,rim);r(x+1,v,a,7,'#17164a');
      r(x-a-2,v,2*a+5,1,'#909df2');r(x-a-2,v+1,2*a+5,1,'#242058');
      for(let j=2-a;j<a;j+=3)r(x+j,v+3,1,3,'#8283c0');
    }
    r(x-1,y-31,3,7,violet);r(x,y-37,1,13,rim);r(x-2,y-35,5,1,'#acaafc');
  }
  function globe(x,y){
    r(x-10,y-3,21,3,violet);r(x-8,y-4,17,1,rim);r(x-1,y-13,3,10,rim);
    oval(x,y-17,12,12,rim);oval(x,y-17,11,11,black);oval(x,y-17,9,10,'#292174');
    oval(x-2,y-19,7,8,'#5652b2');oval(x-3,y-20,5,7,'#7571cd');
    for(let i=0;i<80;i++){
      const a=rand()*6.28,d=rand()*9;
      r(x+d*cos(a),y-17+d*sin(a),2,2,i%5?'#342989':'#aaa1eb');
    }
    for(let j=-13;j<=13;j++)r(x+j*.44,y-17+j,1,1,'#cec7ff');
  }
  function cup(x,y){
    for(const d of [-1,1]){
      oval(x+d*8,y-18,5,6,rim);oval(x+d*8,y-18,3,4,black);
    }
    r(x-8,y-3,17,3,violet);r(x-7,y-4,15,1,rim);
    r(x-2,y-14,5,10,violet);r(x-1,y-12,1,7,rim);
    for(let i=0;i<15;i++){
      const a=round(9-i*i/26);
      r(x-a,y-24+i,2*a+1,1,violet);r(x-a,y-24+i,a,1,rim);
      r(x-a+1,y-24+i,1,1,'#ad9dfa');
    }
    r(x-10,y-25,21,2,'#9b93fc');r(x-9,y-24,19,1,'#5f4dd6');
  }
  function clock(x,y){
    r(x-12,y-3,25,3,violet);r(x-10,y-4,21,1,rim);
    oval(x,y-13,11,11,rim);oval(x,y-13,10,10,violet);oval(x,y-13,8,8,black);
    for(let j=0;j<12;j++)r(x+7*cos(j*.524),y-13+7*sin(j*.524),1,1,'#b5c3ff');
    for(let j=0;j<5;j++)r(x+j,y-13-j,1,1,'#d7c1ff');
    r(x-4,y-13,5,1,'#bbaaee');
  }
  for(const left of [true,false]){
    const x=left?0:388;
    r(x,0,92,219,'#040516');
    for(let j=0;j<90;j+=4)r(x+j,0,1,204,'#0c0b27');
    for(let i=0;i<4;i++){
      const y=43+i*49;
      for(let j=0;j<31;j++)r(x,y-j,92,1,'rgba(39,26,236,'+(.35*exp(-j/10))+')');
      const art=left?69:408;
      [spire,globe,cup,clock][left?i:3-i](art,y-2);
      books(left?10:425,y-1,7);
      r(x,y,92,6,'#0a0a23');r(x,y,92,1,'#4044d7');
      r(x+4,y+1,84,1,'#5925f1');r(x+10,y+1,72,1,'#a8acff');
      r(x+8,y+5,76,1,'#201469');
      for(let j=0;j<7;j++)r(x,y+j+6,91,1,'rgba(24,18,151,'+(.4*exp(-j/3))+')');
    }
    const edge=left?89:387;
    r(edge,0,5,221,black);r(edge+2,0,1,210,'#191943');
  }
  r(95,171,290,8,black);r(101,171,278,1,'#313bfc');r(130,170,220,1,'#557ffa');
  r(167,170,146,1,'#98dcff');r(115,172,250,1,'#3f46c5');
  for(let j=1;j<34;j++)r(100,179+j,280,1,'rgba(29,38,243,'+(.42*exp(-j/6))+')');
  // Neon tubes traced by hand on a coarse grid.
  const paths=[
    [[165,84,161,89,159,96,161,104,165,110]],
    [[188,92,185,89,177,89,173,93,173,101,177,105,185,105,188,102]],
    [[196,89,204,89,208,93,208,101,204,105,196,105,192,101,192,93,196,89]],
    [[214,89,214,105],[214,97,220,97],[223,89,230,89,233,93,233,101,230,105,223,105,220,101,220,93,223,89]],
    [[238,91,241,89,249,89,252,92,252,94,249,97,243,97],[249,97,253,100,253,102,250,105,241,105,238,103]],
    [[259,89,259,105],[259,97,273,97],[273,89,273,105]],
    [[279,89,279,105,287,105,290,102,290,99,287,96,279,96],[295,89,295,105]],
    [[301,89,301,105,314,89,314,105],[305,83,306,85,309,85,310,83]],
    [[320,84,324,89,326,96,324,104,320,110]]
  ];
  const tubes=paths.map(group=>{
    const dots=[];
    for(const p of group)for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=max(abs(dx),abs(dy));
      for(let j=0;j<=n;j++)dots.push([round(x+dx*j/n),round(y+dy*j/n)]);
    }
    return dots;
  });
  for(const [a,c] of [[6,'rgba(18,31,255,.035)'],[3,'rgba(19,80,254,.18)'],[2,'#174eca'],[1,'#679dff'],[0,'#ffffff']]){
    for(const [i,dots] of tubes.entries()){
      const color=i===0||i===8?a===1?'#146dff':a===0?'#abffff':c:c;
      for(const [x,y] of dots)r(x-a,y-19-a,2*a+1,2*a+1,color);
    }
  }
};
