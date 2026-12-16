// Use the two existing action buttons as lower thirds. No extra canvas overlay,
// no separate clock, and no edits to an actor's route, dialogue or assignment.
window.OfficeCaption=(()=>{
  'use strict';
  const clock=m=>OfficeDemo.clock(Math.floor(m));
  const lower=s=>s[0].toLowerCase()+s.slice(1);
  const lens=['общий план','камера слева','камера справа'];
  const findAngle=['Оператор ищет общий план','Оператор ищет ракурс слева','Оператор ищет ракурс справа'];
  const programme=scene=>'«'+(scene.short||scene.name)+'»';
  const presenterRole=scene=>scene.i===3?'Ведущая':'Ведущий';
  const roles={
    editor:'Редактор',producer:'Продюсер',reporter:'Репортёр',operator:'Оператор',
    artist:'Дизайнер',montage:'Монтажёр',host:'Ведущая',makeup:'Гримёр',sound:'Звукорежиссёр'
  };
  const partyRoles={
    dj:'Диджей',cabaret:'Артист кабаре',board:'За настольной игрой',cards:'За карточным столом',
    play:'У приставки',dance:'На танцполе',drink:'У стойки бара',stroll:'Прогулка по этажу'
  };
  const shortRole=role=>role
    .replace(/ [12] категории$/,'')
    .replace('Выпускающий режиссер новостей','Режиссёр эфира')
    .replace('Специальный корреспондент','Корреспондент')
    .replace('Начальник отдела контроля и организационной работы','Начальник отдела контроля')
    .replace('Специалист по клиентскому партнерству','Менеджер партнёрств')
    .replace('Специалист по кросс-медийным проектам','Кросс-медиа')
    .replace('Ведущий экономист по бюджетному контролю','Экономист')
    .replace('Системный администратор Интернет-решений','Системный администратор')
    .replace('Специалист поддержки внутренних сервисов','Поддержка сервисов')
    .replace(/^(Главный )?[Сс]пециалист по управлению персоналом$/,'Специалист по кадрам')
    .replace('Заместитель главного бухгалтера','Зам. главбуха')
    .replace('Специалист по договорной работе','Специалист по договорам');
  function campaign(v,layout,roleText){
    const {id,label}=v.objective;
    if(v.ended)return ['Три выпуска позади',label,'quiet'];
    const p=v.people[id],role=p.actions.length&&roleText?.includes(' · ')?roleText.split(' · ')[0]:roles[id];
    let topic=role+' '+lower(p.task);
    if(layout?.mode==='news'&&layout.phase==='setup'){
      topic=layout.progress<.45?'На зелёнке выставляют камеры':findAngle[layout.shot];
    }else if(layout?.mode==='news'&&layout.phase==='wrap'){
      topic='Операторы отводят камеры в сторону';
    }else if(p.urgent)topic=role+' · '+p.task.split(' · ').at(-1);
    return [topic,label,v.minutesLeft<=10||p.urgent?'rush':'work'];
  }

  function followed(demo,s,watch){
    // After hours, show only the game scene, never a person's name or job.
    if(s.phase==='party'){
      const activity=watch.team==='artist'?'cabaret':watch.pastime;
      return [partyRoles[activity]||'Вечеринка',watch.moving?'Переходит в другую зону':demo.description(watch),'party'];
    }
    const pod=demo.podcast,scene=pod.scene;
    // One presenter also has a staff job. Only switch their caption on set.
    if(scene&&watch===pod.host){
      const task=scene.i===2?{setup:'Отбирает архивные находки',arrival:'Сверяет даты на карточках',
        recording:'Показывает архивные находки',wrap:'Закрывает картотеку'}:{setup:'Сверяет вопросы с редакцией',arrival:'Встречает гостей',
        recording:watch.activity==='speaking'?'Задаёт вопрос':'Слушает ответ',wrap:'Благодарит гостей'};
      return [presenterRole(scene)+' · '+programme(scene),task[scene.phase],'podcast',scene.presenter||watch.name];
    }
    const job=watch.job?.label;
    const onBreak=watch.activity==='eat'||s.phase==='lunch'||(s.m>=900&&s.m<910&&!watch.onDuty);
    let task=onBreak?'Обедает с коллегами':job||demo.description(watch);
    if(watch.team==='guest'&&watch.moving)task=demo.podcast.scene?.phase==='wrap'?'Возвращается к лифту':'Идёт к месту записи';
    if(watch.post&&watch.activity==='speaking')task='Говорит в микрофон';
    if(s.phase==='morning'&&watch.activity!=='sleep')task='Собирается на планёрку';
    return [shortRole(watch.role),task,watch.post?'podcast':s.phase,watch.name];
  }

  function podcast(demo,s,layout){
    const pod=demo.podcast,scene=pod.scene,shot=layout.shot||0;
    const title=programme(scene);
    if(scene.phase==='setup'){
      if(scene.venue==='studio'){
        const task=layout.progress<.24?'Размечают место для выгородки':
          layout.progress<.46?'Разворачивают секции выгородки':
          layout.progress<.74?(scene.i===2?'Раскладывают документы на архивном столе':
            scene.i===3?'Ставят кресла и стойки микрофонов':'Ставят стол и кресла для интервью'):
          'Выставляют свет и проверяют обе камеры';
        return [title+' · студия',task,'setup']
      }
      const task=layout.progress<.34?'Команда освобождает площадку':
        layout.progress<.67?(scene.i===2?'Готовят картотеку и свет':'Ставят кресла и микрофоны'):findAngle[shot];
      return [title+' · '+clock(scene.start),task,'setup'];
    }
    if(scene.phase==='arrival'){
      if(scene.i===2)return [title+' · '+clock(scene.start),'Проверяют свет на документах','setup'];
      const arrival=scene.count===1?'Встречают гостя у лифта':'Встречают гостей у лифта';
      return [title+' · '+clock(scene.start),pod.guests.some(g=>g.moving)?arrival:'Проверяют звук в наушниках','setup'];
    }
    if(scene.phase==='wrap'){
      if(scene.venue==='studio')return [title+' · студия',layout.progress>.55?
        'Убирают технику и мебель':layout.progress>.25?'Складывают выгородку':'Освобождают зелёную циклораму','wrap'];
      if(scene.i===2)return [title+' · финал','Возвращают находки в архив','wrap'];
      return [title+' · финал',pod.guests.length?'Продюсер провожает гостей':
        scene.minutes<63?'Сохраняют аудиодорожки':'Убирают кресла и камеры','wrap'];
    }
    if(scene.i===2)return [title+' · запись','Ведущий показывает архивные находки','podcast',lens[shot]];
    const guest=pod.guests.find(g=>g.activity==='speaking');
    if(guest)return [title+' · '+guest.dept.split(' · ')[0],guest.name+' · '+guest.role,'podcast','Вымышленный гость'];
    const activity=
      pod.host.activity==='speaking'?presenterRole(scene)+' задаёт вопрос':
      ['Обе камеры пишут разговор','Звукорежиссёр следит за уровнем звука','Продюсер отмечает фразы для анонса'][Math.floor(s.now/8)%3];
    return [title+' · запись',activity,'podcast',lens[shot]];
  }

  function party(demo,s,layout,zone){
    if(layout.phase==='setup')return ['После смены',layout.progress<.5?
      'Освобождают место для танцпола':'Ставят игровые столы и колонки','setup'];
    if(layout.phase==='wrap')return ['Вечеринка затихает',s.m<295?
      'Собирают фишки и убирают игры':'Возвращают столы на места','wrap'];
    switch(zone){
      case 'stage':return demo.acts.length?['Кабаре','Артисты танцуют с веерами','party']:
        ['Сцена кабаре','Следующий номер в '+clock(s.m>=255&&s.m<1320?1320:(Math.floor(s.m/60)+1)*60),'party'];
      case 'dance':return ['На танцполе','Команда танцует под зеркальным шаром','party'];
      case 'bar':return ['Бар у окна','Коллеги поднимают тост за смену','party'];
      case 'table':return ['Игротека','Играют в настолку и покер на фишки','party'];
      case 'dj':return ['За пультом','Диджей играет сет, рядом играют на приставке','party'];
    }
    if(demo.acts.length)return ['Ночное кабаре','На сцене два артиста с веерами','party'];
    const activities=['Диджей собирает всех на танцпол','За столом раздают карты','У приставки играют по очереди','В настолке ходят по броску кубика'];
    return ['Вечеринка в офисе',activities[Math.floor(s.now/8)%activities.length],'party'];
  }

  function newsroom(demo,s,layout){
    const shot=layout.shot||0;
    if(layout.mode==='news'&&layout.phase==='wrap'){
      const task=s.m%60<13?'Операторы отводят камеры':'Проверяют запись выпуска';
      return [s.phase==='lunch'?'После эфира · обед':'Эфир завершён',task,'wrap'];
    }
    if(s.phase==='sleep')return ['Редакция спит','Общий сбор в 10:00','quiet'];
    if(s.phase==='morning'){
      const awake=demo.staff.filter(p=>p.activity!=='sleep').length;
      return ['Планёрка в 10:00',awake?'Команда собирается за кофе':'Офис пока спит','quiet'];
    }
    if(s.phase==='lunch')return ['Обед до 16:00','Коллеги отдыхают перед вечерним выпуском','quiet'];
    if(s.rush&&s.edition.air-s.m<=1)return [s.headline,'Режиссёр даёт отсчёт перед заставкой','rush'];
    if(s.rush&&layout.phase==='setup'){
      return [s.headline,layout.progress<.34?'Проверяют свет на зелёной циклораме':
        layout.progress<.67?'Ведущий встаёт на метку перед камерой':findAngle[shot],'rush'];
    }
    if(s.live&&s.edition.air===s.m)
      return ['В эфире · '+lens[shot],'Ведущий читает новости стоя на зелёнке','live'];
    if(s.live&&s.edition.air===900&&Math.floor(s.now/7)%2===0)
      return ['В эфире · '+lens[shot],'Дежурная группа ведёт выпуск, остальные обедают','live'];

    // Read the same assignment as the selected colleague's card. Exclude staff
    // pulled onto the podcast set and anyone off duty on the 15:00 bulletin.
    const crew=demo.staff.filter(p=>p.job&&!p.post&&(s.live?p.onDuty:p.news));
    const p=crew[Math.floor(s.now/7)%crew.length];
    const title=s.live?'В эфире · '+lens[shot]:s.phase==='work'?
      'К '+clock(s.edition.air)+' · '+s.ready+'/'+s.edition.rows+' строк':s.headline;
    return [title,p?shortRole(p.role)+' '+lower(p.job.label):s.sub,s.phase];
  }

  function story(demo,s,watch,layout,nightZone){
    if(watch)return followed(demo,s,watch);
    if(s.phase==='party')return party(demo,s,layout,nightZone);
    if(demo.podcast.scene)return podcast(demo,s,layout);
    return newsroom(demo,s,layout);
  }

  let update;
  function create(){
    if(update)return update;
    const bar=document.createElement('span');
    bar.id='officeCaption';
    bar.className='office-caption';
    const stamp=document.createElement('time'),headline=document.createElement('span');
    const name=document.createElement('span'),detail=document.createElement('span');
    headline.className='oc-head';name.className='oc-name';detail.className='oc-detail';
    bar.append(stamp,headline,name,detail);
    const mission=document.getElementById('mission'),info=document.getElementById('watchInfo');
    const role=document.getElementById('role');
    let key='',lastView,announced='',briefUntil=0;
    // The shift's button still goes to a colleague. Automatic notices borrow
    // its caption only briefly, regardless of the simulation playback rate.
    function showIncident(incident,focus,demo,s,watch,layout){
      if(!incident){announced='';return false}
      if(watch)return false;
      if(focus)return true;
      if(s?.live||demo?.podcast.scene?.phase==='recording'||
        layout?.mode==='news'&&layout.phase==='ready')return false;
      if(demo)return true;
      const now=performance.now();
      if(announced!==incident.id){
        announced=incident.id;
        briefUntil=now+3500;
      }
      return now<briefUntil;
    }
    function write(node,text){
      if(node.textContent!==text)node.textContent=text;
    }
    update=({demo,v,watch,layout={},paused,nightZone,incident,incidentFocus})=>{
      const button=demo?info:mission;
      if(bar.parentElement!==button){
        bar.parentElement?.classList.remove('has-caption');
        button.classList.add('has-caption');button.append(bar);
      }
      const s=demo?.state(),m=s?.m??layout?.minute;
      const notice=showIncident(incident,incidentFocus,demo,s,watch,layout);
      const scene=demo?.podcast.scene;
      // Use simulation time even at 900×. Do not rebuild captions each frame.
      const next=[m===undefined?'':Math.floor(m),s?.day,s?.speed,s?.headline,Math.floor((s?.now||0)*4),
        watch?.id,watch?.activity,layout?.mode,layout?.phase,layout?.shot,Math.floor((layout?.progress||0)*3),
        scene?.i,scene?.phase,notice,incident?.id,incident?.stage,incident?.title,incident?.detail,
        paused,nightZone].join('/');
      if(next===key&&lastView===v)return;
      key=next;lastView=v;
      const [title,note,phase,aside]=notice?[incident.title,incident.detail,incident.stage]:
        demo?story(demo,s,watch,layout||{},nightZone):campaign(v,layout,role?.textContent);
      const hint=notice&&!demo?v.objective.label:notice?'':
        watch&&aside?aside+' · '+watch.role+' · '+note:
        scene&&!watch?'«'+scene.name+'»'+(scene.presenter?' · '+scene.presenter:''):'';
      if(bar.title!==hint)bar.title=hint;
      write(stamp,demo?clock(s.m):v.time);
      write(headline,title);
      write(name,aside||'');
      write(detail,note);
      const mode=paused?'pause':phase;
      if(bar.dataset.mode!==mode)bar.dataset.mode=mode;
    };
    return update;
  }
  return {create};
})();
