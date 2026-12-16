import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const folder=new URL(existsSync(new URL('./office-demo.js',import.meta.url))?'./':'../dist/',import.meta.url);
const code=f=>readFileSync(new URL(f,folder),'utf8');
const sandbox={window:{}};
for(const file of ['office-roster.js','office-jobs.js','office-podcast.js','office-demo.js'])runInNewContext(code(file),sandbox);
sandbox.OfficeJobs=sandbox.window.OfficeJobs;
const podcasts=sandbox.window.OfficePodcast;
sandbox.OfficePodcast=podcasts;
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
const room=Demo.create(roster,{
  free:(x,y)=>x>=0&&y>=0&&x<16&&y<16,
  project:(x,y)=>[x-y,x+y],
  path:(p,q)=>[q],walk(p){p.moving=false;const dest=p.route.shift();if(dest){p.x=dest.x;p.y=dest.y}}
},'00:00');
const start=room.state().day;
room.setRate(900);
const sessions=[],turns=new Set(),beds=new Map(),lengths=new Map(),guestCounts=new Set();
for(let i=0;i<3*1440;i++){
  const {m,phase,edition,day}=room.state();
  assert.equal(m,i%1440);
  assert.equal(day,start+Math.floor(i/1440));
  assert.equal(new Set(room.staff.map(a=>a.cell.key)).size,59);
  const {scene,guests,crew,host}=room.podcast;
  assert(guests.length<=2);
  if(scene){
    assert(!['rush','live','lunch'].includes(phase));
    assert(crew.every(p=>p.cell.x===p.post[0]&&p.cell.y===p.post[1]));
    assert(!room.staff.some(p=>!p.post&&podcasts.inSet(p.cell.x,p.cell.y)));
    if(scene.phase==='setup')assert.equal(guests.length,0);
    if(scene.phase==='arrival')assert.equal(guests.length,scene.count);
    if(scene.phase==='recording'){
      const key=day+'-'+scene.start;
      lengths.set(key,(lengths.get(key)||0)+1);
      assert.equal(scene.start+scene.minutes,m);
      assert.equal(guests.length,scene.count);
      guestCounts.add(guests.length);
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
    assert.equal(room.staff.filter(a=>a.pastime==='cards').reduce((n,a)=>n+a.chips,0),60);
    assert(room.staff.filter(a=>a.pastime==='board').every(a=>a.die>=1&&a.die<=6&&a.points>=a.die));
  }
  assert.equal(room.acts.length,(m<300||m>=1320)&&m%60<15?2:0);
  if(phase==='live'&&edition.air===m)sessions.push(edition.rows);
  room.tick(1/15);
}
assert.equal(room.state().day,start+3);
assert.deepEqual(sessions,[17,15,36,17,15,36,17,15,36]);
assert.deepEqual(turns,new Set(['play','dance','drink','cards','board','stroll','dj']));
assert.deepEqual(guestCounts,new Set([1,2]));
assert.equal(lengths.size,9);
assert([...lengths.values()].every(n=>n===60));
for(const at of [660,810,990]){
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
console.log('PASS Moscow clock, 59 roles, '+lines.size+' lines, three days, nine broadcasts, nine hour-long podcasts, one or two guests, lunch, parties and sleep');
