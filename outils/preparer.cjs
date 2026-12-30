/* Met boutique.json en accord avec les zips : poids, controle et empreinte de chaque version. A lancer apres chaque changement.
   node outils/preparer.cjs chemin/vers/tiroir/index.html [--connaitre appli version fichier.zip]...
   L'empreinte sert a reconnaitre une appli importee a la main. « --connaitre » l'ajoute pour une version qui n'est pas dans la Boutique. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{chromium}=require('playwright');
const racine=path.join(__dirname,'..'),liste=path.join(racine,'boutique.json'),[tiroir,...reste]=process.argv.slice(2);
(async()=>{
  const b=JSON.parse(fs.readFileSync(liste,'utf8')),nav=await chromium.launch(),p=await nav.newPage();
  await p.route('http://tiroir.test/**',r=>r.request().url()==='http://tiroir.test/'?r.fulfill({contentType:'text/html',body:fs.readFileSync(tiroir)}):r.abort());
  await p.addInitScript(()=>Object.defineProperty(window,'isSecureContext',{value:true}));
  const lire=async f=>{await p.setInputFiles('#zipOutil',f);return p.evaluate(async()=>{const a=await lire(document.getElementById('zipOutil').files[0]);return{html:a.html,nom:a.nom,icone:!!a.icone}})};
  await p.goto('http://tiroir.test/');await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.id='zipOutil';document.body.append(i)});
  /* Meme calcul que la fonction empreinte() de Tiroir. */
  const empreinte=h=>crypto.createHash('sha256').update([...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n').replace(/\r/g,'')).digest('hex').slice(0,16);
  const erreurs=[],voir=async(f,version,z)=>{const a=await lire(z);if(!a.icone)erreurs.push(f.nom+' '+version+' : pas d\'icône');
    if(!f.signes.every(s=>a.html.includes(s)))erreurs.push(f.nom+' '+version+' : signes introuvables, elle ne sera pas reconnue');f.empreintes[empreinte(a.html)]=version};
  for(const f of b.applis){
    for(const x of[f.icone,...f.images.map(i=>i.src)])if(!fs.existsSync(path.join(racine,x)))erreurs.push(f.nom+' : image absente '+x);
    for(const v of f.versions)if(v.zip){const z=path.join(racine,v.zip),o=fs.readFileSync(z);v.taille=o.length;v.controle=crypto.createHash('sha256').update(o).digest('hex');await voir(f,v.version,z)}}
  for(let i=0;i<reste.length;i+=4)await voir(b.applis.find(f=>f.id===reste[i+1]),reste[i+2],reste[i+3]);
  await nav.close();if(erreurs.length){console.error(erreurs.join('\n'));process.exit(1)}
  fs.writeFileSync(liste,JSON.stringify(b,null,1)+'\n');
  for(const f of b.applis)console.log(f.nom,f.versions[0].version,(f.versions[0].taille/1e6).toFixed(2)+' Mo',JSON.stringify(f.empreintes))})();
