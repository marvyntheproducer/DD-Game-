import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8');
const marker=html.slice(html.indexOf('function drawRivalMap('),html.indexOf('function updateNavigation('));
function draw({rival={x:100,z:0,yaw:0,playerName:'Ren'},active=true,split=false,size=200,nav=null}={}){
 const points=[],labels=[];const g={beginPath(){},moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},closePath(){},fill(){},stroke(){},fillText(t){labels.push(t);}};
 const run=new Function('soloCareer','race','split',marker+';return drawRivalMap;')({rival,nav},{active},split);
 run(g,size,(x,z)=>[size/2+x/900*size,size/2+z/900*size]);return {points,labels};
}
test('quick and career races show a directional rival marker without requiring career GPS',()=>{
 assert.equal(draw().points.length,3);assert.deepEqual(draw({size:600}).labels,['Ren']);assert.equal(draw({nav:{id:'garage'}}).points.length,3);
});
test('distant rivals remain visible at the map edge without changing their world position',()=>{
 for(const [x,z]of [[4000,0],[-4000,6000],[0,-5000]]){const rival={x,z,yaw:.7};const r=draw({rival});for(const [u,v]of r.points)assert.ok(u>=0&&v>=0&&u<=200&&v<=200);assert.deepEqual([rival.x,rival.z],[x,z]);}
});
test('race cleanup, split screen and invalid positions leave no stale bot marker',()=>{
 for(const options of [{rival:null},{active:false},{split:true},{rival:{x:NaN,z:0}}])assert.equal(draw(options).points.length,0);
});
