(()=>{
  'use strict';
  const $=(selector,root=document)=>root.querySelector(selector);
  const all=selector=>[...document.querySelectorAll(selector)];
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const feature=$('#feature'),cards=$('#cards'),dialog=$('#details'),slides=$('#slides');
  const games={
    office:{
      icon:'camera',genre:'Симулятор',players:'1 игрок',
      summary:'Днём выпускайте новости и записывайте подкасты, ночью отдыхайте с коллегами. Утром редакция снова в деле.',
      rules:'Редакция работает с 10:00 до 19:30 по Москве. Новости выходят в 13:00, 15:00 и 19:00. Ведущий читает их стоя на зелёнке. К каждой записи подкаста команда собирает декорации. После вечеринки и сна новый день начинается сам. Очки не начисляются.',
      controls:'В демонстрации откройте «Расписание», чтобы выбрать сцену. Выберите «Войти в офис». Нажмите на пол, чтобы идти, на коллегу, чтобы поговорить, или на монитор, чтобы сесть за компьютер. Чтобы встать, нажмите E или выберите другое место.'
    },
    gallop:{
      icon:'bolt',genre:'Скачки',players:'1–2 игрока',
      summary:'Кто быстрее — зубр или медведь? Вырастите чемпиона и победите в скачках и рыцарских турнирах.',
      rules:'За Беларусь выступает зубр Гром, за Россию — медведь Буран. Разгоняйтесь на дистанции 300 метров или выбейте соперника из седла во встречном заезде. Кормите питомцев и покупайте снаряжение за награды.',
      controls:'Нажмите в зелёной зоне шкалы или используйте пробел. Для игры на одном экране включите «Вдвоём». Нажимайте каждый со своей стороны или используйте A и L.'
    },
    farm:{
      icon:'sprout',genre:'Ферма',players:'1 игрок',
      summary:'Освойте свой остров, наладьте добычу и помогите соседям пережить бурю.',
      rules:'У Миры, Яна и Аси одна ферма на троих. Поручите одному герою посев, второму — сбор урожая, а третьему — работу на мельнице. Откройте «Мой остров», добывайте сырьё и стройте защиту от стихий. На соседних островах работают 19 ботов. Им можно отправить помощь.',
      controls:'Выберите героя и нажмите на грядку или постройку. На клавиатуре 1, 2 и 3 меняют героя, WASD отвечают за движение, E — за работу.'
    },
    chess:{
      icon:'crown',genre:'Стратегия',players:'1–2 игрока',
      summary:'Бросайте кубик и захватите короля соперника. Играйте с другом или против компьютера.',
      rules:'На шахматной доске всё решают тактика и бросок. Кубик задаёт условия хода. Например, «Манёвр» даёт один ход на свободную клетку без взятия. Для победы захватите короля соперника.',
      controls:'Толкните кубик мышью или пальцем либо нажмите кнопку броска. Выберите фигуру, затем подсвеченную клетку. Чтобы пригласить друга, откройте «Онлайн».'
    },
    gems:{
      icon:'stone',genre:'Три в ряд',players:'1–2 игрока',
      summary:'Соберите три фишки в ряд и попадите в цель. Меткий бросок утроит очки!',
      rules:'Три одинаковых знака в ряд дают бросок. Сектор и кольцо задают его стоимость. В режиме 501 нужно дойти ровно до нуля, а в режиме 301 — закрыть счёт удвоением или попаданием в центр.',
      controls:'Поменяйте местами соседние фишки по кругу или вдоль радиуса. Чем больше бликов на фишке, тем больше очков за бросок.'
    },
    kontur:{
      icon:'bolt',genre:'Аркада',players:'1 игрок',
      summary:'Соберите кристаллы, ускользните от патрулей и защитите ядро в шести неоновых лабиринтах.',
      rules:'Ведите знак по коридорам и собирайте кристаллы. Следите за красными патрулями. Зарядите импульс и расчистите путь к ядру.',
      controls:'Двигайтесь джойстиком, стрелками или WASD. Кнопка импульса или пробел выпускают волну в четырёх направлениях. Esc ставит игру на паузу.'
    }
  };
  const labels={catalog:'Все игры',favorites:'Избранное',recent:'Недавние'};
  const order=Object.keys(games);
  const storeKey=name=>'soyuz.games.'+name+'.v1';
  function load(name,defaultValue){
    try{return JSON.parse(localStorage.getItem(storeKey(name))||'null')??defaultValue;}catch{return defaultValue;}
  }
  function write(name,value){
    try{localStorage.setItem(storeKey(name),JSON.stringify(value));return true;}catch{return false;}
  }
  const themeButtons=all('[data-theme-choice]');
  let temporaryTheme=false;
  function reflectTheme(){
    const current=document.documentElement.dataset.theme;
    for(const button of themeButtons)button.setAttribute('aria-pressed',String(button.dataset.themeChoice===current));
  }
  for(const button of themeButtons)button.onclick=()=>{
    const choice=button.dataset.themeChoice;
    setLauncherTheme(choice);
    reflectTheme();
    temporaryTheme=!write('theme',choice);
    if(temporaryTheme)notify('Тема сохранится только до закрытия страницы.');
  };
  reflectTheme();
  function ids(name){
    const values=load(name,[]);
    return Array.isArray(values)?[...new Set(values.filter(x=>order.includes(x)))]:[];
  }
  let sessionOnly=false,favorites=ids('favorites'),current=0,mode='catalog',noticeTimer;
  function notify(message){
    clearTimeout(noticeTimer);$('#notice').textContent=message;
    noticeTimer=setTimeout(()=>{$('#notice').textContent='';},2100);
  }
  function updateHeart(button,key){
    const checked=favorites.includes(key);
    const action=checked?'Убрать из избранного':'В избранное';
    button.title=action;
    button.setAttribute('aria-label',action+' · '+games[key].title);
    button.setAttribute('aria-pressed',String(checked));
    if($('span',button))$('span',button).textContent=checked?'В избранном':action;
  }
  function toggle(key){
    const add=!favorites.includes(key);
    favorites=add?[key,...favorites]:favorites.filter(x=>x!==key);
    const saved=write('favorites',favorites);sessionOnly=!saved;
    update();
    notify(!saved?'Хранилище недоступно. Выбор действует до закрытия страницы.':
      (add?'Добавили в избранное':'Убрали из избранного')+' «'+games[key].title+'»');
  }
  function meta(game){
    return '<span>'+icon(game.icon)+game.genre+'</span><span>'+icon(game.players==='1 игрок'?'person':'people')+game.players+'</span>';
  }
  // Reuse the same artwork on the carousel, tiles and rules sheet.
  const art=Object.fromEntries(all('[data-art]').map(el=>[el.dataset.art,el]));
  window.konturCover(art.kontur,false);
  function cover(key){
    const original=art[key],copy=original.cloneNode();
    copy.hidden=false;
    if(original instanceof HTMLCanvasElement){
      if(key==='kontur'){copy.width=800;copy.height=450;}
      copy.getContext('2d').drawImage(original,0,0,copy.width,copy.height);
    }
    return copy;
  }
  function showDetails(key){
    const game=games[key];
    dialog.dataset.id=key;
    $('.meta',dialog).innerHTML=meta(game);
    $('#dialogTitle').textContent=game.title;
    $('#rules').textContent=game.rules;
    $('#controls').textContent=game.controls;
    $('.primary',dialog).href=game.href;
    updateHeart($('.save',dialog),key);
    $('.picture',dialog).replaceChildren(cover(key));
    const cleanup=watchCover($('.picture [data-art]',dialog));
    if(cleanup)dialog.addEventListener('close',cleanup,{once:true});
    dialog.showModal();dialog.scrollTop=0;
  }
  $('#more').onclick=()=>showDetails(order[current]);
  $('#closeButton').onclick=()=>dialog.close();
  $('.save',dialog).onclick=()=>toggle(dialog.dataset.id);
  const saves=$('#saveSheet');
  const keys={office:'soyuz.office.walk.v1', gallop:'soyuz.gallop.v1', farm:'tri-dvora.v1',
              chess:'shardy.v2.main', gems:'puziblinchiki.v1', kontur:'kontur.v1'};
  function showSaveStatus(){
    if(!saves.open)return;
    for(const key of order){
      const label=games[key].saveLabel;
      try{
        const found=localStorage.getItem(keys[key])!==null||key==='office'&&localStorage.getItem('soyuz.office.v1')!==null;
        label.dataset.status=found?'local':'unknown';
        label.textContent=found?'Есть данные в этом браузере':'Нет данных в этом браузере';
      }catch{label.textContent='Хранилище браузера недоступно';}
    }
  }
  $('#saves').onclick=()=>{
    if(!$('#saveList').childElementCount){
      for(const key of order){
        const game=games[key],link=$('#saveEntry').content.firstElementChild.cloneNode(true);
        const thumbnail=cover(key);
        thumbnail.setAttribute('aria-hidden','true');
        link.prepend(thumbnail);
        link.href=game.href;
        $('strong',link).textContent=game.title;
        game.saveLabel=$('small',link);
        $('#saveList').append(link);
      }
    }
    saves.showModal();saves.scrollTop=0;showSaveStatus();
  };
  $('#closeSaves').onclick=()=>saves.close();
  for(const sheet of [dialog,saves])sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
  });
  $('#random').onclick=()=>{location.assign(games[order[Math.floor(Math.random()*order.length)]].href);};
  $('#prev').onclick=()=>showSlide(current-1);
  $('#forward').onclick=()=>showSlide(current+1);
  function showSlide(index){
    const direction=Math.sign(index-current);
    current=(index+order.length)%order.length;
    const key=order[current],game=games[key];
    feature.dataset.id=key;
    $('.meta',feature).innerHTML=meta(game);
    $('h2',feature).textContent=game.title;
    $('p',feature).textContent=game.summary;
    $('.primary',feature).href=game.href;
    for(const [i,dot] of [...slides.children].entries())dot.setAttribute('aria-pressed',String(i===current));
    for(const id of order)art[id].hidden=id!==key;
    if(direction && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const layer=art[key].nextElementSibling;
      const enter=[[art[key],26],[$('.pitch > div',feature),10]];
      if(layer?.classList.contains('cover-motion'))enter.push([layer,26]);
      for(const [el,distance] of enter){
        el.getAnimations().forEach(a=>a.cancel());
        el.animate([{opacity:.42,transform:'translateX('+direction*distance+'px)'},{opacity:1,transform:'none'}],
          {duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
      }
    }
  }
  slides.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();showSlide(current+(e.key==='ArrowRight'?1:-1));slides.children[current].focus();
  };
  let touch;
  feature.addEventListener('pointerdown',e=>{
    touch=e.isPrimary&&!e.target.closest('button,a')?[e.clientX,e.clientY,e.pointerId]:null;
  });
  feature.addEventListener('pointerup',e=>{
    if(!touch||touch[2]!==e.pointerId)return;
    const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
    if(Math.abs(dx)>46&&Math.abs(dx)>1.45*Math.abs(dy))showSlide(current+(dx<0?1:-1));
  });
  feature.addEventListener('pointercancel',()=>{touch=null;});
  function createCard(link,index){
    const key=link.dataset.key,game=games[key];
    game.title=link.textContent;game.href=link.href;
    const tile=game.tile=document.createElement('article');
    tile.dataset.id=key;
    const dot=document.createElement('button');
    dot.setAttribute('aria-label','Показать «'+game.title+'»');dot.title=game.title;
    dot.onclick=()=>showSlide(index);slides.append(dot);
    link.replaceWith(tile);
    link.setAttribute('aria-label','Играть в «'+game.title+'»');
    link.innerHTML='<div class="picture"><i>'+icon('play')+'</i></div>'+
      '<div class="caption"><h3>'+game.title+'</h3><div class="sub">'+game.genre+'<b>·</b>'+game.players+'</div><p>'+game.summary+'</p></div>';
    $('.picture',link).prepend(cover(key));
    tile.append(link);
    const save=game.save=document.createElement('button');
    save.className='float save';save.innerHTML=icon('heart');save.onclick=()=>toggle(key);
    const help=document.createElement('button');
    help.className='about';help.innerHTML=icon('info');help.title='Об игре';
    help.setAttribute('aria-label','Об игре «'+game.title+'»');help.setAttribute('aria-haspopup','dialog');
    help.onclick=()=>showDetails(key);
    tile.append(save,help);
  }
  function update(){
    const hash=location.hash.slice(1);
    mode=Object.hasOwn(labels,hash)?hash:'catalog';
    feature.hidden=mode!=='catalog';
    for(const a of all('nav a')){
      if(a.hash==='#'+mode)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    $('#heading').textContent=labels[mode];
    const visible=mode==='catalog'?order:mode==='favorites'?favorites:ids('recent');
    for(const key of order){
      const game=games[key];
      updateHeart(game.save,key);
      game.tile.hidden=!visible.includes(key);
    }
    if(dialog.open)updateHeart($('.save',dialog),dialog.dataset.id);
    // Keep keyboard and screen-reader order identical to visual order.
    visible.forEach((key,i)=>{
      const tile=games[key].tile;
      if(cards.children[i]!==tile)cards.insertBefore(tile,cards.children[i]);
    });
    const empty=$('#empty');
    empty.hidden=visible.length>0;
    $('.views').hidden=!visible.length;
    if(!visible.length){
      const fav=mode==='favorites';
      $('use',empty).setAttribute('href',fav?'#heart':'#clock');
      $('h3',empty).textContent=fav?'Пока нет избранных игр':'Здесь появятся недавние игры';
      $('p',empty).textContent=fav?'Нажмите на сердце на обложке любимой игры.':'Запустите игру из каталога, чтобы быстро вернуться к ней на этом устройстве.';
    }
  }
  function layout(name){
    cards.classList.toggle('rows',name==='rows');
    for(const b of all('[data-layout]'))b.setAttribute('aria-pressed',String(name===b.dataset.layout));
  }
  for(const b of all('[data-layout]'))b.onclick=()=>{layout(b.dataset.layout);write('view',b.dataset.layout);};
  all('#cards a').forEach(createCard);
  layout(load('view','tiles')==='rows'?'rows':'tiles');
  // A shared catalogue link can open a specific game cover without starting a game.
  function openSection(first=false){
    update();
    const index=order.indexOf(location.hash.slice(1));
    if(index>=0||first)showSlide(Math.max(0,index));
  }
  const watchCover=window.catalogMotion($('#animateCovers'),load('paused',false),paused=>write('paused',paused));
  openSection(true);
  addEventListener('hashchange',()=>{openSection();scrollTo(0,0);});
  function sync(){
    if(!temporaryTheme){setLauncherTheme(load('theme','dark'));reflectTheme();}
    if(!sessionOnly)favorites=ids('favorites');
    update();
  }
  addEventListener('pageshow',e=>{if(e.persisted){sync();showSaveStatus();}});
  addEventListener('storage',e=>{
    if(!e.key||e.key.startsWith('soyuz.games.'))sync();
    if(!e.key||Object.values(keys).includes(e.key))showSaveStatus();
  });
})();
