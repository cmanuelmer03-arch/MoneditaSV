// Opcional: genera css/tailwind.css para quitar la compilación en el navegador (carga más rápida)
const fs=require('fs'),{execSync}=require('child_process');
const extend={};
for(const f of fs.readdirSync('js').filter(f=>/^tailwind\..*js$/.test(f))){const t={};new Function('tailwind',fs.readFileSync('js/'+f,'utf8'))(t);
  for(const [k,v] of Object.entries(t.config.theme.extend))extend[k]={...extend[k],...v};}
fs.writeFileSync('tw.tmp.js',`module.exports={darkMode:'class',content:['./*.html','./js/*.js'],theme:{extend:${JSON.stringify(extend)}},plugins:[require('@tailwindcss/forms'),require('@tailwindcss/container-queries')]}`);
fs.writeFileSync('tw.tmp.css','@tailwind base;@tailwind components;@tailwind utilities;');
execSync('npx tailwindcss -c tw.tmp.js -i tw.tmp.css -o css/tailwind.css --minify',{stdio:'inherit'});
for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){
  fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/<script[^>]*cdn\.tailwindcss[^>]*><\/script>/,'<link rel="stylesheet" href="css/tailwind.css">').replace(/<script[^>]*src="js\/tailwind\.[^"]*"><\/script>/g,''));}
fs.unlinkSync('tw.tmp.js');fs.unlinkSync('tw.tmp.css');
