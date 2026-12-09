import {workshopIcon} from './garage-menu.js';
/* Event-driven workshop. No polling, rendering loop or per-physics-step saves. */
export function createUpgradeGarage({core:U,document,storage,tune:P,profiles,presets,getContext,getCareer,toast,onChanged,onRendered}){
 const keys={solo:'dd-workshop-v3',split:'dd-workshop-split-v3',archive:'dd-workshop-legacy-v1'};
 let sandboxFresh=false,bound=false,ready=false,two=false,solo,sandbox,mode='drift',track='engine',viewTier=1,view='kits',hardware=null,pending=null,error='';
 const read=key=>{try{return JSON.parse(storage.getItem(key)||'null');}catch{return null;}};
 const current=()=>two?sandbox:solo,engine=()=>profiles[P.engine]?P.engine:'JZ2Tour';
 const notify=message=>{error=message;toast?.(message);};
 const slot=(id=engine())=>id+'@'+(getContext().carId||'s14'),savedTune=(state,id=engine(),style=mode)=>state.tunes[slot(id)]?.[style]||state.tunes[id]?.[style];
 const mass=()=>getContext().mass||1250;
 function bounds(state=current(),id=engine(),style=mode){return U.hardware(state,id,style,profiles[id],mass(),two);}
 function commit(next){try{storage.setItem(two?keys.split:keys.solo,JSON.stringify(next));}catch{notify('Workshop could not save. Free storage, then use Retry save.');return false;}if(two)sandbox=next;else solo=next;error='';return true;}
 function saveCurrent(){if(!ready)return true;if(pending){notify('Retry the pending XP save before changing hardware.');return false;}const next=U.saveTune(current(),slot(),mode,P,two);next.engine=engine();next.mode=mode;return commit(next);}
 function apply(values={}){Object.assign(P,values);hardware=bounds();Object.assign(P,U.constrain(P,hardware,profiles[engine()]));P.setupMode=mode;return hardware;}
 function init(legacyEngineTunes={},existingTune=false){
  const raw=read(keys.solo)||read('dd-workshop-v2')||read('dd-workshop-v1');
  solo=raw?.version?U.normalize(raw):U.create();solo.story=solo.story||getCareer();
  if(!raw?.version){solo.mode=P.handling==='street'?'street':'drift';solo.engine=engine();if(existingTune&&!read(keys.archive))try{storage.setItem(keys.archive,JSON.stringify({tune:{...P},engines:legacyEngineTunes}));}catch{notify('Previous tune could not be archived. Free storage before changing parts.');}}
  const oldSplit=read(keys.split)||read('dd-workshop-split-v2')||read('dd-workshop-split-v1');sandboxFresh=!oldSplit?.version;sandbox=oldSplit?.version?U.normalize(oldSplit,true):U.normalize({...solo,earned:100000},true);sandbox.earned=100000;
  for(const id of U.engines){sandbox.legacyUnlocks.engines[id]=[5,5,5];sandbox.engines[id].owned=[5,5,5];if(!oldSplit)sandbox.engines[id].fitted=[0,0,0];}
  for(const t of ['street','drift']){sandbox.legacyUnlocks[t]=[5,5,5];sandbox[t].owned=[5,5,5];}sandbox=U.normalize(sandbox,true);
  if(!raw?.version&&existingTune)solo.legacy={engine:engine(),tune:U.cleanTune(P),engines:legacyEngineTunes};
  if(!U.engineAvailable(solo,solo.engine))solo.engine='JZ2Tour';if(!U.setupAvailable(solo,solo.mode))solo.mode='street';
  const initial={...P};mode=solo.mode;P.engine=solo.engine;Object.assign(P,profiles[engine()].tune,savedTune(solo)||(initial.engine===P.engine?U.cleanTune(initial):{}));P.handling=mode;
  if(!savedTune(solo)&&(!existingTune||initial.handling!==mode))Object.assign(P,presets[mode]);ready=true;apply();saveCurrent();const host=document.getElementById('workshop-parts');if(!bound){host.addEventListener('click',event=>{const button=event.target.closest?.('[data-workshop]')||event.target,action=button.dataset?.workshop;if(!action)return;
   if(action==='view'&&['kits','parts','engine'].includes(button.dataset.view)){view=button.dataset.view;render();}
   if(action==='track'&&U.tracks.includes(button.dataset.track)){track=button.dataset.track;viewTier=Math.min(5,Math.min(...U.parts(current(),track,engine()).fitted)+1);toast?.((track==='engine'?'Engine':track==='street'?'Street':'Drift')+' hardware preview · choose a tier to fit');render();}
   if(action==='tier'&&Number.isInteger(Number(button.dataset.tier))&&Number(button.dataset.tier)>=0&&Number(button.dataset.tier)<=5){viewTier=Number(button.dataset.tier);toast?.((track==='engine'?U.engineNames:U.setupNames)[viewTier]+' preview · '+U.quote(current(),track,engine(),viewTier,null,two).message);render();}
   if(action==='fit')fit(track,viewTier,button.dataset.component==='all'?null:Number(button.dataset.component));
   if(action==='retry')retry();if(action==='save'){if(saveCurrent())toast?.('Current '+mode+' tune saved.');render();}if(action==='restore')restore();if(action==='archive')restoreArchive();
  });bound=true;}render();
 }
 function activate(style,restoreSaved=true){if(!['street','drift'].includes(style))return false;if(ready&&!two&&!U.setupAvailable(solo,style)){notify('Drift setup unlocks after Workshop Shakedown at driver level 2.');return false;}if(!ready){Object.assign(P,presets[style],{handling:style});return true;}if(!saveCurrent())return false;
  const previous={...P},previousMode=mode,state=current(),saved=savedTune(state,engine(),style),recommended=U.recommended(state,engine(),style,profiles[engine()],presets[style],mass());mode=style;
  apply(restoreSaved&&saved?saved:recommended.handling);P.handling=style;if(!saveCurrent()){mode=previousMode;Object.assign(P,previous);return false;}return true;
 }
 function engineChanged(name,build='saved'){if(!ready)return true;if(!two&&!U.engineAvailable(solo,name)){notify('Engine locked · driver level '+U.engineLevels[name]+' and its story milestone required.');return false;}const saved=savedTune(current(),name);if(build==='saved'&&saved)Object.assign(P,saved);apply();return saveCurrent();}
 function switchContext(on){if(!ready||on===two)return true;if(!saveCurrent())return false;const previous={...P};if(on&&sandboxFresh){sandbox.mode=mode;sandbox.engine=engine();sandbox.street.fitted=solo.street.fitted.slice();sandbox.drift.fitted=solo.drift.fitted.slice();sandbox.tunes[slot()]??={};sandbox.tunes[slot()][mode]=U.cleanTune(P);sandboxFresh=false;}two=on;pending=null;const state=current();mode=state.mode;
  P.engine=state.engine;Object.assign(P,profiles[engine()].tune,savedTune(state)||U.cleanTune(previous));P.handling=mode;apply();return true;
 }
 function canFit(){const c=getContext();return !c.raceActive&&(!c.started||c.speed<3);}
 function fit(which,tier,component=null){if(pending){notify('Retry the pending XP save first.');render();return false;}if(!canFit()){notify('Finish or exit the race, then stop to fit hardware.');return false;}
  const old=current(),result=U.fit(old,which,engine(),tier,component,two);if(!result.ok){notify(result.message);render();return false;}
  const next=result.state,style=which==='engine'?mode:which,id=engine(),rec=U.recommended(next,id,style,profiles[id],presets[style],mass()),candidate={...P};
  if(style!==mode)Object.assign(candidate,savedTune(next,id,style)||rec.handling);
  const pick=names=>{for(const k of names)candidate[k]=rec.handling[k];};
  if(which==='engine')Object.assign(candidate,rec.engine);
  else{if(component===null||component===0)pick(['gripF','gripR']);if(component===null||component===1){pick(['steer','cgHeight','suspensionResponse','steerResponse']);candidate.mass=rec.hw.bounds.mass[0];}if(component===null||component===2)pick(['hbrake','clutchKick','diffLock','serviceBrake']);}
  Object.assign(candidate,U.constrain(candidate,rec.hw,profiles[id]),{handling:style});next.tunes[slot(id)]??={};next.tunes[slot(id)][mode]=U.cleanTune(P);next.tunes[slot(id)][style]=U.cleanTune(candidate);next.mode=style;next.engine=id;
  if(!commit(next)){render();return false;}mode=style;Object.assign(P,candidate);hardware=rec.hw;toast?.((which==='engine'?U.engineNames:U.setupNames)[tier]+' '+(component===null?'kit':U.components[which][component])+' fitted · '+Math.round(rec.hw.capacity)+' hp ceiling'+(two?' · shared tune':' · XP unchanged'));onChanged();return true;
 }
 function credit(receipt,amount){if(!ready||two)return false;const result=U.award(pending||current(),receipt,amount);if(!result.ok)return false;
  if(!commit(result.state)){pending=result.state;return false;}pending=null;toast?.('+'+amount+' Driver XP · '+U.rank(current()).name);return true;
 }
 function saveStory(progress,event=null){if(!ready||two)return false;let next=U.normalize(pending||solo);
  if(event){const before=event.job?next.story?.jobs?.[event.id]?.wins||0:next.story?.results?.[event.id]?.complete?1:0,after=event.job?progress.jobs?.[event.id]?.wins||0:progress.results?.[event.id]?.complete?1:0;if(after>before){const reward=U.award(next,event.job?'job:'+event.id+':'+after:'story:'+event.id,event.xp);if(reward.ok)next=reward.state;}}
  next.story=JSON.parse(JSON.stringify(progress));next=U.normalize(next);if(!commit(next))return false;pending=null;return true;
 }
 function beginStory(starterMass=1250){if(!ready||two||pending)return false;if(solo.story?.started)return true;
  try{if(!read('dd-workshop-pre-story-v1'))storage.setItem('dd-workshop-pre-story-v1',JSON.stringify(solo));}catch{notify('Could not preserve the previous build. Free storage and try again.');return false;}
  const next=U.normalize(solo);next.story=getCareer();next.story.started=true;next.mode='street';next.engine='JZ2Tour';for(const part of [...Object.values(next.engines),next.street,next.drift])part.fitted=[0,0,0];
  const tune={...profiles.JZ2Tour.tune,...presets.street,mass:starterMass};next.tunes['JZ2Tour@s14']={street:U.cleanTune(tune),drift:U.cleanTune({...profiles.JZ2Tour.tune,...presets.drift,mass:starterMass})};if(!commit(next))return false;mode='street';P.engine='JZ2Tour';hardware=U.hardware(next,'JZ2Tour',mode,profiles.JZ2Tour,starterMass);Object.assign(P,U.constrain(tune,hardware,profiles.JZ2Tour),{setupMode:mode,handling:mode});return true;
 }
 function visit(id){if(two||(pending||current()).visits.includes(id))return false;const next=U.award(pending||current(),'visit:'+id,25);if(!next.ok)return false;next.state.visits.push(id);if(!commit(next.state)){pending=next.state;return false;}pending=null;toast?.('+25 XP · new destination');return true;}
 function retry(){if(!pending){if(saveCurrent())toast?.('Workshop saved.');render();return !error;}const next=U.saveTune(pending,slot(),mode,P,two);if(!commit(next)){render();return false;}pending=null;toast?.('Pending XP saved.');render();return true;}
 function restore(){const saved=savedTune(current());if(!saved){notify('No saved tune for this setup yet.');return false;}apply(saved);P.handling=mode;toast?.('Saved '+mode+' tune restored');onChanged();return true;}
 function restoreArchive(){const previous=read('dd-workshop-pre-story-v1'),previousTune=previous&&savedTune(previous),archive=read(keys.archive)||current().legacy,saved=previousTune||(archive?.engine===engine()?archive.tune:archive?.tune?.engine===engine()?archive.tune:archive?.engines?.[engine()]);if(!saved){notify('Choose the engine and Street/Drift setup used by your archived tune first.');return false;}apply(U.cleanTune(saved));P.handling=mode;saveCurrent();toast?.('Archived tune restored within installed hardware limits.');onChanged();return true;}
 function render(){if(!ready)return;hardware=bounds();const state=current(),id=engine(),parts=U.parts(state,track,id),q=U.quote(state,track,id,viewTier,null,two),names=track==='engine'?U.engineNames:U.setupNames;
  const preview=U.normalize(state,two);U.parts(preview,track,id).fitted=[viewTier,viewTier,viewTier];const rec=U.recommended(preview,id,track==='engine'?mode:track,profiles[id],presets[track==='engine'?mode:track],mass()),disabled=!canFit()||!!pending;
  const focusId=document.activeElement?.id;let buttonIndex=0;const button=(text,action,attrs='',off=false)=>'<button type="button" id="upgrade-btn-'+(buttonIndex++)+'" data-workshop="'+action+'" '+attrs+(off?' disabled':'')+'>'+text+'</button>';
  const owned=(c)=>U.quote(state,track,id,viewTier,c,two);
  document.getElementById('workshop-parts').innerHTML='<section class="workshop-upgrades" data-view="'+view+'" aria-label="Hardware upgrades"><nav class="upgrade-view-tabs" aria-label="Upgrade pages">'+[['kits','Kits','upgrades'],['parts','Parts','chassis'],['engine','Engine','engine']].map(([v,label,art])=>button(workshopIcon(art)+'<span>'+label+'</span>','view','data-view="'+v+'" aria-pressed="'+(view===v)+'"')).join('')+'</nav><div class="upgrade-balance"><strong>'+(two?'ALL HARDWARE UNLOCKED':'LEVEL '+U.rank(state).level+' · '+state.earned+' XP')+'</strong></div><div class="upgrade-tabs">'+U.tracks.map(t=>button(workshopIcon(t)+(t==='engine'?'ENGINE':t==='street'?'STREET':'DRIFT'),'track','data-track="'+t+'" aria-pressed="'+(track===t)+'"')).join('')+'</div><div class="upgrade-kits"><div class="upgrade-tiers">'+names.map((n,t)=>button(t+' · '+n,'tier','data-tier="'+t+'" aria-pressed="'+(viewTier===t)+'"')).join('')+'</div><h4>'+names[viewTier]+' · '+track+'</h4><p class="upgrade-preview">'+(track==='engine'?'Up to '+Math.round(rec.hw.capacity)+' hp · '+rec.hw.redline+' rpm':rec.handling.steer+'° steering · '+(track==='street'?'grip & braking':'angle & slide control'))+'</p>'+button(parts.fitted.every(t=>t===viewTier)?'✓ KIT FITTED':q.ok?'FIT COMPLETE KIT':'HARDWARE LOCKED','fit','data-component="all"',disabled||!q.ok||parts.fitted.every(t=>t===viewTier))+'</div><div class="upgrade-components"><h4>'+names[viewTier]+' · individual parts</h4>'+U.components[track].map((name,c)=>{const part=owned(c);return '<div class="upgrade-part"><span>'+name+'<small>Fitted: '+names[parts.fitted[c]]+'</small></span>'+button(parts.fitted[c]===viewTier?'✓ FITTED':part.ok?'FIT FREE':'LOCKED','fit','data-component="'+c+'"',disabled||!part.ok||parts.fitted[c]===viewTier)+'</div>';}).join('')+'</div><p class="upgrade-requirement">'+(!q.unlocked||!q.affordable?q.message:'Unlocked · free to fit · XP is never spent')+'</p><p class="installed-limit">Fitted engine: '+Math.round(hardware.capacity)+' hp ceiling</p>'+(error||pending?'<p role="alert">'+(pending?'XP save pending. ':'')+error+'</p>'+button('RETRY SAVE','retry'):'')+(!canFit()?'<p role="alert">Stop and exit the race to fit parts.</p>':'')+'</section>';
  const selector=document.getElementById('teng')?.closest?.('label');if(selector)selector.hidden=view!=='engine';onRendered?.();
  if(focusId?.startsWith('upgrade-btn-')){const old=document.getElementById(focusId),host=document.getElementById('workshop-parts'),visible=el=>el&&!el.disabled&&(!el.getClientRects||el.getClientRects().length),buttons=[...(host.querySelectorAll?.('button:not(:disabled)')||[])],target=visible(old)?old:buttons.find(b=>b.dataset.workshop==='fit'&&visible(b))||buttons.find(b=>b.dataset.partsStep==='1'&&visible(b))||buttons.find(visible);target?.focus?.({preventScroll:true});}
 }
 return {canUseEngine:id=>two||U.engineAvailable(solo,id),canUseSetup:style=>two||U.setupAvailable(solo,style),saveStory,beginStory,restoreArchive,init,apply,activate,engineChanged,switchContext,fit,credit,visit,retry,restore,saveCurrent,render,bounds,get ready(){return ready;},get mode(){return mode;},get state(){return current();},get solo(){return solo;},get sandbox(){return sandbox;},get pending(){return pending;},get error(){return error;}};
}
