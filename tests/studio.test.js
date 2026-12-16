'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const src=path.join(process.env.LUXO_TEST_PACKAGE,'javascript');
const {Synth,resolveSettings}=require(path.join(src,'sound'));
const {BANK}=require(path.join(src,'studio'));
const {CarPlayOutput,RoutedOutput,trusted}=require(path.join(src,'carplay-output'));
const {parked}=require(path.join(src,'studio-view'));
const {EventEmitter}=require('node:events');
const spec=require('../apps/patryklars6_motor_sound/app.json');
function cfg(profile,overrides){
  const values=Object.fromEntries(spec.settings.map(s=>[s.key,s.default]));
  Object.assign(values,{enabled:true,autoMode:false,soundEngine:'studio',studioProfile:profile,speakers:'up10'},overrides);
  return resolveSettings(k=>values[k],'comfort');
}
test('Studio: 25 profiles each produce distinct audible bounded PCM, real RPM influences frequency, stale RPM mutes',()=>{
  assert.equal(BANK.length,25);
  const data={rpm:1900,engine:'running',speed:55,stage:'D',gear:4,torque:480,pedal:{value:.7}};
  const hashes=new Set();
  for(const p of BANK){
    const s=new Synth(), c=cfg(p.id);
    let pcm;
    for(let i=0;i<16;i++)pcm=s.render(data,c,2);
    let peak=0;for(let i=0;i<pcm.length;i+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
    assert.ok(peak>0&&peak<=11800,p.id+': '+peak); hashes.add(require('node:crypto').createHash('sha256').update(pcm).digest('hex'));
    assert.equal(s.studio.engine.tRpm,p.source==='speed'?data.speed/240*p.redline:data.rpm);
    assert.ok(s.render({...data,rpm:null},c,2).every(v=>v===0));
  }
  assert.equal(hashes.size,25);
});
test('Studio settings retain original recorded engine as upgrade default; mute and engine-off fail silent',()=>{
  const data={rpm:2300,engine:'running',speed:50,stage:'D',gear:3,torque:500};
  const s=new Synth();
  assert.equal(resolveSettings(()=>undefined,'comfort').soundEngine,'recorded');
  assert.ok(s.render(data,cfg('v12',{enabled:false}),2).every(x=>x===0));
  assert.ok(s.render({...data,engine:'off'},cfg('v12'),2).every(x=>x===0));
  assert.ok(s.render(data,cfg('v12',{v8_engineOn:false,v8_exhaustOn:false}),2).every(x=>x===0));
});
test('Display light studio can only start with P, measured zero speed and stopped engine',()=>{
  const ok={rpm:0,speed:0,stage:'P',engine:'off'};
  assert.equal(parked(ok),true);
  for(const changes of [{speed:1},{speed:null},{stage:'D'},{rpm:850},{engine:null}])assert.equal(parked({...ok,...changes}),false);
});
test('CarPlay client uses verified length framing and does not displace a competing stream',async()=>{
  let t=1000,opened=0,other=true, writes=[],socket;
  const tick=()=>new Promise(r=>setImmediate(r));
  const output=new CarPlayOutput(()=>t,{trusted:()=>true,status:()=>Promise.resolve({carplay:{enabled:true,filter:{mix_state:2}},mix:{active:other,source:'active_sound'}}),connect:()=>{
    opened++;socket=new EventEmitter();socket.write=x=>{writes.push(x);return true;};socket.destroy=()=>{};return socket;
  }});
  output.tick();await tick();assert.equal(opened,0);assert.match(output.detail,/Anderen/);
  other=false;t+=4000;output.tick();await tick();assert.equal(opened,1);
  socket.emit('connect');assert.equal(JSON.parse(writes[0]).source,'patryklars6_motor_sound');
  socket.emit('data',Buffer.from('{"ok":true,"protocol":1,"rate":48000}\n'));
  assert.equal(output.channels,2);assert.equal(output.extraBlocks(),2);
  output.write(Buffer.alloc(3840,7));assert.equal(writes[1].readUInt32LE(0),3840);assert.equal(writes[1].length,3844);
  output.tick(false);assert.equal(output.channels,0);
});
test('CarPlay trust rejects wrong ownership/mode and accepts published root service permissions',()=>{
  const dir={isDirectory:()=>true,uid:0,gid:12202,mode:0o770};
  const sock={isSocket:()=>true,uid:0,gid:12202,mode:0o660};
  const fixture=(d,s)=>({lstatSync:p=>p.endsWith('.sock')?s:d});
  assert.equal(trusted('/run/mgu-equalizer-dsp/mix.sock',fixture(dir,sock)),true);
  assert.equal(trusted('/run/mgu-equalizer-dsp/mix.sock',fixture({...dir,mode:0o777},sock)),false);
  assert.equal(trusted('/run/mgu-equalizer-dsp/mix.sock',fixture(dir,{...sock,uid:1000})),false);
});

test('Real V8 uses 16 verified real recording loops and varies with true RPM and load',()=>{
  const {loadBank,RealV8}=require(path.join(src,'real-v8'));
  const bank=loadBank();assert.equal(bank.error,null);assert.equal(bank.groups.on.length,8);assert.equal(bank.groups.off.length,8);
  function block(rpm,load){const synth=new RealV8();synth.setMix(.8,.8,.5);synth.set(rpm,load,true,.5);
    const l=new Float32Array(960),r=new Float32Array(960);
    for(let i=0;i<20;i++)synth.render(l,r,960);
    return Array.from(l);}
  const on=block(2400,.9),off=block(2400,.01),higher=block(3500,.9);
  assert.notDeepEqual(on,off);assert.notDeepEqual(on,higher);assert.ok(on.some(x=>Math.abs(x)>.01));
  assert.ok(on.every(x=>Number.isFinite(x)&&Math.abs(x)<=.361));
});
test('Studio profile change crossfades for 120 ms and limits simultaneous voices to two, even during rapid switching',()=>{
  const s=new Synth(),data={rpm:1900,engine:'running',speed:55,stage:'D',gear:4,torque:480};
  for(let i=0;i<10;i++)s.render(data,cfg('real_v8_novitec'),2);
  assert.equal(s.studio.active.profile.id,'real_v8_novitec');
  s.render(data,cfg('v8_cross'),2);assert.equal(s.studio.previous.profile.id,'real_v8_novitec');assert.equal(s.studio.fade,960);
  s.render(data,cfg('v12'),2);assert.equal(s.studio.active.profile.id,'v8_cross');assert.equal(s.studio.previous.profile.id,'real_v8_novitec');
  for(let i=0;i<4;i++)s.render(data,cfg('v12'),2);
  assert.equal(s.studio.previous,null);
  s.render(data,cfg('v12'),2);assert.equal(s.studio.active.profile.id,'v12');
  assert.ok(s.render({...data,rpm:null},cfg('v12'),2).every(x=>x===0));assert.equal(s.studio.previous,null);
});
test('User-adjustable background mix changes engine volume, not music or vehicle controls; peak limit retained',()=>{
  const low=cfg('real_v8_novitec',{mixPriority:'background',level:100,limit:40}),mid=cfg('real_v8_novitec',{mixPriority:'balanced',level:100,limit:40}),high=cfg('real_v8_novitec',{mixPriority:'direct',level:100,limit:40});
  assert.ok(low.gain<mid.gain&&mid.gain<high.gain);
  assert.equal(low.ceiling,.4);assert.equal(high.ceiling,.4);
  const data={rpm:2500,engine:'running',speed:55,stage:'D',gear:4,torque:480};
  function power(c){const s=new Synth();let b;for(let i=0;i<30;i++)b=s.render(data,c,2);let p=0;for(let i=0;i<b.length;i+=2)p+=b.readInt16LE(i)**2;return p;}
  assert.ok(power(low)<power(mid));assert.ok(power(mid)<power(high));
});

test('Real V8 preserves existing profile controls and has independently stored EQ and mute settings',()=>{
 const c=cfg('real_v8_novitec',{v8_engineOn:false,v8_engine:10,realV8_engine:80,realV8_exhaust:35});
 assert.equal(c.voice.engine,.8);assert.equal(c.voice.engineGain,1);assert.equal(c.voice.exhaust,.35);
 const s=new Synth(),data={rpm:1900,engine:'running',speed:55,stage:'D',gear:4,torque:480};
 assert.ok(s.render(data,cfg('real_v8_novitec',{realV8_engineOn:false,realV8_exhaustOn:false}),2).every(v=>v===0));
 const old=cfg('v8_cross',{v8_engine:10,realV8_engine:80});assert.equal(old.voice.engine,.1);
});

test('Speaker zone presets and independent trims change real five-channel PCM, but never claim stereo rear/center routing',()=>{
  const data={rpm:1900,engine:'running',speed:55,stage:'D',gear:4,torque:480};
  function peaks(c,n){const synth=new Synth();let pcm;for(let i=0;i<20;i++)pcm=synth.render(data,c,n);return Array.from({length:n},(_,ch)=>{let peak=0;for(let k=ch*2;k<pcm.length;k+=n*2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(k)));return peak;});}
  for(const profile of ['real_v8_novitec','v8_cross']){
    const full=cfg(profile,{speakerPreset:'individual',frontGain:100,rearGain:100,centerGain:100});
    const rearOnly=cfg(profile,{speakerPreset:'individual',frontGain:0,rearGain:100,centerGain:0});
    const p=peaks(full,5),r=peaks(rearOnly,5);
    assert.ok(p[0]>0&&p[2]>0&&p[4]>0);
    assert.deepEqual([r[0],r[1],r[4]],[0,0,0]);assert.ok(r[2]>0&&r[3]>0);
    assert.deepEqual(peaks(full,2),peaks(rearOnly,2));
    const touring=peaks(cfg(profile,{speakerPreset:'touring'}),5);
    assert.ok(touring[4]<p[4]*.2);
  }
  const recorded=cfg('real_v8_novitec',{soundEngine:'recorded',speakerPreset:'individual',frontGain:0,rearGain:100,centerGain:0});
  const p=peaks(recorded,5);assert.deepEqual([p[0],p[1],p[4]],[0,0,0]);assert.ok(p[2]>0);
});

test('Read-only CarPlay readiness permits a mapped ring before first producer and refuses competing or inactive DSP',async()=>{
    let opens=0;let state={carplay:{enabled:true,active:true,filter:{mix_state:1}},mix:{active:false}};
    const output=new CarPlayOutput(()=>0,{trusted:()=>true,status:async()=>state,connect:()=>{opens++;throw Error('must not connect');}});
    assert.equal((await output.readiness()).ready,true);
    state.mix={active:true,source:'active_sound'};
    assert.equal((await output.readiness()).ready,false);
    state.mix={active:false};state.carplay.filter.mix_state=0;
    assert.equal((await output.readiness()).ready,false);
    state.carplay.filter.mix_state=2;state.carplay.active=false;
    assert.equal((await output.readiness()).ready,false);
    assert.equal(opens,0);
});
