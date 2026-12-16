import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const folder=new URL(existsSync(new URL('./office-demo.js',import.meta.url))?'./':'../dist/',import.meta.url);
const code=f=>readFileSync(new URL(f,folder),'utf8');
const sandbox={window:{}};
for(const file of ['office-roster.js','office-jobs.js','office-podcast.js','office-events.js','office-demo.js'])runInNewContext(code(file),sandbox);
sandbox.OfficeJobs=sandbox.window.OfficeJobs;
const podcasts=sandbox.window.OfficePodcast;
sandbox.OfficePodcast=podcasts;
sandbox.OfficeEvents=sandbox.window.OfficeEvents;
const programmes=[
  ['Факты на стол','Аббас Джума'],
  ['Политика','Георгий Асатрян'],
  ['История с Романом Гальпериным','Роман Гальперин'],
  ['Будем знакомы','Анна Миско']
];
assert.deepEqual(Array.from(podcasts.programs,p=>[p.name,p.presenter]),programmes);
const sets=['relief','relief','archive','cloth'];
assert.deepEqual(Array.from(podcasts.programs,p=>p.backdrop),sets);
const slots=[660,810,990], castBySlot=slots.map(()=>new Set()), guestIds=new Set();
const venues=['studio','studio','studio'];
assert.deepEqual(slots.map(podcasts.venue),venues);
assert.deepEqual(Array.from(podcasts.airings(20000),s=>s.venue),[...venues,'studio']);
assert(podcasts.inSet(2,3,'studio'));
assert(!podcasts.inSet(2,13,'studio'));
assert(!podcasts.inSet(8,8,'studio'));
const allowedCounts=[[1],[1],[0],[1,2]];
const observedCounts=programmes.map(()=>new Set());
// Use a fixed calendar sample so a short run's random draw cannot make this test flaky.
for(let day=20000;day<20028;day++){
  for(const [slot,at] of slots.entries()){
    const scene=podcasts.at(at,day);
    assert.equal(scene.i,(day*slots.length+slot)%programmes.length);
    assert.deepEqual([scene.name,scene.presenter],programmes[scene.i]);
    for(const offset of [-15,-5,0,59,60,64]){
      const viewed=podcasts.at(at+offset,day);
      assert.equal(viewed.venue,venues[slot]);
      assert.equal(viewed.backdrop,sets[scene.i]);
      assert.equal(viewed.phase==='recording',offset>=0&&offset<60)
    }
    const picks=Array.from(scene.cast);
    assert.equal(picks.length,scene.count);
    assert(allowedCounts[scene.i].includes(scene.count),scene.name+' guests on day '+day);
    observedCounts[scene.i].add(scene.count);
    assert.equal(new Set(picks).size,picks.length);
    assert.deepEqual(Array.from(podcasts.at(at+59,day).cast),picks);
    for(const i of picks)guestIds.add(i);
    if(picks.length)castBySlot[slot].add([...picks].sort().join(','));
  }
}
assert.deepEqual(observedCounts.map(set=>[...set].sort()),allowedCounts);
assert.deepEqual(guestIds,new Set([0,1,2,3,4,5]));
assert(castBySlot.every(options=>options.size>1));
const {OfficeDemo:Demo,OfficeRoster:roster}=sandbox.window;
assert.equal(roster.length,59);
assert.equal(new Set(roster.map(a=>a.name)).size,59);
assert.equal(new Set(roster.map(a=>a.dept)).size,10);
const lines=new Set(roster.flatMap(a=>['work','rush','live','after'].flatMap(s=>a[s])));
assert(lines.size>=476);
for(const a of roster){
  assert.deepEqual(Object.keys(a).sort(),['after','dept','live','look','name','role','rush','team','work']);
  assert(a.name&&a.name.includes(' '));assert(a.team&&a.role);
}
assert.equal(Demo.clock(Demo.moscow(Date.parse('2026-12-15T21:00:00Z'))),'00:00');
assert.equal(new Set(roster.map(a=>a.look)).size,59);
for(const [m,want] of [[0,'party'],[299,'party'],[300,'sleep'],[419,'sleep'],[420,'morning'],[599,'morning'],[600,'plan'],[651,'work'],[755,'rush'],[780,'live'],[790,'after'],[875,'rush'],[900,'live'],[910,'lunch'],[959,'lunch'],[960,'work'],[1115,'rush'],[1140,'live'],[1150,'after'],[1169,'after'],[1170,'party'],[1420,'party']]){
  assert.equal(Demo.stage(m)[0],want,'minute '+m)
}
const seats=Array.from({length:6},(_,i)=>({x:i%3,y:11+Math.floor(i/3)*3,dx:i%2?1:-1,mobile:false}));
const room=Demo.create(roster,{
  seats,
  free:(x,y)=>x>=0&&y>=0&&x<16&&y<16,
  project:(x,y)=>[x-y,x+y],
  path:(p,q)=>[q],walk(p){p.moving=false;const dest=p.route.shift();if(dest){p.x=dest.x;p.y=dest.y}}
},'00:00');
// Cross Friday, Saturday and Sunday at one simulated minute per tick.
const start=Math.floor(Demo.moscow(Date.parse('2026-12-17T21:00:00Z'))/1440);
room.seek(0,start);
room.tick(0);
const {visitors}=room.podcast;
assert.equal(visitors.length,6);
assert.equal(new Set(visitors.map(p=>p.name)).size,visitors.length);
assert.equal(new Set(visitors.map(p=>p.look)).size,visitors.length);
for(const [i,p] of visitors.entries()){
  assert.equal(p.look,'guest'+i);
  assert.equal(p.team,'guest');
  assert.match(p.dept,/вымышленный гость/i);
  assert(!room.staff.some(a=>a.name===p.name));
}
const historyHost=room.staff.find(a=>a.name===programmes[2][1]);
assert(historyHost);
const eventIds=['leak','blast','fire','outbreak'], stages=['alarm','action','victory'];
const days=Array.from({length:3},()=>({incidents:[],air:[],recorded:[],typists:new Set()}));
let currentIncident=null;
const rotation=[];
room.setRate(900);
const sessions=[],turns=new Set(),beds=new Map(),lengths=new Map();
for(let i=0;i<days.length*1440;i++){
  const {m,phase,edition,day,incident}=room.state();
  const daily=days[Math.floor(i/1440)];
  assert.equal(m,i%1440);
  assert.equal(day,start+Math.floor(i/1440));
  assert.equal(new Set(room.staff.map(a=>a.cell.key)).size,59);
  const {scene,guests,crew,host}=room.podcast;
  assert(guests.length<=2);
  const helpers=room.staff.filter(a=>a.response);
  const atPC=room.staff.filter(p=>p.seat);
  assert.equal(new Set(atPC.map(p=>p.seat)).size,atPC.length,'Desk shared at '+m);
  if(m<600||m>=1170||m>=900&&m<960)assert.equal(atPC.length,0);
  if(slots.includes(m))assert(atPC.length>0,'Desks empty during recording at '+m);
  for(const p of atPC){
    assert(!p.post&&!p.response&&!p.pastime);
    const kind=p.team==='montage'?'cut':p.team==='design'?'design':'text';
    assert.equal(p.screenKind,kind);
    if((phase==='rush'||phase==='live')&&(p.onDuty||p.news)){
      assert(!p.onCamera&&['montage','design','editor','reporter','social'].includes(p.team));
    }
    assert.deepEqual([p.cell.x,p.cell.y],[p.seat.x,p.seat.y]);
    if(p.activity!=='typing')continue;
    assert.equal(room.description(p),({cut:'Видеомонтаж',design:'Графика',text:'Текст'})[kind]+' · '+p.job.label);
    assert.deepEqual([p.x,p.y,p.dx,p.dy],[p.seat.x,p.seat.y,p.seat.dx,-1]);
    assert(!p.moving);
    daily.typists.add(p.id)
  }
  assert(!room.staff.some(p=>p.activity==='typing'&&!p.seat));
  if(incident===null){
    assert.equal(helpers.length,0,'released responders at '+m);
    currentIncident=null;
  }else{
    assert(incident&&eventIds.includes(incident.id),'unknown event at '+m);
    assert(stages.includes(incident.stage),'unknown stage at '+m);
    assert.equal(helpers.length,2,incident.id+' at '+m);
    for(const p of helpers){
      assert(!p.onDuty&&!p.post&&p!==host&&!crew.includes(p),'double booking '+p.name+' at '+m);
    }
    if(!currentIncident||currentIncident.id!==incident.id||currentIncident.day!==day){
      currentIncident={day,id:incident.id,sequence:[]};
      daily.incidents.push(currentIncident);
    }
    const sequence=currentIncident.sequence;
    if(sequence.at(-1)!==incident.stage)sequence.push(incident.stage);
  }
  if(scene){
    assert(!['rush','live','lunch'].includes(phase));
    assert.deepEqual([scene.name,scene.presenter],programmes[scene.i]);
    assert.equal(host.look,'presenter'+scene.i);
    if(scene.i===2){
      assert.equal(host,historyHost);
      assert.equal(guests.length,0,'History is a solo programme');
      assert.equal([...room.staff,...room.podcast.extras].filter(p=>p.name===historyHost.name||p.look==='presenter2').length,1);
    }else{
      assert(room.podcast.extras.includes(host));
    }
    assert(crew.every(p=>p.cell.x===p.post[0]&&p.cell.y===p.post[1]));
    assert(!room.staff.some(p=>!p.post&&podcasts.inSet(p.cell.x,p.cell.y,scene.venue)));
    assert(crew.every(p=>podcasts.inSet(...p.post,scene.venue)));
    if(scene.phase==='setup')assert.equal(guests.length,0);
    if(scene.phase==='arrival')assert.equal(guests.length,scene.count);
    if(scene.phase==='recording'){
      const key=day+'-'+scene.start;
      lengths.set(key,(lengths.get(key)||0)+1);
      assert.equal(scene.start+scene.minutes,m);
      assert.equal(guests.length,scene.count);
      assert.equal(scene.venue,'studio');
      assert.deepEqual([host.x,host.y],[2,3]);
      for(const [index,guest] of guests.entries())assert.deepEqual([guest.x,guest.y],[3-index,2]);
      assert(allowedCounts[scene.i].includes(guests.length),scene.name+' guests at '+m);
      if(scene.minutes===0){
        daily.recorded.push(scene.start);
        rotation.push(scene.i);
      }
      assert.equal(new Set(guests.map(g=>g.name)).size,guests.length);
      for(const [j,g] of guests.entries())assert.equal(g,visitors[scene.cast[j]]);
      assert(guests.every(g=>g.team==='guest'&&!room.staff.includes(g)));
      assert([host,...guests].every(p=>['speaking','podcast'].includes(p.activity)));
      assert.equal(new Set([host,...guests].map(p=>p.x+','+p.y)).size,guests.length+1)
    }
  }else assert.equal(guests.length,0);
  for(const a of room.staff){
    assert(a.activity);
    if(m===900)assert.equal(a.activity,a.onDuty?'live':'eat');
    if(m===935)assert.equal(a.activity,'eat');
    if(m>=600&&m<1170)assert(a.job.label&&a.job.prop&&a.job.place.length===2);
    if(m===330)assert.equal(a.activity,'sleep');
    if(m===419)beds.set(a.i,a.cell.key);
    if(m===420)assert.equal(a.cell.key,beds.get(a.i));
    if(phase==='party')assert(a.pastime&&a.activity!=='sleep');
    if(m===1200)turns.add(a.activity)
  }
  if(phase==='party'){
    assert.equal(room.staff.filter(a=>a.pastime==='dj').length,1);
    const cards=room.staff.filter(a=>a.pastime==='cards'),board=room.staff.filter(a=>a.pastime==='board');
    assert.equal(cards.length,6);
    assert.equal(board.length,5);
    assert(cards.every(a=>typeof a.hand==='string'&&a.hand&&a.tableLabel==='Покер · '+a.hand));
    assert(board.every(a=>a.die>=1&&a.die<=6&&a.tableLabel==='Настолка · бросок '+a.die));
    assert(room.staff.every(a=>!('points' in a)&&!('chips' in a)&&!('score' in a)));
  }
  assert.equal(room.acts.length,(m<300||m>=1320)&&m%60<15?2:0);
  if(phase==='live'&&edition.air===m){
    sessions.push(edition.rows);
    daily.air.push(m);
  }
  room.tick(1/15);
}
assert.equal(room.state().day,start+days.length);
assert.equal(room.state().m,0);
assert.equal(room.state().phase,'party');
assert.equal(room.state().speed,900);
assert.deepEqual(rotation,Array.from({length:days.length*slots.length},(_,i)=>(start*slots.length+i)%programmes.length));
for(const [i,daily] of days.entries()){
  assert.equal(daily.typists.size,roster.length,'Every colleague used a computer on day '+i);
  assert.deepEqual(daily.recorded,slots);
  assert.deepEqual(daily.air,[780,900,1140]);
  assert.equal(daily.incidents.length,4,'incidents on day '+i);
  assert.deepEqual(new Set(daily.incidents.map(e=>e.id)),new Set(eventIds));
  for(const event of daily.incidents)assert.deepEqual(event.sequence,stages,event.id+' on day '+i);
}
assert.deepEqual(sessions,[17,15,36,17,15,36,17,15,36]);
assert.deepEqual(turns,new Set(['play','dance','drink','cards','board','stroll','dj']));
assert.equal(lengths.size,9);
assert([...lengths.values()].every(n=>n===60));
for(const at of slots){
  for(const [delta,want] of [[-15,'setup'],[-5,'arrival'],[0,'recording'],[59,'recording'],[60,'wrap'],[65,undefined]]){
    room.seek(at+delta);room.tick(0);
    assert.equal(room.podcast.scene?.phase,want)
  }
}
room.setRate(1);room.tick(.1,Date.parse('2026-12-16T12:23:00Z'));
assert.equal(room.state().phase,'lunch');
room.tick(.1,Date.parse('2026-12-17T09:59:50Z'));
assert.equal(room.state().headline,'До эфира 10 сек');
assert(room.staff.some(p=>p.say?.startsWith('Десять секунд!')));
room.tick(.1,Date.parse('2026-12-17T10:00:00Z'));
assert.equal(room.state().phase,'live');
console.log('PASS Moscow clock, 59 roles, '+lines.size+' lines, three days through the weekend at 900x, three screen types, nine broadcasts, nine hour-long recordings, four rotating presenters, solo History and one or two fictional guests in the other programmes, twelve three-stage incidents with two available helpers, lunch, score-free parties and sleep');
