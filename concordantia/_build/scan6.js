/* scan6.js: the browser half of the 2026-12-10 batch. Run it in the console of a page on the TML host
   (https://lightseagreen-dog-349934.hostingersite.com/tml/...), which the build machine cannot reach.
   It is quotes2.py ported line for line (same sentence splitting, headings, thresholds and passage choice),
   restricted to the eleven topics in regex6.py (copied in below). When R6done is true, save
   JSON.stringify(R6) to a file and run: python3 merge6.py that-file.json
   Salinas III (16th/SALMUS3) is below the scordatura threshold; its three passages on p. 172 on tuning viols
   and organs were added by hand to the scan file. */
const RX={"hocket": "\\bh?o(qu|k|ch|ck)et(us|i|o|um|is|os|orum|ando|antes?|are)\\b|\\b(discant|cant)\\w* truncat\\w*|\\btruncat\\w* (discant|cant)\\w*", "rests": "\\bpaus(a|ae|am|as|is|arum|ationes?|ationum|ationis|ationibus)\\b|\\bsuspiri(um|a|o|is|orum)\\b", "trecento-notation": "\\b(senari|nouenari|octonari|duodenari|quaternari)\\w*\\s+(perfect|imperfect|gallic|ytalic|italic|maior|minor)\\w*|\\bdiuisio\\w* (senari|nouenari|octonari|duodenari|quaternari)\\w*|\\buia (naturae|artis)\\b|\\b(ad modum|more|modo|secundum) (ytalic|italic)\\w*|\\bytalic(i|orum|os|is|a|ae)\\b", "clefs": "\\bclau(is|es|ium|ibus|em)\\s+signat\\w*|\\bsignat\\w*\\s+clau(is|es|ium|ibus|em)\\b|\\bline(a|ae|am|is|as|arum)\\b[^.]{0,40}\\bspati(um|a|is|o|orum)\\b|\\bspati(um|a|is|o|orum)\\b[^.]{0,40}\\bline(a|ae|am|is|as|arum)\\b|\\b(croce|crocus|crocei|rube|rubr|mini)\\w*\\s+line\\w*|\\bline\\w*\\s+(croce|rube|rubr|mini)\\w*", "chiavette": "\\btranspo(s|n)\\w*|\\btransumpt\\w*|\\bchiau(e|i|ette)\\b|\\bclau(es|ibus)\\s+(alt|acut|transposit)\\w*", "polychoral": "\\b(duo|duos|duobus|tres|tribus|plures|pluribus|uarios?|diuersis|separat\\w*|diuis\\w*|duplic\\w*|binis?) chor(i|os|is|orum)\\b|\\bchor(i|os|is|orum) (duo|duos|duobus|tres|tribus|separat\\w*|diuis\\w*|plures|pluribus)\\b|\\bspezzat\\w*|\\b(due|tre|piu|doppi)\\w* cori\\b|\\bchor(us|o|um) (primus|secundus|tertius|primo|secundo|tertio)\\b", "parody": "\\bmiss(a|am|ae|as|is)\\b (ad imitationem|super)\\b|\\bparodi\\w*|\\bad imitationem (motet|mutet|cantilen|madrigal|chanson)\\w*", "grocheio-forms": "\\bcantus coronat\\w*|\\bcantum coronat\\w*|\\bductia\\w*|\\bstantip\\w*|\\bestampi\\w*|\\bcantilen\\w* rotund\\w*|\\brotund\\w* cantilen\\w*|\\bcant(us|um|u) gestual\\w*|\\bcant(us|um|u) uersicul\\w*|\\bmusic(a|am|ae) (ciuil|uulgal)\\w*", "legislation": "\\bdocta sanctorum|\\bextrauagant\\w*|\\bconcili\\w* tridentin\\w*|\\btridentin\\w*|\\bdecretal\\w*|\\bsynod\\w*[^.]{0,80}\\b(cant|music|organ)\\w*|\\b(cant|music|organ)\\w*[^.]{0,80}\\bsynod\\w*|\\b(summ\\w* pontific\\w*|papa|papae|papam)\\b[^.]{0,80}\\b(cantor|cantu|music)\\w*", "falsobordone": "\\bfals\\w*\\s?bordon\\w*|\\bfabordon\\w*|\\bfabordo\\b", "scordatura": "\\bscordat\\w*|\\baccordat\\w*|\\b(intend|remitt|lax|accord)\\w*[^.]{0,30}\\bchord(ae|as|is|arum)\\b|\\bchord(ae|as|is|arum)\\b[^.]{0,30}\\b(intend|remitt|lax|accord)\\w*|\\b(lut|testudin|uiol|chely|cithar)\\w*[^.]{0,60}\\b(accord|concord|tempera|intona)\\w*"};
const RARE=new Set(["falsobordone", "grocheio-forms", "hocket", "legislation", "parody", "polychoral"]), BROAD={"rests":[6,800]};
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
 const out={};
 for(const k in R){const n=hitsOf(k,full).length; const [mn,per]=RARE.has(k)?[1,1e9]:BROAD[k]||[3,2500];
  if(n>=Math.max(mn,words/per)){const cand=[];const rx1=new RegExp(R[k]);
   sents.forEach(([pg,hd,s],ix)=>{const h=hitsOf(k,norm(s)); if(h.length){const L=s.split(/\s+/).filter(Boolean).length;
     cand.push([new Set(h).size*3+h.length-(L<8?2:0)+(rx1.test(norm(hd))?2:0),ix,pg,hd,s])}});
   cand.sort((a,b)=>b[0]-a[0]||a[1]-b[1]); const picked=cand.slice(0,BROAD[k]?2:3).sort((a,b)=>a[1]-b[1]);
   out[k]=[Math.round(n/words*100000)/10, picked.map(([_,ix,pg,hd,s])=>{const w=s.split(/\s+/).filter(Boolean);
     if(w.length>55){const ns=w.map(norm);let m=0;for(let ii=0;ii<w.length;ii++){if(rx1.test(ns.slice(ii,ii+3).join(' '))){m=ii;break}}
       const a=Math.max(0,m-20);s=(a>0?'… ':'')+w.slice(a,a+55).join(' ')+(a+55<w.length?' …':'')}
     return [pg,hd.slice(0,120),s]})]}}
 return out}
window.scan6=scan;window.R6R=R;window.R6={};window.R6err=[];window.R6seen=new Set();
const src=await fetch('https://raw.githubusercontent.com/vaclavhrebec/vaclavhrebec.github.io/main/concordantia/tml.js').then(r=>r.text());
const todo=JSON.parse(src.split('const TML=')[1].trim().replace(/;\s*$/,'')).map(o=>[o.c,o.id]);
async function worker(){while(todo.length){const [c,id]=todo.shift();
 try{const r=await fetch('/tml/'+c+'/'+id); if(!r.ok)throw r.status; const o=scan(c,id,await r.text()); R6seen.add(c+'/'+id); if(Object.keys(o).length)R6[c+'/'+id]=o}
 catch(e){R6err.push(c+'/'+id+':'+e)}}}
window.R6done=false; Promise.all([1,2,3,4,5,6].map(worker)).then(()=>R6done=true);
'started '+todo.length
