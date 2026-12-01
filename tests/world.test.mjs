import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {loadGame} from './game-harness.mjs';
const {game:g,context,Three}=loadGame();g.boot();
test('actual startup callback reaches ready with finite terrain, a car, and bounded tree batches',()=>{
  assert.equal(context.window.gameReady,true);
  assert.ok(g.arrays.N>1000);assert.equal(g.cars.length,1);
  for(const h of g.arrays.H)assert.ok(Number.isFinite(h));
  let tiles=0,batches=0,maxTrees=0;
  g.scene.traverse(o=>{if(o.userData.worldBatch==='trees'){batches++;maxTrees=Math.max(maxTrees,o.count);assert.ok(o.boundingSphere);}
    else if(o.userData.worldBatch==='terrain')tiles++;});
  assert.equal(tiles,196);assert.ok(batches>3);assert.ok(maxTrees<1000);
});
test('terrain query matches the rendered triangle at arbitrary interior points',()=>{
  const {H}=g.arrays;const {SEG,STEP,HALF}=g.world;
  for(const [tx,tz] of [[0.1,0.2],[0.7,0.8],[0.2,0.9]]){
    const ix=20,iz=30,k=iz*(SEG+1)+ix,[a,b,c,d]=[H[k],H[k+1],H[k+SEG+1],H[k+SEG+2]];
    const expected=tx+tz<=1?a+(b-a)*tx+(c-a)*tz:d+(c-d)*(1-tx)+(b-d)*(1-tz);
    assert.ok(Math.abs(g.terrainH(-HALF+(ix+tx)*STEP,-HALF+(iz+tz)*STEP)-expected)<1e-7);
  }
});
test('driving every road centre at 108 km/h does not launch at junctions',()=>{
  const c=g.cars[0],{RX,RZ,TXa,TZa}=g.arrays;let maxRise=0,maxAir=0,maxAt=null;
  for(const e of g.EDGES){g.placeCar(c,RX[e.s],RZ[e.s],0);
    for(let i=e.s;i<e.s+e.n-1;i++){
      const length=Math.hypot(RX[i+1]-RX[i],RZ[i+1]-RZ[i]),steps=Math.ceil(length/(30/240));
      for(let j=0;j<steps;j++){
        const t=j/steps;c.x=RX[i]+(RX[i+1]-RX[i])*t;c.z=RZ[i]+(RZ[i+1]-RZ[i])*t;
        c.yaw=Math.atan2(-TZa[i],TXa[i]);c.r=0;c.vwx=TXa[i]*30;c.vwz=TZa[i]*30;
        g.prePhys(c);g.step(c,1/240);maxRise=Math.max(maxRise,c.vyv);if(c.y-g.ground(c.x,c.z)>maxAir){maxAir=c.y-g.ground(c.x,c.z);maxAt={i,j,x:c.x,z:c.z,y:c.y,ground:g.ground(c.x,c.z),paved:g.pavedSurface(c.x,c.z),roadX:RX[i]+(RX[i+1]-RX[i])*t,roadZ:RZ[i]+(RZ[i+1]-RZ[i])*t};}
        assert.ok([c.x,c.z,c.y,c.vwx,c.vwz,c.r,c.rpm].every(Number.isFinite));
      }
    }}
  assert.equal(maxRise,0);assert.ok(maxAir<0.35,`max clearance ${maxAir}: ${JSON.stringify(maxAt)}`);
});
test('split-screen caps pixels and shadows, and restores solo settings',()=>{
  for(let i=0;i<3;i++){
    g.setSplit(true);assert.equal(g.cars.length,2);assert.equal(g.renderer.ratio,1);assert.equal(g.renderer.shadowMap.enabled,false);
    g.setSplit(false);assert.equal(g.cars.length,1);assert.equal(g.renderer.ratio,Math.min(1.5,Math.sqrt(1.8e6/(context.innerWidth*context.innerHeight))));assert.equal(g.renderer.shadowMap.enabled,true);
  }
});
test('camera frusta skip most terrain and tree geometry',()=>{
  const c=g.cars[0];g.updVisual(c,1/60);g.updCam(c,1/60,16/9);c.cam.updateMatrixWorld();
  const f=new Three.Frustum().setFromProjectionMatrix(new Three.Matrix4().multiplyMatrices(c.cam.projectionMatrix,c.cam.matrixWorldInverse));
  let all=0,visible=0;
  g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;
    if(o.userData.worldBatch){const tris=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;
      const count=tris*(o.isInstancedMesh?o.count:1);all+=count;if(f.intersectsObject(o))visible+=count;}});
  assert.ok(visible<all*0.65,`${visible}/${all}`);console.log(`Cullable world triangles: ${visible} visible of ${all}`);
});
test('the sole engine descriptor is live and backfire samples remain separate',()=>{
  assert.equal(context.window.ENGINE_SOUNDS.JZ2Tour.live,true);
  assert.equal(fs.existsSync(new URL('../Drift Drive/jdm-bank-JZ2Tour.js',import.meta.url)),false);
  assert.ok(context.window.SPARK_SOUNDS.length>0);
  for(const sample of context.window.SPARK_SOUNDS)assert.equal(Buffer.from(sample,'base64').toString('ascii',0,4),'OggS');
});

test('expanded map has a curved mountain expressway and named Japanese landscapes',()=>{
  assert.equal(g.world.WORLD,14000);assert.ok(g.PLACES.length>=12);
  const highways=g.EDGES.filter(e=>e.type==='highway');
  const length=highways.reduce((sum,e)=>sum+e.length,0);
  assert.ok(length>13000&&length<14500);
  const highwayHeights=highways.flatMap(e=>[...g.arrays.RH.slice(e.s,e.s+e.n)]);
  assert.ok(Math.max(...highwayHeights)-Math.min(...highwayHeights)>80);
  const surface=[];g.scene.traverse(o=>{if(o.userData.worldBatch)surface.push(o.userData.worldBatch);});
  for(const kind of ['bamboo','paddies','trees','roads','rails'])assert.ok(surface.includes(kind));
});
test('road surface matches collision across the full road width with no soil breaking through asphalt',()=>{
  const {RX,RZ,RW,TXa,TZa}=g.arrays;let checked=0;
  for(const e of g.EDGES)for(let j=0;j<e.n-1;j+=4){const i=e.s+j;
    for(const side of [-.94,-.5,0,.5,.94]){
      const x=RX[i]-TZa[i]*RW[i]*side,z=RZ[i]+TXa[i]*RW[i]*side,p=g.pavedSurface(x,z);
      assert.ok(p,`missing paved road ${i} side ${side}`);const soil=g.soilSurface(x,z);if(soil)assert.ok(soil.h<p.h-.005&&soil.h>p.h-.03,`soil crosses asphalt at ${i}: ${soil.h-p.h}`);
      assert.ok(Math.abs(g.ground(x,z)-p.h)<1e-7);checked++;
    }}
  assert.ok(checked>30000);
});
test('crossing paved seams does not create height steps across the driving width',()=>{
  const {RX,RZ,RW,TXa,TZa}=g.arrays;let maxStep=0;
  for(const e of g.EDGES)for(let j=1;j<e.n-1;j+=8){const i=e.s+j,w=RW[i];let previous=null;
    for(let offset=-w*.95;offset<=w*.95;offset+=.35){const p=g.pavedSurface(RX[i]-TZa[i]*offset,RZ[i]+TXa[i]*offset);
      if(p&&previous){maxStep=Math.max(maxStep,Math.abs(p.h-previous.h));assert.ok(Math.abs(p.h-previous.h)<.075,`height seam at ${i}: ${p.h-previous.h}`);}previous=p;}
  }
  console.log(`Maximum cross-road sample step ${maxStep.toFixed(5)} m`);
});
test('clipped road polygons do not duplicate asphalt at crossings or hairpins',()=>{
  const seen=new Set(),ids=new Map(g.ROAD_SKIN.map((p,i)=>[p,i]));let checked=0;
  for(const entries of g.SKIN_GRID.values())for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
    const a=entries[i],b=entries[j];
    if(a.bounds.minX>=b.bounds.maxX-1e-5||a.bounds.maxX<=b.bounds.minX+1e-5||a.bounds.minZ>=b.bounds.maxZ-1e-5||a.bounds.maxZ<=b.bounds.minZ+1e-5)continue;
    const key=ids.get(a)+':'+ids.get(b);if(seen.has(key))continue;seen.add(key);
    let poly=a.poly;for(let k=0;k<b.poly.length&&poly.length;k++)poly=g.clipHalf(poly,b.poly[k],b.poly[(k+1)%b.poly.length],true);
    assert.ok(!poly.length||Math.abs(g.polyArea(poly))<.0001,`overlapping roads ${a.i}/${b.i}`);checked++;
  }
  assert.ok(checked>100);console.log(`Checked ${checked} potentially overlapping road polygon pairs`);
});
test('all paved road profiles respect climbable grade limits',()=>{
  const {RX,RZ,RH}=g.arrays;for(const e of g.EDGES)for(let j=0;j<e.n-1;j++){
    const i=e.s+j,grade=Math.abs(RH[i+1]-RH[i])/Math.hypot(RX[i+1]-RX[i],RZ[i+1]-RZ[i]);
    assert.ok(grade<=e.maxGrade+.0001,`grade ${grade} at ${i}`);
  }
});
test('supporting road planes remain climbable and do not pull cars toward cut banks',()=>{
  for(const skin of g.ROAD_SKIN){const grade=Math.hypot(skin.plane.gx,skin.plane.gz),limit=g.EDGES[skin.owner].maxGrade;
    assert.ok(grade<=limit+.00005,`steep rendered face ${skin.i}: ${grade}`);}
  const c=g.cars[0],{RX,RZ,RW,TXa,TZa}=g.arrays;
  for(const e of g.EDGES){const i=e.s+Math.floor(e.n/2),x=RX[i]-TZa[i]*RW[i]*.92,z=RZ[i]+TXa[i]*RW[i]*.92,p=g.pavedSurface(x,z);
    if(!p)continue;g.placeCar(c,x,z,0);g.prePhys(c);
    assert.ok(Math.abs(c.gfx+g.P.mass*9.81*p.gx)<1e-6);assert.ok(Math.abs(c.gfz+g.P.mass*9.81*p.gz)<1e-6);}
});
test('every baseline engine launches uphill against a 14 percent incline load',()=>{
  const c=g.cars[0],e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),{RX,RZ,TXa,TZa}=g.arrays;
  for(const name of Object.keys(g.ENGINE_PROFILES)){
    g.selectEngine(name,'factory');g.placeCar(c,RX[i],RZ[i],Math.atan2(-TZa[i],TXa[i]));
    c.muF=g.P.gripF;c.muR=g.P.gripR;c.inWater=false;Object.assign(c.inp,{thr:1,brk:0,hb:false,clutch:false});
    c.gfx=-g.P.mass*9.81*.14*TXa[i];c.gfz=-g.P.mass*9.81*.14*TZa[i];
    for(let tick=0;tick<960;tick++)g.step(c,1/240);
    const progress=(c.x-RX[i])*TXa[i]+(c.z-RZ[i])*TZa[i];
    assert.ok(progress>5&&c.vx>2,`${name} failed uphill: progress ${progress}, speed ${c.vx}`);
  }
  g.selectEngine('2JZ','factory');
});
test('automatic gears hold a burnout and avoid wheel-RPM shift hunting',()=>{
  const c=g.cars[0];g.placeCar(c,0,0,0);c.gear=1;c.vx=2;c.wR=(g.P.redline-50)/(g.ratioOf(1)*60/(2*Math.PI));c.rpm=g.P.redline-50;c.inp.thr=1;
  for(let i=0;i<120;i++)g.updateAutoShift(c);
  assert.equal(c.gear,1);assert.equal(c.cutT,0);
});
test('a 1st to 2nd shift clears stale cuts and restores drive torque under hill load',()=>{
  const c=g.cars[0],e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),{RX,RZ,TXa,TZa}=g.arrays;
  g.placeCar(c,RX[i],RZ[i],Math.atan2(-TZa[i],TXa[i]));c.gear=1;c.vwx=TXa[i]*3;c.vwz=TZa[i]*3;c.vx=3;
  c.wR=(g.P.redline-100)/(g.ratioOf(1)*60/(2*Math.PI));c.rpm=g.P.redline-100;c.cutT=.07;c.limT=.15;c.spool=1;
  Object.assign(c.inp,{thr:1,brk:0,hb:false,clutch:false});c.gfx=-g.P.mass*9.81*.14*TXa[i];c.gfz=-g.P.mass*9.81*.14*TZa[i];
  assert.equal(g.shift(c,1),true);assert.equal(c.gear,2);assert.equal(c.cutT,0);assert.equal(c.limT,0);
  let powered=0;for(let tick=0;tick<96;tick++){g.step(c,1/240);g.updateAutoShift(c);if(c.driveTorque>100)powered++;}
  assert.equal(c.gear,2);assert.ok(powered>25);assert.equal(c.cutT,0);assert.ok(c.vx>3);
});
test('three live engines retain editable output, gearing and the original 2JZ default',()=>{
  assert.deepEqual(Object.keys(g.ENGINE_PROFILES),['JZ2Tour','JZStroker','BigSix']);assert.deepEqual(Object.keys(context.window.ENGINE_SOUNDS),['JZ2Tour','JZStroker','BigSix']);
  g.selectEngine('JZ2Tour','factory');const hp=g.P.hp,final=g.P.final;
  g.selectEngine('JZ2Tour','drift');assert.ok(g.P.hp>hp&&g.P.final>final);g.P.boost=19;
  g.selectEngine('JZ2Tour','highway');assert.ok(g.P.hp>hp&&g.P.final<final);g.P.boost=19;g.selectEngine('JZ2Tour');assert.equal(g.P.boost,19);
  const engine=g.P.engine;g.selectEngine('RB25');g.selectEngine('toString');assert.equal(g.P.engine,engine);g.selectEngine('JZ2Tour','factory');
});
test('clutch kick produces a controllable wheel-slip burst without a forced sideways impulse',()=>{
  const c=g.cars[0];g.placeCar(c,0,0,0);c.gear=2;c.inp.thr=1;c.rpm=6500;c.clutchHeld=.15;c.wR=20/.32;c.vwx=20;c.vwz=4;
  const before={wheel:c.wR,x:c.vwx,z:c.vwz,yaw:c.yaw};
  assert.equal(g.clutchKick(c,g.ratioOf(2),20),true);assert.ok(c.wR>before.wheel);assert.ok(c.kickTimer>0);
  assert.equal(c.vwx,before.x);assert.equal(c.vwz,before.z);assert.equal(c.yaw,before.yaw);
  assert.ok(g.slideSupport(c,20,6)>0);c.inp.thr=0;assert.equal(g.slideSupport(c,20,6),0);
  c.inp.thr=1;const strength=g.P.clutchKick;g.P.clutchKick=0;assert.equal(g.clutchKick(c,g.ratioOf(2),20),false);g.P.clutchKick=strength;
  g.placeCar(c,0,0,0);assert.equal(c.kickTimer,0);
});
test('releasing a revved clutch triggers one kick; handbrake release does not',()=>{
  const c=g.cars[0],q=g.nearestRoad(100,g.world.NODES[16][1]);g.placeCar(c,q.px,q.pz,0);c.gear=2;c.vwx=14;c.wR=14/.32;c.rpm=6300;
  Object.assign(c.inp,{thr:1,brk:0,hb:false,clutch:true});
  for(let i=0;i<24;i++){g.prePhys(c);g.step(c,1/240);}
  c.inp.clutch=false;g.step(c,1/240);assert.ok(c.kickTimer>0);const timer=c.kickTimer;
  for(let i=0;i<12;i++)g.step(c,1/240);assert.ok(c.kickTimer<timer);assert.equal(c.clutchHeld,0);
  g.placeCar(c,q.px,q.pz,0);Object.assign(c.inp,{thr:1,brk:0,hb:true,clutch:false});
  for(let i=0;i<24;i++)g.step(c,1/240);c.inp.hb=false;g.step(c,1/240);assert.equal(c.kickTimer,0);
});
test('slide support sustains lateral motion while manual countersteering keeps priority',()=>{
  g.selectEngine('2JZ','factory');const c=g.cars[0],q=g.nearestRoad(100,g.world.NODES[16][1]),old=g.P.slideAssist;
  function run(support){g.P.slideAssist=support;g.placeCar(c,q.px,q.pz,0);c.gear=2;c.vwx=20;c.vwz=-7;c.wR=20/.32;c.inp.thr=1;c.inp.brk=0;c.inp.clutch=false;c.inp.hb=false;
    let sideways=0;for(let i=0;i<120;i++){if(i%4===0)g.prePhys(c);g.step(c,1/240);sideways+=Math.abs(c.vy)/240;}return sideways;}
  const base=run(0),supported=run(.9);assert.ok(supported>base,`${supported} <= ${base}`);g.P.slideAssist=old;
  g.placeCar(c,q.px,q.pz,0);c.vx=20;c.vy=8;c.inp.thr=1;c.kickTimer=.6;
  g.keys.KeyA=true;g.readInput(c,1/60,0);assert.ok(c.rawSteer>0);assert.ok(c.steer>0);delete g.keys.KeyA;
});
test('travel reaches each landscape and is blocked during an active race',()=>{
  const c=g.cars[0];for(let i=0;i<g.PLACES.length;i++){g.travelToPlace(i);assert.ok(g.PLACES[i].siteId?g.pavedSurface(c.x,c.z):g.nearestRoad(c.x,c.z).d<1);assert.equal(c.vyv,0);}
  g.race.active=true;const x=c.x,z=c.z;g.travelToPlace(0);assert.equal(c.x,x);assert.equal(c.z,z);g.race.active=false;
});
test('route planner follows the highway and creates ordered directional gates',()=>{
  g.presetCourse('highway');assert.ok(g.race.length>12500&&g.race.length<14500);assert.ok(g.race.course.length>60);
  let previous=0;for(const gate of g.race.course){assert.ok(gate.distance>previous);previous=gate.distance;}
  assert.ok(Math.max(...g.race.route.map(p=>p.z))-Math.min(...g.race.route.map(p=>p.z))>1500);
  const gate=g.race.course[10],point=(along,side=0,height=0)=>({x:gate.x+gate.tx*along-gate.tz*side,z:gate.z+gate.tz*along+gate.tx*side,y:gate.y+height});
  assert.equal(g.crossesGate(point(-30),point(30),gate),true);
  assert.equal(g.crossesGate(point(30),point(-30),gate),false);
  assert.equal(g.crossesGate(point(-30,gate.width+4),point(30,gate.width+4),gate),false);
  assert.equal(g.crossesGate(point(-30,0,8),point(30,0,8),gate),false);
});
test('race countdown freezes cars; gates, recovery penalties and completion work end to end',()=>{
  const oldPerformance=context.performance;let now=0;context.performance={now:()=>now};
  g.presetCourse('highway');assert.equal(g.startRace(),true);const c=g.cars[0],x=c.x;
  c.inp.thr=1;g.step(c,1/240);assert.equal(c.x,x);assert.equal(c.frozen,true);
  now=3001;g.updRace();assert.equal(g.race.state,'run');assert.equal(c.frozen,false);
  g.recoverRaceCar(c);assert.equal(g.race.players[0].penalty,5);
  const p=g.race.players[0];
  for(const gate of g.race.course){
    p.previous={x:gate.x-gate.tx*5,z:gate.z-gate.tz*5,y:gate.y};
    c.x=gate.x+gate.tx*5;c.z=gate.z+gate.tz*5;c.y=gate.y;now+=3000;g.updRace();
  }
  assert.equal(p.done,true);assert.equal(p.next,g.race.total);assert.equal(g.race.state,'done');assert.ok(p.time>5);
  g.endRace();context.performance=oldPerformance;
});
test('circuits require every checkpoint on every lap',()=>{
  const oldPerformance=context.performance;let now=0;context.performance={now:()=>now};
  g.race.cps=[0,1,3].map(i=>({x:g.world.NODES[i][0],z:g.world.NODES[i][1]}));g.race.loop=true;g.race.laps=2;g.startRace();now=3001;g.updRace();
  const c=g.cars[0],p=g.race.players[0],n=g.race.course.length;
  for(let i=0;i<n*2;i++){const gate=g.race.course[i%n];p.previous={x:gate.x-gate.tx*4,z:gate.z-gate.tz*4,y:gate.y};
    c.x=gate.x+gate.tx*4;c.z=gate.z+gate.tz*4;c.y=gate.y;now+=2000;g.updRace();if(i===n-1)assert.equal(p.done,false);}
  assert.equal(p.done,true);assert.ok(Number.isFinite(p.bestLap));g.endRace();context.performance=oldPerformance;
});

