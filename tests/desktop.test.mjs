import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import fsSync from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {prepareDesktop,makeDesktopHTML,root} from '../scripts/prepare-desktop.mjs';
const require=createRequire(import.meta.url);
const {resolveAsset,assetResponse,safeBounds}=require('../desktop/assets.cjs');
const game=await prepareDesktop();

test('desktop packages declare racing-game identity without changing save identity',async()=>{
 const config=await fs.readFile(path.join(root,'electron-builder.yml'),'utf8');
 assert.match(config,/category: public.app-category.racing-games/);assert.match(config,/LSSupportsGameMode: true/);assert.match(config,/menuCategory: Games/);
 const main=await fs.readFile(path.join(root,'desktop/main.cjs'),'utf8');assert.match(main,/setAppUserModelId\('com.marvyndesousa.driftdrive'\)/);
});

test('desktop bundle resolves Three.js and all runtime assets locally with exact hashes',async()=>{
 const html=await fs.readFile(path.join(game,'index.html'),'utf8');
 const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
 assert.equal(imports.three,'./vendor/three.module.js');assert.equal(imports['three/addons/'],'./vendor/addons/');
 assert.ok((await fs.stat(path.join(game,imports.three))).size>1000000);
 const sky=await fs.readFile(path.join(game,'vendor/addons/objects/Sky.js'),'utf8');assert.match(sky,/from 'three'/);
 for(const script of html.matchAll(/<script src="([^"]+)"/g))assert.ok((await fs.stat(path.join(game,script[1]))).isFile());
 const manifest=JSON.parse(await fs.readFile(path.join(root,'.desktop/manifest.json'),'utf8'));
 assert.ok(Object.keys(manifest).length>=23);
 for(const [file,hash] of Object.entries(manifest))assert.equal(createHash('sha256').update(await fs.readFile(path.join(game,file))).digest('hex'),hash);
 assert.ok(!/https?:/.test(JSON.stringify(imports)));
});

test('desktop CSP permits the exact inline game scripts without eval or external scripts',async()=>{
 const html=await fs.readFile(path.join(game,'index.html'),'utf8');
 const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
 assert.match(policy,/default-src 'none'/);assert.ok(!policy.includes("'unsafe-eval'"));
 const scriptPolicy=policy.split(';').find(s=>s.trim().startsWith('script-src'));
 assert.ok(!scriptPolicy.includes("'unsafe-inline'"));assert.ok(!scriptPolicy.includes('https:'));
 for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))if(!m[1].includes('src='))assert.ok(scriptPolicy.includes("'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'"));
});

