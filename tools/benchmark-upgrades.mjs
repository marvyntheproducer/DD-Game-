// Qualification of the installed hardware through the actual game physics.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadGame} from '../tests/game-harness.mjs';
const historical=JSON.parse(fs.readFileSync('tests/fixtures/rival-courses.json','utf8'));
import {measureUpgrades} from '../tests/upgrade-measurements.mjs';
const output=process.argv.find(a=>a.startsWith('--out='))?.slice(6)||'/tmp/dd-workshop-qualification.json';
const {game:g,context}=loadGame();g.boot();
const source=Object.fromEntries(['index.html','upgrade-core.js','upgrade-garage.js','rival-core.js'].map(name=>[name,createHash('sha256').update(fs.readFileSync('Drift Drive/'+name)).digest('hex')]));
const report={version:1,source,method:'Actual 240 Hz drivetrain, tyres and rigid body. Stopping/steering on flat ground; rival races on the complete normal map. No rendering benchmark.',...measureUpgrades(g),races:[]};
let now=0;context.performance={now:()=>now};
for(const mode of ['street','drift'])for(const tier of [0,5])for(const id of ['ren-run','sora-run']){
 g.endRace();g.setStarted(false);assert.equal(g.upgradeGarage.fit(mode,tier),true);g.selectEngine('JZ2Tour','factory');assert.equal(g.upgradeGarage.fit('engine',tier),true);
 g.setStarted(true);g.configureCareerRoute(historical.find(e=>e.id===id));g.startRace({rival:true});now+=3001;g.updRace();g.placeCar(g.cars[0],-6800,6000,0);g.cars[0].frozen=true;
 const c=g.soloCareer.rival,p=g.race.players[1],signature=JSON.stringify(g.P),version=c.teleportVersion;let spin=0,maxAssist=0,maxSpeed=0,ticks=0;
 for(;ticks<240*350&&!p.done&&!c.ai.recoveries;ticks++){
  now+=1000/240;g.stepPlayers(1/240,now);if(ticks%4===0)g.updRace();const speed=Math.hypot(c.vwx,c.vwz);maxSpeed=Math.max(maxSpeed,speed);maxAssist=Math.max(maxAssist,c.assistAx||0);if(speed>8&&Math.abs(Math.atan2(c.vy,Math.max(.1,c.vx)))>1.05)spin+=1/240;
 }
 const row={id,mode,tier,hp:g.P.powerCapacity,time:+(ticks/240).toFixed(3),done:p.done,recoveries:c.ai.recoveries,teleported:c.teleportVersion!==version,spinSeconds:+spin.toFixed(3),maxAssist,maxKmh:+(maxSpeed*3.6).toFixed(3),tuneMatched:signature===JSON.stringify(g.P)&&signature===c.tuneSignature};report.races.push(row);console.log(JSON.stringify(row));fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
}
g.endRace();
for(const id of g.UC.engines){const rows=report.engines.filter(r=>r.id===id);for(let i=0;i<rows.length;i++){assert.ok(rows[i].hp<=rows[i].ceiling+.001);if(i)assert.ok(rows[i].hp>rows[i-1].hp*1.08);}}
for(const mode of ['street','drift']){const rows=report.setups.filter(r=>r.mode===mode);for(let i=1;i<rows.length;i++)assert.ok(rows[i].stopDistance<rows[i-1].stopDistance);assert.ok(rows[5].rackAngle>rows[0].rackAngle*1.2);}
const failed=report.races.filter(r=>!r.done||r.recoveries||r.teleported||r.spinSeconds>=.5||r.maxAssist>1e-6||r.maxKmh>410||!r.tuneMatched);report.summary={engineSweeps:report.engines.length,setupMeasurements:report.setups.length,races:report.races.length,failed:failed.map(r=>r.id+':'+r.mode+':T'+r.tier)};fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log('SUMMARY',JSON.stringify(report.summary));assert.equal(failed.length,0,'Workshop rival qualification failed');
