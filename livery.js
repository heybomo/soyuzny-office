// A theme is a visual preference on this device. It is never part of a turn or a room.
const Livery=(()=>{
  'use strict';
  const storage='shnardy.board.v1';
  const figureKey='shnardy.figures.v1';
  const ru='Россия',by='Беларусь',both='Союзное государство';
  // id, label, region, squares, frame, banner, metal, tint of the chess set, engraving
  const sets=[
    ['empire','Империя',ru,'e6cc9f','735447','301e1a','831c26','eec17b',0,'royal'],
    ['flax','Вышыванка',by,'f6ecda','a64746','521922','aa2331','ffe0ac',-13,'stitch'],
    ['forest','Беловежская пуща',by,'e1d6ae','386558','163c32','29664a','e9c072',7,'wood'],
    ['bulba','Бульба',by,'ffe0a2','93603c','502b1a','8f5321','ffcd62',6,'wood'],
    ['gzhel','Гжель',ru,'e6f4ff','436bb0','132e65','214fa3','c1e1ff',188,'ceramic'],
    ['berry','Хохлома',ru,'f5cb78','863427','401710','a61715','ffbf47',-10,'royal'],
    ['folk','Водка и балалайка',ru,'edd5bc','566479','292638','923140','ffc28f',-18,'wood'],
    ['capitals','Минск — Москва',both,'f8dfc7','1c756e','143337','9c2635','ffd28b',-5,'stitch'],
    ['ice','Союз на льду',both,'edfbff','467e9c','15384e','146589','89ecff',165,'ice'],
    ['orbit','Общая орбита',both,'e1dcfc','624d92','23173e','532e86','d4b8ff',237,'stars'],
    ['draniki','Драники',by,'fce8b6','805239','432117','803519','ffce7b',4,'wood'],
    ['kupala','Купальская ночь',by,'c9f5d6','225f58','14313e','025546','ffb454',96,'stars'],
    ['storks','Аисты Полесья',by,'fff0d9','47695d','283b30','72342a','ffc698',-17,'reeds'],
    ['tea','У самовара',ru,'efdfca','88505e','3e1b31','9e3549','ffcf72',-7,'ceramic'],
    ['heroes','Богатыри',ru,'eed9b6','5e4657','30202a','9c3021','fac468',-10,'royal'],
    ['north','Русский Север',ru,'d8f6fa','235482','102645','186364','99ffdf',154,'aurora'],
    ['tractors','Тракториада',both,'f8efb6','566831','29341b','9e331a','ffdd5a',17,'furrows'],
    ['train','Союзный экспресс',both,'ffdec1','335368','1a2a3a','973226','f0bb70',-18,'rail'],
    ['winter','Зимняя сказка',both,'def6f3','435598','1f2856','7b2147','ffcec6',182,'ice'],
    ['honey','Медовый союз',both,'fff3b7','865629','352015','935313','ffda63',15,'comb']
  ].map(([id,name,region,pale,deep,rim,flag,trim,hue,finish])=>({id,name,region,pale,deep,rim,flag,trim,hue,finish}));
  const mirror=path=>path+'<g transform="translate(100 0) scale(-1 1)">'+path+'</g>';
  const petals=Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 50 50)" d="M50 40Q30 19 50 5Q70 19 50 40Z"/>').join('');
  const pictures={
    draniki:'<ellipse cx="50" cy="74" rx="45" ry="17"/><g stroke="var(--rim)" stroke-width="4"><rect x="14" y="46" width="72" height="28" rx="12"/><rect x="15" y="34" width="70" height="24" rx="12"/><path d="M22 43Q20 28 40 29Q58 27 61 12Q86 27 74 40L60 37L52 46L36 39Z"/></g><path fill="none" stroke="currentColor" stroke-width="5" d="M20 24Q8 16 21 5M33 24Q24 15 37 9"/>',
    kupala:'<path d="M47 6Q78 25 64 48Q75 43 79 31Q102 71 59 82Q73 67 50 42Q53 58 38 63Q31 75 41 82Q-2 68 23 30Q24 43 35 44Q51 26 47 6Z"/><path d="M6 80L50 90L94 80L50 98Z"/>',
    storks:'<path d="M0 25L28 16Q51 6 46 35L39 49Q57 44 72 26L91 6Q84 39 69 47L95 39Q79 67 60 68L56 97H51L52 70H44L36 96L31 95L37 67Q18 60 35 34L38 23Z"/><path fill="var(--rim)" d="M41 56Q69 51 77 43Q66 62 41 56Z"/><circle cx="34" cy="19" r="3" fill="var(--rim)"/>',
    tea:'<path d="M30 13H70V21H30ZM23 25H77L74 34H87L94 40L81 55H73L84 41H74Q71 62 57 70L66 82H77V92H23V82H34L43 70Q29 62 26 41H16L27 55H19L6 40L13 34H26ZM47 3H53V16H47Z"/><path d="M35 32Q39 60 50 60M50 46V69M43 47H57" fill="none" stroke="var(--rim)" stroke-width="5"/>',
    heroes:'<path d="M50 2L58 21Q83 29 86 55L50 46L14 55Q17 29 42 21ZM15 61L46 53V82L33 71L15 69ZM85 61L54 53V82L67 71L85 69ZM21 77L36 81L50 92L64 81L79 77L50 99Z"/>',
    north:mirror('<path d="M49 10L45 25L40 19L39 38L29 32L33 49L20 41L36 65L48 59L48 54L41 49L49 48L42 34L50 42V10Z"/><path d="M2 91L33 48L46 66L41 72L33 60L17 83H50V91Z"/>')+'<path d="M50 1L58 17L72 22L57 26L50 42L43 26L28 22L43 17Z"/>',
    tractors:'<path fill-rule="evenodd" d="M33 15H76V24H71V44L90 48V62H54Q45 41 15 48L20 40H32ZM40 24V40H62V24ZM79 30H85V48H79Z"/><circle cx="31" cy="68" r="23"/><circle cx="76" cy="76" r="15"/><g fill="var(--rim)"><circle cx="31" cy="68" r="11"/><circle cx="76" cy="76" r="7"/></g>',
    train:'<path fill-rule="evenodd" d="M30 9H70Q82 9 82 22V72H18V22Q18 9 30 9ZM25 25V44H47V25ZM53 25V44H75V25ZM22 76L9 96H22L28 86H72L78 96H91L78 76Z"/><g fill="var(--rim)"><circle cx="33" cy="58" r="7"/><circle cx="67" cy="58" r="7"/></g>',
    winter:'<g stroke="currentColor" stroke-width="6" fill="none">'+[0,60,120].map(a=>'<path transform="rotate('+a+' 50 50)" d="M50 4V96M35 12L50 25L65 12M35 88L50 75L65 88"/>').join('')+'</g>',
    honey:mirror('<path d="M48 42Q20 1 4 25Q-2 57 40 56L13 65Q9 84 41 72Z"/>')+
      '<path d="M50 97Q33 78 34 60L49 36L64 60Q67 77 50 97Z"/><circle cx="50" cy="32" r="13"/><path d="M31 54H70M31 69H70M36 83H64" stroke="var(--rim)" stroke-width="5"/>',
    empire:mirror('<path d="M45 42L35 33L33 24L38 19L29 16L20 18L17 24L25 22L29 26L28 34L22 30L7 17L1 14L3 30L19 44L3 35L6 47L24 55L7 52L13 62L29 64L15 68L23 73L39 66L30 78L41 75L45 69Z"/><path d="M29 70L25 80L16 78L9 82L17 82L15 88L23 84L29 88L28 82L36 68Z"/><path d="M27 19H31L30 21Z" fill="var(--rim)"/>')+
      '<path d="M36 8L44 14L50 3L56 14L64 8L60 22H40ZM40 24H60V28H40ZM50 65L63 88L54 85L50 96L46 85L37 88Z"/>'+
      '<path d="M50 30L72 37L68 62L50 78L32 62L28 37Z" stroke="currentColor" stroke-width="3" fill="var(--flag)"/>'+
      '<path d="M64 50a14.2 14.2 0 1 0 0 3H54a4.4 4.4 0 1 1 0-3Z"/>',
    flax:'<path fill-rule="evenodd" d="M50 2L66 18L61 23L76 38L82 32L98 50L82 68L76 62L61 77L66 82L50 98L34 82L39 77L24 62L18 68L2 50L18 32L24 38L39 23L34 18ZM50 21L21 50L50 79L79 50ZM50 30L70 50L50 70L30 50ZM50 42L42 50L50 58L58 50ZM10 18L18 10L28 20L20 28ZM90 18L82 10L72 20L80 28ZM10 82L18 90L28 80L20 72ZM90 82L82 90L72 80L80 72Z"/>',
    forest:mirror('<path d="M45 15Q31 13 22 29Q9 25 8 11Q-2 37 22 42L9 48L19 59L24 53L27 68L34 71L37 85L50 95V14Z"/><path d="M26 41L44 49L40 53L32 50ZM26 30L43 21L34 34L48 25L45 42Z" fill="var(--rim)"/>')+
      '<path d="M50 53L65 67L62 79L50 83L38 79L35 67Z" fill="var(--rim)"/><path d="M40 68L47 70L47 74L42 73ZM60 68L53 70L53 74L58 73Z"/>',
    bulba:'<path d="M51 46Q39 20 17 20Q20 4 35 12Q49 15 50 36Q52 4 85 10Q83 35 61 32L74 18Q54 30 55 48Z"/>'+
      '<g stroke="var(--rim)" stroke-width="3"><path d="M32 29C15 26 -6 67 15 75C32 81 53 60 49 40Q45 30 32 29Z"/><path d="M55 39C62 20 95 35 96 53C99 79 74 75 60 66Z"/><path d="M26 69Q28 51 60 48C82 46 99 95 57 94Q22 94 26 69Z"/></g>'+
      '<path d="M16 53q3-15 17-17M33 72q3-13 17-16M72 38l7 3M41 81l5 2M29 50h3M62 65l5 2M64 84h4M84 55h3" stroke="var(--rim)" fill="none" stroke-width="4" stroke-linecap="round"/>',
    gzhel:petals+'<circle cx="50" cy="50" r="13" stroke="var(--rim)" stroke-width="5"/><g fill="var(--rim)">'+[0,90,180,270].map(a=>'<path transform="rotate('+a+' 50 50)" d="M50 28Q41 17 50 12Q59 17 50 28M34 33Q17 31 22 22Q31 17 34 33Z"/>').join('')+'</g>',
    berry:'<path d="M29 63Q18 19 79 10Q61 17 49 32Q65 19 91 29Q78 48 45 38L38 56ZM33 45Q6 38 12 11Q38 16 33 45Z"/>'+
      '<path d="M95 24Q86 46 61 54M42 35Q43 60 57 69" stroke="currentColor" stroke-width="4" fill="none"/>'+
      [ [24,66],[55,58],[71,82],[40,85] ].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="13" stroke="var(--rim)" stroke-width="3"/><circle cx="'+(x-4)+'" cy="'+(y-5)+'" r="3" fill="var(--rim)"/>').join(''),
    folk:'<path d="M16 9H30V31L37 42V87H9V42L16 31Z"/><path d="M16 16H30M12 50H34V72H12Z" fill="var(--rim)" stroke="var(--rim)" stroke-width="3"/><path d="M23 51L30 61L23 71L16 61Z"/>'+
      '<g transform="rotate(30 67 51)" stroke="var(--rim)" stroke-width="2.5"><path d="M61 11H73V60H61ZM58 1H76V18H58ZM67 35L100 91H34Z"/><circle cx="67" cy="67" r="7" fill="var(--rim)"/><path d="M55 81H79" stroke-width="4"/></g>',
    capitals:'<path d="M6 82H94V89H6ZM9 77V43H15V34H21V25H26V16H30V25H36V34H42V43H47V77H36V61Q28 49 20 61V77ZM52 77V46H66V77ZM72 77V50H89V77ZM69 46C52 31 79 22 80 7C84 23 106 28 92 46ZM51 42C42 32 55 26 59 19C61 29 73 32 65 42Z"/><path d="M72 40Q72 28 82 24M17 46H39M27 29V40" stroke="var(--rim)" stroke-width="3" fill="none"/>',
    ice:mirror('<path d="M15 12L22 8L62 71H93V86H59Z" stroke="var(--rim)" stroke-width="2.5"/><path d="M21 27L30 20M24 33L33 26" stroke="var(--rim)" stroke-width="3"/>')+
      '<path d="M33 77V88A17 6 0 0 0 67 88V77Z" stroke="var(--rim)" stroke-width="3"/><ellipse cx="50" cy="77" rx="17" ry="6" stroke="var(--rim)" stroke-width="3"/>',
    orbit:'<path d="M21 15L24 22L31 25L24 28L21 35L18 28L11 25L18 22ZM78 72L81 79L88 82L81 85L78 92L75 85L68 82L75 79Z"/>'+
      '<circle cx="50" cy="50" r="30"/><g fill="none" transform="rotate(-35 50 50)"><ellipse cx="50" cy="50" rx="51" ry="13" stroke="var(--rim)" stroke-width="9"/><ellipse cx="50" cy="50" rx="51" ry="13" stroke="currentColor" stroke-width="4"/><circle cx="89" cy="41" r="7" fill="currentColor"/></g>'
  };
  const crest=(theme=active)=>'<svg class="herald" viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">'+pictures[theme.id]+'</svg>';
  const paint=t=>({'--pale':'#'+t.pale,'--deep':'#'+t.deep,'--rim':'#'+t.rim,'--flag':'#'+t.flag,'--trim':'#'+t.trim,'--hue':t.hue+'deg'});
  const cabinetKey='shnardy.cabinet.1',fromId=id=>sets.find(t=>t.id===id);
  const roomKey='shnardy.roomLook.v1';
  const defaults=()=>({white:'auto',black:'auto',die:'amber',table:'auto'});
  let active=sets[0],classic=false,kit=defaults(),locked=[null,null];
  let beforeRoom=null,classicView=false;
  const sides=['white','black'];
  const illustrated=()=>globalThis.document?.documentElement?.dataset.models==='flat';
  // The imperial board has only traditional chessmen. Give it a distinct
  // illustrated set as well, without changing either player's board.
  const matching=(theme,flat)=>flat&&theme.id==='empire'?'heroes':theme.id;
  function army(s,theme=active,config=kit,plain=classic,flat=illustrated()){
    if(locked[s])return locked[s];
    if(plain)return 'empire';
    const id=config[sides[s]];
    return id==='auto'?matching(theme,flat):id;
  }
  function uniform(element,theme,config,plain,flat=illustrated()){
    const root=element===document.documentElement;
    if(root)element.dataset.figures=classicView||plain?'classic':'local';
    for(let s=0;s<2;s++){
      // Only presentation changes. The transport always reads the real army().
      const id=root&&classicView?'empire':army(s,theme,config,plain,flat);
      element.style.setProperty('--soldiers'+s,id==='empire'?'url(regalia.svg)':'var(--army-'+id+')');
      element.dataset[sides[s]]=id;
    }
  }
  function setClassicView(enabled){
    classicView=enabled;
    uniform(document.documentElement,active,kit,classic);
  }
  function players(pair=[]){
    locked=[0,1].map(s=>fromId(pair[s])?.id||null);
    uniform(document.documentElement,active,kit,classic);
  }
  function scene(theme,config){
    return config.table==='auto'?Studio.match(theme.id):config.table;
  }
  function apply(theme){
    active=theme;
    const root=document.documentElement;
    const frame=document.querySelector('main .frame');
    root.dataset.skin=frame.dataset.skin=theme.id;
    root.dataset.finish=frame.dataset.finish=theme.finish;
    for(const [k,v] of Object.entries(paint(theme)))root.style.setProperty(k,v);
    const emblem=crest();
    uniform(root,theme,kit,classic);
    Studio.dress(document.querySelector('.standards'),scene(theme,kit));
    Studio.color(root,kit.die);Die.equip(kit.die);
    document.querySelector('.boardMark').innerHTML=emblem;
    document.querySelector('#boards').title='Оформление доски · '+theme.name;
  }
  const order=[...sets.slice(10),...sets.slice(0,10)];
  const types='prnbqk';
  const tier=t=>typeof Vault==='undefined'?'':' · '+Vault.rarity(t.id);
  function card(t){
    const tiles=[1,0].map(side=>Array.from(types,(type,i)=>
      '<span class="tile '+((i+1-side)%2?'night':'')+'">'+Art.piece({t:type,s:side})+'</span>').join('')).join('');
    const style=Object.entries(paint(t)).map(([k,v])=>k+':'+v).join(';');
    return '<button type="button" class="swatch" aria-label="'+t.name+'" aria-pressed="'+(t===active)+'" data-skin="'+t.id+'" style="'+style+'">'+
      '<span class="sampleArt" aria-hidden="true">'+tiles+'</span>'+
      '<span class="caption">'+crest(t)+'<span><b>'+t.name+'</b><small>'+t.region+tier(t)+'</small></span></span></button>';
  }
  // The sample always has a complete starting position. It never uses the active match.
  function boardSample(){
    let coords='';
    for(let i=0;i<8;i++){
      for(const edge of ['near','far']){
        coords+='<span class="file pos'+i+' '+edge+'">'+'abcdefgh'[i]+'</span>'+
          '<span class="rank pos'+i+' '+edge+'">'+(8-i)+'</span>';
      }
    }
    const cells=Game.initial().b.map((piece,i)=>{
      const x=i%8,y=i>>3;
      return '<div class="sq col'+x+' row'+y+((x+y)%2?' dark':'')+'">'+(piece?Art.piece(piece):'')+'</div>';
    }).join('');
    return '<div class="frame demoFrame" role="img" aria-label="Доска со всеми 32 фигурами в начальной позиции">'+
      '<div class="demoCoords" aria-hidden="true">'+coords+'</div><div class="demoCells">'+cells+'</div>'+
      '<span class="rivet"></span>'.repeat(4)+'</div>';
  }
  function pairs(){
    return '<div class="piecePairs" hidden>'+Array.from(types,t=>
      '<div class="pair"><div class="twins">'+[0,1].map(s=>'<button class="tile '+(s?'':'night')+'" data-type="'+t+'" data-side="'+s+'" aria-label="'+Game.typeNames[t]+' · '+Game.sides[s]+' · 3D">'+Art.piece({t,s})+'</button>').join('')+
      '</div><span>'+Game.typeNames[t]+'</span></div>').join('')+'</div>';
  }
  const pages={board:'Доски',white:'Белые',black:'Чёрные',die:'Кубики',table:'Стол'};
  function choice(samples=false){
    return '<div class="classicChoice" role="group" aria-label="Стиль фигур">'+
      ['classic','styled'].map((id,i)=>'<button data-style="'+id+'" aria-pressed="false">'+
        (samples?'<span class="styleSample" aria-hidden="true">'+
          ['n','k','r'].map((t,j)=>Art.piece({t,s:j%2})).join('')+'</span>':'')+
        (i?'Стилизованные':'Классические')+'</button>').join('')+'</div>';
  }
  function markChoice(group,styled){
    for(const button of group.querySelectorAll('button')){
      button.setAttribute('aria-pressed',String((button.dataset.style==='styled')===styled));
    }
  }
  function commit(options,theme,plain,config,models){
    if(beforeRoom){
      // In PvP a style belongs to a player, even when a rematch swaps colours.
      const mine=config[locked[0]?'black':'white'];
      config={...config,white:mine,black:mine};
    }
    classic=plain;kit=config;
    if(models!==undefined)options.setModels?.(models);
    apply(theme);
    if(beforeRoom)saveRoomLook(options);
    else if(options.persist)try{
      localStorage.setItem(storage,theme.id);
      localStorage.setItem(figureKey,classic?'classic':'local');
      localStorage.setItem(cabinetKey,JSON.stringify(config));
    }catch{}
    options.close();options.change?.();
  }
  function saveRoomLook(options){
    if(options.persist)try{
      localStorage.setItem(roomKey,JSON.stringify({board:active.id,style:army(locked[0]?1:0)}));
    }catch{}
  }
  function leaveRoom(){
    classicView=false;locked=[null,null];
    if(!beforeRoom){uniform(document.documentElement,active,kit,classic);return;}
    const saved=beforeRoom;
    beforeRoom=null;
    kit=saved.kit;classic=saved.classic;apply(saved.active);
  }
  function prepareRoom(options,ready,creating=false){
    let saved;
    if(options.persist)try{saved=JSON.parse(localStorage.getItem(roomKey));}catch{}
    let board=fromId(saved?.board)||active;
    let style=fromId(saved?.style)||fromId(army(0));
    function card(t,figures){
      const palette=Object.entries(paint(figures?board:t)).map(([k,v])=>k+':'+v).join(';');
      const label=figures&&t.id==='empire'?'Классика':t.name;
      const art=figures?['p','k','n'].map((type,i)=>Art.piece({t:type,s:i===1?1:0})).join(''):crest(t);
      return '<button class="lookTile" type="button" data-skin="'+t.id+'" style="'+palette+'" aria-pressed="'+(t===(figures?style:board))+'">'+
        '<span class="'+(figures?'sampleArt':'lookBoard')+'" aria-hidden="true">'+art+'</span><span>'+label+'</span></button>';
    }
    function step(figures){
      const title=figures?'Выберите фигуры':'Выберите доску';
      const help=figures?'Ваш набор увидит и соперник.':'Эту доску видите только вы. У соперника своя.';
      const action=figures?(creating?'Создать комнату':'Войти в игру'):'Далее';
      options.modal(title,
        '<div class="lookHead"><span>Шаг '+(figures?'2':'1')+' из 2</span><p>'+help+'</p></div>'+
        '<div class="lookTiles" role="group" aria-label="'+title+'">'+sets.map(t=>card(t,figures)).join('')+'</div>'+
        '<div class="lookActions">'+(figures?'<button class="outline" id="lookBack">Назад</button>':'<a href="./index.html">Все игры</a>')+
        '<button class="action" id="lookNext">'+action+'</button></div>','roomLook');
      const tiles=document.querySelector('.lookTiles');
      tiles.onclick=e=>{
        const button=e.target.closest('button[data-skin]');
        if(!button)return;
        const t=fromId(button.dataset.skin);
        if(figures)style=t;else board=t;
        tiles.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
        button.setAttribute('aria-pressed','true');
      };
      if(figures){
        document.getElementById('lookBack').onclick=()=>step(false);
        Figurines.watchCards(tiles);
      }
      const selected=tiles.querySelector('[aria-pressed=true]');
      selected.focus({preventScroll:true});
      selected.scrollIntoView({block:'nearest'});
      document.getElementById('lookNext').onclick=()=>{
        if(!figures){step(true);return;}
        // Closing the dialog before this point has no side effects and takes no seat.
        beforeRoom={active,classic,kit};
        classic=style.id==='empire';
        kit={...kit,white:style.id,black:style.id};
        apply(board);saveRoomLook(options);
        ready();
      };
    }
    step(false);
  }
  // The toolbar has one short path. The full wardrobe and workshop remain
  // available for players who want separate sides or custom models.
  function picker(options){
    const side=locked[0]?1:0;
    let styled=!classic&&(!!beforeRoom||illustrated());
    const items=[{id:'auto',name:'Как у доски · '+fromId(matching(active,true)).name},...sets.slice(1)];
    const initial=kit[sides[side]];
    const mixed=!locked.some(Boolean)&&kit.white!==kit.black;
    if(mixed)items.unshift({id:'separate',name:'Разные для белых и чёрных'});
    let chosen=mixed?'separate':initial==='empire'?'auto':initial;
    const fixed=locked.every(Boolean);
    options.modal('Фигуры',choice(true)+
      '<label class="skinSelect">Набор фигур<select id="skinSet">'+items.map(t=>
        '<option value="'+t.id+'">'+t.name+'</option>').join('')+'</select></label>'+
      '<p class="note styleHint"></p><button class="action useStyle">Применить</button>'+
      '<div class="styleLinks"><button class="outline bySide">По сторонам</button>'+
      '<button class="outline editModels">Мастерская армий</button></div>','stylePicker');
    const find=selector=>document.querySelector('dialog.stylePicker').querySelector(selector);
    const group=find('.classicChoice'),select=find('#skinSet');
    const update=()=>{
      markChoice(group,styled);
      select.value=chosen;
      find('.skinSelect').hidden=!styled||fixed;
      const theme=chosen==='separate'?army(0,active,kit,false,true):chosen==='auto'?matching(active,true):chosen;
      const id=fixed?locked[0]:theme;
      find('[data-style="styled"]').style.setProperty('--example',id==='empire'?'url(regalia.svg)':'var(--army-'+id+')');
      find('.styleHint').textContent=styled&&document.documentElement.dataset.camera==='arena'?'Для рисованных фигур камера переключится на вид сверху.':
        fixed?'В турнире наборы закреплены за игроками.':
        locked.some(Boolean)?'Набор соперника останется прежним.':
        styled?'Рисованные персонажи для обеих сторон.':'Объёмные шахматные фигуры.';
    };
    group.onclick=e=>{
      const button=e.target.closest('button[data-style]');
      if(button){styled=button.dataset.style==='styled';update();}
    };
    select.onchange=()=>{chosen=select.value;update();};
    const draftKit=()=>{
      const config={...kit};
      if(styled&&chosen!=='separate')sides.forEach((key,i)=>{if(!locked[i])config[key]=chosen;});
      return config;
    };
    find('.useStyle').onclick=()=>commit(options,active,!styled,draftKit(),!styled);
    find('.bySide').disabled=fixed;
    find('.bySide').onclick=()=>browse(options,sides[side],{config:draftKit(),styled});
    find('.editModels').onclick=()=>Forge.open();
    update();
  }
  function gallery(){
    return '<div class="departments" role="group" aria-label="Коллекции">'+
      Object.entries(pages).map(([id,name])=>'<button data-tab="'+id+'" '+(locked[sides.indexOf(id)]?'disabled':'')+'>'+
        (sides.includes(id)?'<i class="disk '+(id==='black'?'black':'')+'"></i>':Art.icon(id==='board'?'boards':id==='die'?'roll':'land'))+name+'</button>').join('')+
      '</div><div class="showroom"><section class="fitting" aria-label="Предпросмотр">'+
      '<div class="sampleTitle"><button class="prevTheme" aria-label="Предыдущая тема">'+Art.icon('arrow')+'</button>'+
      '<h3 aria-live="polite"></h3><button class="nextTheme" aria-label="Следующая тема">'+Art.icon('arrow')+'</button></div>'+
      '<div class="viewer"><div class="tablePhoto" aria-hidden="true"></div>'+boardSample()+pairs()+(typeof Figurines==='undefined'?'':Figurines.markup())+'<button class="showDie" title="Проверить кубик" aria-label="Проверить кубик">'+Studio.model()+'</button></div>'+
      '<div class="viewChoice" role="group" aria-label="Вид предпросмотра">'+
      '<button data-view="board" aria-pressed="true">'+Art.icon('boards')+'Доска</button>'+
      '<button data-view="pieces" aria-pressed="false">Все фигуры</button>'+
      '<button data-view="sculpt" aria-pressed="false">Модель 3D</button></div>'+
      '<div class="tableTools" hidden><div class="tableMode" role="group" aria-label="Вид стола">'+
      '<button data-look="game" aria-pressed="true">'+Art.icon('boards')+'С доской</button>'+
      '<button data-look="bare" aria-pressed="false">'+Art.icon('land')+'Только стол</button></div>'+
      '<button class="inspect" aria-label="Развернуть стол" title="Развернуть стол" aria-pressed="false">'+Art.icon('expand')+'</button></div>'+
      choice()+
      '<button class="allThemes outline">'+Art.icon('boards')+'<span>Все темы · '+sets.length+'</span></button></section>'+
      '<section class="catalog" aria-label="Темы оформления"><div class="collection">'+
      '<h3>Новинки <small>10</small></h3>'+order.slice(0,10).map(card).join('')+
      '<h3>Первая коллекция <small>10</small></h3>'+order.slice(10).map(card).join('')+
      '</div></section></div>'+
      '<div class="decide"><span class="summaryKit"></span><button class="outline cancelTheme">Отмена</button>'+
      '<button class="action saveTheme">Применить</button><button class="outline toPreview">К просмотру</button></div>';
  }
  function browse(options,page='board',initial){
    const {modal,close,sampleDie}=options;
    let modelChoice=initial?!initial.styled:undefined;
    const flat=()=>modelChoice===undefined?illustrated():!modelChoice;
    let draft=active,plain=classic,config={...kit},models=false,sculpt=false,bare=false,expanded=false;
    if(initial){config=initial.config;plain=!initial.styled;}
    modal('Оружейная палата',gallery(),'wardrobe');
    const dialog=document.querySelector('dialog.wardrobe');
    const find=selector=>dialog.querySelector(selector);
    const stage=find('.fitting'),frame=find('.demoFrame'),galleryPane=find('.collection');
    const display=typeof Figurines==='undefined'?null:Figurines.viewer(stage);
    const narrow=()=>window.matchMedia('(max-width:759px)').matches;
    const positionTable=()=>{
      const viewport=find('.viewer');
      // The art is most detailed at the edges. Start there when inspecting it alone.
      viewport.scrollLeft=bare?0:(viewport.scrollWidth-viewport.clientWidth)/2;
    };
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(positionTable):null;
    if(resize)dialog.addEventListener('close',()=>resize.disconnect(),{once:true});
    const setExpanded=value=>{
      expanded=value;
      if(value)dialog.classList.add('inspecting');else dialog.classList.remove('inspecting');
      const button=find('.inspect');
      button.innerHTML=Art.icon(value?'shrink':'expand');
      button.title=value?'Свернуть стол':'Развернуть стол';
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed',String(value));
      if(value)resize?.observe(find('.viewer'));else resize?.disconnect();
      positionTable();
    };
    find('.inspect').onclick=()=>setExpanded(!expanded);
    dialog.onkeydown=e=>{
      if(e.key==='Escape'&&expanded&&dialog.classList.contains('wardrobe')){
        e.preventDefault();setExpanded(false);
      }
    };
    find('.tableMode').onclick=e=>{
      const button=e.target.closest('button[data-look]');
      if(!button)return;
      bare=button.dataset.look==='bare';update();if(expanded)positionTable();
    };
    const enterCatalog=()=>{
      dialog.classList.add('browsing');
      if(narrow())find('.toPreview').focus({preventScroll:true});
    };
    const enterPreview=()=>{
      dialog.classList.remove('browsing');
      if(narrow())find('.nextTheme').focus({preventScroll:true});
    };
    const auto={id:'auto',name:'Как у доски'};
    const list=()=>page==='board'?order:page==='die'?Studio.dice:[auto,...(page==='table'?Studio.environments:order)];
    function update(reveal=false){
      const chosenId=page==='board'?draft.id:sides.includes(page)&&plain?'empire':config[page];
      const current=list().find(t=>t.id===chosenId);
      stage.dataset.skin=frame.dataset.skin=draft.id;
      frame.dataset.finish=draft.finish;
      stage.dataset.kit=plain?'classic':'local';
      for(const [k,v] of Object.entries(paint(draft)))stage.style.setProperty(k,v);
      uniform(stage,draft,config,plain,flat());
      dialog.dataset.preview=flat()?'flat':'solid';
      const table=page==='table',empty=table&&bare;
      const surface=Studio.environments.find(t=>t.id===scene(draft,config));
      Studio.dress(stage,surface.id);
      stage.dataset.look=empty?'bare':'game';
      find('.tableTools').hidden=!table;
      for(const b of find('.tableMode').querySelectorAll('button')){
        b.setAttribute('aria-pressed',String(b.dataset.look===stage.dataset.look));
      }
      Studio.color(stage,config.die);
      find('.sampleTitle h3').textContent=table?surface.name:current.name;
      const teams=sides.map((_,s)=>fromId(army(s,draft,config,plain,flat())).name);
      const armies=teams.every(t=>t===draft.name)?'':'  ·  '+[...new Set(teams)].join(' / ');
      find('.summaryKit').textContent=table?'Стол · '+surface.name+(config.table==='auto'?'  ·  Как у доски':''):
        draft.name+armies+'  ·  '+Studio.material(config.die).name+'  ·  '+surface.name;
      find('.allThemes span').textContent=table?'Все столы':page==='board'?'Все темы · '+sets.length:pages[page]+' · '+list().length;
      markChoice(find('.classicChoice'),flat()&&!plain);
      find('.classicChoice').hidden=page!=='board'||locked.every(Boolean);
      find('.viewChoice').hidden=['die','table'].includes(page);
      find('.showDie').hidden=models||sculpt||empty;
      frame.hidden=models||sculpt||empty;find('.piecePairs').hidden=!models;
      const view=sculpt?'sculpt':models?'pieces':'board';
      for(const b of find('.viewChoice').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
      if(sculpt)display?.open();else display?.hide();
      if(display)Figurines.block(stage);
      for(const b of galleryPane.querySelectorAll('.swatch')){
        const chosen=(b.dataset.item||b.dataset.skin)===chosenId;
        b.setAttribute('aria-pressed',String(chosen));
        if(chosen&&reveal&&!narrow())b.scrollIntoView({block:'nearest'});
      }
    }
    function tableCards(){
      const quick=(id,title,icon)=>'<button data-item="'+id+'" class="swatch tableRule">'+Art.icon(icon)+title+'</button>';
      return '<div class="tableRules">'+quick('auto','Как у доски','boards')+quick('quiet','Без декора','close')+'</div>'+
        Studio.environments.filter(t=>t.id!=='quiet').map(t=>
          '<button type="button" class="swatch landscapeCard" data-item="'+t.id+'" aria-label="'+t.name+'" title="'+t.note+'">'+
          '<img src="'+Studio.photo(t.id,true)+'" alt="" width="420" height="280" decoding="async">'+
          '<span class="placeName">'+t.name+'</span><span class="tableCheck">'+Art.icon('check')+'</span></button>').join('');
    }
    function drawCatalog(){
      dialog.dataset.tab=page;
      for(const b of find('.departments').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.tab===page));
      const info=page==='board'?'':page==='die'?'Нажмите на большой кубик, чтобы испытать его.':page==='table'?'':(page==='white'?'Армия белых':'Армия чёрных')+' · '+(locked.some(Boolean)?'вторая армия закреплена':'настройки для каждой стороны');
      const cards=page==='table'?tableCards():list().map((t,i)=>{
        if(page==='board')return (i===0?'<h3>Новинки <small>10</small></h3>':i===10?'<h3>Первая коллекция <small>10</small></h3>':'')+card(t);
        if(t===auto)return '<button class="swatch automatic" data-item="auto">'+Art.icon('boards')+'Как у доски</button>';
        if(sides.includes(page))return card(t);
        return '<button class="swatch artwork" data-item="'+t.id+'">'+Studio.model()+
          '<span class="caption"><span><b>'+t.name+'</b><small>'+t.note+tier(t)+'</small></span></span></button>';
      }).join('');
      galleryPane.innerHTML=(info?'<p class="catalogNote">'+info+'</p>':'')+cards;
      for(const b of galleryPane.querySelectorAll('.artwork')){
        Studio.color(b,b.dataset.item);
      }
      galleryPane.scrollTop=0;update();
      if(display)Figurines.watchCards(galleryPane);
    }
    function select(id,reveal=false){
      if(!list().some(t=>t.id===id))return;
      if(page==='board')draft=fromId(id);
      else {
        if(sides.includes(page)&&plain){plain=false;modelChoice=false;}
        config[page]=id;
      }
      update(reveal);
    }
    find('.departments').onclick=e=>{
      const tab=e.target.closest('button[data-tab]');
      if(!tab||tab.disabled)return;
      if(expanded)setExpanded(false);
      page=tab.dataset.tab;
      if(page==='table'||page==='die')models=sculpt=false;
      if(sculpt&&sides.includes(page))display?.show(undefined,sides.indexOf(page));
      drawCatalog();if(narrow())enterCatalog();
    };
    drawCatalog();
    if(narrow())enterCatalog();
    galleryPane.onclick=e=>{
      const item=e.target.closest('.swatch');
      if(!item)return;
      select(item.dataset.item||item.dataset.skin);enterPreview();
    };
    function shift(step){
      const items=list(),id=page==='board'?draft.id:sides.includes(page)&&plain?'empire':config[page];
      select(items[(items.findIndex(t=>t.id===id)+step+items.length)%items.length].id,true);
      if(expanded)positionTable();
    }
    find('.prevTheme').onclick=()=>shift(-1);
    find('.nextTheme').onclick=()=>shift(1);
    find('.viewChoice').onclick=e=>{
      const button=e.target.closest('button[data-view]');
      if(!button)return;
      models=button.dataset.view==='pieces';sculpt=button.dataset.view==='sculpt';
      if(sculpt&&sides.includes(page))display?.show(undefined,sides.indexOf(page));
      update();
    };
    find('.piecePairs').onclick=e=>{
      const tile=e.target.closest('button[data-type]');
      if(!tile||!display)return;
      models=false;sculpt=true;
      display.reset();display.show(tile.dataset.type,Number(tile.dataset.side));update();
      find('.turntable').focus({preventScroll:true});
    };
    find('.showDie').onclick=()=>{
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)find('.showDie .relicBody').animate([
        {transform:'rotateX(-22deg) rotateY(-32deg)'},{transform:'rotateX(338deg) rotateY(328deg)'}
      ],{duration:760,easing:'cubic-bezier(.15,.55,.3,1)'});
      sampleDie?.(config.die);
    };
    find('.classicChoice').onclick=e=>{
      const button=e.target.closest('button[data-style]');
      if(!button)return;
      modelChoice=plain=button.dataset.style==='classic';
      if(!plain)for(const key of sides)if(config[key]==='empire')config[key]='auto';
      sculpt=false;update();
      if(display)Figurines.watchCards(galleryPane);
    };
    find('.allThemes').onclick=enterCatalog;
    find('.toPreview').onclick=enterPreview;
    find('.cancelTheme').onclick=close;
    find('.saveTheme').onclick=()=>commit(options,draft,plain,config,modelChoice);
  }
  function useCustom(options){
    classic=false;
    options.setModels(true);
    apply(active);
    if(beforeRoom)saveRoomLook(options);
    else if(options.persist)try{localStorage.setItem(figureKey,'local');}catch{}
    options.change?.();
  }
  let installed=false;
  function init(options){
    if(!installed){Armies.install();installed=true;}
    let prior;
    classic=false;kit=defaults();
    if(options.persist)try{
      prior=localStorage.getItem(storage);classic=localStorage.getItem(figureKey)==='classic';
      const saved=JSON.parse(localStorage.getItem(cabinetKey))||{};
      for(const side of sides)if(fromId(saved[side]))kit[side]=saved[side];
      if(Studio.dice.some(t=>t.id===saved.die))kit.die=saved.die;
      if(Studio.environments.some(t=>t.id===saved.table))kit.table=saved.table;
    }catch{}
    apply(fromId(prior)||sets[0]);
    document.getElementById('forge').onclick=()=>picker(options);
    document.getElementById('boards').onclick=()=>browse(options);
    document.getElementById('materials').onclick=()=>browse(options,'die');
  }
  return {init,useCustom,crest,players,army,sets,prepareRoom,leaveRoom,setClassicView,die:()=>kit.die};
})();
