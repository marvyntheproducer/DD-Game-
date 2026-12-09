import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../Drift Drive/career-core.js',import.meta.url),'utf8'),context);const C=context.window.CAREER_CORE;
const win=(p,e,score=e.scoreGoal||0)=>C.award(p,e.id,{success:true,time:100,score,medal:2,clean:true});
test('First Keys has nine road events, real garage lessons and three local anime characters',()=>{
 assert.equal(C.events.length,9);assert.equal(C.chapters.length,1);assert.equal(C.chapters[0].name,'First Keys');assert.equal(new Set(C.events.map(e=>e.id)).size,9);assert.equal(C.events.filter(e=>e.type==='time').length,4);assert.equal(C.events.filter(e=>e.type==='drift').length,2);
 for(const e of C.events){assert.ok(e.nodes.length>=3);assert.ok(C.characters[e.contact]);assert.ok(C.scenes[e.id+':before']?.length);assert.ok(C.scenes[e.id+':after']?.length);assert.equal(e.driftGoal,undefined);}
 for(const c of Object.values(C.characters)){assert.match(c.portrait,/\.webp$/);assert.ok(fs.statSync(new URL('../Drift Drive/'+c.portrait.slice(2),import.meta.url)).size>10000);}
 assert.equal(C.jobs.length,6);assert.equal(Object.keys(C.lessons).length,3);
});
test('world objectives reveal one contact and require the actual garage lesson between road events',()=>{
 const p=C.normalize();p.started=true;assert.equal(C.objective(p).id,'long-way-home');win(p,C.events[0]);assert.equal(C.objective(p).kind,'debrief');p.seen['long-way-home:after']=true;assert.equal(C.objective(p).kind,'lesson');assert.equal(C.objective(p).mode,'street');p.tutorials.street=true;assert.equal(C.objective(p).id,'first-delivery');
 for(const e of C.events.slice(1)){assert.equal(win(p,e),true);p.seen[e.id+':after']=true;for(const [id,l]of Object.entries(C.lessons))if(l.after===e.id)p.tutorials[id]=true;}
 assert.equal(C.chapterComplete(p,0),true);assert.equal(C.objective(p).kind,'complete');assert.equal(C.reputation(p),1225);const before=C.reputation(p);win(p,C.events[0]);assert.equal(C.reputation(p),before);assert.equal(Object.keys(C.normalize(JSON.parse(JSON.stringify(p))).results).length,9);
});
test('old career saves, locked wins and malformed scores cannot skip the new story',()=>{
 const p=C.normalize({version:1,results:{'first-light':{complete:true,time:20}}});assert.equal(Object.keys(p.results).length,0);
 assert.equal(win(p,C.events[4]),false);assert.equal(C.award(p,C.events[0].id,{success:true,time:Infinity,medal:3}),false);win(p,C.events[0]);assert.equal(win(p,C.events[3],11999),false);assert.equal(win(p,C.events[3],Infinity),false);
});
test('drift medals depend on points rather than time spent sliding or finishing quickly',()=>{
 assert.equal(C.medal(30,100,1799,1800),0);assert.equal(C.medal(500,100,1800,1800),1);assert.equal(C.medal(500,100,3000,1800),2);assert.equal(C.medal(500,100,4800,1800),3);assert.equal(C.medal(40,100,4800,1800),3);
});
function drift(s,{metres=120,speed=15,angle=.5,progress=0,x=0,clip}={}){
 for(let i=0;i<=metres;i++){C.stepDrift(s,{x:x+i,z:0,progress:progress+i,speed,vx:speed*Math.cos(angle),angle,onRoad:true,grounded:true,clip:i===50?clip:undefined},1/speed);}return s;
}
test('drift scoring follows new route metres, angle, speed, combos and clean transitions',()=>{
 const a=drift(C.driftState()),b=drift(C.driftState(),{speed:25,angle:.7});assert.ok(a.total>0);assert.ok(b.total>a.total);assert.ok(a.multiplier>1);
 const first=a.total;drift(a,{metres:80,progress:120,x:120,angle:-.5});assert.ok(a.total>first+150);assert.ok(a.feedback.includes('TRANSITION')||a.feedback==='CONTROLLED SLIDE');
});
test('standing burnouts, repeated ground, reverse travel and teleports cannot farm drift score',()=>{
 for(const kind of ['stationary','backtracking','reverse','teleport']){const s=C.driftState();for(let i=0;i<120;i++)C.stepDrift(s,{x:kind==='stationary'?0:kind==='teleport'?i*100:i,z:0,progress:kind==='backtracking'?0:i,speed:15,vx:kind==='reverse'?-10:10,angle:kind==='reverse'?Math.PI:.6,onRoad:true,grounded:true},1/60);assert.equal(s.total,0,kind);}
});
test('collisions bank the live combo without losing any earned points',()=>{
 const s=drift(C.driftState());C.bankDrift(s);const banked=s.total;drift(s,{metres:60,progress:120,x:120});assert.ok(s.pending>0);const earned=s.total;
 C.stepDrift(s,{x:180,z:0,progress:180,speed:15,vx:10,angle:.5,onRoad:true,grounded:true,hit:true},1/60);assert.ok(earned>banked);assert.equal(s.total,earned);assert.equal(Math.floor(s.banked),earned);assert.equal(s.pending,0);
});
test('each visible clipping zone pays once and score survives a normal record round trip',()=>{
 const a=drift(C.driftState(),{clip:'zone-a'}),b=drift(C.driftState());assert.ok(a.total>=b.total+150);const before=a.zones.length;drift(a,{metres:80,progress:120,x:120,clip:'zone-a'});assert.equal(a.zones.length,before);
 const p=C.normalize();for(const e of C.events.slice(0,4))win(p,e,e.scoreGoal||0);const restored=C.normalize(JSON.parse(JSON.stringify(p)));assert.equal(restored.results['finding-the-balance'].score,30000);
});
test('dialogue varies with the actual result and cannot reference missing character art',()=>{
 const p=C.normalize();win(p,C.events[0]);p.results[C.events[0].id].medal=3;assert.match(C.conversation(C.events[0].id+':after',p).lines[0].text,/clean run/);
 for(const id of Object.keys(C.scenes))for(const l of C.conversation(id,p).lines)assert.ok(C.characters[l.speaker]);
});
test('ghosts validate route identity, finite values, increasing time and bounded storage',()=>{const record={key:'route-1',samples:[[0,1,2,3,3.1],[1,2,3,4,-3.1]]};assert.equal(C.ghostValid(record,'route-1'),true);assert.equal(C.ghostValid(record,'other-route'),false);for(const samples of [[[0,1,2,3,0],[0,1,2,3,0]],[[-.5,1,2,3,0],[1,2,3,4,0]],[[0,1,2,3,0],[1,Infinity,3,4,0]],Array.from({length:6002},(_,i)=>[i,1,2,3,0])])assert.equal(C.ghostValid({key:'route-1',samples},'route-1'),false);const p=C.ghostPose(record.samples,.5);assert.ok(Math.abs(Math.abs(p.yaw)-Math.PI)<.05);assert.equal(p.x,1.5);assert.equal(C.ghostPose(record.samples,2),null);});


