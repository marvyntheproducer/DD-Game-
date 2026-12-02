import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../Drift Drive/career-core.js',import.meta.url),'utf8'),context);const C=context.window.CAREER_CORE;
const win=(p,e,score=e.scoreGoal||0)=>C.award(p,e.id,{success:true,time:100,score,medal:2,clean:true});
test('First Keys replaces the old career with five authored events and a coherent three-character cast',()=>{
 assert.equal(C.events.length,5);assert.equal(C.chapters.length,1);assert.equal(C.chapters[0].name,'First Keys');assert.deepEqual(Array.from(C.events,e=>e.type),['drive','time','drift','sprint','duel']);assert.equal(new Set(C.events.map(e=>e.id)).size,5);
 for(const e of C.events){assert.ok(e.nodes.length>=3);assert.ok(C.characters[e.contact]);assert.ok(C.scenes[e.id+':before']?.length);assert.ok(C.scenes[e.id+':after']?.length);assert.equal(e.driftGoal,undefined);}
 for(const c of Object.values(C.characters)){assert.match(c.portrait,/\.webp$/);assert.ok(fs.statSync(new URL('../Drift Drive/'+c.portrait.slice(2),import.meta.url)).size>10000);}
 assert.equal(C.events.some(e=>e.id==='ren-run'||e.id==='first-light'),false);
});
test('arrival unlocks Street and Drift in either order, and the meet needs both skills',()=>{
 const p=C.normalize();assert.equal(C.unlocked(p,'the-invitation'),false);assert.equal(win(p,C.events[0]),true);assert.equal(C.unlocked(p,C.events[1].id),true);assert.equal(C.unlocked(p,C.events[2].id),true);
 assert.equal(win(p,C.events[2]),true);assert.equal(C.unlocked(p,C.events[3].id),false);assert.equal(win(p,C.events[1]),true);assert.equal(C.unlocked(p,C.events[3].id),true);assert.equal(win(p,C.events[3]),true);assert.equal(win(p,C.events[4]),true);assert.equal(C.chapterComplete(p,0),true);assert.equal(C.chapterComplete(p,1),false);
 const before=C.reputation(p);win(p,C.events[0]);assert.equal(C.reputation(p),before);assert.equal(Object.keys(C.normalize(JSON.parse(JSON.stringify(p))).results).length,5);
});
test('old career saves, locked wins and malformed scores cannot skip the new story',()=>{
 const p=C.normalize({version:1,results:{'first-light':{complete:true,time:20}}});assert.equal(Object.keys(p.results).length,0);
 assert.equal(win(p,C.events[4]),false);assert.equal(C.award(p,C.events[0].id,{success:true,time:Infinity,medal:3}),false);win(p,C.events[0]);assert.equal(win(p,C.events[2],1799),false);assert.equal(win(p,C.events[2],Infinity),false);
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
 for(const kind of ['stationary','backtracking','reverse','teleport']){const s=C.driftState();for(let i=0;i<120;i++)C.stepDrift(s,{x:kind==='stationary'?0:kind==='teleport'?i*100:i,z:0,progress:kind==='backtracking'?0:i,speed:15,vx:kind==='reverse'?-10:10,angle:.6,onRoad:true,grounded:true},1/60);assert.equal(s.total,0,kind);}
});
test('collisions and spins lose the live combo but keep already banked points',()=>{
 const s=drift(C.driftState());C.bankDrift(s);const banked=s.total;drift(s,{metres:60,progress:120,x:120});assert.ok(s.pending>0);
 C.stepDrift(s,{x:180,z:0,progress:180,speed:15,vx:10,angle:.5,onRoad:true,grounded:true,hit:true},1/60);assert.equal(s.total,banked);assert.equal(s.pending,0);
});
test('each visible clipping zone pays once and score survives a normal record round trip',()=>{
 const a=drift(C.driftState(),{clip:'zone-a'}),b=drift(C.driftState());assert.ok(a.total>=b.total+150);const before=a.zones.length;drift(a,{metres:80,progress:120,x:120,clip:'zone-a'});assert.equal(a.zones.length,before);
 const p=C.normalize();win(p,C.events[0]);win(p,C.events[2],4800);const restored=C.normalize(JSON.parse(JSON.stringify(p)));assert.equal(restored.results['finding-the-balance'].score,4800);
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


test('career starts remain numbered and separated on a short desktop window map',async()=>{
 const {loadGame}=await import('./game-harness.mjs');const {game:g}=loadGame(),markers=g.careerMapMarkers(372,(x,z)=>[x,z]),mini=g.careerMapMarkers(200,(x,z)=>[x,z]);assert.equal(markers.length,5);const groups=markers.filter(m=>m.event.nodes[0]===0),small=mini.filter(m=>m.event.nodes[0]===0);assert.equal(groups[1].x-groups[0].x,23);assert.equal(small[1].x-small[0].x,12);
});


test('cosmetic loading-video failure keeps the poster and cannot block game startup',()=>{
 const html=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),handlers={};
 const get=id=>{if(!nodes.has(id))nodes.set(id,{style:{},dataset:{},setAttribute(){},addEventListener(){}});return nodes.get(id);};
 const c={window:{addEventListener:(name,fn)=>handlers[name]=fn},document:{getElementById:get},console:{error(){}},location:{reload(){}}};vm.createContext(c);vm.runInContext(script,c);
 handlers.error({target:{id:'loading-film'}});assert.equal(get('loading-film').style.display,'none');assert.equal(get('load-retry').hidden,undefined);assert.equal(get('load-panel').dataset.failed,undefined);
 handlers.error({target:{},message:'Missing critical game module'});assert.equal(get('load-panel').dataset.failed,'true');assert.equal(get('load-retry').hidden,false);
});