test('asset handler serves offline modules, GLB and WASM but cannot leave the game root',async()=>{
 for(const [url,type] of [['drift://game/','text/html'],['drift://game/engine-sim/core.wasm','application/wasm'],['drift://game/models/silvia-detail.glb','model/gltf-binary'],['drift://game/vendor/three.module.js','text/javascript'],['drift://game/ui/garage.css','text/css'],['drift://game/ui/s14-drift-loop.webm','video/webm'],['drift://game/ui/s14-drift-poster.webp','image/webp']]){
  const response=await assetResponse(game,{url,method:'GET'});assert.equal(response.status,200);assert.ok(response.headers.get('content-type').startsWith(type));assert.ok((await response.arrayBuffer()).byteLength>100);
 }
 const head=await assetResponse(game,{url:'drift://game/index.html',method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 for(const url of ['https://example.com/index.html','drift://other/index.html','drift://game/%2f..%2f..%2fpackage.json','drift://game/..%5c..%5cpackage.json','drift://game/%00.html','drift://user:pass@game/index.html']){
  assert.throws(()=>resolveAsset(game,url));assert.equal((await assetResponse(game,{url,method:'GET'})).status,404);
 }
 assert.equal((await assetResponse(game,{url:'drift://game/index.html',method:'POST'})).status,405);
 assert.equal((await assetResponse(game,{url:'drift://game/missing.js',method:'GET'})).status,404);
});

test('desktop window and network settings preserve sandboxing and stable storage',async()=>{
 const main=await fs.readFile(path.join(root,'desktop/main.cjs'),'utf8');
 assert.match(main,/nodeIntegration:false/);assert.match(main,/contextIsolation:true/);assert.match(main,/sandbox:true/);assert.match(main,/webSecurity:true/);
 assert.match(main,/setWindowOpenHandler/);assert.match(main,/installGameSession/);assert.match(main,/Drift Drive/);
 assert.deepEqual(safeBounds({width:10,height:99999,maximized:'true'}),{width:960,height:2160,maximized:false});
 assert.deepEqual(safeBounds({width:Infinity,height:NaN,maximized:true}),{width:1280,height:800,maximized:true});
});

test('native icon containers include small and retina sizes and have intact offsets',async()=>{
 const ico=await fs.readFile(path.join(root,'desktop/assets/icon.ico'));assert.equal(ico.readUInt16LE(2),1);const count=ico.readUInt16LE(4);assert.equal(count,7);
 for(let i=0;i<count;i++){const p=6+16*i,length=ico.readUInt32LE(p+8),offset=ico.readUInt32LE(p+12);assert.ok(offset+length<=ico.length);assert.equal(ico.toString('ascii',offset+1,offset+4),'PNG');}
 const icns=await fs.readFile(path.join(root,'desktop/assets/icon.icns'));assert.equal(icns.toString('ascii',0,4),'icns');assert.equal(icns.readUInt32BE(4),icns.length);
 const kinds=[];for(let p=8;p<icns.length;){kinds.push(icns.toString('ascii',p,p+4));const n=icns.readUInt32BE(p+4);assert.ok(n>8&&p+n<=icns.length);p+=n;}
 assert.ok(kinds.includes('ic10')&&kinds.includes('icp4'));
});

test('Windows CRLF checkouts produce the same runnable hashed HTML as Mac/Linux',async()=>{
 const source=await fs.readFile(path.join(root,'Drift Drive/index.html'),'utf8');
 const lf=source.replace(/\r\n?/g,'\n'),crlf=lf.replace(/\n/g,'\r\n');
 assert.equal(makeDesktopHTML(crlf),makeDesktopHTML(lf));assert.ok(!makeDesktopHTML(crlf).includes('\r'));
});

test('first desktop launch creates its save profile before asking Electron to use it',async()=>{
 const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'drift-first-launch-'));let selected;
 const electron={protocol:{registerSchemesAsPrivileged(){}},app:{
  setName(){},setDesktopName(){},getPath(name){return name==='appData'?temporary:selected;},
  setPath(name,value){assert.equal(name,'userData');assert.ok(fsSync.statSync(value).isDirectory());selected=value;},
  requestSingleInstanceLock(){return true;},on(){},whenReady(){return new Promise(()=>{});}
 }};
 try{
  const source=await fs.readFile(path.join(root,'desktop/main.cjs'),'utf8');
  vm.runInNewContext(source,{require:name=>name==='electron'?electron:name==='./assets.cjs'?require('../desktop/assets.cjs'):name==='./session.cjs'?require('../desktop/session.cjs'):require(name),__dirname:path.join(root,'desktop'),console,process});
  assert.equal(selected,path.join(temporary,'Drift Drive'));assert.ok((await fs.stat(selected)).isDirectory());
 }finally{await fs.rm(temporary,{recursive:true,force:true});}
});

// Actual local music files use bounded byte streams, including seeks in packaged apps.
test('music supports byte ranges and rejects invalid seeks without buffering the playlist',async()=>{
 const address='drift://game/audio/music/drive-1.mp3',bytes=await fs.readFile(path.join(game,'audio/music/drive-1.mp3'));
 for(const [range,start,end]of [['bytes=0-63',0,63],['bytes=100-',100,bytes.length-1],['bytes=-32',bytes.length-32,bytes.length-1]]){const r=await assetResponse(game,{url:address,method:'GET',headers:new Headers({Range:range})});assert.equal(r.status,206);assert.equal(r.headers.get('accept-ranges'),'bytes');assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+end+'/'+bytes.length);assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes.subarray(start,end+1));}
 for(const range of ['bytes=999999999-','bytes=30-10','bytes=1-2,4-5','bytes=-0']){const r=await assetResponse(game,{url:address,method:'GET',headers:new Headers({Range:range})});assert.equal(r.status,416);}
 const h=await assetResponse(game,{url:address,method:'HEAD'});assert.equal(h.status,200);assert.equal(h.headers.get('content-length'),String(bytes.length));assert.equal(await h.text(),'');
});

