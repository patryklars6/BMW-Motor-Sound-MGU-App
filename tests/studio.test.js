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
test('Studio: 24 profiles each produce distinct audible bounded PCM, real RPM influences frequency, stale RPM mutes',()=>{
  assert.equal(BANK.length,24);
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
  assert.equal(hashes.size,24);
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
