import fs from 'node:fs';import {createHash} from 'node:crypto';
const modes=['street','drift'],powers=[450,600,850],profiles=JSON.parse(fs.readFileSync('tools/rival-v656-courses.json','utf8')),root='course-training/';
const load=(prefix,mode,hp)=>JSON.parse(fs.readFileSync(root+prefix+'-'+mode+'-'+hp+'.json','utf8')),rows=r=>new Map(r.results.map(x=>[x.id,x]));
const valid=r=>r?.done&&!r.recoveries&&r.spinSeconds<.5&&r.maxGroundGap<1.5&&r.maxKmh<=410&&r.maxAssist<=1e-6,round=x=>+x.toFixed(3);
const same=(a,b)=>{for(const k of Object.keys(a.tune))if(a.tune[k]!==b.tune[k])throw Error('Tune mismatch '+k);};
const emit=(name,value)=>{const s=Buffer.from(JSON.stringify(value)).toString('base64');for(let i=0;i<s.length;i+=12000)console.log(name+'_PART:'+i/12000+':'+s.slice(i,i+12000));console.log(name+'_COUNT:'+Math.ceil(s.length/12000));};
const source=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex'),qualifying=process.argv.includes('--qualify');
const report={baselineRef:'467fd4c751899a8fc4f1c6d1d245857bf9dc31f2',enginePowerAdvantage:0,source:{htmlSha256:source('Drift Drive/index.html'),rivalSha256:source('Drift Drive/rival-core.js')},conditions:{},unresolved:[]},data={profiles:{},routes:{street:{},drift:{}}};
for(const p of profiles){const settings={...p.settings};delete settings.keepMap;delete settings.usePace;data.profiles[p.name]={mapPace:p.settings.usePace!==false,settings};}
for(const mode of modes){
 const old=Object.fromEntries(powers.map(h=>[h,load('before',mode,h)])),fresh=Object.fromEntries(powers.map(h=>[h,load(qualifying?'qualified':'sweep',mode,h)]));
 for(const hp of powers)same(old[hp],fresh[hp]);
 const ids=[...rows(old[600]).keys()],selected=new Map();
 if(!qualifying)for(const id of ids){
  let best=null,cost=Infinity;
  for(const p of profiles){let total=0,clean=true;for(const hp of powers){const b=rows(old[hp]).get(id),a=fresh[hp].results.find(r=>r.id===id&&r.variant===p.name);if(!valid(a)||valid(b)&&a.time>b.time+.02){clean=false;break;}total+=a.time;}if(clean&&total<cost-.005){best=p.name;cost=total;}}
  if(!best){report.unresolved.push({mode,id,rejected:profiles.map(p=>({profile:p.name,runs:powers.map(hp=>({hp,...fresh[hp].results.find(r=>r.id===id&&r.variant===p.name),corners:undefined}))}))});continue;}
  const key=fresh[600].results.find(r=>r.id===id).courseKey;if(!key)throw Error('Missing route fingerprint');for(const hp of powers)if(fresh[hp].results.find(r=>r.id===id).courseKey!==key)throw Error('Geometry changed with tune');
  data.routes[mode][key]=best;selected.set(id,best);
 }
 for(const hp of powers){const list=ids.map(id=>{const b=rows(old[hp]).get(id),a=qualifying?rows(fresh[hp]).get(id):fresh[hp].results.find(r=>r.id===id&&r.variant===selected.get(id));if(qualifying&&(!valid(a)||valid(b)&&a.time>b.time+.02))throw Error(mode+' '+hp+' '+id+' qualification failed');return {id,policy:selected.get(id),before:valid(b)?b.time:null,after:a?.time??null,done:a?.done||false,spin:a?.spinSeconds,wall:a?.wallSeconds,recoveries:a?.recoveries,maxAssist:a?.maxAssist,courseKey:a?.courseKey};});
 const common=list.filter(r=>r.before!==null&&r.after!==null),before=common.reduce((n,r)=>n+r.before,0),after=common.reduce((n,r)=>n+r.after,0);report.conditions[mode+'-'+hp]={tune:fresh[hp].tune,summary:{races:ids.length,comparableRaces:common.length,beforeSeconds:round(before),afterSeconds:round(after),gainPercent:round((before-after)/before*100),baselineFailures:list.filter(r=>r.before===null).map(r=>r.id)},races:list};
 }
}
const summary=Object.fromEntries(Object.entries(report.conditions).map(([k,v])=>[k,v.summary]));console.log('V656_COURSE_SUMMARY:'+JSON.stringify({summary,unresolved:report.unresolved.map(r=>({mode:r.mode,id:r.id}))}));
if(qualifying){fs.writeFileSync('docs/benchmarks/v656-courses-qualified.json',JSON.stringify(report,null,2)+'\n');emit('V656_COURSE_QUALIFICATION',report);}
else{report.profiles=profiles;fs.writeFileSync('docs/benchmarks/v656-courses-training.json',JSON.stringify(report,null,2)+'\n');fs.writeFileSync(root+'course-data.json',JSON.stringify(data,null,2)+'\n');console.log('V656_COURSE_JSON:'+JSON.stringify(data));emit('V656_COURSE_TRAINING',report);if(report.unresolved.length)process.exitCode=1;}