class Param {
  constructor(){this.value=0;}
  setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v;}
  setValueAtTime(v){this.value=v;}
  exponentialRampToValueAtTime(v){this.value=v;}
  linearRampToValueAtTime(v){this.value=v;}
}
class AudioNode {
  constructor(){this.gain=new Param();this.frequency=new Param();this.Q=new Param();this.pan=new Param();this.playbackRate=new Param();this.delayTime=new Param();this.connections=[];this.stopped=false;}
  connect(n){this.connections.push(n);}disconnect(){this.connections=[];}start(time){this.startedAt=time;}stop(time){this.stoppedAt=time;this.stopped=true;}
}
class AudioBuffer {
  constructor(ch,len,sr){this.numberOfChannels=ch;this.length=len;this.sampleRate=sr;this.duration=len/sr;this.data=Array.from({length:ch},()=>new Float32Array(len));}
  getChannelData(ch){return this.data[ch];}
}
class FakeAudioContext {
  constructor(){this.sampleRate=44100;this.currentTime=1;this.destination=new AudioNode();}
  createBuffer(ch,len,sr){return new AudioBuffer(ch,len,sr);}
  async decodeAudioData(bytes){assert.ok(bytes.byteLength>44);const b=this.createBuffer(1,4410,44100);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.sin(i/10)*0.5;return b;}
  resume(){return Promise.resolve();}suspend(){return Promise.resolve();}
}
for(const name of ['Gain','BufferSource','DynamicsCompressor','Convolver','BiquadFilter','Delay','StereoPanner','Oscillator'])FakeAudioContext.prototype['create'+name]=()=>new AudioNode();
// Shared fixture also permits running menu/radio tests by name on their own.
context.ENGINE_SOUNDS=context.window.ENGINE_SOUNDS;context.AudioContext=FakeAudioContext;
context.fetch=async path=>({ok:true,arrayBuffer:async()=>{
  const b=fs.readFileSync(new URL('../Drift Drive/'+path,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}});
test('engine tuning and split toggles keep the live-only graph and release old effect nodes',async()=>{
  g.initAudio();await Promise.resolve();const first=g.cars[0].au;
  assert.equal(first.layers,undefined);assert.equal(first.recordedBus,undefined);
  for(const rpm of [950,2800,4800,6800,7900]){g.cars[0].rpm=rpm;g.updAudio(g.cars[0],1/60,30,0);}
  for(const tune of ['factory','drift','highway']){g.selectEngine('JZ2Tour',tune);assert.equal(g.cars[0].au,first);}
  for(let i=0;i<5;i++){g.setSplit(true);const a=g.cars[1].au;assert.ok(a);assert.equal(a.layers,undefined);g.setSplit(false);
    assert.ok(a.srcs.every(n=>n.stopped&&n.connections.length===0));assert.equal(a.out.connections.length,0);}
  g.selectEngine('JZ2Tour','factory');
});

test('road verges join soil within centimetres and edge poses remain upright',()=>{
  const c=g.cars[0];let samples=0;
  for(const skin of g.ROAD_SKIN.filter((_,i)=>i%61===0))for(let j=0;j<skin.poly.length;j++){
    const a=skin.poly[j],b=skin.poly[(j+1)%skin.poly.length],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.3)continue;
    const x=(a.x+b.x)/2+dz/len*.015,z=(a.z+b.z)/2-dx/len*.015;if(g.pavedSurface(x,z))continue;
    const soil=g.soilSurface(x,z);if(!soil)continue;
    const p=skin.plane,expected=p.h+p.gx*(x-p.x)+p.gz*(z-p.z);
    assert.ok(Math.abs(soil.h-expected)<.15,`verge step ${Math.abs(soil.h-expected)} at ${x},${z} road ${skin.i}`);samples++;
    g.placeCar(c,x,z,Math.atan2(-dz,dx));g.updVisual(c,1/60);
    const up=new Three.Vector3(0,1,0).applyQuaternion(c.q);assert.ok(up.y>.88);
    for(const w of c.wheels)assert.ok(Math.abs(w.pivot.position.y-.32)<=.07001);
  }
  assert.ok(samples>50);
});
test('clutch kick bounds wheel-speed gain and transfers only stored engine energy',()=>{
  g.selectEngine('2JZ','factory');const c=g.cars[0];g.placeCar(c,0,0,0);
  c.gear=2;c.inp.thr=1;c.rpm=7200;c.clutchHeld=.2;c.wR=25;
  const old=c.wR,ratio=g.ratioOf(2),energy=.5*g.P.inertia*((c.rpm*2*Math.PI/60)**2-(old*ratio)**2);
  assert.equal(g.clutchKick(c,ratio,8),true);assert.ok((c.wR-old)*.32<=4.50001);
  assert.ok(c.kickEnergy<=energy*.85+.001);assert.equal(c.kickTorque,0);assert.ok(c.kickTimer<=.45);
});
test('turbo tone stays silent and one loaded lift produces one smooth BOV',async()=>{
  g.selectEngine('2JZ','factory');const c=g.cars[0];
  c.turboLiftArmed=false;c.turboCooldown=0;c.lastSpool=0;c.spool=1;c.rpm=4000;c.inp.thr=1;
  const count=c.au.bovCount||0;for(let i=0;i<30;i++)g.updAudio(c,1/60,15,0);
  assert.equal(c.au.tg.gain.value,0);assert.equal(c.au.bovCount||0,count);
  for(let i=29;i>=0;i--){c.inp.thr=i/30;g.updAudio(c,1/60,15,0);}
  assert.equal(c.au.bovCount,count+1);for(let i=0;i<120;i++)g.updAudio(c,1/60,15,0);
  assert.equal(c.au.bovCount,count+1);
  const volume=g.P.turboVolume;g.P.turboVolume=0;g.playBlowOffValve(c.au,1);assert.equal(c.au.bovCount,count+1);g.P.turboVolume=volume;
});
test('traffic is bounded, yields to players, and disables itself on slow frames',()=>{
  g.endRace();g.setSplit(false);g.P.trafficMode=1;g.traffic.tier=2;g.setStarted(true);
  assert.equal(g.trafficLimit(),6);assert.equal(g.traffic.meshes.length,5);
  assert.ok(g.traffic.meshes.every(m=>m.isInstancedMesh&&!m.castShadow));
  g.setSplit(true);assert.equal(g.trafficLimit(),4);g.setSplit(false);
  const v=g.traffic.vehicles[0],c=g.cars[0],edge=g.EDGES.findIndex(e=>e.type==='highway');
  Object.assign(v,{edge,s:g.EDGES[edge].length/2,active:true,speed:15,x:0,z:0,fx:1,fz:0});
  g.placeCar(c,10,0,0);c.vwx=0;c.vwz=0;assert.ok(g.trafficTarget(v)<5);
  const y=c.y,vy=c.vyv;Object.assign(v,{x:c.x+1,z:c.z,y:c.y,speed:10});g.collideTraffic(c,1/240);
  assert.equal(c.y,y);assert.equal(c.vyv,vy);assert.ok(Math.abs(c.r)<=2.5);
  for(let i=0;i<100;i++)g.updateTrafficBudget(.1);assert.equal(g.trafficLimit(),0);
  for(let i=0;i<1000;i++)g.updateTrafficBudget(1/60);assert.equal(g.trafficLimit(),6);
  g.P.trafficMode=0;g.updateTraffic(1/60);assert.ok(g.traffic.vehicles.every(v=>!v.active));g.P.trafficMode=1;
  g.traffic.timer=0;const before=g.traffic.aiSteps;for(let i=0;i<60;i++)g.updateTraffic(1/60);
  assert.ok(g.traffic.aiSteps-before>=9&&g.traffic.aiSteps-before<=10);g.setStarted(false);
});
test('approved Silvia uses blueprint geometry with a laptop LOD',()=>{
  const c=g.cars[0];assert.match(c.root.userData.model,/S14/);const d=c.root.userData.dimensions;
  assert.ok(d.length>4.6&&d.length<4.8);let triangles=0;c.root.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
  assert.ok(triangles<130000);assert.equal(c.root.userData.approvedSilvia,true);
});

test('arcade menu selects both modes and freezes the run while paused',()=>{
  assert.equal(g.startMode(true),true);assert.equal(g.state.started,true);assert.equal(g.cars.length,2);
  g.openMainMenu();const c=g.cars[0],x=c.x,z=c.z;c.vwx=15;c.inp.thr=1;g.frame();
  assert.equal(g.state.started,false);assert.equal(c.x,x);assert.equal(c.z,z);assert.equal(g.physicsClock.accumulator,0);
  assert.equal(context.document.getElementById('menu-controls').style.display,'block');
  assert.equal(g.startMode(false),true);assert.equal(g.cars.length,1);assert.equal(g.state.split,false);g.openMainMenu();
});
test('street and drift setups change handling while preserving engine configuration',()=>{
  const engine=g.P.engine,power=g.P.hp,gears=g.P.g1;
  g.applyHandlingPreset('street');assert.ok(g.P.gripR>g.P.gripF);assert.ok(g.P.slideAssist<.1);const lock=g.P.steer,kick=g.P.clutchKick;
  g.applyHandlingPreset('drift');assert.ok(g.P.steer>lock);assert.ok(g.P.clutchKick>kick);assert.ok(g.P.slideAssist>.3);
  assert.equal(g.P.engine,engine);assert.equal(g.P.hp,power);assert.equal(g.P.g1,gears);assert.equal(g.applyHandlingPreset('missing'),false);
});
test('traffic has solid oriented contacts that stop frontal penetration without lifting the car',()=>{
  g.setSplit(false);g.P.trafficMode=1;g.traffic.tier=2;for(const v of g.traffic.vehicles)v.active=false;
  const c=g.cars[0],v=g.traffic.vehicles[0];g.placeCar(c,-4.2,0,0);Object.assign(v,{active:true,x:0,z:0,y:c.y,fx:1,fz:0,speed:0});
  c.vwx=40;c.vwz=0;const y=c.y,vertical=c.vyv;
  assert.ok(g.trafficContact(c,v));g.collideTraffic(c,1/240);assert.equal(g.trafficContact(c,v),null);assert.ok(c.vwx<=0);
  assert.equal(c.y,y);assert.equal(c.vyv,vertical);assert.ok(v.hold>=1);
  g.placeCar(c,0,5,Math.PI/4);assert.equal(g.trafficContact(c,v),null);v.active=false;
});
test('solo backfire sound and flame use the same audio event and stay out of split-screen',()=>{
  g.setStarted(true);g.setSplit(false);g.initAudio();const c=g.cars[0],ac=g.state.AC;ac.currentTime=10;
  c.nextBackfire=0;c.exhaustFuel=.8;c.exhaustHeat=.85;c.backfireClock=ac.currentTime;c.backfireArmed=false;c.lastFxGear=c.gear;c.lastFxCut=false;c.cutT=0;c.rpm=5000;c.inp.thr=1;g.updateBackfire(c);
  const before=c.backfireCount||0;c.inp.thr=0;g.updateBackfire(c);assert.equal(c.backfireCount,before+1);
  const event=c.backfireEvent;assert.ok(event.at>10);assert.equal(event.source.startedAt,event.at);g.updateSoloFX(0);assert.equal(c.fxFlame.visible,false);
  ac.currentTime=event.at+.02;g.updateSoloFX(0);assert.equal(c.fxFlame.visible,true);
  g.updateBackfire(c);assert.equal(c.backfireCount,before+1);assert.equal(g.triggerBackfire(c),false);
  ac.currentTime=event.until+.01;g.updateSoloFX(0);assert.equal(c.fxFlame.visible,false);
  event.source.onended();assert.equal(event.source.connections.length,0);
  g.setSplit(true);ac.currentTime+=1;assert.equal(g.triggerBackfire(c),false);g.updateSoloFX(0);assert.equal(c.fxFlame.visible,false);
  g.setSplit(false);g.setStarted(false);
});
test('solo graphics reduce their budget after slow frames and recover without changing split settings',()=>{
  g.setStarted(true);g.soloQuality.tier=1;g.soloQuality.ema=1/60;g.soloQuality.slow=g.soloQuality.fast=0;g.applyRenderQuality();
  assert.ok(g.roadRenderMats.every(m=>m.normalMap));for(let i=0;i<100;i++)g.updateSoloBudget(.08);
  assert.equal(g.soloQuality.tier,0);assert.equal(g.renderer.shadowMap.enabled,false);assert.ok(g.roadRenderMats.every(m=>!m.normalMap));
  for(let i=0;i<1200;i++)g.updateSoloBudget(1/60);assert.equal(g.soloQuality.tier,1);assert.equal(g.renderer.shadowMap.enabled,true);
  g.setSplit(true);assert.equal(g.renderer.shadowMap.enabled,false);assert.equal(g.renderer.ratio,1);g.setSplit(false);g.setStarted(false);
});
test('analog instruments follow speed and RPM, clamp needles, and cap redraws at 30 Hz',()=>{
  const c=g.cars[0],a=c.hud.analog;a.last=-Infinity;a.speed=a.rpm=0;c.vwx=20;c.vwz=0;c.rpm=6000;
  g.updateAnalogGauge(c,1000);assert.equal(a.rpm,2400);assert.ok(Math.abs(a.speed-28.8)<1e-8);
  g.updateAnalogGauge(c,1010);assert.equal(a.rpm,2400);g.updateAnalogGauge(c,1040);assert.ok(a.rpm>2400);
  assert.equal(g.dialAngle(-10,320),g.dialAngle(0,320));assert.equal(g.dialAngle(500,320),g.dialAngle(320,320));
});

test('drift stabilizer opposes growing spin with bounded torque and fades for player input',()=>{
  g.applyHandlingPreset('drift');const c=g.cars[0];g.placeCar(c,0,0,0);c.r=-1.5;c.rawSteer=0;c.inp.hb=false;c.inp.clutch=false;c.kickTimer=0;
  const inertia=g.P.mass*1.52,help=g.driftYawAssist(c,20,25,inertia);
  assert.ok(help>0&&help<=inertia*2.5);c.rawSteer=1;assert.ok(g.driftYawAssist(c,20,25,inertia)<help);
  c.rawSteer=0;c.inp.hb=true;assert.ok(g.driftYawAssist(c,20,25,inertia)<help);c.inp.hb=false;
  assert.equal(g.driftYawAssist(c,20,1,inertia),0);const vx=c.vwx,vz=c.vwz;g.driftYawAssist(c,20,25,inertia);assert.equal(c.vwx,vx);assert.equal(c.vwz,vz);
});
test('camera spring is stable and frame-rate independent for a fixed target',()=>{
  const ends=[];for(const hz of [30,60,120]){let p=0,v=0;for(let i=0;i<hz;i++)[p,v]=g.cameraSpring(p,v,10,12,1/hz);assert.ok(p>9.9&&p<=10);ends.push(p);}
  assert.ok(Math.max(...ends)-Math.min(...ends)<1e-10);
});
test('solo smoke is denser and prolonged heat flames are brief, bounded and disabled in split-screen',()=>{
  g.setStarted(true);g.setSplit(false);g.soloQuality.tier=1;const c=g.cars[0],point=new Three.Vector3();
  const index=g.smokeState.head;g.emit(c,point,1);const solo=g.smokeState.alpha[index];
  g.setSplit(true);const next=g.smokeState.head;g.emit(c,point,1);assert.ok(solo>g.smokeState.alpha[next]*1.5);g.setSplit(false);
  Object.assign(c,{tireHeat:1,burnTime:0,heatBursts:0,nextHeatBurst:0,heatFireUntil:0,wR:70,vx:0,contact:1});
  g.updateTyreHeatFX(c,1);assert.equal(c.heatBursts,0);c.burnTime=8.1;g.updateTyreHeatFX(c,1/60);assert.equal(c.heatBursts,1);assert.equal(c.heatFlames.visible,true);
  for(let i=0;i<100;i++)g.updateTyreHeatFX(c,1/60);assert.ok(c.heatBursts<=3);
  g.setSplit(true);g.updateTyreHeatFX(c,0);assert.equal(c.heatFlames.visible,false);g.setSplit(false);c.tireHeat=0;g.updateTyreHeatFX(c,10);assert.equal(c.heatBursts,0);g.setStarted(false);
});
test('solo JDM detail is pooled and removed from split-screen rendering',()=>{
  g.soloQuality.tier=1;g.setSplit(false);const c=g.cars[0];g.applyRenderQuality();assert.equal(c.jdm.visible,true);assert.ok(c.detailWheels.every(m=>m.visible));
  g.setSplit(true);assert.equal(c.jdm.visible,false);assert.ok(c.detailWheels.every(m=>!m.visible));g.setSplit(false);
});
test('west-coast expansion connects new road types and a driveable covered tunnel',()=>{
  for(const type of ['coast','industrial','tunnel'])assert.ok(g.EDGES.some(e=>e.type===type));assert.equal(g.TUNNELS.length,1);
  const t=g.TUNNELS[0],e=g.EDGES[t.edge],i=e.s+Math.floor(e.n/2),a=g.arrays,c=g.cars[0];
  assert.ok(t.length>800&&t.clearance>6);assert.ok(t.mesh.geometry.boundingSphere);assert.ok(t.fixtures.count<100);
  g.placeCar(c,a.RX[i],a.RZ[i],Math.atan2(-a.TZa[i],a.TXa[i]));g.prePhys(c);assert.equal(c.tunnelRoad,true);
  c.x-=a.TZa[i]*a.RW[i];c.z+=a.TXa[i]*a.RW[i];const y=c.y;g.collideTunnel(c);const q=g.nearestRoad(c.x,c.z);assert.ok(q.d<a.RW[i]);assert.equal(c.y,y);
});
test('removed sound banks are not shipped and backfire samples are retained',()=>{
  assert.deepEqual(Object.keys(context.window.ENGINE_SOUNDS),['JZ2Tour','JZStroker','BigSix']);assert.ok(context.window.SPARK_SOUNDS.length>0);
  for(const id of ['JZ1Street','RB26Tour','RotaryTour'])assert.equal(fs.existsSync(new URL('../Drift Drive/jdm-bank-'+id+'.js',import.meta.url)),false);
});
test('V4 weather changes lighting and rain budgets without taking tyre grip away',()=>{
  g.setSplit(false);g.soloQuality.tier=1;g.applyRenderQuality();const grip=[g.P.gripF,g.P.gripR],c=g.cars[0];
  assert.equal(g.setCruiseEnvironment('night',false),true);assert.equal(g.stars.visible,true);assert.ok(c.headlights.some(l=>l.visible&&l.intensity>0));
  g.setSplit(true);assert.ok(g.cars.every(c=>c.headlights.every(l=>!l.visible)));g.setCruiseEnvironment('night',true);g.updateWeatherFX(1/60);
  assert.equal(g.stars.visible,false);assert.ok(g.rainEffect.geometry.drawRange.count<=1200);assert.ok(g.roadRenderMats.every(m=>m.roughness<.6));
  const splitGrip=[g.P.gripF,g.P.gripR];g.setCruiseEnvironment('day',false);g.setCruiseEnvironment('night',true);assert.deepEqual([g.P.gripF,g.P.gripR],splitGrip);assert.equal(g.setCruiseEnvironment('invalid'),false);g.setSplit(false);assert.deepEqual([g.P.gripF,g.P.gripR],grip);g.setCruiseEnvironment('day',false);
});
test('all seven cruise stops have connected paved driveways and persist one postcard per stop',()=>{
  g.race.active=false;g.cruiseProgress.visited={};assert.equal(g.CRUISE_SITES.length,7);
  for(const site of g.CRUISE_SITES){assert.ok(site.lot);const lot=site.lot;
    for(let t=0;t<=1;t+=.05){const x=lot.anchor.x+(lot.x-lot.anchor.x)*t,z=lot.anchor.z+(lot.z-lot.anchor.z)*t;assert.ok(g.pavedSurface(x,z),`unpaved driveway at ${site.id} ${t}`);}
    assert.equal(g.travelToCruiseSite(site.id),true);assert.ok(g.pavedSurface(g.cars[0].x,g.cars[0].z));assert.equal(g.cruiseProgress.visited[site.id],true);assert.equal(g.visitCruiseSite(site.id),false);
  }
  const saved=JSON.parse(context.localStorage.getItem('dd-progress-v4'));assert.equal(Object.keys(saved.visited).length,7);const c=g.cars[0],x=c.x,z=c.z;g.race.active=true;assert.equal(g.travelToCruiseSite('store'),false);assert.equal(c.x,x);assert.equal(c.z,z);g.race.active=false;
});
test('personal builds are independent per player, save locally and preserve handling physics',()=>{
  g.setSplit(true);const [a,b]=g.cars,oldB=b.build.paint,engine=g.P.engine,grip=g.P.gripR,radius=a.wheels[0].pivot.position.y;
  g.applyPlayerBuild(a,{paint:'#284455',wheels:'five',ride:'low',kit:'drift',exhaust:'mellow',interior:'red',decal:'postcard'});
  assert.equal(a.build.paint,'#284455');assert.equal(b.build.paint,oldB);assert.equal(a.build.decal,'postcard');assert.ok(a.body.position.y<0);assert.equal(a.wheels[0].pivot.position.y,radius);
  g.applyPlayerBuild(b,{paint:'#803d3d',wheels:'dish'});assert.equal(a.build.wheels,'five');assert.equal(g.P.engine,engine);assert.equal(g.P.gripR,grip);
  const saved=JSON.parse(context.localStorage.getItem('dd-builds-v4'));assert.equal(saved[0].wheels,'five');assert.equal(saved[1].wheels,'dish');assert.equal(g.normalizedBuild({ride:'toString'}).ride,'stock');
  g.applyPlayerBuild(a,{paint:'#dfe3e8',wheels:'six',ride:'stock',kit:'street',exhaust:'sport',interior:'classic',decal:'works'});g.setSplit(false);
});
test('car meets share a capped fleet, receive occasional arrivals and have solid parked cars',()=>{
  g.race.active=false;g.setSplit(false);g.travelToCruiseSite('seaside');assert.equal(g.meetFleet.meshes.length,6);assert.ok(g.meetFleet.vehicles.length<=9);g.renderMeetFleet();assert.ok(g.meetFleet.body.count<=9);
  g.setSplit(true);
  const garage=g.CRUISE_SITES.find(s=>s.id==='garage').lot;g.placeCar(g.cars[1],garage.x,garage.z,0);g.renderMeetFleet();assert.ok(g.meetFleet.body.count<=6);
  assert.ok(g.meetFleet.vehicles.some(v=>v.siteId==='garage'&&v.rendered));assert.ok(g.meetFleet.vehicles.some(v=>v.siteId==='seaside'&&v.rendered));
  const hidden=g.meetFleet.vehicles.find(v=>v.active&&!v.rendered),c2=g.cars[1];if(hidden){g.placeCar(c2,hidden.x,hidden.z,0);c2.y=hidden.y;const x=c2.x,z=c2.z;g.collideMeetFleet(c2,1/240);assert.equal(c2.x,x);assert.equal(c2.z,z);}
  g.setSplit(false);g.renderMeetFleet();g.meetFleet.clock=75;g.meetFleet.nextArrival=75;g.updateMeetFleet(.2);assert.ok(g.meetFleet.vehicles.some(v=>v.arriving));
  const v=g.meetFleet.vehicles.find(v=>v.active&&!v.arriving),c=g.cars[0];g.placeCar(c,v.x-v.fx*4.0,v.z-v.fz*4.0,Math.atan2(-v.fz,v.fx));c.y=v.y;c.vwx=v.fx*15;c.vwz=v.fz*15;
  const y=c.y;assert.ok(g.trafficContact(c,v));g.collideMeetFleet(c,1/240);assert.equal(g.trafficContact(c,v),null);assert.equal(c.y,y);
});
test('optional coastal and drift runs award postcards and cancel without resetting progress',()=>{
  g.race.active=false;g.cruiseProgress.badges={};assert.equal(g.startCruiseChallenge('coast'),true);assert.ok(g.cruiseChallenge.route.length>10);
  while(g.cruiseChallenge.active){const gate=g.cruiseChallenge.gates[g.cruiseChallenge.next],c=g.cars[0];g.cruiseChallenge.previous={x:gate.x-gate.tx*3,y:gate.y,z:gate.z-gate.tz*3};c.x=gate.x+gate.tx*3;c.z=gate.z+gate.tz*3;c.y=gate.y;g.updateCruiseChallenge(1/60);}
  assert.equal(g.cruiseProgress.badges.coast,true);assert.equal(g.startCruiseChallenge('drift'),true);const c=g.cars[0];Object.assign(c,{vx:15,vy:6,contact:1,surfR:1,fxImpact:0});for(let i=0;i<6;i++)g.updateCruiseChallenge(1);assert.equal(g.cruiseProgress.badges.drift,true);
  g.startCruiseChallenge('clean');const last=g.cruiseChallenge.gates.at(-1);g.cruiseChallenge.next=g.cruiseChallenge.gates.length-1;g.cruiseChallenge.previous={x:last.x-last.tx*3,y:last.y,z:last.z-last.tz*3};Object.assign(c,{x:last.x+last.tx*3,z:last.z+last.tz*3,y:last.y,fxImpact:1});g.updateCruiseChallenge(1/60);assert.equal(g.cruiseProgress.badges.clean,undefined);assert.equal(g.cruiseChallenge.result.clean,false);c.fxImpact=0;
  g.startCruiseChallenge('clean');g.cancelCruiseChallenge();assert.equal(g.cruiseChallenge.active,false);assert.equal(g.cruiseProgress.badges.coast,true);assert.equal(g.startCruiseChallenge('missing'),false);
});
test('exploration saves distance and unlocks a banner without changing car performance',()=>{
  g.setStarted(true);g.closeCruisePanel();g.cruiseProgress.visited={};g.cruiseProgress.distance=0;assert.equal(g.normalizedBuild({decal:'postcard'}).decal,'works');
  for(const id of ['store','fuel','seaside'])g.visitCruiseSite(id);assert.equal(g.normalizedBuild({decal:'postcard'}).decal,'postcard');const c=g.cars[0];c.vwx=10;c.vwz=0;g.updateCruiseLife(1);assert.equal(g.cruiseProgress.distance,10);g.saveCruiseProgress();assert.equal(JSON.parse(context.localStorage.getItem('dd-progress-v4')).distance,10);g.setStarted(false);
});
test('radio stations use original embedded audio, release old sources and keep independent volumes',async()=>{
  g.setStarted(true);g.closeCruisePanel();const originalFetch=context.fetch;context.fetch=async()=>{throw new Error('Radio must not fetch external media');};
  assert.equal(await g.setRadioStation('lofi'),true);const first=g.radio.source;assert.equal(await g.setRadioStation('ambient'),true);assert.equal(first.stopped,true);assert.equal(first.connections.length,0);
  await Promise.all([g.setRadioStation('jazz'),g.setRadioStation('lofi')]);assert.equal(g.radio.station,'lofi');assert.ok(g.radio.source);assert.ok(g.radio.buffers.size<=3);
  g.P.engineVolume=.3;g.P.musicVolume=.5;g.updateCruiseAudio();assert.equal(g.radio.gain.gain.value,.5);assert.equal(await g.setRadioStation('missing'),false);assert.equal(g.radio.source,null);
  const manifest=JSON.parse(fs.readFileSync(new URL('../Drift Drive/audio/radio/manifest.json',import.meta.url),'utf8'));assert.equal(manifest.length,3);
  for(const item of manifest){const bytes=fs.readFileSync(new URL('../Drift Drive/audio/radio/'+item.file,import.meta.url));assert.equal(bytes.toString('ascii',0,4),'OggS');assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);assert.ok(item.seconds>50);}
  await g.setRadioStation('off');context.fetch=originalFetch;g.P.engineVolume=.8;g.P.musicVolume=.2;g.setStarted(false);
});
test('personal music is local, revokes replaced object URLs and pauses with the menu',async()=>{
  const urls=[],revoked=[];context.URL={createObjectURL:file=>{const url='blob:local-'+urls.length;urls.push(url);return url;},revokeObjectURL:url=>revoked.push(url)};
  context.Audio=class{constructor(url){this.src=url;this.paused=true;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
  g.setStarted(true);assert.equal(g.importPersonalMusic({name:'not-a-song.txt',type:'text/plain'}),false);assert.equal(g.importPersonalMusic({name:'My cruise.mp3',type:'audio/mpeg'}),true);await Promise.resolve();assert.equal(g.radio.station,'personal');assert.equal(g.radio.personal.paused,false);
  g.openMainMenu();assert.equal(g.radio.personal.paused,true);g.startMode(false);assert.equal(g.radio.personal.paused,false);assert.equal(g.importPersonalMusic({name:'Another song.ogg',type:'audio/ogg'}),true);assert.deepEqual(revoked,['blob:local-0']);await g.setRadioStation('off');g.radio.personal=null;g.radio.personalURL=null;g.setStarted(false);
});
test('photo mode freezes physics, traffic, challenge progress and mileage while orbiting and exporting',()=>{
  g.setStarted(true);g.closeCruisePanel();g.startCruiseChallenge('coast');const c=g.cars[0];c.vwx=20;const state={x:c.x,z:c.z,distance:g.cruiseProgress.distance,next:g.cruiseChallenge.next,traffic:g.traffic.aiSteps};
  assert.equal(g.enterPhoto(),true);g.photo.keys.add('KeyW');g.updatePhoto(.1);g.frame();g.frame();assert.equal(c.x,state.x);assert.equal(c.z,state.z);assert.equal(g.cruiseProgress.distance,state.distance);assert.equal(g.cruiseChallenge.next,state.next);assert.equal(g.traffic.aiSteps,state.traffic);assert.equal(g.capturePhoto(),true);assert.equal(g.renderer.lastCamera,g.photo.camera);
  g.leavePhoto();assert.equal(g.photo.active,false);assert.equal(g.renderer.domElement.style.filter,'');g.cancelCruiseChallenge();g.race.active=true;assert.equal(g.enterPhoto(),false);assert.equal(g.openCruisePanel(),false);g.race.active=false;g.setStarted(false);
});

test('solo grass throws bounded natural dust and clippings only from grounded unpaved tyres',()=>{
  g.setStarted(true);g.setSplit(false);const c=g.cars[0];let emitted=0;
  for(let z=80;z<=240&&!emitted;z+=20)for(let x=80;x<=240&&!emitted;x+=20){
    if(g.pavedSurface(x,z))continue;g.placeCar(c,x,z,0);g.prePhys(c);g.updVisual(c,0);
    c.vwx=20;c.vwz=0;c.wR=70;c.grassClock=0;emitted=g.updateGrassFX(c,.05);
  }
  assert.ok(emitted>0&&emitted<=8);const particles=g.smokeState;
  const ids=Array.from({length:emitted},(_,n)=>(particles.head-emitted+n+900)%900);
  assert.ok(ids.some(i=>particles.kind[i]===1));assert.ok(ids.some(i=>particles.kind[i]===2));
  assert.ok(ids.every(i=>particles.life[i]<2&&particles.alpha[i]>0));assert.equal(particles.life.length,900);
  const original=particles.head;c.contact=0;assert.equal(g.updateGrassFX(c,.05),0);assert.equal(g.smokeState.head,original);c.contact=1;
  c.inWater=true;assert.equal(g.updateGrassFX(c,.05),0);c.inWater=false;c.vwx=0;c.wR=0;assert.equal(g.updateGrassFX(c,.05),0);
  g.placeCar(c,0,0,0);g.updVisual(c,0);c.vwx=20;c.wR=70;assert.equal(g.updateGrassFX(c,.05),0);
  g.setSplit(true);assert.equal(g.updateGrassFX(c,.05),0);assert.equal(g.smokeMat.uniforms.uSolo.value,0);g.setSplit(false);g.setStarted(false);
});
test('backfires retain real ignition-cut hits but never machine-gun at steady redline',()=>{
  g.setStarted(true);g.setSplit(false);g.initAudio();const c=g.cars[0],ac=g.state.AC;
  g.placeCar(c,0,0,0);Object.assign(c.inp,{thr:1,clutch:true,hb:false});c.rpm=g.P.redline+200;g.prePhys(c);g.step(c,1/240);
  assert.equal(c.limiterPulse,true);c.cutT=0;c.rpm=g.P.redline-200;c.nextBackfire=0;c.exhaustFuel=.9;c.exhaustHeat=.85;c.backfireClock=30;ac.currentTime=30;const initial=c.backfireCount||0;
  g.updateBackfire(c);assert.equal(c.backfireCount,initial+1);assert.equal(c.limiterPulse,false);
  const event=c.backfireEvent;assert.equal(event.source.startedAt,event.at);ac.currentTime=event.at+.02;g.updateSoloFX(0);assert.equal(c.fxFlame.visible,true);
  for(let n=1;n<=120;n++){ac.currentTime=30+n/60;c.rpm=g.P.redline-40;g.updateBackfire(c);}
  const pops=c.backfireCount-initial;assert.equal(pops,1,'steady redline without new cuts must not create more pops');
  ac.currentTime+=2;c.exhaustFuel=.9;c.exhaustHeat=.85;c.limiterPulse=true;g.updateBackfire(c);assert.equal(c.backfireCount,initial+2,'a new hot ignition cut can still pop');
  const before=c.backfireCount;c.rpm=g.P.redline-500;c.backfireArmed=false;ac.currentTime+=1;g.updateBackfire(c);assert.equal(c.backfireCount,before);
  c.rpm=g.P.redline;c.shiftT=.1;g.updateBackfire(c);assert.equal(c.backfireCount,before);
  g.setSplit(true);c.shiftT=0;c.limiterPulse=true;g.updateBackfire(c);assert.equal(c.backfireCount,before);assert.equal(c.limiterPulse,false);
  g.setSplit(false);g.setStarted(false);c.inp.clutch=false;c.inp.thr=0;
});
test('spoilers and separate bumpers switch without duplicate wings, persist and restore after split-screen',()=>{
  g.setSplit(false);const c=g.cars[0],engine=g.P.engine,grip=g.P.gripR;
  for(const spoiler of ['none','factory','ducktail','gt']){
    g.applyPlayerBuild(c,{spoiler,frontBumper:'drift',rearBumper:'street',smokeColor:'#ed5398'});
    for(const [name,group] of Object.entries(c.bodyOptions.spoiler))assert.equal(group.visible,name===spoiler);
    assert.equal(c.bodyOptions.frontBumper.drift.visible,true);assert.equal(c.bodyOptions.frontBumper.street.visible,false);assert.equal(c.bodyOptions.rearBumper.street.visible,true);
  }
  assert.equal(g.P.engine,engine);assert.equal(g.P.gripR,grip);const saved=JSON.parse(context.localStorage.getItem('dd-builds-v4'))[0];
  assert.equal(saved.spoiler,'gt');assert.equal(saved.frontBumper,'drift');assert.equal(saved.rearBumper,'street');assert.equal(saved.smokeColor,'#ed5398');
  const old=g.normalizedBuild({paint:'#284455',kit:'drift'});assert.equal(old.paint,'#284455');assert.equal(old.spoiler,'ducktail');assert.equal(old.smokeColor,'#dce0e5');
  const invalid=g.normalizedBuild({spoiler:'toString',frontBumper:'bad',smokeColor:'red'});assert.equal(invalid.spoiler,'factory');assert.equal(invalid.frontBumper,'factory');assert.equal(invalid.smokeColor,'#dce0e5');
  g.setSplit(true);assert.equal(c.factorySpoiler.visible,true);assert.equal(c.bodyOptions.spoiler.gt.visible,false);assert.equal(c.bodyOptions.frontBumper.drift.visible,false);
  g.setSplit(false);assert.equal(c.factorySpoiler.visible,false);assert.equal(c.bodyOptions.spoiler.gt.visible,true);assert.equal(c.bodyOptions.frontBumper.drift.visible,true);
});
test('custom tyre smoke uses the chosen colour while grass remains natural and split-screen stays neutral',()=>{
  g.setSplit(false);const c=g.cars[0],p=new Three.Vector3(0,1,0);g.applyPlayerBuild(c,{smokeColor:'#ed5398'});
  const index=g.smokeState.head;g.emit(c,p,1);const expected=new Three.Color('#ed5398');
  for(const [k,v] of [expected.r,expected.g,expected.b].entries())assert.ok(Math.abs(g.smokeState.color[index*3+k]-v)<1e-6);
  const dust=g.smokeState.head;g.emit(c,p,1,1);assert.ok(Math.abs(g.smokeState.color[dust*3]-.43)<1e-6);
  g.setSplit(true);const split=g.smokeState.head;g.emit(c,p,1);assert.ok(Math.abs(g.smokeState.color[split*3]-.86)<1e-6);assert.equal(g.smokeMat.uniforms.uSolo.value,0);
  g.setSplit(false);g.updSmoke(10);g.updSmoke(0);assert.ok(g.smokeState.alpha.every(a=>a===0));
});

test('garage contains only the three supported JDM legends with distinct finite body geometry',()=>{
  assert.deepEqual(Object.keys(g.JDM_CARS),['s14','r34','fd']);const counts=[];
  for(const id of Object.keys(g.JDM_CARS)){
    const c=g.makeCar(g.JDM_CARS[id].color,{},id,0);let triangles=0;
    c.root.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
    c.root.traverse(o=>{if(o.isMesh&&o.material===c.paint){assert.ok(o.geometry.attributes.color);assert.equal(o.geometry.attributes.color.count,o.geometry.attributes.position.count);}});
    assert.equal(c.carId,id);assert.ok(c.factorySpoiler);assert.ok(c.frontPlate);assert.ok(triangles<(c.root.userData.approvedBlueprint?130000:18000));counts.push(triangles);g.scene.remove(c.root);
  }
  assert.equal(new Set(counts).size,3);assert.ok(g.ENGINE_PROFILES[g.JDM_CARS.fd.engine]);assert.equal(g.selectVehicle(0,'toString'),false);
});
test('V5 pre-start garage selects bodies, saves per-car appearance and keeps the simulation paused',()=>{
  g.setStarted(false);g.race.active=false;g.setSplit(false);const hud=g.cars[0].hud,distance=g.cruiseProgress.distance;
  assert.equal(g.chooseLobbyMode('split'),true);assert.equal(g.state.started,false);
  assert.equal(g.selectVehicle(0,'r34'),true);assert.equal(g.cars[0].carId,'r34');assert.equal(g.P.engine,'JZ2Tour');assert.equal(g.cars[0].hud,hud);
  const old=g.cars[0],flame=old.fxFlame.children[0].geometry;let disposed=0;flame.addEventListener('dispose',()=>disposed++);
  g.applyPlayerBuild(old,{paint:'#447799',spoiler:'gt'});g.selectVehicle(0,'fd');assert.equal(old.root.parent,null);assert.equal(disposed,0);
  g.selectVehicle(0,'r34');assert.equal(g.cars[0].build.paint,'#447799');assert.equal(g.cars[0].build.spoiler,'gt');
  assert.equal(JSON.parse(context.localStorage.getItem('dd-garage-v5')).ids[0],'r34');assert.equal(g.cruiseProgress.distance,distance);assert.equal(g.state.started,false);
});
test('V5 pre-built routes keep all start, intermediate and finish gates along the entire course',()=>{
  g.race.active=false;
  for(const kind of ['highway','mountain','coast','tunnel']){
    g.presetCourse(kind);assert.ok(g.race.length>500);const circuit=g.race.loop&&g.race.cps.length>2;assert.equal(g.gates.children.length,g.race.course.length+(circuit?0:1));
    assert.ok(g.gates.children.some(root=>root.userData.startGate));assert.equal(g.gates.children.at(-1).userData.index,g.race.course.length-1);
    assert.ok(Math.abs(g.race.course.at(-1).distance-g.race.length)<.01);
    let previous=0;for(const gate of g.race.course){assert.ok(gate.distance-previous<175);previous=gate.distance;}
    assert.ok(g.gates.children.every(root=>root.visible));
  }
});
test('V5 checkpoint arrow is independent per split view and persists alongside every gate',()=>{
  g.setStarted(true);g.setSplit(true);g.presetCourse('coast');g.startRace();const [a,b]=g.cars,gate=g.race.course[0];
  for(const c of [a,b]){c.x=gate.x-gate.tx*50;c.z=gate.z-gate.tz*50;c.yaw=Math.atan2(-gate.tz,gate.tx);}
  b.yaw+=Math.PI/2;g.updateRaceNav(a);g.updateRaceNav(b);
  assert.equal(a.hud.nav.style.left,'25%');assert.equal(b.hud.nav.style.left,'75%');assert.notEqual(a.hud.navArrow.style.transform,b.hud.navArrow.style.transform);
  assert.ok(a.hud.navTarget.textContent.includes('CP 1'));g.gates.visible=false;g.renderView(a,0,0,640,720);assert.equal(g.gates.visible,true);
  g.race.players[0].next=1;g.updateRaceNav(a);assert.ok(a.hud.navTarget.textContent.includes('CP 2'));assert.equal(g.gates.children.length,g.race.course.length+1);
  g.race.players[1].done=true;g.updateRaceNav(b);assert.equal(b.hud.nav.style.display,'none');assert.equal(a.hud.nav.style.display,'flex');g.endRace();assert.equal(a.hud.nav.style.display,'none');g.setSplit(false);g.setStarted(false);
});
test('V5 quick race launches from the menu and its builder returns to the paused setup',()=>{
  g.openMainMenu();g.chooseLobbyMode('quick');g.garage.quickPlayers=1;g.garage.route='coast';assert.equal(g.launchLobby(),true);assert.equal(g.race.active,true);assert.equal(g.cars.length,1);
  g.openMainMenu();g.openLobbyBuilder();assert.equal(g.state.started,false);assert.equal(g.garage.menuBuilding,true);g.closeMap();assert.equal(g.garage.menuBuilding,false);assert.equal(context.document.getElementById('overlay').style.display,'flex');
  g.openLobbyBuilder();g.race.cps=[];g.prepareCourse();assert.equal(g.launchLobby(true),false);assert.equal(g.state.started,false);
  g.presetCourse('tunnel');assert.equal(g.launchLobby(true),true);assert.equal(g.race.active,true);assert.ok(g.race.name.includes('Tunnel'));g.openMainMenu();
});
test('live engine receives player RPM, boost and ignition cuts with no sample playback bus',()=>{
  const messages=[];g.setStarted(true);g.initAudio();g.setSplit(true);
  g.setLiveEngine({attach(){},detach(){},update:(slot,state)=>messages.push({slot,state})});
  for(const [slot,c]of g.cars.entries()){
    c.rpm=slot?6100:3200;c.inp.thr=slot?.9:.6;c.inp.clutch=false;c.shiftT=slot?.12:0;c.cutT=0;c.spool=.8;
    for(let i=0;i<4;i++)g.updAudio(c,1/60,25,0);
    assert.equal(c.au.layers,undefined);assert.equal(c.au.recordedBus,undefined);
  }
  for(const slot of [0,1]){const sent=messages.filter(m=>m.slot===slot);assert.ok(sent.length>0);assert.ok(sent.every(m=>Number.isFinite(m.state.rpm)&&m.state.boost>0));assert.equal(sent.at(-1).state.cut,slot===1);}
  g.setLiveEngine(null);g.setSplit(false);g.setStarted(false);
});
test('V5 radio starts on first mode entry and respects an explicit Off choice on resume',async()=>{
  g.openMainMenu();await g.setRadioStation('off');g.radio.autoStarted=false;g.radio.userSelected=false;g.startMode(false);
  await Promise.resolve();await Promise.resolve();await Promise.resolve();assert.equal(g.radio.station,'lofi');assert.equal(g.radio.autoStarted,true);
  await g.setRadioStation('off');g.openMainMenu();g.startMode(false);assert.equal(g.radio.station,'off');
  g.radio.autoStarted=false;g.startMode(false);assert.equal(g.radio.station,'off');g.openMainMenu();
});

test('camera code is exactly the original V4 implementation',()=>{
  const original=fs.readFileSync(new URL('./fixtures/v4-camera.js',import.meta.url),'utf8');
  const block=name=>original.slice(original.indexOf('function '+name+'(')).split('\nfunction ')[0].trim();
  assert.equal(g.cameraSpring.toString(),block('cameraSpring'));assert.equal(g.updCam.toString(),block('updCam'));
});
test('all four camera views match V4 across speed, drift, split and frame rates',()=>{
  const original=fs.readFileSync(new URL('./fixtures/v4-camera.js',import.meta.url),'utf8');
  vm.runInContext('globalThis.referenceV4Camera=(function(){'+original+';return updCam;})();',context);
  const energy=g.P.cameraEnergy;g.race.active=false;
  for(const split of [false,true])for(const hz of [30,60,120])for(const mode of [0,1,2,3]){
    g.setSplit(split);g.P.cameraEnergy=.75;const c=g.makeCar('#aabbcc',{},'s14');g.placeCar(c,0,0,.3);c.camMode=mode;c.fxImpact=0;c.fxKick=.4;
    const reference={...c,cam:c.cam.clone(),camVelocity:undefined};
    for(let n=0;n<24;n++){
      c.x+=n/20;c.yaw+=.012;c.vwx=n*3;c.vwz=n*.8;c.ayF=2;
      c.root.position.set(c.x,c.y,c.z);c.root.rotation.set(.025,-c.yaw,.015);c.root.updateMatrixWorld(true);
      Object.assign(reference,{x:c.x,y:c.y,z:c.z,yaw:c.yaw,vwx:c.vwx,vwz:c.vwz,ayF:c.ayF});
      g.updCam(c,1/hz,16/9);context.referenceV4Camera(reference,1/hz,16/9);
      assert.ok(c.cam.position.distanceTo(reference.cam.position)<1e-9);assert.ok(c.cam.quaternion.angleTo(reference.cam.quaternion)<1e-7);assert.equal(c.cam.fov,reference.cam.fov);
    }g.scene.remove(c.root);
  }g.P.cameraEnergy=energy;g.setSplit(false);
});
test('upgrading restores V4 intensity once while retaining other tuning and later camera edits',()=>{
  const first=loadGame(undefined,{s14tune:JSON.stringify({cameraEnergy:.25,hp:315})});
  assert.equal(first.game.P.cameraEnergy,.75);assert.equal(first.game.P.hp,315);
  const saved=JSON.parse(first.context.localStorage.getItem('s14tune'));saved.cameraEnergy=.4;
  const again=loadGame(undefined,{s14tune:JSON.stringify(saved)});assert.equal(again.game.P.cameraEnergy,.4);assert.equal(again.game.P.hp,315);
});

test('live 2JZ retains bass shaping, BOV and synchronized backfires',async()=>{
  g.endRace();g.setSplit(false);g.setStarted(true);g.initAudio();g.selectEngine('JZ2Tour','factory');const c=g.cars[0];
  assert.ok(c.au.engineLow.gain.value>0&&c.au.engineHigh.gain.value<0);c.rpm=3300;c.inp.thr=1;c.shiftT=0;c.inp.clutch=false;c.spool=1;g.updAudio(c,1/60,20,0);
  assert.ok(Number.isFinite(c.au.audioRPM));assert.equal(c.au.layers,undefined);
  const count=c.au.bovCount||0;c.nextBackfire=0;c.backfireArmed=true;c.exhaustFuel=.9;c.exhaustHeat=.85;c.inp.thr=0;g.state.AC.currentTime+=1;g.updAudio(c,1/60,20,0);assert.equal(c.au.bovCount,count+1);
  assert.ok(c.au.lastBov.until-c.au.lastBov.at>.4);assert.ok(c.backfireEvent&&c.backfireEvent.source.buffer);const event=c.backfireEvent;g.state.AC.currentTime=event.at+.02;g.updateSoloFX(0);assert.equal(c.fxFlame.visible,true);g.setStarted(false);
});
test('each split viewport contains its own gauge and car-centred minimap at common window sizes',()=>{
  g.endRace();g.setStarted(true);g.setSplit(true);
  for(const [width,height] of [[960,600],[1280,720],[1920,1080],[720,480]]){context.innerWidth=width;context.innerHeight=height;g.layoutHud();
    for(const [slot,c] of g.cars.entries()){const h=c.hud,v=g.playerViewport(slot,width,height);assert.equal(h.viewport.style.left,slot*width/2+'px');assert.equal(h.viewport.style.width,width/2+'px');assert.ok(v.gauge+v.mini+v.margin*2<v.width);assert.equal(h.root.style.right,v.margin+'px');assert.equal(h.analog.canvas.style.width,v.gauge+'px');}
  }
  const [a,b]=g.cars;a.x=100;a.z=200;b.x=4800;b.z=-2000;g.updateMinimaps();assert.notEqual(a.hud.mini,b.hud.mini);assert.equal(a.hud.mini.dataset.centerX,'100');assert.equal(b.hud.mini.dataset.centerX,'4800');
  context.innerWidth=1280;context.innerHeight=720;g.setSplit(false);assert.equal(b.hud.viewport.style.display,'none');g.setStarted(false);
});
test('split-screen cars retain menu names without overhead name sprites',()=>{
 g.setSplit(true);for(const [i,c] of g.cars.entries()){g.setPlayerName(c,i?'Guest':'Marvyn');assert.equal(c.playerName,i?'Guest':'Marvyn');assert.equal(c.nameTag,undefined);}g.setSplit(false);
});
test('a fast swept segment awards multiple ordered gates, rejects teleports and wrong directions',()=>{
  const perf=context.performance;let now=0;context.performance={now:()=>now};g.setSplit(false);g.race.cps=[{x:0,z:0},{x:200,z:0}];g.race.loop=false;g.startRace();now=3001;g.updRace();const c=g.cars[0],p=g.race.players[0],y=c.y;
  g.race.route=[{x:0,z:0,distance:0},{x:200,z:0,distance:200}];g.race.length=200;g.race.course=[20,40,60].map(distance=>({x:distance,z:0,y,tx:1,tz:0,width:5,distance}));g.race.total=3;p.next=0;p.previous={x:0,z:0,y};p.previousTime=now;p.teleportVersion=c.teleportVersion;
  c.x=50;c.z=0;c.y=y;now+=100;g.updRace();assert.equal(p.next,2);assert.equal(p.done,false);
  g.placeCar(c,70,0,0);c.y=y;now+=100;g.updRace();assert.equal(p.next,2);c.x=50;now+=100;g.updRace();assert.equal(p.next,2);c.x=70;now+=100;g.updRace();assert.equal(p.done,true);
  g.endRace();context.performance=perf;
});
test('same-frame finishes use crossing time, and race recovery leaves the next gate ahead',()=>{
  const perf=context.performance;let now=0;context.performance={now:()=>now};g.setSplit(true);g.presetCourse('coast');g.startRace();now=3001;g.updRace();const last=g.race.course.at(-1);
  for(const [i,c] of g.cars.entries()){const p=g.race.players[i];p.next=g.race.total-1;p.previous={x:last.x-last.tx*(i?2:6),z:last.z-last.tz*(i?2:6),y:last.y};p.previousTime=now;p.teleportVersion=c.teleportVersion;c.x=last.x+last.tx*(i?6:2);c.z=last.z+last.tz*(i?6:2);c.y=last.y;}
  now+=100;g.updRace();assert.equal(g.race.winner,2);assert.ok(g.race.players[1].time<g.race.players[0].time);
  g.startRace();now+=3001;g.updRace();const c=g.cars[0],p=g.race.players[0];p.next=1;g.recoverRaceCar(c);const target=g.race.course[1];assert.ok((c.x-target.x)*target.tx+(c.z-target.z)*target.tz<0);assert.equal(p.penalty,5);g.endRace();g.setSplit(false);context.performance=perf;
});

test('an exact out-and-back corner still has a usable directional checkpoint',()=>{
  const route=[{x:0,z:0,distance:0},{x:50,z:0,distance:50},{x:100,z:0,distance:100},{x:50,z:0,distance:150},{x:0,z:0,distance:200}];const gate=g.gateAtDistance(route,100);
  assert.ok(Math.hypot(gate.tx,gate.tz)>.99);assert.ok(gate.distance<100);assert.equal(g.crossesGate({x:gate.x-5,y:gate.y,z:gate.z},{x:gate.x+5,y:gate.y,z:gate.z},gate),true);
});

test('old engine saves migrate to 2JZ without losing handling or stored 2JZ tuning',()=>{
  const fresh=loadGame(undefined,{s14tune:JSON.stringify({engine:'RB26Tour',hp:900,gripR:1.23,cameraEnergy:.4,cameraRevision:'v4-original'}),'s14engineTunes-v1':JSON.stringify({JZ2Tour:{hp:350}})}).game;
  assert.equal(fresh.P.engine,'JZ2Tour');assert.equal(fresh.P.hp,350);assert.equal(fresh.P.gripR,1.23);assert.equal(fresh.P.cameraEnergy,.4);assert.equal(fresh.P.torque,fresh.ENGINE_PROFILES.JZ2Tour.tune.torque);
});

test('help topics are readable, pause input and preserve countdown/race clocks',()=>{
 const perf=context.performance;let now=1000;context.performance={now:()=>now};g.setStarted(true);g.presetCourse('coast');g.startRace();const before=g.race.t0;
 g.keys.KeyW=true;g.cars[0].inp.thr=1;g.setHelpOpen(true);assert.equal(g.helpOpen,true);assert.equal(g.keys.KeyW,undefined);assert.equal(g.cars[0].inp.thr,0);
 for(const topic of ['drive','drift','race']){g.showHelpTopic(topic);assert.equal(context.document.getElementById('instructions').dataset.topic,topic);assert.ok(context.document.getElementById('help-content').innerHTML.length>300);}
 now+=8000;g.setHelpOpen(false);assert.equal(g.race.t0,before+8000);g.updRace();assert.equal(g.race.state,'count');now+=3001;g.updRace();assert.equal(g.race.state,'run');const start=g.race.tStart,previous=g.race.players[0].previousTime;
 g.setHelpOpen(true);now+=5000;g.setHelpOpen(false);assert.equal(g.race.tStart,start+5000);assert.equal(g.race.players[0].previousTime,previous+5000);g.endRace();g.setStarted(false);context.performance=perf;
});

test('physics motion samples detect a curved gate crossing missed by a render-frame chord',()=>{
 const perf=context.performance;let now=0;context.performance={now:()=>now};g.setSplit(false);g.presetCourse('coast');g.startRace();now=3001;g.updRace();const c=g.cars[0],p=g.race.players[0],y=c.y;
 g.race.course=[{x:0,z:0,y,tx:1,tz:0,width:2,distance:50}];g.race.total=1;p.next=0;p.previous={x:-5,z:20,y};p.previousTime=now;
 c.x=-1;c.z=0;g.sampleRaceMotion(now+10);c.x=1;g.sampleRaceMotion(now+20);c.x=5;c.z=20;now+=30;g.updRace();assert.equal(p.done,true);assert.equal(p.samples.length,0);g.endRace();context.performance=perf;
});

test('preset checkpoints stay ordered and can be crossed along their chosen route',()=>{
 for(const kind of ['highway','mountain','coast','tunnel']){g.presetCourse(kind);let last=-1;
  for(const gate of g.race.course){assert.ok(gate.distance>last+10,kind+' gate spacing');last=gate.distance;
   const a=g.pointAtRoute(g.race.route,Math.max(0,gate.distance-1)),b=g.pointAtRoute(g.race.route,Math.min(g.race.length,gate.distance+1));
   // At the finish, extend one metre along the approach tangent.
   if(gate.distance===g.race.length){b.x+=gate.tx;b.z+=gate.tz;}
   assert.equal(g.crossesGate({...a,y:gate.y},{...b,y:gate.y},gate),true,kind+' at '+gate.distance);
  }
 }
});

test('barrier scrape removes speed without pushing upward and is timestep independent',()=>{
 const run=hz=>{const c={vwx:40,vwz:0,wR:120,y:7};for(let i=0;i<hz;i++){c.scrapedThisTick=false;g.scrapeBarrier(c,0,1,1/hz);g.scrapeBarrier(c,0,1,1/hz);}return c;};
 const a=run(240),b=run(60);assert.ok(a.vwx<20&&a.vwx>10);assert.ok(Math.abs(a.vwx-b.vwx)<1e-9);assert.equal(a.vwz,0);assert.equal(a.y,7);assert.ok(a.wR<120);
});

test('split-screen slipstream benefits only an aligned following car on the same road',()=>{
 g.setSplit(true);const [a,b]=g.cars,ar=g.arrays;const edge=g.EDGES.find(e=>e.type==='highway'),i=edge.s+Math.floor(edge.n/2),tx=ar.TXa[i],tz=ar.TZa[i],yaw=Math.atan2(-tz,tx);
 const reset=()=>{g.placeCar(a,ar.RX[i]-tx*15,ar.RZ[i]-tz*15,yaw);g.placeCar(b,ar.RX[i],ar.RZ[i],yaw);for(const c of [a,b]){c.y=ar.RH[i]+.4;c.contact=1;c.vwx=tx*30;c.vwz=tz*30;c.frozen=false;c.wallContact=0;c.draft=0;}};
 reset();for(let k=0;k<480;k++)g.updateSlipstream(1/240);assert.ok(a.draft>.04&&a.draft<=.30);assert.equal(b.draft,0);
 reset();b.vwx*=-1;b.vwz*=-1;for(let k=0;k<240;k++)g.updateSlipstream(1/240);assert.equal(a.draft,0);
 reset();a.x+=-tz*8;a.z+=tx*8;g.updateSlipstream(1);assert.equal(a.draft,0);
 reset();a.wallContact=1;g.updateSlipstream(.01);assert.equal(a.draft,0);
 g.setSplit(false);a.draft=.1;g.updateSlipstream(.01);assert.equal(a.draft,0);
});

test('speed trails have a strict 150 km/h threshold, bounded geometry and no teleport bridges',()=>{
 g.endRace();g.setStarted(true);g.P.effects=1;const c=g.cars[0];c.vwx=149/3.6;c.vwz=0;g.updateSpeedTrails(1/60);assert.equal(g.speedTrails.mesh.visible,false);
 c.vwx=180/3.6;for(let i=0;i<100;i++){c.x+=.8;g.updVisual(c,1/60);g.updateSpeedTrails(1/60);}assert.equal(g.speedTrails.mesh.visible,true);assert.ok(g.speedTrails.geometry.drawRange.count<=96);assert.equal(c.speedTrail.points.length,78);
 g.placeCar(c,c.x+500,c.z,c.yaw);c.vwx=180/3.6;g.updVisual(c,1/60);g.updateSpeedTrails(1/60);assert.equal(g.speedTrails.mesh.visible,false);
 g.P.effects=0;g.updateSpeedTrails(1/60);assert.equal(c.speedTrail,null);g.P.effects=1;g.setStarted(false);
});


test('junction waypoints do not send racers down a side branch and back',()=>{
 const {NODES}=g.world,ar=g.arrays;
 for(let node=0;node<NODES.length;node++){
  const arms=g.EDGES.map((e,index)=>({e,index})).filter(({e})=>e.a===node||e.b===node);if(arms.length<3)continue;
  const point=(arm,metres)=>{const {e,index}=arm,arc=e.a===node?metres:e.length-metres;let k=0;while(k<e.n-1&&e.arc[k]<arc)k++;return {x:ar.RX[e.s+k],z:ar.RZ[e.s+k],edge:index};};
  const a=point(arms[0],140),b=point(arms[1],140),spur=point(arms[2],5);
  const anchor=g.raceAnchor(spur);assert.equal(anchor.node,node);
  g.race.cps=[a,spur,b];g.race.loop=false;g.prepareCourse();assert.ok(g.race.route.length>4);
  assert.equal(g.race.cps[1].node,node);
  const used=new Set(g.race.route.filter(p=>p.edge!==undefined).map(p=>p.edge));
  assert.equal(used.has(arms[2].index),false,'junction '+node+' must not visit side arm');
  for(const gate of g.race.course){const p=g.pointAtRoute(g.race.route,gate.distance);assert.ok(Math.hypot(p.x-gate.x,p.z-gate.z)<.001);if(gate.distance<g.race.length-12)assert.ok(Math.hypot(gate.x-NODES[node][0],gate.z-NODES[node][1])>=18,'gate must be outside junction');}
 }
});

test('exact road anchors remain on the selected edge with no endpoint overshoot',()=>{
 const ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),edge=g.EDGES.indexOf(e),i=e.s+Math.floor(e.n*.4);
 const a={x:ar.RX[i]+(ar.RX[i+1]-ar.RX[i])*.73,z:ar.RZ[i]+(ar.RZ[i+1]-ar.RZ[i])*.73,edge};
 const b={x:ar.RX[i+60]+(ar.RX[i+61]-ar.RX[i+60])*.27,z:ar.RZ[i+60]+(ar.RZ[i+61]-ar.RZ[i+60])*.27,edge};
 const anchor=g.raceAnchor(a);assert.equal(anchor.edge,edge);assert.ok(Math.hypot(anchor.x-a.x,anchor.z-a.z)<.0001);
 for(const [start,end] of [[a,b],[b,a]]){const route=g.roadLeg(start,end);let last=g.raceAnchor(start).arc;const direction=Math.sign(g.raceAnchor(end).arc-last);
  for(const p of route){const current=g.raceAnchor(p);assert.equal(current.edge,edge);assert.ok((current.arc-last)*direction>=-1e-5);last=current.arc;}
 }
});

test('a deliberate out-and-back away from a junction is retained',()=>{
 const e=g.EDGES.find(e=>e.type==='coast'),ar=g.arrays,i=e.s+Math.floor(e.n/2),edge=g.EDGES.indexOf(e);
 const a={x:ar.RX[i-70],z:ar.RZ[i-70],edge},b={x:ar.RX[i],z:ar.RZ[i],edge};
 g.race.cps=[a,b,a];g.race.loop=false;g.prepareCourse();assert.ok(g.race.length>150);assert.equal(g.race.cps[1].edge,edge);
 const peak=g.race.route.reduce((best,p)=>Math.hypot(p.x-b.x,p.z-b.z)<Math.hypot(best.x-b.x,best.z-b.z)?p:best,g.race.route[0]);assert.ok(Math.hypot(peak.x-b.x,peak.z-b.z)<.001);
});

test('stronger drafting reaches 60 metres, respects height and leaves the leader unaffected',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);const [a,b]=g.cars,ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),tx=ar.TXa[i],tz=ar.TZa[i],yaw=Math.atan2(-tz,tx);
 const setup=gap=>{g.placeCar(a,ar.RX[i]-tx*gap,ar.RZ[i]-tz*gap,yaw);g.placeCar(b,ar.RX[i],ar.RZ[i],yaw);for(const c of [a,b]){c.contact=1;c.vwx=tx*35;c.vwz=tz*35;c.frozen=false;c.y=g.nearestRoad(c.x,c.z).h;}};
 setup(18);for(let k=0;k<720;k++)g.updateSlipstream(1/240);assert.ok(a.draft>.24&&a.draft<=.30);assert.equal(b.draft,0);assert.ok(a.draftSpeedBonus>5&&a.draftSpeedBonus<=6.001);for(let k=0;k<720;k++)g.updateSlipstream(1/240);assert.ok(Math.abs(a.draftSpeedBonus*3.6-30)<.01);assert.ok(Math.abs(a.draftTargetSpeed*3.6-156)<.01);assert.equal(b.draftTargetSpeed,0);
 setup(55);for(let k=0;k<720;k++)g.updateSlipstream(1/240);assert.ok(a.draft>.03,'wake should remain useful beyond the old 38m limit');
 setup(61);g.updateSlipstream(1);assert.equal(a.draft,0);assert.equal(a.draftTargetSpeed,0);assert.equal(a.draftSpeedBonus,0);setup(18);a.y+=4;g.updateSlipstream(1);assert.equal(a.draft,0);
 setup(18);a.draft=.25;g.P.effects=1;g.updateDraftVisuals();assert.ok(Number(a.hud.draftFX.style.opacity)>0);assert.equal(b.hud.draftFX.style.opacity,'0');
 g.P.effects=0;g.updateDraftVisuals();assert.equal(a.hud.draftFX.style.opacity,'0');g.P.effects=1;g.setSplit(false);g.updateDraftVisuals();assert.equal(a.hud.draftFX.style.opacity,'0');g.setStarted(false);
});

