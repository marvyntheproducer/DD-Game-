import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const vehicleSpecs={
  s14:{label:'Silvia approved blueprint coupe (S14 game slot)',front:1.30,rear:1.22,hub:.335,radius:.337,track:.79,length:4.66,width:1.79,height:1.26,file:'silvia'},
  fd:{label:'RX-7 FD approved blueprint coupe',front:1.34,rear:1.095,hub:.321,radius:.323,track:.754,length:4.28,width:1.76,height:1.23,file:'fd'},
  r34:{label:'Skyline R32 GT-R approved V2 blueprint coupe',front:1.34,rear:1.275,hub:.328,radius:.330,track:.755,length:4.54,width:1.755,height:1.34,file:'r32'}
};
const vehicleTemplates=new Map(),derived=new Map();
export function installBlueprintTemplates(vehicle,detail,laptop){
  if(!Object.hasOwn(vehicleSpecs,vehicle))throw new Error('Unknown approved vehicle');
  const templates=new Map();vehicleTemplates.set(vehicle,templates);derived.clear();
  for(const [level,scene] of [['detail',detail],['laptop',laptop]]){
    scene.updateMatrixWorld(true);const meshes=new Map();
    scene.traverse(o=>{if(o.isMesh)meshes.set(o.name,{geometry:o.geometry.clone().applyMatrix4(o.matrixWorld),material:o.material});});
    templates.set(level,meshes);
  }
}
export function installSilviaTemplates(detail,laptop){installBlueprintTemplates('s14',detail,laptop);}
export async function preloadSilvia(){
  const missing=Object.keys(vehicleSpecs).filter(id=>!vehicleTemplates.has(id));if(!missing.length)return;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
  try{
    const loader=new GLTFLoader();
    const companion=async(name,property)=>{
      if(!globalThis[property])await new Promise((resolve,reject)=>{
        const script=document.createElement('script');script.src=new URL('./models/'+name,import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(new Error('Approved model companion is missing. Extract the complete game folder.'));document.head.appendChild(script);
        controller.signal.addEventListener('abort',()=>reject(new Error('Approved model loading timed out.')),{once:true});
      });return globalThis[property];
    };
    // Local-file launch uses the same approved laptop meshes, embedded verbatim.
    if(globalThis.location?.protocol==='file:'){
      for(const id of missing){
        const encoded=id==='s14'?await companion('silvia-file.js','DD_SILVIA_FILE'):(await companion('approved-jdm-file.js','DD_APPROVED_JDM_FILE'))[id];
        const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),model=(await loader.parseAsync(bytes.buffer,'')).scene;
        installBlueprintTemplates(id,model,model);
      }return;
    }
    await Promise.all(missing.map(async id=>{
      const scenes=await Promise.all(['detail','laptop'].map(async level=>{
        const response=await fetch(new URL('./models/'+vehicleSpecs[id].file+'-'+level+'.glb',import.meta.url),{signal:controller.signal});
        if(!response.ok)throw new Error('Approved '+id+' model could not load ('+response.status+').');
        return (await loader.parseAsync(await response.arrayBuffer(),'')).scene;
      }));installBlueprintTemplates(id,...scenes);
    }));
  }finally{clearTimeout(timer);}
}

