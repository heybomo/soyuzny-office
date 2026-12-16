// Build only from game files. No directory traversal, contacts or third party dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const write=(file,value)=>writeFileSync(new URL(file,import.meta.url),value);
const uri=(file,type)=>'data:'+type+';base64,'+readFileSync(new URL(file,import.meta.url)).toString('base64');
// Keep index.html for the games catalogue. The offline copy opens the Moscow demo.
const html=read('office.html').replace('<html ','<html data-start="demo" ');
if(!html.includes('<html data-start="demo"'))throw Error('Missing office start mode');
const css=(read('office.css')+'\n'+read('office-caption.css')).replace(/url\((nunito-[\w-]+\.woff2)\)/g,(_,name)=>'url('+uri(name,'font/woff2')+')');
const scripts=[];
const single=html
  .replace('href="./index.html"','href="https://heybomo.github.io/soyuzny-office/"')
  .replace(/<link rel="stylesheet" href="office-caption\.css\?v=\d+">/,'')
  .replace(/<a href="\.\/soyuzny-office-offline.html".*?<\/a>/,'')
  .replace(/<link rel="stylesheet" href="office\.css\?v=\d+">/,()=>'<style>'+css+'</style>')
  .replace('href="sign.svg"','href="'+uri('sign.svg','image/svg+xml')+'"')
  .replace('src="soyuzny.svg"','src="'+uri('soyuzny.svg','image/svg+xml')+'"')
  .replace('title="Все игры"','title="Все игры · Нужен интернет"')
  .replace(/<script defer src="(office[\w-]*\.js)\?v=\d+"><\/script>/g,(_,name)=>{scripts.push(read(name));return ''})
  .replace('</body>',()=>'<script>\n'+scripts.join('\n;\n')+'\n</script>\n</body>');
if(scripts.length!==11||single.includes('<script defer')||single.includes('<link rel="stylesheet"'))throw Error('Missing office resources');
write('soyuzny-office-offline.html',single);