test('split race catch-up targets forty percent more speed and switches after overtaking',()=>{
 g.setSplit(true);g.setStarted(true);g.race.active=true;g.race.state='run';g.race.loop=false;g.race.cps=[{x:0,z:0},{x:200,z:0}];
 g.race.route=[{x:0,z:0,distance:0},{x:200,z:0,distance:200}];g.race.length=200;g.race.course=[{x:200,z:0,tx:1,tz:0,distance:200,width:6}];
 g.race.players=[0,1].map(()=>({next:0,done:false}));const [a,b]=g.cars;
 for(const c of [a,b])Object.assign(c,{z:0,y:0,yaw:0,vwx:20,vwz:0,contact:1,frozen:false,wallContact:0,gear:2,raceBoost:0,inp:{thr:1,brk:0,hb:false,clutch:false}});
 a.x=40;b.x=100;for(let k=0;k<720;k++)g.updateRaceBoost(1/240);assert.equal(a.raceBoost,.4);assert.equal(a.raceTargetSpeed,28);assert.equal(b.raceBoost,0);
 a.x=120;g.updateRaceBoost(1);assert.equal(a.raceBoost,0);assert.ok(b.raceBoost>0);
 a.x=102;b.x=100;g.updateRaceBoost(1);assert.equal(a.raceBoost,0);assert.equal(b.raceBoost,0);
 a.x=50;b.x=100;a.inp.brk=1;g.updateRaceBoost(1);assert.equal(a.raceBoost,0);a.inp.brk=0;a.vwx=-20;g.updateRaceBoost(1);assert.equal(a.raceBoost,0);a.vwx=20;
 g.race.players[1].done=true;g.updateRaceBoost(1);assert.equal(a.raceBoost,0);g.race.players[1].done=false;g.race.state='count';g.updateRaceBoost(1);assert.equal(a.raceBoost,0);
 g.endRace();g.setSplit(false);g.updateRaceBoost(1);assert.equal(a.raceBoost,0);g.setStarted(false);
});

