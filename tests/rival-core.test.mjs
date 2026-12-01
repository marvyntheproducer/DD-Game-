import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL('../Drift Drive/rival-core.js',import.meta.url),'utf8'),c);const R=c.window.RIVAL_CORE;
const route=Array.from({length:161},(_,i)=>{const angle=i/160*Math.PI/2,r=100;return {x:Math.sin(angle)*r,z:(1-Math.cos(angle))*r,distance:angle*r,width:7,tx:Math.cos(angle),tz:Math.sin(angle)};});
test('pro planner constructs its own bounded line, adapts braking to grip and samples continuously',()=>{
 const a=R.buildLine(route,{gripF:1.2,gripR:1.2}),b=R.buildLine(route,{gripF:.7,gripR:.7});assert.ok(a.some(p=>Math.abs(p.offset)>.2));assert.ok(a.every(p=>Math.abs(p.offset)<=2.4&&Number.isFinite(p.speed)&&p.speed>0));assert.ok(b[80].speed<a[80].speed);
 for(let i=0;i<a.length-1;i++)assert.ok(a[i].speed**2<=a[i+1].speed**2+10*(a[i+1].distance-a[i].distance)+1e-5);
 for(const d of [0,20,75,150]){const p=R.sample(a,d);assert.ok([p.x,p.z,p.speed,p.curvature,p.offset].every(Number.isFinite));}
 const center=R.buildLine(route,{gripF:1.2,gripR:1.2},(x,z,p)=>x===p.x&&z===p.z);assert.ok(center.every((p,i)=>p.x===route[i].x&&p.z===route[i].z));
});
test('pro decisions acquire a tow, commit to passing, apply pressure with a cooldown and chase without holding back',()=>{
 const ai={},s={ahead:45,across:.5,speed:40,leadSpeed:40,gap:50,room:3,aligned:true};assert.equal(R.tactics(s,ai,.05).mode,'tow');
 let p=R.tactics({...s,ahead:18,speed:44},ai,.05);assert.equal(p.mode,'pass');const side=ai.passSide;p=R.tactics({...s,ahead:16,across:-.2},ai,.05);assert.equal(ai.passSide,side);assert.equal(p.mode,'pass');
 p=R.tactics({...s,ahead:5,speed:43},ai,.05);assert.equal(p.nudge,true);assert.ok(ai.nudgeCooldown>2);for(let i=0;i<8;i++)R.tactics({...s,ahead:5,speed:43},ai,.05);assert.equal(R.tactics({...s,ahead:5,speed:43},ai,.05).nudge,false);
 assert.equal(R.tactics({...s,ahead:-100,gap:150}, {},.05).mode,'chase');assert.equal(R.tactics({...s,ahead:-100,gap:-150},{},.05).mode,'attack');
});

test('near-reversing junction arms get an explicit committed hairpin plan',()=>{
 const r=Array.from({length:121},(_,i)=>({x:i<=60?i:120-i,z:i<=60?0:(i-60)*.02,distance:i,width:10,tx:i<60?1:-1,tz:i<60?0:.02})),line=R.buildLine(r,{gripF:1.2,gripR:1.2});assert.ok(line.hairpins.some(p=>p.distance>50&&p.distance<70&&Math.abs(p.yaw)>2.8));
});

test('committed overtakes use available lane width while angled cars and barrier contact keep a safety margin',()=>{
 assert.equal(R.edgeRisk(3.2,5.5,0,1,0,'pass'),false);assert.equal(R.edgeRisk(3.2,5.5,0,1,0,'pressure'),false);assert.equal(R.edgeRisk(3.2,5.5,0,1,0,'attack'),true);
 assert.equal(R.edgeRisk(3.2,5.5,Math.PI/2,1,0,'pass'),true);assert.equal(R.edgeRisk(4.5,5.5,0,1,0,'pass'),true);assert.equal(R.edgeRisk(0,5.5,0,1,0,'pass',.1),true);
});

test('pro driver plans around oncoming and stopped traffic instead of waiting to collide',()=>{
 let p=R.tactics({ahead:55,across:-1.3,speed:40,leadSpeed:20,gap:0,room:1.5,aligned:false,obstacle:true},{},.05);assert.equal(p.mode,'pass');assert.ok(p.offset>0);assert.equal(p.nudge,false);
 p=R.tactics({ahead:35,across:0,speed:30,leadSpeed:0,gap:0,room:3,aligned:true,obstacle:true},{},.05);assert.equal(p.mode,'pass');assert.ok(Math.abs(p.offset)>2);
});

