// checks Greek translations: one English string per sentence; prints coverage
global.window={};const fs=require('fs'),path=require('path');const d=path.join(__dirname,'..','hellenika','data');
['texts.js','texts2.js','texts3.js'].forEach(f=>new Function('window',fs.readFileSync(path.join(d,f),'utf8'))(window));
fs.readdirSync(d).filter(f=>/^tr-texts-\d+\.js$/.test(f)).forEach(f=>new Function('window',fs.readFileSync(path.join(d,f),'utf8'))(window));
const T=window.GRC_TEXTS,R=window.GRC_TR||{};let n=0,w=0,tw=0,bad=0;
T.forEach(t=>{const c=t.s.reduce((a,s)=>a+s.length,0);tw+=c;const r=R[t.id];if(!r)return;if(r.length!==t.s.length||r.some(x=>!x||!x.trim())){bad++;console.log('PROBLEM',t.id,t.t,r.length,'vs',t.s.length);return;}n++;w+=c;});
Object.keys(R).forEach(k=>{if(!T.find(x=>String(x.id)===k))console.log('UNKNOWN ID',k)});
console.log('translated readings',n,'of',T.length,'; tokens',w,'of',tw,'; problems',bad);
