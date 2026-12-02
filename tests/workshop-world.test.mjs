import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadGame} from './game-harness.mjs';
import {measureUpgrades} from './upgrade-measurements.mjs';
const {game:g,context}=loadGame(undefined,{}, {workshop:'fresh'});g.boot();
const garage=g.upgradeGarage;
function dismiss(){let n=0;while(g.storyDialogue.active){if(n++>5)throw Error('Dialogue loop');g.storyDialogue.skip();}g.closeCareerBoard();}
let now=0;const realPerformance=context.performance;context.performance={now:()=>now};
function finish(id,{score,success=true,saveFailure=false}={}){
 const e=g.careerEvent(id);assert.equal(g.selectCareerEvent(id),true);const start=g.careerStartPoint(e);g.placeCar(g.cars[0],start.x,start.z,0);assert.equal(g.launchCareerEvent(id),true);dismiss();assert.equal(g.race.active,true,id+' launched');
 now+=3001;g.updRace();const p=g.race.players[0],c=g.cars[0],active=g.soloCareer.active;if(e.scoreGoal)active.score.banked=score??e.scoreSilver;
 const perGate=active.par*.9/g.race.course.length;
 for(const gate of g.race.course){p.previous={x:gate.x-gate.tx*3,z:gate.z-gate.tz*3,y:gate.y};p.previousTime=now;c.x=gate.x+gate.tx*3;c.z=gate.z+gate.tz*3;c.y=gate.y;now+=perGate*1000;g.updRace();}
 assert.equal(p.done,true,id+' every gate');const write=context.localStorage.setItem;if(saveFailure)context.localStorage.setItem=()=>{throw Error('quota');};try{g.updateSoloRace(1/60);}finally{context.localStorage.setItem=write;}assert.equal(g.soloCareer.result.success,success,id+' objective');dismiss();return p;
}
test('fresh startup exposes permanent Driver Rank and no XP checkout',()=>{
 assert.equal(context.window.gameReady,true);assert.equal(garage.state.xp,0);assert.equal(g.P.powerCapacity,276);assert.match(context.document.getElementById('workshop-parts').innerHTML,/DRIVER RANK 1/);assert.doesNotMatch(context.document.getElementById('workshop-parts').innerHTML,/BUY|XP AVAILABLE/);assert.equal(garage.fit('engine',5),false);
});
test('First Keys begins with a factory Silvia and raster dialogue pauses driving and controller input',()=>{
 g.setStarted(true);assert.equal(g.careerContinue(),true);assert.equal(g.storyDialogue.active,true);assert.equal(g.storyDialogue.scene,'prologue');assert.equal(g.cars[0].carId,'s14');assert.equal(g.P.powerCapacity,276);assert.equal(g.controllerPanel(),g.storyDialogue.element);
 assert.match(g.storyDialogue.element.innerHTML,/<img[^>]*ui\/story\/aki\.webp/);assert.doesNotMatch(g.storyDialogue.element.innerHTML,/<svg/);
 const c=g.cars[0],position=[c.x,c.z];c.inp.thr=1;g.frame();assert.deepEqual([c.x,c.z],position);g.storyDialogue.advance();assert.equal(g.storyDialogue.index,1);g.storyDialogue.cancel();assert.equal(g.soloCareer.progress.seen.prologue,undefined);assert.equal(g.careerContinue(),true);assert.equal(g.storyDialogue.scene,'prologue');dismiss();assert.equal(g.soloCareer.nav.id,'long-way-home');
});
test('arrival has no deadline and unlocks both driving disciplines',()=>{
 finish('long-way-home',{saveFailure:true});assert.ok(g.soloCareer.pendingCompletion);assert.equal(garage.state.xp,0);assert.equal(g.soloCareer.progress.results['long-way-home'],undefined);assert.equal(g.retryStorySave(),true);dismiss();assert.equal(garage.state.xp,75);assert.equal(g.CC.unlocked(g.soloCareer.progress,'workshop-shakedown'),true);assert.equal(g.CC.unlocked(g.soloCareer.progress,'finding-the-balance'),true);assert.equal(g.CC.unlocked(g.soloCareer.progress,'follow-the-lights'),false);assert.equal(g.soloCareer.progress.seen['long-way-home:after'],true);
});
test('drift requires score, aborts grant nothing, and Street/Drift lessons can be completed in either order',()=>{
 finish('finding-the-balance',{score:1799,success:false});assert.equal(g.soloCareer.progress.results['finding-the-balance'],undefined);assert.match(g.soloCareer.result.message,/1,799.*1,800 PTS/);assert.equal(garage.state.xp,75);
 finish('finding-the-balance',{score:4800});assert.equal(garage.state.xp,200);assert.equal(g.soloCareer.progress.results['finding-the-balance'].score,4800);assert.equal(garage.fit('drift',1),true);assert.equal(garage.state.xp,200);
 finish('workshop-shakedown');assert.equal(garage.state.xp,325);assert.equal(garage.fit('street',1),true);assert.equal(garage.state.xp,325);
});
test('rolling sprint initializes equal physical speed, and the duel retains exact matched hardware',()=>{
 const e=g.careerEvent('follow-the-lights'),at=g.careerStartPoint(e);g.selectCareerEvent(e.id);g.placeCar(g.cars[0],at.x,at.z,0);g.launchCareerEvent(e.id);dismiss();now+=3001;g.updRace();g.updateSoloRace(1/60);assert.equal(g.soloCareer.active.rollingStarted,true);
 for(const c of g.raceCars())assert.ok(Math.abs(Math.hypot(c.vwx,c.vwz)-40/3.6)<.001);assert.equal(g.soloCareer.rival.tuneSignature,JSON.stringify(g.P));g.endRace();
 finish('follow-the-lights');assert.equal(g.soloCareer.progress.seen['follow-the-lights:after'],true);finish('the-invitation');assert.equal(g.CC.chapterComplete(g.soloCareer.progress,0),true);assert.equal(garage.state.xp,700);assert.equal(g.soloCareer.progress.seen.chapterEnd,true);assert.equal(g.applyCareerReward(0),true);assert.equal(g.cars[0].build.careerStyle,'valley');assert.equal(g.applyCareerReward(1),false);
 assert.match(context.document.getElementById('menu-career').textContent,/COMPLETE/);const saved=JSON.parse(context.localStorage.getItem('dd-workshop-v2'));assert.equal(Object.keys(saved.story.results).length,5);assert.equal(saved.earned,700);
});
test('replaying a first clear and fitting its engine kit never deduct or farm Driver XP',()=>{
 finish('long-way-home');assert.equal(garage.state.xp,700);assert.equal(garage.fit('engine',1),true);assert.equal(garage.state.xp,700);assert.equal(g.P.powerCapacity,350);let peak=0;for(let rpm=1000;rpm<=g.P.redline;rpm+=25)peak=Math.max(peak,g.engineTorque(rpm,1)*rpm*(2*Math.PI/60)/745.7);assert.ok(peak>320&&peak<=350.001);
 assert.equal(garage.fit('engine',2),false);assert.equal(garage.state.xp,700);
});
test('Street and Drift remember separate fine tunes and car slots',()=>{
 g.setStarted(false);g.switchHandlingSetup('street');g.P.gripF=1.22;g.P.final=3.5;garage.apply();garage.saveCurrent();g.switchHandlingSetup('drift');g.P.steer=56;g.P.final=3;garage.apply();garage.saveCurrent();g.switchHandlingSetup('street');assert.equal(g.P.gripF,1.22);assert.equal(g.P.final,3.5);g.switchHandlingSetup('drift');assert.equal(g.P.steer,56);assert.equal(g.P.final,3);
 g.switchHandlingSetup('street');g.selectVehicle(0,'fd');g.P.gripF=1.25;garage.apply();garage.saveCurrent();g.selectVehicle(0,'s14');assert.equal(g.P.gripF,1.22);assert.equal(garage.state.tunes['JZ2Tour@fd'].street.gripF,1.25);
});
test('failed hardware saves grant no parts and preserve tune and permanent XP',()=>{
 const state=JSON.stringify(garage.state),tune=JSON.stringify(g.P),write=context.localStorage.setItem;context.localStorage.setItem=(key,value)=>{if(key==='dd-workshop-v2')throw Error('quota');write(key,value);};
 try{assert.equal(garage.fit('street',0),false);assert.equal(JSON.stringify(garage.state),state);assert.equal(JSON.stringify(g.P),tune);}finally{context.localStorage.setItem=write;}
 assert.equal(garage.fit('street',0),true);assert.equal(garage.state.xp,700);
});
test('pending XP can be retried once, and raw tuning cannot bypass physical hardware ceilings',()=>{
 const xp=garage.state.xp,write=context.localStorage.setItem;context.localStorage.setItem=()=>{throw Error('quota');};try{assert.equal(garage.credit('test:pending',100),false);assert.equal(garage.state.xp,xp);assert.equal(garage.fit('engine',1),false);}finally{context.localStorage.setItem=write;}assert.equal(garage.retry(),true);assert.equal(garage.state.xp,xp+100);assert.equal(garage.credit('test:pending',100),false);
 g.P.hp=g.P.torque=100000;g.P.boost=90;g.P.redline=30000;garage.apply();for(let rpm=1000;rpm<=g.P.redline;rpm+=100){const torque=g.engineTorque(rpm,1);assert.ok(torque<=g.P.torqueCapacity+.001);assert.ok(torque*rpm*(2*Math.PI/60)/745.7<=g.P.powerCapacity+.001);}garage.saveCurrent();
});
test('unlocked split-screen builds preserve the entire solo story and permanent XP',()=>{
 garage.saveCurrent();const state=JSON.stringify(garage.solo),tune={gripF:g.P.gripF,steer:g.P.steer,powerCapacity:g.P.powerCapacity,mode:garage.mode};g.setSplit(true);assert.equal(garage.fit('engine',5),true);assert.equal(garage.fit('drift',5),true);assert.equal(g.P.powerCapacity,1000);assert.equal(garage.credit('split:cheat',1000),false);assert.equal(JSON.stringify(garage.solo),state);g.setSplit(false);assert.equal(g.P.powerCapacity,tune.powerCapacity);assert.equal(garage.mode,tune.mode);assert.equal(JSON.stringify(garage.solo),state);
});
test('valid solo Quick Race grants permanent XP once per run and rejects short or reset runs',()=>{
 g.setStarted(true);function finishQuick({time=25,penalty=0,short=false}={}){g.presetCourse('coast');g.startRace();g.race.state='run';g.race.tStart=context.performance.now()-time*1000;Object.assign(g.race.players[0],{done:true,time,penalty,next:g.race.total});if(short)g.race.length=100;g.updRace();}
 const xp=garage.state.xp;finishQuick();assert.equal(garage.state.xp,xp+100);g.updRace();assert.equal(garage.state.xp,xp+100);for(const v of [{time:2},{penalty:5},{short:true}]){finishQuick(v);assert.equal(garage.state.xp,xp+100);}g.endRace();g.setStarted(false);
});
test('all hardware tiers still have distinct real engine, braking and Street/Drift behavior',()=>{
 const unlocked=loadGame().game;unlocked.boot();const measurements=measureUpgrades(unlocked);
 for(const id of unlocked.UC.engines){const rows=measurements.engines.filter(r=>r.id===id);assert.equal(rows.length,6);for(let i=0;i<rows.length;i++){assert.ok(rows[i].hp<=rows[i].ceiling+.001);if(i)assert.ok(rows[i].hp>rows[i-1].hp*1.08);}}
 for(let tier=0;tier<=5;tier++){const a=measurements.setups.find(r=>r.mode==='street'&&r.tier===tier),b=measurements.setups.find(r=>r.mode==='drift'&&r.tier===tier);assert.ok(b.yawTravel>a.yawTravel*1.1);assert.ok(b.peakSlip>a.peakSlip*1.1);assert.ok(a.spinSeconds<.1&&b.spinSeconds<.5);if(tier){for(const mode of ['street','drift']){const rows=measurements.setups.filter(r=>r.mode===mode);assert.ok(rows[tier].stopDistance<rows[tier-1].stopDistance);}}}
});
test('steady physics does not save profiles or rebuild the parts UI',()=>{
 const write=context.localStorage.setItem;let writes=0;context.localStorage.setItem=(...args)=>{writes++;write(...args);};const restore=g.useFlatTestTrack();try{const c=g.cars[0];g.placeCar(c,0,0,0);c.muF=g.P.gripF;c.muR=g.P.gripR;for(let i=0;i<480;i++)g.step(c,1/240);assert.equal(writes,0);}finally{context.localStorage.setItem=write;restore();context.performance=realPerformance;}
});
