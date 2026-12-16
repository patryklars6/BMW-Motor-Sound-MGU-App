'use strict';
// Export directly from the built runtime, with a clearly simulated RPM/load trace.
// No added music, synthetic engine, post-normalization or actual vehicle connection.
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(process.argv[2],'javascript');
const {Synth,resolveSettings}=require(path.join(src,'sound'));
const spec=require(path.join(src,'kit','app-spec.json'));
const values=Object.fromEntries(spec.settings.map(s=>[s.key,s.default]));
Object.assign(values,{enabled:true,autoMode:false,manualProfile:'v8',soundEngine:'studio',studioProfile:'real_v8_novitec',mixPriority:'direct',speakers:'up10',level:65,limit:65,realV8_engine:77,realV8_exhaust:75,realV8_bass:62});
const cfg=resolveSettings(k=>values[k],'comfort'),synth=new Synth();
// [seconds, crank RPM, normalized load, speed kph, gear]
const points=[[0,850,.08,0,1],[1.5,850,.08,0,1],[5,3900,.9,45,2],[5.3,2350,.6,47,3],
 [9.5,4300,.95,85,3],[9.8,2450,.5,86,4],[12,3400,.75,105,4],
 [12.4,3300,.03,104,4],[15.5,1550,.01,40,4],[17,850,.06,0,1],[18,850,.06,0,1]];
const blocks=[];let i=0;
for(let frame=0;frame<900;frame++){
 const t=frame*.02;while(i+1<points.length-1&&t>=points[i+1][0])i++;
 const a=points[i],b=points[i+1],f=(t-a[0])/(b[0]-a[0]);
 const interpolate=k=>a[k]+(b[k]-a[k])*f;
 const data={rpm:interpolate(1),engine:'running',speed:interpolate(3),stage:'D',gear:a[4],torque:interpolate(2)*820,pedal:{value:interpolate(2),at:frame*20,sequence:frame}};
 blocks.push(synth.render(data,cfg,2));
}
const pcm=Buffer.concat(blocks),h=Buffer.alloc(44);
h.write('RIFF',0);h.writeUInt32LE(pcm.length+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
h.writeUInt32LE(48000,24);h.writeUInt32LE(192000,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
fs.writeFileSync(process.argv[3],Buffer.concat([h,pcm]));
let peak=0,sum=0;for(let i=0;i<pcm.length;i+=2){const n=pcm.readInt16LE(i)/32768;peak=Math.max(peak,Math.abs(n));sum+=n*n;}
console.log(JSON.stringify({version:spec.version,seconds:18,peak,rms:Math.sqrt(sum/(pcm.length/2)),recordedRpmKnown:false,vehicleSignalSource:'simulated preview only',recording:'NOVITEC CC BY 3.0',profile:'real_v8_novitec',mixPriority:'direct',level:65,limit:65}));
