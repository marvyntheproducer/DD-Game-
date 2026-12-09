// Real offline Electron smoke test, including CSP, Worker/WASM and AudioWorklet.
// Run through Electron: electron --no-sandbox --ozone-platform=headless tests/desktop-smoke.cjs
const {app,BrowserWindow,protocol,session}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
let {assetResponse}=require('../desktop/assets.cjs');
let {installGameSession}=require('../desktop/session.cjs');
protocol.registerSchemesAsPrivileged([{scheme:'drift',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
app.commandLine.appendSwitch('use-gl','angle');app.commandLine.appendSwitch('use-angle','swiftshader');
const root=path.resolve(__dirname,'..');
// Never reuse the user's app profile or a preceding smoke run's XP.
const smokeProfile=require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'dd-smoke-'));app.setPath('userData',smokeProfile);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let win;
(async()=>{
  await app.whenReady();
  const {prepareDesktop,makeDesktopHTML}=await import('../scripts/prepare-desktop.mjs');
  let game,html;const errors=[];
  if(process.env.DD_SMOKE_PACKAGED==='1'){
    const release=path.join(root,'release'),files=await fs.readdir(release,{recursive:true});
    const archive=files.find(file=>path.basename(file)==='app.asar');assert.ok(archive,'the packaged app.asar must exist');
    const appRoot=path.join(release,archive);game=path.join(appRoot,'.desktop/game');
    ({assetResponse}=require(path.join(appRoot,'desktop/assets.cjs')));({installGameSession}=require(path.join(appRoot,'desktop/session.cjs')));
    html=(await fs.readFile(path.join(game,'index.html'),'utf8')).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/,'').replace('{"imports":{"three":"./vendor/three.module.js","three/addons/":"./vendor/addons/"}}','{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js","three/addons/":"https://unpkg.com/three@0.160.0/examples/jsm/"}}');
    console.log('Testing packaged ASAR:',appRoot);
  }else{game=await prepareDesktop();html=await fs.readFile(path.join(root,'Drift Drive/index.html'),'utf8');}

  html=html.replace('\n</script>\n</body>',`\nwindow.__DD_SMOKE={setStarted:on=>{started=on;},cars,race,driveUI,worldGarage,roadResult,freeSlides,setFreeDriftHUD,showRoadResult,updateResultReturn,startRace,endRace,soundtrack,musicPopup,musicUI,openMusicPlayer,closeMusicPlayer,musicAction,syncSoundtrack,openCruisePanel,closeCruisePanel,musicState:()=>soundtrack.snapshot(),setAtmosphere:raw=>{worldAtmosphere=createWorldAtmosphere({...raw,version:1});updateWorldAtmosphere(.2);},atmosphereState:()=>({...cruiseSettings,stars:stars.visible,rainVisible:rainEffect.visible,grip:[P.gripF,P.gripR]}),limiterHold:on=>{if(on){window.__DD_AUTO=AUTO;AUTO=false;keys[car1.ctrl.thr[0]]=keys[car1.ctrl.cl[0]]=true;}else{delete keys[car1.ctrl.thr[0]];delete keys[car1.ctrl.cl[0]];AUTO=window.__DD_AUTO;}},limiterState:()=>({rpm:car1.rpm,serial:car1.revSerial||0,cut:!!car1.revCut}),limiterTick:()=>{readInput(car1,1/30,0);for(let i=0;i<8;i++)stepPlayers(1/240);updAudio(car1,1/30,Math.hypot(car1.vwx,car1.vwz),0);return window.__DD_SMOKE.limiterState();},pauseState,garageEntry,placeCar,updateWorldStops,updateDriveHUD,openPause,closePause,handleDriveAction,openCareerBoard,closeCareerBoard,openWorldGarage,closeWorldGarage,interactCareer,startConfiguredRace,presetCourse,syncStoryNav,raceElapsed,updRace,retryLiveEngine:()=>liveEngine?.retry(),CC,soloCareer,storyDialogue,playCareerScene,careerContinue,launchCareerEvent,selectCareerEvent,saveCareer,setTuningSection,upgradeGarage,openLobbyTuning,showMenuPage,chooseLobbyMode,selectEngine,replaceVehicle,startMode,setSplit,setSoloGraphics,openMainMenu,createAnalyser:(slot=0)=>{const a=AC.createAnalyser();a.fftSize=2048;cars[slot].au.engBus.connect(a);window.__DD_ANALYSER=a;},measure:()=>{const a=window.__DD_ANALYSER;if(!a)return 0;const d=new Float32Array(a.fftSize);a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},snapshot:()=>({worldGarage:{active:worldGarage.active,lesson:worldGarage.lesson?.id,selected:worldGarage.selected},paused:pauseState.active,tuneDisplay:tuneEl.style.display,cruisePanelPaused,nav:soloCareer.nav&&{kind:soloCareer.nav.kind,id:soloCareer.nav.id},story:{active:storyDialogue.active,scene:storyDialogue.scene,index:storyDialogue.index,portrait:document.querySelector('#story-portrait')?.getAttribute('src'),loaded:!!document.querySelector('#story-portrait')?.naturalWidth},garagePage:garageMenu.page,tuningSection:tuneEl.dataset.section,setupMode:upgradeGarage.mode,showroom:menuShowroom&&{active:menuShowroom.active,id:menuShowroom.id,draws:menuShowroom.counters.draws,rebuilds:menuShowroom.counters.rebuilds,paint:menuShowroom.model?.paint.color.getHexString(),spoiler:menuShowroom.model?.bodyOptions?.spoiler.gt.visible,frontBumper:menuShowroom.model?.bodyOptions?.frontBumper.drift.visible,smoke:menuShowroom.smokeColor,canvasHost:renderer.domElement.parentElement?.id},builds:cars.map(c=>({id:c.carId,paint:c.build?.paint,spoiler:c.build?.spoiler})),engine:P.engine,focused:document.hasFocus(),hidden:document.hidden,menuPage,controllers:controllerHub.frames.map(f=>f&&({index:f.index,armed:f.armed,held:f.held})),ready:window.gameReady,started,split,live:liveEngine&&{ready:liveEngine.ready,failed:liveEngine.failed,phase:liveEngine.phase,quality:liveEngine.quality,error:liveEngine.error,stats:liveEngine.stats},context:AC?.state,sampleRate:AC?.sampleRate,cars:cars.map(c=>({model:c.root.userData.model,detail:c.root.userData.detail,slot:c.playerSlot,throttle:c.inp.thr,rpm:c.rpm,revCut:!!c.revCut,revSerial:c.revSerial||0,shiftT:c.shiftT,steer:c.rawSteer,audio:!!c.au,recordedLayers:c.au?.layers??null,wheels:c.wheels.length})),modelTriangles:renderer.info.render.triangles,draws:renderer.info.render.calls})};\n</script>\n</body>`);
  const bytes=Buffer.from(makeDesktopHTML(html));
  protocol.handle('drift',request=>new URL(request.url).pathname==='/index.html'?new Response(bytes,{headers:{'Content-Type':'text/html; charset=utf-8'}}):assetResponse(game,request));
  // CI has a software GPU. Bound its pixel/CPU budget so graphics emulation does
  // not starve the real-time audio worker. Production rendering is unchanged.
  win=new BrowserWindow({width:640,height:400,show:true,webPreferences:{offscreen:true,backgroundThrottling:false,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
  win.webContents.setFrameRate(15);
  win.webContents.on('console-message',(_event,level,message)=>{if(typeof level==='object'){message=level.message;level=level.level;}if(level===3||level==='error')errors.push(message);console.log('GAME:',message);});
  win.webContents.on('render-process-gone',(_event,details)=>{throw new Error('Renderer stopped: '+details.reason);});
  installGameSession(session.defaultSession);
  const evaluate=code=>win.webContents.executeJavaScript(code,true);
  const capture=async name=>{if(!process.env.DD_MENU_CAPTURE_DIR)return;await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');await delay(250);await fs.mkdir(process.env.DD_MENU_CAPTURE_DIR,{recursive:true});await fs.writeFile(path.join(process.env.DD_MENU_CAPTURE_DIR,name+'.png'),(await win.webContents.capturePage()).toPNG());};
  await win.loadURL('drift://game/index.html');
  // Headless Electron can expose a 1px viewport despite BrowserWindow dimensions.
  // Use actual desktop-sized device metrics for all UI checks, including CI.
  win.webContents.debugger.attach('1.3');await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:process.env.DD_MENU_CAPTURE_DIR&&process.env.DD_SMOKE_COMPACT!=='1'?1280:640,height:process.env.DD_MENU_CAPTURE_DIR&&process.env.DD_SMOKE_COMPACT!=='1'?800:400,deviceScaleFactor:1,mobile:false});
  if(process.env.DD_MENU_CAPTURE_DIR){await delay(300);await capture('loading');}
  const deadline=Date.now()+240000;
  while(!(await evaluate('window.gameReady===true'))){if(Date.now()>deadline)throw new Error('Game startup timed out');await delay(1000);}
  if(process.env.DD_SMOKE_LOW_POWER==='1')await evaluate(`Object.defineProperty(navigator,'hardwareConcurrency',{value:4,configurable:true});window.__DD_SMOKE.setSoloGraphics('laptop');void 0;`);
  const menuWait=async check=>{const end=Date.now()+15000;while(true){const value=await evaluate('window.__DD_SMOKE.snapshot()');if(check(value))return value;if(Date.now()>end)throw new Error('3D garage did not settle: '+JSON.stringify(value));await delay(150);}};
  let menu=await menuWait(s=>s.showroom?.active&&s.showroom.id==='s14'&&s.showroom.draws>0);assert.equal(menu.showroom.canvasHost,'menu-car-stage');
  if(process.env.DD_MENU_CAPTURE_DIR){
    await evaluate(`window.__DD_SMOKE.showMenuPage('garage');document.getElementById('garage-nav-customize').click();void 0;`);
    await evaluate(`{for(const [id,value]of [['lobby-car1','s14'],['lobby-paint','#dfe3e8'],['lobby-wheels','five'],['lobby-spoiler','factory'],['lobby-frontBumper','factory']]){const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event(id==='lobby-paint'?'input':'change',{bubbles:true}));}}window.__DD_SMOKE.showMenuPage('home');void 0;`);
  }
  await capture('main-menu');
  await evaluate(`window.__DD_SMOKE.chooseLobbyMode('solo');window.__DD_SMOKE.openLobbyTuning();void 0;`);
  assert.equal(await evaluate(`window.__DD_SMOKE.upgradeGarage.canUseEngine('JZStroker')`),false);
  assert.equal(await evaluate(`window.__DD_SMOKE.upgradeGarage.canUseEngine('BigSix')`),false);
  assert.equal(await evaluate(`window.__DD_SMOKE.upgradeGarage.canUseSetup('drift')`),false);
  assert.equal(await evaluate(`document.querySelector('#teng option[value=BigSix]').disabled`),true);
  await evaluate(`window.__DD_SMOKE.selectEngine('BigSix');void 0;`);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).engine,'JZ2Tour');
  await evaluate(`window.__DD_SMOKE.showMenuPage('progress');void 0;`);await capture('career-progress-new');
  assert.equal(await evaluate(`document.querySelectorAll('.chapter-rail li').length`),6);
  assert.equal(await evaluate(`document.querySelector('.career-overview').textContent.includes('50')`),true);
  await evaluate(`window.__DD_SMOKE.showMenuPage('home');void 0;`);

  await evaluate(`window.__DD_ORIGINAL_CANVAS=document.querySelector('#menu-car-stage canvas');window.__DD_SMOKE.showMenuPage('garage');void 0;`);
  await menuWait(s=>s.showroom.canvasHost==='garage-car-stage');
  const customize=async(id,value,type='change')=>evaluate(`{if(['lobby-paint','lobby-wheels','lobby-spoiler','lobby-frontBumper','lobby-rearBumper','lobby-smokeColor'].includes('${id}')){document.getElementById('garage-nav-customize').click();const category={paint:'paint',wheels:'wheels',spoiler:'body',frontBumper:'body',rearBumper:'body',smokeColor:'smoke'}['${id}'.slice(6)];document.querySelector('[data-appearance='+category+']').click();}const input=document.getElementById('${id}');input.value='${value}';input.dispatchEvent(new Event('${type}',{bubbles:true}));}void 0;`);
  await customize('lobby-paint','#426b9f','input');await customize('lobby-wheels','dish');await customize('lobby-spoiler','gt');await customize('lobby-frontBumper','drift');await customize('lobby-smokeColor','#b971ed','input');
  menu=await menuWait(s=>s.showroom.paint==='426b9f'&&s.showroom.spoiler&&s.showroom.frontBumper&&s.showroom.smoke==='b971ed');assert.equal(menu.builds[0].paint,'#426b9f');assert.equal(menu.builds[0].spoiler,'gt');
  await evaluate(`document.getElementById('garage-car-stage').scrollIntoView({block:'center'});void 0;`);await delay(250);if(process.env.DD_MENU_CAPTURE_DIR){await customize('lobby-wheels','five');await customize('lobby-spoiler','factory');await customize('lobby-frontBumper','factory');}await capture('customize');await evaluate(`document.getElementById('garage-drawer-close').click();void 0;`);await capture('live-garage');
  for(const car of ['fd','r34','s14']){await evaluate(`document.getElementById('garage-nav-cars').click();document.querySelector('[data-car=${car}]').click();void 0;`);await menuWait(s=>s.showroom.id===car&&s.builds[0].id===car);}
  await evaluate(`window.__DD_SMOKE.chooseLobbyMode('split');void 0;`);await customize('lobby-slot','1');
  const firstPaint=(await evaluate('window.__DD_SMOKE.snapshot()')).builds[0].paint;await customize('lobby-paint','#e2a15c','input');
  menu=await menuWait(s=>s.showroom.paint==='e2a15c'&&s.builds[1].paint==='#e2a15c');assert.equal(menu.builds[0].paint,firstPaint);
  assert.equal(await evaluate(`document.querySelector('#garage-car-stage canvas')===window.__DD_ORIGINAL_CANVAS`),true);
  await evaluate(`window.__DD_SMOKE.showMenuPage('home');void 0;`);await menuWait(s=>s.showroom.id==='s14'&&s.showroom.canvasHost==='menu-car-stage');
  console.log('PASS: real 3D S14 menu, all garage cars, live paint/parts/smoke, isolated player builds and reused WebGL canvas.');
  await evaluate(`window.__DD_SMOKE.showMenuPage('garage');document.getElementById('garage-nav-cars').click();document.querySelector('[data-car=fd]').click();window.__DD_SMOKE.showMenuPage('home');void 0;`);
  // Actual story entry, offline raster portraits, keyboard and pause behavior.
  await evaluate(`document.getElementById('menu-career').click();void 0;`);
  await menuWait(s=>s.story.active&&s.story.loaded&&s.story.scene==='prologue');await capture('first-keys-dialogue');
  assert.equal(await evaluate(`document.querySelector('#story-dialogue svg')===null`),true);
  const parked=await evaluate(`({x:window.__DD_SMOKE.soloCareer.nav?.id||null,phase:window.__DD_SMOKE.snapshot().context})`);assert.equal(parked.phase,'suspended');
  await evaluate(`document.dispatchEvent(new Event('visibilitychange'));void 0;`);await menuWait(s=>s.context==='suspended');assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).context,'suspended','returning focus cannot unpause story audio');
  await evaluate(`dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));void 0;`);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).story.index,1);
  await evaluate(`window.__DD_SMOKE.storyDialogue.cancel();window.__DD_SMOKE.playCareerScene('finding-the-balance:before',()=>{},true);void 0;`);await menuWait(s=>s.story.loaded&&s.story.portrait.endsWith('hana.webp'));console.log('HANA CONTROL BOUNDS',await evaluate(`(()=>{const b=document.getElementById('story-next').getBoundingClientRect();return {width:b.width,height:b.height,bottom:b.bottom,viewport:innerHeight};})()`));await capture('first-keys-hana-small');assert.equal(await evaluate(`(()=>{const b=document.getElementById('story-next').getBoundingClientRect();return b.width>70&&b.height>30&&b.bottom<=innerHeight;})()`),true,'Hana dialogue keeps its Next control visible');await capture('first-keys-hana');
  await evaluate(`window.__DD_SMOKE.storyDialogue.cancel();window.__DD_SMOKE.playCareerScene('follow-the-lights:after',()=>{},true);window.__DD_SMOKE.storyDialogue.advance();void 0;`);await menuWait(s=>s.story.loaded&&s.story.portrait.endsWith('ren.webp'));assert.equal(await evaluate(`(()=>{const b=document.getElementById('story-next').getBoundingClientRect();return b.width>70&&b.height>30&&b.bottom<=innerHeight;})()`),true,'Ren dialogue keeps its Next control visible');await capture('first-keys-ren');
  await evaluate(`window.__DD_SMOKE.storyDialogue.cancel();window.__DD_SMOKE.openMainMenu();void 0;`);
  for(const [scene,portrait]of [['salt-in-air:before','aya.webp'],['sora-arrival:before','sora.webp']]){
    await evaluate(`window.__DD_SMOKE.playCareerScene('${scene}',()=>{},true);void 0;`);await menuWait(s=>s.story.loaded&&s.story.portrait.endsWith(portrait));await capture(portrait.replace('.webp','')+'-dialogue');await evaluate(`window.__DD_SMOKE.storyDialogue.cancel();void 0;`);
  }
  console.log('PASS: fresh solo locks, progress page, five offline anime portraits, keyboard dialogue and paused live audio.');
  // Production story-save API supplies earned milestones for the real garage UI.
  await evaluate(`window.__DD_SMOKE.chooseLobbyMode('solo');window.__DD_SMOKE.openLobbyTuning();void 0;`);
  const workshop=()=>evaluate(`(()=>{const u=window.__DD_SMOKE.upgradeGarage;return {xp:u.state.xp,solo:JSON.stringify(u.solo),parts:u.state.street.fitted,mode:u.mode,text:document.getElementById('workshop-parts').textContent}})()`);
  assert.equal((await workshop()).xp,0);
  assert.equal(await evaluate(`document.querySelector('[data-workshop=fit][data-component=all]').disabled`),true);
  await evaluate(`{const s=window.__DD_SMOKE,p=s.CC.normalize(s.soloCareer.progress);for(const e of s.CC.events.slice(0,3)){s.CC.award(p,e.id,{success:true,time:100,score:0,medal:2});s.upgradeGarage.saveStory(p,e);}s.soloCareer.progress=p;}document.querySelector('[data-workshop=track][data-track=street]').click();document.querySelector('[data-workshop=tier][data-tier="1"]').click();document.querySelector('[data-workshop=fit][data-component=all]').click();void 0;`);
  const bought=await workshop();assert.equal(bought.xp,300);assert.deepEqual(bought.parts,[1,1,1]);assert.equal(bought.mode,'street');
  await evaluate(`document.getElementById('garage-nav-setups').click();void 0;`);
  assert.equal(await evaluate(`document.getElementById('tune-hp').getClientRects().length`),0,'simple setups must not show live tuning sliders');
  assert.equal(await evaluate(`document.getElementById('workshop-parts').getClientRects().length`),0,'simple setups stay separate from earned hardware');
  await capture('driving-setups');
  await evaluate(`document.getElementById('garage-nav-advanced').click();document.querySelector('[data-tune-group=power]').click();void 0;`);
  assert.ok(await evaluate(`document.getElementById('tune-hp').getClientRects().length>0`));
  assert.equal(await evaluate(`document.getElementById('workshop-parts').getClientRects().length`),0,'advanced adjustments stay separate from hardware milestones');
  await evaluate(`{const hp=document.getElementById('tune-hp');hp.value=100000;hp.dispatchEvent(new Event('input',{bubbles:true}));hp.dispatchEvent(new Event('change',{bubbles:true}));}void 0;`);
  assert.ok(await evaluate(`Number(document.getElementById('tune-hp').value)<=Number(document.getElementById('tune-hp').max)`));
  await capture('advanced-tuning');await evaluate(`document.getElementById('garage-nav-upgrades').click();void 0;`);
  await evaluate(`document.getElementById('workshop-parts').scrollIntoView({block:'start'});void 0;`);await capture('workshop-parts');
  const savedSolo=(await workshop()).solo;
  await evaluate(`window.__DD_SMOKE.setSplit(true);document.querySelector('[data-workshop=track][data-track=drift]').click();document.querySelector('[data-workshop=tier][data-tier="5"]').click();document.querySelector('[data-workshop=view][data-view=parts]').click();document.querySelector('[data-workshop=fit][data-component="0"]').focus();document.querySelector('[data-workshop=fit][data-component="0"]').click();void 0;`);
  const componentFocus=await evaluate(`({id:document.activeElement.id,tag:document.activeElement.tagName,visible:!!document.activeElement.getClientRects().length,disabled:!!document.activeElement.disabled})`);assert.ok(componentFocus.visible&&!componentFocus.disabled&&componentFocus.tag==='BUTTON','fitting one component retains a visible enabled controller focus target: '+JSON.stringify(componentFocus));
  await evaluate(`document.querySelector('[data-workshop=view][data-view=kits]').click();document.querySelector('[data-workshop=fit][data-component=all]').click();void 0;`);
  assert.equal((await workshop()).mode,'drift');assert.equal((await workshop()).solo,savedSolo);
  await evaluate(`window.__DD_SMOKE.setSplit(false);document.getElementById('tclose').click();void 0;`);
  assert.equal((await workshop()).xp,300);assert.equal((await workshop()).mode,'street');
  console.log('PASS: real workshop DOM, permanent XP, earned free hardware, bounded slider and isolated unlocked split-screen.');

  // Walk every short panel at the Mac/desktop minimum and compact viewport.
  // Hidden controls must be paged, never clipped behind overflow:hidden.
  const assertGarageFits=async label=>{const bad=await evaluate(`(()=>{const p=document.querySelector('.drawer-content'),r=p.getBoundingClientRect();return [...p.querySelectorAll('button,input,select')].filter(el=>el.getClientRects().length).flatMap(el=>{const b=el.getBoundingClientRect();return b.top<r.top-1||b.bottom>r.bottom+1||b.left<r.left-1||b.right>r.right+1?[{id:el.id,action:el.dataset.workshop,b:b.toJSON(),panel:r.toJSON()}]:[];});})()`);assert.deepEqual(bad,[],label+' must expose every visible control without vertical scrolling');};
  for(const [width,height]of [[1366,768],[960,600],[640,400]]){
    await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    for(const page of ['cars','setups','upgrades','customize','advanced']){
      await evaluate(`document.getElementById('garage-nav-${page}').click();void 0;`);
      if(page==='upgrades')for(const view of ['kits','parts','engine']){await evaluate(`document.querySelector('[data-workshop=view][data-view=${view}]').click();void 0;`);await assertGarageFits(width+' upgrades '+view);if(view==='parts')for(let n=0;n<3;n++){const more=await evaluate(`(()=>{const b=document.querySelector('[data-parts-step="1"]');if(!b||b.disabled)return false;b.click();return true;})()`);if(!more)break;await assertGarageFits(width+' component '+n);}}
      else if(page==='customize')for(const category of ['paint','wheels','body','smoke']){await evaluate(`document.querySelector('[data-appearance=${category}]').click();void 0;`);await assertGarageFits(width+' appearance '+category);}
      else if(page==='advanced')for(const category of ['grip','chassis','power','gears','response','camera','preferences','baseline']){
        await evaluate(`document.querySelector('[data-tune-group=${category}]').click();void 0;`);await assertGarageFits(width+' tuning '+category);
        for(let i=0;i<12;i++){const next=await evaluate(`(()=>{const b=document.querySelector('[data-tune-step="1"]');if(!b||b.disabled)return false;b.click();return true;})()`);if(!next)break;await assertGarageFits(width+' tuning '+category+' page '+(i+2));}
      }else await assertGarageFits(width+' '+page);
    }
  }
  await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await evaluate(`document.getElementById('garage-nav-customize').click();document.querySelector('[data-appearance=paint]').click();document.querySelector('[data-paint="#426b9f"]').click();void 0;`);
  assert.match(await evaluate(`document.getElementById('garage-feedback').textContent`),/Paint applied/);
  await evaluate(`document.getElementById('garage-nav-advanced').click();document.getElementById('advanced-save').click();void 0;`);
  assert.match(await evaluate(`document.getElementById('garage-feedback').textContent`),/Tune saved/);
  console.log('PASS: every garage input fits without scrolling at 1366×768, 960×600 and 640×400; appearance and save actions acknowledge changes.');
  if(process.env.DD_MENU_CAPTURE_DIR){
    for(const [width,height]of [[960,640],[640,400]]){
      await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await evaluate(`document.getElementById('garage-nav-setups').click();void 0;`);await capture('setups-'+width);
      const panelBounds=await evaluate(`Object.fromEntries(['.garage-drawer','.drawer-heading','#tune','#setup-street','.workshop-screen','#overlay'].map(id=>{const el=document.querySelector(id);return [id,{...el.getBoundingClientRect().toJSON(),scrollLeft:el.scrollLeft,scrollWidth:el.scrollWidth,position:getComputedStyle(el).position}];}))`);console.log('PANEL BOUNDS',JSON.stringify(panelBounds));assert.ok(panelBounds['#setup-street'].left>=panelBounds['.garage-drawer'].left&&panelBounds['#setup-street'].right<=panelBounds['.garage-drawer'].right+1,'setup choices stay inside their panel at '+width);
      const fits=await evaluate(`(()=>{const r=document.querySelector('.garage-drawer').getBoundingClientRect(),f=document.querySelector('.workshop-footer').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=f.top;})()`);assert.equal(fits,true,'panels stay above navigation at '+width);
      const driveBounds=await evaluate(`(()=>{const button=document.querySelector('.workshop-drive'),svg=button.querySelector('svg'),b=button.getBoundingClientRect(),a=svg.getBoundingClientRect(),style=getComputedStyle(button);return {button:b.toJSON(),arrow:a.toJSON(),font:style.font,flex:style.flex,padding:style.padding,width:innerWidth};})()`);console.log('DRIVE BOUNDS',JSON.stringify(driveBounds));assert.ok(driveBounds.arrow.right<=driveBounds.button.right&&driveBounds.arrow.left>=driveBounds.button.left&&driveBounds.button.right<=driveBounds.width,'Drive action stays inside the window at '+width);
      await evaluate(`document.getElementById('garage-drawer-close').click();void 0;`);await capture('overview-'+width);
    }
  }
  if(process.env.DD_MENU_CAPTURE_DIR)await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  // Place-led garage lessons exercise the real overlay, persistent controls and renderer.
  await evaluate(`window.__DD_SMOKE.startMode(false);{const s=window.__DD_SMOKE,p=s.CC.normalize(s.soloCareer.progress);for(const e of s.CC.events.slice(0,3))p.seen[e.id+':after']=true;p.tutorials.street=false;p.tutorials.drift=false;p.focus=true;s.upgradeGarage.saveStory(p);s.soloCareer.progress=p;s.syncStoryNav();const at=s.garageEntry();s.placeCar(s.cars[0],at.x,at.z,0);s.updateWorldStops(.25);}void 0;`);
  await menuWait(s=>s.story.active&&s.story.scene==='garage-street'&&s.story.loaded);await capture('world-garage-arrival');
  await evaluate(`window.__DD_SMOKE.storyDialogue.skip();void 0;`);await menuWait(s=>s.worldGarage.active&&s.showroom.canvasHost==='garage-car-stage');
  assert.equal(await evaluate(`document.querySelector('#garage-car-stage canvas')===window.__DD_ORIGINAL_CANVAS`),true,'the world garage reuses the live renderer');
  assert.equal(await evaluate(`document.querySelector('#garage-nav-cars')===null`),true,'the drive-in bay modifies the current car');
  await evaluate(`document.getElementById('setup-street').click();void 0;`);await menuWait(s=>s.worldGarage.selected&&s.setupMode==='street');await capture('guided-street-setup');
  await evaluate(`document.getElementById('garage-nav-customize').click();document.querySelector('[data-appearance=paint]').click();{const p=document.getElementById('lobby-paint');p.value='#347066';p.dispatchEvent(new Event('input',{bubbles:true}));}void 0;`);await menuWait(s=>s.showroom.paint==='347066');await capture('world-garage-customize');
  const beforeExit=await evaluate(`({x:window.__DD_SMOKE.cars[0].x,z:window.__DD_SMOKE.cars[0].z})`);
  await evaluate(`document.querySelector('.workshop-drive').click();window.__DD_SMOKE.soloCareer.progress.focus=false;window.__DD_SMOKE.saveCareer();void 0;`);await menuWait(s=>!s.worldGarage.active&&s.started);
  assert.equal(await evaluate(`window.__DD_SMOKE.soloCareer.progress.tutorials.street`),true);assert.equal(await evaluate(`(()=>{const c=window.__DD_SMOKE.cars[0];return Math.hypot(c.x-${beforeExit.x},c.z-${beforeExit.z})<1;})()`),true,'exiting the garage retains the world position');
  await evaluate(`{const s=window.__DD_SMOKE;s.soloCareer.progress.focus=true;s.syncStoryNav();const at=s.garageEntry();s.placeCar(s.cars[0],at.x,at.z,0);s.interactCareer();}void 0;`);await menuWait(s=>s.story.scene==='garage-drift'&&s.story.loaded);await capture('guided-drift-dialogue');await evaluate(`window.__DD_SMOKE.storyDialogue.skip();document.getElementById('setup-drift').click();document.querySelector('.workshop-drive').click();window.__DD_SMOKE.soloCareer.progress.focus=false;window.__DD_SMOKE.saveCareer();void 0;`);await menuWait(s=>!s.worldGarage.active&&s.setupMode==='drift');assert.equal(await evaluate(`window.__DD_SMOKE.soloCareer.progress.tutorials.drift`),true);
  // The board contains independent XP-unlocked jobs, never future chapter races.
  await evaluate(`window.__DD_SMOKE.openCareerBoard();void 0;`);assert.equal(await evaluate(`document.querySelectorAll('#career-panel .job-row').length>=2`),true);assert.equal(await evaluate(`!/The Invitation|Sakura Links|Shakedown/.test(document.getElementById('career-panel').textContent)`),true);assert.equal(await evaluate(`document.querySelectorAll('#career-panel article').length`),0);await capture('local-events');await evaluate(`window.__DD_SMOKE.closeCareerBoard();void 0;`);
  // A real solo time trial expires at zero, and a pause cannot consume its clock.
  const pressure=await evaluate(`(()=>{const s=window.__DD_SMOKE;s.presetCourse('coast');s.soloCareer.options.opponent='ghost';s.startConfiguredRace();s.race.state='run';s.race.tStart=performance.now()-(s.race.timeLimit-9.7)*1000;s.updateDriveHUD(.04);return {active:document.getElementById('run-clock').dataset.pressure,count:document.getElementById('run-pressure').textContent};})()`);
  assert.equal(pressure.active,'true');assert.equal(pressure.count,'10');
  await evaluate(`window.__DD_SMOKE.openPause();void 0;`);const pausedAt=await evaluate(`window.__DD_SMOKE.raceElapsed()`);await delay(500);assert.ok(Math.abs(await evaluate(`window.__DD_SMOKE.raceElapsed()`)-pausedAt)<.02);await capture('minimal-pause');await evaluate(`window.__DD_SMOKE.closePause();window.__DD_SMOKE.race.tStart=performance.now()-(window.__DD_SMOKE.race.timeLimit+.05)*1000;window.__DD_SMOKE.updRace();void 0;`);
  assert.equal(await evaluate(`window.__DD_SMOKE.race.active`),false);assert.equal(await evaluate(`document.getElementById('run-result-title').textContent`),'TIME UP');assert.equal(await evaluate(`window.__DD_SMOKE.race.workshopCredited`),false);await capture('time-trial-expired');await evaluate(`window.__DD_SMOKE.handleDriveAction('continue');void 0;`);
  // Preview the exact HUD component over the real driving frame, at desktop size.
  await delay(250);await evaluate(`{const s=window.__DD_SMOKE;s.setStarted(false);const score={banked:4800,pending:3200,multiplier:2.25,feedback:'CLEAN TRANSITION +150',feedbackLife:1};s.driveUI.score(0,score,{visible:true,goal:12000,x:62,y:64});}void 0;`);assert.equal(await evaluate(`document.getElementById('drift-total-0').textContent`),'8,000');assert.equal(await evaluate(`getComputedStyle(document.getElementById('drift-status-0')).backgroundColor`),'rgba(0, 0, 0, 0)');await capture('live-drift-hud');await evaluate(`window.__DD_SMOKE.driveUI.score(0,window.__DD_SMOKE.CC.driftState(),{visible:false});window.__DD_SMOKE.setStarted(true);window.__DD_SMOKE.openMainMenu();void 0;`);
  console.log('PASS: world garage lessons, saved live customization, spoiler-free jobs, pause-safe deadlines, pressure countdown and flat drift HUD.');

  // Real UI, key handling and local raster artwork for V6.9.1.
  await evaluate(`{const s=window.__DD_SMOKE;s.soloCareer.progress.focus=false;s.setFreeDriftHUD(false);s.setStarted(true);s.updateDriveHUD(.04);}void 0;`);
  assert.equal(await evaluate(`getComputedStyle(document.getElementById('drift-layer-0')).display`),'none');
  await evaluate(`{const s=window.__DD_SMOKE;s.setFreeDriftHUD(true);Object.assign(s.cars[0],{contact:1,surfR:1,fxImpact:0});s.freeSlides[0].version=s.cars[0].teleportVersion;s.freeSlides[0].score.pending=1800;s.updateDriveHUD(.04);s.setStarted(false);}void 0;`);
  assert.equal(await evaluate(`getComputedStyle(document.getElementById('drift-layer-0')).display`),'block');
  await capture('drift-correction-hud');
  await evaluate(`{const s=window.__DD_SMOKE;s.setFreeDriftHUD(false);s.setStarted(true);s.presetCourse('coast');s.startRace();s.race.state='done';s.race.winner=1;s.race.players.forEach((p,i)=>Object.assign(p,{done:true,time:30+i,next:s.race.total}));document.activeElement?.blur();}void 0;`);
  win.webContents.sendInputEvent({type:'keyDown',keyCode:'ESC'});win.webContents.sendInputEvent({type:'keyUp',keyCode:'ESC'});await delay(150);
  assert.equal(await evaluate(`window.__DD_SMOKE.race.active`),false);assert.equal(await evaluate(`window.__DD_SMOKE.pauseState.active`),false);
  await evaluate(`{const s=window.__DD_SMOKE;s.showRoadResult({success:true,title:'COMPLETE',score:'26,940 PTS'});s.updateResultReturn(5.9);}void 0;`);await capture('race-auto-return');
  await evaluate(`window.__DD_SMOKE.updateResultReturn(.11);void 0;`);assert.equal(await evaluate(`window.__DD_SMOKE.roadResult.active`),false);
  await evaluate(`window.__DD_SMOKE.openPause();void 0;`);await capture('illustrated-pause');
  const art=await evaluate(`new Promise(resolve=>{const img=new Image();img.onload=()=>resolve({loaded:img.naturalWidth,count:document.querySelectorAll('#drive-pause .drive-art').length});img.onerror=()=>resolve({loaded:0});img.src=new URL('ui/touge-navigation.png',document.baseURI).href;})`);
  assert.ok(art.loaded>=1000);assert.equal(art.count,8);await evaluate(`window.__DD_SMOKE.closePause();void 0;`);
  console.log('PASS: opt-in drift HUD, Escape exits a finished race, timed result return and offline generated navigation artwork.');

  // Real streamed soundtrack, independent of the Engine Simulator audio context.
  await evaluate(`{const s=window.__DD_SMOKE;s.startMode(false);s.soloCareer.progress.focus=false;s.placeCar(s.cars[0],0,0,0);s.soundtrack.setPaused(false);window.__DD_MUSIC_CONTEXT=new AudioContext({sampleRate:44100});window.__DD_MUSIC_SOURCE=window.__DD_MUSIC_CONTEXT.createMediaElementSource(s.soundtrack.media);window.__DD_MUSIC_ANALYSER=window.__DD_MUSIC_CONTEXT.createAnalyser();window.__DD_MUSIC_ANALYSER.fftSize=2048;window.__DD_MUSIC_SOURCE.connect(window.__DD_MUSIC_ANALYSER);window.__DD_MUSIC_ANALYSER.connect(window.__DD_MUSIC_CONTEXT.destination);window.__DD_MUSIC_CONTEXT.resume();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyI',bubbles:true}));}void 0;`);
  await menuWait(s=>s.started);assert.equal(await evaluate('window.__DD_SMOKE.musicPopup.active'),true);await evaluate(`document.dispatchEvent(new Event('visibilitychange'));void 0;`);await delay(500);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).context,'suspended','returning focus keeps engine audio paused while the music player is open');await capture('music-player-driving');
  await evaluate(`document.querySelector('[data-music=toggle]').click();void 0;`);assert.equal(await evaluate('window.__DD_SMOKE.soundtrack.snapshot().paused'),true);await evaluate(`document.querySelector('[data-music=toggle]').click();void 0;`);assert.equal(await evaluate('window.__DD_SMOKE.soundtrack.snapshot().paused'),false);
  const played=new Set();
  const checkTrack=async()=>{
    const end=Date.now()+15000;while(await evaluate('window.__DD_SMOKE.soundtrack.media.readyState<2')){if(Date.now()>end)throw new Error('Music did not load: '+JSON.stringify(await evaluate('window.__DD_SMOKE.musicState()')));await delay(100);}
    const track=await evaluate('window.__DD_SMOKE.musicState()');assert.ok(track.track.contexts.includes(track.mode));if(!played.has(track.track.id)){
      await evaluate('window.__DD_SMOKE.soundtrack.seek(8)');let peak=0;const end=Date.now()+10000;while(Date.now()<end){await delay(150);peak=Math.max(peak,await evaluate(`(()=>{const a=window.__DD_MUSIC_ANALYSER,d=new Float32Array(a.fftSize);a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((n,x)=>n+x*x,0)/d.length);})()`));if(peak>.00005)break;}assert.ok(peak>.00005,'supplied track must decode to audible PCM: '+track.track.id);played.add(track.track.id);console.log('SUPPLIED TRACK AUDIBLE',track.track.id,peak);
    }
  };
  for(let i=0;i<5;i++){await checkTrack();await evaluate(`document.querySelector('[data-music=next]').click();void 0;`);}await evaluate(`document.querySelector('[data-music=previous]').click();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyI',bubbles:true}));void 0;`);assert.equal(await evaluate('window.__DD_SMOKE.musicPopup.active'),false);
  await evaluate(`{const s=window.__DD_SMOKE;s.presetCourse('coast');s.soloCareer.options.opponent='ghost';s.startConfiguredRace();s.race.state='run';s.race.tStart=performance.now()-1000;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyI',bubbles:true}));}void 0;`);const musicPauseAt=await evaluate('window.__DD_SMOKE.raceElapsed()');await capture('music-player-race');
  for(let i=0;i<4;i++){await checkTrack();await evaluate(`document.querySelector('[data-music=next]').click();void 0;`);}assert.equal(played.size,7);assert.ok(Math.abs(await evaluate('window.__DD_SMOKE.raceElapsed()')-musicPauseAt)<.02,'music controls freeze the real race deadline');
  await evaluate(`window.__DD_SMOKE.closeMusicPlayer();window.__DD_SMOKE.handleDriveAction('exit');window.__DD_SMOKE.startMode(false);window.__DD_SMOKE.setAtmosphere({phase:.84,seed:123,weather:'clear',remaining:300,wet:0,cloud:0});void 0;`);await capture('automatic-night');const night=await evaluate('window.__DD_SMOKE.atmosphereState()');assert.equal(night.time,'night');assert.equal(night.stars,true);
  await evaluate(`window.__DD_SMOKE.setAtmosphere({phase:.66,seed:123,weather:'rain',remaining:300,wet:1,cloud:1});void 0;`);await capture('automatic-rain');const rain=await evaluate('window.__DD_SMOKE.atmosphereState()');assert.equal(rain.rain,true);assert.deepEqual(rain.grip,night.grip);
  await evaluate(`{const s=window.__DD_SMOKE;s.setAtmosphere({phase:.32,seed:123,weather:'clear',remaining:300,wet:0,cloud:0});s.openCruisePanel('stops');}void 0;`);assert.equal(await evaluate(`!!document.querySelector('#cruise-time,#cruise-rain,#cruise-station,[data-id=weather],[data-id=radio]')`),false);await evaluate(`window.__DD_SMOKE.closeCruisePanel();window.__DD_SMOKE.soundtrack.setPaused(true);window.__DD_MUSIC_CONTEXT.close();window.__DD_SMOKE.openMainMenu();void 0;`);
  console.log('PASS: all seven supplied tracks decode offline; race/drive playlists, I-key controls, pause-safe race clock, automatic lighting/rain and removed hub pickers.');
  await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:640,height:400,deviceScaleFactor:1,mobile:false});
  if(process.env.DD_MENU_REVIEW_ONLY==='1'){assert.deepEqual(errors,[]);app.exit(0);return;}
  if(process.env.DD_SMOKE_RETRY==='1')await evaluate(`window.__DD_FAIL_COUNT=0;const NativeWorker=window.Worker;window.Worker=class{constructor(...args){if(window.__DD_FAIL_COUNT++===0)throw new Error('Simulated worker startup interruption');return new NativeWorker(...args);}};window.__DD_SMOKE.retryLiveEngine();void 0;`);
  await evaluate("window.__DD_SMOKE.openLobbyTuning('advanced');window.__DD_SMOKE.startMode(false);window.__DD_SMOKE.createAnalyser();");
  const audioDeadline=Date.now()+25000;while(!(await evaluate('window.__DD_SMOKE.snapshot().live?.ready'))){if(Date.now()>audioDeadline)throw new Error('Live engine did not recover: '+JSON.stringify(await evaluate('window.__DD_SMOKE.snapshot()')));await delay(250);}
  await delay(1500);let solo=await evaluate('window.__DD_SMOKE.snapshot()');console.log('SOLO',JSON.stringify(solo));
  assert.equal(solo.live?.ready,true);assert.equal(solo.live?.failed,false);assert.equal(solo.context,'running');assert.equal(solo.sampleRate,44100);if(process.env.DD_SMOKE_LOW_POWER==='1')assert.ok(solo.live.quality>=1);assert.equal(solo.cars[0].wheels,4);assert.match(solo.cars[0].model,/approved blueprint/);assert.equal(solo.cars[0].recordedLayers,null);
  if(process.env.DD_SMOKE_RETRY==='1')assert.ok((await evaluate('window.__DD_FAIL_COUNT'))>=2,'a new real worker should start after the injected failure');
  const audible=async(slot)=>{
    await evaluate(`window.__DD_SMOKE.createAnalyser(${slot})`);
    const until=Date.now()+10000;let warm=0;while(Date.now()<until&&warm<3){await delay(150);warm=(await evaluate('window.__DD_SMOKE.measure()'))>.0001?warm+1:0;}if(warm<3)console.log('AUDIO START DIAGNOSTIC',JSON.stringify(await evaluate('window.__DD_SMOKE.snapshot()')));
    let sounding=0;for(let i=0;i<12;i++){await delay(150);if((await evaluate('window.__DD_SMOKE.measure()'))>.0001)sounding++;}
    assert.ok(sounding>=8,`player ${slot+1} needs sustained audible live output (${sounding}/12 samples)`);
  };
  await audible(0);
  await evaluate('window.__DD_SMOKE.limiterHold(true)');const limiter=[];
  // Advance the actual fixed-step drivetrain and live audio independently of
  // software-GPU redraws. Assertions still require real ignition cuts and RPM
  // recovery; an emulated frame rate must not determine simulation coverage.
  try{const until=Date.now()+30000;while(Date.now()<until){await delay(90);limiter.push(await evaluate('window.__DD_SMOKE.limiterTick()'));const b=limiter.filter(s=>s.serial>0);if(b.length>8&&b.at(-1).serial>=6&&Math.max(...b.map(s=>s.rpm))-Math.min(...b.map(s=>s.rpm))>100)break;}}finally{await evaluate('window.__DD_SMOKE.limiterHold(false)');}
  const bouncing=limiter.filter(s=>s.serial>0),range=Math.max(...bouncing.map(s=>s.rpm))-Math.min(...bouncing.map(s=>s.rpm));assert.ok(bouncing.length>8&&bouncing.at(-1).serial>=4&&range>100,JSON.stringify({limiter,range}));console.log('PHYSICAL LIVE LIMITER',JSON.stringify({cuts:bouncing.at(-1).serial,rpmRange:range}));await audible(0);
  assert.equal(await evaluate(`document.getElementById('tune').parentNode===document.body&&document.getElementById('tune').style.display==='none'`),true,'driving detaches the docked garage panel');
  await evaluate(`{const s=window.__DD_SMOKE,at=s.garageEntry();s.placeCar(s.cars[0],at.x,at.z,0);s.openWorldGarage('setups');}void 0;`);
  assert.equal(await evaluate(`document.getElementById('setup-street').getClientRects().length>0`),true,'the drive-in workshop remains available after leaving advanced tuning');
  await evaluate(`window.__DD_SMOKE.closeWorldGarage();void 0;`);
  assert.equal(await evaluate(`document.getElementById('tune').style.display`),'none');
  await evaluate('window.__DD_SMOKE.startMode(true)');await delay(5000);
  const split=await evaluate('window.__DD_SMOKE.snapshot()');console.log('SPLIT',JSON.stringify(split));assert.equal(split.split,true);assert.equal(split.live?.ready,true);assert.equal(split.live?.failed,false);assert.equal(split.cars.length,2);assert.ok(split.cars.every(c=>c.audio));assert.equal(split.cars[0].detail,false);assert.ok(split.cars.every(c=>c.recordedLayers===null));
  const soloSave=await evaluate('JSON.stringify(window.__DD_SMOKE.upgradeGarage.solo)');
  for(const slot of [0,1]){
    const positions=await evaluate(`(()=>{const s=window.__DD_SMOKE,at=s.garageEntry();s.placeCar(s.cars[${1-slot}],at.x+100,at.z+100,0);s.placeCar(s.cars[${slot}],at.x,at.z,0);const positions=s.cars.map(c=>({x:c.x,z:c.z}));s.interactCareer();return positions;})()`);
    await menuWait(s=>s.worldGarage.active&&s.showroom.canvasHost==='garage-car-stage');assert.equal(await evaluate(`document.getElementById('lobby-slot').value`),String(slot));await evaluate(`window.__DD_SMOKE.closeWorldGarage();void 0;`);
    assert.equal(await evaluate('JSON.stringify(window.__DD_SMOKE.upgradeGarage.solo)'),soloSave);assert.equal(await evaluate(`window.__DD_SMOKE.cars.every((c,i)=>Math.hypot(c.x-${JSON.stringify(positions)}[i].x,c.z-${JSON.stringify(positions)}[i].z)<2)`),true);
  }console.log('PASS: both split-screen drivers can use the world garage without changing solo progression.');
  await evaluate(`window.__DD_SMOKE.replaceVehicle(0,'fd');window.__DD_SMOKE.replaceVehicle(1,'r34');void 0;`);
  const models=await evaluate('window.__DD_SMOKE.snapshot()');console.log('APPROVED CARS',JSON.stringify(models));
  assert.match(models.cars[0].model,/RX-7 FD approved/);assert.match(models.cars[1].model,/Skyline R32 GT-R approved V2/);assert.ok(models.cars.every(c=>c.detail===false&&c.wheels===4));
  for(const voice of ['JZ2Tour','JZStroker','BigSix']){
    // Exercise the actual tuning selector, not just a test-only runtime path.
    await evaluate(`{const selector=document.getElementById('teng');selector.value='${voice}';selector.dispatchEvent(new Event('change'));}void 0;`);
    await delay(700);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).engine,voice);
    await audible(0);await audible(1);console.log('LIVE VOICE BOTH PLAYERS',voice);
  }
  await evaluate(`window.__DD_SMOKE.selectEngine('JZ2Tour');void 0;`);
  await evaluate('window.__DD_SMOKE.openMainMenu()');await delay(300);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).context,'suspended');
  await evaluate('window.__DD_SMOKE.startMode(false)');await delay(1500);const resumed=await evaluate('window.__DD_SMOKE.snapshot()');assert.equal(resumed.live.ready,true);assert.equal(resumed.live.failed,false);assert.equal(resumed.cars.length,1);
  // Exercise the real DOM and game loop with standard-layout virtual devices.
  // Hardware/driver compatibility still needs a connected physical pad.
  win.focus();win.webContents.focus();
  await evaluate(`window.__DD_PADS=[];Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>window.__DD_PADS});window.__DD_PAD={index:3,id:'Smoke standard controller',mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};window.__DD_PADS[3]=window.__DD_PAD;void 0;`);
  const waitController=async(check,label)=>{const end=Date.now()+20000;while(true){const value=await evaluate('window.__DD_SMOKE.snapshot()');if(check(value))return value;if(Date.now()>end)throw new Error(label+': '+JSON.stringify(value));await delay(200);}};
  await waitController(s=>s.controllers[0]?.armed,'Controller did not arm at neutral');
  await evaluate(`window.__DD_PAD.axes[0]=.5;window.__DD_PAD.buttons[7]={value:.8,pressed:true};void 0;`);await delay(600);
  let driven=await waitController(s=>s.cars[0].throttle>.7&&s.cars[0].steer<-.4,'Analog controls did not reach the car');console.log('CONTROLLER ANALOG',JSON.stringify(driven));
  await evaluate(`window.__DD_PADS=[];void 0;`);
  await waitController(s=>s.controllers[0]===null&&s.cars[0].throttle===0,'Disconnected pad did not release on the next input update');
  await evaluate(`window.__DD_PAD.axes[0]=0;window.__DD_PAD.buttons[7]={value:0,pressed:false};window.__DD_PADS[3]=window.__DD_PAD;void 0;`);
  await waitController(s=>s.controllers[0]?.armed,'Reconnected controller did not arm at neutral');
  const padButton=async(i)=>{await evaluate(`window.__DD_PAD.buttons[${i}]={value:1,pressed:true};void 0;`);await waitController(s=>s.controllers[0]?.held[i]===true,'Button press was not polled');await evaluate(`window.__DD_PAD.buttons[${i}]={value:0,pressed:false};void 0;`);await waitController(s=>s.controllers[0]?.held[i]===false,'Button release was not polled');};
  await padButton(13);assert.equal(await evaluate('window.__DD_SMOKE.musicPopup.active'),true);await padButton(1);assert.equal(await evaluate('window.__DD_SMOKE.musicPopup.active'),false);
  await padButton(9);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).paused,true);await padButton(1);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).paused,false);await evaluate('window.__DD_SMOKE.openMainMenu()');
  await evaluate(`window.__DD_SMOKE.showMenuPage('home');document.getElementById('menu-progress').focus();void 0;`);await padButton(0);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).menuPage,'progress');await capture('career-progress-controller');await padButton(1);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).menuPage,'home');
  await evaluate(`document.getElementById('menu-solo').focus();void 0;`);await padButton(0);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).menuPage,'setup');
  await evaluate(`document.getElementById('garage-nav-advanced').focus();void 0;`);await padButton(0);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).garagePage,'advanced');
  await padButton(1);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).garagePage,'overview');assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).menuPage,'setup');
  await evaluate(`document.querySelector('[data-lobby=launch]').focus();void 0;`);await padButton(0);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).started,true);
  await evaluate(`window.__DD_SMOKE.playCareerScene('prologue',()=>{},true);void 0;`);await waitController(s=>s.story.active&&s.controllers[0]?.armed,'Story controller did not arm');
  const line=(await evaluate('window.__DD_SMOKE.snapshot()')).story.index;await padButton(0);assert.equal((await evaluate('window.__DD_SMOKE.snapshot()')).story.index,line+1);
  await evaluate(`window.__DD_PAD.buttons[1]={value:1,pressed:true};void 0;`);await waitController(s=>!s.story.active,'B did not return from dialogue');await evaluate(`window.__DD_PAD.buttons[1]={value:0,pressed:false};void 0;`);await waitController(s=>s.controllers[0]?.armed,'Controller did not re-arm after dialogue');
  console.log('PASS: controller A advances portrait dialogue and B returns safely to driving.');
  console.log('PASS: standard controller analog input, disconnect safety, pause and menu launch.');
  assert.deepEqual(errors,[]);console.log('PASS: offline Electron model, live WASM, AudioWorklet, audible output and split-screen smoke test.');app.exit(0);
})().catch(error=>{console.error(error);app.exit(1);});