test('all configured race entry points honor the solo opponent and exclude AI in split screen',async()=>{
 const {loadGame}=await import('./game-harness.mjs');const {game:g,context:c}=loadGame();vm.runInContext('startRace=options=>options;split=false;',c);
 g.soloCareer.options.opponent='rival';assert.equal(g.startConfiguredRace().rival,true);g.soloCareer.options.opponent='ghost';assert.equal(g.startConfiguredRace().rival,false);
 g.soloCareer.options.opponent='rival';vm.runInContext('split=true',c);assert.equal(g.startConfiguredRace().rival,false);
 const html=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8');assert.match(html,/else startConfiguredRace\(\);return;/);assert.match(html,/return quick\?startConfiguredRace\(\):true/);
});


test('career navigation distinguishes forward, left, right and return directions',()=>{assert.equal(C.navigationArrow(0),'↑');assert.equal(C.navigationArrow(Math.PI/2),'↱');assert.equal(C.navigationArrow(-Math.PI/2),'↰');assert.equal(C.navigationArrow(Math.PI),'↶');});

test('loading progress follows real stage work and startup failures expose a working retry',()=>{
 const html=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map();let reloaded=false;
 const get=id=>{if(!nodes.has(id))nodes.set(id,{style:{},dataset:{},attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this[k]=fn;}});return nodes.get(id);};const c={window:{addEventListener(){}},document:{getElementById:get},console:{error(){}},location:{reload(){reloaded=true;}}};vm.createContext(c);vm.runInContext(script,c);
 c.window.setStartupProgress(1,6,50);assert.equal(get('load-track').attributes['aria-valuenow'],'25');assert.equal(get('load-fill').style.width,'25%');c.window.setStartupProgress(6,6);assert.equal(get('load-percent').textContent,'100%');
 c.window.reportStartupError(new Error('test'));assert.equal(get('load-retry').hidden,false);assert.equal(get('load-panel').dataset.failed,'true');get('load-retry').click();assert.equal(reloaded,true);assert.doesNotMatch(html,/<button[^>]+onclick=/);
});


test('map reveals only the selected contact, never future career events',async()=>{
 const {loadGame}=await import('./game-harness.mjs');const {game:g}=loadGame();g.soloCareer.progress.started=true;g.soloCareer.nav={kind:'event',id:'long-way-home',story:true};const markers=g.careerMapMarkers(372,(x,z)=>[x,z]);assert.equal(markers.length,1);assert.equal(markers[0].event.name,'Aki');g.soloCareer.nav=null;assert.equal(g.careerMapMarkers(372,(x,z)=>[x,z]).length,0);
});


