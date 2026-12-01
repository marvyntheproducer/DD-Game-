import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createGarageShowroom,showroomCameraPose} from '../Drift Drive/garage-showroom.js';

function fixture(reducedMotion=false){
 class Element{
  constructor(){this.style={cssText:''};this.dataset={};this.handlers=new Map();this.rect={width:600,height:400};}
  appendChild(c){c.parentNode=this;}prepend(c){c.parentNode=this;}querySelector(){return null;}focus(){}closest(){return null;}setPointerCapture(){}
  getBoundingClientRect(){return this.rect;}
  addEventListener(name,fn,{signal}={}){const list=this.handlers.get(name)||[];list.push(fn);this.handlers.set(name,list);signal?.addEventListener('abort',()=>this.handlers.set(name,(this.handlers.get(name)||[]).filter(x=>x!==fn)));}
  emit(name,data={}){for(const fn of this.handlers.get(name)||[])fn({target:this,preventDefault(){},stopPropagation(){},...data});}
  getContext(){return {createRadialGradient:()=>({addColorStop(){}}),fillRect(){},fillText(){}};}
 }
 const body=new Element(),canvas=new Element();body.appendChild(canvas);
 const doc={body,hidden:false,createElement:()=>new Element()},renderer={domElement:canvas,ratio:1.5,shadowMap:{enabled:true},toneMappingExposure:.78,
  getPixelRatio(){return this.ratio;},setPixelRatio(v){this.ratio=v;},setSize(w,h){this.size=[w,h];},setViewport(){},setScissor(){},setScissorTest(){},render(scene,camera){this.last={scene,camera};}};
 let created=0,updates=0,released=0,restored=0;
 const stage=createGarageShowroom({renderer,document:doc,reducedMotion,makeVehicle:id=>{created++;return {root:new THREE.Group(),id};},updateVehicle:(v,build)=>{updates++;v.build={...build};},releaseVehicle:v=>{released++;v.root.removeFromParent();},onHide:()=>{restored++;renderer.setSize(1280,720);}});
 return {stage,renderer,doc,canvas,host:new Element(),other:new Element(),counts:()=>({created,updates,released,restored})};
}
test('showroom shares one renderer, updates builds without reloading the car, and restores game rendering',()=>{
 const f=fixture(),build={paint:'#ffffff',smokeColor:'#dce0e5'};
 f.stage.mount(f.host,'s14',build,{home:true});assert.equal(f.canvas.parentNode,f.host);assert.equal(f.stage.render(.05),true);assert.equal(f.renderer.ratio,1.25);
 assert.equal(f.renderer.shadowMap.enabled,true);assert.equal(f.renderer.toneMappingExposure,.78);assert.deepEqual(f.renderer.size,[600,400]);
 f.stage.mount(f.host,'s14',{...build,paint:'#234567'});assert.deepEqual(f.counts(),{created:1,updates:2,released:0,restored:0});assert.equal(f.stage.model.build.paint,'#234567');
 f.stage.mount(f.other,'s14',{...build,paint:'#234567'});assert.equal(f.canvas.parentNode,f.other);assert.equal((f.host.handlers.get('pointermove')||[]).length,0);
 f.stage.mount(f.other,'fd',build);assert.equal(f.counts().created,2);assert.equal(f.counts().released,1);
 f.stage.hide();assert.equal(f.canvas.parentNode,f.doc.body);assert.equal(f.renderer.ratio,1.5);assert.deepEqual(f.renderer.size,[1280,720]);assert.equal(f.stage.active,false);assert.equal(f.stage.render(.1),false);
 f.stage.dispose();assert.equal(f.counts().released,2);
});
test('pointer rotation, bounded zoom, resizing and reduced motion keep previews controllable and finite',()=>{
 const f=fixture(true);f.stage.mount(f.host,'s14',{paint:'#ffffff',smokeColor:'#ff00cc'});f.stage.render(.05);const yaw=f.stage.view.yaw,draws=f.stage.counters.draws;
 for(let i=0;i<60;i++)f.stage.render(1/60);assert.equal(f.stage.view.yaw,yaw);assert.equal(f.stage.counters.draws,draws);
 f.host.emit('pointerdown',{clientX:10,clientY:10,pointerId:1});f.host.emit('pointermove',{clientX:100,clientY:10000});f.host.emit('pointerup');assert.notEqual(f.stage.view.yaw,yaw);assert.equal(f.stage.view.pitch,.8);
 f.host.emit('wheel',{deltaY:100000});assert.equal(f.stage.view.zoom,1.6);f.host.emit('wheel',{deltaY:-100000});assert.equal(f.stage.view.zoom,.72);
 f.host.rect={width:300,height:500};f.stage.render(.05);assert.deepEqual(f.renderer.size,[300,500]);assert.equal(f.stage.camera.aspect,.6);assert.ok(f.stage.camera.position.toArray().every(Number.isFinite));
 f.stage.setView('rear');assert.ok(f.stage.view.yaw>3);assert.equal(f.stage.view.auto,false);assert.equal(f.stage.smokeColor,'ff00cc');
 f.stage.hide();assert.equal((f.host.handlers.get('pointermove')||[]).length,0);f.stage.dispose();
});
test('inactive, hidden and small previews do no draw work and visible animation stays at most 30 Hz',()=>{
 const f=fixture();assert.equal(f.stage.render(.1),false);f.stage.mount(f.host,'s14',{paint:'#ffffff'});f.stage.render(.05);const base=f.stage.counters.draws;
 for(let i=0;i<120;i++)f.stage.render(1/120);assert.ok(f.stage.counters.draws-base<=30);
 f.doc.hidden=true;const draws=f.stage.counters.draws;for(let i=0;i<60;i++)f.stage.render(1/60);assert.equal(f.stage.counters.draws,draws);
 assert.ok(showroomCameraPose(0,.2,7).x>0);assert.ok(showroomCameraPose(Math.PI,.2,7).x<0);f.stage.dispose();
});
