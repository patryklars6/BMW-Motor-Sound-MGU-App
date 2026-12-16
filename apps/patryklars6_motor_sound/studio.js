'use strict';
// LUXO integration of Active Sound by NamelsMissing (GPL-3.0).
const { PROFILES } = require('./engines');
const { EngineSynth } = require('./synth');
const FRAMES = 960, RATE = 48000;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const originals = [
    { id: 'luxo_touring', base: 'v8_cross', name: 'LUXO V8 Touring', pipe: 3.8, tone: 610, bright: 1800, rough: .14 },
    { id: 'luxo_d530', base: 'diesel6', name: 'LUXO 530d Sport', pipe: 3.4, tone: 780, bright: 2100, rough: .13 },
    { id: 'luxo_gt', base: 'v12', name: 'LUXO V12 Grand Touring', pipe: 3.6, tone: 1000, bright: 2700, rough: .035 }
].map(p => Object.assign({}, PROFILES.find(x => x.id === p.base), p));
const BANK = originals.concat(PROFILES);
const AUTO = { v6: 'inline6', v8: 'luxo_touring', f90: 'v8_cross', m: 'v8_flat', diesel: 'luxo_d530', individual: 'luxo_gt' };
const select = (id, legacy) => BANK.find(p => p.id === id) || BANK.find(p => p.id === AUTO[legacy]) || BANK[0];
function studioTune(v) {
    return {
        bass: v.bassGain * v.bass * 2, rasp: v.engine * v.engineGain * 2,
        intake: v.engine * v.engineGain * 2, pipe: v.exhaust * v.exhaustGain * 2,
        turbo: v.turbo * v.turboGain * 2, bov: v.lift * v.liftGain * 2,
        pops: v.bang * v.bangRate * v.bangVolume * 2,
        bangs: v.bang * v.bangVolume * v.hardness * 2,
        clatter: v.engineGain, whine: v.engineGain
    };
}
class Studio {
    constructor() { this.reset(); }
    reset() { this.engine = null; this.profile = null; this.tuneKey = ''; this.gain = 0; }
    allows(data,cfg) {
        return cfg.enabled && !!cfg.profileId && cfg.gain > 0 && data.engine === 'running' &&
            Number.isFinite(data.rpm) && data.rpm >= 400 && data.rpm <= 12000 &&
            (cfg.voice.engineGain > 0 || cfg.voice.exhaustGain > 0) &&
            (select(cfg.studioProfile,cfg.profileId).source !== 'speed' || Number.isFinite(data.speed));
    }
    block(data,cfg,channels,matrix) {
        const pcm = Buffer.alloc(FRAMES * channels * 2);
        if (!this.allows(data,cfg)) { this.reset(); return pcm; }
        const profile = select(cfg.studioProfile,cfg.profileId), tune = studioTune(cfg.voice);
        const key = JSON.stringify(tune);
        if (!this.engine || this.profile !== profile.id) {
            this.engine = new EngineSynth(RATE,profile,0x89d7aa,tune);
            this.engine.setCharacter('detailed'); this.profile = profile.id; this.tuneKey = key; this.gain = 0;
        } else if (key !== this.tuneKey) { this.engine.setTune(tune); this.tuneKey = key; }
        const load = Number.isFinite(data.torque) ? clamp(data.torque / cfg.torqueMax,0,1)
            : data.pedal && Number.isFinite(data.pedal.value) ? clamp(data.pedal.value,0,1) : 0;
        // Exact measured crankshaft RPM; speed-based tonal profile deliberately follows speed.
        const rpm = profile.source === 'speed' ? clamp(data.speed / 240,0,1) * profile.redline : data.rpm;
        const level = Math.max(cfg.voice.engine * cfg.voice.engineGain,cfg.voice.exhaust * cfg.voice.exhaustGain);
        this.engine.set(rpm,load,true,clamp(cfg.gain * level,0,1));
        const l = new Float32Array(FRAMES), r = new Float32Array(FRAMES);
        this.engine.render(l,r,FRAMES);
        const route = matrix(cfg.routes,channels);
        // Stereo program, not independently isolated engine/exhaust buses.
        const mix = route[0].map((x,i) => (x + route[2][i]) * .5);
        for (let n=0;n<FRAMES;n++) {
            this.gain += (1-this.gain)*.002;
            for (let c=0;c<channels;c++) {
                const signal = channels===5 && c===4 ? (l[n]+r[n])*.5 : c%2===0 ? l[n] : r[n];
                const v = Number.isFinite(signal) ? clamp(signal * mix[c] * this.gain,-.36,.36) : 0;
                pcm.writeInt16LE(Math.round(v*32767),(n*channels+c)*2);
            }
        }
        return pcm;
    }
}
module.exports = { Studio, BANK, select, studioTune };
