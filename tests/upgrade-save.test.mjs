import {test} from 'node:test';import assert from 'node:assert/strict';
import '../Drift Drive/career-core.js';import '../Drift Drive/upgrade-core.js';
import {createUpgradeGarage} from '../Drift Drive/upgrade-garage.js';
const U=globalThis.UPGRADE_CORE,C=globalThis.CAREER_CORE;
const base={hp:276,torque:432,boost:11,redline:6800,idle:800,final:3.27,inertia:.24,spoolRPM:2100,spoolRate:2.1,engineBrake:52,gears:6,g1:3.83,g2:2.36,g3:1.69,g4:1.31,g5:1,g6:.79};
const profiles=Object.fromEntries(U.engines.map(id=>[id,{tune:base}]));
const presets={street:{steer:42,gripF:1.2,gripR:1.28,assist:.72,dassist:.72,driftStability:.35,slideAssist:.04,clutchKick:.55,kickWindow:.3,hbrake:4000},drift:{steer:58,gripF:1.08,gripR:1.1,assist:.85,dassist:.6,driftStability:.75,slideAssist:.35,clutchKick:1.15,kickWindow:.65,hbrake:5000}};
function open(values=new Map(),{legacy=false,career=C.normalize(),oldTune={}}={}){
 const P={...base,...presets.drift,engine:'JZ2Tour',handling:'drift',mass:1250,...oldTune},ctx={carId:'s14',mass:1250,started:false,raceActive:false,speed:0};let fail=false;
 const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');values.set(k,v);}},host={addEventListener(){},innerHTML:''};
 const garage=createUpgradeGarage({core:U,document:{getElementById:()=>host},storage,tune:P,profiles,presets,getContext:()=>ctx,getCareer:()=>career,toast(){},onChanged(){}});
 garage.init({},legacy);return {garage,P,ctx,values,setFailure:v=>{fail=v;}};
}
function complete(a,limit=C.events.length){const p=C.normalize();p.started=true;for(const e of C.events.slice(0,limit)){assert.equal(C.award(p,e.id,{success:true,time:100,score:e.scoreGoal||0,medal:2}),true);assert.equal(a.garage.saveStory(p,e),true);}return p;}
test('a restarted workshop restores earned hardware, permanent XP and separate setups',()=>{
 const a=open();complete(a);assert.equal(a.garage.fit('engine',1),true);assert.equal(a.garage.fit('street',1),true);a.P.gripF=1.26;a.garage.saveCurrent();a.garage.activate('drift');a.P.steer=57;a.garage.saveCurrent();
 const b=open(a.values);assert.equal(b.garage.state.xp,1225);assert.deepEqual(b.garage.state.engines.JZ2Tour.fitted,[1,1,1]);assert.equal(b.P.steer,57);b.garage.activate('street');assert.equal(b.P.gripF,1.26);assert.equal(b.P.powerCapacity,350);
});
test('legacy unrestricted workshop data is archived and cannot bypass current progression',()=>{
 const raw={version:1,mode:'street',engine:'JZ2Tour',earned:2000,xp:600,engines:{JZ2Tour:{owned:[3,3,3],fitted:[3,3,3]}},street:{owned:[1,1,1],fitted:[1,1,1]}},a=open(new Map([['dd-workshop-v1',JSON.stringify(raw)]]));
 assert.equal(a.garage.state.xp,0);assert.equal(a.garage.state.earned,0);assert.equal(a.P.powerCapacity,276);assert.equal(Object.keys(a.garage.state.story.results).length,0);assert.equal(a.garage.fit('engine',3),false);assert.equal(a.values.get('dd-workshop-v1'),JSON.stringify(raw));assert.ok(a.values.has('dd-workshop-v3'));
});
test('starting First Keys archives the previous tune and factory-fits the Silvia without erasing owned hardware',()=>{
 const raw={version:1,earned:2000,engines:{JZ2Tour:{owned:[3,3,3],fitted:[3,3,3]}}},a=open(new Map([['dd-workshop-v1',JSON.stringify(raw)]]));assert.equal(a.garage.beginStory(),true);assert.equal(a.P.powerCapacity,276);assert.equal(a.garage.state.story.started,true);assert.equal(a.garage.state.xp,0);assert.deepEqual(a.garage.state.engines.JZ2Tour.owned,[0,0,0]);assert.ok(a.values.has('dd-workshop-pre-story-v1'));
});
test('story completion, its permanent XP and its hardware unlock save atomically and only once',()=>{
 const a=open(),p=complete(a,2);const e=C.events[2];C.award(p,e.id,{success:true,time:100,score:0,medal:2});a.setFailure(true);assert.equal(a.garage.saveStory(p,e),false);assert.equal(a.garage.state.xp,175);assert.equal(a.garage.state.story.results[e.id],undefined);assert.equal(a.garage.fit('street',1),false);
 a.setFailure(false);assert.equal(a.garage.saveStory(p,e),true);assert.equal(a.garage.state.xp,300);assert.equal(a.garage.fit('street',1),true);assert.equal(a.garage.saveStory(p,e),true);assert.equal(a.garage.state.xp,300);assert.ok(open(a.values).garage.state.story.results[e.id]);
});
test('restore saved tune selects the current car slot',()=>{
 const a=open();a.P.gripF=1.23;a.garage.saveCurrent();a.ctx.carId='fd';a.P.gripF=1.25;a.garage.saveCurrent();a.P.gripF=1.1;assert.equal(a.garage.restore(),true);assert.equal(a.P.gripF,1.25);a.ctx.carId='s14';a.garage.restore();assert.equal(a.P.gripF,1.23);
});
test('multiple permanent XP rewards during a storage outage survive a retry exactly once',()=>{
 const a=open();a.setFailure(true);assert.equal(a.garage.credit('race:one',100),false);assert.equal(a.garage.credit('race:two',40),false);assert.equal(a.garage.credit('race:one',100),false);assert.equal(a.garage.state.xp,0);assert.equal(a.garage.pending.xp,140);a.setFailure(false);assert.equal(a.garage.retry(),true);assert.equal(a.garage.state.xp,140);assert.equal(open(a.values).garage.state.xp,140);
});
test('split-screen stays fully unlocked and separate from solo story, XP and fitted hardware',()=>{
 const a=open();a.garage.credit('race:solo',100);a.garage.switchContext(true);a.garage.fit('engine',5);a.garage.fit('drift',5);a.P.steer=67;a.garage.saveCurrent();a.garage.switchContext(false);a.garage.saveCurrent();
 const b=open(a.values);assert.equal(b.garage.state.xp,100);assert.deepEqual(b.garage.state.engines.JZ2Tour.owned,[0,0,0]);assert.equal(b.P.powerCapacity,276);b.garage.switchContext(true);assert.equal(b.P.powerCapacity,1000);assert.equal(b.P.steer,67);assert.equal(b.garage.solo.xp,100);
});
test('malformed legacy saves cannot grant hardware or exceed factory output',()=>{
 const raw={version:1,earned:0,xp:999999,engines:{JZ2Tour:{owned:[5,5,5],fitted:[5,5,5]}},tunes:{'JZ2Tour@s14':{drift:{hp:999999}}}},a=open(new Map([['dd-workshop-v1',JSON.stringify(raw)]]));assert.equal(a.garage.state.xp,0);assert.equal(a.P.powerCapacity,276);assert.deepEqual(a.garage.state.engines.JZ2Tour.fitted,[0,0,0]);
});

