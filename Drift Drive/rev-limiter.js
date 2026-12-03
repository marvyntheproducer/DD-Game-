// Hard ignition cut with RPM hysteresis. The drivetrain owns RPM; no audio oscillator.
export function updateRevLimiter(car,rpm,redline,dt){
 car.revHold=Math.max(0,(car.revHold||0)-dt);
 if(car.revCut){if(rpm<=redline-190&&car.revHold<=0){car.revCut=false;car.cutT=0;}}
 else if(rpm>=redline){car.revCut=true;car.revHold=.045;car.revSerial=(car.revSerial||0)+1;car.limiterPulse=true;}
 if(car.revCut)car.cutT=Math.max(car.cutT||0,dt*2);
 return car.revCut?0:1;
}