test('speed assists produce the requested road speeds, respect brakes and do not stack targets',()=>{
 g.setSplit(true);g.setStarted(true);g.race.active=true;g.race.state='run';
 const c={yaw:0,vwx:100/3.6,vwz:0,vy:0,contact:1,frozen:false,wallContact:0,inWater:false,gear:3,shiftT:0,inp:{thr:1,brk:0,hb:false,clutch:false},draftEligible:true,draftTargetSpeed:130/3.6,raceEligible:false};
 const run=hz=>{let speed=100/3.6;for(let k=0;k<hz*8;k++){const base=-1.5,extra=g.speedAssistAcceleration(c,speed,base,1/hz);assert.ok(extra>=0&&extra<=8);speed+=(base+extra)/hz;}return speed*3.6;};
 assert.ok(Math.abs(run(240)-130)<.1);assert.ok(Math.abs(run(60)-run(240))<.03);
 c.raceEligible=true;c.raceTargetSpeed=140/3.6;assert.equal(g.speedAssistTarget(c),140/3.6);assert.ok(Math.abs(run(240)-140)<.1);
 assert.match(g.speedAssistLabel(c),/CATCH-UP.*140/);c.inp.brk=1;assert.equal(g.speedAssistAcceleration(c,25,-3,1/240),0);assert.match(g.speedAssistLabel(c),/BRAKING/);c.inp.brk=0;
 c.inp.hb=true;assert.equal(g.speedAssistAcceleration(c,25,-3,1/240),0);c.inp.hb=false;c.contact=0;assert.equal(g.speedAssistAcceleration(c,25,-3,1/240),0);c.contact=1;
 c.wallContact=.1;assert.equal(g.speedAssistAcceleration(c,25,-3,1/240),0);c.wallContact=0;
 assert.ok(g.speedAssistAcceleration(c,25,-3,1/240,12)>0);assert.equal(g.speedAssistAcceleration(c,50,-3,1/240),0);
 c.draftTargetSpeed=200;c.raceTargetSpeed=200;assert.equal(g.speedAssistTarget(c),g.ASSIST_SPEED_CAP);
 g.clearSpeedAssists(c);assert.equal(g.speedAssistTarget(c),0);g.endRace();g.setSplit(false);g.setStarted(false);
});

