// Random for each Moscow day, reproducible when a viewer jumps to a scene.
// This is an independent track, with no writes to the bulletin or recording clocks.
window.OfficeEvents=(()=>{
  'use strict';
  const stories=[
    {id:'leak',title:'Протечка',x:8,y:8,beats:[
      ['С потолка капает прямо на план выпуска','План уходит в плавание!','Спасаю распечатки!'],
      ['Коллеги спасают бумаги и собирают воду','Папки уже в сухом месте.','Ведро в кадр не попадает?'],
      ['Пол сухой, все заметки спасены','Ни строчки не смыло!','Ведро уходит на рекламу.']]},
    {id:'blast',title:'Взрыв принтера',x:9,y:7,beats:[
      ['Принтер хлопнул и рассыпал все листы','Салют из титров!','Где последняя страница?'],
      ['Печатают дубль и собирают листы по порядку','Копия уже в аппаратной.','Номер три нашёлся в фикусе!'],
      ['Порядок сюжетов восстановлен','Листы собраны!','И ни одного повтора.']]},
    {id:'fire',title:'Пожар',x:8,y:3,beats:[
      ['В корзине дымится старый сценарий','Вот это горячая тема!','Увожу коллег из кабинета.'],
      ['Помощь на месте, редакция на резерве','Все на связи.','Работаем со второй копией.'],
      ['Огонь погас, работа продолжается','Корзину заменили.','Всё по графику!']]},
    {id:'outbreak',title:'Эпидемия икоты',x:13,y:8,beats:[
      ['Из гримёрной доносится дружное «ик!»','Прове… ик… рка!','Кто запустил эхо?'],
      ['На подхвате коллеги с запасным микрофоном','Подменю на минуту.','Второй микрофон готов!'],
      ['Икота прошла, звук снова чистый','Раз, два, три. Без ик!','Звук отличный!']]}
  ];
  let lastDay,events;
  function schedule(day){
    if(events&&day===lastDay)return events;
    let state=(day^0x191ecae9)>>>0;
    function draw(range){
      state^=state<<13;state^=state>>>17;state^=state<<5;
      return (state>>>0)%range
    }
    const bag=stories.slice();
    events=[[696,9],[771,6],[825,24],[998,34]].map(([base,jitter])=>{
      const start=base+draw(jitter);
      return {...bag.splice(draw(bag.length),1)[0],start,duration:16,day}
    });
    lastDay=day;
    return events
  }
  function at(minute,day){
    const e=schedule(day).find(e=>minute>=e.start&&minute<e.start+e.duration);
    if(!e)return null;
    const progress=(minute-e.start)/e.duration,k=progress<.18?0:progress<.8?1:2;
    const [detail,...lines]=e.beats[k];
    return {...e,stage:['alarm','action','victory'][k],progress,detail,lines}
  }
  // In campaign the player must retain access to every quest giver.
  function support({path,walk,say,project}){
    let team=[],current;
    function update(event,dt,rate){
      if(!event){team=[];current=null;return}
      if(event.id!==current?.id){
        team=['operator','producer'].map((look,i)=>{
          const a={id:'support'+i,team:'support',name:['Лёня','Марта'][i],role:'Дежурная группа',look,x:10+i,y:6,dx:1,dy:1};
          const target={x:event.x+(i?1:-1),y:event.y};
          a.route=path(a,target);
          return a
        })
      }
      team.forEach((a,i)=>{
        if(current?.stage!==event.stage||event.id!==current?.id)say(a,event.lines[i],3);
        walk(a,dt,3.8*rate);
        if(!a.moving)[a.dx,a.dy]=project(event.x-a.x,event.y-a.y);
        a.activity=a.moving?'walk':event.stage==='victory'?'talk':'work'
      });
      current=event
    }
    return {get team(){return team},update}
  }
  return {at,schedule,support}
})();
