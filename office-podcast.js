// Daily programme rotation. Credits come from the channel, guests and dialogue are fictional.
window.OfficePodcast=(()=>{
  'use strict';
  const episodes=[660,810,990].map(start=>({start}));
  const venue=()=>'studio';
  const studio={host:[2,3],seats:[[3,2],[2,2]],posts:[[1,5],[5,1],[0,5],[5,0]]};
  const inSet=(x,y,where)=>where==='studio'&&x<=5&&y<=5;
  const programs=[
    {key:'facts',backdrop:'relief',name:'Факты на стол',short:'Факты на стол',presenter:'Аббас Джума',color:'#f06946',talk:[
      ['Где первый факт?','На столе. Под кружкой.','А я уже подписал салфетку!'],
      ['Это точные цифры?','Пирожков было двенадцать.','После совещания осталось два.'],
      ['Кто проверял источник?','Нашли сам чайник!','И двух свидетелей с чашками.'],
      ['Что у нас в сухом остатке?','Три баранки.','И протокол в крошках.'],
      ['Когда покажете график?','Как только кот с него слезет.','Пока виден только рост хвоста.']
    ]},
    {key:'politics',backdrop:'relief',name:'Политика',short:'Политика',presenter:'Георгий Асатрян',color:'#7a94ff',talk:[
      ['Нашли общий язык?','Да, меню на двух страницах.','Сошлись на второй порции.'],
      ['Что решит саммит?','Кто моет общую кружку.','Создадим рабочую губку!'],
      ['Сколько было поправок?','Одна. Обед на час раньше.','Поддержали единогласно.'],
      ['Долго шли переговоры?','Две чашки чая и один торт.','Торт снял последние разногласия.'],
      ['Как рассадили делегации?','По обе стороны самовара.','Центр остался за печеньем.']
    ]},
    {key:'history',backdrop:'archive',name:'История с Романом Гальпериным',short:'История',presenter:'Роман Гальперин',color:'#f5b64b',talk:[
      ['Кому принадлежала эта печать?','Судя по следу — коту.','Четыре лапы на документе!'],
      ['Что нашли на раскопках?','Ключ от первого кабинета.','И очередь у двери.'],
      ['Что пишут летописи?','Ушли на обед. Скоро будем.','Дальше двести лет тишины.'],
      ['Чем датирована находка?','Прошлым вторником.','Для нашего архива это древность.'],
      ['Что здесь было до студии?','Великое княжество ксерокса.','Следы тонера до сих пор видны.']
    ]},
    {key:'meet',backdrop:'cloth',name:'Будем знакомы',short:'Будем знакомы',presenter:'Анна Миско',color:'#19d9bf',talk:[
      ['Что привезли в подарок?','Дипломатический чемодан пирогов.','Я отвечаю за чай!'],
      ['Ваш скрытый талант?','Узнаю коллег по стуку ложки.','А я по звуку принтера.'],
      ['Кем мечтали стать?','Дегустатором первого блина.','Профессия с риском для рубашки.'],
      ['С чего начинается ваш день?','С переговоров с будильником.','У меня он уже на совещании.'],
      ['Как вас называют дома?','Ваше Сиятельство, вынесите мусор.','У меня тот же портфель!']
    ]}
  ];
  const guestRoster=[
    ['Мирон Бульбович','Президент клуба драников','Беларусь'],
    ['Лев Самоваров','Президент чайного совета','Россия'],
    ['Рада Василькова','Премьер по добрым новостям','Беларусь'],
    ['Фёдор Баранкин','Премьер по делам баранок','Россия'],
    ['Янина Зуброва','Спикер лесного парламента','Беларусь'],
    ['Семён Берёзкин','Спикер палаты выходных','Россия']
  ];
  // Seed the draw by Moscow day and time slot, so a reload keeps the same cast.
  function rolling(n){
    n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
    return (n^(n>>>16))>>>0
  }
  function at(m,day){
    const slot=episodes.findIndex(e=>m>=e.start-15&&m<e.start+65);
    if(slot<0)return null;
    const start=episodes[slot].start,minutes=m-start;
    const phase=minutes< -5?'setup':minutes<0?'arrival':minutes<60?'recording':'wrap';
    const i=(day*3+slot)%4;
    const count=i===2?0:i===3?1+rolling(day+7)%2:1;
    const seed=rolling(day*3+slot),side=seed%2;
    const cast=[2*((seed>>>4)%3)+side,2*((seed>>>9)%3)+1-side].slice(0,count);
    return {...programs[i],start,minutes,phase,i,count,cast,venue:venue(start)}
  }
  const door=[[10,15],[11,15]];
  const studioCues={
    setup:['Убираем новостной стол.','Выкатываем выгородку.','Разворачиваем боковые секции на зелёнке.','Проверяю свет на общем плане.'],
    wrap:['Запись окончена.','Откатываем декорации.','Складываю боковые секции.','Возвращаем новостной стол.']
  };
  const cues={
    setup:['Переносим съёмку к окну.','Разверните кресло к свету.','Проверяю дорожки по отдельности.','Общий план готов. Блики убрал.',
      'Карточки с вопросами у меня.','Соседей попросили говорить тише.','Сейчас пишем тишину комнаты.','Вторая камера берёт гостя.'],
    arrival:['Рады встрече! Присаживайтесь.','Вода на столе, наушники рядом.','Как слышно мой голос?','Отлично, все в кадре!'],
    recording:['Начинаем запись!','Отмечаю время для тизера.','Уровни в норме.','Обе камеры пишут.'],
    wrap:['Спасибо, до новой встречи!','Провожу вас до лифта.','Сохраняю дорожки по гостям.','Копирую материал на монтаж.']
  };
  function actor(id,team,name,role,dept){
    return {id,look:id,team,name,role,dept,x:0,y:0,dx:-1,dy:1,moving:false,route:[],until:0,activity:'walk'}
  }
  function create(staff,{walk,path}){
    const visitors=guestRoster.map(([name,job,country],i)=>actor('guest'+i,'guest',name,job,country+' · Вымышленный гость'));
    const presenters=programs.map((program,i)=>actor('presenter'+i,'presenter',i===3?'Ведущая':'Ведущий',program.short,'Съёмочная группа'));
    // A member of the newsroom already presents History. Do not duplicate him.
    const existing=staff.find(p=>p.name===programs[2].presenter);
    if(existing)existing.look='presenter2';
    const team=[staff.find(p=>p.role==='Редактор подкастов'),...['producer','tech','montage'].map(t=>staff.find(p=>p.team===t))].filter(Boolean);
    let crew=[],host=null,scene=null,cueAt=0,turn=0,question=0;
    const guests=[];
    function cue(index){
      const list=scene.venue==='studio'&&studioCues[scene.phase]||cues[scene.phase];
      return list[index%list.length]
    }
    function line(p){
      if(!scene)return 'Площадка свободна.';
      if(p.team==='guest'){
        if(scene.phase==='wrap')return 'Спасибо за приглашение!';
        if(scene.phase==='arrival')return p.index?'Здравствуйте! Здесь садиться?':'Всем привет! Где мой микрофон?';
        return scene.talk[question][1+p.index]
      }
      if(p===host&&scene.phase==='recording')return scene.talk[question][0];
      if(!scene.count&&p===host)return scene.phase==='wrap'?'Закрываем картотеку!':'Проверим даты на табло.';
      return cue(Math.max(0,crew.indexOf(p)))
    }
    function route(p,x,y,go,leave){
      const [a,b]=p.team==='guest'?door[p.index]:[10,14];
      p.x=go?a:x;p.y=go?b:y;p.until=0;
      p.route=go||leave?path(p,leave?{x:a,y:b}:{x,y}):[];
      p.moving=!!p.route.length;p.activity=p.moving?'walk':'talk'
    }
    function update(m,day,now,reset){
      const prev=scene;
      scene=at(m,day);
      const move=prev?.start!==scene?.start||prev?.i!==scene?.i;
      if(!reset&&!move&&prev?.phase===scene?.phase)return false;
      for(const p of crew){p.wasOnSet=move;p.post=null;p.friend=null;p.until=0}
      guests.length=0;host=null;crew=[];
      if(!scene)return move;
      host=scene.i===2&&existing?existing:presenters[scene.i];
      const {host:mark,posts,seats}=studio;
      crew=team.slice();
      for(const [i,p] of crew.entries())p.post=posts[i];
      if(host===existing){host.post=mark;crew.push(host)}
      else{
        host.dept='Съёмка в студии';
        route(host,...mark,scene.phase==='setup'&&scene.minutes===-15,false)
      }
      for(const p of crew){p.friend=null;p.until=0}
      turn=scene.minutes===0?-1:0;cueAt=now;question=Math.floor(Math.max(0,scene.minutes)/5)%scene.talk.length;
      if(scene.phase==='setup'||scene.minutes>60)return move;
      for(let j=0;j<scene.count;j++){
        const guest=visitors[scene.cast[j]];
        guest.index=j;
        route(guest,...seats[j],scene.phase==='arrival'&&(!reset||scene.minutes===-5),scene.phase==='wrap');
        guests.push(guest)
      }
      return move
    }
    function tick(dt,now,speed,speak){
      if(!scene)return;
      const {phase,count,talk}=scene;
      if(host!==existing)walk(host,dt,Math.max(2.6,speed/18));
      for(let i=guests.length-1;i>=0;i--){
        const g=guests[i];walk(g,dt,Math.max(2.4,speed/10));
        if(!g.moving&&phase==='wrap')guests.splice(i,1)
      }
      if(now>=cueAt){
        if(phase==='recording'){
          if(turn===-1)speak(host,'Начинаем! «'+scene.short+'»');
          else{
            const step=turn%(count+1);
            if(!step&&turn&&(count||turn%2===0))question=(question+1)%talk.length;
            const p=step?guests[step-1]:host;
            if(p)speak(p,!count&&turn%2?talk[question][1]:line(p))
          }
          cueAt=now+(speed===1&&turn%(count+1)===count?22:4.8)
        }else{
          const group=[host,...team,...guests],p=group[turn%group.length];
          if(p.team==='guest'||!count&&p===host)speak(p,line(p));
          else if(!count&&phase==='arrival')speak(p,'Свет на картотеку.');
          else speak(p,cue(turn));
          cueAt=now+(speed===1?13:3.3)
        }
        turn++
      }
      for(const p of [host,...guests]){
        if(p.moving||p.pending||phase==='setup'||phase==='wrap')continue;
        p.dx=p===host?1:-1;p.dy=1;
        p.activity=p.until>now?'speaking':'podcast'
      }
    }
    return {get scene(){return scene},guests,visitors,presenters,get crew(){return crew},get host(){return host},
      get extras(){return host&&host!==existing?[host,...guests]:guests},update,tick,line}
  }
  // Three recordings today, plus the first one tomorrow to complete the rotation.
  function airings(day){
    return [...episodes,episodes[0]].map(({start},index)=>{
      const date=day+(index===3?1:0);
      return {...at(start,date),day:date}
    })
  }
  return {create,at,episodes,inSet,programs,airings,venue}
})();