test('V6.3 corner preview starts farther ahead at speed and shortens for tight bends',()=>{
 const line=[{x:0,z:0,distance:0,speed:111,curvature:0,width:6,offset:0,tx:1,tz:0},{x:1000,z:0,distance:1000,speed:111,curvature:0,width:6,offset:0,tx:1,tz:0}];assert.ok(R.preview(line,100,50).look>20);assert.ok(R.preview(line,100,10).look<R.preview(line,100,50).look);
 const bend=line.map(p=>({...p,curvature:.1}));assert.ok(R.preview(bend,100,50).look<R.preview(line,100,50).look);assert.ok(R.preview(bend,100,0).look>=6);
});

test('V6.3 growing-spin countersteer matches front tyre flow and releases once yaw is recovering',()=>{
 const vx=20,vy=12,r=-1.5,front=1.18,p=R.recoverSteer(.1,vx,vy,r,front);assert.ok(p.angle>Math.atan2(vy+front*r,vx));assert.equal(p.recovering,true);assert.ok(p.rate>3);
 const mirrored=R.recoverSteer(-.1,vx,-vy,-r,front);assert.ok(Math.abs(p.angle+mirrored.angle)<1e-9);assert.equal(R.recoverSteer(.1,vx,vy,1.5,front).angle,.1);assert.equal(R.recoverSteer(.1,vx,0,0,front).recovering,false);
});
test('V6.3 pressure contact stops when the rival is already sliding hard',()=>{
 const s={ahead:5,across:0,speed:30,leadSpeed:27,gap:20,room:3,aligned:true,stable:false};const p=R.tactics(s,{nudgeTime:.1},.05);assert.equal(p.nudge,false);assert.notEqual(p.mode,'pressure');assert.equal(R.tactics({...s,stable:true},{},.05).nudge,true);
});

// Extreme yaw requests must saturate tyre force before asking for full lock.
test('V6.4 force steering is progressive, mirrored and bounded by available front grip',()=>{
 const steer=r=>R.forceSteer(r,30,0,0,1.2,1.28,1250);
 assert.equal(steer(0),0);assert.ok(steer(.1)>0&&steer(.1)<steer(.2));assert.ok(Math.abs(steer(.2)+steer(-.2))<1e-10);assert.ok(steer(100)<.1);
 for(const mass of [900,1700])for(const mu of [.4,1.6])for(const vx of [0,5,50])assert.ok(Number.isFinite(R.forceSteer(.5,vx,2,.2,mu,mu,mass,-5,5)));
 assert.ok(Math.abs(R.forceSteer(.3,30,3,.2,1.2,1.28,1250)-R.forceSteer(.301,30,3,.2,1.2,1.28,1250))<.001);
});

test('V6.4 controlled slides keep progress but growing spin and road-edge slides demand recovery',()=>{
 const slide=(b=.28,g=.02,r=.5,d=.52,v=20,k=-.02,l=0,room=4)=>R.controlledSlide(b,g,r,d,v,k,l,room);
 assert.equal(slide(),true);assert.equal(slide(-.28,.02,-.5,-.52),true);assert.equal(slide(.6),false);assert.equal(slide(.28,.3),false);assert.equal(slide(.28,.02,.5,-.5),false);assert.equal(slide(.28,.02,.5,.5,20,-.02,3.5),false);assert.equal(slide(.28,.02,.5,.5,20,0),false);
});

test('force-based traction budgets rear grip, responds to wheelspin and ramps pedal commands',()=>{
 const pedal=(slip=.13,torque=3500,previous=.5,vy=0)=>R.tractionThrottle(25,vy,0,0,1.2,1250,torque,slip,previous,1/30);
 assert.ok(pedal(.8)<pedal(.05));assert.ok(pedal(.13,6000)<pedal(.13,1000));assert.ok(Math.abs(pedal()-.5)<=5/30+1e-9);
 assert.ok(pedal(.13,3500,.5,8)<pedal());for(const v of [0,5,50])assert.ok(Number.isFinite(R.tractionThrottle(v,2,.2,-4,.7,1700,8000,.4,.2,1/30)));
});

test('a calibrated line keeps its local steering and braking settings through continuous samples',()=>{
 const profiles=route.map((_,i)=>({...R.settings,lateral:i<80?8.8:11.5,brake:i<80?5:7.5,lookMax:32,lookGain:.55,frontUse:.96,yawGain:7,contactAttack:true}));
 const line=R.buildLine(route,{gripF:1.2,gripR:1.2},()=>true,false,profiles),d=(route[79].distance+route[80].distance)/2,p=R.sample(line,d);
 assert.ok(p.config.lateral>8.8&&p.config.lateral<11.5);assert.ok(p.config.brake>5&&p.config.brake<7.5);assert.equal(R.preview(line,d,40).plan.config.contactAttack,true);
 // Ordinary wall drag is outside this controller: contact need not cause a
 // second arbitrary speed cap, but an angled body still needs the full width.
 assert.equal(R.edgeRisk(3.2,5.5,0,1,0,'attack',.1,p.config),false);assert.equal(R.edgeRisk(4.5,5.5,Math.PI/2,1,0,'attack',0,p.config),true);
 assert.ok(R.mapProfiles(route,[],[],[])===null,'unknown maps use the generic bounded planner');
});

