(()=>{
  'use strict';
  const $=id=>document.getElementById(id), modal=$('modal'), canvas=$('world'), ctx=canvas.getContext('2d'),
    {build,project,stations,skyline}=OfficeArt, {floor,props,seats,free,canStep}=build(),walls=OfficeRooms.walls(project), facade=OfficeArt.tower(), shift=OfficeShift;
  const cast={
    editor:['Вера','Редактор','Предложить заголовок «Срочно. Всё по плану»','Это у нас пока в разделе фантастики.'],
    producer:['Борис','Продюсер','Запросить бюджет на второй понедельник','Согласовано. Первый тогда отменяем!'],
    reporter:['Тася','Репортёр','Взять интервью у фикуса','Он просил не называть его источник света.'],
    operator:['Лёша','Оператор','Попросить снять дедлайн','Крупным планом? У него уже дёргается глаз.'],
    artist:['Лика','Дизайнер','Предложить шрифт из пельменей','Ладно. Но только для горячих новостей.'],
    montage:['Миша','Монтажёр','Попросить вырезать утро понедельника','Уже вырезал. Осталось склеить пятницу и субботу.'],
    host:['Даша','Ведущая','Проверить дикцию словом «шнарды»','Шли шнарды по шоссе… Всё, открываем спортивный блок.'],
    makeup:['Ася','Гримёр','Замазать круги на часах','Готово. Теперь у нас квадратный эфир.'],
    sound:['Тим','Звукорежиссёр','Заказать тишину в высоком качестве','Записал три секунды. Четвёртую съел кто-то с сухариками.']
  };
  const primary=Object.keys(cast),crew=OfficeCrew;
  Object.assign(cast,crew.cast);
  const ids=Object.keys(cast),key='soyuz.office.v1', saveOn=new URLSearchParams(location.search).get('save')!=='0';
  let game=shift.create(Math.floor(Math.random()*4294967296)),social=fresh(),start=[8,9],available=saveOn;
  function fresh(){return {laughed:[],gifts:[],coffee:false,cat:false,hat:0,props:[],deliveries:[],parcel:null,sound:true}}
  try{
    const old=saveOn&&JSON.parse(localStorage.getItem(key));
    if(old?.version===1&&old.game&&Array.isArray(old.social?.laughed)){
      const v=shift.view(old.game);
      if(v.people.editor&&Number.isFinite(v.budget)){
        game=old.game;social={...fresh(),...old.social};
        if(Array.isArray(old.pos)&&free(...old.pos))start=old.pos
      }
    }
  }catch{available=false}
  const actors={},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),round=Math.round,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  function actor(id,[x,y]){
    return actors[id]={id,x,y,dx:1,dy:1,route:[],moving:false,working:false,say:'',until:0}
  }
  const me=actor('player',start),cat=actor('cat',[5,10]);
  const offSet={host:'waitHost',operator:'waitOperator',sound:'waitSound'};
  function postFor(id,where,layout){
    if(!offSet[id])return where;
    if(layout.mode==='podcast')return offSet[id];
    return layout.mode==='news'&&layout.phase!=='wrap'?id:where
  }
  const initialLayout=OfficeLayout.plan(game.minute);
  primary.forEach(id=>actor(id,stations[postFor(id,id,initialLayout)]));
  const groups=crew.start(actor,free);
  const person=id=>v.people[id]||crew.describe(groups,id);
  let v=shift.view(game),time=0,last=0,paused=false,speed=1,goal=null,marker=null,timer,focusId='',hovered=null,hoverAt=null,keys=new Set(),
    width,height,dpr,sky,scale,cx,cy,manual=false,follow=true,zoom=1,catAt=4,saveAt=0,chatter=6,soundCtx;
  // A separate cast and clock let the regular campaign resume at its own checkpoint.
  const startsLive=document.documentElement.dataset.start==='demo';
  const modeParams=new URLSearchParams(location.search);
  const demoParam=modeParams.get('game')==='1'?null:modeParams.get('demo')??(startsLive?'1':null);
  const room=OfficeLayout.create(props,project,free,canStep);
  const walkable=demoParam===null?free:room.free;
  const {path,walk}=OfficeRooms.navigation(walkable,free,project,me);
  const demo=demoParam===null?null:OfficeDemo.create(OfficeRoster,{free:walkable,path,walk,project,prepare:room.prepare,seats},demoParam);
  const caption=OfficeCaption.create(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let cameraZone='',cameraZoom=1;
  const crowd=demo?[...demo.staff,cat]:Object.values(actors);
  // Only the podcast cast uses the newly cleared deck in a playable shift.
  // The player and the newsroom can keep following their usual routes.
  const stagePath=demo?path:OfficeRooms.navigation(room.free,free,project,me).path;
  const pod=demo?.podcast??OfficePodcast.create([],{walk,path:stagePath});
  const inRecording=()=>cameraZone==='podcast'&&pod.scene?.phase==='recording';
  let incident=null,incidentFocus=false,roomFocus=null;
  const support=demo?null:OfficeEvents.support({path,walk,project,say:(...args)=>say(...args)});
  function campaignScene(dt,reset=false){
    room.prepare(game.minute);
    pod.update(game.minute,game.day,time,reset);
    pod.tick(dt,time,60*speed,say);
    incident=OfficeEvents.at(game.minute+game.fraction,game.day);
    support.update(incident,dt,speed);
    podcastHud()
  }

  let watch=null,skyMinute=-1,watchKey='',nightZone='';
  function switchMode(){
    const url=new URL(location.href);
    for(const key of ['game','demo','view','show','event','room'])url.searchParams.delete(key);
    if(demo&&startsLive)url.searchParams.set('game','1');
    if(!demo&&!startsLive)url.searchParams.set('demo','1');
    save();location.assign(url.href)
  }
  $('demoSwitch').onclick=switchMode;
  $('podButton').onclick=()=>{
    if(inRecording()&&pod.scene.venue==='studio')focusRoom(OfficeRooms.rooms.find(r=>r.id==='studio'));
    else if(cameraZone==='podcast')recenter();
    else showSet()
  };
  $('incidentButton').onclick=()=>incidentFocus?recenter():focusIncident();
  if(demo){
    document.body.classList.add('observing');
    $('watchBar').hidden=false;
    $('demoSwitch').querySelector('span').textContent='К игре';
    $('demoSwitch').title='Вернуться к своей смене';
    $('world').setAttribute('aria-label','Редакция. Выберите коллегу или двигайте карту. Пробел — пауза. F — полный экран.');
    $('focus').setAttribute('aria-label','Показать весь этаж');
    $('focus').title='Весь этаж';
    $('speed').title='Скорость демонстрации';
    $('watchPlan').onclick=$('watchInfo').onclick=watchSchedule;
    $('watchTeam').onclick=watchRoster;
    $('help').setAttribute('aria-label','О демонстрации');
    for(const a of [...demo.staff,...pod.visitors,...pod.presenters,...demo.performers])cast[a.id]=[a.name,a.role,a.look];
    $('nightButton').onclick=watchNight;
    follow=false
  }
  const zones={
    stage:['Сцена кабаре','Костюмированный номер с веерами',0,21,294,217],
    dance:['Танцпол','Зеркальный шар и дискотека',-22,176,425,285],
    bar:['Бар у окна','Напитки и тосты',-318,192,319,226],
    table:['Игротека','Покер на фишки и настольные игры',-3,350,356,226],
    dj:['Диджейская','Музыка и приставка',306,166,320,228]
  };
  function focusZone(key){
    if(!Object.hasOwn(zones,key)||demo.state().phase!=='party')return recenter();
    const [,,x,y,w,h]=zones[key];
    watch=null;leaveSet();nightZone=key;zoom=1;adjust();
    zoom=Math.min(3.35,width/w,(height-(height<500?108:168))/h)/scale;
    cx=x;cy=y;adjust()
  }
  const signs=[];
  function drawSigns(){
    signs.length=0;
    if(cameraZone||incidentFocus||nightZone||watch||demo?.state().phase==='party'||
       roomFocus&&roomFocus.id===pod.scene?.venue)return;
    if(width<720&&!roomFocus&&zoom<1.38)return;
    for(const wall of walls){
      const room=wall.door;
      if(!room||roomFocus&&room!==roomFocus)continue;
      const [x,y]=screen(wall.u,wall.v-(room.id==='studio'?67:55));
      const size=width<690?10:12;
      ctx.font='900 '+size+'px Nunito, sans-serif';
      const text=roomFocus?room.name:room.short;
      const w=Math.ceil(ctx.measureText(text).width)+19;
      if(x<w/2||x>width-w/2||y<96||y>height-120)continue;
      if(signs.some(s=>Math.abs(s.y-y)<21&&Math.abs(s.x-x)<(s.w+w)/2+4))continue;
      const py=y-8;
      signs.push({x,y:py,room,w,label:room.name});
      r(x-w/2-1,py-10,w+2,21,'#101536');r(x-w/2,py-9,w,18,'#223b72');
      r(x-w/2+1,py-9,w-2,1,'#789bea');r(x-w/2+5,py-4,2,8,'#49efff');r(x+w/2-7,py-4,2,8,'#49efff');
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(text,round(x),round(py)+1);
    }
  }
  function focusRoom(room){
    leaveSet();watch=null;follow=false;
    roomFocus=room;
    const [x0,y0,x1,y1]=room.bounds;
    [cx,cy]=project(room.cx,room.cy);cy-=24;
    zoom=1;adjust();
    const span=(x1-x0+y1-y0+2)*32;
    if(room.id==='studio'){
      cy=31;
      zoom=Math.min(3.35,(width-12)/(width<600?334:400),(height-(height<500?108:168))/279)/scale
    }else zoom=Math.min(3.2,(width-32)/(span+30),(height-155)/(span/2+85))/scale;
    adjust()
  }
  function visit(room){
    if(demo){focusRoom(room);return}
    leaveSet();recenter();
    const [x0,y0,x1,y1]=room.bounds;
    const candidates=[];
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)if(free(x,y)){
      candidates.push({x,y,d:Math.hypot(x-room.cx,y-room.cy)})
    }
    const p=candidates.sort((a,b)=>a.d-b.d)[0];
    go(p.x,p.y);toast(room.name)
  }
  $('map').onclick=()=>{
    show('План этажа',demo?'Выберите комнату для наблюдения':'Выберите, куда пойти');
    const map=element('div','','planGrid');
    for(const [i,room] of OfficeRooms.rooms.entries()){
      const [x0,y0,x1,y1]=room.bounds;
      const select=()=>{close();visit(room)};
      const pin=element('button',String(i+1));
      pin.style.gridArea=(y0+1)+'/'+(x0+1)+'/'+(y1+2)+'/'+(x1+2);
      pin.setAttribute('aria-label',room.name);pin.title=room.name;
      pin.onclick=select;map.append(pin);
      const current=pod.scene?.venue===room.id;
      const button=choice((i+1)+' · '+room.name,current?$('podPhase').textContent+' · '+pod.scene.short:room.note,select,room===roomFocus);
      button.dataset.room=room.id
    }
    $('body').prepend(map);
  };
  function watchNight(){
    show('Ночной этаж','19:30 — 05:00 · Москва');
    note('Это вымышленная вечеринка. Все события и реплики придуманы для игры.');
    for(const [key,[name,label]] of Object.entries(zones)){
      const artists=key==='stage'&&!demo.acts.length;
      choice(name,artists?'Начало в каждый полный час с 22:00 до 04:00':label,()=>{focusZone(key);close()},key===nightZone)
    }
    choice('Весь этаж','Общий план',()=>{recenter();close()})
  }
  function showSet(){
    if(!pod?.scene)return;
    leaveSet();watch=null;follow=false;
    zoom=1;adjust();
    zoom=Math.min(3.35,width/(width<600?334:400),(height-(height<500?108:168))/279)/scale;
    cameraZone='podcast';cameraZoom=zoom;
    cx=0;cy=31;adjust();
    $('podButton').setAttribute('aria-pressed','true');
    updatePodAction()
  }
  function showStudio(){
    leaveSet();watch=null;follow=false;
    zoom=1;adjust();cameraZone='news';
    zoom=cameraZoom=Math.min(3.1,width/355,(height-(height<500?108:168))/310)/scale;
    cx=0;cy=47;adjust();
  }
  function followShot(layout,dt){
    if(!cameraZone||watch)return;
    if(cameraZone!==layout.mode){recenter();return}
    const podView=cameraZone==='podcast',side=[0,-1,1][layout.shot];
    // Wider framing while the crew wheels the set into place.
    const inset=layout.progress*(side ? .09 : 0);
    const alpha=1-Math.exp(-dt*2.7);
    if(reduced.matches)return;
    const x=side*(podView?12:18);
    const y=podView?31:47;
    cx+=(x-cx)*alpha;cy+=(y-cy)*alpha;
    zoom+=(cameraZoom*(1+inset-.16*(1-layout.progress))-zoom)*alpha;
  }
  function leaveSet(){
    cameraZone='';nightZone='';incidentFocus=false;roomFocus=null;
    $('incidentButton').setAttribute('aria-pressed','false');
    $('podButton').setAttribute('aria-pressed','false');
    updatePodAction()
  }
  function focusIncident(){
    if(!incident)return;
    leaveSet();watch=null;follow=false;incidentFocus=true;
    zoom=1;adjust();zoom=Math.min(3.35,width/219,(height-164)/170)/scale;
    [cx,cy]=project(incident.x,incident.y);cy-=24;adjust();
    $('incidentButton').setAttribute('aria-pressed','true')
  }
  let eventKey='',podKey='';
  function incidentHud(){
    if(incidentFocus&&!incident)recenter();
    const button=$('incidentButton'),k=incident?.id+':'+incident?.stage;
    if(k!==eventKey){
      eventKey=k;button.hidden=!incident;
      if(incident){
        button.dataset.stage=incident.stage;
        $('incidentTitle').textContent=incident.title;
        $('incidentDetail').textContent={alarm:'Срочный вызов',action:'Помощь на месте',victory:'Справились!'}[incident.stage];
        button.title=incident.detail;
      }
    }
    if(incident)$('incidentMeter').style.transform='scaleX('+(incident.stage==='victory'?1:incident.progress/.8)+')'
  }
  function updatePodAction(){
    const scene=pod.scene,button=$('podButton');
    if(!scene)return;
    const label=inRecording()&&scene.venue==='studio'?'К площадке':
      cameraZone==='podcast'?'К офису':scene.phase==='recording'?'В камеру':'К площадке';
    button.title=label;
    button.setAttribute('aria-label',label+' · '+scene.name+' · '+scene.presenter);
    $('podAction').textContent=label
  }
  let recording=false;
  function podcastHud(){
    const scene=pod.scene,button=$('podButton');
    const wasRecording=recording;
    recording=scene?.phase==='recording';
    // Enter once from the unattended overview. A deliberate camera choice
    // or a return to the floor takes precedence until the next programme.
    if(recording&&!wasRecording&&demo&&!watch&&!cameraZone&&!nightZone&&
       !roomFocus&&!incidentFocus&&!manual&&zoom===1&&!modal.open)showSet();
    if(!scene&&button.getAttribute('aria-pressed')==='true')recenter();
    const k=scene?.venue+':'+scene?.i+':'+scene?.minutes+':'+scene?.count;
    if(k===podKey)return;
    podKey=k;button.hidden=!scene;
    if(!scene)return;
    button.dataset.phase=scene.phase;
    const status={setup:'Подготовка',arrival:'Встреча гостей',recording:'Запись · '+scene.minutes+'/60 мин',wrap:'Завершение'};
    $('podPhase').textContent=!scene.count&&scene.phase==='arrival'?'Проба света':status[scene.phase];
    $('podName').textContent=scene.short;
    $('podCredit').textContent='Студия · '+scene.presenter;
    button.style.setProperty('--programme',scene.color);
    updatePodAction()
  }
  function updateSky(force=false){
    const minute=demo?.state().m;
    const bin=demo?Math.floor(minute/5):0;
    if(!force&&skyMinute===bin)return;
    skyMinute=bin;
    sky=skyline(Math.max(320,round(width/1.6)),Math.max(240,round(height/1.6)),minute)
  }
  function watchHud(){
    const {day,m,phase,edition,ready,speed:rate,headline,sub,live,rush}=demo.state();
    const tracking=watch?demo.description(watch):'';
    const k=[day,m,rate,headline,paused,modal.open,watch?.id,tracking].join('/');
    if(k===watchKey)return;
    watchKey=k;
    const isNow=rate===1;
    $('time').textContent=OfficeDemo.clock(m);
    $('day').textContent=isNow?'Москва':'Показ';
    $('speed').textContent=rate+'×';
    $('paused').hidden=!paused||modal.open;
    $('pauseBtn').querySelector('use').setAttribute('href',paused?'#play':'#pause');
    $('pauseBtn').setAttribute('aria-label',paused?'Продолжить':'Пауза');
    $('watchBar').dataset.phase=phase;
    $('watchPhase').textContent=(live?'● ЭФИР':rush?'● ПЕРЕД ЭФИРОМ':'● ДЕМО')+' · '+(isNow?'МСК':'ускорено');
    $('watchTitle').textContent=headline;
    $('watchDetail').textContent=edition&&!live?ready+' из '+edition.rows+' строк · '+sub:sub;
    $('nightButton').hidden=phase!=='party';
    $('nightLabel').textContent=demo.acts.length?'Кабаре · на сцене':'Ночной этаж';
    if(nightZone&&phase!=='party')recenter();
    if(watch){
      $('watchTitle').textContent=watch.name;
      $('watchDetail').textContent=tracking;
      $('watchPhase').textContent=phase==='party'?'ИГРОВАЯ СЦЕНА':live?'● ЭФИР':rush?'ПЕРЕД ЭФИРОМ':'НАБЛЮДЕНИЕ'
    }
    podcastHud();
    updateSky()
  }
  function rateUp(){
    const rates=[1,60,300,900],i=rates.indexOf(demo.state().speed);
    const rate=rates[(i+1)%rates.length];
    demo.setRate(rate);paused=false;watchHud();
    toast(rate===1?'Сейчас в Москве':rate===60?'Минута за секунду':rate===300?'Пять минут за секунду':'Сутки за 96 секунд')
  }
  function jumpTo(entry){
    paused=false;demo.seek(entry.start,entry.day);demo.tick(0);
    recenter();incident=demo.state().incident;
    if(entry.id)focusIncident();else showSet();
    close()
  }
  function watchSchedule(){
    show('Расписание','Демонстрация · 24-й этаж');
    const {m,speed:rate}=demo.state();
    choice('Сейчас в Москве · '+OfficeDemo.clock(OfficeDemo.moscow()),'Вернуться к реальному времени',()=>{
      paused=false;demo.setRate(1);recenter();close();
      if(pod.scene?.phase==='recording')showSet()
    },rate===1);
    const day=Math.floor(OfficeDemo.moscow()/1440);
    const group=(title,items,label)=>{
      $('body').append(element('strong',title,'cueTitle'));
      const grid=element('div','','cueGrid');
      for(const entry of items){
        const [text,sub]=label(entry);
        const b=choice(text,sub,()=>jumpTo(entry));
        b.style.setProperty('--cue',entry.color||'#ffc164');
        b.dataset.cue=entry.id||entry.key;
        grid.append(b)
      }
      $('body').append(grid)
    };
    const shows=OfficePodcast.airings(day);
    group('Записи передач',shows,s=>[s.short,s.presenter+' · Студия · '+(s.day===day?'':'завтра ')+OfficeDemo.clock(s.start)]);
    const studio=shows.find(s=>s.venue==='studio'&&s.day===day&&s.start>=m)||shows[0];
    const start=studio.start-15;
    choice('Как готовят студию','С '+OfficeDemo.clock(start)+' · Выгородки, свет и запись «'+studio.short+'»',()=>{
      paused=false;demo.seek(start,studio.day);demo.tick(0);
      close();focusRoom(OfficeRooms.rooms.find(r=>r.id==='studio'))
    }).dataset.cue='cyclorama';
    group('Происшествия',OfficeEvents.schedule(day),s=>[s.title,OfficeDemo.clock(s.start)+' · '+s.duration+' мин']);
    $('body').append(element('strong','Весь день','cueTitle'));
    note('В показе минута проходит за секунду. Гости и происшествия вымышлены.');
    for(const [at,label,hint] of OfficeDemo.schedule){
      const show=OfficePodcast.episodes.some(e=>e.start===at)&&OfficePodcast.at(at,day);
      const b=choice(OfficeDemo.clock(at)+'  ·  '+(show?.short||label),show?.presenter||hint,()=>{
        paused=false;demo.seek(at);watch=null;recenter();
        if(pod.scene)showSet();
        else if(OfficeLayout.plan(at).mode==='news')showStudio();
        close()
      });
      if(rate!==1&&at===m)b.classList.add('main')
    }
  }
  function watchRoster(){
    show('Коллеги','59 героев · 10 подразделений');
    const search=element('input'),empty=element('small','Совпадений нет. Попробуйте другую часть имени или должности.');
    search.type='search';search.id='staffSearch';search.autocomplete='off';search.placeholder='Имя, фамилия, должность или отдел';
    search.setAttribute('aria-label',search.placeholder);
    const sections=[];
    $('body').append(search,element('small','Имена и должности из штатного списка. Портреты условны, все события и реплики вымышлены.'));
    const departments=new Set(demo.staff.map(p=>p.dept));
    for(const dept of departments){
      const group=demo.staff.filter(p=>p.dept===dept);
      const heading=element('h3',dept+' · '+group.length),members=[];
      $('body').append(heading);sections.push({heading,members});
      for(const p of group){
        const b=choice('','',()=>watchPerson(p)),image=element('canvas','','face'),span=element('span');
        b.className='person';image.width=image.height=46;face(p.id,image);
        span.append(element('strong',p.name),element('small',p.role),element('small',demo.description(p),'jobLabel'));b.append(image,span);
        members.push([b,[p.name,p.role,p.dept].join(' ').toLowerCase().replace(/ё/g,'е')])
      }
    }
    $('body').append(empty);empty.hidden=true;
    search.oninput=()=>{
      const terms=search.value.toLowerCase().replace(/ё/g,'е').trim().split(/\s+/);
      let total=0;
      for(const {heading,members} of sections){
        let visible=0;
        for(const [b,index] of members){
          b.hidden=!terms.every(t=>index.includes(t));
          if(!b.hidden)visible++
        }
        heading.hidden=!visible;total+=visible
      }
      empty.hidden=total>0
    }
  }
  function watchPerson(a){
    show(a.name,a.role,a.id);note(a.dept);
    if(a.team!=='guest'&&a.team!=='artist')$('body').append(element('small','Персонаж игры. Действия и реплики вымышлены.'));
    if(a===pod.host)row(pod.scene.name,pod.scene.presenter,true);
    row('На этаже',demo.description(a),true);
    if(a.friend&&a.job?.teamMate===a.friend.team)row('По работе',a.friend.name);
    if(a.activity!=='sleep')note('«'+(a.until>time?a.say:demo.line(a))+'»');
    choice('Следить за героем','Перетащите карту, чтобы снять фокус',()=>{
      if(a.team==='presenter'&&a!==pod.host){close();toast('Запись завершена');return}
      if(a.team==='guest'&&!pod.guests.includes(a)){close();toast('Гость уже покинул этаж');return}
      if(a.team==='artist'&&!demo.acts.includes(a)){close();toast('Выступление закончилось');return}
      leaveSet();watch=a;zoom=Math.max(1.5,zoom);if(a.activity!=='sleep')demo.speak(a);close()
    },true);
    choice('Все коллеги','',watchRoster)
  }
  function watchHelp(){
    show('Офис круглые сутки','Демонстрация · Москва');
    note('59 героев работают с 10:00 до 19:30. Новости выходят в 13:00, 15:00 и 19:00. С 15:00 до 16:00 — обед. Дежурная группа присоединяется после выпуска.');
    note('Все съёмки проходят в студии. Ведущий читает новости стоя на зелёнке. К подкастам в 11:00, 13:30 и 16:30 собирают выгородки. Запись длится час. Пункт «Как готовят студию» показывает перестановку перед записью. В «Истории» ведущий работает с архивом, в остальных передачах участвуют гости. Во время записи микрофон переключает вид между камерой и офисом.');
    note('На происшествия выезжает дежурная пара. Нажмите на уведомление, чтобы посмотреть, как коллеги справятся. Эфиры и записи продолжаются по плану.');
    note('С 19:30 до 05:00 весь этаж на вечеринке. В меню с нотой выбирайте танцпол, сцену, бар или игротеку. Покер идёт на игровые фишки. После пяти все отдыхают. Утром цикл повторяется сам.');
    note('Кнопка у часов меняет скорость. В расписании можно выбрать сцену. Нажмите на коллегу, чтобы увидеть его должность. Пробел — пауза, F — полный экран.');
    choice('Открыть расписание','',watchSchedule,true);
    choice('Вернуться к игре','Продолжить свою смену',switchMode);
    $('body').append(element('small','Имена сотрудников и должности из штатного списка. Их игровые роли, действия и реплики вымышлены. Время записи и длительность эфиров условны. Гости и артисты придуманы для игры.'))
  }
  function watchTick(dt){
    if(!paused){
      demo.tick(dt);
      time=demo.state().now;
      if(time>=catAt){
        catAt=time+9+Math.random()*7;
        const [x,y]=[[3,12],[12,11],[7,9],[6,4],[9,9],[10,5]][Math.floor(Math.random()*6)];
        cat.route=path(cat,{x,y})
      }
      walk(cat,dt,2.4)
    }
    watchHud();
    if(watch?.team==='presenter'&&watch!==pod.host||watch?.team==='guest'&&!pod.guests.includes(watch)||watch?.team==='artist'&&!demo.acts.includes(watch))recenter();
    if(watch){
      const [x,y]=project(watch.x,watch.y);
      cx=x;cy=y-22
    }
  }
  function watchBubbles(){
    const visible=[],pad=14,top=height<500?62:81,bottom=height-(width<=585?106:104);
    const filming=cameraZone==='podcast'||roomFocus&&roomFocus.id===pod.scene?.venue;
    const news=demo.state().live;
    const reader=news&&demo.staff.find(p=>p.onCamera);
    const subject=reader&&screen(reader.u,reader.v-21);
    const priority=p=>p===watch?3:incidentFocus&&p.response?2:filming&&(p===pod.host||p.team==='guest')?1:0;
    const candidates=[...demo.staff,...pod.extras,...demo.acts].filter(p=>p===watch||p.until>time).sort((a,b)=>priority(b)-priority(a)||b.until-a.until);
    for(const p of candidates){
      if(filming&&p!==pod.host&&p.team!=='guest'&&!p.post)continue;
      let [x,y]=screen(p.u,p.v-46);y-=19;
      if(x<0||x>width||y<top||y>bottom)continue;
      const text=p.until>time?p.say:p.name;
      ctx.font='1000 14px Nunito, sans-serif';
      const w=Math.min(width-10,ctx.measureText(text).width+18);
      const clamped=clamp(x,w/2+4,width-w/2-4);
      if(subject&&p!==reader&&p!==watch&&Math.abs(subject[0]-clamped)<w/2+16*scale&&Math.abs(subject[1]-y)<25*scale+16)continue;
      if(visible.some(q=>Math.abs(q.x-clamped)<(w+q.w)/2+4&&Math.abs(q.y-y)<34))continue;
      visible.push({x:clamped,y,w});
      tag(x,y,text,p===watch?'#73f8ff':'#fff6dc','#17244a');
      if(visible.length>=(width<640?2:4))break
    }
  }
  function save(){
    if(demo||!available)return;
    try{localStorage.setItem(key,JSON.stringify({version:1,game,social,pos:[round(me.x),round(me.y)]}))}catch{available=false}
  }
  function beep(freq=520){
    if(!social.sound||!window.AudioContext)return;
    try{
      soundCtx??=new AudioContext();if(soundCtx.state==='suspended')soundCtx.resume();
      const t=soundCtx.currentTime,g=soundCtx.createGain(),o=soundCtx.createOscillator();
      o.type='triangle';o.frequency.value=freq;o.frequency.setValueAtTime(freq*1.5,t+.065);
      g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
      o.connect(g);g.connect(soundCtx.destination);o.start();o.stop(t+.16)
    }catch{}
  }
  function toast(msg){
    if(!msg)return;
    $('toast').hidden=false;$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400)
  }
  const say=(a,text,duration=2.7)=>{a.say=text;a.until=time+duration};
  function face(id,el){
    if(!cast[id]&&id!=='player'){el.hidden=true;return}
    el.hidden=false;
    const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);OfficeCast.portrait(c,demo&&cast[id]?.[2]||id,0,0,el.width)
  }
  function hud(){
    if(demo)return watchHud();
    v=shift.view(game);
    for(const k of ['time','slot','budget','trust'])$(k).textContent=v[k];
    $('day').textContent='День '+v.day;
    $('count').textContent=v.ready+' из '+v.total+' строк';
    $('bar').style.width=(v.ready/v.total*100)+'%';
    $('bar').style.backgroundColor=v.minutesLeft<15&&v.ready<v.total?'#fc8561':'';
    const {id,label}=v.objective;
    if(id!==focusId){focusId=id;face(id,$('face'))}
    $('role').textContent=v.ended?'Смена завершена':v.people[id].actions.length?cast[id][0]+' · '+cast[id][1]:'До эфира '+v.minutesLeft+' мин';
    $('task').textContent=label;
    $('paused').hidden=!paused||modal.open||v.ended;
    $('pauseBtn').querySelector('use').setAttribute('href',paused?'#play':'#pause');
    $('pauseBtn').setAttribute('aria-label',paused?'Продолжить':'Пауза');
    $('speed').textContent=speed+'×'
  }
  const seatedAt=seat=>crowd.find(p=>p!==cat&&Math.abs(p.x-seat.x)<.45&&Math.abs(p.y-seat.y)<.45&&!p.moving);
  function workAt(seat){
    if(me.seat===seat){cancel();toast('Вы встали из-за компьютера');return}
    const other=seatedAt(seat);
    if(other&&other!==me){toast('Место занято. Выберите свободное кресло.');return}
    go(seat.x,seat.y);
    goal={workplace:seat,x:seat.x,y:seat.y};
  }
  function sitDown(seat){
    const other=seatedAt(seat);
    if((other&&other!==me)||dist(me,seat)>.1){toast('Место занято');return}
    Object.assign(me,{activity:'typing',seat,dx:seat.dx,dy:-1,moving:false});
    say(me,'Проверяю текст выпуска.',2.4);
    toast('За компьютером · Встать — E или движение')
  }
  function cancel(){
    if(me.seat){me.activity='';me.seat=null;me.until=0}
    goal=null;marker=null;me.route=[]
  }
  function approach(target){
    if(!target)return;
    if(target.seat&&target.key)return workAt(target.seat);
    if(cameraZone||roomFocus||incidentFocus)recenter();
    if(paused){paused=false;hud()}
    keys.clear();cancel();follow=true;goal=target;manual=false;
    me.route=path(me,target,1.15);beep(350)
  }
  function near(){
    if(me.seat)return workAt(me.seat);
    const a=Object.values(actors).filter(a=>a!==me).concat(props.filter(p=>p.key)).sort((a,b)=>dist(me,a)-dist(me,b))[0];approach(a)
  }
  function go(x,y){
    keys.clear();cancel();if(paused){paused=false;hud()}
    follow=true;manual=false;
    me.route=path(me,{x,y});marker=me.route.at(-1)
  }
  function keyboard(dt){
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    let h=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),j=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    if(!h&&!j)return false;
    const rate=4.3*dt/Math.hypot(h+j,j-h),x=me.x+(h+j)*rate,y=me.y+(j-h)*rate;
    const ok=(x,y)=>free(round(x),round(y))&&canStep(round(me.x),round(me.y),round(x),round(y));
    if(ok(x,me.y))me.x=x;if(ok(me.x,y))me.y=y;
    me.dx=h||me.dx;me.dy=j;me.moving=true;follow=true;manual=false;return true
  }
  function simulate(dt){
    time+=dt;
    const elapsed=dt*speed,msg=shift.tick(game,elapsed);
    campaignScene(dt);
    if(msg){toast(msg);beep(700)}
    if(v.time!==clockNow()||msg){hud();save();if(v.ended){summary();return}}
    if(time>=saveAt){saveAt=time+2;save()}
    crew.tick(groups,dt,goal,walk,path,say);
    const setup=OfficeLayout.plan(game.minute);
    for(const id of primary){
      const a=actors[id],where=postFor(id,v.people[id].where,setup);
      if(a===goal){a.moving=false;a.working=false;continue}
      if(a.destination!==where){
        a.destination=where;const [x,y]=stations[where];
        a.route=path(a,{x,y})
      }
      walk(a,dt,(2.25+ids.indexOf(id)%4*.17)*Math.min(2,speed));
      if(id==='host'){
        const reading=!a.moving&&where==='host'&&setup.mode==='news'&&setup.phase==='ready';
        a.onCamera=reading;a.activity=reading?'live':'';
        if(reading){a.dy=1;a.dx=1}
      }
    }
    if(cat!==goal){
      if(time>catAt){
        catAt=time+7+Math.random()*6;
        const [x,y]=[[3,12],[12,11],[7,9],[6,4],[9,9],[10,5]][Math.floor(Math.random()*6)];
        cat.route=path(cat,{x,y})
      }
      walk(cat,dt,3)
    }
    for(const id of ids){
      const a=actors[id],seat=!a.moving&&!a.route.length&&seats.find(s=>s.x===a.x&&s.y===a.y);
      if(seat&&a!==goal&&seat!==me.seat)Object.assign(a,{activity:'typing',seat,dx:seat.dx,dy:-1});
      else if(a.seat){a.seat=null;a.activity=''}
    }
    if(!keyboard(dt))walk(me,dt,4.6*Math.min(2,Math.sqrt(speed)));
    if(!me.route.length){
      marker=null;
      if(goal){
        const a=goal;goal=null;
        if(a.workplace)return sitDown(a.workplace);
        if(dist(a,me)>2.2){toast('Подойдите с другой стороны');return}
        [me.dx,me.dy]=project(a.x-me.x,a.y-me.y);
        if(a.id){a.dx=-me.dx;a.dy=-me.dy}
        if(cast[a.id])talk(a.id);else interact(a)
      }
    }
    if(time>chatter){
      chatter=time+6+Math.random()*5;
      const i=Math.floor(Math.random()*primary.length),a=actors[primary[i]];
      if(a.id!==focusId)say(a,['Факты на месте!','Кто видел план?','Пишу с места!','Снимаю!','Ещё один титр…','Почти склеил','Скоро эфир!','Пудру сюда!','Раз, два…'][i])
    }
  }
  function clockNow(){return String(Math.floor(game.minute/60)).padStart(2,'0')+':'+String(game.minute%60).padStart(2,'0')}
  // Pixel art stays in logical coordinates, labels stay legible in screen pixels.
  const screen=(x,y)=>[width/2+(x-cx)*scale,height/2+(y-cy)*scale];
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=round(width*dpr);canvas.height=round(height*dpr);
    ctx.imageSmoothingEnabled=false;
    updateSky(true);
    // Fullscreen and orientation changes keep the current map position.
    adjust(cx===undefined);
    if(pod?.scene&&$('podButton').getAttribute('aria-pressed')==='true')showSet();
    if(cameraZone==='news')showStudio();
    if(incidentFocus)focusIncident();
    if(roomFocus)focusRoom(roomFocus);
    if(nightZone)focusZone(nightZone);
    if(modal.open)draw()
  }
  function fit(){return Math.min(width/1060,(height-64)/610)}
  function adjust(center=false){
    const base=width<660?Math.max(.92,Math.min(1.43,height/570)):Math.max(.85,Math.min(1.9,fit()*.96));
    scale=clamp(base*zoom,Math.min(fit(),.8),3.7);
    if(center){cx=0;cy=213+(width<586?40/scale:0)}
    if(follow&&!manual){
      const [x,y]=project(me.x,me.y);
      cx=clamp(cx,x-width*.28/scale,x+width*.28/scale);
      cy=clamp(cy,y-(height*.5-(width<586?175:110))/scale,y+(height*.5-92)/scale-48)
    }
    cx=clamp(cx,-464,464);cy=clamp(cy,-17,475)
  }
  function changeZoom(n,x=width/2,y=height/2){
    leaveSet();
    const old=scale;zoom=clamp(zoom*n,.15,4);adjust();
    cx+=(x-width/2)*(1/old-1/scale);cy+=(y-height/2)*(1/old-1/scale);
    zoom*=scale/clamp(old*n,.001,100);adjust()
  }
  function recenter(){
    leaveSet();
    if(demo){watch=null;zoom=1;manual=false;follow=false;adjust(true);return}
    manual=false;follow=true;zoom=1;adjust(true);
    if(width/scale<850)[cx,cy]=project(me.x,me.y)
  }
  const r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(round(x),round(y),w,h)};
  function catSprite(x,y){
    ctx.save();ctx.translate(x,y);if(cat.dx<0)ctx.scale(-1,1);
    const brown='#682e29',orange='#f79439',j=cat.moving?round(Math.sin(time*20)):0;
    ctx.fillStyle='#24203c44';ctx.beginPath();ctx.ellipse(0,0,12,4,0,0,6.29);ctx.fill();
    r(-11,-9,16,8,brown);r(-10,-8,14,6,orange);
    r(-13,-12,4,8,brown);r(-12,-12,2,7,orange);r(-15,-14+j,4,4,'#fff6dd');
    for(let i=0;i<3;i++){r(-8+i*4,-8,2,3,'#c45b29');r(-7+i*5,-3+j*(i===0?1:-1),3,3,'#fff3d4')}
    r(0,-14,12,11,brown);r(1,-13,10,9,orange);
    for(let i of [0,8]){r(i,-17,4,4,brown);r(i+1,-16,2,3,'#ffb778');r(i+2,-10,1,3,'#311832')}
    r(4,-7,5,3,'#ffeacd');r(6,-7,1,1,brown);r(1,-4,9,1,'#0077ff');ctx.restore()
  }
  function diamond(x,y,col){
    ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();
    for(const [a,b] of [[0,-14],[29,0],[0,14],[-29,0],[0,-14]])ctx.lineTo(x+a,y+b);
    ctx.stroke()
  }
  function tag(x,y,text,bg,fg){
    ctx.font='1000 14px Nunito, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    let w=Math.min(width-8,Math.max(24,Math.ceil(ctx.measureText(text).width+14)));
    x=round(clamp(x,w/2+3,width-w/2-3));y=round(y);
    r(x-w/2-2,y-14,w+4,27,'#151e40');r(x-w/2,y-12,w,23,bg);r(x-4,y+11,8,4,'#151e40');r(x-2,y+11,4,2,bg);
    ctx.fillStyle=fg;ctx.fillText(text,x,y,width-24)
  }
  function demoEffects(){
    const {phase,live,rush}=demo.state();
    if(phase==='party'||pod.scene?.venue==='studio')return;
    if(!live)r(-19,-96,38,14,'#121a48a6');
    if(live||rush){
      const led=live?'#ff3656':'#ffb840';
      for(const side of [-1,1]){
        r(side*48-3,-90,7,8,'#1b2646');
        r(side*48-2,-89,5,5,live||Math.sin(time*5)>0?led:'#783643')
      }
      if(live){
        ctx.save();
        ctx.fillStyle='#fffdbe20';
        for(const k of [-1,1]){
          ctx.beginPath();ctx.moveTo(k*125,6);ctx.lineTo(k*37,72);ctx.lineTo(-k*28,59);ctx.closePath();ctx.fill()
        }
        ctx.restore()
      }
    }
  }
  let order=[];
  function draw(dt=0){
    const layout=OfficeLayout.plan(demo?demo.state().minute:game.minute+game.fraction,time);
    if(demo)incident=demo.state().incident;
    incidentHud();
    if(!paused)followShot(layout,dt);
    caption({demo,game,v,watch,layout,paused,nightZone,incident,incidentFocus});
    adjust();ctx.setTransform(dpr,0,0,dpr,0,0);
    if(inRecording()){
      OfficeMonitor.draw(ctx,pod,time,width,height,layout.shot,reduced.matches);
      if(hoverAt&&!modal.open)showHover(...hoverAt);
      return
    }
    ctx.drawImage(sky,0,0,width,height);
    const [ox,oy]=screen(0,0);ctx.translate(round(ox),round(oy));ctx.scale(scale,scale);
    ctx.drawImage(facade,-560,-128);ctx.drawImage(floor,-560,-128);
    // Warm sky around the third bulletin. The control-room meters follow the clock.
    if(demo)OfficeArt.windows(ctx,demo.state().m);
    else if(game.minute>990){
      ctx.fillStyle='rgba(245,105,72,'+Math.min(.18,(game.minute-990)/850)+')';
      ctx.fillRect(-1200,-1000,2400,2000)
    }
    for(let i=0;i<23;i++){
      const n=1+Math.round(4*(1+Math.sin(i*3.1+time*5)+.4*Math.cos(i+time)));
      r(370+i*5,Math.round((370+i*5)/2-26)-n,3,n,i%5?'#5edbb6':'#ffb53c')
    }
    if(!pod.scene)OfficeArt.tally(ctx);
    if(demo)demoEffects();
    else if(v.minutesLeft<10&&!v.ended&&Math.cos(time*7)>0)r(-20,-97,40,16,'#fffaae44');
    if(pod?.scene)OfficeArt.podcast(ctx,pod.scene,time,'back',layout);
    const party=demo?.state().phase==='party';
    if(party)OfficeArt.nightlife(ctx,demo.state().m,time,'back',layout);
    const incidentAt=incident&&project(incident.x,incident.y);
    const onFloor=crowd.concat(pod.extras,demo?.acts||support.team);
    order=room.place(layout,time).concat(walls,onFloor);
    if(incident)order.push({effect:true,depth:incident.x+incident.y+.3});
    for(const a of onFloor){
      [a.u,a.v]=project(a.x,a.y).map(round);a.depth=a.x+a.y+.27
    }
    order.sort((a,b)=>a.depth-b.depth);
    if(marker)diamond(...project(marker.x,marker.y),'#faffff');
    if(watch)diamond(watch.u,watch.v,'#4deffc');
    if(hovered&&hovered!==me)diamond(hovered.u,hovered.v,'#fff99a');
    for(const a of order){
      if(a.effect){OfficeEventArt.draw(ctx,incident,time,'back');continue}
      const x=a.u,y=a.v;
      if(a.wall){
        const open=a.door&&onFloor.some(p=>dist(p,a)<.94);
        const behind=onFloor.some(p=>p.v<y&&p.v>=y-26&&Math.abs(p.u-x)<24);
        if(behind)ctx.globalAlpha=a.door ? .55 : .47;
        ctx.drawImage(open?a.open:a.el,x-72,y-85);ctx.globalAlpha=1;
        continue
      }
      if(a.key==='chair'){
        if(!onFloor.some(p=>Math.abs(p.x-a.x)<.42&&Math.abs(p.y-a.y)<.42)){
          ctx.globalAlpha=a.fade??1;
          OfficeCast.chair(ctx,x,y,a.seat.dx);
          ctx.globalAlpha=1
        }
        continue
      }
      if(a.el){
        if(y>me.v&&y-me.v<45&&Math.abs(x-me.u)<29)ctx.globalAlpha=.52;
        ctx.globalAlpha*=a.fade??1;
        if(a.rolling){
          // Small castors pick out the pieces that the crew is moving.
          for(const d of [-11,11]){r(x+d-2,y-1,5,4,'#172a4a');r(x+d,y,2,2,'#b1e6ff')}
        }
        ctx.drawImage(a.el,x-72,y-85);ctx.globalAlpha=1;
        if(a.key==='computer'&&onFloor.some(p=>p.seat===a.seat&&p.activity==='typing')){
          const d=-a.seat.dx;
          r(x+5*a.seat.dx-9,y-45,17,2,'#24f1ff');
          r(x+5*a.seat.dx-8,y-42,round(4+time*9%12),1,'#2eaaff');
          if(Math.floor(time*3)%2)r(x-7*d,y-39,2,4,'#ffe464')
        }
        if(a.key==='coffee'){
          for(let k=0;k<4;k++)r(x-4+Math.sin(k+time*3)*2,y-45-(k*5+time*6)%20,2,3,'#fffaffb0')
        }
        if(a.key==='camera')r(x-1,y-51,3,2,Math.sin(time*4)>0?'#fff5b0':'#ff5166');
        continue
      }
      if(a===cat){catSprite(x,y);continue}
      if(a===me){
        ctx.beginPath();ctx.ellipse(x,y,15,7,0,0,2*Math.PI);ctx.lineWidth=2;ctx.strokeStyle='#20f5ff';ctx.stroke()
      }
      const passing=incidentAt&&Math.abs(x-incidentAt[0])<15&&y>incidentAt[1]&&y-incidentAt[1]<40;
      if(passing)ctx.globalAlpha=.42;
      OfficeCast.draw(ctx,a,x,y,time);
      if(passing)ctx.globalAlpha=1;
      if(a===me&&social.coffee){r(x+8,y-17,7,7,'#fff4d9');r(x+9,y-17,5,2,'#95462d');r(x+9,y-14,5,2,'#0077ff')}
      if(a===me&&social.hat){r(x-10,y-44,20,4,'#122653');r(x-7,y-50,14,7,social.hat===1?'#ff477a':'#ffcc39');r(x-2,y-53,4,3,'#fff8df')}
    }
    if(pod?.scene)OfficeArt.podcast(ctx,pod.scene,time,'front',layout);
    if(incident)OfficeEventArt.draw(ctx,incident,time,'front');
    if(demo)OfficeArt.lighting(ctx,demo.state().m,time);
    else crew.draw(groups,ctx);
    if(party)OfficeArt.nightlife(ctx,demo.state().m,time,'front',layout);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(demo)watchBubbles();
    else for(const a of onFloor){
      let [x,y]=screen(a.u,a.v-(a===cat?20:45));y-=18;
      if(x<-15||x>width+15||y<0||y>height)continue;
      if(a.until>time)tag(x,y-6,a.say,'#fff6dc','#272046');
      else if(a===me)tag(x,y,'Вы','#24f1ff','#0d2047');
      else if(v.people[a.id]?.urgent)tag(x,y+3*Math.sin(time*4),'!','#ffcf4d','#342136');
      else if(a.id===social.parcel?.to)tag(x,y,'+','#9aff94','#103947');
      else if(a===goal||a.id===focusId&&v.people[a.id]?.actions.length)tag(x,y,'…','#fffad5','#152148')
    }
    drawSigns();
    if(hoverAt&&!modal.open)showHover(...hoverAt)
  }
  function pick(px,py){
    if(inRecording())return OfficeMonitor.pick(px,py)||{};
    const sign=signs.find(s=>Math.abs(s.x-px)<s.w/2&&Math.abs(s.y-py)<13);
    if(sign)return sign;
    const x=(px-width/2)/scale+cx,y=(py-height/2)/scale+cy;
    if(!demo)for(const a of crowd){
      if(v.people[a.id]?.urgent&&Math.abs(x-a.u)<Math.max(14,14/scale)&&y-a.v<=1&&y-a.v>=-45-32/scale)return a
    }
    for(let i=order.length-1;i>=0;i--){
      const a=order[i],u=x-a.u,w=y-a.v;
      if(a.id&&a!==me&&Math.abs(u)<Math.max(15,15/scale)&&w<=6&&w>-(a===cat?24:45+(a.id===focusId||v.people[a.id]?.urgent?32/scale:0)))return a;
    }
    for(let i=order.length-1;i>=0;i--){
      const a=order[i];
      if(a.door&&Math.abs(a.u-x)<16&&y<a.v-5&&y>a.v-55)return {room:a.door,label:a.door.name};
      if(a.key==='chair'){
        if(Math.abs(a.u-x)<15&&y<a.v+5&&y>a.v-33)return a;
        continue
      }
      if(a.key&&Math.abs(a.u-x)<(a.key==='computer'?21:32)&&y<a.v+10&&y>a.v-50)return a
    }
    return {x:round(y/32+x/64),y:round(y/32-x/64)}
  }
  function showHover(x,y){
    const a=pick(x,y),el=$('hover'),staff=cast[a.id];hovered=a.id||a.key?a:null;
    canvas.style.cursor=hovered||a.room?'pointer':inRecording()?'default':free(a.x,a.y)?'crosshair':'grab';
    if(!hovered&&!a.room){el.hidden=true;return}
    const label=a===pod.host?pod.scene.short+' · '+pod.scene.presenter:staff?staff[0]+' · '+staff[1]:a.name?a.name+' · '+a.role:a.label||'Титр · Редакционный кот';
    if(el.textContent!==label)el.textContent=label;
    el.hidden=false;el.style.left=clamp(x,el.offsetWidth/2+8,width-el.offsetWidth/2-8)+'px';el.style.top=(y<110?y+24:y-56)+'px'
  }
  function unhover(){hoverAt=hovered=null;$('hover').hidden=true}
  function loop(now){
    const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;
    if(demo){if(!document.hidden)watchTick(dt)}
    else if(!modal.open&&!paused&&!document.hidden&&!v.ended)simulate(dt);
    if(!document.hidden&&!modal.open)draw(dt);
    requestAnimationFrame(loop)
  }
  function element(tag,text='',className=''){
    const el=document.createElement(tag);el.className=className;el.textContent=text;return el
  }
  function show(title,sub='',who=''){
    keys.clear();unhover();cancel();
    $('body').replaceChildren();face(who,$('avatar'));$('heading').textContent=title;$('overline').textContent=sub;
    if(!modal.open)modal.showModal();modal.scrollTop=0; $('close').focus({preventScroll:true})
  }
  function close(){
    if(modal.open)modal.close();save();hud();canvas.focus({preventScroll:true})
  }
  function note(text){$('body').append(element('p',text))}
  function row(title,info,good){
    const el=element('div','','row');el.append(element('b',title),element('small',info,good?'good':''));$('body').append(el)
  }
  function choice(label,hint,fn,main=false){
    const btn=element('button',label,main?'main':'');if(hint)btn.append(element('small',hint));
    btn.onclick=()=>{beep();fn()};$('body').append(btn);return btn
  }
  function perform(id){
    const msg=shift.act(game,id);close();toast(msg);save()
  }
  function talk(id,reply=''){
    const [name,role,joke,answer]=cast[id],p=person(id);
    show(name,role+' · '+p.task,id);note(reply||p.line);
    for(const action of p.actions)choice(action.label,action.hint,()=>perform(action.id),true);
    if(social.parcel?.to===id){
      const {from,detail}=social.parcel;
      choice('Передать материалы','«'+detail+'» · в бюджет +5',()=>{
        social.deliveries.push(from,id);social.parcel=null;game.budget+=5;hud();save();
        talk(id,'Папка на месте! Теперь можно работать. Пять монет в бюджет канала.');say(actors[id],'Получено!')
      },true)
    }else if(p.partner&&!social.parcel&&!social.deliveries.includes(id)){
      choice('Забрать папку «'+p.detail+'»','Получатель — '+cast[p.partner][0]+' · +5 монет за доставку',()=>{
        social.parcel={from:id,to:p.partner,detail:p.detail};close();toast('Папка у вас. Получатель — '+cast[p.partner][0]+'. Ищите зелёный плюс или откройте «Коллеги».')
      })
    }else if(social.parcel){
      const receiver=actors[social.parcel.to];
      choice('Идти с папкой · '+cast[receiver.id][0],social.parcel.detail,()=>{close();approach(receiver)})
    }
    if(!reply)choice(joke,social.laughed.includes(id)?'Пошутить ещё раз':'Рассмешить коллегу',()=>{
      if(!social.laughed.includes(id)){
        social.laughed.push(id);
        if(social.laughed.length%9===0){game.budget+=20;reply=' Ещё девять улыбок! Премия за настроение +20 монет.'}
      }
      talk(id,answer+reply);save();say(actors[id],'Ха-ха!')
    });
    if(social.coffee&&!social.gifts.includes(id))choice('Угостить кофе','Коллега вернёт 3 монеты за стаканчик',()=>{
      social.coffee=false;social.gifts.push(id);game.budget+=3;save();hud();talk(id,'Наконец-то! Ещё немного, и пришлось бы брать интервью у кофемашины. Лови три монеты.');say(actors[id],'Спасибо!')
    });
    choice('До встречи','',close)
  }
  function interact(a){
    const type=a.key||'cat';
    function finish(msg,speech){
      if(!social.props.includes(type))social.props.push(type);
      close();toast(msg);if(speech)say(me,speech)
    }
    const actions={
      cat:['Титр','Главный по мышкам','Титр лёг на клавиатуру. Теперь в титрах восемь букв «р» подряд.','Почесать за ухом',()=>{
        if(!social.cat){game.budget+=5;toast('Титр нашёл под столом 5 монет!')}else toast('Титр одобрил вашу работу.');
        social.cat=true;catAt=time+2;cat.route=[];say(cat,'Мур-р-р!');close()
      }],
      coffee:['Кофемашина','Бар редакции',social.coffee?'Стаканчик уже в руке. Отнесите его любому коллеге, который сегодня ещё не пил кофе.':'Из меню исчез капучино. Остались «Дедлайно» и двойной «Срочно».',social.coffee?'Выпить самому':'Сварить двойной «Срочно»',()=>{
        social.coffee=!social.coffee;
        finish(social.coffee?'Кофе с собой. Угостите коллегу!':'Сердце бьётся в ритме заставки.',social.coffee?'Кому кофе?':'Бодро!')
      }],
      printer:['Принтер','Лоток № 1','На экране написано «Нет бумаги». В лотке бумаги на три сезона.','Распечатать диплом принтеру',()=>finish('Принтер получил диплом за лучшую драматическую паузу.','Вж-ж-ж!')],
      mirror:['Гримёрка','Примерочная','Ведущей досталась пудра. У нас остался только гардероб отдела погоды.',social.hat===2?'Снять шапку':'Примерить шапку',()=>{
        social.hat=(social.hat+1)%3;finish(['Укладка почти уцелела.','Малиновая шапка. В эфире снег!','Жёлтая шапка. Обещают солнце!'][social.hat])
      }],
      archive:['Видеотека','Полка с кассетами','За старым прогнозом погоды лежит запись с пометкой «Не включать до пятницы».','Посмотреть запись',()=>finish('Семь минут фикус медленно поворачивается к солнцу. Какой финал!','Браво!')],
      sofa:['Диван','Пять минут тишины','Можно перевести дух. Редакция продолжит собирать выпуск.','Отдохнуть 10 игровых минут',()=>{
        const msg=shift.tick(game,10);campaignScene(0,true);finish(msg||'Вы проснулись. Новостей стало больше.','Хр-р…');if(v.ended)summary()
      }],
      camera:['Камера','Пробная запись','В кадре идеально видны студия и чья-то кружка.','Записать пробу',()=>finish('Видеопроба прошла успешно. Кружка получила главную роль.','Мотор!')],
      plant:['Фикус','Стажёр месяца','Не срывает сроки и прекрасно работает на свету.','Полить фикус',()=>finish('Фикус повысили до старшего по озеленению.','Расти большой!')]
    };
    if(type==='plan')return report();
    const [title,sub,text,label,fn]=actions[type];show(title,sub);note(text);choice(label,'',fn,true);
    if(type==='camera')choice('Прочитать текст с суфлёра','Телесуфлёр предлагает начать выпуск фразой «Доброе вчера».',
      ()=>finish('Вы только что изобрели новости задним числом.','Доброе вчера!'));
    choice('Вернуться','',close)
  }
  function team(tab='all'){
    show('Коллеги','Рассмешили '+social.laughed.length+' из 27 · Кофе '+social.gifts.length+' из 27');
    const tabs=element('div','','tabs');
    for(const [id,title] of [['all','Все 27'],['shift','Эфир'],['pair','Отделы'],['new','Без улыбки']]){
      const filter=element('button',title,id===tab?'main':'');filter.onclick=()=>team(id);tabs.append(filter)
    }
    $('body').append(tabs);
    if(social.parcel){
      const a=actors[social.parcel.to];choice('Отнести папку · '+cast[a.id][0],social.parcel.detail,()=>{close();approach(a)},true)
    }
    choice('К кофемашине','Взять кофе для коллеги',()=>{close();approach(props.find(o=>o.key==='coffee'))})
    choice('Найти кота Титра',social.cat?'Уже мурчит':'Погладить',()=>{close();approach(cat)});
    const list=tab==='shift'?primary:tab==='pair'?Object.keys(crew.cast):tab==='new'?ids.filter(id=>!social.laughed.includes(id)):ids;
    if(!list.length)note('Все 27 коллег улыбаются!');
    for(const id of list){
      const p=person(id),btn=choice('','',()=>{close();approach(actors[id])});
      btn.className='person';const el=element('canvas','','face');el.width=el.height=40;face(id,el);
      const info=element('div');info.append(element('strong',cast[id].slice(0,2).join(' · ')),element('small',p.task));
      btn.append(el,info);if(p.actions.length)btn.append(element('span',p.urgent?'!':'…','flag'))
    }

  }
  function report(){
    show('Вёрстка на '+v.slot,'Готово '+v.ready+' из '+v.total+' строк');
    for(const item of v.items)row(item.title+' × '+item.count,item.status,item.ready);
    choice(v.objective.label,((v.people[focusId].actions.length)?'Идти к коллеге':'Заглянуть к коллеге')+' · '+cast[focusId][0],mission,true);
    if(v.results.length)results();
    note('БЗ — видео с закадровым текстом. СНХ — реплика героя в кадре. ГЕО — подпись места съёмки.')
  }
  function results(){
    for(const r of v.results)row('Эфир '+r.slot,r.ready+' из '+r.total+' · +'+r.earned+' монет',r.ready===r.total)
  }
  function growth(){
    show('Развитие канала',v.budget+' монет · Доверие '+v.trust+' из 100');
    note('Каждая готовая строка приносит 2 монеты. За полный выпуск вы получаете ещё 15. Чем выше доверие зрителей, тем больше премия.');
    for(const u of v.upgrades)choice(u.label+' · '+(u.bought?'Куплено':u.price+' монет'),u.hint,()=>{
      const msg=shift.act(game,u.id);save();hud();growth();$('overline').textContent=msg
    },!u.bought&&v.budget>=u.price).disabled=u.bought||v.budget<u.price;
    choice('К работе','',close)
  }
  function summary(){
    const total=v.results.reduce((n,r)=>n+r.ready,0);
    show('Итоги смены','День '+v.day+' · Доверие '+v.trust);
    note(total===68?'Все 68 строк в эфире! Титр торжественно встал с клавиатуры.':'Удалось выпустить '+total+' из 68 строк. Завтра можно улучшить результат.');
    results();row('Улыбки коллег',social.laughed.length+' из 27');row('Раздали кофе',social.gifts.length+' из 27');
    choice('Начать следующий день','Бюджет, доверие и улучшения сохранятся',()=>{
      const {sound,hat}=social;social={...fresh(),sound,hat};paused=false;speed=1;perform('nextDay');recenter()
    },true);
    choice('Развитие канала',v.budget+' монет',growth)
    choice('Демонстрация','Посмотреть жизнь редакции в реальном времени',switchMode);
  }
  function help(){
    if(demo)return watchHelp();
    show('Как играть','СОЮЗНЫЙ ОФИС · 24-й этаж','player');
    note('Нажмите на пол, чтобы идти, или на коллегу, чтобы подойти и поговорить. Кнопка с портретом сразу ведёт к текущей задаче.');
    note('Успейте собрать выпуски к 13:00, 15:00 и 19:00. Сначала решайте вопросы с жёлтым «!». В меню время останавливается.');
    note('Загляните в «Коллеги». Девять улыбок приносят 20 монет, доставка папки — ещё 5. Загляните на кухню, в гримёрку и к коту Титру.');
    note('Нажмите свободное кресло или компьютер, чтобы сесть за работу. Чтобы встать, нажмите E или начните движение.');
    note('Стрелки или WASD — ходить. E — подойти к ближайшему. Пробел — пауза. Карту можно двигать и приближать двумя пальцами или колесом. Для полного экрана нажмите кнопку с четырьмя уголками или клавишу F.');
    choice('Демонстрация','59 героев · Жизнь офиса по Москве',switchMode);
    choice(social.sound?'Выключить звуки':'Включить звуки','',()=>{social.sound=!social.sound;save();help()});
    choice('В редакцию',available?'Смена сохраняется на этом устройстве':'Сохранение на устройстве отключено',close,true);
    $('body').append(element('small','Расписание и типы работы основаны на обезличенной статистике редакции. Коллеги, сюжеты, экономика и планировка вымышлены.'))
  }
  function mission(){if(v.ended)return summary();if(modal.open)close();approach(actors[focusId])}
  const screenButton=$('fullscreen');
  const inFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncFullscreen(){
    const active=inFullscreen(),label=active?'Выйти из полноэкранного режима':'На весь экран';
    screenButton.setAttribute('aria-pressed',String(active));
    screenButton.setAttribute('aria-label',label);
    screenButton.title=label+' · F';
    screenButton.querySelector('use').setAttribute('href',active?'#shrink':'#expand');
    requestAnimationFrame(()=>{
      if(width!==canvas.clientWidth||height!==canvas.clientHeight)resize()
    })
  }
  async function toggleFullscreen(){
    const active=inFullscreen(),root=document.documentElement;
    const enter=root.requestFullscreen||root.webkitRequestFullscreen;
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    unhover();
    try{
      if(active)await exit.call(document);
      else if(enter)await enter.call(root);
      else if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)
        toast('Игра уже открыта в отдельном окне.');
      else toast('Браузер не поддерживает полный экран. На iPhone добавьте игру на экран «Домой» через меню «Поделиться».')
    }catch{
      toast(active?'Чтобы выйти из полного экрана, нажмите Esc.':'Браузер не разрешил полный экран. Откройте игру в отдельной вкладке.')
    }
    syncFullscreen()
  }
  screenButton.onclick=toggleFullscreen;
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  function pause(){paused=!paused;keys.clear();save();hud()}
  for(const [id,fn] of Object.entries({close,mission,report,team,growth,help,wallet:growth,focus:recenter,pauseBtn:pause,plus:()=>changeZoom(1.2),minus:()=>changeZoom(1/1.2),speed:()=>{speed=speed===1?2:speed===2?5:1;hud()}})){
    $(id).onclick=()=>{if(demo&&id==='speed')return rateUp();if(!demo&&v.ended&&id!=='close'&&id!=='growth'&&id!=='wallet'&&id!=='help')return summary();fn()}
  }
  modal.oncancel=e=>{e.preventDefault();close()};
  modal.onclick=e=>{if(e.target===modal){const a=modal.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)close()}};
  const pointers=new Map();
  let dragged=false,span=0;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);unhover();pointers.set(e.pointerId,[e.clientX,e.clientY]);
    dragged=pointers.size>1;span=0
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)){
      if(e.pointerType==='mouse'&&!modal.open)hoverAt=[e.clientX,e.clientY];return
    }
    const [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
    if(!dragged&&Math.hypot(dx,dy)<6)return;
    dragged=true;follow=false;manual=true;watch=null;leaveSet();pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===2){
      const [[a,b],[u,w]]=pointers.values(),d=Math.hypot(a-u,b-w);
      if(span>5&&d>5)changeZoom(d/span,(a+u)/2,(b+w)/2);span=d
    }else{cx-=dx/scale;cy-=dy/scale}
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)||dragged)return;
    if(!demo&&v.ended)return summary();
    const a=pick(e.clientX,e.clientY);
    if(inRecording()&&!a.id)return;
    if(a.room){visit(a.room);return}
    if(demo){
      if(a.team)watchPerson(a);
      else if(a===cat)toast('Титр · На должности главного по уюту');
      else watch=null;
      return
    }
    if(a.team)return toast(a===pod.host?pod.scene.name+' · '+pod.scene.presenter:a.name+' · '+a.role);
    if(cameraZone||incidentFocus||roomFocus)recenter();
    if(a.id||a.key)approach(a);else if(a.x>=0&&a.x<16&&a.y>=0&&a.y<16)go(a.x,a.y)
  });
  canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
  canvas.addEventListener('pointerleave',unhover);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();follow=false;manual=true;changeZoom(Math.exp(clamp(-e.deltaY*.0017,-.32,.32)),e.clientX,e.clientY)
  },{passive:false});
  const movement=['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(movement.includes(e.code)){
      e.preventDefault();
      if(demo){leaveSet();watch=null;manual=true;cx+=(+['ArrowRight','KeyD'].includes(e.code)-['ArrowLeft','KeyA'].includes(e.code))*28/scale;
        cy+=(+['ArrowDown','KeyS'].includes(e.code)-['ArrowUp','KeyW'].includes(e.code))*28/scale;return}
      if(e.repeat)return;if(cameraZone||incidentFocus||roomFocus)recenter();cancel();if(paused)pause();keys.add(e.code)
    }else if(!e.repeat){
      if(e.code==='Space'){e.preventDefault();pause()}
      if(e.code==='KeyE'&&!demo)near();
      if(e.code==='KeyF'){e.preventDefault();toggleFullscreen()}
      if(e.code==='Escape'){
        if(inRecording())recenter();
        else if(inFullscreen())toggleFullscreen();
        else help()
      }
      if(e.code==='KeyM')demo?watchRoster():team()
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();save()});
  document.addEventListener('visibilitychange',()=>{last=performance.now();save()});
  addEventListener('pagehide',save);addEventListener('resize',resize);
  if(!demo)campaignScene(0,true);
  resize();hud();if(demo&&pod.scene&&demoParam!=='1')showSet();
  const view=new URLSearchParams(location.search).get('view');
  if(demo&&view)focusZone(view);
  else if(demo&&demoParam!=='1'&&OfficeLayout.plan(demo.state().m).mode==='news')showStudio();
  if(demo){
    const today=demo.state().day;
    const showEntry=OfficePodcast.airings(today).find(e=>e.key===modeParams.get('show'));
    const event=OfficeEvents.schedule(today).find(e=>e.id===modeParams.get('event'));
    if(event||showEntry)jumpTo(event||showEntry);
  }
  const initialRoom=OfficeRooms.rooms.find(r=>r.id===modeParams.get('room'));
  if(initialRoom)focusRoom(initialRoom);
  save();draw();if(!demo&&v.ended)summary();requestAnimationFrame(loop)
})();
