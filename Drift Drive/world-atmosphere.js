// Bounded, saved world clock. Driving time only; no timers or graphics allocation.
export function createWorldAtmosphere(raw={},seed=0x5a14d3){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),finite=(n,f)=>Number.isFinite(n)?n:f;
 const valid=raw?.version===1;
 const s={version:1,phase:valid?clamp(finite(raw.phase,.32),0,1):.32,seed:valid?(finite(raw.seed,seed)>>>0)||seed:seed>>>0,weather:valid&&['clear','overcast','rain'].includes(raw.weather)?raw.weather:'clear',remaining:valid?clamp(finite(raw.remaining,300),1,480):300,wet:valid?clamp(finite(raw.wet,0),0,1):0,cloud:valid?clamp(finite(raw.cloud,0),0,1):0};
 const random=()=>{let x=s.seed;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296;};
 function step(dt){if(!Number.isFinite(dt)||dt<=0)return sample();dt=Math.min(dt,5);s.phase=(s.phase+dt/1800)%1;s.remaining-=dt;
  if(s.remaining<=0){const r=random();s.weather=s.weather==='clear'?(r<.7?'overcast':'rain'):s.weather==='rain'?(r<.65?'overcast':'clear'):(r<.6?'rain':'clear');s.remaining=(s.weather==='rain'?180:240)+random()*(s.weather==='rain'?180:240);}
  const cloud=s.weather==='clear'?0:s.weather==='overcast'?.55:1,wet=s.weather==='rain'?1:0,k=1-Math.exp(-dt/18);s.cloud+=(cloud-s.cloud)*k;s.wet+=(wet-s.wet)*k;return sample();
 }
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 function sample(){const p=s.phase,night=p<.24?1-smooth(.13,.24,p):smooth(.68,.8,p),gold=(smooth(.58,.67,p)*(1-smooth(.7,.8,p)))+(smooth(.12,.18,p)*(1-smooth(.2,.27,p)))*.6;
  return {phase:p,night,gold:clamp(gold,0,1),cloud:s.cloud,wet:s.wet,time:night>.7?'night':gold>.35?'sunset':'day',rain:s.wet>.05,weather:s.weather,sunY:Math.sin((p-.17)*Math.PI*2)*.72};
 }
 return {step,sample,save:()=>({...s})};
}
