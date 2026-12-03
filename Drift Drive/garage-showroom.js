import * as THREE from 'three';

// One small studio scene, rendered with the game's existing WebGL context.
// Vehicles use the same factory/customization code as the playable cars.
export function showroomCameraPose(yaw,pitch,distance){
  const cp=Math.cos(pitch);
  return new THREE.Vector3(Math.cos(yaw)*distance*cp,.62+Math.sin(pitch)*distance,Math.sin(yaw)*distance*cp);
}
export function createGarageShowroom({renderer,document:doc,environment,makeVehicle,updateVehicle,releaseVehicle,onHide=()=>{},reducedMotion=false}){
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x18232e);studio.environment=environment;
  studio.fog=new THREE.Fog(0x18232e,17,38);
  studio.add(new THREE.HemisphereLight(0xe7f1ee,0x171f16,1.3));
  for(const [color,intensity,x,y,z]of [[0xffedd1,2.6,4,6,3],[0xc7e3dd,2.4,-4,3,-4],[0xffffff,1,0,5,-1]]){
    const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);studio.add(light);
  }
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x303944,roughness:.78,metalness:.12}));floor.position.y=-.018;studio.add(floor);
  const ring=new THREE.Mesh(new THREE.RingGeometry(3.1,3.115,96).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x91bfcd,transparent:true,opacity:.35}));ring.position.y=-.012;studio.add(ring);
  // Broad highlights read well on paint without bloom, mirrors or shadow passes.
  for(const side of [-1,1]){const strip=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,13),new THREE.MeshBasicMaterial({color:0xc9edf4}));strip.position.set(side*4.7,.015,0);studio.add(strip);}
  // Fixed workshop scenery: shared box geometry, no shadows, reflections,
  // physics, extra renderers or per-frame prop updates.
  const box=new THREE.BoxGeometry(1,1,1),wallMat=new THREE.MeshStandardMaterial({color:0x34414a,roughness:.95}),metalMat=new THREE.MeshStandardMaterial({color:0x172632,roughness:.6,metalness:.35}),redMat=new THREE.MeshStandardMaterial({color:0x703b39,roughness:.7}),lightMat=new THREE.MeshBasicMaterial({color:0xdceff2}),accentMat=new THREE.MeshBasicMaterial({color:0x8db4c7});
  const block=(material,x,y,z,w,h,d)=>{const m=new THREE.Mesh(box,material);m.position.set(x,y,z);m.scale.set(w,h,d);studio.add(m);return m;};
  block(wallMat,-7,2.8,0,.2,5.6,21);block(wallMat,0,2.8,-8,14,5.6,.2);
  block(metalMat,-6.86,1.85,-1,.12,3.7,5.8);
  const slats=new THREE.InstancedMesh(box,wallMat,17),matrix=new THREE.Matrix4();
  for(let i=0;i<17;i++){matrix.compose(new THREE.Vector3(-6.76,.2+i*.205,-1),new THREE.Quaternion(),new THREE.Vector3(.06,.025,5.6));slats.setMatrixAt(i,matrix);}studio.add(slats);
  for(const z of [-5.2,2.3,7.1])block(metalMat,-6.65,2.6,z,.28,5.2,.28);
  for(const x of [-4,0,4]){block(metalMat,x,5,-2,.16,.2,16);block(lightMat,x,4.8,-1,.055,.035,4.2);}
  block(redMat,-5.5,.63,4.7,1.15,1.25,2.1);block(metalMat,-5.3,1.3,4.7,1.5,.12,2.5);
  for(let y=.2;y<1.2;y+=.24)block(metalMat,-4.91,y,4.7,.035,.02,1.85);
  block(metalMat,-3.4,1.02,-7.1,3.1,.12,1.15);for(const x of [-4.7,-2.1])block(metalMat,x,.5,-7.1,.1,1,.9);
  for(const [x,w,h]of [[-4.5,.3,.23],[-3.7,.35,.18],[-2.6,.43,.3]])block(redMat,x,1.14+h/2,-7.15,w,h,.6);
  block(accentMat,-6.72,3.82,-1,.035,.055,5.8);
  // Lift and spare tyres give the bay a workshop silhouette at a small draw cost.
  for(const z of [-3.15,3.15]){block(redMat,-3.6,1.65,z,.32,3.3,.32);block(metalMat,-3.6,.09,z,.8,.14,.8);block(metalMat,-2.9,.22,z*.7,1.5,.11,.13);}
  block(metalMat,-3.6,3.3,0,.28,.22,6.6);
  const tyreGeometry=new THREE.TorusGeometry(.27,.085,8,20),tyreMaterial=new THREE.MeshStandardMaterial({color:0x10171b,roughness:1}),tyres=new THREE.InstancedMesh(tyreGeometry,tyreMaterial,4),flat=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0));
  for(let i=0;i<4;i++){matrix.compose(new THREE.Vector3(-5.9,.1+i*.17,3.2),flat,new THREE.Vector3(1,1,1));tyres.setMatrixAt(i,matrix);}studio.add(tyres);

  const signCanvas=doc.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const signCtx=signCanvas.getContext('2d');signCtx.fillStyle='#172a37';signCtx.fillRect(0,0,512,128);signCtx.fillStyle='#c8e7eb';signCtx.font='bold 37px sans-serif';signCtx.fillText('VALLEY WORKS',32,62);signCtx.font='13px monospace';signCtx.fillStyle='#85adbd';signCtx.fillText('AFTER HOURS / BUILT FOR THE MOUNTAIN',34,95);const signTexture=new THREE.CanvasTexture(signCanvas),sign=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshBasicMaterial({map:signTexture}));sign.rotation.y=Math.PI/2;sign.position.set(-6.72,3.15,-1);studio.add(sign);
  const puffCanvas=doc.createElement('canvas');puffCanvas.width=puffCanvas.height=64;
  const ctx=puffCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'#ffffffbb');gradient.addColorStop(.5,'#ffffff55');gradient.addColorStop(1,'#ffffff00');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const puffTexture=new THREE.CanvasTexture(puffCanvas),puffGeometry=new THREE.PlaneGeometry(1,1),puffMaterial=new THREE.MeshBasicMaterial({map:puffTexture,transparent:true,depthWrite:false,opacity:.38});
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(6,2.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:puffTexture,color:0x000000,transparent:true,depthWrite:false,opacity:.7}));contact.position.y=-.009;studio.add(contact);
  const smoke=new THREE.Group();for(let i=0;i<18;i++)smoke.add(new THREE.Mesh(puffGeometry,puffMaterial));studio.add(smoke);smoke.visible=false;
  const camera=new THREE.PerspectiveCamera(38,1,.1,40),canvas=renderer.domElement;
  let host=null,vehicle=null,vehicleId='',signature='',events=null,saved=null,width=0,height=0,elapsed=1,drag=null,dirty=true,bounds=null;
  let smokeUntil=0,animationTime=0,presentationHome=true,settleFrames=0;
  const view={yaw:.73,pitch:.24,zoom:1,auto:!reducedMotion,smoke:false};
  const counters={draws:0,rebuilds:0};
  function setView(name){
    if(name==='smoke'){view.smoke=!view.smoke;host?.querySelector('[data-showroom=smoke]')?.setAttribute('aria-pressed',String(view.smoke));}
    else if(name==='auto'){view.auto=!view.auto;host?.querySelector('[data-showroom=auto]')?.setAttribute('aria-pressed',String(view.auto));}
    else{view.auto=false;view.pitch=.24;view.zoom=1;view.yaw=({front:.02,rear:Math.PI-.02,side:Math.PI/2,reset:.73})[name]??.73;}
    const button=host?.querySelector('[data-showroom=auto]');if(button)button.setAttribute('aria-pressed',String(view.auto));dirty=true;
  }
  function bind(){
    events?.abort();events=new AbortController();const options={signal:events.signal};
    host.addEventListener('pointerdown',e=>{if(e.target.closest?.('button'))return;e.preventDefault();host.focus({preventScroll:true});host.setPointerCapture?.(e.pointerId);drag={x:e.clientX,y:e.clientY};view.auto=false;host.querySelector('[data-showroom=auto]')?.setAttribute('aria-pressed','false');dirty=true;},options);
    host.addEventListener('pointermove',e=>{if(!drag)return;view.yaw-=(e.clientX-drag.x)*.008;view.pitch=Math.max(.06,Math.min(.8,view.pitch+(e.clientY-drag.y)*.005));drag={x:e.clientX,y:e.clientY};dirty=true;},options);
    for(const name of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(name,()=>{drag=null;},options);
    host.addEventListener('wheel',e=>{e.preventDefault();view.zoom=Math.max(.72,Math.min(1.6,view.zoom*Math.exp(e.deltaY*.001)));dirty=true;},{...options,passive:false});
    host.addEventListener('click',e=>{const name=e.target.closest?.('[data-showroom]')?.dataset.showroom;if(name)setView(name);},options);
    host.addEventListener('keydown',e=>{
      if(e.target!==host)return;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.code))return;e.preventDefault();e.stopPropagation();view.auto=false;
      if(e.code==='Home')setView('reset');else if(e.code==='ArrowLeft'||e.code==='ArrowRight')view.yaw+=e.code==='ArrowRight'?.15:-.15;else view.pitch=Math.max(.06,Math.min(.8,view.pitch+(e.code==='ArrowUp'?.05:-.05)));dirty=true;
    },options);
  }
  const api={view,counters,studio,camera,
    get active(){return !!host;},get model(){return vehicle;},get id(){return vehicleId;},get smokeColor(){return puffMaterial.color.getHexString();},
    mount(nextHost,id,build,{home=false}={}){
      // The geometry-only test harness intentionally has no screen rectangles.
      if(!nextHost?.getBoundingClientRect)return false;
      if(!saved){saved={parent:canvas.parentNode,style:canvas.style.cssText,ratio:renderer.getPixelRatio()};}
      if(host!==nextHost){host=nextHost;canvas.style.cssText='display:block;width:100%;height:100%;position:absolute;inset:0;';host.prepend(canvas);bind();width=height=0;drag=null;dirty=true;settleFrames=reducedMotion?1:3;}
      if(id!==vehicleId){
        if(vehicle)releaseVehicle(vehicle);vehicle=makeVehicle(id,build);vehicleId=id;studio.add(vehicle.root);signature='';counters.rebuilds++;dirty=true;
      }
      const key=JSON.stringify(build);if(key!==signature){if(signature&&puffMaterial.color.getHexString()!==String(build.smokeColor).slice(1))smokeUntil=animationTime+4;puffMaterial.color.set(build.smokeColor||'#dce0e5');updateVehicle(vehicle,build);signature=key;bounds=new THREE.Box3().setFromObject(vehicle.body||vehicle.root);if(!bounds.isEmpty())bounds.min.y=Math.min(0,bounds.min.y);dirty=true;}
      if(presentationHome&&!home){view.auto=false;view.yaw=.62;view.pitch=.2;dirty=true;}presentationHome=home;host.dataset.vehicle=id;host.dataset.live='true';host.dataset.mode=home?'hero':'garage';
      host.querySelector('[data-showroom=auto]')?.setAttribute('aria-pressed',String(view.auto));host.querySelector('[data-showroom=smoke]')?.setAttribute('aria-pressed',String(view.smoke));
      return true;
    },
    invalidate(){width=height=0;dirty=true;settleFrames=reducedMotion?1:3;},
    render(dt=1/60){
      if(!host||doc.hidden)return false;elapsed+=Math.max(0,Math.min(.1,dt));if(elapsed<1/30)return false;
      const step=elapsed;elapsed=0;animationTime+=step;const rect=host.getBoundingClientRect();if(rect.width<2||rect.height<2)return false;
      const w=Math.round(rect.width),h=Math.round(rect.height);
      if(w!==width||h!==height||renderer.getPixelRatio()!==Math.min(saved.ratio,1.25)){width=w;height=h;renderer.setPixelRatio(Math.min(saved.ratio,1.25));renderer.setSize(w,h,false);canvas.style.width=canvas.style.height='100%';camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;settleFrames=reducedMotion?1:3;}
      if(view.auto&&!drag&&!reducedMotion){view.yaw+=step*.055;dirty=true;}
      const smoking=host.dataset.mode!=='hero'&&(view.smoke||animationTime<smokeUntil);
      if(smoke.visible!==smoking){smoke.visible=smoking;dirty=true;}
      if(smoking)dirty=true;
      if(!dirty&&settleFrames<=0)return false;
      let distance=5.8/Math.min(1,camera.aspect/1.35);
      // Fit the full body/wing/bumper envelope, keeping view buttons clear.
      // Deliberate user zoom is applied afterwards and can inspect close detail.
      if(bounds&&!bounds.isEmpty())for(let pass=0;pass<3;pass++){
        camera.position.copy(showroomCameraPose(view.yaw,view.pitch,distance));camera.lookAt(0,.63,0);camera.updateMatrixWorld(true);let overflow=1;
        for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const p=new THREE.Vector3(x,y,z).project(camera);overflow=Math.max(overflow,Math.abs(p.x)/.86,Math.abs(p.y)/.69);}
        if(overflow<=1.001)break;distance*=overflow*1.015;
      }
      camera.position.copy(showroomCameraPose(view.yaw,view.pitch,distance*view.zoom));camera.lookAt(0,.63,0);
      if(smoking){camera.updateMatrixWorld();for(let i=0;i<smoke.children.length;i++){const puff=smoke.children[i],p=((reducedMotion?1.2:animationTime)*.25+i/18)%1;puff.position.set(-1.35-p*2.8,.18+p*.95,(i%2?1:-1)*(.72+p*.28));puff.scale.setScalar(.32+Math.sin(p*Math.PI)*1.2);puff.quaternion.copy(camera.quaternion);}}
      const shadows=renderer.shadowMap.enabled,exposure=renderer.toneMappingExposure;
      try{renderer.shadowMap.enabled=false;renderer.toneMappingExposure=.95;renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.setScissorTest(false);renderer.render(studio,camera);}
      finally{renderer.shadowMap.enabled=shadows;renderer.toneMappingExposure=exposure;renderer.setScissorTest(true);}
      counters.draws++;dirty=false;settleFrames=Math.max(0,settleFrames-1);return true;
    },
    setView,
    hide(){
      if(!saved)return;events?.abort();events=null;drag=null;host=null;
      (saved.parent||doc.body).appendChild(canvas);canvas.style.cssText=saved.style;renderer.setPixelRatio(saved.ratio);saved=null;width=height=0;dirty=true;onHide();
    },
    dispose(){api.hide();if(vehicle)releaseVehicle(vehicle);vehicle=null;vehicleId='';const geometries=new Set(),materials=new Set();studio.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();puffTexture.dispose();signTexture.dispose();}
  };
  return api;
}