export function createSilviaModel(color,{A=1.18,B=1.345,R=.32,detail=true,vehicle='s14'}={}){
  const spec=vehicleSpecs[vehicle],templates=vehicleTemplates.get(vehicle);
  if(!spec||templates?.size!==2)throw new Error('Approved vehicle has not finished loading.');
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  root.userData.model=spec.label;
  root.userData.approvedSilvia=vehicle==='s14';root.userData.approvedBlueprint=true;
  root.userData.dimensions={length:spec.length,width:spec.width,height:spec.height,wheelbase:A+B};
  const materials=new Map(),pieces=[],wheels=[],factorySpoiler=new THREE.Group(),interior=new THREE.Group();body.add(factorySpoiler,interior);
  const source=templates.get('detail'),scaleX=(A+B)/(spec.front+spec.rear),offsetX=A-spec.front*scaleX;
  const transform=new THREE.Matrix4().makeTranslation(offsetX,0,0).multiply(new THREE.Matrix4().makeScale(-scaleX,1,-1));
  const wheelNames=['Front left','Front right','Rear left','Rear right'];
  for(let i=0;i<4;i++){
    const pivot=new THREE.Group(),spin=new THREE.Group(),spokeMesh=new THREE.Group(),front=i<2;
    // The visual track follows the approved arches. Physics track is unchanged.
    pivot.position.set(front?A:-B,spec.radius,i%2===0?-spec.track:spec.track);pivot.add(spin);spin.add(spokeMesh);root.add(pivot);
    wheels.push({pivot,spin,front,rimMaterial:null,spokeMesh,approved:true,visualRadius:spec.radius});
  }
  const plateAnchor=new THREE.Group();plateAnchor.position.set(2.291,.29,0);body.add(plateAnchor);
  const glassShell=new THREE.Group();body.add(glassShell);
  let paint,tailMat,headMat;
  const materialFor=original=>{
    const name=original.name;
    if(!materials.has(name)){
      const m=/Smoked automotive|Optical clear/.test(name)?new THREE.MeshStandardMaterial({color:original.color.clone(),metalness:.18,roughness:.14}):name.includes('Pearl silver')?new THREE.MeshPhysicalMaterial({color,metalness:.65,roughness:.25,clearcoat:.85}):original.clone();
      if(name.includes('Smoked automotive')){m.transparent=true;m.opacity=.72;m.depthWrite=false;m.side=THREE.DoubleSide;}
      if(name.includes('Red tail')){m.emissive.setHex(0xff1810);m.emissiveIntensity=.3;tailMat=m;}
      if(name.includes('Optical clear')){m.emissive.setHex(0xc5c6b6);m.emissiveIntensity=.32;headMat=m;}
      if(name.includes('Pearl silver'))paint=m;
      materials.set(name,m);
    }return materials.get(name);
  };
  for(const [name,entry] of source){
    const [rawGroup,kind]=name.split('_|_');
    const group=rawGroup.replaceAll('_',' ');
    const wi=wheelNames.indexOf(group),wheel=wi>=0?wheels[wi]:null;
    const geometries={};
    for(const level of ['detail','laptop']){
      const item=templates.get(level).get(name);if(!item)throw new Error('Silvia LOD part missing: '+name);
      let matrix=transform;
      if(wheel)matrix=new THREE.Matrix4().makeTranslation(wheel.front?-spec.front:spec.rear,-spec.hub,-wheel.pivot.position.z).multiply(new THREE.Matrix4().makeScale(-1,1,-1));
      const key=[vehicle,name,level,A,B,R].join(':');
      if(!derived.has(key)){
        const geometry=item.geometry.clone().applyMatrix4(matrix);
        if(kind==='frontplate')geometry.translate(-2.291,-.29,0);
        geometry.userData.sharedVehicleGeometry=true;derived.set(key,geometry);
      }geometries[level]=derived.get(key);
    }
    const mesh=new THREE.Mesh(geometries[detail?'detail':'laptop'],materialFor(entry.material));mesh.name=name;mesh.castShadow=detail;mesh.receiveShadow=true;pieces.push({mesh,geometries});
    if(wheel){
      if(kind==='caliper')wheel.pivot.add(mesh);
      else if(kind==='spokes'){wheel.spokeMesh.add(mesh);wheel.rimMaterial=mesh.material;}
      else wheel.spin.add(mesh);
    }else if(kind==='spoiler')factorySpoiler.add(mesh);
    else if(kind==='interior')interior.add(mesh);
    else if(kind==='frontplate')plateAnchor.add(mesh);
    else if(entry.material.name.includes('Smoked automotive')){glassShell.add(mesh);glassShell.material=mesh.material;}
    else body.add(mesh);

  }
  for(const w of wheels){w.rimMaterial=w.rimMaterial||materials.get('Machined silver spokes');w.factorySpokes=w.spokeMesh.children.slice();}
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(4.9,1.9).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x080b10,transparent:true,opacity:.13,depthWrite:false}));shadow.position.y=.015;root.add(shadow);
  root.userData.approvedInterior=interior;root.userData.seatMaterial=materials.get('Cloth interior');
  root.userData.setDetail=on=>{for(const p of pieces){p.mesh.geometry=p.geometries[on?'detail':'laptop'];p.mesh.castShadow=on;}root.userData.detail=on;};
  return {root,body,wheels,paint,tailMat,headMat,windowShell:glassShell,factorySpoiler,frontPlate:plateAnchor,approvedInterior:interior};
}

// Visual suspension follows contact without adding road tilt a second time.
export function updateSilviaWheel(w,targetY,steer,omega,dt){
  const h=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),rest=w.visualRadius;
  const y=Math.max(rest-.055,Math.min(rest+.05,targetY));
  w.pivot.position.y+=(y-w.pivot.position.y)*(1-Math.exp(-h*20));
  if(w.front)w.pivot.rotation.y=steer;
  w.spin.rotation.z=(w.spin.rotation.z-omega*h)%(2*Math.PI);
}
