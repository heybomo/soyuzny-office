// Пузиблинчики. Each move makes exactly one dart. Extra matches charge the bull.
const Polar=(()=>{
  'use strict';
  const labels=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  const mult=[1,3,1,2],cols=20,rows=4,N=cols*rows,symbols=6;
  const at=(r,c)=>r*cols+(c+cols)%cols;
  const near=i=>{
    const r=Math.floor(i/cols),c=i%cols;
    return [at(r,c+1),at(r,c-1),i-cols,i+cols].filter(j=>j>=0&&j<N);
  };
  const points=i=>labels[i%cols]*mult[Math.floor(i/cols)];
  function random(g){
    let x=g.seed;x^=x<<13;x^=x>>>17;x^=x<<5;g.seed=x>>>0;
    return g.seed%symbols;
  }
  const lines=Array.from({length:N},(_,i)=>{
    const y=Math.floor(i/cols),x=i%cols;
    return [i,at(y,x+1),at(y,x+2)];
  }).concat(Array.from({length:N-2*cols},(_,i)=>[i,i+cols,i+cols*2]));
  const through=Array.from({length:N},(_,i)=>lines.filter(l=>l.includes(i)));
  const uniform=(b,[i,j,k])=>b[i]===b[j]&&b[j]===b[k];
  function hits(b){
    const struck=new Set();
    for(const l of lines)if(uniform(b,l))for(const i of l)struck.add(i);
    return [...struck];
  }
  function swap(b,a,z){const tmp=b[a];b[a]=b[z];b[z]=tmp;}
  function target(b,a,z){
    if(!Number.isInteger(a)||!Number.isInteger(z)||a<0||a>=N||!near(a).includes(z)||b[a]===b[z])return -1;
    swap(b,a,z);
    const i=through[z].some(l=>uniform(b,l))?z:through[a].some(l=>uniform(b,l))?a:-1;
    swap(b,a,z);
    return i;
  }
  const active=g=>g.players[g.side];
  function outcome(g,value,double){
    const remain=active(g).score-value;
    if(g.mode==='rush')return 'hit';
    if(remain<0||(g.mode==='301'&&(remain===1||(!remain&&!double))))return 'bust';
    return remain===0?'win':'hit';
  }
  function choices(g){
    const res=[];
    for(let i=0;i<N;i++)for(const j of near(i)){
      const k=target(g.board,i,j);
      if(k<0)continue;
      const n=points(k),type=outcome(g,n,k>=60);
      res.push({a:i,b:j,k,n,type});
    }
    return res;
  }
  function ranked(g){
    const value=active(g).score;
    const rate=shot=>{
      if(shot.type==='win')return 999;
      if(shot.type==='bust')return -999;
      if(g.mode==='rush')return shot.n;
      const left=value-shot.n;
      return shot.n+(left<=40&&left%2===0?8:0);
    };
    return choices(g).sort((a,b)=>rate(b)-rate(a));
  }
  // Existing pieces fall towards the bull. A fresh piece enters from the outer rim.
  function collapse(g,removed){
    const struck=new Set(removed),b=g.board.slice(),origin=Array(N).fill(-1);
    for(let x=0;x<cols;x++){
      let row=0;
      for(let y=0;y<rows;y++){
        const i=at(y,x);
        if(!struck.has(i)){const dest=at(row++,x);b[dest]=g.board[i];origin[dest]=i;}
      }
      while(row<rows)b[at(row++,x)]=random(g);
    }
    g.board=b;
    return origin;
  }
  function deal(g){
    const b=[];
    for(let i=0;i<N;i++){
      const banned=new Set();
      for(const line of through[i]){
        const [p,q]=line.filter(k=>i!==k);
        if(q<i&&p<i&&b[p]===b[q])banned.add(b[p]);
      }
      let color=random(g);
      while(banned.has(color))color=(color+1)%symbols;
      b.push(color);
    }
    g.board=b;
  }
  function ensure(g){
    if(g.finished)return false;
    for(let j=0;j<50;j++){
      if(j||!g.board.length)deal(g);
      const opts=choices(g);
      if(opts.some(m=>m.type!=='bust')&&(j||!hits(g.board).length))return j>0;
    }
    // Guaranteed low-value shot if a long succession of deals cannot finish a game.
    const sector=g.mode==='301'?Math.min(20,Math.floor(active(g).score/2)):1;
    const col=labels.indexOf(sector);
    const row=g.mode==='301'?3:2;
    const from=at(row-1,col),dest=at(row,col);
    for(;;){
      deal(g);
      const gem=g.board[from];
      g.board[at(row,col-1)]=g.board[at(row,col+1)]=gem;
      if(!hits(g.board).length&&target(g.board,from,dest)===dest)return true;
    }
  }
  function newGame(mode='501',players=1,seed=Date.now()){
    const score=mode==='rush'?0:Number(mode);
    const g={mode,seed:(seed>>>0)||37591,side:0,turn:1,players:Array.from({length:players},()=>({score,charge:0,total:0})),
      base:score,shots:[],history:[],board:[],finished:false,winner:null};
    ensure(g);return g;
  }
  function register(g,shot){
    const p=active(g);
    shot.type=outcome(g,shot.n,shot.double);
    p.total++;
    if(shot.type==='bust')p.score=g.base;
    else p.score+=g.mode==='rush'?shot.n:-shot.n;
    g.shots.push(shot);
    const receipt={shot,side:g.side,turn:g.turn,score:p.score,series:g.shots.slice(),switched:false};
    if(shot.type!=='hit'||g.shots.length===3){
      g.history.unshift({turn:g.turn,side:g.side,shots:g.shots,score:p.score});
      g.history=g.history.slice(0,40);
      if(shot.type==='win'||(g.mode==='rush'&&g.turn===10&&g.side===g.players.length-1)){
        g.finished=true;
        g.winner=g.players.length===1?0:g.mode!=='rush'?g.side:g.players[0].score===g.players[1].score?null:
          Number(g.players[1].score>g.players[0].score);
      }else{
        g.side=(g.side+1)%g.players.length;
        if(!g.side)g.turn++;
        g.base=active(g).score;g.shots=[];receipt.switched=true;
      }
    }
    receipt.mixed=ensure(g);return receipt;
  }
  function play(g,a,b){
    if(g.finished)return;
    const k=target(g.board,a,b);
    if(k<0)return;
    swap(g.board,a,b);
    const stages=[];
    for(let i=0;i<32;i++){
      const removed=hits(g.board);
      if(!removed.length)break;
      const board=g.board.slice(),origin=collapse(g,removed);
      stages.push({board,removed,origin,after:g.board.slice()});
    }
    const p=active(g);
    const count=stages.reduce((n,stage)=>n+stage.removed.length,0);
    p.charge=Math.min(6,p.charge+count-3);
    return {...register(g,{k,n:points(k),double:k>=60,combo:stages.length,count}),stages,a,b};
  }
  function bull(g,n){
    if(g.finished||![25,50].includes(n)||active(g).charge<6)return;
    active(g).charge=0;
    return {...register(g,{k:-1,n,double:n===50,combo:0,count:0}),stages:[]};
  }
  const int=n=>Number.isSafeInteger(n)&&n>=0;
  const shots=v=>Array.isArray(v)&&v.length<=3&&v.every(s=>s&&int(s.n)&&s.n>=1&&s.n<=60&&['hit','win','bust'].includes(s.type));
  function valid(g){
    return g&&['501','301','rush'].includes(g.mode)&&Number.isInteger(g.seed)&&g.seed>0&&
      Array.isArray(g.players)&&[1,2].includes(g.players.length)&&g.players.every(p=>p&&Number.isSafeInteger(p.score)&&p.score>=0&&Number.isInteger(p.charge)&&p.charge>=0&&p.charge<=6&&Number.isSafeInteger(p.total))&&
      int(g.side)&&!!active(g)&&int(g.turn)&&g.turn>0&&int(g.base)&&shots(g.shots)&&
      typeof g.finished==='boolean'&&(g.winner===null||int(g.winner)&&g.winner<g.players.length)&&
      Array.isArray(g.history)&&g.history.length<=40&&g.history.every(t=>t&&int(t.turn)&&int(t.side)&&int(t.score)&&shots(t.shots))&&
      Array.isArray(g.board)&&g.board.length===N&&g.board.every(v=>Number.isInteger(v)&&v>=0&&v<symbols)&&!hits(g.board).length;
  }
  return {labels,mult,near,points,hits,target,choices,ranked,newGame,active,play,bull,valid,outcome};
})();
