// prints Greek sentences of readings for translation: node tools/gtr_dump.js idx1 idx2 ...  (index in concatenated list, or id)
global.window={};const fs=require('fs'),path=require('path');const d=path.join(__dirname,'..','hellenika','data');
['texts.js','texts2.js','texts3.js'].forEach(f=>new Function('window',fs.readFileSync(path.join(d,f),'utf8'))(window));
const T=window.GRC_TEXTS;
function sent(s){return s.map((tk,i)=>(i===0||tk[2][0]==='u'?'':' ')+tk[0]).join('');}
process.argv.slice(2).forEach(a=>{const t=T.find(x=>String(x.id)===a)||T[+a];if(!t)return console.log('NO',a);console.log('### '+t.id+' | '+t.t+' | '+t.c+' | '+t.s.length+' sentences');t.s.forEach((s,i)=>console.log(i+': '+sent(s)));});
