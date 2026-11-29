import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Box3,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const root=new URL('./',import.meta.url),manifest=JSON.parse(await fs.readFile(new URL('approval-manifest.json',root),'utf8'));
assert.equal(manifest.approved,false);
for(const [file,hash]of Object.entries(manifest.models)){
 const bytes=await fs.readFile(new URL(file,root));assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');scene.updateMatrixWorld(true);
 let triangles=0,tyres=0;scene.traverse(o=>{if(!o.isMesh)return;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);assert.ok(o.geometry.attributes.normal.array.every(Number.isFinite),o.name);
  triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
  if(/Tyre.rubber/i.test(o.name)){
   tyres++;const box=new Box3().setFromObject(o),size=box.getSize(new Vector3());
   assert.ok(Math.abs(size.x-size.y)<.004,'tyre radial bounds remain circular');assert.ok(size.z>.22&&size.z<.26,'sensible tyre width');
  }
 });assert.equal(tyres,4);assert.ok(triangles>100000&&triangles<300000);
 const size=new Box3().setFromObject(scene).getSize(new Vector3());assert.ok(size.x>4.2&&size.x<4.8);assert.ok(size.y>1.20&&size.y<1.40);assert.ok(size.z>1.75&&size.z<2.2);
 console.log('PASS:',file,{triangles,tyres,size:size.toArray()});
}
