/* Hardware, progression and tuning rules. Pure data; no rendering or frame loop. */
(function(root){'use strict';
 const engineNames=['Base','Street','Sport','Touge','Competition','Ultimate'];
 const setupNames=['Base','Starter','Sport','Advanced','Competition','Pro'];
 const tracks=['engine','street','drift'],engines=['JZ2Tour','JZStroker','BigSix'];
 const components={engine:['Induction & ECU','Fuel system & cooling','Internals & valvetrain'],street:['Road tyres','Suspension & steering','Differential & brakes'],drift:['Drift tyres','Suspension & steering','Differential & handbrake']};
 const costs={engine:[0,200,400,700,1200,1800],street:[0,100,200,350,550,800],drift:[0,100,200,350,550,800]},weights=[.5,.25,.25],gates=[0,100,400,1000,2200,4000];
 const hp={JZ2Tour:[276,350,450,575,750,1000],JZStroker:[320,400,510,650,850,1000],BigSix:[300,375,480,600,780,1000]};
 const cars=['s14','r34','fd'],slots=engines.flatMap(id=>[id,...cars.map(car=>id+'@'+car)]);
 const handlingKeys=['steer','gripF','gripR','assist','dassist','driftStability','slideAssist','clutchKick','kickWindow','hbrake','cgHeight','suspensionResponse','steerResponse','diffLock','serviceBrake'];
 const tuneKeys=['hp','torque','boost','redline','idle','final','inertia','spoolRPM','spoolRate','engineBrake','gears','g1','g2','g3','g4','g5','g6','mass',...handlingKeys];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),number=(v,f=0)=>Number.isFinite(v)?v:f,level=v=>clamp(Math.floor(number(v)),0,5);
 const cleanTune=raw=>Object.fromEntries(tuneKeys.filter(k=>Number.isFinite(raw?.[k])).map(k=>[k,raw[k]]));
 const partSet=()=>({owned:[0,0,0],fitted:[0,0,0]});
 function create(credit=0){credit=clamp(Math.floor(number(credit)),0,100000);return {version:2,story:null,legacyUnlocks:{engines:Object.fromEntries(engines.map(id=>[id,[0,0,0]])),street:[0,0,0],drift:[0,0,0]},mode:'street',engine:'JZ2Tour',xp:credit,earned:credit,engines:Object.fromEntries(engines.map(id=>[id,partSet()])),street:partSet(),drift:partSet(),tunes:{},legacy:null,receipts:[],visits:[]};}
 function normalize(raw){const state=create();if(!raw||![1,2].includes(raw.version))return state;
  state.mode=raw.mode==='drift'?'drift':'street';state.engine=engines.includes(raw.engine)?raw.engine:'JZ2Tour';state.earned=clamp(Math.floor(number(raw.earned)),0,10000000);state.xp=state.earned;
  if(root.CAREER_CORE)state.story=root.CAREER_CORE.normalize(raw.story);
  let legacySpent=0;for(const track of tracks)for(const id of track==='engine'?engines:[null]){const saved=id?raw.engines?.[id]:raw[track],levels=raw.version===1?saved?.owned:id?raw.legacyUnlocks?.engines?.[id]:raw.legacyUnlocks?.[track],target=id?state.legacyUnlocks.engines[id]:state.legacyUnlocks[track];
   for(let c=0;c<3;c++){target[c]=level(levels?.[c]);for(let t=1;t<=target[c];t++)legacySpent+=historicalPrice(track,c,t);}}
  if(legacySpent>state.earned)state.legacyUnlocks=create().legacyUnlocks;
  for(const track of tracks)for(const id of track==='engine'?engines:[null]){const target=id?state.engines[id]:state[track],saved=id?raw.engines?.[id]:raw[track];
   for(let c=0;c<3;c++){const permitted=unlockedTier(state,track,id||'JZ2Tour',c);target.owned[c]=Math.min(permitted,level(saved?.owned?.[c]));target.fitted[c]=Math.min(target.owned[c],level(saved?.fitted?.[c]));}}
  for(const id of slots){state.tunes[id]={};for(const mode of ['street','drift'])if(raw.tunes?.[id]?.[mode])state.tunes[id][mode]=cleanTune(raw.tunes[id][mode]);}
  if(engines.includes(raw.legacy?.engine))state.legacy={engine:raw.legacy.engine,tune:cleanTune(raw.legacy.tune),engines:Object.fromEntries(engines.map(id=>[id,cleanTune(raw.legacy.engines?.[id])]))};
  state.receipts=Array.isArray(raw.receipts)?[...new Set(raw.receipts.filter(s=>typeof s==='string'&&s.length<100))].slice(-64):[];
  state.visits=Array.isArray(raw.visits)?[...new Set(raw.visits.filter(s=>typeof s==='string'&&s.length<60))].slice(0,64):[];return state;
 }
 const milestone={engine:'the-invitation',street:'workshop-shakedown',drift:'finding-the-balance'};
 const milestoneLabel={engine:'The Invitation',street:'Workshop Shakedown',drift:'Finding the Balance'};
 function unlockedTier(state,track,id='JZ2Tour',component=0){const legacy=level(track==='engine'?state.legacyUnlocks?.engines?.[id]?.[component]:state.legacyUnlocks?.[track]?.[component]),story=state.story?.results?.[milestone[track]]?.complete?1:0,rank=gates.reduce((n,v,i)=>state.earned>=v?i:n,0);return Math.max(legacy,Math.min(rank,story));}
 function rank(state){const i=gates.reduce((n,v,j)=>state.earned>=v?j:n,0);return {level:i+1,name:['Newcomer','Local','Crew','Established','Contender','Master'][i],xp:state.earned,next:gates[i+1]??null};}
 function parts(state,track,id='JZ2Tour'){return track==='engine'?state.engines[id]:state[track];}
 // Historical prices are retained only to validate already-earned V1 ownership.
 function historicalPrice(track,component,tier){return component===2?costs[track][tier]-Math.round(costs[track][tier]*weights[0])-Math.round(costs[track][tier]*weights[1]):Math.round(costs[track][tier]*weights[component]);}
 function price(){return 0;}
 function quote(state,track,id,tier,component=null,sandbox=false){if(!tracks.includes(track)||!engines.includes(id)||!Number.isInteger(tier)||tier<0||tier>5||component!==null&&(!Number.isInteger(component)||component<0||component>2))return {ok:false,cost:0,message:'Choose a valid part.'};
  const indexes=component===null?[0,1,2]:[component],unlocked=sandbox||indexes.every(c=>tier<=unlockedTier(state,track,id,c)),rankReady=state.earned>=gates[tier];
  return {ok:unlocked,cost:0,unlocked,affordable:true,message:unlocked?'Unlocked hardware · free to fit':tier>1?'Later-chapter hardware · minimum '+gates[tier]+' permanent Driver XP.':'Complete '+milestoneLabel[track]+' and reach '+gates[tier]+' permanent Driver XP.'};
 }
 function fit(state,track,id,tier,component=null,sandbox=false){state=normalize(state);const q=quote(state,track,id,tier,component,sandbox);if(!q.ok)return {ok:false,state,...q};const next=normalize(state),p=parts(next,track,id);
  for(const c of component===null?[0,1,2]:[component]){if(!sandbox)p.owned[c]=Math.max(p.owned[c],tier);p.fitted[c]=tier;}return {ok:true,state:next,cost:0};
 }
 function award(state,receipt,amount){state=normalize(state);if(typeof receipt!=='string'||!receipt||receipt.length>=100||state.receipts.includes(receipt)||!Number.isInteger(amount)||amount<=0||amount>1000)return {ok:false,state};const next=normalize(state);next.earned+=amount;next.xp=next.earned;next.receipts.push(receipt);next.receipts=next.receipts.slice(-64);return {ok:true,state:next};}
 function hardware(state,id,mode,profile,mass=1250,sandbox=false){const [air,fuel,block]=parts(state,'engine',id).fitted,[tyres,chassis,drive]=parts(state,mode).fitted,base=profile.tune;
  const airHP=hp[id][air],fuelHP=hp[id][Math.min(5,fuel+1)]*1.08,blockHP=hp[id][Math.min(5,block+2)]*1.08,capacity=Math.min(airHP,fuelHP,blockHP),boost=Math.min(base.boost+air*4.8,base.boost+7+fuel*5,base.boost+10+block*5,35);
  const torqueCapacity=base.torque*[1.28,1.58,1.95,2.35,2.75,3.2][Math.min(fuel,block+1)],redline=base.redline+Math.min(air*250+200,block*350);
  const frontMax=[1.28,1.32,1.36,1.41,1.47,1.53][tyres],rearMax=(mode==='street'?[1.33,1.37,1.42,1.47,1.52,1.58]:[1.23,1.27,1.31,1.36,1.41,1.46])[tyres];
  const steering=(mode==='street'?46:60)+chassis*(mode==='street'?2.4:2.4),minCG=.48-chassis*.02,brake=900+drive*(mode==='street'?110:70);
  const bounds={hp:[100,capacity],torque:[120,Math.min(1100,torqueCapacity/(1+.035*boost)*(1+.035*base.boost))],boost:[0,boost],redline:[Math.min(5500,base.redline),Math.min(9500,redline)],idle:[650,1400],final:[2.5,5.5],inertia:[.08,.4],spoolRPM:[900,4500],spoolRate:[.5,Math.min(12,base.spoolRate+air*1.5)],engineBrake:[10,100],gears:[5,6],g1:[2,4.5],g2:[1.3,3],g3:[1,2],g4:[.75,1.5],g5:[.55,1.2],g6:[.45,1],mass:[Math.round(mass*(1-chassis*.016)),1700],steer:[30,steering],gripF:[.6,frontMax],gripR:[.6,rearMax],assist:[0,1.5],dassist:[0,1],driftStability:[0,1],slideAssist:[0,1],clutchKick:[0,1.2+drive*.16],kickWindow:[.2,.65+drive*.05],hbrake:[1000,5400+drive*720],cgHeight:[minCG,.56],suspensionResponse:[6,8+chassis*.8],steerResponse:[.6,1+chassis*.08],diffLock:[drive? .3:1,1],serviceBrake:[700,brake]};
  const spread=.15+drive*.12;for(const key of ['final','g1','g2','g3','g4','g5','g6']){bounds[key]=[Math.max(bounds[key][0],base[key]*(1-spread)),Math.min(bounds[key][1],base[key]*(1+spread))];}
  return {capacity,torqueCapacity,bounds,boost,redline:bounds.redline[1],tier:hp[id].reduce((n,v,i)=>capacity>=v-.01?i:n,0),limiter:capacity===airHP?'Induction / ECU':fuelHP<blockHP?'Fuel system / cooling':'Engine internals',levels:{air,fuel,block,tyres,chassis,drive},sandbox};
 }
 function constrain(tune,hw,profile){const result={...tune},base=profile.tune;
  // hp remains the legacy base-boost ECU parameter internally; UI displays
  // actual output. The separate hard ceiling cannot be exceeded by boost.
  const boost=clamp(number(result.boost,base.boost),...hw.bounds.boost),scale=(1+.035*boost)/(1+.035*base.boost),wanted=number(result.hp,base.hp)*scale;
  for(const [key,range]of Object.entries(hw.bounds)){if(key==='hp'||key==='torque')continue;result[key]=clamp(number(result[key],base[key]??({cgHeight:.48,suspensionResponse:8,steerResponse:1,diffLock:1,serviceBrake:900}[key]??range[0])),...range);}
  const limited=clamp(wanted,...hw.bounds.hp);result.hp=limited===wanted?number(result.hp,base.hp):limited/scale;result.torque=clamp(number(result.torque,base.torque),120,Math.min(1100,hw.torqueCapacity/scale));result.gears=Math.round(result.gears);result.powerCapacity=hw.capacity;result.torqueCapacity=hw.torqueCapacity;return result;
 }
 function recommended(state,id,mode,profile,legacy,mass=1250){const hw=hardware(state,id,mode,profile,mass),{air,tyres,chassis,drive}=hw.levels,base=profile.tune;
  const values={...legacy,gripF:(mode==='street'?1.20:1.08)+tyres*(mode==='street'?.044:.04),gripR:(mode==='street'?1.28:1.10)+tyres*(mode==='street'?.04:.024),steer:(mode==='street'?42:58)+chassis*(mode==='street'?1.6:2),cgHeight:.48-chassis*.02,suspensionResponse:8+chassis*.8,steerResponse:1+chassis*.08,diffLock:drive?(mode==='street'?.8:.98):1,serviceBrake:900+drive*(mode==='street'?110:70),hbrake:legacy.hbrake+drive*(mode==='street'?200:350),clutchKick:legacy.clutchKick+drive*(mode==='street'?.06:.09)};
  return {hw,handling:values,engine:{boost:hw.boost,hp:hw.capacity/((1+.035*hw.boost)/(1+.035*base.boost)),torque:base.torque*[1,1.20,1.45,1.75,2.15,2.55][air],redline:hw.redline,spoolRate:base.spoolRate+air*1.1}};
 }
 function saveTune(state,id,mode,tune){const next=normalize(state);if(!slots.includes(id)||!['street','drift'].includes(mode))return next;next.tunes[id]??={};next.tunes[id][mode]=cleanTune(tune);return next;}
 root.UPGRADE_CORE={unlockedTier,rank,milestone,engineNames,setupNames,tracks,engines,components,costs,gates,handlingKeys,tuneKeys,create,normalize,parts,price,quote,fit,award,hardware,constrain,recommended,saveTune,cleanTune,slots};
})(typeof window==='object'?window:globalThis);
