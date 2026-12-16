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
const {props,free,canStep}=OfficeArt.build(), {project}=OfficeArt;
const room=OfficeLayout.create(props,project,free,canStep),walkable=room.free;
const {path:route,walk}=OfficeRooms.navigation(walkable,free,project,{});
const round=Math.round;
const stats={events:0,programs:new Set(),paths:0,steps:0,worst:0};
function path(actor,to,radius=0,avoidSet=false){
  const result=route(actor,to,radius,avoidSet);
  stats.paths++;
  let x=round(actor.x),y=round(actor.y);
  for(const {x:u,y:w} of result){
    ++stats.steps;
    const where=actor.id+' ('+x+','+y+') → ('+u+','+w+')';
    assert.equal(Math.abs(u-x)+Math.abs(w-y),1,'Non-adjacent step '+where);
    assert.ok(canStep(x,y,u,w),'Walk through a wall '+where);
    if(avoidSet&&!OfficePodcast.inSet(x,y))assert.ok(!OfficePodcast.inSet(u,w),'Walk onto the set '+where);
    x=u;y=w;
  }
  return result
}
// Check pathfinding from the starting tile, not just the presence of a door sprite.
const spawn={x:8,y:9};
for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  if(!free(x,y))continue;
  const destination={x,y};
  assert.ok(walkable(x,y),'Unreachable day tile '+x+','+y);
  assert.deepEqual(path(spawn,destination).at(-1)||spawn,destination)
}
for(const pair of OfficeCrew.start((id,q)=>q,free)){
  for(const p of pair.people)assert.ok(walkable(...p))
}
for(const m of [600,660,780,1185]){
  room.prepare(m);
  for(const r of OfficeRooms.rooms)for(const [x,y,a,b] of r.doors){
    assert.ok(canStep(x,y,a,b)&&canStep(a,b,x,y)&&walkable(x,y)&&walkable(a,b),'Closed door '+r.name)
  }
}
room.prepare(600);
assert.ok(!canStep(11,7,12,7)&&canStep(11,8,12,8));
const demo=OfficeDemo.create(OfficeRoster,{free:walkable,prepare:room.prepare,path,walk,project,canStep},'10:00');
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
  assert.equal(new Set(all.map(p=>p.cell.key)).size,all.length,'Duplicate staff reservations '+here);
  for(const a of all){
    const who=here+' '+a.id+' ('+a.cell.x+','+a.cell.y+')';
    assert.ok(walkable(a.cell.x,a.cell.y),'Blocked destination '+who);
    if(demo.podcast.scene&&!a.post)assert.ok(!OfficePodcast.inSet(a.cell.x,a.cell.y),'On set without a post '+who);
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
  demo.seek(600,day);demo.setRate(60);
  for(let i=0;i<5800;i++){
    demo.tick(.1);
    const s=demo.state();
    assert.equal(all.filter(p=>p.response).length,s.incident?2:0,'Response count '+OfficeDemo.clock(s.m));
    if(i%10===0)checkCells(all);
  }
}
if(days>=2)assert.equal(stats.programs.size,4);
console.log('PASS',JSON.stringify({...stats,programs:stats.programs.size,staff:demo.staff.length}));
