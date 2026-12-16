// Material swatches, the 3D die and its CSS fallback use the same painted faces.
const Studio=(()=>{
  'use strict';
  const dice=[
    ['amber','Янтарь','Золотая крошка','#ffdf69','#dd6a08','#783009','#fff6a3','#351207',780,'triangle'],
    ['ice','Горный хрусталь','Ледяные грани','#ecffff','#74dffc','#2a71c2','#aeffff','#092657',1680,'sine'],
    ['iron','Имперский чугун','Воронёный металл','#78747d','#28272f','#0a0c15','#ffc573','#ffe1a3',242,'triangle'],
    ['oak','Резной дуб','Белорусский узор','#f1cd8a','#c68245','#713814','#fff2c2','#50161a',440,'triangle'],
    ['bulba','Картофельный','С пылу с жару','#ffe6ab','#d6a461','#97501b','#f4be5c','#471b0b',191,'sine'],
    ['ruby','Рубин','Внутренний огонь','#fc5365','#aa072b','#410a24','#ff5e7d','#fff3bf',1220,'sine'],
    ['ivory','Слоновая кость','Классическая эмаль','#fffceb','#f6deb3','#bc8858','#ffdc99','#801f12',630,'triangle'],
    ['magma','Сердце вулкана','Лава под обсидианом','#ff8327','#ad210b','#200611','#ff6922','#fff9da',136,'sawtooth',1],
    ['glacier','Вечная мерзлота','Пузырьки подо льдом','#ebffff','#4edafa','#164da0','#80faff','#001942',1468,'sine',2],
    ['fossil','Память янтаря','Доисторическая стрекоза','#ffef91','#ffab21','#763106','#ffcb52','#361007',875,'triangle',3],
    ['nebula','Млечный Путь','Вращающаяся галактика','#6930b0','#291e63','#060721','#af8dff','#fff8cd',329,'sine',4],
    ['mercury','Ртуть','Волны жидкого металла','#f9feff','#7990ac','#20263f','#daeaff','#101329',533,'sine',5],
    ['tuber','Бульба удачи','Клубень с резными гранями','#ffe8a0','#d3a250','#643210','#ffd181','#4f1d0c',155,'triangle',6]
  ].map(([id,name,note,light,base,shade,spark,ink,hz,wave,legend=0])=>
    ({id,name,note,light,base,shade,spark,ink,hz,wave,legend}));
  const faceCache=new Map();
  const material=id=>dice.find(t=>t.id===id)||dice[0];
  function surface(id){
    if(faceCache.has(id))return faceCache.get(id);
    const t=material(id),canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const c=canvas.getContext('2d');
    if(!c)return;
    let seed=719;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    function disc(x,y,r,fill,stretch=1){
      c.beginPath();c.ellipse(x,y,r,r*stretch,0,0,7);c.fillStyle=fill;c.fill();
    }
    function line(coords,color,w=1){
      c.beginPath();c.moveTo(coords[0],coords[1]);
      for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    const glass=id==='ruby'||id==='ice'||id==='amber';
    const grad=c.createLinearGradient(46,0,197,256);
    [t.light,t.base,t.shade].forEach((col,i)=>grad.addColorStop(i*.5,col));
    c.fillStyle=grad;c.fillRect(0,0,256,256);
    if(glass){
      const pool=c.createRadialGradient(131,172,4,126,150,150);
      pool.addColorStop(0,t.spark+'cf');pool.addColorStop(.63,t.base+'69');pool.addColorStop(1,t.shade+'a8');
      c.fillStyle=pool;c.fillRect(0,0,256,256);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,b=a+Math.PI/7,d=45+rand()*84;
        c.beginPath();c.moveTo(128+Math.cos(a)*190,128+Math.sin(a)*190);
        c.lineTo(128+Math.cos(b)*190,128+Math.sin(b)*190);
        c.lineTo(128+Math.cos(b-.25)*d,128+Math.sin(b-.25)*d);
        c.fillStyle=(i%2?t.light:'#ffffff')+(id==='ice'?'59':'33');c.fill();
        c.strokeStyle='#fff3';c.lineWidth=1.5;c.stroke();
      }
      if(id==='amber')for(let i=0;i<118;i++){
        const x=rand()*256,y=rand()*256;
        line([x,y,x+rand()*9,y-4],i%3?'#fff39bcc':'#8c340577',rand()*5);
      }
    }
    if(id==='oak'){
      for(let i=0;i<150;i++){
        const y=rand()*260;
        c.beginPath();c.moveTo(0,y);c.bezierCurveTo(67,y-34,115,y+33,256,y-12);
        c.strokeStyle=i%2?'#74330142':'#ffd69963';c.lineWidth=rand()*2;c.stroke();
      }
      for(let j=0;j<4;j++){
        c.translate(256,0);c.rotate(Math.PI/2);
        line([22,22,234,22],'#8c1819',22);
        for(let x=28;x<236;x+=22)line([x-11,22,x,14,x+11,22,x,30,x-11,22],'#ffe8b5',4);
      }
    }
    if(id==='iron'||id==='bulba'){
      for(let i=0;i<4100;i++)disc(rand()*256,rand()*256,rand()*1.7,i%2?'#17030040':'#fff4');
      if(id==='bulba')for(let i=0;i<18;i++){
        const x=7+rand()*242,y=rand()*256,r=2+rand()*6;
        disc(x,y+3,r+1,'#fff2bebd',.73);disc(x,y,r,'#7737069f',.78);disc(x-1,y-1,r*.48,'#4915078c');
      }
      if(id==='iron')for(const x of [37,219])for(const y of [37,219]){
        disc(x,y,10,'#14121b');disc(x,y,7,'#ad7747');disc(x-1,y-2,4,'#ffe4a0');
      }
    }
    if(t.legend){
      const halo=(x,y,r,tint)=>{
        const glow=c.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,tint);glow.addColorStop(1,tint.slice(0,7)+'00');disc(x,y,r,glow);
      };
      if(id==='magma'){
        c.fillStyle='#280c19';c.fillRect(0,0,256,256);
        for(let i=0;i<32;i++){
          let x=rand()*256,y=rand()*256;
          const crack=[x,y],a=rand()*6.28;
          for(let k=0;k<6;k++){
            const b=a+rand()*2.2-1.1;
            x+=Math.cos(b)*14;y+=Math.sin(b)*14;crack.push(x,y);
          }
          line(crack,'#ff320652',18);line(crack,'#f64009',6);line(crack,'#ffe07d',1.8);
        }
        for(let i=0;i<150;i++)disc(rand()*256,rand()*256,rand()*2,i%5?'#1e060f9f':'#ffce72');
      }
      if(id==='glacier'){
        halo(123,135,150,'#9bffff');
        for(let j=0;j<4;j++){
          c.translate(256,0);c.rotate(Math.PI/2);
          for(let i=0;i<14;i++){
            const x=rand()*256;
            line([x,0,x+rand()*50,rand()*52,x+rand()*22,rand()*94],'#e8ffff77',1+rand()*2);
          }
        }
        for(let i=0;i<32;i++){
          const x=rand()*256,y=rand()*256,r=1.6+rand()*7;
          disc(x,y,r,'#044e9866');disc(x,y+1,r*.84,'#bdfeffbb');
          disc(x-r*.28,y-r*.38,r*.33,'#fff');
        }
      }
      if(id==='fossil'){
        halo(109,131,149,'#ffda47');halo(53,56,89,'#ffef9a');
        for(let i=0;i<140;i++){
          const x=rand()*256,y=rand()*256;
          line([x,y,x+rand()*9,y-4],i%4?'#fff39bbb':'#97431199',rand()*4);
        }
        // A dragonfly trapped diagonally between the centre and the bevel.
        c.save();c.translate(70,75);c.rotate(.69);
        for(const d of [-1,1]){
          c.scale(d,1);
          for(let j=0;j<2;j++){
            c.save();c.rotate(j*.53-.25);
            c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(57,-37,74,-2,0,-1);
            c.fillStyle='#9c460895';c.strokeStyle='#5e230d';c.lineWidth=2.8;c.fill();c.stroke();
            line([2,-4,36,-14,44,-13],'#662509',1.6);
            for(let k=1;k<5;k++)line([k*8,-6-k*2,k*9,-4],'#662509',1);
            c.restore();
          }
          c.scale(d,1);
        }
        for(let i=0;i<9;i++)disc(0,2+i*5,4-i*.25,'#4e1708',1.25);
        disc(0,-4,8,'#3e1508',1.75);disc(0,-18,8,'#38130b',.81);c.restore();
      }
      if(id==='nebula'){
        c.fillStyle='#0c0a2e';c.fillRect(0,0,256,256);
        halo(144,112,137,'#61289a');halo(115,119,63,'#57d6ff');halo(128,128,30,'#fff7dd');
        for(let i=0;i<1900;i++){
          const r=rand()*145,a=r*.034+i%3*2.094+rand()*.65;
          const x=128+r*Math.cos(a)+(rand()-.5)*27,y=128+r*Math.sin(a)+(rand()-.5)*27;
          disc(x,y,rand()*2.6,i%2?'#f0a3ff88':'#90e4ff99');
        }
        for(let i=0;i<100;i++){
          const x=rand()*256,y=rand()*256,r=rand()*1.7;
          halo(x,y,r*6+1,'#93b7ff99');disc(x,y,r,'#fff');
        }
      }
      if(id==='mercury'){
        // Curved reflections of a studio skylight and a dark horizon.
        for(let x=0;x<256;x++){
          const v=21*Math.cos(x*.023)+12*Math.sin(x*.041);
          const g=c.createLinearGradient(0,v-20,0,v+288);
          ['#677798','#faffff','#98b0cd','#273651','#131b30','#efffff','#8e9eb9','#dae7ff']
            .forEach((col,i)=>g.addColorStop([0,.2,.39,.45,.48,.54,.79,1][i],col));
          c.fillStyle=g;c.fillRect(x,0,1,256);
        }
      }
      if(id==='tuber'){
        for(let i=0;i<7200;i++)disc(rand()*256,rand()*256,rand()*2.3,i%2?'#43190455':'#fff3c551');
        for(let i=0;i<26;i++){
          const x=rand()*256,y=rand()*256,r=3+rand()*7;
          disc(x,y+2,r+1,'#ffd899',.64);disc(x,y,r,'#854214',.66);disc(x,y-1,r*.56,'#401905',.54);
        }
        const cut=[18,58,50,21,192,15,230,41,244,184,207,231,69,242,22,209,18,58];
        c.beginPath();for(let i=0;i<cut.length;i+=2)c.lineTo(cut[i],cut[i+1]);
        c.fillStyle='#ffe5a7';c.fill();
        line(cut,'#9a552b',6);line(cut,'#ffdc8c',2);
        for(let i=0;i<300;i++)disc(36+rand()*186,40+rand()*176,rand()*1.75,'#bd63142b');
      }
    }
    if(id!=='bulba'&&id!=='oak'&&!t.legend){
      for(const inset of [15,23]){
        c.strokeStyle=inset===15?t.spark:'#fff8';c.lineWidth=inset===15?6:1.75;
        c.beginPath();c.roundRect(inset,inset,256-2*inset,256-2*inset,35);c.stroke();
      }
    }
    const shine=c.createLinearGradient(0,0,116,194);
    shine.addColorStop(0,t.legend?'#ffffff93':'#ffffffe3');shine.addColorStop(.41,'#ffffff08');shine.addColorStop(1,'#ffffff00');
    c.fillStyle=shine;c.fillRect(0,0,256,256);
    faceCache.set(id,canvas);return canvas;
  }
  const images={};
  function color(el,id){
    const t=material(id);
    el.dataset.dieArt=t.id;
    el.dataset.legend=t.legend?'yes':'no';
    for(const k of ['light','shade','base','spark','ink'])el.style.setProperty('--die-'+k,t[k]);
    if(typeof document.createElement('canvas').getContext!=='function')return;
    const texture=surface(t.id);
    if(!texture)return;
    if(!images[t.id])images[t.id]='url("'+texture.toDataURL()+'")';
    el.style.setProperty('--die-skin',images[t.id]);
    if(el.classList?.contains('fitting')&&typeof Die!=='undefined')Die.preview?.(el,t.id);
  }
  function model(){
    return '<span class="relic" aria-hidden="true"><span class="relicBody">'+[3,1,2,1,2,3].map(n=>'<i>'+Art.cube(n)+'</i>').join('')+'</span></span>';
  }
  function clink(ctx,id,hit=false){
    const t=material(id);
    if(t.legend){
      // [onset, pitch ratio, end ratio, decay, level]. A short collision uses
      // only the attack, so multiple rebounds never build up a loud chord.
      const motif={
        magma:[[0,1,.28,.29,.05],[.049,.5,.18,.27,.055],[.16,4,.3,.085,.032],[.23,1,.4,.21,.03]],
        glacier:[[0,1,.97,.45,.052],[.051,2.38,1,.24,.029],[.14,1.51,.97,.41,.035],[.26,2,.997,.33,.02]],
        fossil:[[0,1,.76,.14,.053],[.068,.78,.91,.2,.047],[.12,1.5,.87,.19,.023],[.24,2.05,.94,.18,.017]],
        nebula:[[0,.5,2,.33,.06],[.031,1,1.5,.47,.045],[.104,1.5,2,.45,.026],[.188,2,1.5,.47,.024]],
        mercury:[[0,1,2.3,.14,.065],[.081,2.57,.32,.27,.048],[.173,1,1.83,.24,.044],[.245,3.54,.56,.24,.021]],
        tuber:[[0,1,.32,.113,.11],[.075,2.01,.22,.076,.053],[.176,.78,.41,.12,.08],[.304,1.43,.41,.089,.056]]
      }[id];
      for(const [delay,ratio,bend,length,amp] of (hit?motif.slice(0,2):motif)){
        const at=ctx.currentTime+delay*(hit?.35:1),duration=length*(hit?.48:1);
        const oscillator=ctx.createOscillator(),gain=ctx.createGain(),hz=t.hz*ratio;
        oscillator.type=t.wave;oscillator.frequency.setValueAtTime(hz,at);
        oscillator.frequency.exponentialRampToValueAtTime(hz*bend,at+duration);
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amp*(hit?.63:1),at+.004);
        gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(at);oscillator.stop(at+duration+.01);
      }
      return;
    }
    const rhythm=hit?[0]:[0,.045,.112,.195,.312,.401];
    rhythm.forEach((start,i)=>{
      const time=ctx.currentTime+start;
      const freq=t.hz*[1,.74,1.24,.82,1.1,.94][i],resonant=['ice','ruby','iron'].includes(id);
      for(const overtone of [false,true]){
        const osc=ctx.createOscillator(),v=ctx.createGain(),f=freq*(overtone?(id==='iron'?3.74:2.13):1);
        const length=resonant?(overtone?.128:.27):id==='bulba'?.107:.068;
        osc.type=overtone?'sine':t.wave;osc.frequency.setValueAtTime(f,time);
        osc.frequency.exponentialRampToValueAtTime(f*(resonant?.932:id==='bulba'?.25:.52),time+length);
        v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime((overtone?.025:.075)*(1-.075*i),time+.003);
        v.gain.exponentialRampToValueAtTime(.0001,time+length);
        osc.connect(v);v.connect(ctx.destination);osc.start(time);osc.stop(time+length+.01);
      }
    });
  }
  const environments=[
    ['palace','Мраморный зал','Мрамор, свечи и бархат'],['north','Русский Север','Сияние и фонарь на льду'],
    ['hearth','Драники','Лён, сметана и укроп'],['bonfire','Купальская ночь','Искры и светлячки'],
    ['field','Тракториада','Колосья и красный трактор'],['yard','Советский двор','Домино и чай под липой'],
    ['quiet','Без декора','Только доска и фигуры']
  ].map(([id,name,note])=>({id,name,note}));
  function match(id){
    if(['north','ice','gzhel','winter','orbit'].includes(id))return 'north';
    if(['draniki','bulba','flax','tea','berry'].includes(id))return 'hearth';
    if(['tractors','honey','storks'].includes(id))return 'field';
    if(['kupala','forest'].includes(id))return 'bonfire';
    if(['folk','train','capitals'].includes(id))return 'yard';
    return 'palace';
  }
  // Miniatures use the same whole composition as the background, at 420 px.
  function photo(id,small=false){
    return id==='quiet'?'':'tables/'+id+(small?'-small':'')+'.webp?v=17';
  }
  function dress(el,id){
    if(el.dataset.scene===id)return;
    const url=photo(id);
    el.dataset.scene=id;
    el.style.setProperty('--scene-art',url?'url("'+url+'")':'none');
    if(typeof Spectacle!=='undefined')Spectacle.dress(el,id);
  }
  return {dice,environments,material,surface,model,color,clink,match,dress,photo};
})();
