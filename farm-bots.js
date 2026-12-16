// The same slot and village clock produce the same neighbours for every viewer.
// Build a finite timetable once per slot, then seek into it instead of ticking
// 19 extra simulations or replaying hours of work after a tab wakes up.
window.FarmBots=(()=>{
  'use strict';
  const F=window.Farm;
  const names=['Лада','Федя','Даша','Зоя','Лев','Катя','Соня','Петя','Тома','Рада',
    'Илья','Вера','Юля','Глеб','Тая','Аня','Миша','Нина','Оля','Макар'];
  const keys=['mill','dairy','bakery','well','barn','workshop','plot'];
  const projects=['Строит мельницу','Строит сыроварню','Строит пекарню','Углубляет колодец',
    'Расширяет хлев','Улучшает мастерскую','Разбивает грядку'];
  const repairs=['Чинит лопасти','Белит сыроварню','Чинит печь','Меняет сруб','Кроет хлев','Красит мастерскую'];
  // Stand on the free tile beside a prop and face it, just as a player would.
  const home=[7,4,0,-1];
  const sites=[[2,9,0,1],[5,10,0,1],[10,10,0,1],[5,4,0,1],[3,4,0,-1],[10,8,1,0]];
  const beds=Array.from({length:10},(_,i)=>i<6?[6+i%3,7,0,i<3?-1:1]:[i,9,0,1]);
  const errands=[
    [[3,6,0,1],'Кормит корову','feed'],[[10,5,1,0],'Рубит дрова','gather'],
    [[10,4,0,-1],'Торгует на ярмарке','sell'],[[8,11,0,1],'Добывает камень','gather'],
    [[4,6,0,-1],'Собирает яйца','animal'],[[14,5,0,1],'Ищет клад','treasure']
  ];
  const grow=Object.values(F.crops).map(c=>c.grow);
  // All sites retain their footprint after construction. Share routes between
  // neighbours, using a private scratch farm so the local game is untouched.
  const map=F.create(),paths=new Map(),plans=new Map();
  function route(from,to){
    const [x,y]=from,[u,v]=to,id=[x,y,u,v].join('/');
    if(!paths.has(id)){
      const h=map.heroes[0];
      Object.assign(h,{x,y,target:null,task:null});
      if(!F.command(map,u,v,0))throw Error('Недоступная тропа '+id);
      paths.set(id,[{x,y},...h.path]);
    }
    return paths.get(id);
  }

  function timetable(slot){
    const speed=2.4+(slot*7%11)/10,day=[],starts=[],naps=[];
    let now=0,location=home;
    let builds=[0,0,0,1,1,1,0];
    const cropFor=i=>(slot+i*3+Math.floor(i/2))%4;
    const plots=Array.from({length:10},(_,i)=>i<6?{crop:cropFor(i),phase:4}:null);
    const setBed=(i,phase)=>{
      const crop=cropFor(i);
      plots[i]={crop,phase,ripeAt:now+grow[crop]*(1-.18*(builds[3]-1))};
    };
    for(let i=0;i<6;i++)if((i+slot)%2)setBed(i,3);
    function push(duration,task,activity,site=null,path=null){
      const start=now;now+=duration;
      day.push({start,end:now,location,activity,task,site,path,builds,plots:plots.slice()});
    }
    function visit(to,activity,task,duration,site=null){
      const path=route(location,to);
      if(path.length>1){
        const label=task==='rest'?'Идёт домой':site?'Спешит на стройку':beds.includes(to)?'Идёт к грядкам':'Идёт по делам';
        push((path.length-1)/speed,'walk',label,null,path);
      }
      location=to;
      push(duration,task,activity,site);
    }
    function harvest(i){
      if(plots[i].phase===4||plots[i].ripeAt<=now){
        visit(beds[i],'Собирает урожай','harvest',1.6);
        setBed(i,1);
      }
      if(plots[i].phase===1){
        visit(beds[i],'Сеет семена','sow',1.3);
        setBed(i,2);
        visit(beds[i],'Поливает посевы','water',1.6);
        setBed(i,3);
      }else visit(beds[i],'Пропалывает грядку','tend',1.9);
    }
    function improve(k){
      const i=6+builds[6];
      visit(k===6?beds[i]:sites[k],projects[k],'build',5+(slot*3+k)%5,keys[k]);
      starts.push(day.at(-1));
      builds=builds.slice();builds[k]++;
      if(k===6){setBed(i,1);harvest(i);}
    }
    function errand(i){
      visit(...errands[(i+slot)%errands.length],2.2);
    }
    function sleep(){
      visit(home,'Дома','rest',10+slot%7);
      naps.push(day.at(-1));
    }

    // Stagger shifts, buildings and crop varieties. Four beds, three new
    // workshops and six expansions are permanent, even after many seasons.
    const factory=i=>(i+slot)%3,upgrade=i=>3+(i+slot)%3;
    const projectsInOrder=[factory(0),6,upgrade(0),factory(1),upgrade(1),6,upgrade(2),
      factory(2),6,upgrade(0),upgrade(2),6,upgrade(1)];
    projectsInOrder.forEach((k,i)=>{
      improve(k);
      if(i%2)harvest((slot+(i-1)/2)%6);
      if(i%3===0)errand(i/3);
      if(i===2+slot%4||i===7+(slot*3)%4||i===12)sleep();
    });
    function season(){
      for(let i=0;i<10;i++){
        harvest((slot+i*3)%10);
        if(i%2===0){
          const k=(slot+i/2)%6;
          visit(sites[k],repairs[k],'build',4+(slot+i)%4,keys[k]);
        }else errand((i-1)/2);
        if(i===3+slot%3||i===9)sleep();
      }
    }
    // A warm-up cycle ensures that plots growing across the loop boundary
    // keep their ripening times. A season always starts and ends at home.
    season();
    const repeat=now;
    season();
    const first=starts[0],later=starts[1+slot%4];
    let offset=first.start+(slot*7%13)/13*(first.end-first.start);
    if(slot===0||slot===19)offset=naps[0].start+slot%7;
    else if(slot%5===1)offset=first.start*(.33+(slot%9)*.055);
    else if(slot%5===2)offset=later.start-.4-(slot%8)*.21;
    else if(slot%5===3)offset=later.start+.3+(slot%7)*.55;
    else if(slot%5===4)offset=first.end-(1+slot%4);
    return {day,repeat,end:now,offset};
  }

  function sample(slot,elapsedSeconds){
    if(!Number.isInteger(slot)||slot<0||slot>=names.length)throw new RangeError('Номер двора вне карты');
    if(!plans.has(slot))plans.set(slot,timetable(slot));
    const {day,repeat,end,offset}=plans.get(slot);
    let time=offset+Math.max(0,Number.isFinite(elapsedSeconds)?elapsedSeconds:0);
    if(time>=end)time=repeat+(time-repeat)%(end-repeat);
    let lo=0,hi=day.length-1;
    while(lo<hi){
      const i=(lo+hi)>>1;
      if(day[i].end<=time)lo=i+1;else hi=i;
    }
    const s=day[lo],{task,path,activity,site}=s;
    const progress=(time-s.start)/(s.end-s.start);
    let [x,y,dx,dy]=s.location;
    if(path){
      const f=progress*(path.length-1),k=Math.min(path.length-2,Math.floor(f));
      const a=path[k],b=path[k+1];
      dx=b.x-a.x;dy=b.y-a.y;x=a.x+(f-k)*dx;y=a.y+(f-k)*dy;
    }
    const plots=s.plots.map(p=>p?1+6*p.crop+(p.phase===3&&time>=p.ripeAt?4:p.phase):0);
    const online=task!=='rest',moving=!!path;
    return {x,y,dx,dy,hero:slot%3,builds:s.builds.slice(),plots,work:online&&!moving,
      online,moving,activity,task,site,progress:online&&!moving?progress:0};
  }
  return {names,sample};
})();
