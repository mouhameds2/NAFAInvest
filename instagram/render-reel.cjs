// Usage : node instagram/render-reel.cjs valeurs-reel.json sortie.mp4
// Fabrique un Reel vertical 1080x1920 de 29 s (sans son) à partir de reel-template.html.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const vals=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const out=path.resolve(process.argv[3]);
let html=fs.readFileSync(path.join(__dirname,'reel-template.html'),'utf8');
for(const [k,v] of Object.entries(vals)) html=html.split('{{'+k+'}}').join(String(v));
const left=html.match(/{{[A-Z0-9_]+}}/g);if(left){console.error('Valeurs manquantes :',[...new Set(left)].join(' '));process.exit(1)}
const tmp=path.join(__dirname,'_reel.html');fs.writeFileSync(tmp,html);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+tmp);await p.waitForTimeout(300);
const part=out.replace(/\.mp4$/,'')+'.partiel.mp4';
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',part],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<29*30;i++){await p.evaluate(t=>setTime(t),i/30);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));await b.close();fs.unlinkSync(tmp);
if(code!==0){console.error('ffmpeg a échoué');process.exit(1)}fs.renameSync(part,out);console.log('OK',out);})();
