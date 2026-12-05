// Usage : node instagram/render.cjs valeurs.json public/instagram/brvm-AAAA-MM-JJ.png
// valeurs.json : {"DATES":"30 nov.<br>– 4 déc. 2026","VARIATION":"+7,8", ...}
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
(async()=>{const vals=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let html=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
for(const [k,v] of Object.entries(vals)) html=html.split('{{'+k+'}}').join(v);
const left=html.match(/{{[A-Z0-9_]+}}/g);if(left){console.error('Valeurs manquantes :',left.join(' '));process.exit(1)}
const tmp=path.join(__dirname,'_rendu.html');fs.writeFileSync(tmp,html);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://'+tmp);await p.waitForTimeout(300);await p.screenshot({path:process.argv[3]});await b.close();fs.unlinkSync(tmp);
console.log('OK',process.argv[3]);})();
