// Standard Gamepad API layouts: Xbox, DualShock/DualSense and compatible pads.
// Poll once per rendered frame; device indices remain assigned to their players.
export function createControllerHub(getPads=()=>navigator.getGamepads?.()||[]){
  const slots=[null,null],frames=[null,null];let suspended=false;
  const clean=(v,min=-1,max=1)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):0;
  const button=(pad,i)=>{const b=pad.buttons?.[i];return clean(typeof b==='number'?b:b?.value??(b?.pressed?1:0),0,1);};
  const dead=(v,d=.12)=>Math.abs(v)<=d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);
  return {
    slots,frames,
    suspend(on){suspended=!!on;for(const slot of slots)if(slot)slot.armed=false;},
    release(){for(const slot of slots)if(slot)slot.armed=false;for(const f of frames)if(f){f.armed=false;f.throttle=f.brake=f.steer=0;f.handbrake=f.clutch=false;}},
    poll(now=performance.now()){
      let pads;try{pads=Array.from(getPads()||[]).filter(p=>p&&p.connected!==false);}catch{pads=[];}
      for(let i=0;i<2;i++)if(slots[i]&&!pads.some(p=>p.index===slots[i].index&&p.id===slots[i].id))slots[i]=null;
      for(const p of pads)if(!slots.some(s=>s?.index===p.index)&&slots.includes(null)){
        slots[slots.indexOf(null)]={index:p.index,id:p.id,previous:Array.from({length:17},(_,i)=>button(p,i)>.5),repeat:{},armed:false};
      }
      for(let i=0;i<2;i++){
        const slot=slots[i],p=slot&&pads.find(p=>p.index===slot.index);if(!p){frames[i]=null;continue;}
        const supported=p.mapping==='standard',held=Array.from({length:17},(_,j)=>button(p,j)>.5);
        const pressed=held.map((on,j)=>on&&!slot.previous[j]);slot.previous=held;
        // Require neutral after connection, tab focus or a menu transition.
        const axis=clean(p.axes?.[0]);if(!held.some(Boolean)&&Math.abs(axis)<.12&&button(p,6)<.05&&button(p,7)<.05)slot.armed=true;
        const pulse=j=>{if(!held[j]){delete slot.repeat[j];return false;}if(pressed[j]){slot.repeat[j]=now+400;return true;}if(now>=(slot.repeat[j]??Infinity)){slot.repeat[j]=now+130;return true;}return false;};
        const navX=clean(p.axes?.[0]),navY=clean(p.axes?.[1]);
        // Stick navigation shares the same bounded repeat timing as the D-pad.
        const stickPulse=(key,on)=>{if(!on){delete slot.repeat[key];return false;}if(slot.repeat[key]===undefined){slot.repeat[key]=now+400;return true;}if(now>=slot.repeat[key]){slot.repeat[key]=now+130;return true;}return false;};
        const drive=supported&&!suspended&&slot.armed;
        frames[i]={index:p.index,id:p.id,supported,armed:drive,held,pressed,
          steer:drive?-dead(axis):0,throttle:drive?dead(button(p,7),.04):0,brake:drive?dead(button(p,6),.04):0,
          handbrake:drive&&held[0],clutch:drive&&held[2],
          up:supported&&(pulse(12)||stickPulse('up',navY<-.6)),down:supported&&(pulse(13)||stickPulse('down',navY>.6)),
          left:supported&&(pulse(14)||stickPulse('left',navX<-.6)),right:supported&&(pulse(15)||stickPulse('right',navX>.6))};
        if(!supported||suspended){frames[i].pressed=held.map(()=>false);frames[i].up=frames[i].down=frames[i].left=frames[i].right=false;}
      }
      return frames;
    }
  };
}
