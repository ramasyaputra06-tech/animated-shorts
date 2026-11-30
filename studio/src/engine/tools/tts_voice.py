#!/usr/bin/env python3
"""ENGINE tool: offline voice-over with Piper TTS when no recorded / ElevenLabs voice is available.
usage: python3 tts_voice.py <lines.json> <piper model .onnx> <out dir>
  lines.json : [{"shot": "hook", "text": "A police chief heard cannon fire.", "say": "optional spoken form", "pause": 0.25, "sfx": ["boom"]}, ...]
               text = what the captions show; say = what the voice reads (numbers spelled out); shot = starts a new shot at this line
               sfx  = sound effects on this line: "boom" (one per occurrence of the word boom/loudest... see SFX_AT), "rumble"
Writes <out>/voice.wav (voice + sfx bed, loudness-normalised to -14 LUFS), <out>/voice_dry.wav, <out>/words.json ([[w, s, e], ...]),
<out>/script.txt ([shot] markers) -> feed words.json + script.txt + voice.wav to timeline.py.
Word times inside a line are spread by syllable weight (no aligner needed); line starts/ends are exact."""
import json, re, subprocess, sys, os, wave, struct, math

lines_f, model, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
L = json.load(open(lines_f))
SR = 22050

def run(cmd, **kw): return subprocess.run(cmd, check=True, capture_output=True, **kw)
def dur(f): return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout)
def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if re.fullmatch(r'\d[\d,]*', w): return 4
    return max(1, len(re.findall(r'[aeiouy]+', w))) + 0.15 * len(w) / 4

segs, words, t, script = [], [], 0.0, []
for i, ln in enumerate(L):
    raw, trimmed = f'{out}/l{i:02d}_raw.wav', f'{out}/l{i:02d}.wav'
    run([sys.executable, '-m', 'piper', '-m', model, '-f', raw, '--length-scale', str(ln.get('rate', 0.9)), '--sentence-silence', '0.15'], input=(ln.get('say') or ln['text']).encode())
    # trim leading / trailing silence
    run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse', '-ar', str(SR), '-ac', '1', trimmed])
    d = dur(trimmed)
    toks = ln['text'].split(); wts = [syl(w) for w in toks]; tot = sum(wts)
    if ln.get('shot'): script.append(f"[{ln['shot']}]")
    script += toks
    a = t
    for w, k in zip(toks, wts):
        b = a + d * k / tot; words.append([w, round(a, 3), round(b - 0.02, 3)]); a = b
    segs.append((trimmed, t, d)); t += d + ln.get('pause', 0.22)
total = t + 0.4

# assemble the dry voice
filt, inputs = [], []
for j, (f, s, d) in enumerate(segs):
    inputs += ['-i', f]; filt.append(f'[{j}:a]adelay={int(s * 1000)}|{int(s * 1000)}[a{j}]')
mix = ''.join(f'[a{j}]' for j in range(len(segs)))
run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt) + f';{mix}amix=inputs={len(segs)}:normalize=0,apad=whole_dur={total:.3f}[v]', '-map', '[v]', '-ar', '44100', '-ac', '1', f'{out}/voice_dry.wav'])

# sound effects (synthesised: no sample libraries needed) at the words that ask for them
def boom_at(word_re):
    return [w[1] for w in words if re.search(word_re, w[0], re.I)]
sfx = []
for ln in L:
    for k in ln.get('sfx', []):
        if k == 'boom': sfx += [(s, 'boom') for s in boom_at(r'^(boom|another|loudest)')]
        if k == 'rumble': sfx += [(s, 'rumble') for s in boom_at(r'^exploded')]
        if k == 'wave': sfx += [(s, 'rumble') for s in boom_at(r'^waves$')]
        if k == 'siren': pass
sfx = sorted(set(sfx))
parts, filt, inputs = [], [], ['-i', f'{out}/voice_dry.wav']
for j, (s, kind) in enumerate(sfx):
    # boom: brown noise burst, low-passed, fast attack + long decay; rumble: longer, lower
    d = 1.6 if kind == 'boom' else 3.0
    src = f'anoisesrc=color=brown:duration={d}:amplitude=0.9:sample_rate=44100'
    inputs += ['-f', 'lavfi', '-i', src]
    fade = f'afade=t=in:d=0.01,afade=t=out:st=0.15:d={d - 0.15:.2f}:curve=exp' if kind == 'boom' else f'afade=t=in:d=0.3,afade=t=out:st=0.8:d={d - 0.8:.2f}'
    lp = 140 if kind == 'boom' else 90
    filt.append(f'[{j + 1}:a]lowpass=f={lp},lowpass=f={lp},{fade},volume={2.2 if kind == "boom" else 1.8},adelay={int(max(0, s - 0.05) * 1000)}|{int(max(0, s - 0.05) * 1000)}[s{j}]')
# a very quiet low drone bed under the whole voice (never stops, ~ -26 dB under the voice)
inputs += ['-f', 'lavfi', '-i', f'anoisesrc=color=pink:duration={total:.2f}:amplitude=0.05:sample_rate=44100']
nb = len(sfx) + 1
filt.append(f'[{nb}:a]lowpass=f=320,highpass=f=60,volume=0.5,afade=t=in:d=1.5,afade=t=out:st={total - 1.2:.2f}:d=1.2[bed]')
mix = '[0:a]' + ''.join(f'[s{j}]' for j in range(len(sfx))) + '[bed]'
filt.append(f'{mix}amix=inputs={len(sfx) + 2}:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=9[o]')
run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[o]', '-ar', '44100', '-ac', '2', '-t', f'{total:.3f}', f'{out}/voice.wav'])

json.dump(words, open(f'{out}/words.json', 'w'))
open(f'{out}/script.txt', 'w').write(' '.join(script) + '\n')
for f in os.listdir(out):
    if re.fullmatch(r'l\d\d(_raw)?\.wav', f): os.remove(f'{out}/{f}')
print(f'lines {len(L)} words {len(words)} sfx {len(sfx)} duration {total:.2f}s')
