// Controlled flat proving ground: actual input, engine, tyre and rigid-body
// functions; only terrain/colliders are replaced. No renderer or fake forces.
export function measureUpgrades(g){
 g.endRace();g.setStarted(false);g.setSplit(false);
 // The isolated test profile carries valid pre-earned hardware; no purchase economy.
 const output={engines:[],setups:[]},c=g.cars[0],R=.32,dt=1/240;
 const fit=(track,tier)=>{if(!g.upgradeGarage.fit(track,tier))throw Error('Could not fit '+track+' '+tier);};
 for(const id of g.UC.engines){g.selectEngine(id,'factory');for(let tier=0;tier<=5;tier++){fit('engine',tier);let peakHP=0,peakNm=0;
   for(let rpm=800;rpm<=g.P.redline;rpm+=25){const torque=g.engineTorque(rpm,1);peakNm=Math.max(peakNm,torque);peakHP=Math.max(peakHP,torque*rpm*(2*Math.PI/60)/745.7);}
   output.engines.push({id,tier,hp:peakHP,torque:peakNm,ceiling:g.P.powerCapacity,revLimit:g.P.redline});
 }}
 const restore=g.useFlatTestTrack();
 function seed(speed){g.placeCar(c,0,0,0);Object.assign(c,{frozen:false,vwx:speed,vwz:0,vx:speed,vy:0,wR:speed/R,gear:3,spool:1,muF:g.P.gripF,muR:g.P.gripR,surfR:1,gfx:0,gfz:0,contact:1,axF:0,ayF:0});c.rpm=c.wR*g.ratioOf(3)*60/(2*Math.PI);Object.assign(c.inp,{thr:0,brk:0,hb:false,clutch:false});}
 try{for(const mode of ['street','drift'])for(let tier=0;tier<=5;tier++){
  fit(mode,tier);g.selectEngine('JZ2Tour','factory');fit('engine',3);
  seed(100/3.6);c.inp.brk=1;let ticks=0;for(;ticks<2400&&Math.hypot(c.vwx,c.vwz)>.5;ticks++)g.step(c,dt);
  const stopDistance=Math.hypot(c.x,c.z),stopSeconds=ticks*dt;
  seed(20);c.steer=.06*g.P.steer*Math.PI/180;c.inp.thr=.35;let peakSlip=0,yawTravel=0,spinSeconds=0;
  for(let k=0;k<720;k++){g.step(c,dt);const beta=Math.abs(Math.atan2(c.vy,Math.max(.1,c.vx)));peakSlip=Math.max(peakSlip,beta);yawTravel+=Math.abs(c.r)*dt;if(beta>1.05&&Math.hypot(c.vwx,c.vwz)>8)spinSeconds+=dt;}
  seed(20);for(const key of Object.keys(g.keys))delete g.keys[key];g.keys.KeyD=true;for(let k=0;k<6;k++)g.readInput(c,1/60);const rackAngle=Math.abs(c.steer);delete g.keys.KeyD;
  output.setups.push({mode,tier,stopDistance,stopSeconds,peakSlip,yawTravel,spinSeconds,rackAngle,mass:g.P.mass,steering:g.P.steer,gripF:g.P.gripF,gripR:g.P.gripR});
 }}finally{restore();}
 return output;
}