test('Linux packaging includes portable and installable builds with one consistent game identity',async()=>{
 const yaml=await fs.readFile(path.join(root,'electron-builder.yml'),'utf8'),pkg=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8')),workflow=await fs.readFile(path.join(root,'.github/workflows/desktop.yml'),'utf8');
 assert.equal(pkg.desktopName,'com.marvyndesousa.driftdrive.desktop');assert.match(pkg.scripts['desktop:linux'],/--linux --x64/);
 assert.match(yaml,/syncDesktopName: true/);assert.match(yaml,/category: Game;Simulation/);assert.match(yaml,/- AppImage/);assert.match(yaml,/- deb/);assert.match(workflow,/platform: linux/);assert.match(workflow,/release\/\*\.AppImage/);assert.match(workflow,/release\/\*\.deb/);
});

test('Linux safe graphics is opt-in, keeps the sandbox and records actionable crash diagnostics',async()=>{
 const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'dd-linux-'));const source=await fs.readFile(path.join(root,'desktop/main.cjs'),'utf8');
 try{for(const safe of [false,true]){
  const calls=[],events={},menus=[];let webEvents={},url,clipboard='';
  const electron={app:{setName(){},setDesktopName(){},getPath:()=>temporary,setPath(){},requestSingleInstanceLock:()=>true,on:(key,fn)=>events[key]=fn,whenReady:()=>({then:fn=>fn()}),disableHardwareAcceleration:()=>calls.push('software'),commandLine:{appendSwitch:(...args)=>calls.push(args)},getAppPath:()=>root,getVersion:()=> '7.0.0',getGPUFeatureStatus:()=>({webgl:'software'}),isPackaged:true,relaunch:o=>calls.push(o),quit:()=>calls.push('quit')},protocol:{registerSchemesAsPrivileged(){},handle(){}},session:{defaultSession:{on(){}}},Menu:{buildFromTemplate:t=>{menus.push(t);return t;},setApplicationMenu(){}},BrowserWindow:class{constructor(options){assert.equal(options.webPreferences.sandbox,true);this.webContents={setWindowOpenHandler(){},on:(k,fn)=>webEvents[k]=fn};}on(){}once(){}loadURL(value){url=value;return Promise.resolve();}static getAllWindows(){return [];}},dialog:{showMessageBox(){},showErrorBox(){}},shell:{openPath(){}},clipboard:{writeText:t=>clipboard=t}};
  const proc={platform:'linux',arch:'x64',argv:['/tmp/DriftDrive',...(safe?['--safe-graphics']:[])],env:{APPIMAGE:'/tmp/DriftDrive.AppImage'},execPath:'/tmp/mount/AppRun',versions:{electron:'43'}};
  vm.runInNewContext(source,{require:name=>name==='electron'?electron:name==='./assets.cjs'?require('../desktop/assets.cjs'):name==='./session.cjs'?{installGameSession(){}}:require(name),__dirname:path.join(root,'desktop'),console,process:proc});
  assert.equal(calls.includes('software'),safe);assert.equal(url,'drift://game/index.html'+(safe?'?safeGraphics=1':''));
  events['child-process-gone'](null,{type:'GPU',reason:'crashed'});webEvents['render-process-gone'](null,{reason:'oom'});
  const help=menus[0].find(m=>m.label==='Help');help.submenu.find(m=>m.label==='Copy Linux diagnostics').click();const d=JSON.parse(clipboard);assert.equal(d.safeGraphics,safe);assert.match(d.recent,/GPU/);assert.match(d.recent,/oom/);
  help.submenu.find(m=>m.label.startsWith('Restart with')).click();const restart=calls.find(c=>c?.execPath);assert.equal(restart.execPath,proc.env.APPIMAGE);assert.equal(restart.args.includes('--safe-graphics'),!safe);
 }}finally{await fs.rm(temporary,{recursive:true,force:true});}
});