// Drive the actual physical car, not only eligibility flags, to make sure the
// assist is strong enough to overcome road drag with an underpowered engine.
test('actual vehicle physics reaches forty-percent catch-up speed with an underpowered engine',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);g.race.active=true;g.race.state='run';const c=g.cars[0],ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),tx=ar.TXa[i],tz=ar.TZa[i];
 const previous={hp:g.P.hp,torque:g.P.torque,boost:g.P.boost};g.P.hp=100;g.P.torque=100;g.P.boost=0;
 const run=(c,assist)=>{g.placeCar(c,ar.RX[i],ar.RZ[i],Math.atan2(-tz,tx));g.prePhys(c);c.vwx=tx*100/3.6;c.vwz=tz*100/3.6;c.wR=(100/3.6)/.32;c.gear=3;c.inp={thr:1,brk:0,hb:false,clutch:false};
  for(let k=0;k<240*7;k++){c.raceEligible=assist;c.raceTargetSpeed=140/3.6;g.step(c,1/240);}return Math.hypot(c.vwx,c.vwz)*3.6;};
 const assistedSpeeds=[];for(const player of g.cars){const unassisted=run(player,false),assisted=run(player,true);assert.ok(assisted>137,'P'+(player.playerSlot+1)+' actual road speed '+assisted);assert.ok(assisted>unassisted+20,assisted+' vs '+unassisted);assistedSpeeds.push(assisted);}assert.ok(Math.abs(assistedSpeeds[0]-assistedSpeeds[1])<.01);
 Object.assign(g.P,previous);g.endRace();g.setSplit(false);g.setStarted(false);
});


