// The recording times, episode themes, crew assignments and guests are fictional.
// A podcast runs alongside the newsroom clock, never instead of a bulletin or lunch.
window.OfficePodcast=(()=>{
  'use strict';
  const episodes=[
    {start:660,name:'Город на слух',guests:[['Мила','Звукорежиссёр'],['Фёдор','Уличный музыкант']],talk:[
      ['Что слышно в городе на рассвете?','Сначала трамвай. Потом птиц.','А во дворах настраивают скрипки.'],
      ['Как записать шум дождя?','Я ловлю капли на старой крыше.','Я играю под их ритм.'],
      ['Шаги на мосту звучат иначе?','Да, настил работает как барабан.','На мосту мы даже дали концерт!'],
      ['Вам мешают прохожие?','Нет, без них улица пустая.','Однажды весь двор запел с нами.'],
      ['Любимый звук детства?','Скрип калитки на даче.','Пластинка перед первой песней.'],
      ['А где в городе тише всего?','В читальном зале под часами.','В паузе перед аплодисментами.']
    ]},
    {start:810,name:'За кулисами',guests:[['Влада','Сценограф'],['Семён','Актёр театра']],talk:[
      ['С чего начинается спектакль?','С маленького макета сцены.','А у меня с первой читки.'],
      ['Что зритель не видит из зала?','Как за минуту исчезает целый дом.','И как мы держим дверь сзади.'],
      ['А если реквизит пропал?','У нас всегда есть второй ключ.','Однажды я открыл замок ложкой.'],
      ['Что труднее всего на гастролях?','Уместить город в один фургон.','Привыкнуть к чужой сцене.'],
      ['Как на сцене идёт снег?','Режем тонкую бумагу.','Я нахожу её в карманах ещё месяц.'],
      ['Как понять, что премьера удалась?','Если дети хотят зайти в декорации.','По тишине перед первым хлопком.']
    ]},
    {start:990,name:'Тропами пущи',guests:[['Арина','Биолог'],['Юрий','Фотограф природы']],talk:[
      ['Как вы узнаёте зубров?','Смотрим на рога и форму чёлки.','Сверяю снимки за разные годы.'],
      ['Зачем в лесу ставят фотоловушки?','Чтобы наблюдать издалека.','В кадр первым всегда лезет ёж.'],
      ['Когда просыпается лес?','Соловьи поют ещё до рассвета.','А я к тому времени уже на месте.'],
      ['Долго пришлось ждать этот кадр?','Мы следили за стадом неделю.','Снял на восьмое утро.'],
      ['Что можно узнать по следам?','Сколько малышей прошло с мамами.','Я снимаю след рядом с линейкой.'],
      ['Самая неожиданная встреча?','Бобр на нашей лесной тропе.','Он долго смотрел прямо в объектив.']
    ]}
  ];
  function at(m,day){
    const show=episodes.find(e=>m>=e.start-15&&m<e.start+65);
    if(!show)return null;
    const i=episodes.indexOf(show),minutes=m-show.start;
    const phase=minutes< -5?'setup':minutes<0?'arrival':minutes<60?'recording':'wrap';
    // The lunchtime interview is always a pair. The other slots alternate every day.
    return {...show,minutes,phase,i,count:i===1?2:1+(day+(i===2?1:0))%2};
  }
  const inSet=(x,y)=>x<=4&&y>=10||x===5&&y===12;
  const seats=[[3,12],[2,12]],door=[[9,15],[8,15]];
  const cues={
    setup:[
      'Переносим съёмку к окну.','Разверните кресло к свету.','Проверяю дорожки по отдельности.','Общий план готов. Блики убрал.',
      'Карточки с вопросами у меня.','Соседей попросили говорить тише.','Сейчас пишем тишину комнаты.','Вторая камера берёт гостя.'
    ],
    arrival:['Рады встрече! Присаживайтесь.','Вода на столе, наушники рядом.','Как слышно мой голос?','Смотрим на ведущую, всё отлично.'],
    recording:['Начинаем запись!','Отмечаю время для тизера.','Уровни в норме.','Обе камеры пишут.'],
    wrap:['Спасибо, до новой встречи!','Провожу вас до лифта.','Сохраняю дорожки по гостям.','Копирую материал на монтаж.']
  };
  function create(staff,{walk,path}){
    const host=staff.find(p=>p.role==='Редактор подкастов');
    const crew=[host,...['producer','tech','montage'].map(team=>staff.find(p=>p.team===team))];
    const posts=[[2,13],[4,10],[5,12],[4,11]];
    const visitors=episodes.flatMap((e,i)=>e.guests.map(([name,job],index)=>({
      id:'guest'+(2*i+index),team:'guest',name,role:job,dept:'Гость подкаста «'+e.name+'»',index,
      x:0,y:0,dx:-1,dy:1,moving:false,route:[],until:0,activity:'walk'
    })));
    const guests=[];
    let scene=null,cueAt=0,turn=0,question=0;
    function guestLine(p){
      if(!scene||scene.phase==='wrap')return 'Спасибо за приглашение!';
      if(scene.phase==='arrival')return p.index?'Здравствуйте! Здесь садиться?':'Добрый день! Нашла ваш этаж.';
      return scene.talk[question][1+p.index]
    }
    function line(p){
      if(p.team==='guest')return guestLine(p);
      if(p===host&&scene.phase==='recording')return scene.talk[question][0];
      return cues[scene.phase][crew.indexOf(p)]
    }
    function update(m,day,now,reset){
      const prev=scene;
      scene=at(m,day);
      if(!reset&&prev?.start===scene?.start&&prev?.phase===scene?.phase)return false;
      const move=!!prev!==!!scene||prev?.start!==scene?.start;
      for(const [i,p] of crew.entries()){
        p.post=scene?posts[i]:null;
        p.friend=null;p.until=0
      }
      turn=scene?.minutes===0?-1:0;cueAt=now;question=scene?Math.floor(Math.max(0,scene.minutes)/5)%scene.talk.length:0;
      guests.length=0;
      if(!scene||scene.phase==='setup'||scene.minutes>60)return move;
      for(let j=0;j<scene.count;j++){
        const g=visitors[2*scene.i+j],leaving=scene.phase==='wrap';
        const enter=scene.phase==='arrival'&&(!reset||scene.minutes===-5);
        [g.x,g.y]=enter?door[j]:seats[j];
        const [x,y]=leaving?door[j]:seats[j];
        g.route=enter||leaving?path(g,{x,y}):[];
        g.until=0;g.dx=-1;g.dy=1;g.moving=g.route.length>0;
        guests.push(g)
      }
      return move
    }
    function tick(dt,now,speed,speak){
      if(!scene)return;
      const {phase,count,talk}=scene;
      for(let i=guests.length-1;i>=0;i--){
        const g=guests[i];
        walk(g,dt,Math.max(2.4,speed/18));
        if(!g.moving&&phase==='wrap')guests.splice(i,1)
      }
      if(now>=cueAt){
        if(phase==='recording'){
          if(turn===-1)speak(host,'Пишем «'+scene.name+'»!');
          else{
            const step=turn%(count+1);
            if(!step)question=(question+1)%talk.length;
            const p=step?guests[step-1]:host;
            if(p)speak(p,line(p))
          }
          cueAt=now+(speed===1&&turn%(count+1)===count?22:4.8)
        }else{
          const group=phase==='arrival'?[...crew,...guests]:crew;
          const p=group[turn%group.length];
          speak(p,p.team==='guest'?line(p):cues[phase][turn%cues[phase].length]);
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
    return {get scene(){return scene},guests,visitors,crew,host,update,tick,line}
  }
  return {create,at,episodes,inSet}
})();
