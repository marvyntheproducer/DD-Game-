import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../Drift Drive/upgrade-core.js';
import {createUpgradeGarage} from '../Drift Drive/upgrade-garage.js';
const U=globalThis.UPGRADE_CORE;
const base={hp:276,torque:432,boost:11,redline:6800,idle:800,final:3.27,inertia:.24,spoolRPM:2100,spoolRate:2.1,engineBrake:52,gears:6,g1:3.83,g2:2.36,g3:1.69,g4:1.31,g5:1,g6:.79};
const profiles=Object.fromEntries(U.engines.map(id=>[id,{tune:base}]));
const presets={street:{steer:42,gripF:1.2,gripR:1.28,assist:.72,dassist:.72,driftStability:.35,slideAssist:.04,clutchKick:.55,kickWindow:.3,hbrake:4000},drift:{steer:58,gripF:1.08,gripR:1.1,assist:.85,dassist:.6,driftStability:.75,slideAssist:.35,clutchKick:1.15,kickWindow:.65,hbrake:5000}};
function open(values=new Map(),{legacy=false,career={},oldTune={}}={}){
 const P={...base,...presets.drift,engine:'JZ2Tour',handling:'drift',mass:1250,...oldTune},ctx={carId:'s14',mass:1250,started:false,raceActive:false,speed:0};let fail=false;
 const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');values.set(k,v);}},host={addEventListener(){},innerHTML:''};
 const garage=createUpgradeGarage({core:U,document:{getElementById:()=>host},storage,tune:P,profiles,presets,getContext:()=>ctx,getCareer:()=>career,toast(){},onChanged(){}});
 garage.init({},legacy);return {garage,P,ctx,values,setFailure:v=>{fail=v;}};
}
test('a restarted workshop restores purchases, XP and independent setup profiles',()=>{
 const a=open();a.garage.credit('career:one',1000);a.garage.credit('career:two',1000);a.garage.fit('engine',3);a.garage.fit('street',1);a.P.gripF=1.26;a.garage.saveCurrent();a.garage.activate('drift');a.P.steer=57;a.garage.saveCurrent();
 const b=open(a.values);assert.equal(b.garage.state.xp,600);assert.deepEqual(b.garage.state.engines.JZ2Tour.fitted,[3,3,3]);assert.equal(b.P.steer,57);b.garage.activate('street');assert.equal(b.P.gripF,1.26);assert.equal(b.P.powerCapacity,575);
});
test('legacy migration credits career wins once and preserves the old tune in the save',()=>{
 const a=open(new Map(),{legacy:true,career:{results:{one:{wins:3}}},oldTune:{hp:900,steer:65}});assert.equal(a.garage.state.xp,300);assert.equal(a.garage.state.legacy.tune.hp,900);assert.equal(a.P.powerCapacity,276);assert.ok(a.P.hp<=276);assert.ok(a.values.has('dd-workshop-legacy-v1'));
 const b=open(a.values,{legacy:true,career:{results:{one:{wins:3}}}});assert.equal(b.garage.state.xp,300);assert.equal(b.garage.state.legacy.tune.steer,65);
});
test('restore saved tune selects the current car slot',()=>{
 const a=open();a.P.gripF=1.23;a.garage.saveCurrent();a.ctx.carId='fd';a.P.gripF=1.25;a.garage.saveCurrent();a.P.gripF=1.1;assert.equal(a.garage.restore(),true);assert.equal(a.P.gripF,1.25);a.ctx.carId='s14';a.garage.restore();assert.equal(a.P.gripF,1.23);
});
test('multiple XP rewards during a storage outage survive a retry exactly once',()=>{
 const a=open();a.setFailure(true);assert.equal(a.garage.credit('race:one',100),false);assert.equal(a.garage.credit('race:two',40),false);assert.equal(a.garage.credit('race:one',100),false);assert.equal(a.garage.state.xp,0);assert.equal(a.garage.pending.xp,140);a.setFailure(false);assert.equal(a.garage.retry(),true);assert.equal(a.garage.state.xp,140);assert.equal(open(a.values).garage.state.xp,140);
});
test('saved split builds survive restart without transferring purchases into solo',()=>{
 const a=open();a.garage.credit('race:solo',100);a.garage.switchContext(true);a.garage.fit('engine',5);a.garage.fit('drift',5);a.P.steer=67;a.garage.saveCurrent();a.garage.switchContext(false);a.garage.saveCurrent();
 const b=open(a.values);assert.equal(b.garage.state.xp,100);assert.deepEqual(b.garage.state.engines.JZ2Tour.owned,[0,0,0]);assert.equal(b.P.powerCapacity,276);b.garage.switchContext(true);assert.equal(b.P.powerCapacity,1000);assert.equal(b.P.steer,67);assert.equal(b.garage.solo.xp,100);
});
test('malformed saves cannot grant paid hardware or exceed factory output',()=>{
 const values=new Map([['dd-workshop-v1',JSON.stringify({version:1,earned:0,xp:999999,engines:{JZ2Tour:{owned:[5,5,5],fitted:[5,5,5]}},tunes:{'JZ2Tour@s14':{drift:{hp:999999}}}})]]),a=open(values);assert.equal(a.garage.state.xp,0);assert.equal(a.P.powerCapacity,276);assert.deepEqual(a.garage.state.engines.JZ2Tour.fitted,[0,0,0]);
});
