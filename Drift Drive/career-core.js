/* First Keys: authored story, bounded saves and distance-based drift scoring. */
(function(root){'use strict';
 const chapters=[{id:'first-keys',name:'First Keys',contact:'Aki · Valley Works',intro:'A second-hand Silvia. A room above the workshop. One invitation worth earning.'}];
 const characters={aki:{name:'Aki',role:'VALLEY WORKS / MECHANIC',portrait:'./ui/story/aki.webp'},hana:{name:'Hana',role:'LOCAL DRIVER / YOUR FIRST ALLY',portrait:'./ui/story/hana.webp'},ren:{name:'Ren',role:'TOUGE RACER / A REPUTATION TO PROTECT',portrait:'./ui/story/ren.webp'}};
 const events=[
  {id:'long-way-home',name:'The Long Way Home',type:'drive',nodes:[20,19,9,2,0],requires:[],xp:75,reward:'Valley Works',message:'Bring the Silvia home.',contact:'aki'},
  {id:'first-delivery',name:'Workshop Delivery',type:'time',nodes:[6,3,0,4,12],requires:['long-way-home'],xp:100,reward:'Shakedown invitation',message:'Deliver Aki’s parts before closing.',contact:'aki',timeFactor:1.22},
  {id:'workshop-shakedown',name:'Workshop Shakedown',type:'time',nodes:[0,4,12,5,1,6,3,7,8,2],loop:true,requires:['first-delivery'],xp:125,reward:'Starter Street hardware',message:'Beat the workshop clock.',contact:'aki',timeFactor:1.18},
  {id:'finding-the-balance',name:'Finding the Balance',type:'drift',nodes:[6,13,5,12,4,10,9,8,3],requires:['workshop-shakedown'],xp:125,scoreGoal:12000,scoreSilver:18000,scoreGold:26000,reward:'Starter Drift hardware',message:'Bank 12,000 points.',contact:'hana'},
  {id:'sakura-links',name:'Sakura Links',type:'drift',nodes:[3,7,8,2,9,10,4,12,5,13,6],requires:['finding-the-balance'],xp:150,scoreGoal:24000,scoreSilver:36000,scoreGold:52000,reward:'Hana’s trust',message:'Link the valley bends. Bank 24,000 points.',contact:'hana'},
  {id:'ridge-rhythm',name:'Ridge Rhythm',type:'time',nodes:[12,16,15,11,10],requires:['sakura-links'],xp:150,reward:'Coast contact',message:'Carry speed through the mountain road.',contact:'aki',timeFactor:1.15},
  {id:'coast-courier',name:'Last Light Courier',type:'time',nodes:[20,28,29,30,14],requires:['ridge-rhythm'],xp:125,reward:'Meet invitation',message:'Reach the coast contact before the clock expires.',contact:'hana',timeFactor:1.12},
  {id:'follow-the-lights',name:'Follow the Lights',type:'sprint',nodes:[8,9,10,11,12,5,13,6,3,0],requires:['coast-courier'],xp:150,rival:true,rivalName:'Hana',rollingSpeed:40/3.6,reward:'Workshop meet',message:'Follow Hana’s lights. Beat her home.',contact:'hana'},
  {id:'the-invitation',name:'The Invitation',type:'duel',nodes:[0,2,9,10,11,15,16,12,5,13,6,3],loop:true,requires:['follow-the-lights'],xp:225,rival:true,rivalName:'Hana',reward:'Street engine hardware · crew livery',message:'Earn your invitation.',contact:'hana'}
 ].map((e,index)=>({chapter:0,hub:'garage',loop:false,laps:1,rival:false,scoreGoal:0,...e,index}));
 const jobs=[
  {id:'valley-clock',name:'Valley Express',type:'time',nodes:[0,4,12,5,13,6,3],xp:65,minXP:75,timeFactor:1.2},
  {id:'west-link',name:'Westbound',type:'sprint',nodes:[8,9,10,11,12],xp:90,minXP:200,rival:true,rivalName:'Local',rollingSpeed:0},
  {id:'afterhours-slide',name:'After Hours',type:'drift',nodes:[6,13,5,12,4,10,9,8,3],xp:85,minXP:300,scoreGoal:14000,scoreSilver:21000,scoreGold:30000},
  {id:'coast-clock',name:'Coast Run',type:'time',nodes:[20,28,29,30,14],xp:100,minXP:450,timeFactor:1.08},
  {id:'ridge-duel',name:'Ridge Rival',type:'duel',nodes:[33,34,35,31],xp:110,minXP:700,rival:true,rivalName:'Local'},
  {id:'valley-links',name:'Valley Chain',type:'drift',nodes:[3,7,8,2,9,10,4,12,5,13,6],xp:120,minXP:950,scoreGoal:28000,scoreSilver:42000,scoreGold:60000}
 ].map((e,index)=>({loop:false,laps:1,rival:false,scoreGoal:0,requires:[],...e,index,job:true}));
 const lessons={street:{mode:'street',after:'long-way-home',scene:'garage-street',contact:'aki'},drift:{mode:'drift',after:'workshop-shakedown',scene:'garage-drift',contact:'hana'},returnStreet:{mode:'street',after:'sakura-links',scene:'garage-return',contact:'aki'}};
 const scenes={
  prologue:[['aki','You made it. I heard the Silvia before I saw it.'],['aki','Your dad said you needed somewhere to land. The room upstairs is yours. The workshop opens early, though.'],['aki','It is a good first car. Before you ask for more power, let us find out what you already have.'],['aki','Come in from the coast road. Follow the amber markers all the way here. Nobody is timing you.']],
  'long-way-home:before':[['aki','Take the west road into the valley. Keep it smooth through the bends and bring the Silvia home.'],['aki','WASD or the arrow keys drive. On a controller, steer with the left stick and use the triggers. Tab opens your map.']],
  'long-way-home:after':[['aki','You brought it back in one piece. That is a better start than most.'],['aki','Fluids, brake check, a few tired bushes. Nothing here needs a miracle.'],['hana','So this is the Silvia? I am Hana. Aki has been talking about your arrival all week.'],['aki','There is a road loop for the shakedown, and Hana can show you how this car moves sideways. Pick either first.']],
  'workshop-shakedown:before':[['aki','The car is sorted. Now give me a clean lap of the valley.'],['aki','Brake before the tighter bends, let the front settle, then feed the throttle back in.'],['aki','The timer is a guide, not a reason to throw the car into a barrier. Bronze is enough to move the story forward.']],
  'workshop-shakedown:after':[['aki','That tells me what I needed. The car is healthy, and you are starting to listen to it.'],['aki','The Starter Street package is yours: tyres, chassis and brakes. Fit it at the workshop when you want.'],['aki','You earned access. We do not charge your reputation for fitting parts.']],
  'finding-the-balance:before':[['hana','Do not chase the biggest angle. Start with a slide you can bring back.'],['hana','Use the Drift setup. A short handbrake tap or clutch kick can start the slide; then balance steering and throttle.'],['hana','You need 1,800 points by the finish. Distance, angle, speed and clean links build the score. The amber rings give a precision bonus.'],['hana','Every point you earn stays yours. A stopped slide or hard hit banks your combo. There is no drift-seconds target.']],
  'finding-the-balance:after':[['hana','There it is. You stopped fighting the car and started moving with it.'],['hana','Aki has a Starter Drift package ready for you. Keep a separate Street setup too; you will use both around here.'],['hana','Next time, follow my lights. There is a meet at the workshop tonight.']],
  'follow-the-lights:before':[['hana','The workshop lights are the finish. Once we are rolling, it is a race.'],['hana','We start at forty. Keep your eyes past the next bend, not on my bumper.'],['hana','And if you beat me, you can tell the others yourself.']],
  'follow-the-lights:after':[['hana','All right. You can drive. The workshop lights are still on. Come meet the others.'],['ren','That is the new Silvia? I wondered who was making all the noise.'],['hana','They just beat me here, Ren.'],['ren','One road is one road. The full valley is a different conversation.'],['hana','Then we will give them the full valley. One more run.']],
  'the-invitation:before':[['hana','This one goes beyond the little town loop. Tight west bends, the expressway, then back through the valley.'],['aki','Fit what you have earned. Street or Drift is your call. We are not changing the car underneath you.'],['hana','Same hardware, same road. Cross every checkpoint and beat me home.']],
  'the-invitation:after':[['hana','There is your invitation. You earned it on the road.'],['aki','I kept the first engine package aside. Fit it when you are ready; then tune within what the hardware can actually do.'],['ren','You stayed with it. I will give you that.'],['ren','Next time, take the other lane. I want to see what you do when it is my lights ahead.'],['hana','For tonight, just enjoy it. First car. First crew. First proper night.']],
  chapterEnd:[['aki','Keep the keys. Keep learning. There is no rush to turn a good first car into somebody else’s build.'],['hana','Chapter One is complete. You can explore, improve your scores, race again or work on either setup.'],['ren','We are not finished. Not even close.']]
 };
 Object.assign(scenes,{
  'long-way-home:after':[['aki','Good. Park inside Valley Works; I will show you how to set the Silvia up.'],['hana','I am Hana. Learn its grip first. We will work on the sideways part after.']],
  'garage-street':[['aki','Welcome to your garage. Drive into this bay whenever you want to work on the car.'],['aki','Choose the road icon, then press Street. That gives you the grip setup. The other sliders are under Advanced; you do not need them yet.'],['aki','Choose Exit when you have selected Street. Your build saves here. Follow the GPS when you are ready to leave.']],
  'garage-drift':[['hana','You have earned the grip kit. Now let us build a separate Drift setup.'],['hana','Choose the sideways-car icon, then press Drift. Your Street tune stays saved separately.'],['hana','Exit the garage when you have selected Drift. On the road, a short clutch kick or handbrake tap starts the slide. Balance it with steering and throttle.']],
  'garage-return':[['aki','Good sliding. The next road needs grip and clean exits.'],['aki','Choose Street again. If you want the Starter Street kit, open the engine icon, select Street, and fit the unlocked kit. It never costs XP.'],['aki','Advanced is optional. Exit when your Street setup is ready; the GPS will lead the way.']],
  'first-delivery:before':[['aki','The shop down the road is closing. Take these parts over there.'],['aki','The clock is real: cross every checkpoint before it reaches zero. At ten seconds, you will see and hear the countdown.'],['aki','Brake early for the tight bends. Use your Street setup and keep the exits tidy.']],
  'first-delivery:after':[['aki','On time. That is the first favour paid back.'],['aki','Bring that rhythm to the shakedown loop. There is a proper Street kit in it for you.']],
  'workshop-shakedown:before':[['aki','A clean valley loop, against the clock.'],['aki','Check the time remaining at the top. Running out ends the attempt; we can try again without losing your XP.']],
  'workshop-shakedown:after':[['aki','The Starter Street kit is yours. Fit it for free whenever you like.'],['hana','Meet me inside the garage. Let us keep that grip tune and make a separate Drift setup.']],
  'finding-the-balance:before':[['hana','Twelve thousand points. This is a full drift run, not one little slide.'],['hana','The live combo follows the back of your car. Your total and target stay at the top. You have two and a half seconds to correct or link your next slide. A longer straight banks the combo.'],['hana','Speed, angle and distance build points. Link direction changes and pass the amber clipping zones. High angles and moving 360s keep your combo. Every point you earn stays in your total. Stopping, a hard impact or leaving the road banks the combo instead of losing it.']],
  'finding-the-balance:after':[['hana','That is a run you can build on. The Starter Drift kit is yours.'],['hana','I have a longer set of bends for you. Save the big angle for where you can hold it.']],
  'sakura-links:before':[['hana','Twenty-four thousand this time. A clean chain matters more than one wild corner.'],['hana','Build your multiplier, bank good sections, and use the clipping zones. There is no clock on this run.']],
  'sakura-links:after':[['hana','Now you can put the car where you want it.'],['aki','Come back into the garage. We need your Street setup for the ridge.']],
  'ridge-rhythm:before':[['aki','Climb out of the valley, then carry the rhythm through the descent.'],['aki','There is a deadline. Look past the next bend and let the engine pull out of it.']],
  'ridge-rhythm:after':[['aki','That sounded better. Smooth power beats a panic lift.'],['hana','Someone on the coast needs a quick delivery. I told them you knew the roads.']],
  'coast-courier:before':[['hana','The tunnel leads to your drop. Stay on the marked route and beat the clock.'],['hana','The last ten seconds get loud. Keep your line; a late finish still counts as a loss.']],
  'coast-courier:after':[['hana','Delivered. Come find me on the west road.'],['hana','There are lights on at the workshop tonight. I think it is time you met the others.']]
 });
 const finite=(n,f=0)=>Number.isFinite(n)?n:f,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function unlocked(p,id){const e=events.find(e=>e.id===id);return !!e&&e.requires.every(k=>p.results?.[k]?.complete);}
 function normalize(raw){const p={version:3,chapter:'first-keys',started:false,results:{},seen:{},visited:{},selected:null,tutorials:{},legacy:[],jobs:{},jobCycle:0,focus:true};if(!raw||![2,3].includes(raw.version)||raw.chapter!=='first-keys')return p;
  const oldIds=['long-way-home','workshop-shakedown','finding-the-balance','follow-the-lights','the-invitation'];
  p.started=raw.started===true;p.focus=raw.focus!==false;
  if(raw.version===2){const oldRequires={'long-way-home':[],'workshop-shakedown':['long-way-home'],'finding-the-balance':['long-way-home'],'follow-the-lights':['workshop-shakedown','finding-the-balance'],'the-invitation':['follow-the-lights']};for(const id of oldIds){const r=raw.results?.[id];if(r?.complete&&Number.isFinite(r.time)&&r.time>0&&r.time<=7200&&oldRequires[id].every(k=>p.legacy.includes(k))&&(id!=='finding-the-balance'||finite(r.score)>=1800))p.legacy.push(id);}}else p.legacy=oldIds.filter(id=>raw.legacy?.includes(id));
  for(const e of events){const r=raw.results?.[e.id],legacy=p.legacy.includes(e.id);if(!r?.complete||!legacy&&!unlocked(p,e.id)||!Number.isFinite(r.time)||r.time<=0||r.time>7200||e.scoreGoal&&finite(r.score)<(legacy?1800:e.scoreGoal))continue;p.results[e.id]={complete:true,time:r.time,score:clamp(finite(r.score),0,10000000),medal:clamp(Math.floor(finite(r.medal,1)),1,3),wins:clamp(Math.floor(finite(r.wins,1)),1,999),clean:r.clean===true};}
  p.legacy=p.legacy.filter(id=>p.results[id]);for(const id of Object.keys(scenes))if(raw.seen?.[id]===true)p.seen[id]=true;for(const id of Object.keys(lessons))if(raw.tutorials?.[id]===true&&p.results[lessons[id].after])p.tutorials[id]=true;
  for(const job of jobs){const r=raw.jobs?.[job.id];if(r&&Number.isFinite(r.time)&&r.time>0)p.jobs[job.id]={wins:clamp(Math.floor(finite(r.wins)),0,999),time:clamp(r.time,.01,7200),score:clamp(finite(r.score),0,10000000)};}
  p.jobCycle=clamp(Math.floor(finite(raw.jobCycle)),0,1000000);if(raw.visited?.garage)p.visited.garage=true;if(events.some(e=>e.id===raw.selected)&&unlocked(p,raw.selected))p.selected=raw.selected;return p;
 }
 function objective(p){if(!p.started)return {kind:'start',contact:'aki'};
  for(const e of events){if(p.results[e.id]?.complete&&!p.seen[e.id+':after'])return {kind:'debrief',id:e.id,scene:e.id+':after',node:e.loop?e.nodes[0]:e.nodes.at(-1),contact:e.contact};
   for(const [id,l]of Object.entries(lessons))if(l.after===e.id&&p.results[e.id]?.complete&&!p.tutorials[id])return {kind:'lesson',id,scene:l.scene,hub:'garage',mode:l.mode,contact:l.contact};
   if(!p.results[e.id]?.complete&&unlocked(p,e.id))return {kind:'event',id:e.id,node:e.nodes[0],contact:e.contact};
  }return {kind:'complete',contact:'hana'};
 }
 function availableJobs(p,xp){const pool=jobs.filter(j=>xp>=j.minXP);return pool.map((job,i)=>({job,key:((Math.imul((p.jobCycle+1)^((i+1)*2654435761),1597334677)>>>0))})).sort((a,b)=>a.key-b.key).slice(0,3).map(x=>x.job);}
 function deadline(event,par){return event.type==='time'?Math.ceil(Math.max(35,par*(event.timeFactor||1.2))):0;}
 function timeLeft(limit,elapsed,penalty=0){return Math.max(0,limit-Math.max(0,elapsed)-Math.max(0,penalty));}
 function next(p){return events.find(e=>unlocked(p,e.id)&&!p.results[e.id]?.complete)||events.at(-1);}
 function chapterComplete(p,n){return n===0&&events.every(e=>p.results[e.id]?.complete);}
 function reputation(p){return events.reduce((n,e)=>n+(p.results[e.id]?.complete?e.xp:0),0);}
 function medal(time,par,score=0,goal=0){if(goal){if(score<goal)return 0;return score>=goal*(26/12)?3:score>=goal*1.5?2:1;}return time<=par*.83?3:time<=par?2:1;}
 function award(p,id,result){const e=events.find(e=>e.id===id);if(!e||!unlocked(p,id)||!result.success||!Number.isFinite(result.time)||result.time<=0||result.time>7200||!Number.isInteger(result.medal)||result.medal<1||result.medal>3||e.scoreGoal&&finite(result.score)<e.scoreGoal)return false;
  const old=p.results[id];p.results[id]={complete:true,time:old?Math.min(old.time,result.time):result.time,score:Math.max(old?.score||0,finite(result.score)),medal:Math.max(old?.medal||0,result.medal),wins:Math.min(999,(old?.wins||0)+1),clean:old?.clean||result.clean===true};p.selected=next(p).id;return true;
 }
 function conversation(id,p){const lines=(scenes[id]||[]).map(([speaker,text])=>({speaker,text}));if(id.endsWith(':after')){const eventId=id.slice(0,-6),r=p.results?.[eventId];if(r){const speaker=events.find(e=>e.id===eventId)?.contact||'aki';lines.unshift({speaker,text:r.medal===3&&r.clean?'That was a proper clean run. You made it look like you knew the road already.':r.clean?'Clean and complete. That is how you build something you can repeat.':'You got it done. We can work on the rough edges next time.'});}}return {id,title:id==='prologue'?'FIRST KEYS / ARRIVAL':id==='chapterEnd'?'FIRST KEYS / CHAPTER COMPLETE':'FIRST KEYS / '+(events.find(e=>id.startsWith(e.id))?.name||'THE WORKSHOP'),lines};}
 // Earned points never decrease within a run. Interruptions bank the live
 // combo; invalid movement earns nothing. New route metres still gate scoring.
 // Large angles and brief reversals during a moving 360 preserve the combo.
 const driftRules={pointsPerMetre:4.5,multiplierMetres:35,correctionSeconds:2.5,stopSeconds:.45};
 function driftState(){return {banked:0,pending:0,total:0,multiplier:1,comboDistance:0,gap:0,stopped:0,maxProgress:0,last:null,side:0,transitionAt:-100,zones:[],feedback:'',feedbackLife:0};}
 function bankDrift(s){if(s.pending>0){s.feedback='BANKED +'+Math.floor(s.pending).toLocaleString();s.feedbackLife=1.2;}s.banked+=s.pending;s.pending=0;s.comboDistance=0;s.multiplier=1;s.gap=0;s.stopped=0;s.side=0;s.total=Math.floor(s.banked);return s;}
 function stepDrift(s,m,dt){if(!Number.isFinite(dt)||dt<=0||dt>.15||![m.x,m.z,m.progress,m.speed,m.angle,m.vx].every(Number.isFinite))return s;
  s.feedbackLife=Math.max(0,s.feedbackLife-dt);const previous=s.last;s.last={x:m.x,z:m.z};const advance=Math.max(0,m.progress-s.maxProgress);s.maxProgress=Math.max(s.maxProgress,m.progress);const distance=previous?Math.hypot(m.x-previous.x,m.z-previous.z):0;
  if(m.reset||distance>m.speed*dt*1.8+2){bankDrift(s);return s;}
  if(m.hit||!m.onRoad||!m.grounded){bankDrift(s);return s;}
  const angle=Math.abs(Math.atan2(Math.sin(m.angle),Math.cos(m.angle)));
  const sliding=m.speed>=6&&angle>=.14&&angle<=2.6&&distance>.001&&advance>.001;
  s.stopped=m.speed<2?(s.stopped||0)+dt:0;
  if(!sliding){s.gap+=dt;if((s.gap>=driftRules.correctionSeconds||s.stopped>=driftRules.stopSeconds)&&s.pending)bankDrift(s);s.total=Math.floor(s.banked+s.pending);return s;}
  const metres=Math.min(distance,advance*1.8),side=Math.sign(m.angle);s.gap=0;s.comboDistance+=metres;s.multiplier=Math.min(3,1+Math.floor(s.comboDistance/driftRules.multiplierMetres)*.25);
  s.pending+=metres*driftRules.pointsPerMetre*clamp(m.speed/15,.7,2)*clamp(angle/.45,.65,1.5)*s.multiplier;if(s.feedbackLife<=0)s.feedback='CONTROLLED SLIDE';
  // Only a forward-facing change of drift side is a clean transition. Crossing
  // +/-pi in a 360 must not award repeated artificial transition bonuses.
  if(angle<1.4){if(s.side&&side!==s.side&&m.progress-s.transitionAt>30){s.pending+=200*s.multiplier;s.transitionAt=m.progress;s.feedback='CLEAN TRANSITION +200';s.feedbackLife=1.2;}s.side=side;}
  if(typeof m.clip==='string'&&!s.zones.includes(m.clip)){s.zones.push(m.clip);s.pending+=200*s.multiplier;s.feedback='CLIPPING ZONE +200';s.feedbackLife=1.2;}s.total=Math.floor(s.banked+s.pending);return s;
 }
 function driftZones(route){const candidates=[];for(let i=8;i<route.length-8;i+=4){const a=route[i-6],p=route[i],b=route[i+6],cross=(p.x-a.x)*(b.z-p.z)-(p.z-a.z)*(b.x-p.x),turn=Math.abs(Math.atan2(cross,(p.x-a.x)*(b.x-p.x)+(p.z-a.z)*(b.z-p.z)));if(turn>.12)candidates.push({p,turn,side:Math.sign(cross)});}const selected=[];for(const c of candidates.sort((a,b)=>b.turn-a.turn)){if(selected.some(q=>Math.abs(q.distance-c.p.distance)<150))continue;const offset=Math.min(2.5,(c.p.width||5)*.4)*c.side;selected.push({id:'clip-'+selected.length,x:c.p.x-c.p.tz*offset,z:c.p.z+c.p.tx*offset,distance:c.p.distance});if(selected.length===5)break;}return selected.sort((a,b)=>a.distance-b.distance);}
 function ghostValid(raw,key){if(typeof key!=='string'||key.length>20000||!raw||raw.key!==key||!Array.isArray(raw.samples)||raw.samples.length<2||raw.samples.length>6001)return false;let last=-1;for(const s of raw.samples){if(!Array.isArray(s)||s.length!==5||!s.every(Number.isFinite)||s[0]<0||s[0]<=last||s[0]>900||Math.abs(s[1])>7100||Math.abs(s[2])>2000||Math.abs(s[3])>7100||Math.abs(s[4])>10000)return false;last=s[0];}return true;}
 function ghostPose(samples,t){if(!samples?.length||t<samples[0][0]||t>samples.at(-1)[0])return null;let lo=0,hi=samples.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(samples[m][0]<t)lo=m;else hi=m;}const a=samples[lo],b=samples[hi],u=clamp((t-a[0])/Math.max(.001,b[0]-a[0]),0,1),yaw=Math.atan2(Math.sin(b[4]-a[4]),Math.cos(b[4]-a[4]));return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,z:a[3]+(b[3]-a[3])*u,yaw:a[4]+yaw*u};}
 const navigationArrow=angle=>Math.abs(angle)<.4?'↑':Math.abs(angle)>2.4?'↶':angle>0?'↱':'↰';
 root.CAREER_CORE={chapters,characters,events,jobs,lessons,scenes,objective,availableJobs,deadline,timeLeft,normalize,unlocked,next,chapterComplete,reputation,medal,award,conversation,driftRules,driftState,stepDrift,bankDrift,driftZones,ghostValid,ghostPose,navigationArrow};
})(typeof window==='object'?window:globalThis);
