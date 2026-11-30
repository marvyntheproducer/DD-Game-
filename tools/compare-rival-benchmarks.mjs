// Merge shards and keep a reviewable, corner-by-corner timing ledger.
import fs from 'node:fs';
const opts=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');return[a.slice(2,i),a.slice(i+1)];}));
const read=key=>opts[key].split(',').map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
const old=read('baseline'),fresh=read('candidate'),before=new Map(old.flatMap(d=>d.results).map(r=>[r.id,r])),after=new Map(fresh.flatMap(d=>d.results).map(r=>[r.id,r]));
if(before.size!==406||after.size!==before.size||[...before.keys()].some(id=>!after.has(id)))throw Error('Expected exactly the same 406 map routes');
const failed=[...after.values()].filter(r=>!r.done||r.recoveries||r.maxGroundGap>1.5||r.maxKmh>410||r.maxAssist>1e-6);if(failed.length)throw Error('Qualification failed: '+failed.map(r=>r.id));
const round=n=>+n.toFixed(3),rows=[],cornerRows=[];
for(const [id,b]of before){const a=after.get(id);if(a.corners.length!==b.corners.length)throw Error('Corner inventory changed: '+id);rows.push({id,kind:a.kind,before:b.time,after:a.time,saved:round(b.time-a.time),percent:round((b.time-a.time)/b.time*100),wallSeconds:a.wallSeconds,spinSeconds:a.spinSeconds,maxGroundGap:a.maxGroundGap});
 for(let i=0;i<a.corners.length;i++){const x=b.corners[i],y=a.corners[i];cornerRows.push({route:id,corner:x.id,start:x.start,end:x.end,before:x.time,after:y.time,saved:round(x.time-y.time),beforeKmh:x.kmh,afterKmh:y.kmh,wall:y.wall});}}
const total=key=>rows.reduce((n,r)=>n+r[key],0),summary={routes:rows.length,cornerWindows:cornerRows.length,beforeSeconds:round(total('before')),afterSeconds:round(total('after')),percentQuicker:round(total('saved')/total('before')*100),fasterRoutes:rows.filter(r=>r.saved>.05).length,slowerRoutes:rows.filter(r=>r.saved<-.05).length,spins:round(total('spinSeconds')),wallSeconds:round(total('wallSeconds')),recoveries:0,worstRegressions:rows.toSorted((a,b)=>a.saved-b.saved).slice(0,10)};
const report={version:1,baseline:old.map(d=>d.source),candidate:fresh.map(d=>d.source),tune:fresh[0].tune,inventory:fresh[0].inventory,summary,routes:rows.toSorted((a,b)=>a.id.localeCompare(b.id))};
fs.writeFileSync(opts.out+'.json',JSON.stringify(report,null,2)+'\n');const keys=Object.keys(cornerRows[0]);fs.writeFileSync(opts.out+'-corners.csv',[keys.join(','),...cornerRows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');console.log(JSON.stringify(summary,null,2));
