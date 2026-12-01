/* Event-driven workshop. No polling, rendering loop or per-physics-step saves. */
export function createUpgradeGarage({core:U,document,storage,tune:P,profiles,presets,getContext,getCareer,toast,onChanged}){
 const keys={solo:'dd-workshop-v1',split:'dd-workshop-split-v1',archive:'dd-workshop-legacy-v1'};
 let sandboxFresh=false,bound=false,ready=false,two=false,solo,sandbox,mode='drift',track='engine',viewTier=1,hardware=null,pending=null,error='';
 const read=key=>{try{return JSON.parse(storage.getItem(key)||'null');}catch{return null;}};
 const current=()=>two?sandbox:solo,engine=()=>profiles[P.engine]?P.engine:'JZ2Tour';
 const notify=message=>{error=message;toast?.(message);};
 const slot=(id=engine())=>id+'@'+(getContext().carId||'s14'),savedTune=(state,id=engine(),style=mode)=>state.tunes[slot(id)]?.[style]||state.tunes[id]?.[style];
 const mass=()=>getContext().mass||1250;
 function bounds(state=current(),id=engine(),style=mode){return U.hardware(state,id,style,profiles[id],mass(),two);}
 function commit(next){try{storage.setItem(two?keys.split:keys.solo,JSON.stringify(next));}catch{notify('Workshop could not save. Free storage, then use Retry save.');return false;}if(two)sandbox=next;else solo=next;error='';return true;}
 function saveCurrent(){if(!ready)return true;if(pending){notify('Retry the pending XP save before changing hardware.');return false;}const next=U.saveTune(current(),slot(),mode,P);next.engine=engine();next.mode=mode;return commit(next);}
 function apply(values={}){Object.assign(P,values);hardware=bounds();Object.assign(P,U.constrain(P,hardware,profiles[engine()]));P.setupMode=mode;return hardware;}
 function init(legacyEngineTunes={},existingTune=false){
  const raw=read(keys.solo),career=getCareer(),credit=Object.values(career.results||{}).reduce((n,r)=>n+Math.min(999,r.wins||0)*100,0);
  solo=raw?.version===1?U.normalize(raw):U.create(credit);if(!raw?.version){solo.mode=P.handling==='street'?'street':'drift';solo.engine=engine();if(existingTune&&!read(keys.archive))try{storage.setItem(keys.archive,JSON.stringify({tune:{...P},engines:legacyEngineTunes}));}catch{notify('Previous tune could not be archived. Free storage before changing parts.');}}
  const oldSplit=read(keys.split);sandboxFresh=!oldSplit?.version;sandbox=oldSplit?.version===1?U.normalize(oldSplit):U.normalize({...solo,earned:100000});sandbox.earned=100000;
  for(const id of U.engines){sandbox.engines[id].owned=[5,5,5];if(!oldSplit)sandbox.engines[id].fitted=[5,5,5];}
  sandbox.street.owned=sandbox.drift.owned=[5,5,5];sandbox=U.normalize(sandbox);
  if(!raw?.version&&existingTune)solo.legacy={engine:engine(),tune:U.cleanTune(P),engines:legacyEngineTunes};
  const initial={...P};mode=solo.mode;P.engine=solo.engine;Object.assign(P,profiles[engine()].tune,savedTune(solo)||(initial.engine===P.engine?U.cleanTune(initial):{}));P.handling=mode;
  if(!existingTune&&!savedTune(solo))Object.assign(P,presets[mode]);ready=true;apply();saveCurrent();const host=document.getElementById('workshop-parts');if(!bound){host.addEventListener('click',event=>{const button=event.target.closest?.('[data-workshop]')||event.target,action=button.dataset?.workshop;if(!action)return;
   if(action==='track'&&U.tracks.includes(button.dataset.track)){track=button.dataset.track;viewTier=Math.min(5,Math.min(...U.parts(current(),track,engine()).fitted)+1);render();}
   if(action==='tier'&&Number.isInteger(Number(button.dataset.tier))&&Number(button.dataset.tier)>=0&&Number(button.dataset.tier)<=5){viewTier=Number(button.dataset.tier);render();}
   if(action==='fit')fit(track,viewTier,button.dataset.component==='all'?null:Number(button.dataset.component));
   if(action==='retry')retry();if(action==='save'){if(saveCurrent())toast?.('Current '+mode+' tune saved.');render();}if(action==='restore')restore();if(action==='archive')restoreArchive();
  });bound=true;}render();
 }
 function activate(style,restoreSaved=true){if(!['street','drift'].includes(style))return false;if(!ready){Object.assign(P,presets[style],{handling:style});return true;}if(!saveCurrent())return false;
  const state=current(),saved=savedTune(state,engine(),style),recommended=U.recommended(state,engine(),style,profiles[engine()],presets[style],mass());mode=style;
  apply(restoreSaved&&saved?saved:recommended.handling);P.handling=style;saveCurrent();return true;
 }
 function engineChanged(name,build='saved'){if(!ready)return true;const saved=savedTune(current(),name);if(build==='saved'&&saved)Object.assign(P,saved);apply();return saveCurrent();}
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
  if(!commit(next)){render();return false;}mode=style;Object.assign(P,candidate);hardware=rec.hw;toast?.(two?'Hardware fitted · shared split-screen tune':'Hardware fitted · '+result.cost+' XP');onChanged();return true;
 }
 function credit(receipt,amount){if(!ready||two)return false;const result=U.award(pending||current(),receipt,amount);if(!result.ok)return false;
  if(!commit(result.state)){pending=result.state;return false;}pending=null;toast?.('+'+amount+' XP · '+current().xp+' available');return true;
 }
 function visit(id){if(two||(pending||current()).visits.includes(id))return false;const next=U.award(pending||current(),'visit:'+id,25);if(!next.ok)return false;next.state.visits.push(id);if(!commit(next.state)){pending=next.state;return false;}pending=null;toast?.('+25 XP · new destination');return true;}
 function retry(){if(!pending){if(saveCurrent())toast?.('Workshop saved.');render();return !error;}const next=U.saveTune(pending,slot(),mode,P);if(!commit(next)){render();return false;}pending=null;toast?.('Pending XP saved.');render();return true;}
 function restore(){const saved=savedTune(current());if(!saved){notify('No saved tune for this setup yet.');return false;}apply(saved);P.handling=mode;onChanged();return true;}
 function restoreArchive(){const archive=read(keys.archive)||current().legacy,saved=archive?.engine===engine()?archive.tune:archive?.tune?.engine===engine()?archive.tune:archive?.engines?.[engine()];if(!saved){notify('Choose the engine used by your archived tune first.');return false;}apply(U.cleanTune(saved));P.handling=mode;saveCurrent();toast?.('Archived tune restored within installed hardware limits.');onChanged();return true;}
 function render(){if(!ready)return;hardware=bounds();const state=current(),id=engine(),parts=U.parts(state,track,id),q=U.quote(state,track,id,viewTier,null,two),names=track==='engine'?U.engineNames:U.setupNames;
  const preview=U.normalize(state);U.parts(preview,track,id).fitted=[viewTier,viewTier,viewTier];const rec=U.recommended(preview,id,track==='engine'?mode:track,profiles[id],presets[track==='engine'?mode:track],mass()),disabled=!canFit()||!!pending;
  const focusId=document.activeElement?.id;let buttonIndex=0;const button=(text,action,attrs='',off=false)=>'<button type="button" id="upgrade-btn-'+(buttonIndex++)+'" data-workshop="'+action+'" '+attrs+(off?' disabled':'')+'>'+text+'</button>';
  const owned=(c)=>U.quote(state,track,id,viewTier,c,two);
  document.getElementById('workshop-parts').innerHTML='<section class="workshop-upgrades" aria-label="Hardware upgrades"><div class="upgrade-balance"><strong>'+(two?'SPLIT SCREEN · HARDWARE UNLOCKED':state.xp+' XP AVAILABLE')+'</strong><small>'+(two?'Both drivers share the session build. Solo purchases stay separate.':state.earned+' lifetime XP · race wins 100 · career clears 200 + first-clear bonus')+'</small></div><div class="upgrade-tabs">'+U.tracks.map(t=>button(t==='engine'?'ENGINE':t==='street'?'STREET':'DRIFT','track','data-track="'+t+'" aria-pressed="'+(track===t)+'"')).join('')+'</div><p>Fitted: '+parts.fitted.map((n,c)=>U.components[track][c]+' T'+n).join(' · ')+'</p><div class="upgrade-tiers">'+names.map((n,t)=>button(t+' · '+n,'tier','data-tier="'+t+'" aria-pressed="'+(viewTier===t)+'"')).join('')+'</div><h4>'+names[viewTier]+' · '+(track==='engine'?'engine hardware':track+' setup')+'</h4><p class="upgrade-preview">'+(track==='engine'?'Potential ≤ '+Math.round(rec.hw.capacity)+' hp · rev limit ≤ '+rec.hw.redline+' rpm':'Preset: '+rec.handling.steer+'° steering · '+Math.round((rec.handling.gripF/(track==='street'?1.2:1.08)-1)*100)+'% front bite · '+Math.round(rec.handling.serviceBrake)+' Nm rear service brake')+'</p>'+U.components[track].map((name,c)=>{const part=owned(c);return '<div class="upgrade-part"><span>'+name+'<small>Owned T'+parts.owned[c]+' · fitted T'+parts.fitted[c]+'</small></span>'+button(parts.fitted[c]===viewTier?'FITTED':part.cost?'BUY & FIT · '+part.cost+' XP':'FIT FREE','fit','data-component="'+c+'"',disabled||!part.ok||parts.fitted[c]===viewTier)+'</div>';}).join('')+button(q.cost?'BUY & FIT KIT · '+q.cost+' XP':'FIT COMPLETE KIT','fit','data-component="all"',disabled||!q.ok||parts.fitted.every(t=>t===viewTier))+'<p>'+(!q.unlocked||!q.affordable?q.message:'Fitting applies recommended values for those parts; your other setup is preserved.')+'</p><p>Installed engine ceiling: '+Math.round(hardware.capacity)+' hp · limited by '+hardware.limiter+'.<br>Street rewards braking and clean exits. Drift rewards angle, transitions and slide control. Assists stay freely adjustable.</p>'+button('SAVE CURRENT TUNE','save')+button('RESTORE SAVED TUNE','restore')+((read(keys.archive)||state.legacy)?button('RESTORE ARCHIVED TUNE','archive'):'')+(error||pending?'<p role="alert">'+(pending?'XP save pending. ':'')+error+'</p>'+button('RETRY SAVE','retry'):'')+(!canFit()?'<p>Stop below 11 km/h and finish or exit the race to fit parts.</p>':'')+'</section>';
  if(focusId?.startsWith('upgrade-btn-')){const old=document.getElementById(focusId),host=document.getElementById('workshop-parts'),target=old&&!old.disabled?old:host.querySelector?.('button[data-workshop=fit]:not(:disabled)')||host.querySelector?.('button:not(:disabled)');target?.focus?.({preventScroll:true});}
 }
 return {init,apply,activate,engineChanged,switchContext,fit,credit,visit,retry,restore,saveCurrent,render,bounds,get ready(){return ready;},get mode(){return mode;},get state(){return current();},get solo(){return solo;},get sandbox(){return sandbox;},get pending(){return pending;},get error(){return error;}};
}
