/* scan8.js: browser half of the second 2026-12-11 batch (regex8.py and the alternatim vocabulary in tree.py; merged by merge7.py). Run on the TML host; finds every text-topic pair that passes quotes2.py thresholds and is not yet in data/index.json. Generated from tree.py, regex6.py and regex7.py. */
const CFG={"RX":{"alternatim":"\\balternatim\\b[^.]{0,80}\\b(chor|cant|psall|organ|uers|respond|canit|canunt|modul)\\w*|\\b(chor|psall|organ|uers|respond|antiphon)\\w*[^.]{0,80}\\balternatim\\b|\\buox reciproca|\\bchor(i|o|us|is|orum|os)\\b[^.]{0,60}\\b(alternatim|alternis|uicissim|altern\\w*|reciproc\\w*)|\\b(alternis|uicissim|altern\\w*|reciproc\\w*)\\b[^.]{0,60}\\bchor(i|o|us|is|orum|os)\\b|\\b(dextr|sinistr)\\w* chor\\w*|\\bchor\\w* (dextr|sinistr)\\w*|\\borgan\\w*[^.]{0,60}\\b(uersus|uersum|uersiculos?|uersibus)\\b","definitions":"\\bmusica est\\b|\\bmusica (uero|autem|igitur|ergo) est\\b|\\bdefinitio\\w* music\\w*|\\bmusic\\w* (sic )?definitur\\b","theory-practice":"\\btheoric\\w*[^.]{0,40}\\bpractic\\w*|\\bpractic\\w*[^.]{0,40}\\btheoric\\w*|\\bspeculatiu\\w*","nature-art":"\\bnatur(a|ae|am)\\b[^.]{0,40}\\b(ars|artis|arte|artem|usus|usu)\\b|\\b(ars|artis|arte|artem|usus|usu)\\b[^.]{0,40}\\bnatur(a|ae|am)\\b","soul":"\\banim(a|ae|am|arum|as)\\b[^.]{0,40}\\b(music|harmon|numer|consonan|concord|melod|son)\\w*|\\b(music|harmon|consonan|melod)\\w*[^.]{0,40}\\banim(a|ae|am|arum|as)\\b","ear":"\\baur(is|es|ium|ibus)\\b|\\bauditu(s|i|m)?\\b|\\biudici\\w* (aur|sens|audit)\\w*","greek-theorists":"\\bptolom\\w*|\\bptolem\\w*|\\bphtolom\\w*|\\baristoxen\\w*|\\bnicomach\\w*|\\barchyt\\w*|\\bphilola\\w*|\\beuclid\\w*|\\bdidym\\w*","guido-cited":"\\bguid(o|onis|oni|onem)\\b|\\baretin\\w*","gregory":"\\bgregori(us|i|o|um)\\b","poets":"\\buirgil\\w*|\\bhorati(us|i|o|um)\\b|\\bouidi\\w*|\\bmaro(nis|ne)?\\b|\\bpoet(a|ae|arum|is)\\b","war":"\\bbell(um|o|i|is|orum|ic\\w*)\\b|\\bmilit(es|um|ibus|ar\\w*)\\b|\\bpugn(a|ae|am|ant|are)\\b|\\bproeli\\w*","banquets":"\\bconuiui\\w*|\\bnupti\\w*|\\bepul(ae|is|arum)\\b","mourning":"\\bfuner\\w*|\\bexequi\\w*|\\blugubr\\w*|\\bplanct\\w*|\\blamentatio\\w*","theatre":"\\btrag(o)?edi\\w*|\\bcom(o)?edi(a|ae|am|is|arum)\\b|\\btheatr\\w*|\\bscaen\\w*","tetrachords":"\\btetrachord\\w*|\\btetracord\\w*","letters":"\\blitter\\w* (capital|minut|duplic|gemin|grau|acut|superacut|latin|graec|monochord)\\w*|\\b(capital|minut|duplic|gemin)\\w* litter\\w*","semitones":"\\bsemiton\\w* (maius|minus|maior|minor|maiori|minori|perfect|imperfect)\\w*","octave":"\\bdiapason\\w*|\\bdiapente[^.]{0,20}\\bdiatessaron[^.]{0,20}\\bdiapason","fifth":"\\bdiapent\\w*","initia":"\\bprincipi(a|is|um) (ton|cant|antiphon|respons)\\w*|\\binceptio\\w*|\\bincipere (debet|potest|solet)|\\bincipiunt\\b","noeane":"\\bnoann?o\\w*|\\bnoeag\\w*|\\bnoean\\w*|\\bnonann\\w*|\\bneanne\\w*|\\bnoe(a|ag|ane)\\b","ascent-descent":"\\bascend\\w*[^.]{0,40}\\bdescend\\w*|\\bdescend\\w*[^.]{0,40}\\bascend\\w*","office-hours":"\\bmatutin\\w*|\\buesper(a|ae|as|is|arum)\\b|\\blaudes\\b|\\bcompletori\\w*|\\bnocturn\\w*","ambrosian":"\\bambrosian\\w*|\\bmediolan\\w*","gloria-patri":"\\bgloria patri\\b|\\bsicut erat\\b","magnificat":"\\bmagnificat\\b|\\bbenedictus\\b|\\bcantic(um|a|is|orum)\\b","maxima":"\\bmaxim(a|ae|am|as)\\b[^.]{0,20}\\b(not|figur|ual|perfect|imperfect)\\w*|\\bduplex longa\\b|\\bduplicem longam\\b|\\blarg(a|ae|am)\\b","caudae":"\\bcaud(a|ae|am|is|ata|atae|atis|atam|atur)\\b|\\btract(us|u|um) (sursum|deorsum|ascend|descend)\\w*","trinity":"\\btrinit\\w*|\\bternari\\w*[^.]{0,30}\\bperfect\\w*|\\bperfect\\w*[^.]{0,30}\\bternari\\w*","hemiola":"\\bhemiol\\w*|\\bhemiolia\\w*","penultimate":"\\bpenultim\\w*|\\bantepenultim\\w*","begin-end":"\\b(incip|inchoa|fini|termin)\\w*[^.]{0,40}\\b(perfect\\w* (consonan|concord|speci)|unison\\w*|octau\\w*|diapason)\\w*","leaps":"\\bsalt(us|u|ibus|ando|at)\\b|\\bgradatim\\b|\\bper gradus\\b|\\bper saltum\\b","faults":"\\buiti(um|a|is|orum|ose)\\b|\\bulula\\w*|\\bboa(re|nt|tus)\\b|\\bclamor\\w*","loud-soft":"\\balta uoce\\b|\\bsubmiss\\w*|\\bsummiss\\w*|\\bremiss\\w* uoc\\w*|\\buoc\\w* remiss\\w*|\\bdepressa uoce\\b","women":"\\bmulier\\w*|\\bfemin(a|ae|is|arum|as)\\b","clergy":"\\bmonach\\w*|\\bcleric\\w*|\\bsacerdo\\w*|\\bpresbyter\\w*|\\bcanonic(i|orum|is)\\b","strings":"\\bneru(i|is|orum|os)\\b|\\bfid(es|ibus|ium)\\b|\\bchord(ae|as|arum)\\b[^.]{0,30}\\b(instrument|cithar|lyr|testud|uiol|intend)\\w*"},"BROAD":{"ear":[5,1200],"guido-cited":[5,1200],"poets":[4,1500],"octave":[6,800],"fifth":[6,800],"clergy":[4,1500],"ascent-descent":[4,1500],"office-hours":[4,1500],"magnificat":[4,1500],"soul":[4,1500],"war":[4,1500]},"RARE":["alternatim","ambrosian","definitions","hemiola","noeane","trinity"]};
const RX=CFG.RX, RARE=new Set(CFG.RARE), BROAD=CFG.BROAD;
const ta=document.createElement('textarea');
const unesc=x=>{ta.innerHTML=x;return ta.value};
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/v/g,'u').replace(/j/g,'i').replace(/æ/g,'ae').replace(/œ/g,'oe');
const pagere=/<span class='pageNo'>\[(.*?)\]<\/span>/;
const pagereG=/<span class='pageNo'>\[(.*?)\]<\/span>/g;
const pystrip=(s,ch)=>{let a=0,b=s.length;while(a<b&&ch.includes(s[a]))a++;while(b>a&&ch.includes(s[b-1]))b--;return s.slice(a,b)};
function loclabel(p){p=pystrip(unesc(p).trim(),'<>');
 if(p.startsWith('f.'))return 'f. '+p.slice(2).replace(/\[\[\d+\]\]/g,'');
 if(/^\d+$/.test(p))return 'p. '+p; if(/^\d+[rv]$/.test(p))return 'f. '+p; return p}
