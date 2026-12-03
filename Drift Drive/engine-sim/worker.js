import Core from './core.js';

const voices=[0,0],lastSamples=[0,0],fades=[0,0];
const limiterEdges=[{serial:0,pending:0,hold:0,gap:0},{serial:0,pending:0,hold:0,gap:0}];
let core,port,rate=44100,active=new Set(),states=[null,null],stopped=false,quality=0,averageCost=0,qualityAge=0;
function relax(){
  if(quality>=2)return;quality++;qualityAge=0;
  for(const slot of active)core._dd_quality(slot,quality);
  self.postMessage({type:'quality',quality,hz:quality===1?12000:8000});
}
function state(slot,value){
  if(!value||slot<0||slot>1)return;
  const edge=limiterEdges[slot],serial=Math.max(0,Math.floor(value.revSerial||0));if(serial<edge.serial){edge.pending=edge.hold=edge.gap=0;}if(serial>edge.serial)edge.pending=Math.min(2,edge.pending+serial-edge.serial);edge.serial=serial;
  states[slot]=value;
  if(core&&active.has(slot)){
    const voice=Number.isInteger(value.voice)&&value.voice>=0&&value.voice<=2?value.voice:0;
    if(voice!==voices[slot]){core._dd_profile(slot,voice);voices[slot]=voice;core._dd_state(slot,value.rpm,value.throttle,value.load,value.boost,value.cut?1:0);for(let i=0;i<4;i++)core._dd_render(slot,1024,rate);fades[slot]=256;}
    core._dd_state(slot,value.rpm,value.throttle,value.load,value.boost,value.cut?1:0);
  }
}
function setActive(slots){
  const next=new Set(slots.filter(s=>s===0||s===1));
  for(const slot of active)if(!next.has(slot)){
    core._dd_destroy(slot);states[slot]=null;Object.assign(limiterEdges[slot],{serial:0,pending:0,hold:0,gap:0});lastSamples[slot]=0;fades[slot]=256;
  }
  for(const slot of next)if(!active.has(slot)){
    core._dd_init(slot);voices[slot]=0;core._dd_quality(slot,quality);active.add(slot);state(slot,states[slot]||{rpm:950,throttle:0,load:0,boost:0,cut:false});
    // Prime intake/fuel and exhaust pressure before the first audible block.
    for(let i=0;i<(active.size===1?24:4);i++)core._dd_render(slot,1024,rate);
  }
  active=next;
}
function render(count){
  if(stopped)return;
  for(let n=0;n<Math.min(6,count);n++){
    const channels=[new Float32Array(1024),new Float32Array(1024)],start=performance.now();
    for(const slot of active){
      const edge=limiterEdges[slot],value=states[slot];
      if(value&&(edge.pending||edge.hold||edge.gap||value.revCut)){
        // Work in the audio clock. A brief physical ignition cut must survive
        // render-ahead buffering even when the following state has recovered.
        for(let offset=0;offset<1024;offset+=256){
          if(edge.hold<=0&&edge.gap<=0&&edge.pending){edge.pending--;edge.hold=Math.ceil(rate*.045);}
          const cut=!!value.shiftCut||!!value.revCut||edge.hold>0;
          core._dd_state(slot,value.rpm,value.throttle,value.load,value.boost,cut?1:0);
          const p=core._dd_render(slot,256,rate);if(!p)throw new Error('Engine renderer returned no samples');channels[slot].set(core.HEAPF32.subarray(p/4,p/4+256),offset);
          if(edge.hold>0){edge.hold-=256;if(edge.hold<=0)edge.gap=Math.ceil(rate*.04);}else edge.gap=Math.max(0,edge.gap-256);
        }
      }else{const p=core._dd_render(slot,1024,rate);if(!p)throw new Error('Engine renderer returned no samples');channels[slot].set(core.HEAPF32.subarray(p/4,p/4+1024));}
      if(fades[slot]){const from=lastSamples[slot];for(let i=0;i<channels[slot].length&&fades[slot]>0;i++){const t=1-fades[slot]/256;channels[slot][i]=from*(1-t)+channels[slot][i]*t;fades[slot]--;}}
      lastSamples[slot]=channels[slot][1023];
      if(core._dd_metric(slot,5)>0)throw new Error('Engine gas state became non-finite');
    }
    const renderMs=performance.now()-start,cost=renderMs/(1024/rate*1000);
    averageCost=averageCost*.92+cost*.08;qualityAge++;
    port.postMessage({type:'pcm',channels,renderMs},channels.map(c=>c.buffer));
    if(qualityAge>=24&&averageCost>.68)relax();
  }
}
self.onmessage=async({data})=>{
  try{
    if(data.type==='init'){
      rate=data.rate;port=data.port;quality=Math.max(0,Math.min(2,data.quality||0));
      core=await Core();
      port.onmessage=({data})=>{try{if(data.type==='need')render(data.count);}catch(error){self.postMessage({type:'error',message:error.message});}};
      port.start();self.postMessage({type:'ready'});
    }else if(data.type==='state')state(data.slot,data.value);
    else if(data.type==='active'){if(core)setActive(data.slots);}
    else if(data.type==='relax'&&core)relax();
    else if(data.type==='stop'){stopped=true;for(const slot of active)core?._dd_destroy(slot);active.clear();self.close();}
  }catch(error){self.postMessage({type:'error',message:error.message});}
};
