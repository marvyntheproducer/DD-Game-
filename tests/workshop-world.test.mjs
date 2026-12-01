import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadGame} from './game-harness.mjs';
import {measureUpgrades} from './upgrade-measurements.mjs';
const {game:g,context}=loadGame(undefined,{}, {workshop:'fresh'});g.boot();
const garage=g.upgradeGarage;
test('real fresh startup starts at base hardware and zero XP with working parts UI',()=>{
 assert.equal(context.window.gameReady,true);assert.equal(garage.state.xp,0);assert.equal(g.P.powerCapacity,276);assert.equal(g.P.hp,276);assert.equal(g.P.gripF,1.08);assert.match(context.document.getElementById('workshop-parts').innerHTML,/0 XP AVAILABLE/);assert.equal(garage.fit('engine',5),false);assert.equal(garage.state.xp,0);
});
test('reward receipts save once and an affordable individual engine part makes real power',()=>{
 assert.equal(garage.credit('test:first-win',100),true);assert.equal(garage.credit('test:first-win',100),false);assert.equal(garage.state.xp,100);
 assert.equal(garage.fit('engine',1,0),true);assert.equal(garage.state.xp,0);assert.equal(g.P.powerCapacity,350);let peak=0;for(let rpm=1000;rpm<=g.P.redline;rpm+=25)peak=Math.max(peak,g.engineTorque(rpm,1)*rpm*(2*Math.PI/60)/745.7);assert.ok(peak>320&&peak<=350.001);
});
test('Street and Drift remember separate fine tunes and car slots',()=>{
 g.switchHandlingSetup('street');g.P.gripF=1.22;g.P.final=3.5;garage.apply();garage.saveCurrent();g.switchHandlingSetup('drift');g.P.steer=56;g.P.final=3;garage.apply();garage.saveCurrent();
 g.switchHandlingSetup('street');assert.equal(g.P.gripF,1.22);assert.equal(g.P.final,3.5);g.switchHandlingSetup('drift');assert.equal(g.P.steer,56);assert.equal(g.P.final,3);
 g.switchHandlingSetup('street');g.selectVehicle(0,'fd');g.P.gripF=1.25;garage.apply();garage.saveCurrent();g.selectVehicle(0,'s14');assert.equal(g.P.gripF,1.22);assert.equal(garage.state.tunes['JZ2Tour@fd'].street.gripF,1.25);
});
test('failed hardware saves spend no XP, grant no parts and do not alter physical tuning',()=>{
 garage.credit('test:parts-funds',1000);const state=JSON.stringify(garage.state),tune=JSON.stringify(g.P),write=context.localStorage.setItem;context.localStorage.setItem=(key,value)=>{if(key==='dd-workshop-v1')throw Error('quota');write(key,value);};
 try{assert.equal(garage.fit('street',1),false);assert.equal(JSON.stringify(garage.state),state);assert.equal(JSON.stringify(g.P),tune);}finally{context.localStorage.setItem=write;}
 assert.equal(garage.fit('street',1),true);assert.equal(garage.state.xp,900);
});
test('pending XP can be retried without paying twice or fitting free parts',()=>{
 const xp=garage.state.xp,write=context.localStorage.setItem;context.localStorage.setItem=(key,value)=>{if(key==='dd-workshop-v1')throw Error('quota');write(key,value);};
 try{assert.equal(garage.credit('test:pending',100),false);assert.ok(garage.pending);assert.equal(garage.state.xp,xp);assert.equal(garage.credit('test:pending',100),false);assert.equal(garage.fit('engine',1),false);}finally{context.localStorage.setItem=write;}
 assert.equal(garage.retry(),true);assert.equal(garage.state.xp,xp+100);assert.equal(garage.pending,null);assert.equal(garage.credit('test:pending',100),false);
});
test('actual engine torque obeys installed ceilings even if a raw tuning value is forced too high',()=>{
 g.P.hp=100000;g.P.torque=100000;g.P.boost=90;g.P.redline=30000;g.P.gripF=9;garage.apply();assert.ok(g.P.redline<=garage.bounds().redline);assert.ok(g.P.gripF<=garage.bounds().bounds.gripF[1]);assert.ok(g.P.boost<=garage.bounds().boost);
 g.P.hp=100000;g.P.torque=100000;for(let rpm=1000;rpm<=g.P.redline;rpm+=100){const torque=g.engineTorque(rpm,1);assert.ok(torque<=g.P.torqueCapacity+.0001);assert.ok(torque*rpm*(2*Math.PI/60)/745.7<=g.P.powerCapacity+.0001);}garage.apply();garage.saveCurrent();
});
test('split-screen freely fits parts without changing solo ownership, XP or saved setup',()=>{
 garage.saveCurrent();const state=JSON.stringify(garage.solo),soloTune={gripF:g.P.gripF,steer:g.P.steer,powerCapacity:g.P.powerCapacity,mode:garage.mode};g.setSplit(true);
 assert.equal(garage.fit('engine',5),true);assert.equal(garage.fit('drift',5),true);assert.equal(g.P.powerCapacity,1000);assert.equal(g.P.steer,68);assert.equal(garage.credit('split:cheat',1000),false);assert.equal(JSON.stringify(garage.solo),state);
 g.setSplit(false);assert.equal(g.P.gripF,soloTune.gripF);assert.equal(g.P.steer,soloTune.steer);assert.equal(g.P.powerCapacity,soloTune.powerCapacity);assert.equal(garage.mode,soloTune.mode);assert.equal(JSON.stringify(garage.solo),state);
});
test('solo Quick Race pays once for a complete valid route and rejects short/reset runs',()=>{
 g.setStarted(true);function finish({time=25,penalty=0,short=false}={}){g.presetCourse('coast');g.startRace();g.race.state='run';g.race.tStart=context.performance.now()-time*1000;const p=g.race.players[0];Object.assign(p,{done:true,time,penalty,next:g.race.total});if(short)g.race.length=100;g.updRace();}
 const xp=garage.state.xp;finish();assert.equal(garage.state.xp,xp+100);g.updRace();assert.equal(garage.state.xp,xp+100);finish({time:2});assert.equal(garage.state.xp,xp+100);finish({penalty:5});assert.equal(garage.state.xp,xp+100);finish({short:true});assert.equal(garage.state.xp,xp+100);g.endRace();g.setStarted(false);
});
test('career first clears give the larger reward once and preserve normal career progression',()=>{
 g.setStarted(true);g.soloCareer.progress=g.CC.normalize({});const event=g.careerEvent('first-light'),start=g.careerStartPoint(event);g.placeCar(g.cars[0],start.x,start.z,0);const xp=garage.state.xp;assert.equal(g.launchCareerEvent(event.id),true);g.race.state='run';Object.assign(g.race.players[0],{done:true,time:g.soloCareer.active.par*.9,penalty:0});g.updateSoloRace(.1);assert.equal(garage.state.xp,xp+350);assert.ok(g.soloCareer.progress.results[event.id].complete);g.updateSoloRace(.1);assert.equal(garage.state.xp,xp+350);g.closeCareerBoard();g.setStarted(false);
});
test('free-roam discoveries pay only once and split-screen cannot earn solo points',()=>{
 const xp=garage.state.xp;assert.equal(garage.visit('qualification-stop'),true);assert.equal(garage.visit('qualification-stop'),false);assert.equal(garage.state.xp,xp+25);g.setSplit(true);assert.equal(garage.visit('split-stop'),false);g.setSplit(false);assert.equal(garage.state.xp,xp+25);
});
test('fitting parts is blocked during races or while moving',()=>{
 g.setStarted(true);g.cars[0].vwx=20;const state=JSON.stringify(garage.state);assert.equal(garage.fit('street',0),false);assert.equal(JSON.stringify(garage.state),state);g.cars[0].vwx=0;g.presetCourse('coast');g.startRace();assert.equal(garage.fit('street',0),false);g.endRace();g.setStarted(false);
});
let measurements;
test('all tiers change real engine output and maintain the hardware ceiling',()=>{
 measurements=measureUpgrades(g);for(const id of g.UC.engines){const rows=measurements.engines.filter(r=>r.id===id);assert.equal(rows.length,6);for(let i=0;i<rows.length;i++){assert.ok(rows[i].hp<=rows[i].ceiling+.001,id+' output ceiling');if(i)assert.ok(rows[i].hp>rows[i-1].hp*1.08,id+' tier '+i+' meaningful power gain');}assert.ok(rows[5].hp>rows[0].hp*2.5);}
});
test('actual physics gives progressively shorter stops and faster rack response across setup tiers',()=>{
 for(const mode of ['street','drift']){const rows=measurements.setups.filter(r=>r.mode===mode);for(let i=1;i<rows.length;i++)assert.ok(rows[i].stopDistance<rows[i-1].stopDistance,mode+' tier '+i+' stopping distance');assert.ok(rows[5].stopDistance<rows[0].stopDistance*.9,mode+' improved stopping');assert.ok(rows[5].rackAngle>rows[0].rackAngle*1.2,mode+' steering response');}
 console.log('UPGRADE PHYSICS',JSON.stringify(measurements.setups));
});
test('the shared physics gets visibly different Street and Drift cornering responses',()=>{
 for(let tier=0;tier<=5;tier++){const a=measurements.setups.find(r=>r.mode==='street'&&r.tier===tier),b=measurements.setups.find(r=>r.mode==='drift'&&r.tier===tier);assert.ok(b.yawTravel>a.yawTravel*1.1,'drift rotation T'+tier);assert.ok(b.peakSlip>a.peakSlip*1.1,'drift slip angle T'+tier);assert.ok(a.spinSeconds<.1&&b.spinSeconds<.5,'controlled turn T'+tier);}
});
test('steady physics does not save profiles, recompute hardware or rebuild the parts UI',()=>{
 const write=context.localStorage.setItem,bounds=garage.bounds,render=garage.render;let writes=0,lookups=0,renders=0;context.localStorage.setItem=(...args)=>{writes++;write(...args);};garage.bounds=(...args)=>{lookups++;return bounds(...args);};garage.render=(...args)=>{renders++;return render(...args);};const restore=g.useFlatTestTrack();
 try{const c=g.cars[0];g.placeCar(c,0,0,0);c.muF=g.P.gripF;c.muR=g.P.gripR;for(let i=0;i<480;i++)g.step(c,1/240);assert.equal(writes,0);assert.equal(lookups,0);assert.equal(renders,0);}finally{context.localStorage.setItem=write;garage.bounds=bounds;garage.render=render;restore();}
});
test('the solo rival inherits the exact installed hardware and current setup',()=>{
 g.setStarted(true);g.configureCareerRoute(g.careerEvent('ren-run'));g.startRace({rival:true});assert.equal(g.soloCareer.rival.tuneSignature,JSON.stringify(g.P));assert.equal(g.raceCars().length,2);g.endRace();g.setStarted(false);
});
