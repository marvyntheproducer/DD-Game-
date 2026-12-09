import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGarageMenu,garageMarkup} from '../Drift Drive/garage-menu.js';
const snapshot={car:{name:'Silvia',era:'JAPAN'},carId:'s14',build:{paint:'#ffffff',smokeColor:'#eeeeee',wheels:'five',spoiler:'factory',frontBumper:'factory',rearBumper:'factory'},two:false,slot:0,ids:['s14','fd'],names:['Driver <1>','Driver 2'],cars:[['s14',{name:'Silvia',era:'JAPAN'}],['fd',{name:'RX-7',era:'JAPAN'}]],xp:400,hp:276,torque:431,mass:1250,engineName:'2JZ',setup:'street',setupTier:'Starter',quick:false,stage:'<div id="garage-car-stage"></div>'};
function fixture(){
 const body={appendChild(el){el.parentNode=this;}},slot={appendChild(el){el.parentNode=this;}},tuning={dataset:{},style:{},parentNode:body,token:Symbol('existing listener/save owner')},root={dataset:{},innerHTML:''};let focused=false;
 const doc={body,activeElement:{id:'kept-focus'},getElementById(id){return id==='garage-tuning-slot'?slot:id==='kept-focus'?{getClientRects:()=>[1],focus(){focused=true;}}:null;}};
 return {root,tuning,body,slot,menu:createGarageMenu({document:doc,root,tuning}),focused:()=>focused};
}
test('switching panels reparents the same tuning element and retains its saved-state owner',()=>{
 const f=fixture(),token=f.tuning.token;f.menu.open('upgrades');f.menu.render(snapshot);assert.equal(f.tuning.parentNode,f.slot);assert.equal(f.tuning.dataset.section,'upgrades');assert.equal(f.tuning.token,token);assert.equal(f.focused(),true);
 f.menu.open('advanced');f.menu.render(snapshot);assert.equal(f.tuning.parentNode,f.slot);assert.equal(f.tuning.dataset.section,'advanced');assert.equal(f.tuning.token,token);
 f.menu.open('customize');f.menu.render(snapshot);assert.equal(f.tuning.parentNode,f.body);assert.equal(f.tuning.style.display,'none');f.menu.hide();assert.equal(f.menu.active,false);
});
test('invalid pages cannot strand controls; reset returns to the simple overview',()=>{
 const f=fixture();assert.equal(f.menu.open('unknown'),false);assert.equal(f.menu.page,'overview');assert.equal(f.menu.selectAppearance('unknown'),false);f.menu.selectAppearance('body');assert.equal(f.menu.page,'customize');assert.equal(f.menu.appearance,'body');f.menu.reset();assert.equal(f.menu.page,'overview');assert.equal(f.menu.appearance,'paint');
});
test('overview gives clear destinations without embedding either a parts form or advanced sliders',()=>{
 const html=garageMarkup(snapshot);for(const page of ['cars','setups','upgrades','customize','advanced'])assert.match(html,new RegExp('data-garage-page="'+page+'"'));assert.doesNotMatch(html,/type="range"/);assert.doesNotMatch(html,/data-workshop="fit"/);assert.match(html,/276/);assert.match(html,/431/);assert.match(html,/DRIVE/);
});
test('names are escaped and racing stays a separate destination from setup and tuning',()=>{
 assert.match(garageMarkup({...snapshot,car:{...snapshot.car,name:'<script>alert(1)</script>'}},'cars'),/&lt;script&gt;/);assert.match(garageMarkup(snapshot,'cars'),/Driver &lt;1&gt;/);
 const html=garageMarkup({...snapshot,quick:true,routeName:'Aoi & coast'},'race');assert.match(html,/Aoi &amp; coast/);assert.match(html,/>RACE<\/span>/);assert.match(html,/data-garage-page="race"/);
});

test('the drive-in garage exits to the road and hides car swapping; crew livery is earned',()=>{
 const html=garageMarkup({...snapshot,world:true,crewLivery:true},'customize');assert.match(html,/EXIT/);assert.doesNotMatch(html,/data-garage-page="cars"/);assert.match(html,/data-crew-livery/);assert.doesNotMatch(garageMarkup(snapshot,'customize'),/data-crew-livery/);
});

test('acknowledgements survive panel redraws and failed actions remain visibly distinct',()=>{
 assert.match(garageMarkup({...snapshot,feedback:'Starter kit fitted'}),/data-result="success"/);
 assert.match(garageMarkup({...snapshot,feedback:'Could not save; retry'}),/data-result="error"/);
 assert.match(garageMarkup({...snapshot,feedback:'Engine locked'}),/role="status" aria-live="polite" aria-atomic="true"/);
});
