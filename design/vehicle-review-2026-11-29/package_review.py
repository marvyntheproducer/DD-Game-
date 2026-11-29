"""Create a self-contained approval viewer and contact sheets from actual meshes."""
from pathlib import Path
import base64,json,hashlib,zipfile
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parent;out=root/'output';names=['RX7_FD','Skyline_R32_V2']
runtime=(root/'review-runtime.js').read_text()
models={name:base64.b64encode((out/name/(name+'.glb')).read_bytes()).decode() for name in names}
refs={name:base64.b64encode((root/'reference'/ref).read_bytes()).decode() for name,ref in zip(names,['RX7-FD.png','Skyline-R32.png'])}
html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RX-7 FD & Skyline R32 — model approval</title>
<style>*{box-sizing:border-box}body{margin:0;background:#14202b;color:#e7eceb;font:14px system-ui}header{padding:14px 20px;background:#0c151f;border-bottom:1px solid #3a4d5c}h1{font-size:21px;margin:0 0 4px}header p{margin:0;color:#b9c6ce}nav{padding:8px 16px;display:flex;gap:6px;flex-wrap:wrap}button,select{background:#263d4c;color:#f1e3c4;border:1px solid #647f89;padding:9px 12px;border-radius:5px;cursor:pointer}.on{background:#60785b}#stage{height:calc(100vh - 167px);min-height:300px;position:relative}canvas{display:block}#loading{position:absolute;top:40%;left:20px}#status{padding:7px 18px;color:#c3d3d9;font-size:12px}#ref{display:none;position:fixed;inset:20px;background:#fff;padding:12px;z-index:10;overflow:auto}#ref.open{display:block}#ref img{max-width:96%;display:block;margin:auto}#close{position:sticky;top:0}</style>
<header><h1>Blueprint model approval</h1><p>RX-7 FD / Skyline R32 GT-R · Actual 3D meshes · Awaiting Marvyn’s approval · Not installed in the game</p></header>
<nav><select id="model"><option value="RX7_FD">Mazda RX-7 FD</option><option value="Skyline_R32_V2">Nissan Skyline R32 GT-R</option></select><button data-view="hero">Front ¾</button><button data-view="rear">Rear ¾</button><button data-view="side">Side</button><button data-view="front">Front</button><button data-view="back">Rear</button><button data-view="top">Top</button><button id="wire">Wireframe</button><button id="reference">Blueprint</button><button id="download">Download GLB</button></nav>
<div id="stage"><div id="loading">Loading the exact approval mesh…</div></div><div id="status">Drag to orbit · Wheel/pinch to zoom · Right-drag to pan · Renders and downloads use the same geometry.</div><div id="ref"><button id="close">Close blueprint</button><img alt="Owner-provided blueprint"></div><script>'''+runtime+'\nconst MODELS='+json.dumps(models)+';\nconst REFS='+json.dumps(refs)+''';
const host=document.getElementById('stage');let renderer,scene,model,camera,controls,wire=false,selected='RX7_FD',loadId=0;
function draw(){if(renderer&&camera)renderer.render(scene,camera);}
function resize(){if(!renderer)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);if(camera?.isPerspectiveCamera){camera.aspect=w/h;camera.updateProjectionMatrix();}draw();}
function setView(which){
 if(!renderer)return;const aspect=host.clientWidth/host.clientHeight;controls?.dispose();
 const views={hero:[-5.6,2.5,5.2],rear:[5.6,2.3,5.0],side:[0,.65,8],front:[-8,.65,0],back:[8,.65,0],top:[0,9,.0001]};
 if(which==='hero'||which==='rear')camera=new THREE.PerspectiveCamera(26,aspect,.05,200);
 else{const fit=(which==='front'||which==='back')?2.5:5.35,width=Math.max(fit,fit*aspect*.63),height=width/aspect;camera=new THREE.OrthographicCamera(-width/2,width/2,height/2,-height/2,.05,200);}
 camera.position.set(...views[which]);if(which==='top')camera.up.set(1,0,0);const target=new THREE.Vector3(0,which==='top'?0:.62,0);camera.lookAt(target);
 controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(target);controls.enableDamping=false;controls.minDistance=2.5;controls.maxDistance=14;controls.minZoom=.5;controls.maxZoom=4;controls.addEventListener('change',draw);host.dataset.view=which;
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===which));resize();controls.update();
}
function loadModel(name){
 selected=name;const id=++loadId;wire=false;document.getElementById('wire').classList.remove('on');
 const b=Uint8Array.from(atob(MODELS[name]),c=>c.charCodeAt(0));new GLTFLoader().parse(b.buffer,'',g=>{
  if(id!==loadId)return;if(model){scene.remove(model);model.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});}
  model=g.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.original=o.material;}});scene.add(model);document.getElementById('loading')?.remove();setView('hero');document.querySelector('#ref img').src='data:image/png;base64,'+REFS[name];
 },e=>{document.getElementById('status').textContent='Could not load: '+e.message;});
}
try{
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;host.appendChild(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color('#18202a');const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xd5e6ff,0x485265,1.2));const key=new THREE.DirectionalLight(0xfff5e8,2.5);key.position.set(-3,6,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.015;scene.add(key);
 const fill=new THREE.DirectionalLight(0xbed9ff,1.3);fill.position.set(3,4,-4);scene.add(fill);const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x202a36,roughness:.7}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);scene.fog=new THREE.Fog('#18202a',15,80);requestAnimationFrame(()=>{resize();loadModel(selected);});
}catch(e){document.getElementById('loading').textContent='WebGL unavailable. Use the rendered approval sheets or open the GLB in a 3D viewer.';}
window.addEventListener('resize',()=>{if(camera)setView(host.dataset.view||'hero');});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));document.getElementById('model').onchange=e=>loadModel(e.target.value);
document.getElementById('wire').onclick=e=>{wire=!wire;model?.traverse(o=>{if(o.isMesh){if(wire){o.userData.wire=new THREE.MeshBasicMaterial({color:0xa3c4dc,wireframe:true});o.material=o.userData.wire;}else{o.material=o.userData.original;o.userData.wire?.dispose();}}});e.target.classList.toggle('on',wire);draw();};
document.getElementById('reference').onclick=()=>document.getElementById('ref').classList.toggle('open');document.getElementById('close').onclick=()=>document.getElementById('ref').classList.remove('open');
document.getElementById('download').onclick=()=>{const blob=new Blob([Uint8Array.from(atob(MODELS[selected]),c=>c.charCodeAt(0))],{type:'model/gltf-binary'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=selected+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
</script></html>'''
(out/'JDM_Model_Approval_V2.html').write_text(html)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
views=[('front_three_quarter','FRONT THREE-QUARTER'),('rear_three_quarter','REAR THREE-QUARTER'),('side','SIDE'),('top','TOP'),('front','FRONT'),('rear','REAR')]
for name in names:
 sheet=Image.new('RGB',(1680,1760),'#14202b');d=ImageDraw.Draw(sheet)
 d.text((24,18),'RX-7 FD' if name=='RX7_FD' else 'SKYLINE R32 GT-R — REAR DETAIL REVISION 2',font=font,fill='#f2d99e')
 d.text((24,57),'ACTUAL MODEL REVIEW 01  |  AWAITING APPROVAL  |  NOT IN GAME',font=small,fill='#c5d7df')
 for i,(view,title) in enumerate(views):
  x=20+(i%2)*830;y=110+(i//2)*535
  im=Image.open(out/name/(view+'.png')).convert('RGB');im.thumbnail((810,510),Image.Resampling.LANCZOS)
  sheet.paste(im,(x+(810-im.width)//2,y));d.text((x+9,y+510),title,font=small,fill='#e2e9e9')
 sheet.save(out/(name+'_Approval.png'))
manifest={}
for name in names:
 p=out/name/(name+'.glb');manifest[str(p.relative_to(root))]=hashlib.sha256(p.read_bytes()).hexdigest()
(root/'approval-manifest.json').write_text(json.dumps({'approved':False,'models':manifest},indent=2)+'\n')
with zipfile.ZipFile(out/'JDM_Model_Review_Files_V2.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for name in names:
  for ext in ['glb']:z.write(out/name/(name+'.'+ext),'output/'+name+'/'+name+'.'+ext)
  z.write(out/name/'model-info.json','output/'+name+'/model-info.json')
 z.write(out/'JDM_Model_Approval_V2.html','output/JDM_Model_Approval_V2.html')
 for name in ['build_models.py','r32_rear.py','mesh_tools.py','package_review.py','review-runtime.js','approval-manifest.json','README.md','THREE-LICENSE.txt','validate-models.mjs','validate-viewer.cjs']:z.write(root/name,name)
 for p in (root/'reference').glob('*.png'):z.write(p,'reference/'+p.name)
print('Approval viewer, sheets and model archive written. GLB hashes:',manifest)
