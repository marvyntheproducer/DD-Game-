// Qualify only new campaign routes that fail their existing controller. This
// selects existing physical driver policies; it never changes power or physics.
import fs from 'node:fs';
const opts=Object.fromEntries(process.argv.slice(2).map(arg=>{const i=arg.indexOf('=');return [arg.slice(2,i),arg.slice(i+1)];}));
const read=file=>JSON.parse(fs.readFileSync(file,'utf8')),baselines=opts.baseline.split(',').map(read),candidates=opts.candidates.split(',').map(read);
const file='Drift Drive/rival-core.js',source=fs.readFileSync(file,'utf8'),prefix='const trainedCourses=',start=source.indexOf(prefix)+prefix.length,end=source.indexOf(';\n// END TRAINED COURSE POLICIES',start),data=JSON.parse(source.slice(start,end));
const mode=report=>(report.tune.setupMode||report.tune.handling)==='drift'?'drift':'street';
const valid=r=>r.done&&!r.recoveries&&r.maxGroundGap<1.5&&r.maxKmh<=410&&r.spinSeconds<.5&&r.maxAssist<=1e-6&&(!r.timeLimit||r.time<r.timeLimit);
const selected=[];
for(const baseline of baselines)for(const row of baseline.results){
 if(valid(row))continue;const options=candidates.filter(r=>mode(r)===mode(baseline)).flatMap(r=>r.results).filter(r=>r.id===row.id&&r.courseKey===row.courseKey&&valid(r)&&data.profiles[r.variant]);options.sort((a,b)=>a.time-b.time);
 if(!options.length)throw Error('No qualified policy: '+mode(baseline)+' '+row.id);
 const winner=options[0];if(data.routes[mode(baseline)][row.courseKey])throw Error('Refusing to overwrite an existing route policy: '+row.id);data.routes[mode(baseline)][row.courseKey]=winner.variant;selected.push({mode:mode(baseline),id:row.id,courseKey:row.courseKey,profile:winner.variant,seconds:winner.time,qualifiedCandidates:options.length});
}
// Reauthored routes have no comparable old completion to preserve.
for(const id of (opts['new-courses']||'').split(',').filter(Boolean))for(const style of ['street','drift']){
 const options=candidates.filter(r=>mode(r)===style).flatMap(r=>r.results).filter(r=>r.id===id&&valid(r)&&data.profiles[r.variant]).sort((a,b)=>a.time-b.time);
 if(!options.length)throw Error('No qualified new course: '+style+' '+id);const winner=options[0];
 if(data.routes[style][winner.courseKey])throw Error('Refusing to overwrite an existing new-course policy');
 data.routes[style][winner.courseKey]=winner.variant;selected.push({mode:style,id,courseKey:winner.courseKey,profile:winner.variant,seconds:winner.time,reauthored:true,qualifiedCandidates:options.length});
}
fs.writeFileSync(file,source.slice(0,start)+JSON.stringify(data)+source.slice(end));
fs.writeFileSync(opts.out,JSON.stringify({method:'Keep existing qualified routes unchanged. For failed new campaign routes, select the fastest checkpoint-complete physical run among the tested existing policies. No resets, extra power, assists, excessive speed, spins or airborne exploits.',sources:[...baselines,...candidates].map(r=>r.source),selected},null,2)+'\n');console.log(JSON.stringify(selected));
