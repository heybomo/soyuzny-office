// Private device profile and local elimination bracket. No player names go to the server.
const Club=(()=>{
  'use strict';
  const titles=['Крестьянин','Дружинник','Боярин','Князь','Император'];
  const medals=[
    ['Бульбаш','Выиграйте взятием короля, двигая только пешки.'],
    ['Многоходовочник','Возьмите три фигуры за один бросок.'],
    ['Последний рубеж','Победите, когда у вас остался один король.'],
    ['Министр удачи','Выбросьте три тройки подряд за одну сторону.']
  ];
  const cameras=[['top','Сверху','Прямая доска'],['tilt','Объём','Лёгкий наклон'],['player','От игрока','За своей армией'],['arena','3D-арена','Свободный обзор']];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rounds=n=>n===2?'Финал':n===4?'Полуфинал':n===8?'Четвертьфинал':'1/8 финала';
  function draw(cup){
    let ids=cup.players.map((_,i)=>i),stage=0,offset=0;
    const groups=[];
    while(ids.length>1){
      const matches=[],next=[];
      for(let i=0;i<ids.length;i+=2){
        const index=offset+i/2,a=ids[i],b=ids[i+1],result=cup.results[index];
        const winner=result?[a,b][result.side]:undefined;
        matches.push({a,b,index,result,winner});next.push(winner);
      }
      groups.push({matches,name:rounds(ids.length),stage:stage++});offset+=matches.length;
      ids=next;
    }
    const current=groups.flatMap(r=>r.matches).find(m=>!m.result);
    return {groups,current,champion:ids[0]};
  }
  function archive(cup,date){
    const {groups,champion}=draw(cup);
    const matches=groups.flatMap(group=>group.matches.map(({a,b,result,winner})=>({
      round:group.name,white:cup.players[a].name,black:cup.players[b].name,won:cup.players[winner].name,
      takes:result.takes,turns:result.turns,resigned:result.resigned
    })));
    return {name:cup.players[champion].name,n:cup.players.length,date,matches};
  }
  function earned(history,side,g){
    const turns=history.filter(t=>t.side===side);
    const steps=turns.flatMap(t=>t.steps);
    return [!!g&&g.winner===side&&g.resigned===undefined&&steps.length>0&&steps.every(m=>m.man.t==='p'),
      turns.some(t=>t.steps.filter(m=>m.hit).length>=3),
      !!g&&g.winner===side&&g.b.filter(p=>p?.s===side).length===1,
      turns.some((t,i)=>i>=2&&[t,turns[i-1],turns[i-2]].every(p=>p.dice[0]===3))];
  }
  function create({modal,close,persist,slot,enter,suspend,soundOn,toggleSound,available}){
    const $=id=>document.getElementById(id);
    const key='shnardy.club.1.'+slot;
    const read=k=>{try{return persist?JSON.parse(localStorage.getItem(key+k)):null;}catch{return null;}};
    const store=(k,v)=>{if(persist)try{localStorage.setItem(key+k,JSON.stringify(v));if(k==='.score')globalThis.SoyuzSave?.changed();}catch{}};
    const prefs={camera:'top',quality:'high',models:true,turnAngle:0,cinema:true,voice:false,effects:true,...read('.settings')};
    if(!['eco','high','ultra'].includes(prefs.quality))prefs.quality='high';
    if(!cameras.some(([id])=>id===prefs.camera))prefs.camera='top';
    if(!Number.isFinite(prefs.turnAngle)||Math.abs(prefs.turnAngle)>180)prefs.turnAngle=0;
    const stats={games:0,wins:0,awards:[],recent:[],...read('.score')};
    let cup=read('.cup'),running=false,paused=false;
    if(cup&&(!Array.isArray(cup.players)||![4,8,16].includes(cup.players.length)||!Array.isArray(cup.results)))cup=null;
    const title=()=>titles[Math.min(4,stats.awards.length)];
    function setView(){
      document.documentElement.dataset.quality=prefs.quality;
      document.documentElement.dataset.camera=prefs.camera;
      document.documentElement.dataset.models=prefs.models?'solid':'flat';
      document.documentElement.dataset.turnAngle=String(prefs.turnAngle);
      document.documentElement.dataset.effects=prefs.effects?'on':'off';
    }
    function toast(text,style=''){
      let el=$('clubToast'+style);
      if(!el){
        el=document.createElement('div');el.className='clubToast '+style;el.id='clubToast'+style;el.setAttribute('role','status');
        document.body.append(el);
      }
      el.textContent=text;el.hidden=false;clearTimeout(el.timer);
      el.timer=setTimeout(()=>el.hidden=true,3200);
    }
    const speech={
      potato:'Картошка сама себя не защитит!',lucky:'Выпала тройка! Гуляем, братцы!',
      skip:'Стабильность требует пропустить ход.',queen:'Ферзь уехал в санаторий.',
      plan:'Это была многоходовочка!',castle:'Рокировка. Ладья за главного!',
      final:'Время финала! Сейчас всё решится.',champion:'Кубок нашёл своего чемпиона!',pawn:'Вот тебе и пешка!'
    };
    let commentary;
    function mute(){commentary?.pause();window.speechSynthesis?.cancel();}
    function speak(id){
      const text=speech[id];
      if(!prefs.voice||!soundOn()||document.hidden)return;
      if(!$('modal').open)toast(text,'phrase');
      mute();
      const clip=new Audio('voices/'+id+'.mp3?v=16');commentary=clip;clip.volume=.83;
      clip.play().catch(()=>{
        if(commentary!==clip||!prefs.voice||!soundOn())return;
        try{
          const voice=speechSynthesis.getVoices().find(v=>/^ru/i.test(v.lang));
          if(!voice)return;
          const line=new SpeechSynthesisUtterance(text);line.lang='ru-RU';line.voice=voice;
          speechSynthesis.speak(line);
        }catch{}
      });
    }
    function toggle(label,id,on,description=''){
      return '<label class="setting"><span>'+label+(description?'<small>'+description+'</small>':'')+'</span><input id="'+id+'" type="checkbox" '+(on?'checked':'')+'></label>';
    }
    function profile(){
      modal('Профиль','<div class="rankBadge">'+Art.icon('medal')+'<div><small>Звание на устройстве</small><h3>'+title()+'</h3></div><b>'+stats.awards.length+' / 4</b></div>'+
        '<p class="note">Завершено партий — '+stats.games+'. Побед — '+stats.wins+'. Вдвоём за доской награды общие.</p>'+
        '<button class="outline" id="career">Награды · '+Vault.summary()+'</button>'+
        '<h4>Звук и эффекты</h4><div class="settingGroup">'+toggle('Звук игры','musicOn',soundOn())+
        toggle('Комментатор','voiceOn',prefs.voice,'Русская озвучка и субтитры')+
        toggle('Эффекты','effectsOn',prefs.effects,'Искры, след кубика и частицы')+'</div>'+
        '<h4>Достижения</h4><p class="note">Каждая новая награда повышает звание.'+(stats.awards.length<4?' Следующее — '+titles[stats.awards.length+1]+'.':'')+'</p>'+
        medals.map(([name,desc],i)=>'<div class="award '+(stats.awards.includes(i)?'earned':'')+'">'+Art.icon(stats.awards.includes(i)?'check':'medal')+'<div><b>'+name+'</b><small>'+desc+'</small></div></div>').join('')+
        '<button class="action" id="doneProfile">К игре</button>','profile');
      $('career').onclick=()=>Vault.open();
      $('musicOn').onchange=e=>{toggleSound(e.target.checked);if(!soundOn())mute();};
      $('voiceOn').onchange=e=>{
        prefs.voice=e.target.checked;store('.settings',prefs);
        if(prefs.voice){
          if(!soundOn()){toggleSound(true);$('musicOn').checked=true;}
          speak('potato');
        }else mute();
      };
      $('effectsOn').onchange=e=>{prefs.effects=e.target.checked;store('.settings',prefs);setView();};
      $('doneProfile').onclick=close;
    }
    function setModels(enabled){
      prefs.models=enabled;
      if(!enabled&&prefs.camera==='arena')prefs.camera='top';
      store('.settings',prefs);setView();
    }
    function noArena(){
      prefs.camera='top';store('.settings',prefs);setView();
      toast('Для арены нужен WebGL. Включён вид сверху.');
    }
    function camera(){
      modal('Камера','<div class="cameraGrid">'+cameras.map(([key,name,detail])=>
        '<button data-camera-id="'+key+'" class="cameraCard" aria-pressed="'+(prefs.camera===key)+'"><span class="littleTable">'+
        ['r','q','n'].map(t=>Art.piece({t,s:0})).join('')+'</span><b>'+name+'</b><small>'+detail+'</small></button>').join('')+'</div>'+
        '<p class="note">На 3D-арене используются объёмные фигуры. Тяните за доску для поворота, меняйте масштаб колесом или двумя пальцами.</p>'+
        '<h4>Качество графики</h4><div class="detailLevel">'+[['eco','Эко'],['high','Высокое'],['ultra','Ультра']].map(([key,name])=>
          '<button data-quality-id="'+key+'" aria-pressed="'+(prefs.quality===key)+'">'+name+'</button>').join('')+'</div>'+
        '<div class="turnSetting"'+(prefs.models?'':' hidden')+'><label for="armyTurn">Поворот фигур</label>'+
        '<output for="armyTurn" id="turnRead">'+prefs.turnAngle+'°</output>'+
        '<input type="range" min="-180" max="180" step="3" id="armyTurn" value="'+prefs.turnAngle+'">'+
        '<button class="outline" id="straight">Сбросить</button></div>'+
        toggle('Кинематографические взятия','filmOn',prefs.cinema,'Приближение камеры и замедление при взятии короля')+
        '<p class="note">Кнопка «Разворот» меняет сторону обзора. Наклон сохраняется.</p>'+
        '<button class="action" id="doneCamera">К игре</button>','cameraDialog');
      for(const b of $('modalBody').querySelectorAll('[data-camera-id]'))b.onclick=()=>{
        prefs.camera=b.dataset.cameraId;if(prefs.camera==='arena')prefs.models=true;store('.settings',prefs);setView();close();
      };
      for(const b of $('modalBody').querySelectorAll('[data-quality-id]'))b.onclick=()=>{
        prefs.quality=b.dataset.qualityId;
        for(const row of b.parentNode.children)row.setAttribute('aria-pressed',String(row===b));
        store('.settings',prefs);setView();Figurines.block($('modalBody'));
      };
      const pose=()=>{
        prefs.turnAngle=Number($('armyTurn').value);
        $('turnRead').textContent=prefs.turnAngle+'°';
        setView();Figurines.block($('modalBody'));
      };
      let refresh=0;
      $('armyTurn').oninput=()=>{if(!refresh)refresh=requestAnimationFrame(()=>{refresh=0;if($('armyTurn'))pose();});};
      $('armyTurn').onchange=()=>{pose();store('.settings',prefs);};
      $('straight').onclick=()=>{$('armyTurn').value='0';pose();store('.settings',prefs);};
      $('filmOn').onchange=e=>{prefs.cinema=e.target.checked;store('.settings',prefs);};
      $('doneCamera').onclick=close;
    }
    function gain(i){
      if(stats.awards.includes(i))return;
      stats.awards.push(i);store('.score',stats);
      toast('Награда «'+medals[i][0]+'» · '+title());
    }
    function check(g,logs,side){
      const record=Game.record(g),eligible=side===null||side===g.side;
      if(!eligible)return;
      const dice=[...logs.slice(-4),record].filter(t=>t.side===g.side);
      const unlocked=earned(dice,g.side,null);
      if(unlocked[1])gain(1);
      if(unlocked[3])gain(3);
    }
    function finish(g,logs,side,matchId){
      if(g.winner===null||stats.recent.includes(matchId))return;
      const all=g.dice.length?logs.concat(Game.record(g)):logs;
      const won=side===null||g.winner===side;
      stats.games++;if(won)stats.wins++;
      stats.recent=[matchId,...stats.recent].slice(0,128);
      for(const s of side===null?[0,1]:[side])earned(all,s,g).forEach((ok,i)=>{if(ok)gain(i);});
      store('.score',stats);
    }
    const setFor=p=>Livery.sets.find(t=>t.id===p.army)||Livery.sets[0];
    const player=(i,extra='')=>i===undefined?'<span class="entrant waiting">Определится позже</span>':
      '<span class="entrant '+extra+'">'+Livery.crest(setFor(cup.players[i]))+'<b>'+esc(cup.players[i].name)+'</b></span>';
    function arrange(n=4,names=[],armies=[],mode='classic'){
      const rows=Array.from({length:n},(_,i)=>{
        const id=armies[i]||Livery.sets[(i*7+10)%20].id;
        return '<div class="entry"><span>'+(i+1)+'</span><input aria-label="Игрок '+(i+1)+'" maxlength="20" value="'+esc(names[i]??('Игрок '+(i+1)))+'">'+
          '<span class="badgePick">'+Livery.crest(setFor({army:id}))+'</span><select aria-label="Герб и армия игрока '+(i+1)+'">'+Livery.sets.map(t=>'<option value="'+t.id+'" '+(t.id===id?'selected':'')+'>'+t.name+'</option>').join('')+'</select></div>';
      }).join('');
      modal('Новый турнир','<p>Игра на одном устройстве до первого поражения. В каждой паре первый игрок ходит белыми.</p>'+
        '<div class="subrow" id="cupSize">'+[4,8,16].map(k=>'<button class="'+(k===n?'selected':'')+'" data-size="'+k+'">'+k+' чел.</button>').join('')+'</div>'+
        '<label class="cupMode">Режим<select id="cupRules">'+Object.entries(Game.labels).filter(([id])=>id!=='last').map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')+'</select></label>'+
        '<h4>Игроки, гербы и армии</h4><div id="entries">'+rows+'</div><p class="note" id="entryError" role="status">'+
        (cup?'Новая сетка заменит предыдущую. Итоги прошлых турниров останутся в истории.':'Обычная партия сохранится отдельно.')+'</p>'+
        '<button class="action" id="seedCup">Создать сетку</button>'+(cup?'<button class="outline" id="toCup">Назад</button>':''),'cupSetup');
      $('cupRules').value=mode;
      const entries=[...$('entries').children];
      const readPlayers=()=>entries.map(row=>({name:row.querySelector('input').value.trim(),army:row.querySelector('select').value}));
      for(const row of entries)row.querySelector('select').onchange=e=>row.querySelector('.badgePick').innerHTML=Livery.crest(setFor({army:e.target.value}));
      $('cupSize').onclick=e=>{
        const size=Number(e.target.closest('button')?.dataset.size);
        if(!size||n===size)return;
        const list=readPlayers();arrange(size,list.map(p=>p.name),list.map(p=>p.army),$('cupRules').value);
      };
      if($('toCup'))$('toCup').onclick=showCup;
      $('seedCup').onclick=()=>{
        const players=readPlayers();
        if(players.some(p=>!p.name)||new Set(players.map(p=>p.name.toLowerCase())).size!==n){
          $('entryError').textContent='У каждого участника должно быть своё имя.';return;
        }
        cup={id:Date.now(),players,mode:$('cupRules').value,results:[],board:null};
        store('.cup',cup);showCup();
      };
    }
    function recordLine(h){
      return '<details class="cupPast"><summary>'+esc(h.name)+' · '+h.n+' игроков · '+esc(h.date)+'</summary>'+
        (h.matches||[]).map(m=>'<div class="cupRec"><span>'+esc(m.round)+'</span><b>'+esc(m.white)+' — '+esc(m.black)+'</b>'+
        '<span>Победа · '+esc(m.won)+'</span><small>Взято '+esc(m.takes.join(' – '))+' · Бросков '+Number(m.turns)+' · '+(m.resigned?'Сдача':'Король взят')+'</small></div>').join('')+
        '</details>';
    }
    function showCup(){
      if(!available()){
        modal('Турнир','<p>Турнир проходит за одной доской. Для участия вернитесь к локальной партии.</p><button id="leaveClub" class="outline">Закрыть</button>');
        $('leaveClub').onclick=close;return;
      }
      if(!cup){arrange();return;}
      const {groups,current,champion}=draw(cup),played=cup.results.length;
      const history=read('.archive')||[];
      const championView=champion!==undefined;
      if(championView&&paused)speak('champion');
      const winning=championView?'<div class="champion">'+Art.icon('cup')+'<h3>Чемпион турнира</h3>'+player(champion)+'</div>':'';
      const next=current?'<div class="nextPair"><div>'+player(current.a)+'<span>против</span>'+player(current.b)+'</div>'+
        '<button class="action" id="playCup">'+(cup.board?'Продолжить матч':'Начать матч')+'</button></div>':'';
      const columns=groups.map(r=>'<section><h4>'+r.name+'</h4>'+r.matches.map(m=>'<div class="cupPair '+(m===current?'now':'')+'"><div>'+
        player(m.a,m.result?.side===0?'victor':'')+player(m.b,m.result?.side===1?'victor':'')+
        (m.result?'<small>'+m.result.turns+' бр. · '+m.result.takes.join(' – ')+' · '+(m.result.resigned?'сдача':'король взят')+'</small>':'')+
        '</div></div>').join('')+'</section>').join('');
      modal('Турнир · '+cup.players.length+' игроков',winning+next+'<p class="note">'+Game.labels[cup.mode]+
        ' · Сыграно '+played+' из '+(cup.players.length-1)+' · В сетке указан счёт взятий</p>'+
        '<div class="bracket">'+columns+'</div>'+
        (history.length?'<h4>История турниров</h4>'+history.map(recordLine).join(''):'')+
        '<div class="clubActions"><button class="outline" id="newCup">Новый турнир</button><button class="outline" id="leaveClub">'+(running?'К обычной партии':'Закрыть')+'</button></div>','bracketDialog');
      if(current){
        $('playCup').onclick=()=>{
          if(current.index===cup.players.length-2&&!cup.board)speak('final');
          if(!running){
            if(!available())return;
            const state=cup.board?Game.replay(cup.board):{g:Game.initial(cup.mode),logs:[],undo:[]};
            running=true;
            enter(state,[current.a,current.b].map(i=>setFor(cup.players[i]).id));
          }else if(!paused)close();
          else{
            paused=false;
            enter({g:Game.initial(cup.mode),logs:[],undo:[]},[current.a,current.b].map(i=>setFor(cup.players[i]).id));
          }
        };
        const bracket=$('modalBody').querySelector('.bracket'),now=bracket.querySelector('.now');
        bracket.scrollLeft=now.offsetLeft-6;bracket.scrollTop=now.offsetTop-46;
      }
      $('leaveClub').onclick=()=>{if(running)leave();close();};
      $('newCup').onclick=()=>{if(running)leave();arrange();};
    }
    function leave(){running=paused=false;suspend();Livery.players();}
    function save(g,logs,board){
      if(!running||paused)return;
      cup.board=board;
      if(g.winner!==null){
        cup.results.push({side:g.winner,turns:logs.length+Number(!!g.dice.length),takes:[g.captured[1].length,g.captured[0].length],resigned:g.resigned!==undefined});
        cup.board=null;paused=true;
        const {champion}=draw(cup);
        if(champion!==undefined){
          const history=read('.archive')||[];
          store('.archive',[archive(cup,new Date().toLocaleDateString('ru-RU')),...history].slice(0,12));
        }
      }
      store('.cup',cup);
    }
    function match(){
      if(!running)return null;
      const {groups}=draw(cup),index=cup.results.length-Number(paused);
      const group=groups.find(g=>g.matches.some(m=>m.index===index));
      const {a,b}=group.matches.find(m=>m.index===index);
      return {id:cup.id+'-'+index,name:group.name,names:[cup.players[a].name,cup.players[b].name]};
    }
    setView();
    $('camera').onclick=camera;$('profile').onclick=profile;$('league').onclick=showCup;$('cupMatch').onclick=showCup;
    return {noArena,setModels,save,showCup,match,check,finish,speak,mute,prefs,active:()=>running};
  }
  return {create,draw,earned,archive};
})();