test('starting from another car uses Silvia mass and keeps the previous fine tune restorable',()=>{
 const a=open();a.ctx.carId='fd';a.ctx.mass=1320;a.P.gripF=1.24;a.garage.saveCurrent();assert.equal(a.garage.beginStory(1250),true);assert.equal(a.P.mass,1250);assert.equal(a.P.powerCapacity,276);a.garage.activate('drift');a.P.gripF=1.1;assert.equal(a.garage.restoreArchive(),true);assert.equal(a.P.gripF,1.24);
});

test('fresh and migrated Mac-style engine selections obey solo locks and cannot leak from split-screen',()=>{
 const raw={version:2,earned:100000,engine:'BigSix',mode:'drift',engines:Object.fromEntries(U.engines.map(id=>[id,{owned:[5,5,5],fitted:[5,5,5]}])),street:{owned:[5,5,5],fitted:[5,5,5]},drift:{owned:[5,5,5],fitted:[5,5,5]}};
 for(const values of [new Map(),new Map([['dd-workshop-v2',JSON.stringify(raw)]])]){
  const a=open(values,{legacy:true,oldTune:{engine:'BigSix',handling:'drift',hp:10000,boost:90}});
  assert.equal(a.P.engine,'JZ2Tour');assert.equal(a.garage.mode,'street');assert.equal(a.P.powerCapacity,276);assert.equal(a.garage.activate('drift'),false);assert.equal(a.garage.fit('drift',0),false);assert.equal(a.garage.canUseEngine('BigSix'),false);
  a.garage.switchContext(true);assert.equal(a.garage.canUseEngine('BigSix'),true);assert.equal(a.garage.activate('drift'),true);assert.equal(a.garage.fit('engine',5),true);a.garage.switchContext(false);assert.equal(a.P.engine,'JZ2Tour');assert.equal(a.garage.mode,'street');assert.equal(a.P.powerCapacity,276);
  const b=open(a.values);assert.equal(b.garage.canUseSetup('drift'),false);assert.equal(b.garage.canUseEngine('BigSix'),false);assert.equal(b.garage.state.xp,0);
 }
});