test('cosmetic loading-video failure keeps the poster and cannot block game startup',()=>{
 const html=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),handlers={};
 const get=id=>{if(!nodes.has(id))nodes.set(id,{style:{},dataset:{},setAttribute(){},addEventListener(){}});return nodes.get(id);};
 const c={window:{addEventListener:(name,fn)=>handlers[name]=fn},document:{getElementById:get},console:{error(){}},location:{reload(){}}};vm.createContext(c);vm.runInContext(script,c);
 handlers.error({target:{id:'loading-film'}});assert.equal(get('loading-film').style.display,'none');assert.equal(get('load-retry').hidden,undefined);assert.equal(get('load-panel').dataset.failed,undefined);
 handlers.error({target:{},message:'Missing critical game module'});assert.equal(get('load-panel').dataset.failed,'true');assert.equal(get('load-retry').hidden,false);
});


test('jobs unlock with XP, rotate without spending it and never contain story spoilers',()=>{
 const p=C.normalize();assert.equal(C.availableJobs(p,0).length,0);assert.deepEqual(Array.from(C.availableJobs(p,75),j=>j.id),['valley-clock']);const first=Array.from(C.availableJobs(p,1000),j=>j.id);assert.equal(first.length,3);p.jobCycle++;assert.notDeepEqual(Array.from(C.availableJobs(p,1000),j=>j.id),first);assert.equal(C.availableJobs(p,1000).some(j=>C.events.some(e=>e.id===j.id)),false);
});
test('time trials have a finite deadline and penalties consume time remaining',()=>{for(const e of C.events.filter(e=>e.type==='time')){const deadline=C.deadline(e,100);assert.ok(deadline>=80&&deadline<=95);assert.equal(C.timeLeft(deadline,deadline+1),0);assert.equal(C.timeLeft(deadline,deadline-10,2),8);}assert.equal(C.deadline(C.events[3],100),0);});
test('V6.7 records, XP milestones and valid lower-score clears survive expanded chapter migration',()=>{
 const results=Object.fromEntries(['long-way-home','workshop-shakedown','finding-the-balance','follow-the-lights','the-invitation'].map(id=>[id,{complete:true,time:100,score:id==='finding-the-balance'?4800:0,medal:3,wins:1}]));const p=C.normalize({version:2,chapter:'first-keys',started:true,results,seen:{}});assert.equal(Object.keys(p.results).length,5);assert.equal(p.results['finding-the-balance'].score,4800);assert.equal(C.chapterComplete(p,0),false);assert.equal(Object.keys(C.normalize(JSON.parse(JSON.stringify(p))).results).length,5);const invalid=C.normalize({version:2,chapter:'first-keys',results:{'the-invitation':results['the-invitation']}});assert.equal(Object.keys(invalid.results).length,0);
});

test('all drift interruptions preserve points, never pay twice and never score invalid movement',()=>{
 const base={x:120,z:0,progress:120,speed:15,vx:10,angle:.5,onRoad:true,grounded:true};
 for(const extra of [{hit:true},{onRoad:false},{grounded:false},{reset:true},{x:10000,progress:10000}]){const s=drift(C.driftState()),earned=s.total;assert.ok(s.pending>0);const m={...base,...extra};C.stepDrift(s,m,1/60);assert.equal(s.total,earned,JSON.stringify(extra));assert.equal(s.pending,0);assert.equal(s.multiplier,1);assert.doesNotMatch(s.feedback,/LOST|SPIN/);for(let i=0;i<20;i++)C.stepDrift(s,m,1/60);C.bankDrift(s);assert.equal(s.total,earned,'no duplicated banking');}
});
test('drift totals never decrease through a mixed run with stops, impacts, recoveries and high angles',()=>{
 const s=C.driftState();let previous=0;for(let i=0;i<1200;i++){const stopped=i%170>150,angle=Math.sin(i*.08)*2.5;C.stepDrift(s,{x:i*.3,z:0,progress:i*.3,speed:stopped?0:18,vx:18*Math.cos(angle),angle,onRoad:i%111!==0,grounded:i%77!==0,hit:i%131===0,reset:i%251===0},1/60);assert.ok(s.total>=previous,'total fell on frame '+i);previous=s.total;}assert.ok(s.total>500);const before=s.total;C.bankDrift(s);assert.equal(s.total,before);
});

test('pre-challenge V7 drift clears survive both migration and reload; new wins need the new goal',()=>{
 const p=C.normalize();for(const e of C.events.slice(0,5))win(p,e);const old=JSON.parse(JSON.stringify(p));delete old.challengeVersion;
 for(const e of C.events.filter(e=>e.scoreGoal)){const r=old.results[e.id];if(r){r.score=e.previousScoreGoal;delete r.scoreGoal;}}
 const migrated=C.normalize(old);assert.equal(migrated.results['finding-the-balance'].score,12000);assert.equal(migrated.results['sakura-links'].score,24000);
 assert.deepEqual(JSON.parse(JSON.stringify(C.normalize(JSON.parse(JSON.stringify(migrated))))),JSON.parse(JSON.stringify(migrated)));
 assert.equal(C.award(migrated,'finding-the-balance',{success:true,time:100,score:29999,medal:1}),false);
 assert.equal(C.award(migrated,'finding-the-balance',{success:true,time:100,score:30000,medal:1}),true);
 assert.equal(migrated.results['finding-the-balance'].scoreGoal,30000);
});
