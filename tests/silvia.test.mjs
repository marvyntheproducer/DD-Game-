import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installSilviaTemplates,installBlueprintTemplates,createSilviaModel,updateSilviaWheel} from '../Drift Drive/silvia-model.js';
const loader=new GLTFLoader(),models=[];
for(const level of ['detail','laptop']){const bytes=await fs.readFile(new URL('../Drift Drive/models/silvia-'+level+'.glb',import.meta.url));models.push((await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene);}
installSilviaTemplates(...models);
test('approved Silvia keeps aligned arches, rotating wheels, stationary calipers and independent per-player paint',()=>{
  const a=createSilviaModel('#112233'),b=createSilviaModel('#994455');
  const bounds=new THREE.Box3().setFromObject(a.body),size=bounds.getSize(new THREE.Vector3());
  assert.ok(size.x>4.6&&size.x<4.9);assert.ok(size.y>1.2&&size.y<1.4);assert.ok(size.z>1.9&&size.z<2.2);
  assert.ok(a.factorySpoiler.children.length>0);assert.equal(a.frontPlate.children.length,2);
  for(const [i,w]of a.wheels.entries()){
    assert.equal(w.pivot.position.x,i<2?1.18:-1.345);assert.equal(w.front,i<2);
    const caliper=w.pivot.children.find(m=>m.isMesh);assert.ok(caliper);assert.notEqual(caliper.parent,w.spin);assert.ok(w.factorySpokes.length>0);
    a.root.updateMatrixWorld(true);const before=caliper.getWorldPosition(new THREE.Vector3());w.spin.rotation.z=1.2;a.root.updateMatrixWorld(true);
    assert.ok(caliper.getWorldPosition(new THREE.Vector3()).distanceTo(before)<1e-12);
  }
  const original=b.paint.color.getHex();a.paint.color.set('#77aa55');assert.equal(b.paint.color.getHex(),original);
  let high=0,low=0;a.root.traverse(m=>{if(m.isMesh)high+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;});
  a.root.userData.setDetail(false);a.root.traverse(m=>{if(m.isMesh)low+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;});
  assert.ok(high<125000);assert.ok(low<56000);assert.ok(low<high*.5);
  const newBounds=new THREE.Box3().setFromObject(a.body);assert.ok(newBounds.min.distanceTo(bounds.min)<.025);assert.ok(newBounds.max.distanceTo(bounds.max)<.025);
  assert.equal(a.root.userData.approvedSilvia,true);
});

test('Silvia model instances reuse immutable geometry without sharing tunable materials',()=>{
  const a=createSilviaModel('#123456'),b=createSilviaModel('#654321');
  const meshes=[];for(const m of [a,b]){const parts=[];m.root.traverse(x=>{if(x.isMesh&&x.geometry.userData.sharedVehicleGeometry)parts.push(x);});meshes.push(parts);}
  assert.ok(meshes[0].length>40);assert.equal(meshes[0].length,meshes[1].length);
  for(let i=0;i<meshes[0].length;i++){assert.equal(meshes[0][i].geometry,meshes[1][i].geometry);assert.notEqual(meshes[0][i].material,meshes[1][i].material);}
});


test('direct-file companion contains the exact laptop mesh instead of a different fallback car',async()=>{
  const script=await fs.readFile(new URL('../Drift Drive/models/silvia-file.js',import.meta.url),'utf8');
  const encoded=JSON.parse(script.split('window.DD_SILVIA_FILE=')[1].trim().slice(0,-1));
  assert.deepEqual(Buffer.from(encoded,'base64'),await fs.readFile(new URL('../Drift Drive/models/silvia-laptop.glb',import.meta.url)));
});


test('Silvia tyres rotate concentrically instead of orbiting 15 mm around the axle',()=>{
  const car=createSilviaModel('#ffffff');
  for(const detail of [true,false]){
    car.root.userData.setDetail(detail);
    for(const w of car.wheels){
      const tire=w.spin.children.find(m=>m.material?.name==='Tyre rubber');
      assert.ok(tire);tire.geometry.computeBoundingBox();
      const centre=tire.geometry.boundingBox.getCenter(new THREE.Vector3());
      assert.ok(Math.hypot(centre.x,centre.y)<.0015,JSON.stringify(centre));
      for(let i=0;i<24;i++){w.spin.rotation.z=i*Math.PI/12;car.root.updateMatrixWorld(true);const at=new THREE.Box3().setFromObject(tire).getCenter(new THREE.Vector3());
        assert.ok(Math.abs(at.x-w.pivot.position.x)<.002);assert.ok(Math.abs(at.y-w.pivot.position.y)<.002);}
    }
  }
});

test('Silvia visual travel is damped and frame-rate independent with bounded spin angle',()=>{
  const a=createSilviaModel('#ffffff'),b=createSilviaModel('#ffffff');
  for(let i=0;i<60;i++)updateSilviaWheel(a.wheels[0],.392,.2,100,1/60);
  for(let i=0;i<120;i++)updateSilviaWheel(b.wheels[0],.392,.2,100,1/120);
  assert.ok(Math.abs(a.wheels[0].pivot.position.y-b.wheels[0].pivot.position.y)<1e-10);
  assert.equal(a.wheels[0].pivot.rotation.y,.2);assert.ok(Math.abs(a.wheels[0].spin.rotation.z)<=2*Math.PI);
  const w=a.wheels[1],before=w.pivot.position.y;updateSilviaWheel(w,.392,0,0,1/144);
  assert.ok(w.pivot.position.y-before<.009);assert.ok(w.pivot.position.y>.337);
});

for(const [id,file]of [['fd','fd'],['r34','r32']]){
 const scenes=[];for(const level of ['detail','laptop']){const bytes=await fs.readFile(new URL('../Drift Drive/models/'+file+'-'+level+'.glb',import.meta.url));scenes.push((await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene);}installBlueprintTemplates(id,...scenes);
 test(id+' approved model retains silhouette, customization, shared geometry and concentric tyres at both LODs',()=>{
  const a=createSilviaModel('#112233',{vehicle:id}),b=createSilviaModel('#994455',{vehicle:id});
  assert.equal(a.root.userData.approvedBlueprint,true);assert.ok(a.factorySpoiler.children.length);assert.ok(a.approvedInterior.children.length);
  assert.ok(a.tailMat&&a.headMat&&a.paint);assert.notEqual(a.paint,b.paint);
  const body=new THREE.Box3().setFromObject(a.body);let high;
  for(const detail of [true,false]){
   a.root.userData.setDetail(detail);let triangles=0,draws=0;
   a.root.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;draws++;}});
   assert.ok(draws<=46);assert.ok(triangles<(detail?110000:50000));if(detail)high=triangles;else assert.ok(triangles<high*.5);
   const bounds=new THREE.Box3().setFromObject(a.body);assert.ok(bounds.min.distanceTo(body.min)<.025);assert.ok(bounds.max.distanceTo(body.max)<.025);
   for(const w of a.wheels){
    assert.ok(w.factorySpokes.length);assert.ok(w.pivot.children.some(m=>m.isMesh&&m.material.name.includes('Brake calipers')));
    const tire=w.spin.children.find(m=>m.material?.name==='Tyre rubber');assert.ok(tire);tire.geometry.computeBoundingBox();const centre=tire.geometry.boundingBox.getCenter(new THREE.Vector3());
    assert.ok(Math.hypot(centre.x,centre.y)<.002,JSON.stringify(centre));
    for(let k=0;k<24;k++){w.spin.rotation.z=k*Math.PI/12;a.root.updateMatrixWorld(true);const c=new THREE.Box3().setFromObject(tire).getCenter(new THREE.Vector3());assert.ok(Math.hypot(c.x-w.pivot.position.x,c.y-w.pivot.position.y)<.003);}
   }
  }
  const find=m=>{let found;m.root.traverse(o=>{if(o.isMesh&&o.geometry.userData.sharedVehicleGeometry)found=o;});return found;};
  a.root.userData.setDetail(true);assert.equal(find(a).geometry,find(b).geometry);
 });
}
test('approved JDM direct-file companion embeds exactly the laptop GLBs',async()=>{
 const script=await fs.readFile(new URL('../Drift Drive/models/approved-jdm-file.js',import.meta.url),'utf8');const models=JSON.parse(script.split('window.DD_APPROVED_JDM_FILE=')[1].trim().slice(0,-1));
 for(const [id,file]of [['fd','fd'],['r34','r32']])assert.deepEqual(Buffer.from(models[id],'base64'),await fs.readFile(new URL('../Drift Drive/models/'+file+'-laptop.glb',import.meta.url)));
});