const clean=x=>unesc(x.replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
const HD=/^(caput|capitulum|cap\.|de |incipit|explicit|liber|tractatus|quomodo|quid |quod |qualiter|prologus|prooemium|praefatio|rubrica|sequitur|pars |particula|distinctio)/i;
function ishead(q){ if(!(q.length>=4&&q.length<=140)||q.startsWith('['))return false;
 const L=[...q].filter(c=>/\p{L}/u.test(c)); const up=L.length&&L.filter(c=>c===c.toUpperCase()&&c!==c.toLowerCase()).length/L.length>.6;
 return !!(HD.test(q)||/\b(caput|capitulum)\b/i.test(q)||up)}
const R={};for(const k in RX)R[k]=RX[k].replace(/v/g,'u').replace(/j/g,'i');
const hitsOf=(k,s)=>[...s.matchAll(new RegExp(R[k],'g'))].map(m=>m.length>1?JSON.stringify(m.slice(1)):m[0]);
function scan(c,id,f){
 const i=f.indexOf('id="backToTop"'); const body=i>0?f.slice(i):f;
 let page='',head='';const sents=[];
 for(const pm of body.matchAll(/<p>([\s\S]*?)<\/p>/g)){const p=pm[1];
  const parts=p.split(pagere); const plain=clean(p.replace(pagereG,''));
  const q=pystrip(pystrip(plain.replace(/\s*\[[^\]]*\]\s*/g,'').trim(),'<>').trim(),' \t\n\r\x0b\x0c');
  if(ishead(q)){ if(parts.length>1)page=loclabel(parts[parts.length-2]); head=q; continue}
  parts.forEach((seg,j)=>{ if(j%2==1){page=loclabel(seg);return}
   for(let s of clean(seg).split(/(?<=[.?!])\s+(?=[A-Z\[])/)){s=s.trim(); if(s.split(/\s+/).filter(Boolean).length>=5)sents.push([page,head,s])}})}
 const full=norm(sents.map(x=>x[2]).join(' ')); const words=Math.max(1,full.split(/\s+/).filter(Boolean).length);
 const out={};const have=EXIST[c+'/'+id]||{};
 for(const k in R){ if(have[k]!==undefined)continue;const n=hitsOf(k,full).length; const [mn,per]=RARE.has(k)?[1,1e9]:BROAD[k]||[3,2500];
  if(n>=Math.max(mn,words/per)){const cand=[];const rx1=new RegExp(R[k]);
   sents.forEach(([pg,hd,s],ix)=>{const h=hitsOf(k,norm(s)); if(h.length){const L=s.split(/\s+/).filter(Boolean).length;
     cand.push([new Set(h).size*3+h.length-(L<8?2:0)+(rx1.test(norm(hd))?2:0),ix,pg,hd,s])}});
   cand.sort((a,b)=>b[0]-a[0]||a[1]-b[1]); const picked=cand.slice(0,BROAD[k]?2:3).sort((a,b)=>a[1]-b[1]);
   out[k]=[Math.round(n/words*100000)/10, picked.map(([_,ix,pg,hd,s])=>{const w=s.split(/\s+/).filter(Boolean);
     if(w.length>55){const ns=w.map(norm);let m=0;for(let ii=0;ii<w.length;ii++){if(rx1.test(ns.slice(ii,ii+3).join(' '))){m=ii;break}}
       const a=Math.max(0,m-20);s=(a>0?'… ':'')+w.slice(a,a+55).join(' ')+(a+55<w.length?' …':'')}
     return [pg,hd.slice(0,120),s]})]}}
 return out}
window.scan8=scan;window.R8={};window.R8err=[];window.R8seen=new Set();
const EXIST=await fetch('https://raw.githubusercontent.com/vaclavhrebec/vaclavhrebec.github.io/main/concordantia/data/index.json?'+Date.now()).then(r=>r.json());
const src=await fetch('https://raw.githubusercontent.com/vaclavhrebec/vaclavhrebec.github.io/main/concordantia/tml.js').then(r=>r.text());
const todo=JSON.parse(src.split('const TML=')[1].trim().replace(/;\s*$/,'')).map(o=>[o.c,o.id]);
async function worker(){while(todo.length){const [c,id]=todo.shift();
 try{const r=await fetch('/tml/'+c+'/'+id); if(!r.ok)throw r.status; const o=scan(c,id,await r.text()); R8seen.add(c+'/'+id); if(Object.keys(o).length)R8[c+'/'+id]=o}
 catch(e){R8err.push(c+'/'+id+':'+e)}}}
window.R8done=false; Promise.all([1,2,3,4,5,6].map(worker)).then(()=>R8done=true);
'started '+todo.length
