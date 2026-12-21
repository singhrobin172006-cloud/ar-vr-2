function bounded(value,min,max,name){if(!Number.isFinite(value)||value<min||value>max)throw new RangeError(`${name} must be between ${min} and ${max}.`);return value;}
export function pendulum({length=1,gravity=9.81,amplitude=10},time=0){
  bounded(length,.3,2.5,'Length');bounded(gravity,1.6,20,'Gravity');bounded(amplitude,2,15,'Amplitude');
  const omega=Math.sqrt(gravity/length),period=2*Math.PI/omega;
  return {period,frequency:1/period,angle:amplitude*Math.PI/180*Math.cos(omega*time),omega};
}
export function circuit({voltage=6,resistance=12,closed=true}){
  bounded(voltage,1,12,'Voltage');bounded(resistance,1,100,'Resistance');
  if(typeof closed!=='boolean')throw new TypeError('Switch state must be boolean.');
  const current=closed?voltage/resistance:0;
  return {current,power:voltage*current};
}
export function predictionFeedback(predicted,actual){
  if(!Number.isFinite(predicted)||predicted<0)return null;
  const error=Math.abs(predicted-actual)/Math.max(Math.abs(actual),1e-9)*100;
  return {error,close:error<=10};
}
export function refraction({angle=40,index=1.5}){
  bounded(angle,0,80,'Incident angle');bounded(index,1,1.8,'Refractive index');
  return {angle:Math.asin(Math.sin(angle*Math.PI/180)/index)*180/Math.PI,speed:299792.458/index};
}
export function neutralisation({acid=.1,base=.1,added=10}){
  bounded(acid,.02,.2,'Acid concentration');bounded(base,.05,.2,'Alkali concentration');bounded(added,0,50,'Alkali volume');
  const excess=(acid*25-base*added)/(25+added),root=Math.sqrt(excess*excess+4e-14);
  const hydrogen=excess>=0?(excess+root)/2:2e-14/(root-excess);
  return {ph:-Math.log10(hydrogen),equivalence:25*acid/base};
}
export function breathing({rate=12,tidal=.5},time=0){
  bounded(rate,8,30,'Breaths per minute');bounded(tidal,.2,1,'Volume per breath');
  const filling=(1-Math.cos(2*Math.PI*rate*time/60))/2;
  return {ventilation:rate*tidal,period:60/rate,volume:tidal*filling,filling};
}
export function rainwater({rain=20,area=60,efficiency=.8}){
  bounded(rain,0,100,'Rainfall');bounded(area,10,150,'Roof area');bounded(efficiency,.2,1,'Collection fraction');
  return {litres:rain*area*efficiency,loss:rain*area*(1-efficiency)};
}
export function cylinder({radius=2,height=5}){
  bounded(radius,.5,4,'Radius');bounded(height,1,10,'Height');
  return {volume:Math.PI*radius*radius*height,surface:2*Math.PI*radius*(radius+height)};
}
