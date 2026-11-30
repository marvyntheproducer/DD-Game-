import fs from 'node:fs';import {createHash} from 'node:crypto';
const root='.rival-training/',profiles=JSON.parse(fs.readFileSync('tools/rival-v656-profiles.json','utf8')),old=JSON.parse(fs.readFileSync('docs/benchmarks/v655-map.json','utf8'));
const load=prefix=>[0,1,2,3].map(i=>JSON.parse(fs.readFileSync(root+prefix+'-'+i+'.json','utf8')));
const map=reports=>new Map(reports.flatMap(r=>r.results).map(r=>[r.id,r])),base=new Map(old.routes.map(r=>[r.id,{id:r.id,time:r.after,done:true,recoveries:0,spinSeconds:0,maxGroundGap:r.maxGroundGap,maxKmh:0,maxAssist:0}]));
const valid=r=>r?.done&&!r.recoveries&&r.spinSeconds<.5&&r.maxGroundGap<1.5&&r.maxKmh<=410&&r.maxAssist<=1e-6;
const emit=(name,value)=>{const data=Buffer.from(JSON.stringify(value)).toString('base64');for(let i=0;i<data.length;i+=12000)console.log(name+'_PART:'+Math.floor(i/12000)+':'+data.slice(i,i+12000));console.log(name+'_COUNT:'+Math.ceil(data.length/12000));};
const round=n=>+n.toFixed(3),source=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if(process.argv.includes('--qualify')){
 const stand=load('qualified'),roll=load('rolling-qualified'),beforeRolling=load('rolling-before'),now=map(stand),moving=map(roll),before=map(beforeRolling);
 for(const [name,rows]of [['standing',now],['rolling',moving],['rolling-baseline',before]]){if(rows.size!==406)throw Error('Incomplete '+name);const bad=[...rows.values()].filter(r=>!valid(r));if(bad.length)throw Error(name+' invalid physical completions: '+bad.map(r=>r.id));}
 const compare=(oldRows,newRows)=>{const routes=[...oldRows].map(([id,b])=>{const a=newRows.get(id);return {id,before:b.time,after:a.time,saved:round(b.time-a.time),percent:round((b.time-a.time)/b.time*100),wallSeconds:a.wallSeconds,spinSeconds:a.spinSeconds,entryKmh:a.entryKmh||0,corners:a.corners};});const b=routes.reduce((n,r)=>n+r.before,0),a=routes.reduce((n,r)=>n+r.after,0);return {summary:{routes:routes.length,beforeSeconds:round(b),afterSeconds:round(a),gainPercent:round((b-a)/b*100),regressions:routes.filter(r=>r.saved<-.1).length,spins:round(routes.reduce((n,r)=>n+r.spinSeconds,0)),recoveries:0},routes};};
 const report={version:1,baselineRef:'467fd4c751899a8fc4f1c6d1d245857bf9dc31f2',source:{rivalSha256:source('Drift Drive/rival-core.js'),htmlSha256:source('Drift Drive/index.html')},standing:compare(base,now),rolling:compare(before,moving)};
 fs.writeFileSync('docs/benchmarks/v656-qualified.json',JSON.stringify(report,null,2)+'\n');console.log('V656_QUALIFICATION_SUMMARY:'+JSON.stringify({standing:report.standing.summary,rolling:report.rolling.summary}));emit('V656_QUALIFICATION',report);
}else{
 const reports=load('sweep'),rolling=load('rolling-sweep'),baselineRolling=load('rolling-before'),beforeRolling=map(baselineRolling);
 if(base.size!==406||beforeRolling.size!==406||[...beforeRolling.values()].some(r=>!valid(r)))throw Error('A complete physical baseline is required');
 const sets=profiles.map(p=>{const select=all=>{const rows=all.flatMap(r=>r.results).filter(r=>r.variant===p.name),m=new Map(rows.map(r=>[r.id,r]));if(rows.length!==406||m.size!==406)throw Error('Incomplete '+p.name);return m;};return {...p,standing:select(reports),rolling:select(rolling)};});
 const data={profiles:{v655:{}},routes:{}},selection=[];
 for(const s of sets){data.profiles[s.name]={...s.settings};delete data.profiles[s.name].keepMap;delete data.profiles[s.name].usePace;}
 for(const [id,b]of base){const br=beforeRolling.get(id);let name='v655',chosen=b,moving=br,score=.3*b.time+.7*br.time;
  for(const s of sets){const a=s.standing.get(id),r=s.rolling.get(id),cost=.3*a.time+.7*r.time;if(valid(a)&&valid(r)&&cost<score-.05){name=s.name;chosen=a;moving=r;score=cost;}}
  data.routes[id]=name;selection.push({id,profile:name,standingBefore:b.time,standingSelected:chosen.time,rollingBefore:br.time,rollingSelected:moving.time,rejected:sets.filter(s=>!valid(s.standing.get(id))||!valid(s.rolling.get(id))).map(s=>s.name)});
 }
 const totals=(a,b)=>{const before=selection.reduce((n,r)=>n+r[a],0),after=selection.reduce((n,r)=>n+r[b],0);return {beforeSeconds:round(before),selectedSeconds:round(after),gainPercent:round((before-after)/before*100)};};
 const report={version:1,status:'Training selection; the combined policy still requires physical requalification.',method:'Fastest valid weighted policy, 30% standing and 70% rolling time. Actual collision losses count; failed gates, resets and spins over 0.5 seconds are rejected.',baselineRef:'467fd4c751899a8fc4f1c6d1d245857bf9dc31f2',sources:{standing:reports.map(r=>r.source),rolling:rolling.map(r=>r.source),rollingBaseline:baselineRolling.map(r=>r.source)},profiles,summary:{standing:totals('standingBefore','standingSelected'),rolling:totals('rollingBefore','rollingSelected'),profileCounts:Object.fromEntries(Object.keys(data.profiles).map(n=>[n,selection.filter(r=>r.profile===n).length]))},selection};
 fs.writeFileSync('docs/benchmarks/v656-training.json',JSON.stringify(report,null,2)+'\n');fs.writeFileSync(root+'pace-data.json',JSON.stringify(data,null,2)+'\n');
 console.log('V656_PACE_JSON:'+JSON.stringify(data));console.log('V656_TRAINING_SUMMARY:'+JSON.stringify(report.summary));emit('V656_TRAINING',report);
}