test('map calibration selects direction and junction approaches, fills node anchors and rejects changed maps',()=>{
 const text=fs.readFileSync(new URL('../Drift Drive/rival-core.js',import.meta.url),'utf8'),atlas=JSON.parse(text.match(/const trainedMap=(.*);\n\/\/ END TRAINED MAP PROFILES/)[1]);
 const edges=atlas.lengths.map((length,i)=>({length,a:i,b:i+1,s:i*2,n:2})),rx=edges.flatMap((_,i)=>[i*1000,i*1000+100]),rz=rx.map(()=>0),edge=17,x=rx[edge*2];
 const r=[{x,z:0,edge,distance:0},{x:x+100,z:0,edge,distance:100}],forward=R.mapProfiles(r,edges,rx,rz),reverse=R.mapProfiles(r.slice().reverse().map((p,i)=>({...p,distance:i*100})),edges,rx,rz);
 const pace=JSON.parse(text.match(/const trainedPace=(.*);\n\/\/ END TRAINED PACE POLICIES/)[1]);
 const expected=id=>({...R.settings,...atlas.profiles[atlas.routes[id]],...pace.profiles[pace.routes[id]]});assert.equal(forward[0].lateral,expected('edge-17-forward').lateral);assert.equal(reverse[0].brake,expected('edge-17-reverse').brake);
 edges[8].b=8;edges[19].a=8;rx[16]=0;rx[17]=180;rx[38]=180;rx[39]=360;
 const join=[{x:0,z:0,edge:8,distance:0},{x:180,z:0,node:8,distance:180},{x:360,z:0,edge:19,distance:360}],profiles=R.mapProfiles(join,edges,rx,rz);
 assert.equal(profiles.length,3);assert.equal(profiles[1].lateral,expected('junction-8-8-19').lateral);
 assert.equal(R.mapProfiles([r[0],r[1],{...r[0],distance:200}],edges,rx,rz),null,'deliberate reversals must not reuse the forward profile');
 edges[0].length+=10;assert.equal(R.mapProfiles(r,edges,rx,rz),null);
});

test('high-power policies are tune-specific and leave matched engine data unchanged',()=>{
 const text=fs.readFileSync(new URL('../Drift Drive/rival-core.js',import.meta.url),'utf8'),atlas=JSON.parse(text.match(/const trainedMap=(.*);\n\/\/ END TRAINED MAP PROFILES/)[1]),pace=JSON.parse(text.match(/const trainedPace=(.*);\n\/\/ END TRAINED PACE POLICIES/)[1]);
 const edges=atlas.lengths.map((length,i)=>({length,a:i,b:i+1,s:i*2,n:2})),rx=edges.flatMap((_,i)=>[i*1000,i*1000+100]),rz=rx.map(()=>0);
 for(const mode of ['street','drift']){
  const id=Object.keys(pace.routes[mode]).find(id=>id.startsWith('edge-')&&pace.routes[mode][id]!=='v655');assert.ok(id,mode+' has trained edge policies');
  const [,edgeText,direction]=id.split('-'),edge=Number(edgeText),x=rx[edge*2],route=[{x,z:0,edge,distance:0},{x:x+100,z:0,edge,distance:100}];if(direction==='reverse')route.reverse().forEach((p,i)=>p.distance=i*100);
  const tune={hp:600,handling:mode,torque:700,boost:20},signature=JSON.stringify(tune),config=R.mapProfiles(route,edges,rx,rz,tune)[0],expected={...R.settings,...atlas.profiles[atlas.routes[id]],...pace.profiles[pace.routes[mode][id]]};
  for(const key of Object.keys(R.settings))assert.equal(config[key],expected[key],mode+' '+key);assert.equal(JSON.stringify(tune),signature);
  const standard=R.mapProfiles(route,edges,rx,rz,{...tune,hp:400})[0],old={...R.settings,...atlas.profiles[atlas.routes[id]]};for(const key of Object.keys(R.settings))assert.equal(standard[key],old[key],'lower-power '+mode+' '+key);
 }
});

test('whole-race policy keys distinguish branches, endpoints and route length',()=>{
 const route=[{x:0,z:0,distance:0,edge:2},{x:10,z:3,distance:12,edge:5},{x:20,z:0,distance:24,edge:8}],key=R.courseKey(route);
 assert.equal(R.courseKey(route.map(p=>({...p}))),key);assert.equal(R.courseKey([]),'');
 for(const replacement of [{...route[1],edge:6},{...route[2],x:23},{...route[2],distance:27}]){
  const copy=route.map(p=>({...p}));copy[replacement.edge===6?1:2]=replacement;assert.notEqual(R.courseKey(copy),key);
 }
});

