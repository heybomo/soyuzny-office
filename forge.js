// Local workshop. Each side owns a snapshot, so editing a saved template
// can never alter an opponent, a locked team, or the other side's assignment.
const Forge=(()=>{
  'use strict';
  const types='prnbqk',cache=new Map();
  const materials={native:'Родной материал',ivory:'Фарфор',steel:'Полированная сталь',bronze:'Бронза',wood:'Матовое дерево'};
  const patterns={diamonds:'Ромбы',ribs:'Рифление',pearls:'Жемчуг',plain:'Гладкий'};
  const crests={union:'Союз',star:'Звезда',crown:'Корона',crystal:'Кристалл',none:'Без герба'};
  const feet={classic:'Монета',octagon:'Восемь граней',steps:'Ступени'};
  const colors=['#ffc25b','#eb4053','#21c2c6','#4c8aff','#be79ff','#35c67e'];
  const hex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
  const number=(x,a,b)=>Math.max(a,Math.min(x,b));
  const palette=value=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255);
  const valid=id=>Livery.sets.some(t=>t.id===id);
  const empty=()=>({list:[],sides:[null,null]});
  let hooks={},library=empty(),key='';
  const editable=s=>!hooks.canEdit||hooks.canEdit(s);
  function fresh(s){
    const id=Livery.army(s);
    return {name:'',ranks:Array(6).fill(valid(id)?id:'empire'),material:'native',
      color:colors[0],pattern:'diamonds',crest:'union',foot:'classic'};
  }
  function clean(v){
    if(!v||typeof v.name!=='string'||!v.name.trim()||!Array.isArray(v.ranks)||v.ranks.length!==6||
       !v.ranks.every(valid)||!hex(v.color)||!Object.hasOwn(materials,v.material)||
       !Object.hasOwn(patterns,v.pattern)||!Object.hasOwn(crests,v.crest)||!Object.hasOwn(feet,v.foot))return null;
    return {name:v.name.trim().slice(0,32),ranks:[...v.ranks],color:v.color,
      material:v.material,pattern:v.pattern,crest:v.crest,foot:v.foot};
  }
  function init(options){
    hooks=options;library=empty();clearCache();
    key='shnardy.forge.1.'+(options.slot||'main');
    if(options.persist)try{
      const data=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(data?.list))library.list=data.list.map(clean).filter(Boolean);
      if(Array.isArray(data?.sides))library.sides=[0,1].map(s=>clean(data.sides[s]));
    }catch{}
  }
  function write(){
    if(!hooks.persist)return false;
    try{localStorage.setItem(key,JSON.stringify(library));return true;}catch{return false;}
  }
  function reward(){
    const a=typeof Vault!=='undefined'?Vault.equipped?.():null;
    return a&&hex(a.accent)&&Number.isFinite(a.gloss)?a:null;
  }
  function pedestal(m,t,s,cfg,prize){
    const accent=[prize?.accent||cfg.color,prize?.gloss??.87],base=[s?'#202237':'#fff2d6',.59];
    const enamel=[s?'#120f18':'#292339',.61],r=t==='p'?.291:t==='b'?.309:.337;
    const n=cfg.foot==='octagon'?8:28;
    const profile=cfg.foot==='steps'?[[0,r],[.035,r],[.043,r-.021],[.068,r-.021],
      [.069,r-.006],[.128,r-.006],[.134,r-.026],[.175,r-.04]]:
      [[0,r-.021],[.023,r],[.119,r],[.142,r-.013],[.176,r-.049]];
    m.lathe(base,profile,n);
    m.lathe(accent,[[.016,r],[.023,r+.006],[.039,r+.006],[.046,r]],n);
    m.lathe(accent,[[.131,r-.01],[.137,r+.003],[.15,r-.008],[.159,r-.018]],n);
    const count=cfg.foot==='octagon'?8:16;
    for(let i=0;i<count&&cfg.pattern!=='plain';i++){
      if(!i&&cfg.crest!=='none')continue;
      m.turn(i*2*Math.PI/count,()=>{
        if(cfg.pattern==='diamonds')m.prism(accent,[[0,.127],[.041,.087],[0,.047],[-.041,.087]],r-.006,.025,.005);
        if(cfg.pattern==='ribs')m.box(accent,0,.088,r-.002,.027,.077,.022,.005,0,0,.28);
        if(cfg.pattern==='pearls')m.ball(accent,0,.087,r-.007,.035,.035,.027,8);
      });
    }
    if(cfg.crest==='none')return;
    m.rod(accent,0,.088,r-.023,0,.088,r+.015,.086,.084,24);
    m.rod(enamel,0,.088,r+.014,0,.088,r+.022,.071,.071,24);
    const arc=(a,b,r,len)=>Array.from({length:len},(_,i)=>{
      const u=a+(b-a)*i/(len-1);return [r*Math.cos(u),r*Math.sin(u)];
    });
    const path={
      union:arc(.34,Math.PI*2-.34,1,16).concat(arc(Math.PI*2-.34,.34,.43,14)),
      crystal:[[0,1],[.78,0],[0,-1],[-.78,0]],
      star:Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?.46:1;return [Math.sin(a)*r,Math.cos(a)*r];}),
      crown:[[-1,.61],[-.52,.1],[0,.85],[.52,.1],[1,.61],[.72,-.63],[-.72,-.63]]
    }[cfg.crest];
    m.prism(accent,path.map(([x,y])=>[.059*x,.088+.059*y]),r+.026,.011,.002);
  }
  // Each achievement adds a sculpted collar. Preserve the silhouette of the
  // chosen army, including the workshop's custom pedestal and family crest.
  function regalia(m,t,s,prize){
    const metal=[prize.accent,prize.gloss],trim=[s?'#f8cb74':'#ffedd0',.92];
    const radius=({p:.257,r:.316,n:.288,b:.273,q:.295,k:.303})[t];
    m.lathe(metal,[[.158,radius-.019],[.169,radius+.013],[.189,radius+.004],[.214,radius-.04],[.216,.083]],28);
    m.ring(trim,.173,radius+.008,.008,28);
    const facets={bronze:12,jade:8,moon:10,garnet:6,opal:7,amethyst:9}[prize.id]||8;
    for(let i=0;i<facets;i++)m.turn(Math.PI*2*i/facets,()=>{
      const z=radius-.017;
      if(prize.id==='moon'){
        m.ball(metal,0,.209,z,.042,.044,.035,10);
        m.ball(trim,0,.215,z+.024,.022,.022,.017,8);
      }else if(prize.id==='jade'){
        m.prism(metal,[[0,.184],[-.066,.236],[-.03,.257],[.048,.216]],z,.039,.004);
      }else if(prize.id==='garnet'){
        m.prism(trim,[[-.072,.19],[-.077,.281],[0,.232],[.077,.281],[.072,.19]],z,.032,.006);
        m.ball(metal,0,.219,z+.021,.04,.038,.03,10);
      }else if(prize.id==='amethyst'||prize.id==='opal'){
        const h=prize.id==='opal'?.305:.259+.047*(i%2);
        m.rod(metal,0,.185,z,0,.231,z+.02,.029,.048,6);
        m.rod(metal,0,.231,z+.02,0,h,z+.032,.048,.002,6);
        if(prize.id==='opal')m.ball(trim,0,.228,z+.056,.017,.024,.016,8);
      }else m.box(metal,0,.196,z,.064,.045,.045,.006,0,0,.24);
    });
  }
  function sculpt(id,t,s,cfg,prize,bank){
    const stamp=JSON.stringify([id,t,s,cfg?.material,cfg?.color,cfg?.pattern,cfg?.crest,cfg?.foot,prize?.id,prize?.accent,prize?.gloss]);
    if(bank.has(stamp))return bank.get(stamp);
    const raw=Mesh3D();
    if(id==='ice')IceModels(raw,t,s);else RoyalModels(raw,t,s,id);
    const original=raw.finish();
    const m=Mesh3D();
    if(cfg)pedestal(m,t,s,cfg,prize);
    else{
      const r=id==='ice'?(t==='p'?.285:t==='r'?.329:.313):({p:.249,n:.304,b:.274,r:.314,q:.31,k:.329}[t]);
      m.ring([prize.accent,prize.gloss],.037,r,.013,32);
    }
    if(prize)regalia(m,t,s,prize);
    const foot=m.finish(),out=new Float32Array(original.length+foot.length);
    out.set(foot);let length=foot.length,height=0;
    const coat={
      ivory:['#fff9e4','#263764',.85],steel:['#deecff','#354451',.96],
      bronze:['#ffda9d','#6d3823',.78],wood:['#efc892','#532d25',.09]
    }[cfg?.material];
    const tint=coat&&palette(coat[s]),accent=palette(prize?.accent||cfg.color);
    for(let i=0;i<original.length;i+=30){
      // Drop the original pedestal without clipping the sculpted upper body.
      if(cfg&&Math.max(original[i+1],original[i+11],original[i+21])<=.171)continue;
      for(let j=i;j<i+30;j+=10){
        const y=original[j+1];height=Math.max(height,y);
        for(let k=0;k<6;k++)out[length++]=original[j+k];
        const gloss=original[j+9],enamel=gloss>=.86;
        const lit=original[j+6]*.3+original[j+7]*.56+original[j+8]*.14;
        for(let k=0;k<3;k++){
          let value=original[j+6+k];
          if(enamel)value=value*.28+accent[k]*.72;
          else if(tint&&(s?lit<.52:lit>.56))value=value*.22+tint[k]*.78;
          out[length++]=value;
        }
        out[length++]=number(prize?prize.gloss:enamel?.88:coat?.[2]??gloss,0,1);
      }
    }
    const mesh={id:'forge:'+stamp,data:out.slice(0,length),height};
    if(bank.size>=30)bank.delete(bank.keys().next().value);
    bank.set(stamp,mesh);return mesh;
  }
  function clearCache(){cache.clear();}
  function resolve(id,t,s){
    if(!editable(s)||!types.includes(t)||globalThis.document?.documentElement?.dataset.figures==='classic')return id;
    const cfg=library.sides[s],prize=reward();
    if(!cfg&&!prize)return id;
    return sculpt(cfg?.ranks[types.indexOf(t)]||id,t,s,cfg,prize,cache);
  }
  function options(list){
    return Object.entries(list).map(([v,name])=>'<option value="'+v+'">'+name+'</option>').join('');
  }
  function open(){
    const {modal,close,refresh}=hooks;
    if(!editable(0)&&!editable(1)){
      modal('Мастерская','<p>Обе армии закреплены до конца этой партии.</p>');
      return;
    }
    const drafts=[0,1].map(s=>clean(library.sides[s])||fresh(s));
    let side=editable(0)?0:1,index=2,angle=19,elevation=19,drag=null,frame=0,all=true;
    const bank=new Map();
    const select=(name,label,opts)=>'<label>'+label+'<select data-f="'+name+'">'+options(opts)+'</select></label>';
    modal('Мастерская армий',
      '<div class="forgeTop"><div role="group" aria-label="Сторона">'+[0,1].map(s=>
        '<button data-forge-side="'+s+'" '+(editable(s)?'':'disabled')+'>'+Game.sides[s]+'</button>').join('')+'</div>'+
        '<select data-f="library" aria-label="Сохранённые наборы"></select></div>'+
      '<div class="forgeWorkspace"><section class="forgeStudio"><div class="forgeModel">'+
        '<canvas tabindex="0" aria-label="Повернуть фигуру мышью, пальцем или стрелками"></canvas>'+
        '<button data-f="reset" title="Вернуть ракурс" aria-label="Вернуть ракурс">'+Art.icon('undo')+'</button>'+
        '<small>Тяните для поворота</small></div>'+
        '<div class="forgeRow" role="group" aria-label="Выберите фигуру">'+Array.from(types,(t,i)=>
          '<button data-rank="'+i+'" title="'+Game.typeNames[t]+'" aria-label="'+Game.typeNames[t]+'"><canvas aria-hidden="true"></canvas></button>').join('')+'</div>'+
        '</section><section class="forgeFields"><label class="forgeWide">Название набора<input data-f="name" type="text" autocomplete="off" placeholder="Моя армия" maxlength="32"></label>'+
        '<div class="forgeWide forgeSource"><label><span data-f="rank"></span><select data-f="theme">'+Livery.sets.map(t=>
          '<option value="'+t.id+'">'+t.name+'</option>').join('')+'</select></label><button data-f="whole" title="Выбрать эту тему для всех фигур">Для всех</button></div>'+
        select('material','Материал',materials)+select('foot','Основание',feet)+select('pattern','Узор',patterns)+select('crest','Герб',crests)+
        '<div class="forgeWide"><label for="forgeColor">Цвет отделки</label><div class="forgeColors">'+colors.map((c,i)=>
        '<button data-paint="'+c+'" style="--paint:'+c+'" aria-label="'+['Золото','Коралл','Бирюза','Синий','Сирень','Изумруд'][i]+'"></button>').join('')+
        '<input id="forgeColor" data-f="color" type="color" title="Свой цвет" aria-label="Свой цвет"></div></div></section></div>'+
      '<div class="forgeBottom"><div role="status" aria-live="polite"></div><button data-f="off">Снять</button>'+
      '<button data-f="save">Сохранить</button><button class="action" data-f="apply">Применить</button></div>','forge');
    const host=document.querySelector('dialog.forge'),q=n=>host.querySelector('[data-f="'+n+'"]');
    const buttons=host.querySelectorAll('[data-rank]'),teams=host.querySelectorAll('[data-forge-side]');
    const report=host.querySelector('[role=status]'),spin=host.querySelector('.forgeModel canvas');
    const current=()=>drafts[side];
    const preview=(i,t=types[i])=>sculpt(current().ranks[i],t,side,current(),reward(),bank);
    function draw(){
      frame=0;if(!host.open||!spin.isConnected)return;
      if(all)for(let i=0;i<6;i++)Sculpt3D.draw(buttons[i].querySelector('canvas'),preview(i),types[i],side,15,20,128);
      all=false;
      Sculpt3D.draw(spin,preview(index),types[index],side,angle,elevation,drag?320:520,true);
    }
    function queue(redraw=false){
      all=all||redraw;if(!frame)frame=requestAnimationFrame(draw);
    }
    function selectRank(){
      for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.rank)===index));
      q('rank').textContent=Game.typeNames[types[index]]+' · тема';
      q('theme').value=current().ranks[index];queue();
    }
    function show(){
      const cfg=current();
      for(const team of teams)team.setAttribute('aria-pressed',String(Number(team.dataset.forgeSide)===side));
      const menu=q('library');menu.replaceChildren(new Option('Новый набор',''));
      for(const [i,v] of library.list.entries())menu.add(new Option(v.name,String(i)));
      const saved=library.list.findIndex(x=>x.name===cfg.name);
      menu.value=saved<0?'':String(saved);
      for(const k of ['name','color','material','foot','pattern','crest'])q(k).value=cfg[k];
      q('off').disabled=!library.sides[side];q('apply').textContent='Применить';
      q('apply').title='Применить набор к выбранной стороне';
      report.textContent=library.sides[side]?'На доске · '+library.sides[side].name:'На доске · стандартные фигуры';
      selectRank();updateColors();queue(true);
    }
    function updateColors(){
      for(const b of host.querySelectorAll('[data-paint]'))b.setAttribute('aria-pressed',String(b.dataset.paint===current().color));
    }
    for(const b of teams)b.onclick=()=>{side=Number(b.dataset.forgeSide);show();};
    for(const b of buttons)b.onclick=()=>{index=Number(b.dataset.rank);selectRank();};
    for(const b of host.querySelectorAll('[data-paint]'))b.onclick=()=>{
      q('color').value=current().color=b.dataset.paint;updateColors();queue(true);
    };
    q('library').onchange=e=>{
      drafts[side]=clean(library.list[e.target.value])||fresh(side);show();
    };
    q('name').oninput=e=>{current().name=e.target.value;};
    q('theme').onchange=e=>{current().ranks[index]=e.target.value;queue(true);};
    q('whole').onclick=()=>{current().ranks.fill(q('theme').value);queue(true);};
    for(const n of ['material','foot','pattern','crest','color'])q(n).oninput=e=>{
      current()[n]=e.target.value;updateColors();queue(true);
    };
    const reset=()=>{angle=19;elevation=19;queue();};
    q('reset').onclick=reset;
    spin.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      spin.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    spin.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const k=260/Math.max(150,spin.clientWidth);
      angle=(angle+(e.clientX-drag.x)*k)%360;elevation=number(elevation+(e.clientY-drag.y)*k*.5,-8,68);
      drag.x=e.clientX;drag.y=e.clientY;queue();
    };
    spin.onlostpointercapture=spin.onpointerup=spin.onpointercancel=e=>{if(e.pointerId===drag?.id){drag=null;queue();}};
    spin.onkeydown=e=>{
      if(e.key==='Home')reset();
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();angle+=e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0;
      elevation=number(elevation+(e.key==='ArrowDown'?-8:e.key==='ArrowUp'?8:0),-8,68);queue();
    };
    function change(enabled){
      if(!editable(side))return;
      if(enabled&&!save())return;
      library.sides[side]=enabled?clean(current()):null;
      if(enabled)hooks.useModels?.();
      write();clearCache();close();refresh?.();
    }
    function save(){
      const cfg=current();
      if(!cfg.name.trim()){
        let n=1;
        while(library.list.some(v=>v.name==='Набор '+n))n++;
        cfg.name='Набор '+n;
      }
      const record=clean(cfg);if(!record)return false;
      const index=library.list.findIndex(v=>v.name===record.name);
      library.list[index<0?library.list.length:index]=record;cfg.name=record.name;
      const stored=write();show();
      report.textContent=stored?'Сохранено · '+record.name:'Сохранено до перезагрузки';
      return true;
    }
    q('save').onclick=save;q('apply').onclick=()=>change(true);q('off').onclick=()=>change(false);
    show();
  }
  return {init,open,resolve,clearCache};
})();
