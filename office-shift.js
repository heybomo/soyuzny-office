// СОЮЗНЫЙ ОФИС. One second advances one simulated minute.
// Source: games/soyuzny-office/context/{SCHEDULE,WORKFLOWS,OFFICE_CONTEXT}.
// Only the time slots, recent median row counts (17/15/36), types of details,
// parallel work tracks and reuse patterns derive from the anonymised snapshot.
// Stories, people, travel, timings, incidents, costs and rewards are fictional.
window.OfficeShift=(()=>{
  'use strict';
  const OPEN=690,DEADLINES=[780,900,1140];
  const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const slot=s=>clock(DEADLINES[s.slotIndex]);
  const ended=s=>s.results.length===DEADLINES.length;
  const trust=(s,n)=>{s.trust=Math.max(0,Math.min(100,s.trust+n));};
  const upgrades=[
    {id:'graphics',label:'Автографика',hint:'Титры, ГЕО и ТОП вдвое быстрее. Проверка остаётся.',price:55},
    {id:'roughCut',label:'Черновой монтаж',hint:'Монтажная очередь движется вдвое быстрее.',price:85},
    {id:'backup',label:'Дежурный продюсер',hint:'Раз в выпуск бесплатно берёт вопрос после 15 минут ожидания.',price:120}
  ];
  // First issue opens with the editor. Later slots carry forward only approved
  // pictures. An updated caption needs new graphics and approval every time.
  // [story bundle, row count, template, offset in minutes, optional choice]
  const plans=[
    [
      ['Приветствие и шпигель',2,'ready',0],
      ['БЗ · Городская лента',4,'bz',0],
      ['БЗ · Новый мост',3,'geo',0,'bridge'],
      ['СНХ · Интервью',2,'snh',10,'take'],
      ['В кадре · Студия',2,'frame',24,'powder'],
      ['БЗ · Прогноз',2,'geo',39,'weather'],
      ['Финал выпуска',2,'frame',59,'bye']
    ],[
      ['БЗ · Кадры из 13:00',4,'reuse',0,'copy'],
      ['БЗ · Обзор',4,'bz',0],
      ['СНХ · Очевидцы',2,'snh',17,'witness'],
      ['Сюжет · Фестиваль',2,'story',39,'parade'],
      ['Лайф · Оркестр',1,'bz',62,'music'],
      ['В кадре · Итоги',2,'frame',88,'cue']
    ],[
      ['БЗ · Кадры из 15:00',7,'reuse',0,'update'],
      ['БЗ · Лента дня',8,'bz',0],
      ['В кадре · Подводки',2,'frame',0],
      ['СНХ · Портреты',5,'snh',20,'portrait'],
      ['БЗ · Вечерний город',3,'geo',48,'city'],
      ['Сюжет · Кинопарк',2,'story',78,'film'],
      ['СНХ · Гости',4,'snh',102,'guest'],
      ['Цифра дня',1,'gfx',130,'digit'],
      ['В кадре · Студия',2,'frame',155,'studio'],
      ['Лайф · Сцена',1,'bz',178,'stage'],
      ['Финал дня',1,'frame',207,'evening']
    ]
  ];

  // Each choice trades extra time before production for cash or audience trust.
  // The crew can take over, while the player handles other questions.
  function card(person,goal,line,manual,delegate,wait=8,price=8){
    return {person,goal,line,manual,delegate,wait,price};
  }
  const stories={
    bridge:card('editor','Сверьте подпись с редактором',
      'В тексте мост в Бресте, а подпись отправляет нас в Минск. У моста пока нет колёс. Что делаем?',
      'Сверить ГЕО с репортёром','Поручить проверку группе',6),
    take:card('montage','Выберите дубль на монтаже',
      'Дубль первый — спикер. Дубль второй — спикер и соло дрели. Реплику проверим по расшифровке?',
      'Сверить и взять первый','Заказать чистку звука',10),
    powder:card('makeup','Загляните в гримёрную',
      'Под новым светом лоб у ведущей сияет ярче софитов. Успеем поправить грим?',
      'Выделить время на грим','Позвать второго гримёра',12),
    weather:card('artist','Проверьте карту у художницы',
      'На карте солнце, а по сводке ливень. У меня зонт только на слое номер семь.',
      'Пересобрать карту','Заказать срочную графику'),
    bye:card('host','Согласуйте финал с ведущей',
      'На суфлёре «До встречи в 13:00». Очень хочу научиться путешествовать во времени, но после эфира.',
      'Перечитать с новым временем','Поручить суфлёр смене',5,5),
    copy:card('producer','Обсудите повтор с продюсером',
      'Возьмём готовое видео из дневного выпуска? Подписи надо обновить. Слово «сейчас» уже постарело.',
      'Сверить свежие данные','Поручить обновление',10),
    witness:card('reporter','Уточните титр у репортёра',
      'Герой дал отличную реплику. Должность в блокноте длиннее самой реплики. Как подпишем?',
      'Согласовать сокращение','Поручить титр группе'),
    parade:card('operator','Проверьте кадры у оператора',
      'Весь парад снят. Но в центре каждого кадра — один и тот же воздушный шар.',
      'Подобрать общий план','Взять второй ракурс у группы',12,10),
    music:card('sound','Проверьте звук оркестра',
      'Вместо первой скрипки слышно чей-то пакет. Шуршит виртуозно. Есть ещё интервью со скрипачкой.',
      'Свести запасную дорожку','Поручить сведение',9),
    cue:card('host','Дайте сигнал ведущей',
      'Мне обещали живое включение, а в плане стоит запись. Уточним подводку, пока не поздоровалась с экраном?',
      'Переписать подводку','Позвать редактора',6,6),
    update:card('editor','Обновите сводку с редактором',
      'Берём дневную хронику в вечерний выпуск. В титрах всё ещё «сегодня утром». Сверим хронологию?',
      'Проверить подписи','Делегировать сверку',12),
    portrait:card('reporter','Проверьте героев с репортёром',
      'У нас два однофамильца и один титр. Объединять их в сверхчеловека пока рано.',
      'Сверить имена по записи','Поручить сверку группе',14),
    city:card('producer','Выберите кадры у продюсера',
      'На площади зажгли гирлянды, а у нас в архиве солнечный полдень. Нужен свежий план.',
      'Дождаться кадров с места','Подключить вторую группу',15,12),
    film:card('operator','Проверьте съёмку кинопарка',
      'На хлопушке написали «Финал», и камера тут же разрядилась. Есть запасной дубль.',
      'Просмотреть запасной дубль','Поручить сборку группе',11),
    guest:card('montage','Выберите реплики на монтаже',
      'Интервью на сорок минут. В эфире сорок секунд. Я уже вырезал длинное «э-э-э».',
      'Отметить ключевые реплики','Заказать расшифровку',15,10),
    digit:card('artist','Сверьте цифру у художницы',
      'В заявке тысяча зрителей, на экране миллион. Приятная ошибка, но всё-таки ошибка.',
      'Проверить по источнику','Поручить сверку графики',9),
    studio:card('makeup','Подготовьте ведущую к студии',
      'Петличка зацепилась за воротник. Если оставить как есть, у нас дебютирует говорящий шарф.',
      'Поправить костюм','Позвать костюмера',8),
    stage:card('sound','Проверьте звук со сцены',
      'Микрофон вышел на сцену раньше артиста. Пока слышно, как кто-то ищет микрофон.',
      'Найти начало выступления','Поручить подбор фрагмента',8),
    evening:card('host','Закройте выпуск с ведущей',
      'В конце выпуска «продолжение после перерыва». Перерыв до завтра. Давайте красиво попрощаемся?',
      'Отрепетировать финал','Поручить финал режиссёру',7,6),
    // Alternate incidents, rolled once when making the schedule.
    fog:card('operator','Помогите оператору с прогнозом',
      'Нам прислали съёмку тумана. Долго любовался и понял, что на объективе крышка.',
      'Проверить дубль с другой точки','Запросить срочный план',10,10),
    name:card('artist','Проверьте титр у художницы',
      'Фамилия героя не влезла в титр. Последние две буквы уже уехали за город.',
      'Переверстать в две строки','Поручить новый шаблон',10),
    cat:card('reporter','Сверьте репортаж о площади',
      'Переключили камеру на площадь. Там кот. Очень убедительный, но перекрыл все гирлянды.',
      'Дождаться ухода кота','Запросить кадры с балкона',16,9)
  };

  // Some incidents can be resolved by changing the editorial format.
  // This replaces the row recipe without changing the rundown's length.
  const forecast=['Дать прогноз в кадре','В кадре · Прогноз','frame','Без карты · только текст и проверка'];
  const substitutes={
    weather:forecast,fog:forecast,
    music:['Дать слово скрипачке','СНХ · Скрипачка','snh','Запасное интервью · монтаж и титр'],
    cat:['Кота в «Без комментариев»','Без комментариев · Кот','bz','Оставить живые кадры · без графики'],
    stage:['Объявить концерт в кадре','В кадре · Концерт','frame','Без записи · только текст и проверка']
  };

  // Costs in game minutes per row [text, edit, graphics, final review].
  const templates={ready:[0,0,0,0],frame:[2,0,0,1],bz:[1,3,0,1],
    geo:[1,3,3,1],snh:[1,4,2,1],story:[2,6,3,1],gfx:[1,0,4,1],reuse:[1,0,3,1]};
  const alternatives={weather:'fog',witness:'name',city:'cat'};
  function openSlot(s,idx,available=0){
    s.slotIndex=idx;s.helped=[];s.backupUsed=false;
    s.bundles=plans[idx].map(([title,count,type,offset,question])=>{
      if(alternatives[question]){
        s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
        if(s.seed>0x7fffffff)question=alternatives[question];
      }
      const rows=Array.from({length:count},(_,i)=>
        templates[type==='reuse'&&i>=available?'geo':type].slice());
      if(type==='reuse'&&available<count)title='БЗ · Обновлённая лента';
      return {title,type,at:s.minute+offset,question:question||'',rows};
    });
  }
  function create(seed=1){
    const s={day:1,minute:OPEN,fraction:0,budget:80,trust:60,seed:seed>>>0,results:[],upgrades:[]};
    openSlot(s,0);
    return s;
  }
  const done=row=>row[3]===0;
  const countReady=b=>b.rows.filter(done).length;
  const tally=s=>({
    ready:s.bundles.reduce((n,b)=>n+countReady(b),0),
    total:s.bundles.reduce((n,b)=>n+b.rows.length,0)
  });
  const queued=(row,lane)=>row[lane]>0&&(!lane||(!row[0]&&(lane!==3||!row[1]&&!row[2])));
  const released=(s,b)=>!b.question&&b.at<=s.minute;
  function work(s,lane,units){
    for(const b of s.bundles){
      if(!released(s,b))continue;
      for(const row of b.rows){
        if(!queued(row,lane))continue;
        const used=Math.min(row[lane],units);
        row[lane]-=used;units-=used;
        if(!units)return;
      }
    }
  }

  function broadcast(s){
    const {ready,total}=tally(s),missing=total-ready;
    // Two credits per approved row, a trust bonus and a clean rundown bonus.
    const earned=ready*2+Math.floor(ready*s.trust/100)+(missing===0?15:0);
    s.budget+=earned;
    trust(s,missing===0?4:-Math.min(12,missing));
    const label=slot(s);
    s.results.push({slot:label,ready,total,earned});
    if(!ended(s)){
      const footage=s.bundles.filter(b=>['bz','geo','reuse'].includes(b.type))
        .reduce((n,b)=>n+countReady(b),0);
      openSlot(s,s.slotIndex+1,footage);
    }else s.fraction=0;
    return 'Эфир '+label+' · '+ready+'/'+total+' строк · +'+earned+' в бюджет';
  }
  const waiting=(s,b)=>b.question&&b.at<=s.minute;
  function minute(s){
    let message='';
    // Process in reverse order. A task completed this minute only unlocks
    // dependent work next minute. Edit and graphics run in parallel.
    work(s,3,1);
    work(s,2,s.upgrades.includes('graphics')?2:1);
    work(s,1,s.upgrades.includes('roughCut')?2:1);
    work(s,0,1);
    s.minute++;
    if(s.minute===DEADLINES[s.slotIndex])return broadcast(s);
    if(!s.backupUsed&&s.upgrades.includes('backup')){
      const b=s.bundles.find(b=>waiting(s,b)&&s.minute-b.at>=15);
      if(b){
        s.backupUsed=true;b.question='';
        message='Дежурный продюсер помог · '+b.title;
      }
    }
    const newQuestion=s.bundles.find(b=>b.question&&b.at===s.minute);
    if(newQuestion)return stories[newQuestion.question].goal;
    if(DEADLINES[s.slotIndex]-s.minute===10)return 'До эфира 10 минут!';
    return message;
  }
  function tick(s,dt){
    if(ended(s)||!Number.isFinite(dt)||dt<=0)return '';
    const elapsed=s.fraction+dt,steps=Math.floor(elapsed+1e-9);
    s.fraction=elapsed-steps<1e-9?0:elapsed-steps;
    let last='',result='';
    for(let i=0;i<steps&&!ended(s);i++){
      const before=s.slotIndex,msg=minute(s);
      if(s.slotIndex!==before||ended(s))result=msg;
      if(msg)last=msg;
    }
    return result||last;
  }

  const staff={
    editor:['Верстает выпуск','У меня всё по плану. Просто план теперь в версии «точно финал 7».'],
    producer:['Сверяет съёмки','В студии три декорации. Если передвинуть фикус, будет четвёртая.'],
    reporter:['Уточняет факты','Всё сходится. Особенно хорошо сходятся коллеги на запах пирога.'],
    operator:['Готовит камеру','Зарядил батареи и себя кофе. Батарей хватит дольше.'],
    artist:['Собирает титры','Титры ушли на проверку. Даже у красивых букв бывают опечатки.'],
    montage:['Монтирует видео','На дорожке ни одного лишнего кадра. Только пара кадров для настроения.'],
    host:['Читает подводки','Делаю разминку. Трижды скажи «сверхсрочная сводка» и не свистни.'],
    makeup:['Готовит грим','Пудра тут для студии. Пончики посыпайте из другой баночки.'],
    sound:['Проверяет микрофоны','Раз, два, три. Печенье в аппаратной слышно лучше, чем ведущую.']
  };
  // Stagger errands so no two workers need the same shared object. A question
  // pins its owner at their own desk until resolved.
  const errands=[
    ['printer',12,3,['editor','Печатает вёрстку'],['reporter','Забирает вопросы'],['host','Берёт текст'],['producer','Печатает план']],
    ['archive',15,9,['operator','Сдаёт материал'],['montage','Берёт исходники'],['artist','Ищет шаблон'],['sound','Сверяет запись']],
    ['coffee',11,2,['makeup','Заваривает чай'],['artist','Пьёт кофе'],['reporter','Берёт кофе группе'],['sound','Отдыхает от шума']]
  ];
  const assists=[
    ['montage',1,'Помочь с монтажом','Помогите на монтаже'],
    ['artist',2,'Разобрать титры','Помогите с титрами'],
    ['editor',0,'Вычитать текст','Помогите с вычиткой'],
    ['producer',3,'Сверить готовность','Помогите с проверкой']
  ];
  const canAssist=(s,id,lane)=>!s.helped.includes(id)&&
    s.bundles.some(b=>released(s,b)&&b.rows.some(r=>queued(r,lane)));
  const token=(s,id)=>s.day+'/'+s.slotIndex+'/'+id;
  function decisionHint(s,b,c){
    // Lower bound, ignoring other queued bundles. A deadline warning must not
    // promise an on-time finish when another team is using the same queue.
    const costs=b.rows.reduce((sum,row)=>sum.map((n,i)=>n+row[i]),[0,0,0,0]);
    const minimum=1+Math.max(costs[0],Math.ceil(costs[1]/(s.upgrades.includes('roughCut')?2:1)),
      Math.ceil(costs[2]/(s.upgrades.includes('graphics')?2:1)),costs[3]);
    const late=s.minute+c.wait+minimum>DEADLINES[s.slotIndex];
    return c.wait+' мин · '+(late?'риск опоздать':s.trust<100?'доверие +1':'без затрат');
  }
  function team(s){
    const people={};
    for(const [id,[task,line]] of Object.entries(staff)){
      people[id]={task,where:id,line,actions:[],urgent:false};
    }
    if(ended(s))return {people,objective:{id:'editor',label:'Посмотрите итоги смены'}};
    for(const [where,period,offset,...visits] of errands){
      const [id,task]=visits[Math.floor((s.minute-OPEN+offset)/period)%visits.length];
      if(people[id].where!==id||DEADLINES[s.slotIndex]-s.minute<=20&&['host','makeup','operator','sound'].includes(id))continue;
      Object.assign(people[id],{where,task});
    }
    let objective;
    for(const b of s.bundles){
      if(!waiting(s,b))continue;
      const c=stories[b.question],id=c.person,p=people[id];
      if(p.urgent)continue;
      const actionId=token(s,b.question),alt=substitutes[b.question];
      Object.assign(p,{task:b.title,where:id,line:c.line,urgent:true,actions:[
        {id:actionId+'/check',label:c.manual,hint:decisionHint(s,b,c)},
        alt?{id:actionId+'/swap',label:alt[0],hint:alt[3]}:
          {id:actionId+'/crew',label:c.delegate,hint:'Сразу в работу · бюджет −'+c.price}
      ]});
      if(!objective)objective={id,label:c.goal};
    }
    for(const [id,lane,label,goal] of assists){
      if(people[id].urgent||!canAssist(s,id,lane))continue;
      people[id].actions.push({id:token(s,'help/'+id),label,hint:'Ускорение до 4 мин · раз в выпуск'});
      if(!objective)objective={id,label:goal};
    }
    if(!objective){
      const next=s.bundles.find(b=>b.question);
      objective=next?{id:stories[next.question].person,label:'Следующий вопрос в '+clock(next.at)}:
        {id:'host',label:'Дождитесь эфира в '+slot(s)};
    }
    return {people,objective};
  }

  function status(s,b){
    const n=countReady(b);
    if(n===b.rows.length)return 'Готово';
    if(ended(s))return 'Вне эфира';
    if(b.at>s.minute)return (b.question?'В плане · ':'К работе · ')+clock(b.at);
    if(b.question)return 'Ждёт решения';
    const row=b.rows.find(r=>!done(r));
    const stage=row[0]?'Текст':row[1]&&row[2]?'Монтаж и графика':row[1]?'Монтаж':row[2]?'Графика':'Проверка';
    return stage+(n?' · '+n+'/'+b.rows.length:'');
  }
  function view(s){
    return {day:s.day,time:clock(s.minute),slot:slot(s),slotIndex:s.slotIndex,minutesLeft:DEADLINES[s.slotIndex]-s.minute,
      ...tally(s),budget:s.budget,trust:s.trust,ended:ended(s),results:s.results.map(r=>({...r})),...team(s),
      upgrades:upgrades.map(u=>({...u,bought:s.upgrades.includes(u.id)})),
      items:s.bundles.map(b=>({title:b.title,status:status(s,b),ready:b.rows.every(done),count:b.rows.length}))};
  }

  function act(s,id){
    if(id==='nextDay'&&ended(s)){
      s.day++;s.minute=OPEN;s.results=[];
      openSlot(s,0);
      return 'Смена '+s.day+' · К редактору за первым заданием';
    }
    const upgrade=upgrades.find(u=>u.id===id);
    if(upgrade){
      if(s.upgrades.includes(id))return 'Уже подключено';
      if(s.budget<upgrade.price)return 'Не хватает '+(upgrade.price-s.budget)+' в бюджете';
      s.budget-=upgrade.price;s.upgrades.push(id);
      return upgrade.label+' · Подключено';
    }
    if(ended(s))return 'Смена завершена';
    // Match only the currently visible actions. Old dialogs cannot apply a
    // decision twice or accidentally change the next day's story.
    const entry=Object.entries(team(s).people).find(([,p])=>p.actions.some(a=>a.id===id));
    if(!entry)return 'Задача уже изменилась';
    const [person,p]=entry;
    if(!p.urgent){
      const [,lane]=assists.find(([actor])=>actor===person);
      s.helped.push(person);work(s,lane,4);
      return 'Спасибо! Очередь стала короче';
    }
    const b=s.bundles.find(b=>waiting(s,b)&&stories[b.question].person===person);
    if(id.endsWith('/swap')){
      const [,title,type]=substitutes[b.question];
      b.title=title;b.type=type;b.question='';b.at=s.minute;
      b.rows=b.rows.map(()=>templates[type].slice());
      return 'Замена в вёрстке · '+title;
    }
    const c=stories[b.question],crew=id.endsWith('/crew');
    if(crew&&s.budget<c.price)return 'Не хватает '+(c.price-s.budget)+' в бюджете';
    b.question='';
    if(crew){
      s.budget-=c.price;b.at=s.minute;
      return 'Группа приняла задачу · −'+c.price;
    }
    const before=s.trust;
    b.at=s.minute+c.wait;trust(s,1);
    return 'В работу в '+clock(b.at)+(before<s.trust?' · Доверие +1':'');
  }
  return {create,tick,act,view};
})();
