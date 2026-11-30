import * as THREE from 'three';

// One small studio scene, rendered with the game's existing WebGL context.
// Vehicles use the same factory/customization code as the playable cars.
export function showroomCameraPose(yaw,pitch,distance){
  const cp=Math.cos(pitch);
  return new THREE.Vector3(Math.cos(yaw)*distance*cp,.62+Math.sin(pitch)*distance,Math.sin(yaw)*distance*cp);
}
export function createGarageShowroom({renderer,document:doc,environment,makeVehicle,updateVehicle,releaseVehicle,onHide=()=>{},reducedMotion=false}){
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x111712);studio.environment=environment;
  studio.fog=new THREE.Fog(0x111712,15,32);
  studio.add(new THREE.HemisphereLight(0xe7f1ee,0x171f16,1.3));
  for(const [color,intensity,x,y,z]of [[0xffedd1,2.6,4,6,3],[0xc7e3dd,2.4,-4,3,-4],[0xffffff,1,0,5,-1]]){
    const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);studio.add(light);
  }
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x0b100b,roughness:.7,metalness:.08}));floor.position.y=-.018;studio.add(floor);
  const ring=new THREE.Mesh(new THREE.RingGeometry(3.1,3.115,96).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x68754c,transparent:true,opacity:.35}));ring.position.y=-.012;studio.add(ring);
  // Broad highlights read well on paint without bloom, mirrors or shadow passes.
  for(const side of [-1,1]){const strip=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,13),new THREE.MeshBasicMaterial({color:0xcee2a9}));strip.position.set(side*4.7,.015,0);studio.add(strip);}
  const puffCanvas=doc.createElement('canvas');puffCanvas.width=puffCanvas.height=64;
  const ctx=puffCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'#ffffffbb');gradient.addColorStop(.5,'#ffffff55');gradient.addColorStop(1,'#ffffff00');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const puffTexture=new THREE.CanvasTexture(puffCanvas),puffGeometry=new THREE.PlaneGeometry(1,1),puffMaterial=new THREE.MeshBasicMaterial({map:puffTexture,transparent:true,depthWrite:false,opacity:.38});
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(6,2.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:puffTexture,color:0x000000,transparent:true,depthWrite:false,opacity:.7}));contact.position.y=-.009;studio.add(contact);
  const smoke=new THREE.Group();for(let i=0;i<18;i++)smoke.add(new THREE.Mesh(puffGeometry,puffMaterial));studio.add(smoke);smoke.visible=false;
  const camera=new THREE.PerspectiveCamera(38,1,.1,40),canvas=renderer.domElement;
  let host=null,vehicle=null,vehicleId='',signature='',events=null,saved=null,width=0,height=0,elapsed=1,drag=null,dirty=true,bounds=null;
  let smokeUntil=0,animationTime=0;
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
      if(host!==nextHost){host=nextHost;canvas.style.cssText='display:block;width:100%;height:100%;position:absolute;inset:0;';host.prepend(canvas);bind();width=height=0;drag=null;dirty=true;}
      if(id!==vehicleId){
        if(vehicle)releaseVehicle(vehicle);vehicle=makeVehicle(id,build);vehicleId=id;studio.add(vehicle.root);signature='';counters.rebuilds++;dirty=true;
      }
      const key=JSON.stringify(build);if(key!==signature){if(signature&&puffMaterial.color.getHexString()!==String(build.smokeColor).slice(1))smokeUntil=animationTime+4;puffMaterial.color.set(build.smokeColor||'#dce0e5');updateVehicle(vehicle,build);signature=key;bounds=new THREE.Box3().setFromObject(vehicle.body||vehicle.root);if(!bounds.isEmpty())bounds.min.y=Math.min(0,bounds.min.y);dirty=true;}
      host.dataset.vehicle=id;host.dataset.live='true';host.dataset.mode=home?'hero':'garage';
      host.querySelector('[data-showroom=auto]')?.setAttribute('aria-pressed',String(view.auto));host.querySelector('[data-showroom=smoke]')?.setAttribute('aria-pressed',String(view.smoke));
      return true;
    },
    invalidate(){width=height=0;dirty=true;},
    render(dt=1/60){
      if(!host||doc.hidden)return false;elapsed+=Math.max(0,Math.min(.1,dt));if(elapsed<1/30)return false;
      const step=elapsed;elapsed=0;animationTime+=step;const rect=host.getBoundingClientRect();if(rect.width<2||rect.height<2)return false;
      const w=Math.round(rect.width),h=Math.round(rect.height);
      if(w!==width||h!==height||renderer.getPixelRatio()!==Math.min(saved.ratio,1.25)){width=w;height=h;renderer.setPixelRatio(Math.min(saved.ratio,1.25));renderer.setSize(w,h,false);canvas.style.width=canvas.style.height='100%';camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;}
      if(view.auto&&!drag&&!reducedMotion){view.yaw+=step*.055;dirty=true;}
      const smoking=host.dataset.mode!=='hero'&&(view.smoke||animationTime<smokeUntil);
      if(smoke.visible!==smoking){smoke.visible=smoking;dirty=true;}
      if(smoking)dirty=true;
      if(!dirty)return false;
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
      counters.draws++;dirty=false;return true;
    },
    setView,
    hide(){
      if(!saved)return;events?.abort();events=null;drag=null;host=null;
      (saved.parent||doc.body).appendChild(canvas);canvas.style.cssText=saved.style;renderer.setPixelRatio(saved.ratio);saved=null;width=height=0;dirty=true;onHide();
    },
    dispose(){api.hide();if(vehicle)releaseVehicle(vehicle);vehicle=null;vehicleId='';studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});puffTexture.dispose();}
  };
  return api;
}
