import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadGame} from './game-harness.mjs';
import {measureUpgrades} from './upgrade-measurements.mjs';
const {game:g,context}=loadGame(undefined,{}, {workshop:'fresh'});g.boot();
const garage=g.upgradeGarage;let now=10000;const realPerformance=context.performance;context.performance={now:()=>now};
function dismiss(){let n=0;while(g.storyDialogue.active){if(n++>8)throw Error('Dialogue loop');g.storyDialogue.skip();}}
function continueResult(){g.handleDriveAction('continue');dismiss();}
function arriveEvent(id){g.closeRoadResult();g.syncStoryNav();assert.equal(g.CC.objective(g.soloCareer.progress).id,id);const at=g.careerStartPoint(g.careerEvent(id));g.placeCar(g.cars[0],at.x,at.z,0);assert.equal(g.enterStoryStop(true),true);dismiss();assert.equal(g.soloCareer.active.eventId,id);now+=3001;g.updRace();}
function finishActive({score,saveFailure=false}={}){const e=g.careerEvent(g.soloCareer.active.eventId),p=g.race.players[0],active=g.soloCareer.active;const at=g.race.course.at(-1);g.placeCar(g.cars[0],at.x,at.z,0);if(e.scoreGoal){active.score.banked=score??e.scoreGoal;active.score.total=active.score.banked;}if(e.rival)Object.assign(g.race.players[1],{done:true,time:101,next:g.race.total});p.done=true;p.time=Math.min(100,(active.limit||200)-1);p.penalty=0;p.next=g.race.total;now=g.race.tStart+p.time*1000;const write=context.localStorage.setItem;if(saveFailure)context.localStorage.setItem=()=>{throw Error('quota');};try{g.updateSoloRace(1/60);}finally{context.localStorage.setItem=write;}}
function lesson(id){g.closeRoadResult();g.syncStoryNav();const objective=g.CC.objective(g.soloCareer.progress);assert.equal(objective.kind,'lesson');assert.equal(objective.id,id);const at=g.garageEntry();g.placeCar(g.cars[0],at.x,at.z,0);assert.equal(g.interactCareer(),true);assert.equal(g.storyDialogue.scene,objective.scene);dismiss();assert.equal(g.worldGarage.active,true);assert.equal(g.soloCareer.progress.tutorials[id],undefined);assert.equal(g.switchHandlingSetup(objective.mode),true);assert.equal(g.worldGarage.selected,true);const position=[g.cars[0].x,g.cars[0].z];assert.equal(g.closeWorldGarage(),true);assert.equal(g.soloCareer.progress.tutorials[id],true);assert.deepEqual([g.cars[0].x,g.cars[0].z],position);}

test('all fifty events advance through real world stops, dialogue, garage lessons and durable saves',()=>{
 g.setStarted(true);assert.equal(g.careerContinue(),true);dismiss();now+=3001;g.updRace();
 for(const [i,e]of g.CC.events.entries()){
  if(i){let o=g.CC.objective(g.soloCareer.progress);while(o.kind==='lesson'){lesson(o.id);o=g.CC.objective(g.soloCareer.progress);}arriveEvent(e.id);}
  assert.equal(g.race.laps,e.laps||1);if(e.type==='time')assert.ok(g.race.timeLimit>0);
  finishActive({score:e.scoreGoal});assert.equal(g.soloCareer.result.success,true,e.id);continueResult();
  assert.equal(g.CC.progress(g.soloCareer.progress).complete,i+1,e.id);
  const saved=JSON.parse(context.localStorage.getItem('dd-workshop-v3'));assert.equal(Object.keys(saved.story.results).length,i+1);
  assert.equal(saved.earned,g.CC.events.slice(0,i+1).reduce((n,e)=>n+e.xp,0));
 }
 assert.equal(g.CC.campaignComplete(g.soloCareer.progress),true);assert.equal(garage.state.xp,12900);
 assert.equal(g.UC.unlockedTier(garage.state,'engine'),4);assert.equal(garage.canUseEngine('BigSix'),true);
 const reopened=loadGame(undefined,{'dd-workshop-v3':JSON.stringify(garage.state)},{workshop:'fresh'}).game;reopened.boot();assert.equal(reopened.CC.progress(reopened.soloCareer.progress).complete,50);assert.equal(reopened.upgradeGarage.state.xp,12900);
});

test('the first 30,000-point drift run is shortened while the next run keeps 86 gates and 60,000',()=>{
 if(g.race.active)g.endRace();
 const first=g.CC.events.find(e=>e.id==='finding-the-balance');g.configureCareerRoute(first);
 assert.equal(g.race.course.length,46);assert.equal(g.race.loop,false);assert.equal(first.scoreGoal,30000);
 assert.equal(first.nodes[0],6);assert.equal(first.nodes.at(-1),2);assert.ok(g.race.length>4200&&g.race.length<4400);
 const next=g.CC.events.find(e=>e.id==='sakura-links');g.configureCareerRoute(next);
 assert.equal(g.race.course.length,86);assert.equal(next.scoreGoal,60000);
});