test('both players recover catch-up after smoothed brake release while drifting toward a bend',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);
 Object.assign(g.race,{active:true,state:'run',loop:false,length:200,cps:[{x:0,z:0},{x:100,z:100}],route:[{x:0,z:0,distance:0},{x:100,z:0,distance:100},{x:100,z:100,distance:200}],course:[{x:100,z:100,tx:0,tz:1,distance:200,width:6}]});
 for(const trailingSlot of [0,1]){
  g.race.players=g.cars.map(()=>({next:0,done:false}));
  for(const [slot,c] of g.cars.entries()){g.clearSpeedAssists(c);Object.assign(c,{x:slot===trailingSlot?20:65,z:0,y:0,yaw:(slot?-.9:1.1),vwx:20,vwz:0,vx:10,vy:17,contact:1,frozen:false,wallContact:0,inWater:false,gear:2,shiftT:0,shiftCooldown:100,rpm:3000,inp:{thr:1,brk:1,hb:false,clutch:false}});}
  g.keys.KeyW=true;g.keys.ArrowUp=true;
  for(let k=0;k<180;k++){g.cars.forEach((c,i)=>g.readInput(c,1/60,i));g.updateRaceBoost(1/60);}
  const c=g.cars[trailingSlot],leader=g.cars[1-trailingSlot];assert.ok(c.inp.brk>0&&c.inp.brk<.001,'brake is still mathematically nonzero');
  assert.equal(c.raceEligible,true);assert.equal(c.raceBoost,.4);assert.equal(c.raceTargetSpeed,28);assert.equal(leader.raceEligible,false);
  assert.ok(g.speedAssistAcceleration(c,20,-2,1/240,17)>0);assert.match(g.speedAssistLabel(c),/CATCH-UP/);assert.equal(g.speedAssistLabel(leader),'RACE LEADER');
  c.inp.brk=.3;g.updateRaceBoost(1/240);assert.equal(c.raceEligible,false);assert.equal(g.speedAssistAcceleration(c,20,-2,1/240,17),0);assert.match(g.speedAssistLabel(c),/BRAKING/);
  c.inp.brk=.00001;g.updateRaceBoost(1/240);assert.equal(c.raceEligible,true);
 }
 const atCorner=g.cars[1],ahead=g.cars[0];Object.assign(atCorner,{x:100,z:0,vwx:0,vwz:20});Object.assign(ahead,{x:100,z:50,vwx:0,vwz:20});
 const local=g.racePosition(atCorner,g.race.players[1]);assert.equal(local.tx,0);assert.equal(local.tz,1);g.updateRaceBoost(2);assert.equal(atCorner.raceEligible,true);
 delete g.keys.KeyW;delete g.keys.ArrowUp;g.endRace();g.setSplit(false);g.setStarted(false);
});

test('both slots keep drafting through drift angles and connected highway junctions',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);const ar=g.arrays;
 const incoming=g.EDGES.find(e=>e.type==='highway'&&g.EDGES.some(f=>f!==e&&f.type==='highway'&&f.a===e.b));
 const outgoing=g.EDGES.find(e=>e!==incoming&&e.type==='highway'&&e.a===incoming.b);
 const indexAt=(e,arc)=>{let k=0;while(k<e.n-1&&e.arc[k]<arc)k++;return e.s+k;};
 const back=indexAt(incoming,incoming.length-18),front=indexAt(outgoing,18);
 const dx=ar.RX[front]-ar.RX[back],dz=ar.RZ[front]-ar.RZ[back],length=Math.hypot(dx,dz),tx=dx/length,tz=dz/length;
 assert.ok(length>6&&length<60);
 for(const followerSlot of [0,1]){
  for(const [slot,c] of g.cars.entries()){const i=slot===followerSlot?back:front;g.placeCar(c,ar.RX[i],ar.RZ[i],Math.atan2(-tz,tx)+(slot?1.1:-1));Object.assign(c,{contact:1,frozen:false,inWater:false,vwx:tx*28,vwz:tz*28,gear:3,inp:{thr:1,brk:0,hb:false,clutch:false}});}
  for(let k=0;k<1440;k++)g.updateSlipstream(1/240);
  const c=g.cars[followerSlot],leader=g.cars[1-followerSlot];assert.equal(c.draftEligible,true,'P'+(followerSlot+1)+' drift wake crosses road seam');assert.equal(leader.draftEligible,false);
  assert.ok(c.draftSpeedBonus*3.6>29);assert.ok(g.speedAssistAcceleration(c,28,-2,1/240,20)>0);assert.match(g.speedAssistLabel(c),/SLIPSTREAM/);
 }
 g.setSplit(false);g.setStarted(false);
});

test('added acceleration follows existing travel direction during a drift in either player slot',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);g.race.active=true;g.race.state='run';const ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),tx=ar.TXa[i],tz=ar.TZa[i];
 const run=(c,enabled)=>{g.placeCar(c,ar.RX[i],ar.RZ[i],Math.atan2(-tz,tx)+1);g.prePhys(c);Object.assign(c,{vwx:tx*25,vwz:tz*25,gear:3,wR:25*Math.cos(1)/.32,raceEligible:enabled,raceTargetSpeed:40,inp:{thr:1,brk:0,hb:false,clutch:false}});g.step(c,1/240);return {x:c.vwx,z:c.vwz,extra:c.assistAx};};
 const changes=[];
 for(const c of g.cars){const base=run(c,false),boosted=run(c,true),dx=boosted.x-base.x,dz=boosted.z-base.z;assert.ok(boosted.extra>0);assert.ok(dx*tx+dz*tz>0);assert.ok(Math.abs(dx*tz-dz*tx)<1e-8,'assist must not steer a drifting car');changes.push(Math.hypot(dx,dz));}
 assert.ok(Math.abs(changes[0]-changes[1])<1e-8);g.endRace();g.setSplit(false);g.setStarted(false);
});

test('shared split physics tick gives either trailing player acceleration and its own HUD target',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);const ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),centre=Math.floor(e.n/2),start=centre-60,end=centre+60;
 const route=[];for(let k=start;k<=end;k++)route.push({x:ar.RX[e.s+k],z:ar.RZ[e.s+k],distance:e.arc[k]-e.arc[start]});
 for(const trailingSlot of [0,1]){
  Object.assign(g.race,{active:true,state:'run',loop:false,route,length:route.at(-1).distance,cps:[route[0],route.at(-1)],course:[{...route.at(-1),tx:ar.TXa[e.s+end],tz:ar.TZa[e.s+end],width:10}],players:[]});
  for(const [slot,c] of g.cars.entries()){const i=e.s+centre+(slot===trailingSlot?-12:12);g.placeCar(c,ar.RX[i],ar.RZ[i],Math.atan2(-ar.TZa[i],ar.TXa[i])+.9);Object.assign(c,{frozen:false,gear:3,vwx:ar.TXa[i]*25,vwz:ar.TZa[i]*25,wR:25*Math.cos(.9)/.32,inp:{thr:1,brk:.0001,hb:false,clutch:false}});g.race.players.push({next:0,done:false,samples:[],teleportVersion:c.teleportVersion,previous:{x:c.x,y:c.y,z:c.z},previousTime:0});}
  g.stepPlayers(1/240,1);const follower=g.cars[trailingSlot],leader=g.cars[1-trailingSlot];assert.equal(follower.raceEligible,true);assert.ok(follower.assistAx>0);assert.equal(leader.raceEligible,false);assert.equal(leader.assistAx,0);
  g.cars.forEach(g.updHud);assert.match(follower.hud.assist.textContent,/CATCH-UP/);assert.equal(leader.hud.assist.textContent,'RACE LEADER');
 }
 g.endRace();g.setSplit(false);g.setStarted(false);
});

test('catch-up uses lap progress and gives per-player reasons when temporarily blocked',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);Object.assign(g.race,{active:true,state:'run',loop:true,laps:2,length:100,cps:[{x:0,z:0},{x:50,z:0},{x:100,z:0}],route:[{x:0,z:0,distance:0},{x:100,z:0,distance:100}],course:[{x:50,z:0,tx:1,tz:0,distance:50},{x:100,z:0,tx:1,tz:0,distance:100}]});
 for(const trailingSlot of [0,1]){
  g.race.players=g.cars.map((c,i)=>({next:i===trailingSlot?0:2,done:false}));
  for(const [slot,c] of g.cars.entries()){g.clearSpeedAssists(c);Object.assign(c,{x:slot===trailingSlot?40:10,z:0,yaw:.9,vwx:20,vwz:0,contact:1,frozen:false,inWater:false,wallContact:0,shiftT:0,gear:2,inp:{thr:1,brk:0,hb:false,clutch:false}});}
  g.updateRaceBoost(2);const c=g.cars[trailingSlot];assert.equal(c.raceEligible,true);assert.equal(c.raceBoost,.4);
  c.inp.clutch=true;g.updateRaceBoost(1/240);assert.match(g.speedAssistLabel(c),/CLUTCH/);c.inp.clutch=false;c.shiftT=.1;g.updateRaceBoost(1/240);assert.match(g.speedAssistLabel(c),/SHIFTING/);c.shiftT=0;
  c.inp.thr=0;g.updateRaceBoost(1/240);assert.match(g.speedAssistLabel(c),/ACCELERATE/);c.inp.thr=1;g.updateRaceBoost(2);assert.equal(c.raceBoost,.4);
 }
 g.endRace();g.setSplit(false);g.setStarted(false);
});

test('V6 adds a connected caldera district with bounded scenery and the original parked-car budget',()=>{
 assert.equal(g.world.NODES.length,37);assert.equal(g.EDGES.length,58);assert.equal(g.CRUISE_SITES.length,7);assert.ok(g.meetFleet.vehicles.length<=9);
 for(const e of g.EDGES.slice(49)){assert.ok(e.length>100);for(let k=0;k<e.n;k+=31)assert.ok(g.pavedSurface(g.arrays.RX[e.s+k],g.arrays.RZ[e.s+k]));}
 const path=g.roadLeg({x:0,z:0},{x:5700,z:3700});assert.ok(path.length>100);assert.ok(g.terrainH(4700,4700)<1);
 assert.ok(g.soloCareer.sceneGroup.children.length<=8);let lights=0;g.soloCareer.sceneGroup.traverse(o=>{if(o.isLight)lights++;if(o.isInstancedMesh)assert.ok(o.count<=150);});assert.equal(lights,0);
});

test('V6 career requires a destination, blocks locked events and completes all twelve objectives with persistent rewards',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);g.soloCareer.progress=g.CC.normalize({});
 assert.equal(g.selectCareerEvent('caldera-final'),false);assert.equal(g.applyCareerReward(0),false);assert.equal(g.careerFastTravel('kurohana'),false);
 g.placeCar(g.cars[0],-6800,6000,0);assert.equal(g.careerContinue(),true);assert.equal(g.soloCareer.nav.kind,'hub');assert.ok(g.soloCareer.nav.route.length>1);
 const perf=context.performance;let now=0;context.performance={now:()=>now};
 for(const event of g.CC.events){assert.equal(g.selectCareerEvent(event.id),true);assert.equal(g.soloCareer.nav.kind,'event');const point=g.careerStartPoint?g.careerStartPoint(event):{x:g.world.NODES[event.nodes[0]][0],z:g.world.NODES[event.nodes[0]][1]};
  g.placeCar(g.cars[0],point.x,point.z,0);assert.equal(g.launchCareerEvent(event.id),true);assert.equal(g.cars.length,1);assert.equal(g.race.players.length,event.rival?2:1);
  if(event.rival){assert.equal(g.soloCareer.rival.tuneSignature,JSON.stringify(g.P));assert.equal(g.soloCareer.rival.au,null);assert.equal(g.soloCareer.rival.hud.root,undefined);}
  now+=3001;g.updRace();const p=g.race.players[0],c=g.cars[0],active=g.soloCareer.active;active.drift=event.driftGoal*1.6;
  const perGate=active.par*.7/g.race.course.length;
  for(const gate of g.race.course){p.previous={x:gate.x-gate.tx*3,z:gate.z-gate.tz*3,y:gate.y};p.previousTime=now;c.x=gate.x+gate.tx*3;c.z=gate.z+gate.tz*3;c.y=gate.y;now+=perGate*1000;g.updRace();}
  assert.equal(p.done,true,event.id+' finish');g.updateSoloRace(1/60);assert.equal(g.soloCareer.result.success,true,event.id+' objective');assert.ok(g.soloCareer.progress.results[event.id]);assert.equal(g.soloCareer.rival,null);assert.equal(g.race.active,false);g.closeCareerBoard();
 }
 assert.equal(Object.keys(g.soloCareer.progress.results).length,12);assert.match(context.document.getElementById('menu-career').textContent,/12\/12/);assert.match(g.soloCareer.result.message,/CAREER COMPLETE/);assert.equal(g.applyCareerReward(2),true);assert.equal(g.cars[0].build.careerStyle,'caldera');assert.ok(g.cars[0].careerLivery.children.length===2);
 const saved=context.localStorage.getItem('dd-career-v6');assert.equal(Object.keys(g.CC.normalize(JSON.parse(saved)).results).length,12);const restored=loadGame(undefined,{'dd-career-v6':saved}).game;assert.equal(restored.careerRewardAvailable('caldera'),true);assert.equal(restored.normalizedBuild({careerStyle:'caldera'}).careerStyle,'caldera');
 context.performance=perf;g.soloCareer.result=null;g.setStarted(false);
});

test('V6 failed drift objectives and aborted events do not grant progression; saves report storage failure',()=>{
 g.endRace();g.setStarted(true);const progress=g.soloCareer.progress;g.soloCareer.progress=g.CC.normalize({});g.CC.award(g.soloCareer.progress,'first-light',{success:true,time:100,medal:1});
 const perf=context.performance;let now=0;context.performance={now:()=>now};g.selectCareerEvent('sideways');const event=g.careerEvent('sideways'),point=g.world.NODES[event.nodes[0]];g.placeCar(g.cars[0],...point,0);g.launchCareerEvent('sideways');now=3001;g.updRace();const p=g.race.players[0];p.done=true;p.time=100;g.updateSoloRace(1/60);assert.equal(g.soloCareer.result.success,false);assert.equal(g.soloCareer.progress.results.sideways,undefined);g.closeCareerBoard();
 g.selectCareerEvent('sideways');g.placeCar(g.cars[0],...point,0);g.launchCareerEvent('sideways');g.endRace();assert.equal(g.soloCareer.active,null);assert.equal(g.soloCareer.progress.results.sideways,undefined);
 const set=context.localStorage.setItem;context.localStorage.setItem=()=>{throw new Error('quota');};assert.equal(g.saveCareer(),false);assert.match(g.soloCareer.saveError,/could not/);context.localStorage.setItem=set;g.saveCareer();assert.equal(g.soloCareer.saveError,'');
 g.soloCareer.progress=progress;g.soloCareer.result=null;context.performance=perf;g.setStarted(false);
});

test('V6 rival stays out of human slots and split screen; target tune and laptop budget are explicit',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);g.presetCourse('coast');g.startRace({rival:true});assert.equal(g.cars.length,1);assert.equal(g.raceCars().length,2);assert.equal(g.soloCareer.rival.carId,g.cars[0].carId);assert.equal(g.soloCareer.rival.tuneSignature,JSON.stringify(g.P));assert.equal(g.soloCareer.rival.au,null);
 let shadows=0,lights=0;g.soloCareer.rival.root.traverse(o=>{if(o.isLight&&o.visible)lights++;if(o.isMesh&&o.castShadow)shadows++;});assert.equal(lights,0);assert.equal(shadows,0);const smokeHead=g.smokeState.head;g.soloCareer.rival.hit=3;g.soloCareer.rival.land=4;g.updateSoloCareer(1/60);assert.equal(g.soloCareer.rival.hit,0);assert.equal(g.soloCareer.rival.land,0);assert.equal(g.smokeState.head,smokeHead);assert.equal(g.soloCareer.rival.lights.visible,false);
 g.endRace();assert.equal(g.raceCars().length,1);g.setSplit(true);g.startRace({rival:true});assert.equal(g.soloCareer.rival,null);assert.equal(g.raceCars().length,2);g.endRace();g.setSplit(false);
 const physics=g.P.mass;g.soloCareer.options.graphics='laptop';g.updateSoloBudget(1/60);assert.equal(g.renderer.shadowMap.enabled,false);assert.ok(g.renderer.ratio<=1);assert.equal(g.P.mass,physics);g.soloCareer.options.graphics='auto';g.soloQuality.tier=1;g.applyRenderQuality();g.setStarted(false);
});

test('V6 ghosts match the route and tune, use one draw and reject recovery runs',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);g.soloCareer.options.ghost=true;g.soloCareer.ghosts={};g.soloCareer.active=null;g.presetCourse('coast');
 const perf=context.performance;let now=0;context.performance={now:()=>now};g.startRace();now+=3001;g.updRace();const c=g.cars[0],p=g.race.players[0];for(let i=0;i<4;i++){now+=250;c.x+=1;g.updateSoloRace(.25);}p.done=true;p.time=1.2;g.updateSoloRace(.1);const key=g.race.key;assert.equal(Object.keys(g.soloCareer.ghosts).length,1);g.endRace();
 g.startRace();assert.equal(g.race.key,key);assert.ok(g.soloCareer.ghost);assert.equal(g.soloCareer.ghost.root.children.length,1);assert.equal(g.soloCareer.ghost.root.children[0].castShadow,false);now+=3001;g.updRace();g.recoverRaceCar(c);g.updateSoloRace(.1);assert.equal(g.soloCareer.record.invalid,true);g.endRace();
 const final=g.P.final;g.P.final+=.1;g.startRace();assert.equal(g.soloCareer.ghost,null);g.endRace();g.P.final=final;context.performance=perf;g.setStarted(false);
});

