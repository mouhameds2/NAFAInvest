// Vidéo verticale 1080x1920 où Modou parle avec une voix enregistrée ou clonée.
// 1) node instagram/render-modou.cjs --texte scenario.json            -> affiche le texte à faire lire
// 2) node instagram/render-modou.cjs scenario.json voix.mp3 sortie.mp4 -> monte la vidéo
// Entre les deux : python3 instagram/caler-voix.py scenario.json voix.mp3 (cale les phrases sur la voix ; sans lui, calage estimé)
// Option : --images dossier (à la fin) enregistre aussi une image par scène pour contrôle.
const fs=require('fs'),path=require('path');const {spawn,spawnSync}=require('child_process');
const die=m=>{console.error('ERREUR : '+m);process.exit(1)};
const TYPES=['accroche','nombre','notion','points','calcul','courbe','risque'],POSES=['salue','parle','montre','pense','repos'];
function lire(f){const d=JSON.parse(fs.readFileSync(f,'utf8'));if(!Array.isArray(d.scenes)||d.scenes.length<3||d.scenes.length>9)die('il faut de 3 à 9 scènes');
d.scenes.forEach((s,i)=>{if(!TYPES.includes(s.type))die(`scène ${i+1} : type inconnu « ${s.type} » (${TYPES.join(', ')})`);if(s.pose&&!POSES.includes(s.pose))die(`scène ${i+1} : pose inconnue`);if(!s.phrases?.length||s.phrases.some(p=>!p.affiche||!p.lu))die(`scène ${i+1} : chaque phrase doit avoir "affiche" et "lu"`)});
if(d.scenes[0].type!=='accroche')die('la première scène doit être de type accroche');if(d.scenes[d.scenes.length-1].type!=='risque')die('la dernière scène doit être de type risque');return d}
(async()=>{let a=process.argv.slice(2);
if(a[0]==='--texte'){const t=lire(a[1]).scenes.flatMap(s=>s.phrases.map(p=>p.lu.trim())).join(' ');if(/\d/.test(t))die('écrire les nombres en toutes lettres dans "lu" : '+t.match(/\S*\d\S*/g).join(' '));console.log(t);return}
let imgs=null;const k=a.indexOf('--images');if(k>=0){imgs=path.resolve(a[k+1]);a.splice(k,2);fs.mkdirSync(imgs,{recursive:true})}
const [sc,voix,sortie]=a;if(!sortie)die('usage : scenario.json voix.mp3 sortie.mp4');const d=lire(sc),out=path.resolve(sortie);
const r=spawnSync('ffmpeg',['-v','error','-i',voix,'-ar','48000','-ac','1','-f','s16le','-'],{maxBuffer:2**30});if(r.status!==0||!r.stdout.length)die('audio illisible');
const pcm=new Int16Array(r.stdout.buffer,r.stdout.byteOffset,r.stdout.length>>1),dur=pcm.length/48000;if(dur<12||dur>75)die(`durée audio inattendue : ${dur.toFixed(1)} s`);
const rms=n=>{const o=[];for(let i=0;i<pcm.length;i+=n){let q=0,j=i;for(;j<i+n&&j<pcm.length;j++)q+=pcm[j]*pcm[j];o.push(Math.sqrt(q/(j-i))/32768)}return o};
const e=rms(1600),m=[...e].sort((x,y)=>x-y)[Math.floor(e.length*.95)];if(m<.01)die('audio presque muet');const env=e.map(v=>+Math.min(1,Math.max(0,v/m-.12)).toFixed(3));
// Calage : chaque phrase se termine sur la pause la plus plausible, proche de sa place attendue.
const fin=rms(480),pauses=[];let deb=-1;fin.forEach((v,i)=>{if(v<m*.2){if(deb<0)deb=i}else{if(deb>0&&i-deb>=9)pauses.push({t:i/100-.03,d:(i-deb)/100});deb=-1}});
const ph=d.scenes.flatMap((s,i)=>s.phrases.map(p=>({i,fort:/[.!?]\s*$/.test(p.lu)?26:9,n:(p.lu.toLowerCase().match(/[aeiouyàâäéèêëîïôöùûü]+/g)||[1]).length+p.lu.length/9+(/[.!?:]\s*$/.test(p.lu)?1.5:.6)}))),tot=ph.reduce((q,p)=>q+p.n,0);let c=0;const att=ph.map(p=>(c+=p.n)/tot*dur).slice(0,-1);
const cand=[...pauses,...att.map(t=>({t,d:-.35}))].sort((x,y)=>x.t-y.t);let best=cand.map(q=>({c:((q.t-att[0])/.7)**2-q.d*ph[0].fort,p:null,q}));const lignes=[best];
for(let j=1;j<att.length;j++){const prev=lignes[j-1];lignes.push(cand.map((q,x)=>{let b=null;const ecart=att[j]-att[j-1];for(let y=0;y<x;y++){const pr=prev[y],w=q.t-cand[y].t;if(!pr||w<.35)continue;const co=pr.c+((w-ecart)/.8)**2+((q.t-att[j])/2.2)**2-q.d*ph[j].fort;if(!b||co<b.c)b={c:co,p:pr,q}}return b}))}
let f=att.length?lignes[lignes.length-1].filter(Boolean).sort((x,y)=>x.c-y.c)[0]:null;const bornes=[];while(f){bornes.unshift(f.q.t);f=f.p}
const connus=d.scenes.flatMap(s=>s.phrases.map(p=>p.t)),exact=connus.every((t,i)=>typeof t==='number'&&t<dur&&(i?t>connus[i-1]:t===0));
const T=exact?connus:bornes.length===att.length?[0,...bornes]:[0,...att];let z=0;d.scenes.forEach(s=>{s.phrases.forEach(p=>p.t=T[z++]);s.t=s.phrases[0].t});
console.log('Calage '+(exact?'par reconnaissance vocale':'estimé')+' :',d.scenes.map(s=>s.t.toFixed(1)+' '+s.type).join(' | '));
const {chromium}=require('playwright');const D=dur+2.6,html=path.join(__dirname,'modou-template.html');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',x=>{console.error('ERREUR page :',x.message);process.exitCode=1});
await p.goto('file://'+html);await p.evaluate(([d,env,fin,logo])=>prepare(d,env,fin,logo),[d,env,dur+.15,'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../public/logo-nafa-invest.png')).toString('base64')]);
const im=async t=>Buffer.from((await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},t)).split(',')[1],'base64');
if(imgs){for(let i=0;i<=d.scenes.length;i++){const t=i<d.scenes.length?((d.scenes[i+1]?.t??dur)-.12):D-.3;fs.writeFileSync(path.join(imgs,`scene-${i+1}.jpg`),await im(t))}}
const part=out.replace(/\.mp4$/,'')+'.partiel.mp4';
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',voix,'-map','0:v','-map','1:a','-af','loudnorm=I=-15:TP=-1.5,apad','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ar','48000','-t',D.toFixed(2),'-movflags','+faststart',part],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.floor(D*30);i++){if(!ff.stdin.write(await im(i/30)))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));await b.close();if(code!==0||process.exitCode)die('le montage a échoué');fs.renameSync(part,out);console.log('OK',out,D.toFixed(1)+' s')})();
