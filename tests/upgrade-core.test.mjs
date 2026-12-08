import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../Drift Drive/career-campaign.js';
import '../Drift Drive/career-core.js';
import '../Drift Drive/upgrade-core.js';
const U=globalThis.UPGRADE_CORE;
const profile={tune:{hp:276,torque:432,boost:11,redline:6800,idle:800,final:3.27,inertia:.24,spoolRPM:2100,spoolRate:2.1,engineBrake:52,gears:6,g1:3.83,g2:2.36,g3:1.69,g4:1.31,g5:1,g6:.79}};
const presets={street:{steer:42,gripF:1.2,gripR:1.28,assist:.72,dassist:.72,driftStability:.35,slideAssist:.04,clutchKick:.55,kickWindow:.3,hbrake:4000},drift:{steer:58,gripF:1.08,gripR:1.10,assist:.85,dassist:.60,driftStability:.75,slideAssist:.35,clutchKick:1.15,kickWindow:.65,hbrake:5000}};
const full=()=>{const s=U.create(100000),C=globalThis.CAREER_CORE;s.story=C.normalize();for(const e of C.events)C.award(s.story,e.id,{success:true,time:100,score:e.scoreGoal||0,medal:2});return U.normalize(s);};
function equip(state,track,tier,component=null){const r=U.fit(state,track,'JZ2Tour',tier,component);assert.equal(r.ok,true);return r.state;}
test('fresh players start with base hardware, no XP and three independent tracks',()=>{
 const s=U.create();assert.equal(s.xp,0);assert.equal(s.earned,0);for(const name of ['street','drift'])assert.deepEqual(s[name].fitted,[0,0,0]);for(const engine of U.engines)assert.deepEqual(s.engines[engine].fitted,[0,0,0]);assert.equal(U.tracks.length,3);
});
test('hardware ownership, fitted parts and engine families remain independent',()=>{
 const a=full(),b=equip(a,'engine',3),c=equip(b,'street',4),d=equip(c,'engine',0);
 assert.deepEqual(a.engines.JZ2Tour.owned,[0,0,0]);assert.deepEqual(d.engines.JZ2Tour.owned,[3,3,3]);assert.deepEqual(d.engines.JZ2Tour.fitted,[0,0,0]);assert.deepEqual(d.engines.JZStroker.owned,[0,0,0]);assert.deepEqual(d.street.fitted,[4,4,4]);assert.deepEqual(d.drift.fitted,[0,0,0]);assert.equal(d.xp,c.xp,'downgrading does not refund or charge XP');
});
test('fitting full kits or individual components never spends permanent XP',()=>{
 for(const track of U.tracks){let s=full();const kit=equip(s,track,5);for(let c=0;c<3;c++)s=equip(s,track,5,c);assert.equal(s.xp,kit.xp);const again=equip(s,track,5);assert.equal(again.xp,s.xp);}
});
test('locked and malformed hardware choices do not mutate the save',()=>{
 const s=U.create(100),before=JSON.stringify(s);for(const [track,tier,c]of [['engine',1,null],['street',5,null],['drift',-1,0],['street',NaN,0],['engine',2,5],['__proto__',1,0]])assert.equal(U.fit(s,track,'JZ2Tour',tier,c).ok,false);assert.equal(JSON.stringify(s),before);
});
test('XP rewards are bounded and duplicate receipts do not pay twice',()=>{
 const a=U.create(),b=U.award(a,'race:one',100);assert.equal(b.ok,true);assert.equal(b.state.xp,100);assert.equal(U.award(b.state,'race:one',100).ok,false);assert.equal(a.xp,0);
 for(const value of [-1,0,NaN,Infinity,1001,1.5])assert.equal(U.award(b.state,'race:bad',value).ok,false);
 let s=b.state;for(let i=0;i<100;i++)s=U.award(s,'race:'+i,100).state;assert.equal(s.receipts.length,64);assert.equal(s.earned,10100);
});
test('normalization migrates legitimate old ownership without subtracting spent XP',()=>{
 const s=U.create(5000);s.version=1;s.engines.JZ2Tour={owned:[1,1,1],fitted:[5,NaN,-2]};s.xp=999999;const a=U.normalize(s);assert.deepEqual(a.engines.JZ2Tour.fitted,[0,0,0]);assert.equal(a.xp,0);assert.equal(a.earned,0);assert.equal(a.version,3);
 assert.equal(U.normalize({version:1,earned:0,engines:{JZ2Tour:{owned:[5,5,5]}}}).engines.JZ2Tour.owned[0],0);
 for(const bad of [null,[],NaN,{version:999},{version:1,earned:Infinity}])assert.equal(U.normalize(bad).xp,0);
});
test('supporting fuel and engine parts cap an oversized turbo',()=>{
 let s=equip(full(),'engine',5,0),h=U.hardware(s,'JZ2Tour','street',profile);assert.ok(h.capacity<450);assert.equal(h.limiter,'Fuel system / cooling');const partial=h.capacity;s=equip(s,'engine',3,1);h=U.hardware(s,'JZ2Tour','street',profile);assert.ok(h.capacity>partial&&h.capacity<1000);assert.equal(h.limiter,'Engine internals');s=equip(s,'engine',5,2);h=U.hardware(s,'JZ2Tour','street',profile);assert.ok(h.capacity<=1000);
});
test('all six engine tiers have increasing output ceilings with distinct engine characteristics',()=>{
 for(const id of U.engines){let previous=0;for(let tier=0;tier<=5;tier++){const s=full();for(const part of Object.values(s.engines))part.owned=part.fitted=[tier,tier,tier];const h=U.hardware(s,id,'street',profile);assert.ok(h.capacity>previous);assert.ok(h.capacity<=1000);previous=h.capacity;}}
});
test('hardware clamps unsafe power, boost, revs, grip, mass and steering; assists remain freely adjustable',()=>{
 const state=U.create(),hw=U.hardware(state,'JZ2Tour','drift',profile),t=U.constrain({...profile.tune,hp:5000,torque:9000,boost:90,redline:20000,mass:200,steer:180,gripF:5,gripR:5,assist:1.4,dassist:.9},hw,profile);
 const scale=(1+.035*t.boost)/(1+.035*profile.tune.boost);assert.ok(t.hp*scale<=hw.capacity+.00001);assert.equal(t.boost,11);assert.equal(t.redline,6800);assert.equal(t.steer,60);assert.equal(t.gripF,hw.bounds.gripF[1]);assert.equal(t.mass,1250);assert.equal(t.assist,1.4);assert.equal(t.dassist,.9);assert.equal(t.powerCapacity,276);
});
test('Street and Drift kits change real tyre, steering and brake parameters at every tier',()=>{
 for(let tier=0;tier<=5;tier++){let s=equip(equip(full(),'street',tier),'drift',tier);const a=U.recommended(s,'JZ2Tour','street',profile,presets.street),b=U.recommended(s,'JZ2Tour','drift',profile,presets.drift);
  assert.ok(a.handling.gripR>b.handling.gripR);assert.ok(b.handling.steer>a.handling.steer);assert.ok(b.handling.slideAssist>a.handling.slideAssist);if(tier){assert.ok(a.handling.serviceBrake>b.handling.serviceBrake);assert.ok(a.handling.diffLock<b.handling.diffLock);}
 }
 const s=equip(equip(full(),'street',5),'drift',5),a=U.recommended(s,'JZ2Tour','street',profile,presets.street),b=U.recommended(s,'JZ2Tour','drift',profile,presets.drift);assert.ok(a.handling.gripF/presets.street.gripF>1.15);assert.ok(b.handling.steer/presets.drift.steer>1.15);assert.equal(a.handling.serviceBrake,1450);assert.equal(b.handling.serviceBrake,1250);
});
test('saved Street, Drift and car-specific profiles survive normalization without sharing values',()=>{
 let s=full();s=U.saveTune(s,'JZ2Tour@s14','street',{gripF:1.4,boost:20});s=U.saveTune(s,'JZ2Tour@s14','drift',{gripF:1.1,boost:15});s=U.saveTune(s,'JZ2Tour@fd','street',{gripF:1.3});s=U.normalize(JSON.parse(JSON.stringify(s)));assert.equal(s.tunes['JZ2Tour@s14'].street.gripF,1.4);assert.equal(s.tunes['JZ2Tour@s14'].drift.boost,15);assert.equal(s.tunes['JZ2Tour@fd'].street.gripF,1.3);
});
test('reputation cannot buy past story milestones, and earned parts fit freely',()=>{
 const C=globalThis.CAREER_CORE,s=U.create(10000);assert.equal(U.fit(s,'street','JZ2Tour',1).ok,false);s.story=C.normalize();
 for(const e of C.events.slice(0,9)){assert.equal(C.award(s.story,e.id,{success:true,time:100,score:e.scoreGoal||0,medal:2}),true);}
 const fit=U.fit(s,'street','JZ2Tour',1);assert.equal(fit.ok,true);assert.equal(fit.state.xp,10000);assert.equal(U.fit(fit.state,'engine','JZ2Tour',2).ok,false);assert.equal(U.rank(fit.state).level,17);
 assert.equal(U.fit(U.create(50),'street','JZ2Tour',1).ok,false);
});