test('V6.2 pro rival completes career, Quick Race, multi-lap and high-power drift routes through normal physics',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved={...g.P};g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('street');g.P.mass=1250;const perf=context.performance;let now=0;context.performance={now:()=>now};
 function qualify(event,preset=false){if(preset)g.presetCourse(event.id);else g.configureCareerRoute(event);g.startRace({rival:true});now+=3001;g.updRace();g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;const bot=g.soloCareer.rival;let maximumBoost=0,spinSeconds=0,steerTravel=0,lastSteer=0,slideSeconds=0;
  const seconds=Math.ceil(Math.max(720,g.careerPar()*(g.race.loop?g.race.laps:1)*1.6));for(let k=0;k<seconds*240&&!g.race.players[1].done;k++){now+=1000/240;g.stepPlayers(1/240,now);maximumBoost=Math.max(maximumBoost,bot.assistAx||0);if(bot.ai.controlledSlide)slideSeconds+=1/240;if(k%8===0){steerTravel+=Math.abs(bot.steer-lastSteer);lastSteer=bot.steer;}if(Math.hypot(bot.vwx,bot.vwz)>8&&Math.abs(Math.atan2(bot.vy,Math.max(.1,bot.vx)))>1.05)spinSeconds+=1/240;if(k%4===0)g.updRace();if(bot.ai.recoveries>2)break;}
  assert.equal(g.race.players[1].done,true,event.id+' · '+g.race.players[1].next+'/'+g.race.total+' · recoveries '+bot.ai.recoveries+' · budget '+seconds+'s');assert.ok(bot.ai.recoveries<=1,event.id+' recoveries');assert.equal(maximumBoost,0,event.id+' hidden power assistance');if(!preset&&['ren-run','aya-run','sora-run'].includes(event.id))assert.ok(spinSeconds<.5,event.id+' spin time '+spinSeconds);if(!preset&&g.P.hp<400){const v63={'ren-run':72.1542,'aya-run':126.1708,'sora-run':115.8208},travel={'ren-run':14.6396,'aya-run':22.5962,'sora-run':10.7433};if(v63[event.id]){const v64={'ren-run':67.81,'aya-run':111.57,'sora-run':114.85};assert.ok(g.race.players[1].time<v64[event.id]-.1,event.id+' faster than V6.4');assert.ok(g.race.players[1].time<v63[event.id],event.id+' faster than V6.3');assert.ok(steerTravel<travel[event.id]*.7,event.id+' gradual steering '+steerTravel);console.log('V6.4 steering',event.id,steerTravel.toFixed(2)+'rad vs V6.3 '+travel[event.id]+'rad', 'controlled slide',slideSeconds.toFixed(2)+'s');}}const before=g.P.hp<400?{'ren-run':85.6708,'aya-run':139.21,'sora-run':135.98}:{'ren-run':92.0042,'sora-run':135.3708};if(!preset&&before[event.id]){assert.ok(g.race.players[1].time<before[event.id]*.99,event.id+' pace improvement '+g.race.players[1].time);console.log('V6.2 pace',event.id,g.race.players[1].time.toFixed(2)+'s vs V6.1 '+before[event.id]+'s');}g.endRace();}
 for(const event of g.CC.events.filter(e=>e.rival))qualify(event);for(const id of ['highway','mountain','coast','tunnel'])qualify({id},true);
 g.applyHandlingPreset('drift');Object.assign(g.P,{hp:600,torque:700,boost:20});for(const id of ['ren-run','sora-run'])qualify(g.careerEvent(id));
 Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);
});

test('V6.1 career map exposes all twelve starts with distinct selectable markers and lock states',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved=g.soloCareer.progress;g.soloCareer.progress=g.CC.normalize({});
 const T=(x,z)=>[(x+7000)/14000*700,(z+7000)/14000*700],markers=g.careerMapMarkers(700,T);
 assert.equal(markers.length,12);assert.equal(markers.filter(m=>m.state==='ready').length,1);assert.equal(new Set(markers.map(m=>m.x+','+m.y)).size,12);
 for(const m of markers)assert.equal(g.careerMapHit(m.x,m.y,700,T).event.id,m.event.id);
 g.openMap(false);g.renderCareerMapInfo('first-light');let html=context.document.getElementById('career-map-info').innerHTML;assert.match(html,/GPS TO EVENT START/);assert.match(html,/press F/);assert.match(html,/below 11/);assert.doesNotMatch(html,/<button[^>]*disabled/);
 g.renderCareerMapInfo('sora-run');html=context.document.getElementById('career-map-info').innerHTML;assert.match(html,/Complete the previous/);assert.match(html,/<button[^>]*disabled/);
 g.closeMap();g.setSplit(true);assert.equal(g.careerMapMarkers(700,T).length,0);g.setSplit(false);g.soloCareer.progress=saved;g.setStarted(false);
});

test('V6.1 menu separates home, setup, garage and settings while keeping all driving modes',()=>{
 g.openMainMenu();const overlay=context.document.getElementById('overlay'),lobby=g.lobby;assert.equal(overlay.dataset.page,'home');assert.equal(lobby.style.display,'none');assert.equal(context.document.getElementById('load-panel').style.display,'none');
 for(const mode of ['solo','quick','split']){g.chooseLobbyMode(mode);assert.equal(overlay.dataset.page,'setup');assert.equal(lobby.style.display,'block');assert.match(lobby.innerHTML,/data-lobby="launch"/);assert.doesNotMatch(lobby.innerHTML,/<details open/);}
 g.showMenuPage('garage');assert.equal(g.state.split,false);assert.match(lobby.innerHTML,/data-garage-page="advanced"/);assert.match(lobby.innerHTML,/YOUR GARAGE/);assert.match(lobby.innerHTML,/data-pane="overview"/);assert.doesNotMatch(lobby.innerHTML,/id="tune-hp"/);
 g.showMenuPage('settings');assert.match(lobby.innerHTML,/GRAPHICS/);assert.doesNotMatch(lobby.innerHTML,/lobby-car1/);g.showMenuPage('home');assert.equal(lobby.style.display,'none');
});

test('V6.2 rival owns a distinct grip-aware line and changes lateral plans around the player',()=>{
 g.setStarted(true);g.setSplit(false);g.configureCareerRoute(g.careerEvent('ren-run'));g.startRace({rival:true});g.race.state='run';const bot=g.soloCareer.rival,signature=JSON.stringify(g.P);assert.ok(bot.ai.line.some((p,i)=>Math.hypot(p.x-g.race.route[i].x,p.z-g.race.route[i].z)>.2));
 const at=(c,p,d)=>{const gate=g.gateAtDistance(g.race.route,d);g.placeCar(c,gate.x,gate.z,Math.atan2(-gate.tz,gate.tx));c.frozen=false;p.next=g.race.course.findIndex(q=>q.distance>=d);c.vwx=gate.tx*30;c.vwz=gate.tz*30;};
 at(g.cars[0],g.race.players[0],355);at(bot,g.race.players[1],315);g.readSoloRival(.05);assert.ok(['tow','chase'].includes(bot.ai.mode));const first=bot.ai.offset;
 at(g.cars[0],g.race.players[0],325);at(bot,g.race.players[1],315);g.readSoloRival(.05);assert.ok(['pass','pressure'].includes(bot.ai.mode));for(let i=0;i<10;i++)g.readSoloRival(.05);assert.notEqual(bot.ai.offset,first);assert.equal(JSON.stringify(g.P),signature);assert.equal(bot.tuneSignature,signature);assert.equal(bot.ai.pace,undefined);g.endRace();g.setStarted(false);
});

test('V6.2 pro driver short-shifts wheelspin and physically reverses to rejoin without teleporting',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved={...g.P};g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('drift');Object.assign(g.P,{hp:600,torque:700,boost:20});g.configureCareerRoute(g.careerEvent('ren-run'));g.startRace({rival:true});g.race.state='run';const c=g.soloCareer.rival,p=g.race.players[1],at=g.gateAtDistance(g.race.route,80);g.placeCar(c,at.x,at.z,Math.atan2(-at.tz,at.tx));c.frozen=false;p.next=g.race.course.findIndex(q=>q.distance>=80);c.gear=1;c.rpm=g.P.redline*.9;c.vx=12;c.vwx=at.tx*12;c.vwz=at.tz*12;c.wR=80;c.shiftCooldown=0;c.shiftT=0;g.readSoloRival(.05);assert.equal(c.gear,2);
 g.placeCar(c,at.x,at.z,Math.atan2(-at.tz,at.tx));c.frozen=false;c.ai.stuck=2;c.ai.reverseCooldown=0;const version=c.teleportVersion,x=c.x,z=c.z;g.readSoloRival(.05);assert.equal(c.ai.mode,'rejoin');assert.equal(c.gear,-1);assert.ok(c.inp.thr>0);assert.equal(c.teleportVersion,version);assert.equal(c.x,x);assert.equal(c.z,z);assert.equal(c.ai.recoveries,0);g.endRace();Object.assign(g.P,saved);g.setStarted(false);
});

test('V6.2 pro blocker sensor selects nearby traffic ahead and rejects side-road or different-height objects',()=>{
 const c={x:100,y:5,z:100},human=g.cars[0],savedHuman={x:human.x,y:human.y,z:human.z},savedVehicles=g.traffic.vehicles,savedColliders=g.meetFleet.colliders;Object.assign(human,{x:150,y:5,z:100});
 const v={active:true,x:120,y:5,z:100,fx:-1,fz:0,speed:15};g.traffic.vehicles=[v];g.meetFleet.colliders=[];let b=g.soloRivalBlocker(c,1,0);assert.equal(b.traffic,true);assert.equal(b.vwx,-15);
 v.y=10;assert.equal(g.soloRivalBlocker(c,1,0),human);v.y=5;v.z=110;assert.equal(g.soloRivalBlocker(c,1,0),human);v.z=100;v.x=90;assert.equal(g.soloRivalBlocker(c,1,0),human);
 g.traffic.vehicles=savedVehicles;g.meetFleet.colliders=savedColliders;Object.assign(human,savedHuman);
});

test('V6.3 solo catch-up gives either trailing racer the full forty percent and switches after an overtake',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);g.presetCourse('highway');g.startRace({rival:true});g.race.state='run';g.race.loop=false;g.race.cps=[{x:0,z:0},{x:1000,z:0}];g.race.route=[{x:0,z:0,distance:0},{x:1000,z:0,distance:1000}];g.race.length=1000;g.race.course=[{x:1000,z:0,tx:1,tz:0,distance:1000,width:6}];g.race.players=[0,1].map(()=>({next:0,done:false}));const [human,bot]=g.raceCars();
 for(const c of [human,bot])Object.assign(c,{z:0,y:5,yaw:0,vwx:25,vwz:0,contact:1,frozen:false,wallContact:0,inWater:false,gear:3,shiftT:0,raceBoost:0,inp:{thr:1,brk:0,hb:false,clutch:false}});bot.ai.assistLimit=111;
 human.x=300;bot.x=100;for(let i=0;i<480;i++)g.updateRaceBoost(1/240);assert.equal(bot.raceRole,'trailing');assert.equal(bot.raceBoost,.4);assert.equal(bot.raceTargetSpeed,35);assert.equal(g.speedAssistTarget(bot),35);assert.ok(g.speedAssistAcceleration(bot,25,-1,1/240)>0);assert.equal(human.raceBoost,0);
 bot.x=400;for(let i=0;i<480;i++)g.updateRaceBoost(1/240);assert.equal(bot.raceBoost,0);assert.equal(human.raceBoost,.4);assert.equal(human.raceTargetSpeed,35);assert.equal(bot.raceRole,'leader');
 g.race.players[1].done=true;g.updateRaceBoost(.1);assert.equal(human.raceBoost,0);assert.equal(bot.raceBoost,0);g.endRace();g.setStarted(false);
});

test('V6.3 AI catch-up accelerates the actual underpowered bot without fighting its straight-line controller',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);const saved={...g.P};Object.assign(g.P,{hp:100,torque:100,boost:0});g.presetCourse('highway');g.startRace({rival:true});g.race.state='run';g.race.loop=false;const [human,bot]=g.raceCars(),ar=g.arrays,e=g.EDGES.find(e=>e.type==='highway'),i=e.s+Math.floor(e.n/2),x=ar.RX[i],z=ar.RZ[i],tx=ar.TXa[i],tz=ar.TZa[i],yaw=Math.atan2(-tz,tx);
 g.race.route=[{x,z,distance:0,width:12,tx,tz},{x:x+tx*1000,z:z+tz*1000,distance:1000,width:12,tx,tz}];g.race.length=1000;g.race.course=[{x:x+tx*1000,z:z+tz*1000,tx,tz,distance:1000,width:12}];g.race.players=[0,1].map(()=>({next:0,done:false}));bot.ai.line=g.race.route.map(p=>({...p,speed:111,curvature:0,offset:0}));bot.ai.line.hairpins=[];
 for(const [slot,c] of [human,bot].entries()){g.placeCar(c,x+tx*(slot?0:200),z+tz*(slot?0:200),yaw);c.frozen=false;c.vwx=tx*100/3.6;c.vwz=tz*100/3.6;c.vx=100/3.6;c.wR=(100/3.6)/.32;c.gear=3;c.inp={thr:1,brk:0,hb:false,clutch:false};g.prePhys(c);}
 let maximumBoost=0;for(let k=0;k<240*8;k++){human.x+=tx*100/3.6/240;human.z+=tz*100/3.6/240;g.updateRaceBoost(1/240);g.readSoloRival(1/240);if(k%4===0)g.prePhys(bot);g.step(bot,1/240);maximumBoost=Math.max(maximumBoost,bot.assistAx||0);}
 assert.ok(maximumBoost>1);assert.ok(Math.hypot(bot.vwx,bot.vwz)*3.6>135);assert.equal(bot.raceBoost,.4);assert.equal(bot.inp.brk,0);assert.ok(bot.ai.targetSpeed>35);
 for(const p of bot.ai.line){p.speed=10;p.curvature=0;}bot.ai.clock=1;g.readSoloRival(.05);assert.ok(bot.ai.targetSpeed<=10);assert.ok(bot.ai.assistLimit<=10);assert.ok(g.speedAssistTarget(bot)<=10);assert.equal(g.speedAssistAcceleration(bot,30,-1,1/240),0);g.endRace();Object.assign(g.P,saved);g.setStarted(false);
});

test('V6.3 boosted rival negotiates city and highland corners behind a route-following target',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);const saved={...g.P},perf=context.performance;let now=0;context.performance={now:()=>now};
 for(const [id,drift] of [['ren-run',false],['sora-run',true]]){g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset(drift?'drift':'street');g.P.mass=1250;if(drift)Object.assign(g.P,{hp:600,torque:700,boost:20});g.configureCareerRoute(g.careerEvent(id));g.startRace({rival:true});now+=3001;g.updRace();const human=g.cars[0],bot=g.soloCareer.rival;let maxBoost=0,maxAcceleration=0,spins=0;
  for(let k=0;k<800*240&&!g.race.players[1].done;k++){const distance=g.routeProgress(bot,g.race.players[1]);if(distance<g.race.length-200){const d=Math.min(g.race.length-10,distance+140),at=g.gateAtDistance(g.race.route,d),speed=Math.min(65,Math.max(18,context.window.RIVAL_CORE.sample(bot.ai.line,d).speed*.95));Object.assign(human,{x:at.x,y:at.y,z:at.z,yaw:Math.atan2(-at.tz,at.tx),vwx:at.tx*speed,vwz:at.tz*speed,frozen:false,contact:1,gear:3,shiftT:0,wallContact:0});human.inp={thr:1,brk:0,hb:false,clutch:false};const p=g.race.players[0];p.next=g.race.course.findIndex(q=>q.distance>d);if(p.next<0)p.next=g.race.course.length-1;p.done=false;p.samples=[];p.previous={x:human.x,y:human.y,z:human.z};p.previousTime=now;}else{human.x=-6800;human.z=6000;human.vwx=human.vwz=0;human.frozen=true;g.race.players[0].next=0;g.race.players[0].done=false;}
   now+=1000/240;g.stepPlayers(1/240,now);maxBoost=Math.max(maxBoost,bot.raceBoost||0);maxAcceleration=Math.max(maxAcceleration,bot.assistAx||0);if(Math.hypot(bot.vwx,bot.vwz)>8&&Math.abs(Math.atan2(bot.vy,Math.max(.1,bot.vx)))>1.05)spins+=1/240;if(k%4===0)g.updRace();if(bot.ai.recoveries>1)break;
  }
  assert.equal(g.race.players[1].done,true,id+' boosted finish');assert.equal(bot.ai.recoveries,0,id+' boosted resets');assert.equal(maxBoost,.4,id+' full catch-up ramp');assert.ok(maxAcceleration>1,id+' added acceleration');assert.ok(spins<2,id+' boosted spin time '+spins);g.endRace();
 }
 Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);
});

