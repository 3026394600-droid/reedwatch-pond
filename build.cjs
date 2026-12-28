'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'reference',name),'utf8');
const out=process.argv[3];
if(process.argv[2]!=='--single'||!out?.endsWith('.html'))throw Error('node build.cjs --single NEWFILE.html');
let count=0;
const html=read('index.html')
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
  const license=name.endsWith('.min.js')?'/*\n'+read('../engine/PHASER-LICENSE.md')+'\n*/\n':'';
  const content=license+read(name);assert(!/<\/script/i.test(content));count++;
  return '<script>\n'+content+'\n</script>'
 });
assert.equal(count,5);assert(!/<script src|<link rel="stylesheet"/.test(html));
fs.writeFileSync(out,html,{flag:'wx'});console.log('Single-file game created');
