import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createControllerHub} from '../Drift Drive/controller-input.js';
const pad=(index,id='Xbox '+index)=>({index,id,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))});
const press=(p,i,value=1)=>{p.buttons[i]={value,pressed:value>.5};};

test('analog controls have dead zones, finite limits and one-shot gear/camera/reset buttons',()=>{
 const p=pad(3),hub=createControllerHub(()=>[null,null,null,p]);hub.poll(0);
 p.axes[0]=.56;press(p,7,.52);press(p,6,.28);press(p,5);
 let f=hub.poll(16)[0];assert.equal(f.index,3);assert.ok(Math.abs(f.steer+.5)<1e-6);assert.ok(Math.abs(f.throttle-.5)<1e-6);assert.ok(Math.abs(f.brake-.25)<1e-6);assert.equal(f.pressed[5],true);
 assert.equal(hub.poll(32)[0].pressed[5],false);p.axes[0]=NaN;press(p,7,Infinity);press(p,6,NaN);f=hub.poll(48)[0];assert.ok(f.steer===0);assert.equal(f.throttle,0);assert.equal(f.brake,0);
});
test('hot-unplug keeps player two assigned and immediately releases player one',()=>{
 const a=pad(2),b=pad(7);let pads=[a,b];const hub=createControllerHub(()=>pads);hub.poll();press(a,7);press(b,6);hub.poll();
 pads=[null,b];const f=hub.poll();assert.equal(f[0],null);assert.equal(f[1].index,7);assert.equal(f[1].brake,1);
 const c=pad(9);pads=[b,c];hub.poll();assert.equal(hub.frames[0].index,9);assert.equal(hub.frames[1].index,7);
});
test('held triggers are blocked after connection, menu transitions and lost focus until neutral',()=>{
 const p=pad(0);press(p,7);const hub=createControllerHub(()=>[p]);assert.equal(hub.poll()[0].throttle,0);
 press(p,7,0);hub.poll();press(p,7);assert.equal(hub.poll()[0].throttle,1);
 hub.release();assert.equal(hub.frames[0].throttle,0);assert.equal(hub.poll()[0].throttle,0);
 press(p,7,0);hub.poll();press(p,7);assert.equal(hub.poll()[0].throttle,1);
 hub.suspend(true);assert.equal(hub.poll()[0].throttle,0);hub.suspend(false);assert.equal(hub.poll()[0].throttle,0);
 press(p,7,0);hub.poll();press(p,7);assert.equal(hub.poll()[0].throttle,1);
});
test('menu navigation repeats at bounded intervals and unknown layouts do not drive',()=>{
 const p=pad(0),hub=createControllerHub(()=>[p]);hub.poll(0);press(p,13);assert.equal(hub.poll(16)[0].down,true);assert.equal(hub.poll(32)[0].down,false);assert.equal(hub.poll(417)[0].down,true);assert.equal(hub.poll(430)[0].down,false);
 p.mapping='';press(p,7);const f=hub.poll(600)[0];assert.equal(f.supported,false);assert.equal(f.throttle,0);assert.ok(f.pressed.every(v=>!v));
});
test('game input consumes the controller and stops throttle on disconnect without moving player two',async()=>{
 const {loadGame}=await import('./game-harness.mjs');const {game:g,context}=loadGame();g.boot();g.setStarted(true);
 const p=pad(3);context.navigator.getGamepads=()=>[null,null,null,p];g.updateControllerInput(0);const c=g.state.car1;
 press(p,7,.8);p.axes[0]=.5;g.updateControllerInput(16);g.readInput(c,1/60,0);assert.ok(c.inp.thr>.7);assert.ok(c.rawSteer<-.4);
 const second=pad(7);g.setSplit(true);context.navigator.getGamepads=()=>[p,second];g.updateControllerInput(24);press(second,7,.5);g.updateControllerInput(28);g.readInput(g.state.car2,1/60,1);assert.ok(g.state.car2.inp.thr>.4);
 context.navigator.getGamepads=()=>[null,second];g.updateControllerInput(32);g.readInput(c,1/60,0);g.readInput(g.state.car2,1/60,1);assert.equal(c.inp.thr,0);assert.equal(c.inp.clutch,false);assert.ok(g.state.car2.inp.thr>.4);assert.equal(g.controllerHub.frames[1].index,7);
});