test('V6.3 catch-up lets the rival physically close a highway gap and complete an overtake',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);const saved={...g.P},perf=context.performance;let now=0;context.performance={now:()=>now};g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('street');g.P.mass=1250;const ar=g.arrays,edge=g.EDGES.findIndex(e=>e.type==='highway'),e=g.EDGES[edge],start=e.s+Math.floor(e.n*.3),end=e.s+Math.floor(e.n*.7);g.race.cps=[{x:ar.RX[start],z:ar.RZ[start],edge},{x:ar.RX[end],z:ar.RZ[end],edge}];g.race.loop=false;g.race.laps=1;g.prepareCourse();g.startRace({rival:true});now+=3001;g.updRace();const human=g.cars[0],bot=g.soloCareer.rival,first=g.gateAtDistance(g.race.route,0),speed=100/3.6;bot.vwx=first.tx*speed;bot.vwz=first.tz*speed;bot.vx=speed;bot.wR=speed/.32;bot.gear=3;bot.inp={thr:1,brk:0,hb:false,clutch:false};let maxBoost=0,overtook=false,spins=0;
 for(let k=0;k<240*35&&!overtook;k++){const d=80+speed*k/240,at=g.gateAtDistance(g.race.route,Math.min(d,g.race.length-10));Object.assign(human,{x:at.x,y:at.y,z:at.z,yaw:Math.atan2(-at.tz,at.tx),vwx:at.tx*speed,vwz:at.tz*speed,frozen:false,contact:1,gear:3,shiftT:0,wallContact:0});human.inp={thr:1,brk:0,hb:false,clutch:false};const p=g.race.players[0];p.next=g.race.course.findIndex(q=>q.distance>d);if(p.next<0)p.next=g.race.course.length-1;p.done=false;p.samples=[];p.previous={x:human.x,y:human.y,z:human.z};p.previousTime=now;now+=1000/240;g.stepPlayers(1/240,now);maxBoost=Math.max(maxBoost,bot.raceBoost||0);if(Math.hypot(bot.vwx,bot.vwz)>8&&Math.abs(Math.atan2(bot.vy,Math.max(.1,bot.vx)))>1.05)spins+=1/240;if(k%4===0)g.updRace();overtook=g.routeProgress(bot,g.race.players[1])>d+12;if(bot.ai.recoveries)break;}
 assert.equal(maxBoost,.4);assert.equal(overtook,true);assert.equal(bot.ai.recoveries,0);assert.ok(spins<.5,'overtake spin time '+spins);g.endRace();Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);
});

test('V6.4 tight reversing junctions retain the exit gate while using normal car physics',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);const saved={...g.P},perf=context.performance;let now=0;context.performance={now:()=>now};g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('street');g.P.mass=1250;
 for(const [node,from,to] of [[8,8,19],[35,55,56]]){const ar=g.arrays,at=edge=>{const e=g.EDGES[edge],d=e.a===node?Math.min(180,e.length*.35):e.length-Math.min(180,e.length*.35);let i=0;while(i<e.n-1&&e.arc[i]<d)i++;return {x:ar.RX[e.s+i],z:ar.RZ[e.s+i],edge};};g.race.cps=[at(from),{x:g.world.NODES[node][0],z:g.world.NODES[node][1],node},at(to)];g.race.loop=false;g.race.laps=1;g.prepareCourse();g.startRace({rival:true});now+=3001;g.updRace();g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;const bot=g.soloCareer.rival;
  for(let k=0;k<90*240&&!g.race.players[1].done&&!bot.ai.recoveries;k++){now+=1000/240;g.stepPlayers(1/240,now);if(k%4===0)g.updRace();}
  assert.equal(g.race.players[1].done,true,'junction '+node+' finish');assert.equal(bot.ai.recoveries,0,'junction '+node+' resets');g.endRace();
 }Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);
});

test('deeper live profiles keep their own saved tune and drive either split-screen audio channel',()=>{
 g.endRace();g.setSplit(true);g.setStarted(true);g.initAudio();
 const calls=[];g.setLiveEngine({update:(slot,state)=>calls.push({slot,state}),detach(){},attach(){}});
 for(const [id,voice]of [['JZStroker',1],['BigSix',2],['JZ2Tour',0]]){
  g.selectEngine(id,'factory');assert.equal(g.P.engine,id);g.P.boost=14;g.selectEngine('JZ2Tour');g.selectEngine(id);assert.equal(g.P.boost,14);
  calls.length=0;for(const c of g.cars){c.au.liveClock=0;g.updAudio(c,1/30,30,0);}
  assert.deepEqual(calls.map(c=>c.slot),[0,1]);assert.ok(calls.every(c=>c.state.voice===voice));
 }
 g.setLiveEngine(null);g.selectEngine('JZ2Tour','factory');g.setSplit(false);
 for(const name of ['JZStroker','BigSix']){
  const fresh=loadGame(undefined,{s14tune:JSON.stringify({engine:name,gripR:1.23,cameraRevision:'v4-original'}),'s14engineTunes-v1':JSON.stringify({[name]:{hp:370,boost:13}})}).game;
  assert.equal(fresh.P.engine,name);assert.equal(fresh.P.hp,370);assert.equal(fresh.P.boost,13);assert.equal(fresh.P.gripR,1.23);
 }
});

test('approved RX-7 and R32 replace their slots without changing car physics or adding generic cabin shells',()=>{
 g.endRace();g.setSplit(false);g.soloQuality.tier=1;
 for(const id of ['fd','r34']){
  const c=g.replaceVehicle(0,id);assert.equal(c.root.userData.approvedBlueprint,true);assert.equal(c.root.userData.approvedSilvia,false);
  assert.equal(c.wheels.length,4);assert.ok(c.wheels.every(w=>w.approved));assert.equal(c.interior,c.root.userData.approvedInterior);
  assert.ok(c.factorySpoiler.children.length);assert.ok(c.jdm.children.length===0);
 }
 assert.match(g.JDM_CARS.r34.name,/R32/);g.setStarted(false);g.selectVehicle(0,'s14');
});


test('retired Supra saves migrate both player slots and cosmetics without overwriting supported builds or engine tuning',()=>{
 const garage={ids:['supra','supra'],names:['Driver A','Driver B']},builds={'0-supra':{paint:'#123456',wheels:'dish'},'1-supra':{paint:'#654321'},'1-r34':{paint:'#aabbcc',spoiler:'gt'}};
 const f=loadGame(undefined,{'dd-garage-v5':JSON.stringify(garage),'dd-vehicle-builds-v5':JSON.stringify(builds),s14tune:JSON.stringify({engine:'JZStroker',hp:370,mass:1490,cameraRevision:'v4-original'})});
 assert.deepEqual(Array.from(f.game.garage.ids),['s14','r34']);assert.deepEqual(Array.from(f.game.garage.names),garage.names);assert.equal(f.game.P.engine,'JZStroker');assert.equal(f.game.P.hp,370);assert.equal(f.game.P.mass,1250);
 const stored=JSON.parse(f.context.localStorage.getItem('dd-vehicle-builds-v5'));assert.deepEqual(stored['0-s14'],builds['0-supra']);assert.deepEqual(stored['1-r34'],builds['1-r34']);assert.deepEqual(JSON.parse(f.context.localStorage.getItem('dd-garage-v5')).ids,['s14','r34']);assert.equal(f.game.selectVehicle(0,'supra'),false);
 const again=loadGame(undefined,Object.fromEntries(['dd-garage-v5','dd-vehicle-builds-v5','s14tune'].map(key=>[key,f.context.localStorage.getItem(key)])));assert.equal(again.game.P.mass,1250);assert.equal(again.game.P.hp,370);assert.deepEqual(Array.from(again.game.garage.ids),['s14','r34']);
});

test('high-power rival shifts off the engine limiter in both handling setups without changing the tune',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved={...g.P},RC=context.window.RIVAL_CORE;
 try{for(const mode of ['street','drift']){
  g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset(mode);Object.assign(g.P,{hp:600,torque:700,boost:20,mass:1250});g.presetCourse('highway');g.startRace({rival:true});g.race.state='run';
  const c=g.soloCareer.rival,p=g.race.players[1],at=g.gateAtDistance(g.race.route,80),signature=JSON.stringify(g.P);
  g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;g.placeCar(c,at.x,at.z,Math.atan2(-at.tz,at.tx));c.frozen=false;p.next=g.race.course.findIndex(q=>q.distance>=80);
  c.ai.line=c.ai.line.map(q=>({...q,speed:111,curvature:0,config:{...RC.settings,gearForce:true,driveMode:2,driveTarget:.14,driveGain:5,drivePhysical:true,pedalCap:true,turnTraction:true}}));c.ai.line.hairpins=[];
  const wheel=(g.P.redline-100)/(g.ratioOf(2)*60/(2*Math.PI)),speed=wheel*.32/1.14;
  Object.assign(c,{gear:2,rpm:g.P.redline-100,wR:wheel,vx:speed,vy:0,r:0,vwx:at.tx*speed,vwz:at.tz*speed,contact:1,shiftT:0,shiftCooldown:0,cutT:.05,spool:1,wallContact:0});
  Object.assign(c.inp,{thr:1,brk:0,hb:false,clutch:false});Object.assign(c.ai,{lap:0,clock:0,turn:null,turnExit:null,stabilize:0});
  assert.ok(speed/.32*g.ratioOf(2)*60/(2*Math.PI)<g.P.redline-550,'road RPM still below cruise shift threshold');
  g.updateAutoShift(c);assert.equal(c.gear,2,'cruise gearbox reproduces the limiter gap');
  g.readSoloRival(.05);assert.equal(c.gear,3,mode+' racing upshift');assert.ok(c.shiftT>0);assert.equal(c.cutT,0);assert.equal(JSON.stringify(g.P),signature);g.endRace();
 }}finally{g.endRace();Object.assign(g.P,saved);g.setStarted(false);}
});

test('high-power rival measures low-speed wheel slip physically and respects traction during a committed turn',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved={...g.P},RC=context.window.RIVAL_CORE;
 try{
  g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('drift');Object.assign(g.P,{hp:600,torque:700,boost:20});g.presetCourse('highway');g.startRace({rival:true});g.race.state='run';
  const c=g.soloCareer.rival,p=g.race.players[1],at=g.gateAtDistance(g.race.route,80),signature=JSON.stringify(g.P);
  g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;g.placeCar(c,at.x,at.z,Math.atan2(-at.tz,at.tx));c.frozen=false;p.next=g.race.course.findIndex(q=>q.distance>=80);
  c.ai.line=c.ai.line.map(q=>({...q,speed:111,curvature:0,config:{...RC.settings,driveMode:2,driveTarget:.14,driveGain:5,drivePhysical:true,pedalCap:true,turnTraction:true}}));c.ai.line.hairpins=[];
  Object.assign(c,{gear:1,rpm:3500,wR:3.2/.32,vx:2,vy:0,r:0,vwx:at.tx*2,vwz:at.tz*2,contact:1,shiftT:0,shiftCooldown:0,wallContact:0});
  Object.assign(c.ai,{lap:0,clock:0,turn:null,turnExit:null,stabilize:0,traction:.5});g.readSoloRival(.05);
  assert.ok(c.ai.traction<.46,'physical slip is 0.4 rather than the old 0.15 estimate');
  Object.assign(c.ai,{clock:0,traction:.12,turn:{corner:{yaw:c.yaw+2,distance:80},sign:1,clock:0}});g.readSoloRival(.05);
  assert.equal(c.ai.mode,'hairpin');assert.ok(c.inp.thr>0&&c.inp.thr<=.15,'turn pedal remains inside the traction cap');assert.equal(JSON.stringify(g.P),signature);
 }finally{g.endRace();Object.assign(g.P,saved);g.setStarted(false);}
});

test('trained rival retains matched power and clean progress on composed high-power career routes',()=>{
 g.endRace();g.setSplit(false);g.setStarted(true);const saved={...g.P},perf=context.performance;let now=0;context.performance={now:()=>now};
 try{for(const [hp,mode,id]of [[600,'drift','ren-run'],[600,'drift','sora-run'],[450,'street','ren-run'],[450,'drift','ren-run'],[850,'street','ren-run'],[850,'drift','ren-run'],[850,'street','sora-run'],[850,'drift','sora-run']]){
  g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset(mode);Object.assign(g.P,{hp,torque:hp===850?1000:700,boost:hp===850?30:20,mass:1250});const signature=JSON.stringify(g.P);g.configureCareerRoute(g.careerEvent(id));g.startRace({rival:true});now+=3001;g.updRace();g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;const bot=g.soloCareer.rival;let spin=0,boost=0;
  for(let k=0;k<240*350&&!g.race.players[1].done&&!bot.ai.recoveries;k++){now+=1000/240;g.stepPlayers(1/240,now);boost=Math.max(boost,bot.assistAx||0);if(Math.hypot(bot.vwx,bot.vwz)>8&&Math.abs(Math.atan2(bot.vy,Math.max(.1,bot.vx)))>1.05)spin+=1/240;if(k%4===0)g.updRace();}
  const name=id+' '+mode+' '+hp+'hp';assert.equal(g.race.players[1].done,true,name+' finish');assert.equal(bot.ai.recoveries,0,name+' resets');assert.ok(spin<.5,name+' spin time '+spin);assert.equal(boost,0,name+' engine advantage');assert.equal(JSON.stringify(g.P),signature);assert.equal(bot.tuneSignature,signature);if(hp===600&&mode==='drift')assert.ok(g.race.players[1].time<=({'ren-run':66.47,'sora-run':96.84}[id]),name+' V6.5.5 time regression '+g.race.players[1].time);g.endRace();
 }}finally{g.endRace();Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);}
});


test('automatic transmission kicks down on hills, braking and modest safe wheelspin without over-revving',()=>{
 const c=g.cars[0],saved={...g.P};g.endRace();g.setSplit(false);g.selectEngine('JZ2Tour','factory');
 try{for(const [speed,thr,brake,spin,hill]of [[14,1,0,1.25,true],[12,0,.7,1,false],[3,1,0,1,false],[24,1,0,1,false]]){
  g.placeCar(c,0,0,0);Object.assign(c,{gear:6,vx:speed,wR:speed/.32*spin,spool:1,shiftCooldown:0,gfx:hill?-g.P.mass*2:0});Object.assign(c.inp,{thr,brk:brake,hb:false,clutch:false});g.updateAutoShift(c);assert.ok(c.gear<6,'must downshift '+speed);assert.ok(Math.max(speed/.32,c.wR)*g.ratioOf(c.gear)*60/(2*Math.PI)<g.P.redline-649,'safe engagement');
 }
 g.placeCar(c,0,0,0);Object.assign(c,{gear:2,vx:65,wR:65/.32,spool:1});Object.assign(c.inp,{thr:1,brk:0,hb:false,clutch:false});g.updateAutoShift(c);assert.ok(c.gear>=2,'no over-rev downshift');
 }finally{Object.assign(g.P,saved);}
});
test('cold or sustained closed-throttle coasting produces neither pops nor flames',()=>{
 g.setStarted(true);g.setSplit(false);const c=g.cars[0],ac=g.state.AC;g.placeCar(c,0,0,0);c.rpm=5000;c.inp.thr=0;const initial=c.backfireCount||0;
 for(let i=0;i<120;i++){ac.currentTime+=1/60;g.updateBackfire(c);}assert.equal(c.backfireCount||0,initial);g.updateSoloFX(0);assert.equal(c.fxFlame.visible,false);g.setStarted(false);
});
test('parked meet transforms upload at ten Hz and render budgets limit high-resolution pixels',()=>{
 g.endRace();g.setStarted(true);g.setSplit(false);const arrivals=g.meetFleet.vehicles.map(v=>v.arriving);g.meetFleet.vehicles.forEach(v=>v.arriving=false);const initial=g.meetFleet.uploads||0;g.meetFleet.visualClock=0;for(let i=0;i<600;i++)g.updateMeetFleet(1/60);const uploads=g.meetFleet.uploads-initial;assert.ok(uploads>=98&&uploads<=101,uploads+' uploads');console.log('PARKED CAR UPLOADS',uploads,'instead of 600');g.meetFleet.vehicles.forEach((v,i)=>v.arriving=arrivals[i]);
 const old=[context.innerWidth,context.innerHeight,context.devicePixelRatio];context.innerWidth=2560;context.innerHeight=1600;context.devicePixelRatio=2;
 g.soloQuality.tier=1;g.applyRenderQuality();assert.ok(2560*1600*g.renderer.ratio**2<=1800001);g.soloQuality.tier=0;g.applyRenderQuality();assert.ok(2560*1600*g.renderer.ratio**2<=1100001);
 [context.innerWidth,context.innerHeight,context.devicePixelRatio]=old;g.setStarted(false);g.soloQuality.tier=1;g.applyRenderQuality();
});


test('rival clears the tight junction at speed without player kickdown changing its qualified controller',()=>{
 const saved={...g.P},perf=context.performance;let now=0;
 try{
  g.endRace();g.setSplit(false);g.setStarted(true);g.selectEngine('JZ2Tour','factory');g.applyHandlingPreset('street');Object.assign(g.P,{hp:600,torque:700,boost:20,mass:1250});context.performance={now:()=>now};
  const arm=id=>{const e=g.EDGES[id],d=e.a===11?Math.min(180,e.length*.35):e.length-Math.min(180,e.length*.35);let i=0;while(i<e.n-1&&e.arc[i]<d)i++;return {x:g.arrays.RX[e.s+i],z:g.arrays.RZ[e.s+i],edge:id};};
  g.race.cps=[arm(13),{x:g.world.NODES[11][0],z:g.world.NODES[11][1],node:11},arm(22)];g.race.loop=false;g.race.laps=1;g.prepareCourse();g.startRace({rival:true});now+=3001;g.updRace();g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;
  const bot=g.soloCareer.rival,p=g.race.players[1],speed=100/3.6,signature=JSON.stringify(g.P);Object.assign(bot,{vx:speed,vwx:Math.cos(bot.yaw)*speed,vwz:-Math.sin(bot.yaw)*speed,wR:speed/.32,gear:3,spool:1,driveBlend:1});bot.rpm=bot.wR*g.ratioOf(3)*60/(2*Math.PI);
  for(let i=0;i<90*240&&!p.done&&!bot.ai.recoveries;i++){now+=1000/240;g.stepPlayers(1/240,now);if(i%4===0)g.updRace();}
  assert.equal(p.done,true,'must pass every gate through junction 11');assert.equal(bot.ai.recoveries,0,'no teleport recovery');assert.equal(JSON.stringify(g.P),signature,'matched power and tune');assert.equal(bot.assistAx||0,0,'no artificial acceleration');
 }finally{g.endRace();Object.assign(g.P,saved);context.performance=perf;g.setStarted(false);}
});
