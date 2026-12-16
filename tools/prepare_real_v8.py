#!/usr/bin/env python3
"""Convert the pinned, CC BY 3.0 source pack to a local 24 kHz PCM bank.
Input WAVs are the upstream pitch-flattened loops; reference RPMs are estimates.
"""
import argparse, hashlib, json, pathlib, subprocess, wave
import numpy as np
from scipy.signal import resample_poly

ROOT = pathlib.Path(__file__).resolve().parents[1]
UPSTREAM = "3a3875f33f4025b05472bc1312eba1b3e0debac7"
PACK = "https://github.com/justinagaudelli-eng/supercar-engine-sound/tree/" + UPSTREAM + "/public/samples/temerario"
SOURCE = "https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_with_Novitec_exhaust_-_engine_and_exhaust_sound_(YouTube_iSInroGsLfU).opus"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input",type=pathlib.Path)
    args = parser.parse_args()
    target = ROOT / "apps/patryklars6_motor_sound/real-v8"
    target.mkdir(exist_ok=True)
    sounds=[]
    for layer,rpms in (("on",range(1000,8001,1000)),("off",range(2000,9001,1000))):
        for rpm in rpms:
            f=args.input/f"{layer}_{rpm}.wav"
            raw=f.read_bytes()
            with wave.open(str(f)) as wav:
                if (wav.getframerate(),wav.getnchannels(),wav.getsampwidth())!=(48000,1,2):
                    raise ValueError(f"Unexpected audio format in {f}")
                a=np.frombuffer(wav.readframes(wav.getnframes()),dtype="<i2").astype(np.float64)/32768
            a=resample_poly(a,1,2)
            a-=np.mean(a)
            # One common gain across the whole pack; preserve relative load loudness.
            a*=1.6
            # Keep the upstream loop seam and add a short equal-weight overlap
            # to eliminate discontinuity at the join after resampling.
            n=min(144,len(a)//8)
            t=np.linspace(0,1,n)
            seam=a[-n:]*(1-t)+a[:n]*t
            a=np.concatenate((seam,a[n:-n]))
            if np.max(np.abs(a))>=1: raise ValueError("Unexpected peak")
            pcm=np.round(a*32767).astype("<i2").tobytes()
            name=f"{layer}-{rpm}.pcm"
            (target/name).write_bytes(pcm)
            sounds.append({"layer":layer,"rpm":rpm,"file":name,"frames":len(a),"sha256":hashlib.sha256(pcm).hexdigest(),
                "sourceFile":f.name,"sourceGitBlob":hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()})
    m={"schema":1,"sampleRate":24000,"channels":1,"format":"S16LE","sourcePack":PACK,"sourceCommit":UPSTREAM,
        "recordedRpmKnown":False,"reference":"upstream pitch-estimated loop anchors; not RPM measured during recording",
        "credits":{"title":"Lamborghini Temerario with Novitec exhaust - engine and exhaust sound","author":"NOVITEC","license":"CC BY 3.0",
                   "licenseUrl":"https://creativecommons.org/licenses/by/3.0/","url":SOURCE,
                   "changes":"upstream excerpts pitch-flattened to constant rpm, looped and level-matched; LUXO resampled to mono 24 kHz PCM, DC removed, common gain and seam overlap"},
        "loops":sounds}
    (target/"manifest.json").write_text(json.dumps(m,indent=2)+"\n")
    (target/"ATTRIBUTION.md").write_text("# Real V8 recording bank\n\n"
        "Recording: NOVITEC, Lamborghini Temerario with Novitec exhaust, [original source]("+SOURCE+"), "
        "[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Processed source pack]("+PACK+").\n\n"
        "The source pack uses excerpts pitch-flattened, looped and level-matched. LUXO resampled to 24 kHz mono PCM, removed DC, "
        "applied one common gain and a short seam overlap, then dynamically mixes estimated RPM anchors and load layers. "
        "These are real recording excerpts, not a measured dyno grid, isolated engine/exhaust stems, or BMW M5 recordings. No endorsement implied.\n")
if __name__=="__main__": main()
