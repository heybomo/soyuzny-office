// Headless integration test of the actual floor, furniture and staff routes.
// node test-office-routes.cjs [days] [seed]
'use strict';
const assert=require('node:assert/strict');
const first=20600,days=Number(process.argv[2]||4);
let seed=Number(process.argv[3]||411)>>>0;
assert.ok(Number.isInteger(days)&&days>0);
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
global.window=global;
const context=new Proxy({measureText:()=>({width:4})},{get(t,key){return t[key]??(()=>context)}});
global.document={createElement:()=>({getContext:()=>context})};
global.matchMedia=()=>({matches:false});
for(const name of ['roster','rooms','art','layout','jobs','podcast','events','demo','caption','crew']){
  require('./office-'+name+'.js');
}
const {props,seats,free,canStep}=OfficeArt.build(), {project}=OfficeArt;
const room=OfficeLayout.create(props,project,free,canStep),walkable=room.free;
const {path:route,walk}=OfficeRooms.navigation(walkable,free,project,{});
const round=Math.round;
const stats={events:0,programs:new Set(),paths:0,steps:0,worst:0};
function path(actor,to,radius=0,avoidVenue=null,blocked){
  const result=route(actor,to,radius,avoidVenue,blocked);
  stats.paths++;
  let x=round(actor.x),y=round(actor.y);
  for(const {x:u,y:w} of result){
    ++stats.steps;
    const where=actor.id+' ('+x+','+y+') → ('+u+','+w+')';
    assert.equal(Math.abs(u-x)+Math.abs(w-y),1,'Non-adjacent step '+where);
    assert.ok(canStep(x,y,u,w),'Walk through a wall '+where);
    if(avoidVenue&&!OfficePodcast.inSet(x,y,avoidVenue))assert.ok(!OfficePodcast.inSet(u,w,avoidVenue),'Walk onto the '+avoidVenue+' set '+where);
    x=u;y=w;
  }
  if(actor.id&&radius===0){
    assert.ok(walkable(to.x,to.y),'Blocked destination for '+actor.id);
    assert.ok(x===to.x&&y===to.y,'Unreachable destination for '+actor.id+' at '+to.x+','+to.y+' while avoiding '+avoidVenue);
  }
  return result
}
// Check pathfinding from the starting tile, not just the presence of a door sprite.
const spawn={x:8,y:9};
assert.ok(canStep(2,6,2,5)&&canStep(2,5,2,6),'Studio entry on the left wall');
assert.ok(!canStep(6,5,5,5)&&!canStep(5,5,6,5),'Former front entrance closed');
for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  if(!free(x,y))continue;
  const destination={x,y};
  assert.ok(walkable(x,y),'Unreachable day tile '+x+','+y);
  assert.deepEqual(path(spawn,destination).at(-1)||spawn,destination)
}
for(const [id,[x,y]] of Object.entries(OfficeArt.stations)){
  assert.ok(walkable(x,y),'Unreachable station '+id);
  if(id.startsWith('wait'))assert.ok(!OfficePodcast.inSet(x,y,'studio'),'Waiting on set '+id);
}
for(const pair of OfficeCrew.start((id,q)=>q,free)){
  for(const p of pair.people)assert.ok(walkable(...p))
}
for(const m of [600,660,780,810,990,1185]){
  room.prepare(m);
  for(const r of OfficeRooms.rooms)for(const [x,y,a,b] of r.doors){
    assert.ok(canStep(x,y,a,b)&&canStep(a,b,x,y)&&walkable(x,y)&&walkable(a,b),'Closed door '+r.name)
  }
}
for(const [start,venue] of [[660,'studio'],[810,'studio'],[990,'studio']]){
  for(const offset of [-15,-5,0,59,60,64]){
    room.prepare(start+offset);
    assert.equal(OfficeLayout.plan(start+offset).venue,venue);
    assert.equal(OfficePodcast.at(start+offset,first).venue,venue);
    const base=venue==='studio'?0:10;
    const other={x:2,y:base?2:12};
    assert.deepEqual(path(spawn,other,0,venue).at(-1),other,'Inactive set blocked');
    for(const [x,y] of [[2,3],[3,2],[2,2]]){
      const target={x,y:y+base};
      const arrival=path(spawn,target);
      assert.deepEqual(arrival.at(-1),target,'Guest cannot reach '+venue);
      assert.deepEqual(path(target,spawn,0,venue).at(-1),spawn,'Cannot exit '+venue);
      assert.ok(path(spawn,target,0,venue).every(q=>!OfficePodcast.inSet(q.x,q.y,venue)));
    }
  }
  room.prepare(start+65);
  assert.equal(OfficeLayout.plan(start+65).venue,null);
  assert(walkable(2,3)&&walkable(3,2)&&walkable(3,3),'The green floor must be clear after wrap');
}
room.prepare(600);
assert.ok(!canStep(11,7,12,7)&&canStep(11,8,12,8));
// Outside podcast hours, only lights and cameras belong on the cyclorama.
for(const minute of [620,780,900,1140]){
  room.prepare(minute);
  const items=room.place(OfficeLayout.plan(minute),2).filter(p=>p.x<=5&&p.y<=5);
  assert.equal(items.length,4,'Unexpected studio furniture at '+minute);
  assert.equal(items.filter(p=>p.key==='camera').length,2);
  assert.ok(walkable(2,2)&&walkable(3,3)&&walkable(2,3)&&walkable(3,2));
}
room.prepare(600);
const demo=OfficeDemo.create(OfficeRoster,{free:walkable,prepare:room.prepare,path,walk,project,canStep,seats},'10:00');
class El{
  constructor(){this.children=[];this.classList={add(){},remove(){}};this.dataset={};}
  append(...nodes){for(const node of nodes){node.parentElement=this;this.children.push(node)}}
}
const buttons={watchInfo:new El,mission:new El};
global.document={createElement:()=>new El,getElementById:id=>buttons[id]};
const update=OfficeCaption.create();
function checkCells(all){
  const s=demo.state();
  const here='day='+s.day+' '+OfficeDemo.clock(s.m);
  const {scene,host,guests,crew}=demo.podcast;
  if(s.live){
    const reader=all.find(p=>p.onCamera);
    assert.deepEqual([reader.x,reader.y],[2,2],'Presenter off the mark '+here);
    assert.equal(reader.activity,'live','Not reading '+here);
    assert.ok(reader.dy>0&&!reader.seat&&!reader.moving,'Presenter not facing camera '+here);
    assert.ok(!all.some(p=>p!==reader&&p.x<=5&&p.y<=5&&p.x+p.y<8),'Obstructed news shot '+here);
  }
  if(scene?.phase==='recording'){
    const base=scene.venue==='studio'?0:10;
    assert.deepEqual([host.x,host.y],[2,base+3],'Host off set '+here);
    assert.equal(guests.length,scene.count,'Missing guests '+here);
    for(const [i,g] of guests.entries())assert.deepEqual([g.x,g.y],[3-i,base+2],'Guest off set '+here);
    for(const p of crew)assert.deepEqual([p.x,p.y],p.post,'Crew off set '+p.id+' '+here);
  }
  assert.equal(new Set(all.map(p=>p.cell.key)).size,all.length,'Duplicate staff reservations '+here);
  for(const a of all){
    const who=here+' '+a.id+' ('+a.cell.x+','+a.cell.y+')';
    assert.ok(walkable(a.cell.x,a.cell.y),'Blocked destination '+who);
    assert.ok(a.cell.x!==2||![5,6].includes(a.cell.y),'Standing in studio doorway '+who);
    if(scene&&!a.post){
      assert.ok(!OfficePodcast.inSet(a.cell.x,a.cell.y,scene.venue),'On set without a post '+who);
      if(scene.phase==='recording')assert.ok(!OfficePodcast.inSet(round(a.x),round(a.y),scene.venue),'Crossing the shot '+who);
    }
    if(scene&&a.post)assert.deepEqual([a.cell.x,a.cell.y],a.post,'Wrong crew post '+who);
    if(s.incident)assert.ok(a.cell.x!==s.incident.x||a.cell.y!==s.incident.y,'Standing on incident '+who);
    assert.ok(!a.wasOnSet,'Crew did not return '+who);
  }
}
for(let day=first;day<first+days;day++){
  const all=demo.staff;
  for(const {id,x,y,start,duration} of OfficeEvents.schedule(day)){
    demo.seek(start,day);
    const s=demo.state(),where=id+' day='+day+' '+OfficeDemo.clock(start);
    assert.equal(s.day,day);
    assert.equal(s.incident?.id,id,where);
    const helpers=all.filter(p=>p.response);
    assert.equal(helpers.length,2,'Response team '+where);
    assert.deepEqual(helpers.map(p=>p.response).sort(),[1,2],where);
    for(const p of helpers){
      assert.ok(!p.news&&!p.onDuty&&!p.post&&p.look!=='presenter2'&&p!==demo.podcast.host,'Off-limits helper '+p.id+' '+where);
      assert.equal(demo.line(p),s.incident.lines[p.response-1],where);
    }
    const checks=Math.floor(duration*6);
    for(let i=0;i<checks;i++)demo.tick(.1);
    for(const p of helpers){
      const d=Math.hypot(p.x-x,p.y-y);
      stats.worst=Math.max(stats.worst,d);
      assert.ok(!p.moving&&d>0&&d<=3,'Distant or stuck '+p.id+' distance='+d+' '+where);
      assert.deepEqual([p.dx,p.dy],project(x-p.x,y-p.y),'Not facing centre '+where);
    }
    for(let i=checks;i<duration*10+5;i++)demo.tick(.1);
    assert.ok(all.every(p=>!p.response),'Did not release team '+where);
    checkCells(all);stats.events++;
  }
  for(const {start} of OfficePodcast.episodes)for(const offset of [-15,-5,0,20,60,65]){
    const minute=start+offset;
    demo.seek(minute,day);demo.tick(.1);
    const p=demo.podcast.host;
    if(p){
      const scene=demo.podcast.scene;
      if(scene.venue==='studio'&&['setup','wrap'].includes(scene.phase)){
        const lines=demo.podcast.crew.map(a=>demo.line(a)).join(' ');
        assert.match(lines,scene.phase==='setup'?/выгородк/:/циклорам/);
      }
      stats.programs.add(scene.i);
      assert.ok(demo.description(p).includes(scene.short),'Title '+scene.short);
      assert.ok(demo.line(p),'Missing line '+scene.short+' '+scene.phase);
      assert.ok(!p.response);
      if(scene.i===2){
        assert.equal(demo.podcast.guests.length,0,'History must not have guests');
        for(const watch of [null,p,...demo.podcast.crew]){
          update({demo,watch,layout:OfficeLayout.plan(minute)});
          const txt=buttons.watchInfo.children[0].children.map(c=>c.textContent).join(' ');
          assert.ok(!/гост|ответ|вопрос|бесед/i.test(txt),'History with a guest '+txt);
        }
      }
    }
    checkCells(all);
  }
  // Continuous replay through the three bulletins, including set assembly
  // and removal, plus the first ten minutes of the evening layout.
  for(const speed of [60,900]){
    const typed=new Set(),stations=new Set();
    demo.seek(600,day);demo.setRate(speed);
    for(let i=0;i<5800*60/speed;i++){
      demo.tick(.1);
      const s=demo.state();
      assert.equal(all.filter(p=>p.response).length,s.incident?2:0,'Response count '+OfficeDemo.clock(s.m));
      if(speed===900||i%10===0)checkCells(all);
      if(speed===60&&i%10===0&&s.m<1170){
        const occupied=new Set();
        for(const a of all)if(a.activity==='typing'&&a.seat){
          assert.ok(!occupied.has(a.seat),'Two employees at one computer');
          occupied.add(a.seat);stations.add(a.seat);typed.add(a);
        }
      }
    }
    if(speed===60){
      assert.equal(stations.size,9,'Nine active workstations');
      assert.equal(typed.size,demo.staff.length,'Every employee used a computer');
    }
  }
}
if(days>=2)assert.equal(stats.programs.size,4);
// Actual desk profiles, including two newscasts and a shoot: the camera
// operator leaves the edit suite for the studio while the others stay put.
assert.deepEqual(seats.map(s=>s.screenKind).sort(),['cut','cut','design','design','design','text','text','text','text']);
const owners=new Map();
for(const minute of [600,660,780,960,1140]){
  demo.seek(minute,first);demo.tick(0);
  const operators=demo.staff.filter(p=>p.activity==='typing');
  assert.equal(operators.length,seats.length);
  for(const team of ['reporter','editor'])assert.ok(operators.some(p=>p.team===team&&p.screenKind==='text'));
  for(const p of demo.staff){
    if(p.screenKind==='text'||p.post)continue;
    assert.equal(p.activity,'typing');
    assert.equal(p.seat.screenKind,p.screenKind);
    if(minute===600)owners.set(p,p.seat);
    else assert.equal(p.seat,owners.get(p),'Specialist moved to a different workstation');
  }
}
assert.equal(owners.size,5);
// Walk to every occupied desk in turn. Keep it free throughout the approach
// and hand it back to its owner or the next writer after standing up.
for(const seat of seats){
  demo.seek(600,first);demo.tick(0);
  const former=demo.staff.find(p=>p.seat===seat);
  assert.equal(former?.activity,'typing');
  assert.equal(demo.reserveForPlayer(seat),true);
  assert.equal(former.seat,null);
  assert.notEqual(former.activity,'typing');
  for(let i=0;i<80;i++){
    demo.tick(.1);
    assert.ok(!demo.staff.some(p=>p.seat===seat||p.cell.x===seat.x&&p.cell.y===seat.y),'Seat occupied while reserved');
  }
  assert.ok(!demo.staff.some(p=>round(p.x)===seat.x&&round(p.y)===seat.y),'Chair not vacated');
  checkCells(demo.staff);
  assert.equal(demo.reserveForPlayer(null),true);
  for(let i=0;i<80;i++)demo.tick(.1);
  const next=demo.staff.find(p=>p.seat===seat);
  assert.equal(next?.activity,'typing');
  if(seat.screenKind!=='text')assert.equal(next,former);
  checkCells(demo.staff);
}
const bankSeat=seats.find(s=>s.bank);
demo.seek(1169,first);
assert.equal(demo.reserveForPlayer(bankSeat),true);
demo.tick(1);
assert.equal(demo.state().phase,'party');
assert.equal(demo.reserveForPlayer(bankSeat),false);
demo.seek(600,first+1);demo.tick(0);
assert.ok(demo.staff.some(p=>p.seat===bankSeat&&p.activity==='typing'));
console.log('PASS',JSON.stringify({...stats,programs:stats.programs.size,staff:demo.staff.length}));