test('qualified whole-route controls survive generic turnaround geometry while different routes remain generic',()=>{
 const source=fs.readFileSync(new URL('../Drift Drive/rival-core.js',import.meta.url),'utf8'),atlas=JSON.parse(source.match(/const trainedMap=(.*);\n\/\/ END TRAINED MAP PROFILES/)[1]),courses=JSON.parse(source.match(/const trainedCourses=(.*);\n\/\/ END TRAINED COURSE POLICIES/)[1]);
 const key=Object.keys(courses.routes.drift).find(k=>k.startsWith('route:31266:')),[,length,x,z,endX,endZ,...sequence]=key.split(':').map((v,i)=>i?Number(v):v),edge=sequence[0];
 const route=[{x,z,edge,distance:0},{x:x+10,z,edge,distance:10},{x,z,edge,distance:20},...sequence.slice(1).map((edge,i)=>({x:x+i+2,z,edge,distance:30+i*10}))];Object.assign(route.at(-1),{x:endX,z:endZ,distance:length});
 assert.equal(R.courseKey(route),key);const edges=atlas.lengths.map((length,i)=>({length,a:i,b:i+1,s:i*2,n:2})),rx=edges.flatMap((_,i)=>[i*1000,i*1000+100]),rz=rx.map(()=>0),profile=courses.profiles[courses.routes.drift[key]],tune={hp:600,torque:700,boost:20,handling:'drift'},result=R.mapProfiles(route,edges,rx,rz,tune);
 assert.ok(result);for(const config of result)for(const [name,value]of Object.entries(profile.settings))assert.equal(config[name],value);
 const changed=route.map(p=>({...p}));changed.at(-1).distance+=5;assert.equal(R.mapProfiles(changed,edges,rx,rz,tune),null);edges[0].length+=10;assert.equal(R.mapProfiles(route,edges,rx,rz,tune),null);
});

test('controller modes remain discrete when continuous road settings blend',()=>{
 const line=[{x:0,z:0,distance:0,speed:20,curvature:0,tx:1,tz:0,config:{...R.settings,lateral:8,driveMode:0,speedFeed:0,gateFlow:false}},{x:10,z:0,distance:10,speed:20,curvature:0,tx:1,tz:0,config:{...R.settings,lateral:12,driveMode:2,speedFeed:2,gateFlow:true}}];
 const a=R.sample(line,2.5).config,b=R.sample(line,7.5).config;
 assert.equal(a.driveMode,0);assert.equal(b.driveMode,2);assert.equal(a.speedFeed,0);assert.equal(b.speedFeed,2);assert.equal(a.lateral,9);assert.equal(b.lateral,11);assert.equal(a.gateFlow,false);assert.equal(b.gateFlow,true);
});

test('high-output route choices retain the quicker verified controller without changing the tune',()=>{
 const source=fs.readFileSync(new URL('../Drift Drive/rival-core.js',import.meta.url),'utf8'),atlas=JSON.parse(source.match(/const trainedMap=(.*);\n\/\/ END TRAINED MAP PROFILES/)[1]),courses=JSON.parse(source.match(/const trainedCourses=(.*);\n\/\/ END TRAINED COURSE POLICIES/)[1]);
 for(const mode of ['street','drift']){const key=Object.keys(courses.highOutputRoutes[mode])[0];
 const [,length,x,z,endX,endZ,...sequence]=key.split(':').map((v,i)=>i?Number(v):v),route=[{x,z,edge:sequence[0],distance:0},{x:x+10,z,edge:sequence[0],distance:10},...sequence.slice(1).map((edge,i)=>({x:x+20+i*10,z,edge,distance:20+i*10})),{x:endX,z:endZ,edge:sequence.at(-1),distance:length}],edges=atlas.lengths.map((length,i)=>({length,a:i,b:i+1,s:i*2,n:2})),rx=edges.flatMap((_,i)=>[i*1000,i*1000+100]),rz=rx.map(()=>0);
 assert.equal(R.courseKey(route),key);
 const tune={hp:850,torque:1000,boost:30,handling:mode},signature=JSON.stringify(tune),high=R.mapProfiles(route,edges,rx,rz,tune),normal=R.mapProfiles(route,edges,rx,rz,{hp:600,torque:700,boost:20,handling:mode});
 assert.ok(high.every(p=>p.driveMode===0&&p.gearForce===false));assert.ok(normal.every(p=>p.driveMode===1&&p.gearForce===true));assert.equal(JSON.stringify(tune),signature);
 }
});
