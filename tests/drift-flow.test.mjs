import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {loadGame} from './game-harness.mjs';
const core={window:{}};vm.createContext(core);vm.runInContext(fs.readFileSync(new URL('../Drift Drive/career-core.js',import.meta.url),'utf8'),core);const C=core.window.CAREER_CORE;
function run(s,{seconds=3,speed=20,angle=.65,start=0,progress=true}={}){const frames=Math.round(seconds*60);for(let n=0;n<=frames;n++){const d=start+n*speed/60;C.stepDrift(s,{x:d,z:0,progress:progress?d:start,speed,vx:speed*Math.cos(angle),angle,onRoad:true,grounded:true},1/60);}return s;}
test('unchanged drift targets are reached with more points and twice-as-fast multiplier steps',()=>{
 assert.equal(C.events.find(e=>e.id==='sakura-links').scoreGoal,24000);assert.equal(C.events.find(e=>e.id==='finding-the-balance').scoreGoal,12000);
 const benchmark=run(C.driftState(),{seconds:70,angle:.52});assert.ok(benchmark.total>=26000&&benchmark.total<=28000,'V6.9.0 fixture earned 13,753 for the same slide');
 const s=run(C.driftState(),{seconds:2});assert.equal(s.multiplier,1.25);assert.ok(s.total>350);run(s,{start:40,seconds:3.5});assert.ok(s.multiplier>=1.75);
});
test('70, 100 and 140-degree moving slides score without being called a spin',()=>{
 for(const degrees of [70,100,140]){const s=run(C.driftState(),{angle:degrees*Math.PI/180});assert.ok(s.pending>500,degrees+' degree slide');assert.equal(s.banked,0);assert.doesNotMatch(s.feedback,/SPIN|LOST/);}
});
test('two seconds of correction keeps pending points and multiplier, then resumes',()=>{
 const s=run(C.driftState()),before=s.pending,mult=s.multiplier;run(s,{start:60,seconds:2,angle:0});assert.equal(s.pending,before);assert.equal(s.multiplier,mult);run(s,{start:100,seconds:1,angle:-.6});assert.ok(s.pending>before);assert.ok(s.multiplier>=mult);assert.equal(s.banked,0);
});
test('a travelling 360 preserves the chain; stopping after a 360 banks and stops the live counter',()=>{
 const s=run(C.driftState()),before=s.pending;let x=60;for(let i=1;i<=120;i++){x+=20/60;const angle=Math.atan2(Math.sin(.65+i*Math.PI*2/120),Math.cos(.65+i*Math.PI*2/120));C.stepDrift(s,{x,z:0,progress:x,speed:20,vx:20*Math.cos(angle),angle,onRoad:true,grounded:true},1/60);}
 assert.ok(s.pending>before);assert.equal(s.banked,0);const mult=s.multiplier;run(s,{start:x,seconds:1});assert.ok(s.multiplier>=mult);assert.doesNotMatch(s.feedback,/SPIN|LOST/);
 const moving=s.total;for(let n=0;n<120;n++)C.stepDrift(s,{x:x+20,z:0,progress:x+20,speed:0,vx:0,angle:n*.1,onRoad:true,grounded:true},1/60);assert.equal(s.pending,0);assert.equal(s.total,moving);assert.ok(s.banked>0);
});
test('a recovering 360 can briefly lose route progress without cancelling or farming repeated metres',()=>{
 const s=run(C.driftState()),before=s.pending;let x=60;for(let i=1;i<=120;i++){x+=20/60;C.stepDrift(s,{x,z:0,progress:60-10*Math.sin(i*Math.PI/120),speed:20,vx:-10,angle:2,onRoad:true,grounded:true},1/60);}assert.equal(s.pending,before);assert.equal(s.banked,0);run(s,{start:100,seconds:1});assert.ok(s.pending>before);
});
test('long straightening banks, while stationary rotation and backwards driving earn no points',()=>{
 const s=run(C.driftState());run(s,{start:60,seconds:2.6,angle:0});assert.equal(s.pending,0);assert.ok(s.banked>0);
 for(const mode of ['stationary','backwards','repeated']){const q=C.driftState();for(let n=0;n<240;n++)C.stepDrift(q,{x:mode==='stationary'?0:n/3,z:0,progress:mode==='repeated'?0:n/3,speed:20,vx:mode==='backwards'?-20:0,angle:mode==='backwards'?Math.PI:1.5,onRoad:true,grounded:true},1/60);assert.equal(q.total,0,mode);}
});
const {game:g,context}=loadGame();g.boot();let now=10000;context.performance={now:()=>now};g.setStarted(true);
function quick(two=false){g.closeRoadResult();g.setSplit(two);g.presetCourse('coast');g.startRace({rival:!two});now+=3001;g.updRace();now+=25000;return g.race.players;}
function finish(p,time){Object.assign(p,{done:true,time,next:g.race.total});}
test('solo and split races wait for both finishers, then automatically exit after six seconds',()=>{
 for(const two of [false,true]){const [a,b]=quick(two);finish(a,25);g.updRace();assert.equal(g.race.state,'run');now+=8000;g.updRace();assert.equal(g.race.active,true,'never expires while other racer still racing');finish(b,33);g.updRace();assert.equal(g.race.state,'done');now+=5900;g.updRace();assert.equal(g.race.active,true);now+=101;g.updRace();assert.equal(g.race.active,false);assert.equal(g.pauseState.active,false);assert.equal(g.cars[0].frozen,false);assert.equal(g.soloCareer.rival,null);}
});
test('controller return exits a finished race rather than opening pause',()=>{const [a,b]=quick(true);finish(a,25);finish(b,26);g.updRace();g.controllerBack();assert.equal(g.race.active,false);assert.equal(g.pauseState.active,false);});
test('result return counts down independently of the paused race and preserves failed-save recovery',()=>{
 g.setSplit(false);g.soloCareer.result=null;g.soloCareer.progress.focus=false;g.showRoadResult({success:true,title:'COMPLETE'});assert.equal(g.runPause.reasons.has('result'),true);g.updateResultReturn(5.9);assert.equal(g.roadResult.active,true);context.document.hidden=true;g.updateResultReturn(1);assert.equal(g.roadResult.active,true);context.document.hidden=false;g.soloCareer.pendingCompletion={test:true};g.updateResultReturn(10);assert.equal(g.roadResult.active,true);g.soloCareer.pendingCompletion=null;g.updateResultReturn(.11);assert.equal(g.roadResult.active,false);assert.equal(g.runPause.reasons.has('result'),false);
});
test('drift HUD defaults off in free roam, is opt-in for both slots, and stays hidden in normal races',()=>{
 g.endRace();g.soloCareer.progress.focus=false;g.setSplit(true);assert.equal(g.soloCareer.options.freeDriftHUD,false);g.updateDriveHUD(.04);for(const el of g.driveUI.drift)assert.equal(el.style.display,'none');g.setFreeDriftHUD(true);for(const f of g.freeSlides)f.score.pending=500;for(const c of g.cars)Object.assign(c,{contact:1,surfR:1,fxImpact:0});g.updateDriveHUD(.04);for(const el of g.driveUI.drift)assert.equal(el.style.display,'block');g.setFreeDriftHUD(false);for(const el of g.driveUI.drift)assert.equal(el.style.display,'none');const saved=JSON.parse(context.localStorage.getItem('dd-driving-hud-v1'));assert.equal(saved.freeDriftHUD,false);quick(true);g.updateDriveHUD(.04);for(const el of g.driveUI.drift)assert.equal(el.style.display,'none');g.endRace();
});
test('generated artwork is referenced by the actual menu, garage and setup paths',()=>{
 const js=fs.readFileSync(new URL('../Drift Drive/drive-overlay.js',import.meta.url),'utf8'),css=fs.readFileSync(new URL('../Drift Drive/ui/drive.css',import.meta.url),'utf8');assert.match(js,/class="drive-art art-/);assert.match(css,/touge-navigation\.png/);assert.ok(fs.statSync(new URL('../Drift Drive/ui/touge-navigation.png',import.meta.url)).size>10000);g.showMenuPage('garage');assert.match(g.lobby.innerHTML,/drive-art/);
});

test('free-roam HUD preference reloads without touching progression, and failed saves keep the old choice',()=>{
 const {game:loaded}=loadGame(undefined,{'dd-driving-hud-v1':JSON.stringify({freeDriftHUD:true})});assert.equal(loaded.soloCareer.options.freeDriftHUD,true);const before=JSON.stringify(g.upgradeGarage.solo),write=context.localStorage.setItem;context.localStorage.setItem=()=>{throw Error('quota');};try{assert.equal(g.setFreeDriftHUD(true),false);assert.equal(g.soloCareer.options.freeDriftHUD,false);}finally{context.localStorage.setItem=write;}assert.equal(JSON.stringify(g.upgradeGarage.solo),before);
});
