import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import '../Drift Drive/career-campaign.js';import '../Drift Drive/career-core.js';import '../Drift Drive/upgrade-core.js';
import {careerProgressMarkup} from '../Drift Drive/career-progress.js';
const C=globalThis.CAREER_CORE,U=globalThis.UPGRADE_CORE;
function clear(p,event){assert.equal(C.award(p,event.id,{success:true,time:100,score:event.scoreGoal||0,medal:2,clean:true}),true);p.seen[event.id+':after']=true;for(const [id,l]of Object.entries(C.lessons))if(l.after===event.id)p.tutorials[id]=true;}
function through(id){const p=C.normalize();p.started=true;for(const event of C.events){clear(p,event);if(event.id===id)break;}return p;}
test('the full campaign contains six authored chapters and fifty unique events with offline character art',()=>{
 assert.equal(C.events.length,50);assert.equal(C.chapters.length,6);assert.equal(new Set(C.events.map(e=>e.id)).size,50);assert.deepEqual(C.chapters.map((_,i)=>C.events.filter(e=>e.chapter===i).length),[9,8,8,8,8,9]);
 for(const event of C.events){assert.ok(C.characters[event.contact]);assert.ok(C.scenes[event.id+':before'].length>=2);assert.ok(C.scenes[event.id+':after'].length>=2);assert.ok(event.nodes.length>=3);if(event.type==='drift')assert.ok(event.scoreGoal>=12000);if(event.type==='time')assert.ok(C.deadline(event,100)>=80&&C.deadline(event,100)<100);assert.ok(event.xp>0&&event.xp<=1000);}
 for(const character of Object.values(C.characters))assert.ok(fs.statSync(new URL('../Drift Drive/'+character.portrait.slice(2),import.meta.url)).size>10000);
 assert.equal(C.events.reduce((n,e)=>n+e.xp,0),12900);assert.equal(C.events.find(e=>e.id==='valley-final').laps,2);
});
test('a fifty-event playthrough advances chapters in order and survives save round trips',()=>{
 let p=C.normalize();p.started=true;for(const [i,event]of C.events.entries()){assert.equal(C.objective(p).id,event.id);clear(p,event);p=C.normalize(JSON.parse(JSON.stringify(p)));assert.equal(C.progress(p).complete,i+1);assert.equal(C.next(p).chapter,C.events[Math.min(i+1,49)].chapter);}
 assert.equal(C.campaignComplete(p),true);assert.equal(C.objective(p).kind,'complete');assert.equal(C.progress(p).percent,100);for(let n=0;n<6;n++)assert.equal(C.chapterComplete(p,n),true);
});
test('completed Chapter 1 saves resume at Ren without losing valid records or XP evidence',()=>{
 const p=through('the-invitation');const saved=C.normalize(JSON.parse(JSON.stringify(p)));assert.equal(C.chapterComplete(saved,0),true);assert.equal(C.campaignComplete(saved),false);assert.equal(C.next(saved).id,'ren-terms');assert.equal(C.progress(saved).complete,9);assert.equal(C.reputation(saved),1225);
});
test('levels and chapter milestones both gate hardware, engines and the Drift setup',()=>{
 let s=U.create(100000);assert.equal(U.unlockedTier(s,'engine'),0);assert.equal(U.engineAvailable(s,'JZStroker'),false);assert.equal(U.setupAvailable(s,'drift'),false);assert.equal(U.fit(s,'drift','JZ2Tour',0).ok,false);assert.match(U.requirement('drift',0),/level 2 · Workshop Shakedown/);assert.match(U.requirement('engine',1,'BigSix'),/level 14 · Above the Clouds/);
 s.story=through('workshop-shakedown');s.earned=249;assert.equal(U.unlockedTier(s,'street'),0);s.earned=250;assert.equal(U.unlockedTier(s,'street'),1);assert.equal(U.setupAvailable(s,'drift'),true);
 s.story=through('ren-debt');s.earned=1849;assert.equal(U.engineAvailable(s,'JZStroker'),false);s.earned=1850;assert.equal(U.engineAvailable(s,'JZStroker'),true);assert.equal(U.unlockedTier(s,'engine'),2);
 s.story=through('sora-pass');s.earned=6400;assert.equal(U.engineAvailable(s,'BigSix'),true);assert.equal(U.unlockedTier(s,'engine'),3);
 s.story=through('first-car-home');s.earned=14499;assert.equal(U.unlockedTier(s,'engine'),4);s.earned=14500;assert.equal(U.unlockedTier(s,'engine'),5);assert.equal(U.rank(s).level,20);assert.equal(U.rank(s).name,'Master');assert.equal(U.rank(s).next,null);
});
test('old unrestricted XP and ownership cannot unlock new content, while verified progress is retained',()=>{
 const story=through('the-invitation'),old={version:2,earned:100000,engine:'BigSix',mode:'drift',story,legacyUnlocks:{engines:{JZ2Tour:[5,5,5],BigSix:[5,5,5]},street:[5,5,5],drift:[5,5,5]},engines:{JZ2Tour:{owned:[5,5,5],fitted:[5,5,5]},BigSix:{owned:[5,5,5],fitted:[5,5,5]}}};
 const migrated=U.normalize(old);assert.equal(migrated.earned,1225);assert.equal(migrated.engine,'JZ2Tour');assert.deepEqual(migrated.engines.JZ2Tour.fitted,[1,1,1]);assert.deepEqual(migrated.engines.BigSix.fitted,[0,0,0]);assert.equal(Object.keys(migrated.story.results).length,9);assert.equal(old.earned,100000);
 const proof=U.normalize({...old,receipts:['race:a','race:a','race:b','fake:100000'],visits:['garage']});assert.equal(proof.earned,1450);assert.equal(U.unlockedTier(proof,'engine'),1,'XP alone cannot skip Ren');
});
test('the progress overview reports real chapter and level totals without revealing future races',()=>{
 const p=through('sakura-links'),s=U.create(575);s.story=p;const html=careerProgressMarkup(C,U,p,s);assert.match(html,/5<em> \/ 50/);assert.match(html,/LEVEL 4/);assert.match(html,/UNDISCOVERED CHAPTER/);assert.doesNotMatch(html,/Nothing Borrowed|The Last Ascent|The Mountain’s Answer/);assert.match(html,/CONTINUE STORY/);assert.match(html,/permanent/);
});
