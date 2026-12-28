# Usage : python3 caler-voix.py scenario.json voix.mp3
# Ajoute dans scenario.json l'instant "t" (secondes) où chaque phrase commence, par reconnaissance vocale.
# Installation : pip install sherpa-onnx numpy ; le modèle (environ 100 Mo) est téléchargé une fois dans /tmp.
import json, sys, os, glob, re, subprocess, tarfile, unicodedata, urllib.request, difflib
import numpy as np, sherpa_onnx
NOMS = ['sherpa-onnx-nemo-fast-conformer-ctc-be-de-en-es-fr-hr-it-pl-ru-uk-20k-int8', 'sherpa-onnx-nemo-fast-conformer-ctc-be-de-en-es-fr-hr-it-pl-ru-uk-20k']
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/'

def modele():
    for n in NOMS:
        if glob.glob(f'/tmp/{n}/*.onnx'): return f'/tmp/{n}'
    for n in NOMS:
        try:
            urllib.request.urlretrieve(URL + n + '.tar.bz2', '/tmp/modele.tar.bz2')
            with tarfile.open('/tmp/modele.tar.bz2') as t: t.extractall('/tmp', filter='data')
            return f'/tmp/{n}'
        except Exception as e: print('modèle indisponible', n, e)
    sys.exit('ERREUR : aucun modèle')

def net(s):
    s = unicodedata.normalize('NFD', s.lower().replace('œ', 'oe'))
    return re.sub(r'[^a-z]', '', s)

sc, voix = sys.argv[1:3]
d = json.load(open(sc, encoding='utf-8'))
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', voix, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
m = modele(); onnx = sorted(glob.glob(m + '/*.onnx'), key=lambda p: 'int8' not in p)[0]
r = sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=onnx, tokens=m + '/tokens.txt', num_threads=2)
s = r.create_stream(); s.accept_waveform(16000, x.astype('f')); r.decode_stream(s)
print('Entendu :', s.result.text)
ent, tps = '', []
for tok, t in zip(s.result.tokens, s.result.timestamps):
    c = net(tok); ent += c; tps += [t] * len(c)
phrases = [p for q in d['scenes'] for p in q['phrases']]
att, deb = '', []
for p in phrases: deb.append(len(att)); att += net(p['lu'])
sm = difflib.SequenceMatcher(None, att, ent, autojunk=False)
pts = [(a + k, tps[b + k]) for a, b, n in sm.get_matching_blocks() if n >= 3 for k in range(n)]
taux = sum(n for _, _, n in sm.get_matching_blocks()) / len(att)
print(f'Texte reconnu : {taux:.0%}')
if taux < .7: sys.exit('ERREUR : la voix ne correspond pas assez au texte')
xs, ys = zip(*pts)
ts = [max(0, float(np.interp(k, xs, ys)) - .12) for k in deb]; ts[0] = 0
# recule jusqu'au creux de volume le plus proche
rms = np.sqrt(np.convolve(x ** 2, np.ones(800) / 800, 'same'))
for i in range(1, len(ts)):
    a, b = int(max(0, ts[i] - .3) * 16000), int((ts[i] + .15) * 16000)
    ts[i] = (a + int(np.argmin(rms[a:b]))) / 16000
if any(b - a < .3 for a, b in zip(ts, ts[1:])): sys.exit('ERREUR : calage incohérent')
for p, t in zip(phrases, ts): p['t'] = round(t, 2)
json.dump(d, open(sc, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('Débuts :', ' '.join(f'{t:.1f}' for t in ts))
