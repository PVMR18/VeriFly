/* Original behaviour files from checkpoint-verify-updated.zip, kept verbatim and in
   original load order: js/core.js, js/master.js, js/app.js, js/cursor.js.
   Only change: duplicate id camMsg fixed - face-scan messages use faceCamMsg
   (Step2Face.jsx), so camera errors show in the right place. Design unchanged. */

/* ================= original js/core.js ================= */
/*CORE-START*/
const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DPAT='(\\d{1,2}[\\/\\-. ]\\d{1,2}[\\/\\-. ]\\d{4}|\\d{4}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{1,2}|\\d{1,2}[ \\-\\/.]?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:\\s*\\/\\s*[a-z\\u00e0-\\u00ff]{3,})?[ \\-\\/.,]*\\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?\\s*,?\\s+\\d{4})';

function mkDate(y,m,d){
  if(y<100) y+= y>50?1900:2000;
  const dt=new Date(Date.UTC(y,m,d));
  return (dt.getUTCFullYear()===y&&dt.getUTCMonth()===m&&dt.getUTCDate()===d)?dt:null;
}
function parseDate(s){
  if(!s) return null; s=String(s).trim(); let m;
  if((m=s.match(/(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})\s*[\/\-. ]\s*(\d{4})/))) return mkDate(+m[3],+m[2]-1,+m[1]);
  if((m=s.match(/(\d{4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/))) return mkDate(+m[1],+m[2]-1,+m[3]);
  if((m=s.match(/(\d{1,2})\s*[\/\-. ]?\s*([A-Za-z]{3,9})\.?(?:\s*\/\s*[A-Za-z\u00C0-\u00FF]{3,})?\s*[\/\-. ,]*\s*(\d{2,4})/))){
    const mo=MON[m[2].slice(0,3).toLowerCase()];
    if(mo!==undefined) return mkDate(+m[3],mo,+m[1]);
  }
  if((m=s.match(/([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s+(\d{4})/))){
    const mo=MON[m[1].slice(0,3).toLowerCase()];
    if(mo!==undefined) return mkDate(+m[3],mo,+m[2]);
  }
  return null;
}
function fmtDate(d){ return d?String(d.getUTCDate()).padStart(2,'0')+' '+MONTHS[d.getUTCMonth()]+' '+d.getUTCFullYear():''; }
function allDates(text){
  const out=[]; const re=new RegExp(DPAT,'ig'); let m;
  while((m=re.exec(text))){ const d=parseDate(m[1]); if(d) out.push(d); }
  return out;
}

/* ---- ICAO 9303 machine-readable zone ---- */
const ISO3='AFG AF ALB AL DZA DZ AND AD AGO AO ARG AR ARM AM AUS AU AUT AT AZE AZ BHR BH BGD BD BLR BY BEL BE BTN BT BOL BO BIH BA BWA BW BRA BR BRN BN BGR BG KHM KH CMR CM CAN CA CHL CL CHN CN COL CO CRI CR HRV HR CUB CU CYP CY CZE CZ DNK DK DOM DO ECU EC EGY EG SLV SV EST EE ETH ET FJI FJ FIN FI FRA FR GEO GE DEU DE D DE GHA GH GRC GR GTM GT HND HN HKG HK HUN HU ISL IS IND IN IDN ID IRN IR IRQ IQ IRL IE ISR IL ITA IT JAM JM JPN JP JOR JO KAZ KZ KEN KE KWT KW KGZ KG LAO LA LVA LV LBN LB LBY LY LTU LT LUX LU MAC MO MYS MY MDV MV MLT MT MEX MX MDA MD MNG MN MNE ME MAR MA MMR MM NPL NP NLD NL NZL NZ NGA NG PRK KP MKD MK NOR NO OMN OM PAK PK PAN PA PRY PY PER PE PHL PH POL PL PRT PT QAT QA ROU RO RUS RU RWA RW SAU SA SRB RS SGP SG SVK SK SVN SI ZAF ZA KOR KR ESP ES LKA LK SDN SD SWE SE CHE CH SYR SY TWN TW TJK TJ TZA TZ THA TH TUN TN TUR TR TKM TM UGA UG UKR UA ARE AE GBR GB USA US URY UY UZB UZ VEN VE VNM VN YEM YE ZMB ZM ZWE ZW ATG AG BHS BS BRB BB BLZ BZ BEN BJ BFA BF BDI BI CPV CV CAF CF TCD TD COM KM COG CG COD CD CIV CI DJI DJ DMA DM GNQ GQ ERI ER SWZ SZ GAB GA GMB GM GRD GD GIN GN GNB GW GUY GY HTI HT KIR KI XKX XK LSO LS LBR LR LIE LI MDG MG MWI MW MLI ML MHL MH MRT MR MUS MU FSM FM MCO MC MOZ MZ NAM NA NRU NR NIC NI NER NE PLW PW PNG PG PSE PS KNA KN LCA LC VCT VC WSM WS SMR SM STP ST SEN SN SYC SC SLE SL SLB SB SOM SO SSD SS SUR SR TLS TL TGO TG TON TO TTO TT TUV TV VUT VU VAT VA'.split(' ');
const ISOMAP={}; for(let i=0;i<ISO3.length;i+=2) ISOMAP[ISO3[i]]=ISO3[i+1];
function countryName(code){
  code=(code||'').replace(/</g,'').trim(); if(!code) return '';
  if(code==='UTO') return 'Utopia (ICAO specimen)';
  const a2=ISOMAP[code];
  if(a2){ try{ return new Intl.DisplayNames(['en'],{type:'region'}).of(a2); }catch(e){} }
  return code;
}
const W=[7,3,1];
const cv=c=>c>='0'&&c<='9'?+c:(c>='A'&&c<='Z'?c.charCodeAt(0)-55:0);
function chk(s){ let t=0; for(let i=0;i<s.length;i++) t+=cv(s[i])*W[i%3]; return t%10; }
const fixNum=s=>s.replace(/O/g,'0').replace(/[IL]/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/B/g,'8');
function item(label,field,digit,numeric){
  const f=numeric?fixNum(field):field, d=fixNum(digit);
  const ok=d==='<'?/^<*$/.test(f):String(chk(f))===d;
  return {label,ok,field:f,digit:d};
}
function mrzDate(s,kind){
  s=fixNum(s); if(!/^\d{6}$/.test(s)) return null;
  const yy=+s.slice(0,2), mm=+s.slice(2,4), dd=+s.slice(4,6);
  let y; if(kind==='dob'){ const cur=new Date().getUTCFullYear()%100; y=yy<=cur?2000+yy:1900+yy; } else y=2000+yy;
  return mkDate(y,mm-1,dd);
}
function splitName(s){
  s=s.replace(/[CEKLS<]{8,}$/,m=>{ const i=m.indexOf('<'); return i>=0?m.slice(0,i):(m.length>=12?'':m); });   /* the filler '<' at the end of the name line, misread as letters on a blurry photo */
  const parts=s.split('<<'); const sur=(parts[0]||'').replace(/</g,' ').trim(); const giv=parts.slice(1).join(' ').replace(/</g,' ').replace(/\s+/g,' ').trim();
  return {surname:sur,given:giv,name:(giv+' '+sur).trim()};
}
const GENDER={M:'Male',F:'Female',X:'Unspecified','<':'Unspecified'};
const fixAlpha=s=>s.replace(/0/g,'O').replace(/1/g,'I').replace(/2/g,'Z').replace(/5/g,'S').replace(/8/g,'B');
function buildMrz(o){
  const nm=splitName(o.nameStr);
  return {format:o.format,docType:o.docType,issuer:fixAlpha(o.issuer).replace(/</g,''),name:nm.name,surname:nm.surname,given:nm.given,
    idNumber:o.num.replace(/</g,''),nationality:fixAlpha(o.nat).replace(/</g,''),dob:mrzDate(o.dob,'dob'),expiry:mrzDate(o.exp,'exp'),
    gender:GENDER[o.sex]||'',checks:o.checks,lines:o.lines};
}
/* The '<' between names is often read as C, K, L, E or S ("QUESTCAMELIACMARY"). When the '<<' is lost, split the
   bottom-line name using the words printed on the page. Nothing changes unless the whole name is explained by them. */
function repairMrzName(mrz,text){
  if(!mrz||mrz.format==='TD1'&&!mrz.lines[2]) return mrz;
  const raw=mrz.format==='TD1'?mrz.lines[2]:mrz.lines[0].slice(5);
  const s=raw.replace(/[CEKLS<]{8,}$/,'').replace(/<+$/,'');
  if(!s||s.includes('<<')) return mrz;
  const words=new Set();
  String(text||'').split(/\r?\n/).forEach(l=>{
    if(l.includes('<')||/[A-Z0-9]{25,}/.test(l)) return;
    (l.toUpperCase().match(/[A-Z]{2,}/g)||[]).forEach(w=>words.add(w));
  });
  const list=[...words].sort((a,b)=>b.length-a.length), seen=new Map();
  const split=i=>{
    if(i===s.length) return [];
    if(seen.has(i)) return seen.get(i);
    let out=null;
    for(const w of list){
      if(!s.startsWith(w,i)) continue;
      let j=i+w.length;
      if(j<s.length){ if(!/[CEKLS<]/.test(s[j])) continue; j++; }
      const rest=split(j); if(rest){ out=[w].concat(rest); break; }
    }
    seen.set(i,out); return out;
  };
  const p=split(0); if(!p||p.length<2) return mrz;
  const surname=p[0], given=p.slice(1).join(' ');
  return Object.assign({},mrz,{surname,given,name:given+' '+surname});
}
function docKind(c){ return c==='P'?'Passport':(c==='V'?'Visa':'ID card'); }
function parseTD3(a,b){
  const visa=a[0]==='V';
  const num=b.slice(0,9), dob=fixNum(b.slice(13,19)), exp=fixNum(b.slice(21,27));
  const checks=[item('Document number',num,b[9],false),item('Date of birth',dob,b[19],true),item('Date of expiry',exp,b[27],true)];
  if(!visa){
    checks.push(item('Personal number',b.slice(28,42),b[42],false));
    checks.push(item('Overall line',b.slice(0,10)+dob+fixNum(b[19])+exp+fixNum(b[27])+b.slice(28,43),b[43],false));
  }
  return buildMrz({format:visa?'MRV-A':'TD3',docType:docKind(a[0]),issuer:a.slice(2,5),nameStr:a.slice(5),num,nat:b.slice(10,13),dob,exp,sex:b[20],checks,lines:[a,b]});
}
function parseTD2(a,b){
  const visa=a[0]==='V';
  const num=b.slice(0,9), dob=fixNum(b.slice(13,19)), exp=fixNum(b.slice(21,27));
  const checks=[item('Document number',num,b[9],false),item('Date of birth',dob,b[19],true),item('Date of expiry',exp,b[27],true)];
  if(!visa) checks.push(item('Overall line',b.slice(0,10)+dob+fixNum(b[19])+exp+fixNum(b[27])+b.slice(28,35),b[35],false));
  return buildMrz({format:visa?'MRV-B':'TD2',docType:docKind(a[0]),issuer:a.slice(2,5),nameStr:a.slice(5),num,nat:b.slice(10,13),dob,exp,sex:b[20],checks,lines:[a,b]});
}
function parseTD1(a,b,c){
  const num=a.slice(5,14), dob=fixNum(b.slice(0,6)), exp=fixNum(b.slice(8,14));
  const checks=[item('Document number',num,a[14],false),item('Date of birth',dob,b[6],true),item('Date of expiry',exp,b[14],true)];
  checks.push(item('Overall line',a.slice(5,30)+dob+fixNum(b[6])+exp+fixNum(b[14])+b.slice(18,29),b[29],false));
  return buildMrz({format:'TD1',docType:docKind(a[0]),issuer:a.slice(2,5),nameStr:c,num,nat:b.slice(15,18),dob,exp,sex:b[7],checks,lines:[a,b,c]});
}
function cleanLine(l){
  return l.toUpperCase().replace(/[\u00AB\u2039\u3008\uFF1C]/g,'<').replace(/\s+/g,'').replace(/[^A-Z0-9<]/g,'').replace(/[KC]{4,}/g,m=>'<'.repeat(m.length));
}
function findMrz(text){
  const fit=(s,n)=>s.length>n?s.slice(0,n):s.padEnd(n,'<');
  /* a dropped or extra filler character shifts every field after it: repair the length inside the filler run */
  const fm=(s,n,from)=>{
    if(s.length===n) return s;
    if(s.length<n){ const i=s.indexOf('<',from); return i<0?fit(s,n):s.slice(0,i)+'<'.repeat(n-s.length)+s.slice(i); }
    let r=s; while(r.length>n){ const i=r.indexOf('<<',from); if(i<0) break; r=r.slice(0,i)+r.slice(i+1); }
    return fit(r,n);
  };
  const L=String(text).split(/\r?\n/).map(cleanLine).filter(l=>l.length>=26&&l.length<=48);
  let best=null; const score=m=>m.checks.filter(c=>c.ok).length;
  /* ordinary printed text (a long sentence, a disclaimer) is not a machine-readable zone: a real one is full of '<' filler characters */
  const fill=a=>a.join('').split('<').length-1;
  const take=(m,src)=>{ if(fill(src)<3) return; if(!best||score(m)>score(best)) best=m; };
  for(let i=0;i<L.length;i++){
    if(i+2<L.length&&[0,1,2].every(k=>L[i+k].length>=28&&L[i+k].length<=32)&&/^[ACI]/.test(L[i])){
      for(const f2 of [fit,(s,n)=>fm(s,n,18)]) take(parseTD1(fm(L[i],30,15),f2(L[i+1],30),fit(L[i+2],30)),[L[i],L[i+1],L[i+2]]);
    }
    if(i+1<L.length){
      const a=L[i],b=L[i+1];
      if(a.length>=39&&b.length>=39&&/^[A-Z]/.test(a)){ for(const f2 of [fit,(s,n)=>fm(s,n,28)]) take(parseTD3(fit(a,44),f2(b,44)),[a,b]); }
      else if(a.length>=34&&a.length<=38&&b.length>=34&&b.length<=38&&/^[A-Z]/.test(a)){ for(const f2 of [fit,(s,n)=>fm(s,n,28)]) take(parseTD2(fit(a,36),f2(b,36)),[a,b]); }
    }
  }
  return best;
}

/* ---- printed-label extraction ---- */
function after(text,labelRe,valRe,ok,span,skip){
  const re=new RegExp(labelRe,'ig'); let m;
  while((m=re.exec(text))){
    if(skip&&skip.test(text.slice(Math.max(0,m.index-16),m.index))) continue;
    const seg=text.slice(m.index+m[0].length,m.index+m[0].length+(span||90));
    const g=new RegExp(valRe.source,valRe.flags.replace('g','')+'g');
    for(const v of seg.matchAll(g)){ const val=(v[1]!==undefined?v[1]:v[0]).trim(); if(!ok||ok(val)) return val; }
    if(m[0].length===0) re.lastIndex++;
  }
  return '';
}
const JUNK=/\b(date|birth|sex|gender|nationality|number|passport|surname|given|names?|place|expiry|issue|authority|type|code|country|nom|pr[eé]noms?|naissance|sexe|valid|visa|entries|entry|no|id|card|identity|republic|kingdom|licen[cs]e|height|blood|address|signature|holder|class|dob|doe)\b/i;
const NAMERE=/([A-Z][A-Za-z'\u2019\-]+(?:\s[A-Z][A-Za-z'\u2019\-]+){0,3})/;
const notJunk=v=>!JUNK.test(v)&&v.length>=2;


/* ---- text in another script ----
   The English reader turns a line in another script (Hindi, Gujarati, Arabic...) into junk letters such as "aga FAR Tea",
   and those junk lines are what used to end up in the name. The reader is unsure about them, so drop what it is unsure of. */
const KEEPLINE=/\b(name|surname|given|date|birth|dob|sex|gender|male|female|nationality|expiry|expires|valid|issued?|passport|visa|licen[cs]e|permit|number|address|father|mother|husband|spouse|class|entries|stay|type|authority|country)\b/i;
function cleanOcrLines(lines){
  const out=[]; let dropped=0;
  (lines||[]).forEach(l=>{
    const raw=String(l.text||'').trim(); if(!raw) return;
    const W=(l.words||[]).filter(w=>String(w.text||'').trim());
    if(!W.length||/<{2,}/.test(raw)||/[A-Z0-9]{25,}/.test(raw.replace(/\s/g,''))){ out.push(raw); return; }
    const alpha=w=>/[A-Za-z]{2,}/.test(w.text)&&!/\d/.test(w.text);
    const top=Math.max.apply(null,W.map(w=>w.confidence||0));
    const low=w=>alpha(w)&&((w.confidence||0)<45||(w.confidence||0)<top-40);
    const ws=W.filter(w=>!low(w)), nLow=W.length-ws.length;
    const al=ws.filter(alpha), hasNum=ws.some(w=>/\d{3,}/.test(w.text));
    const mean=al.length?al.reduce((s,w)=>s+(w.confidence||0),0)/al.length:100;
    const styles=new Set(al.map(w=>/^[A-Z]{2,}\W*$/.test(w.text)?'U':(/^[A-Z][a-z]/.test(w.text)?'C':'l')));
    const mixed=al.length>=3&&styles.size>=2&&mean<85;
    /* one unsure word among sure ones is a misread letter, not another script: keep the line and let the name repair handle it */
    const oneMisread=nLow===1&&al.length>=2&&mean>=85;
    if(oneMisread){ out.push(raw); return; }
    if(!hasNum&&(nLow>0||mean<60||mixed)&&!(KEEPLINE.test(raw)&&nLow===0&&mean>=60)){ dropped++; return; }
    if(nLow>0) dropped++;
    out.push(ws.map(w=>w.text).join(' '));
  });
  return {text:out.join('\n'),dropped};
}
const NAME_STOP=/\b(government|india|indian|republic|union|authority|card|identity|national|licen[cs]e|driving|passport|visa|permit|residence|work|date|birth|sex|gender|male|female|transport|department|state|issuing|valid|class|address|signature|holder|resident|unique|identification|enrol\w*|type|code|name|surname|given|father|mother|of|the|and|and|no|kingdom|ministry|emirates|pakistan|bangladesh)\b/i;
/* last resort when no label was readable: a line of 2 to 4 capitalised words that is not a heading, next to a date or number */
function nameLikeLine(text){
  const lines=String(text||'').split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean), dre=new RegExp(DPAT,'i');
  const cands=[];
  lines.forEach((l,i)=>{
    const w=l.split(' '); if(w.length<2||w.length>4||NAME_STOP.test(l)) return;
    if(!w.every(t=>/^([A-Z][a-z'\u2019\-]{1,}|[A-Z]{2,})\.?$/.test(t))) return;
    if(new Set(w.map(t=>/^[A-Z]{2,}$/.test(t))).size>1) return;
    const n=cleanName(l); if(!n) return;
    const near=[lines[i+1],lines[i+2],lines[i-1]].some(x=>x&&(dre.test(x)||/\d{4}/.test(x)));
    cands.push({n,near,i});
  });
  const best=cands.find(c=>c.near)||(cands.length===1?cands[0]:null);
  return best?best.n:'';
}

/* Aadhaar prints the English name in Title Case ("Ronit Nagpal") under the name in the local script. When the reader glues junk
   capitals from the other script in front ("PRS BN Ronit Nagpal"), keep the longest run of Title Case words. */
function englishNameRun(line){
  const t=String(line||'').trim().split(/\s+/), TC=/^[A-Z][a-z][A-Za-z'\u2019.\-]*$/;
  let best=[],cur=[]; t.forEach(w=>{ if(TC.test(w)){ cur.push(w); if(cur.length>best.length) best=cur.slice(); } else cur=[]; });
  const junk=t.filter(w=>!TC.test(w)).length;
  return best.length>=2&&junk>0?best.join(' '):line;
}

/* ---- country detection and per-country ID card rules ---- */
const dg=s=>String(s||'').replace(/\D/g,'');
const pivot=yy=>{ const c=new Date().getUTCFullYear()%100; return yy<=c?2000+yy:1900+yy; };
const mk=(y,m,d)=>mkDate(y,m-1,d);
const digitFix=t=>String(t).replace(/[0-9OIlLSBZ]{2,}/g,tok=>((tok.match(/\d/g)||[]).length*2>=tok.length)?fixNum(tok.replace(/l/g,'I')):tok);
function luhn(s){ if(!/^\d+$/.test(s)) return false; let t=0; for(let i=0;i<s.length;i++){ let d=+s[s.length-1-i]; if(i%2){ d*=2; if(d>9) d-=9; } t+=d; } return t%10===0; }
const VD=[[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const VP=[[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
function verhoeff(s){ if(!/^\d+$/.test(s)) return false; const r=s.split('').reverse().map(Number); let c=0; for(let i=0;i<r.length;i++) c=VD[c][VP[i%8][r[i]]]; return c===0; }
function nricOk(v){
  const s=String(v).toUpperCase().replace(/\s/g,''); if(!/^[STFG]\d{7}[A-Z]$/.test(s)) return false;
  const w=[2,7,6,5,4,3,2]; let t=0; for(let i=0;i<7;i++) t+=+s[i+1]*w[i];
  if(s[0]==='T'||s[0]==='G') t+=4;
  return ((s[0]==='S'||s[0]==='T')?'JZIHGFEDCBA':'XWUTRQPNMLK')[t%11]===s[8];
}
function tcknOk(v){
  const s=dg(v); if(!/^[1-9]\d{10}$/.test(s)) return false; const d=s.split('').map(Number);
  const o=d[0]+d[2]+d[4]+d[6]+d[8], e=d[1]+d[3]+d[5]+d[7];
  return ((o*7-e)%10+10)%10===d[9]&&d.slice(0,10).reduce((a,b)=>a+b,0)%10===d[10];
}
function mapGender(v){
  v=String(v||'').trim();
  if(/^(m|male|laki|lelaki|pria|erkek|e)/i.test(v)) return 'Male';
  if(/^(f|female|perempuan|wanita|kad[\u0131i]n|k)/i.test(v)) return 'Female';
  if(/^(x|trans)/i.test(v)) return 'Unspecified';
  return '';
}
const NAMEV=/([A-Za-z][A-Za-z'.\-]*(?:\s+[A-Za-z][A-Za-z'.\-]*){0,5})/g;
const NAMEJUNK=/\b(government|republic|card|identity|national|authority|date|birth|sex|gender|male|female|name|surname|signature|address|nationality|father|mother|husband|issue|expiry|valid|dob)\b/i;
/* look-alike characters inside a word: "Pate!" is "Patel", "R0hit" is "Rohit" */
function fixNameChars(s){
  return String(s||'').split(/(\s+)/).map(t=>{
    if((t.match(/[A-Za-z]/g)||[]).length<2||!/[!|1$05]/.test(t)) return t;
    const up=!/[a-z]/.test(t);
    return t.replace(/[!|1]/g,up?'I':'l').replace(/0/g,up?'O':'o').replace(/5/g,up?'S':'s').replace(/\$/g,up?'S':'s');
  }).join('');
}
function cleanName(s){
  s=fixNameChars(s); const letters=(s.match(/[A-Za-z]/g)||[]).length, other=s.replace(/[\sA-Za-z'.\-]/g,'').length;
  if(letters<3||other>letters*0.3) return '';
  s=s.replace(/[^A-Za-z'.\-\s]/g,' ').replace(/\s+/g,' ').trim().replace(/^[.\-' ]+|[.\-' ]+$/g,'');
  if(!s||!s.split(' ').some(t=>t.replace(/[^A-Za-z]/g,'').length>=3)||NAMEJUNK.test(s)) return '';
  const tk=s.split(' '), bad=tk.filter(t=>/(.)\1\1/i.test(t)||(t.length>=3&&((t.match(/o/gi)||[]).length/t.length>=0.6||!/[aeiouy]/i.test(t)))).length;
  if(bad*2>=tk.length&&tk.length>1) return '';
  return s.toUpperCase();
}
const SEXV=/\b(male|female|transgender|laki[\- ]?laki|lelaki|perempuan|erkek|kad[\u0131i]n|m|f|x|e|k)\b/i;
/* value after a label: on the same line, or on the very next line only */
function lineAfter(lines,labelRe,valRe,ok,skip){
  const g=new RegExp(valRe.source,valRe.flags.replace('g','')+'g');
  for(let i=0;i<lines.length;i++){
    const m=lines[i].match(labelRe); if(!m) continue;
    if(skip&&skip.test(lines[i].slice(0,m.index))) continue;
    const cands=[lines[i].slice(m.index+m[0].length)]; if(i+1<lines.length) cands.push(lines[i+1]);
    for(const c of cands){
      const seg=c.replace(/^[\s:.\-\u2013|=\/]+/,'');
      for(const v of seg.matchAll(g)){ const val=(v[1]!==undefined?v[1]:v[0]).trim(); if(!ok||ok(val)) return val; }
    }
  }
  return '';
}
/* num.re finds the number, num.ok tests it, num.strong means a hit is good evidence of the country,
   num.sure narrows that to the typical printed form, num.algo (if set) is shown as a check, derive reads the number itself */
const PROFILES={
  IND:{name:'India',nat:'Indian',noExpiry:true,
    sig:[/aadhaar|aadhar|\buidai\b|unique\s*identification\s*authority|government\s*of\s*india|\u0906\u0927\u093E\u0930|\u092D\u093E\u0930\u0924\s*\u0938\u0930\u0915\u093E\u0930/i],
    num:{re:/\b[2-9]\d{3}[ ]?\d{4}[ ]?\d{4}\b/g,strong:true,sure:v=>/\s/.test(v),name:'Aadhaar',algo:'Verhoeff checksum',
      ok:v=>dg(v).length===12&&verhoeff(dg(v)),fmt:v=>dg(v).replace(/(\d{4})(?=\d)/g,'$1 '),
      skip:(t,m)=>/vid\W{0,3}$/i.test(t.slice(Math.max(0,m.index-8),m.index))||/^[ ]\d{4}/.test(t.slice(m.index+m[0].length))},
    parse:({lines,text})=>{
      const r={}, dre=new RegExp(DPAT,'i'), DOBL=/\b(?:d\.?[o0]\.?[b8e]|dos|date\s*of\s*birth|year\s*of\s*birth|yob)\b/i;
      const dateOf=l=>{ const m=l.match(dre); return m?parseDate(m[1]):null; };
      let di=lines.findIndex(l=>DOBL.test(l)), dl=di;
      if(di>=0&&!dateOf(lines[di])&&di+1<lines.length&&dateOf(lines[di+1])) dl=di+1;   /* date printed on the line after its label */
      if(di<0){ const ds=lines.map((l,i)=>dateOf(l)?i:-1).filter(i=>i>=0); if(new Set(ds.map(i=>dateOf(lines[i]).getTime())).size===1) di=dl=ds[0]; }   /* label unreadable: the one date on the card */
      if(di>=0){
        const d=dateOf(lines[dl]), now=Date.now();
        if(d&&d.getTime()<now&&now-d.getTime()<120*365.25*864e5) r.dob=fmtDate(d);
        for(let j=di-1;j>=Math.max(0,di-4);j--){ const n=cleanName(englishNameRun(lines[j])); if(n&&!/\b(india|unique|enrol\w*|aadha?ar|of)\b/i.test(n)){ r.name=n; break; } }
      }
      const g=text.match(/\b(male|female|transgender)\b/i); if(g) r.gender=mapGender(g[1]);
      return r;
    }},
  ARE:{name:'United Arab Emirates',
    sig:[/emirates\s*id|united\s*arab\s*emirates|federal\s*authority\s*(?:for|of)\s*identity/i],
    num:{re:/\b784[ \-]?\d{4}[ \-]?\d{7}[ \-]?\d\b/g,strong:true,name:'Emirates ID',algo:'Luhn checksum',
      ok:v=>dg(v).length===15&&luhn(dg(v)),fmt:v=>{ const d=dg(v); return d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7,14)+'-'+d.slice(14); }},
    L:{name:'name',dob:'date\\s*of\\s*birth',expiry:'expiry\\s*date|date\\s*of\\s*expiry',issue:'issuing\\s*date|issue\\s*date|date\\s*of\\s*issue',sex:'sex|gender',nat:'nationality'},
    derive:v=>({year:+dg(v).slice(3,7)})},
  PAK:{name:'Pakistan',nat:'Pakistani',
    sig:[/islamic\s*republic\s*of\s*pakistan|\bcnic\b|\bnadra\b/i],
    num:{re:/\b\d{5}[- ]?\d{7}[- ]?\d\b/g,strong:true,sure:v=>/-/.test(v),name:'CNIC',ok:v=>dg(v).length===13&&/^[1-8]/.test(dg(v)),
      fmt:v=>{ const d=dg(v); return d.slice(0,5)+'-'+d.slice(5,12)+'-'+d.slice(12); }},
    L:{name:'name',dob:'date\\s*of\\s*birth',expiry:'date\\s*of\\s*expiry|expiry',issue:'date\\s*of\\s*issue',sex:'gender|sex'},
    derive:v=>({gender:(+dg(v).slice(-1))%2?'Male':'Female'})},
  BGD:{name:'Bangladesh',nat:'Bangladeshi',noExpiry:true,
    sig:[/people.?s\s*republic\s*of\s*bangladesh|\bnid\s*(?:no|card)|national\s*id\s*card/i],
    num:{re:/\b(?:\d{17}|\d{13}|\d{10})\b/g,ok:v=>[10,13,17].includes(dg(v).length)},
    L:{name:'name',dob:'date\\s*of\\s*birth',id:'nid\\s*no\\.?|id\\s*no\\.?'}},
  LKA:{name:'Sri Lanka',nat:'Sri Lankan',noExpiry:true,
    sig:[/democratic\s*socialist\s*republic\s*of\s*sri\s*lanka|sri\s*lanka|registration\s*of\s*persons/i],
    num:{re:/\b(?:\d{12}|\d{9}[VvXx])\b/g,strong:true,sure:v=>/[vVxX]$/.test(v),name:'NIC',ok:v=>!!LKderive(v).dob,fmt:v=>/[vx]$/i.test(v)?v.toUpperCase():v},
    L:{name:'name',dob:'date\\s*of\\s*birth',sex:'sex|gender',issue:'date\\s*of\\s*issue'},
    derive:v=>LKderive(v)},
  MYS:{name:'Malaysia',noExpiry:true,
    sig:[/mykad|kad\s*pengenalan|warganegara|\bmalaysia\b/i],
    num:{re:/\b\d{6}[- ]?\d{2}[- ]?\d{4}\b/g,strong:true,sure:v=>/-/.test(v),name:'MyKad',ok:v=>!!MYderive(v).dob,
      fmt:v=>{ const d=dg(v); return d.slice(0,6)+'-'+d.slice(6,8)+'-'+d.slice(8); }},
    parse:({lines,text})=>{
      const r={}, i=lines.findIndex(l=>/\d{6}[- ]?\d{2}[- ]?\d{4}/.test(digitFix(l)));
      for(let j=i+1;i>=0&&j<Math.min(lines.length,i+4);j++){ const n=cleanName(lines[j]); if(n&&!/warganegara|lelaki|perempuan|islam|mykad|kad|malaysia|pengenalan/i.test(n)){ r.name=n; break; } }
      const g=text.match(/\b(lelaki|perempuan)\b/i); if(g) r.gender=mapGender(g[1]);
      if(/bukan\s*warganegara/i.test(text)) r.nationality=''; else if(/warganegara/i.test(text)) r.nationality='Malaysian';
      return r;
    },
    derive:v=>MYderive(v)},
  SGP:{name:'Singapore',noExpiry:true,
    sig:[/republic\s*of\s*singapore|\bnric\b/i],
    num:{re:/\b[STFG]\d{7}[A-Z]\b/g,ci:true,strong:true,name:'NRIC',algo:'NRIC checksum letter',ok:nricOk},
    L:{name:'name',dob:'date\\s*of\\s*birth',sex:'sex|gender'}},
  IDN:{name:'Indonesia',noExpiry:true,
    sig:[/provinsi|kartu\s*tanda\s*penduduk|republik\s*indonesia|\bnik\b|kewarganegaraan/i],
    num:{re:/\b\d{16}\b/g,strong:true,name:'NIK',ok:v=>!!IDderive(v).dob},
    L:{name:'nama',dob:'tempat\\s*\\/?\\s*tgl\\.?\\s*lahir|tgl\\.?\\s*lahir',sex:'jenis\\s*kelamin',id:'nik'},
    parse:({text})=>/\bWNI\b/.test(text)?{nationality:'Indonesian'}:{},
    derive:v=>IDderive(v)},
  TUR:{name:'T\u00FCrkiye',nat:'Turkish',
    sig:[/t\.?\s?c\.?\s*kimlik|t[\u00FCu]rkiye\s*cumhuriyeti|republic\s*of\s*t[\u00FCu]rkiye|republic\s*of\s*turkey/i],
    num:{re:/\b[1-9]\d{10}\b/g,strong:true,name:'T.C. Kimlik No',algo:'T.C. Kimlik checksum',ok:tcknOk},
    L:{sur:'sur\\s?name|soyad[\\u0131i]',giv:'given\\s*names?|ad[\\u0131i]',dob:'date\\s*of\\s*birth|do\\u011Fum\\s*tarihi',expiry:'valid\\s*until|ge\\u00E7erlilik\\s*tarihi',sex:'gender|cinsiyet'}},
  ZAF:{name:'South Africa',noExpiry:true,
    sig:[/republic\s*of\s*south\s*africa|south\s*african\s*(?:id|identity)|smart\s*id/i],
    num:{re:/\b\d{13}\b/g,strong:true,name:'ID',algo:'Luhn checksum',ok:v=>dg(v).length===13&&luhn(dg(v))&&!!ZAderive(v).dob},
    L:{sur:'surname',giv:'(?:given\\s*)?names?',dob:'date\\s*of\\s*birth',sex:'sex|gender',nat:'nationality',issue:'date\\s*of\\s*issue'},
    derive:v=>ZAderive(v)}
};
function LKderive(v){
  const d=dg(v); let y,days;
  if(/[vVxX]$/.test(String(v).trim())&&d.length===9){ y=1900+ +d.slice(0,2); days=+d.slice(2,5); }
  else if(d.length===12){ y=+d.slice(0,4); days=+d.slice(4,7); } else return {};
  let g='Male'; if(days>500){ g='Female'; days-=500; }
  if(days<1||days>366||y<1880||y>new Date().getUTCFullYear()) return {};
  const leap=(y%4===0&&y%100!==0)||y%400===0; if(!leap&&days>59) days--;   /* the card counts 29 Feb in every year */
  const dt=new Date(Date.UTC(y,0,days)); return dt.getUTCFullYear()===y?{dob:dt,gender:g}:{};
}
function MYderive(v){
  const d=dg(v); if(d.length!==12) return {};
  const dob=mk(pivot(+d.slice(0,2)),+d.slice(2,4),+d.slice(4,6)); return dob?{dob,gender:(+d[11])%2?'Male':'Female'}:{};
}
function IDderive(v){
  const d=dg(v); if(d.length!==16) return {};
  let day=+d.slice(6,8); const female=day>40; if(female) day-=40;
  const dob=mk(pivot(+d.slice(10,12)),+d.slice(8,10),day); return dob?{dob,gender:female?'Female':'Male'}:{};
}
function ZAderive(v){
  const d=dg(v); if(d.length!==13) return {};
  const dob=mk(pivot(+d.slice(0,2)),+d.slice(2,4),+d.slice(4,6)); return dob?{dob,gender:(+d.slice(6,10))>=5000?'Male':'Female'}:{};
}
function findNum(P,t){
  const n=P.num; let best=null; const rank=c=>(c.ok?2:0)+(c.sure?1:0);
  for(const m of t.matchAll(new RegExp(n.re.source,n.re.flags))){
    if(n.skip&&n.skip(t,m)) continue;
    const c={v:m[0],ok:n.ok?!!n.ok(m[0]):true,sure:!n.sure||!!n.sure(m[0])};
    if(!best||rank(c)>rank(best)) best=c;
  }
  return best;
}
let _cl=null;
function countryList(){
  if(_cl) return _cl; _cl=[];
  for(let i=0;i<ISO3.length;i+=2){ const iso=ISO3[i]; if(iso.length===3) _cl.push({iso,name:countryName(iso)}); }
  _cl.sort((a,b)=>a.name.localeCompare(b.name)); return _cl;
}
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function detectCountry(text,mrz){
  if(mrz&&mrz.issuer){
    let iso=mrz.issuer; if(iso==='D') iso='DEU';
    if((iso.length===3&&ISOMAP[iso])||iso==='UTO') return {iso,name:countryName(iso),via:'MRZ'};
  }
  const t=String(text||''), nt=digitFix(t), up=t.toUpperCase(), sc={};
  const add=(iso,s)=>{ sc[iso]=(sc[iso]||0)+s; };
  for(const iso in PROFILES){
    const P=PROFILES[iso];
    P.sig.forEach(r=>{ if(r.test(t)) add(iso,3); });
    if(P.num&&P.num.strong){ const c=findNum(P,P.num.ci?up:nt); if(c) add(iso,(c.ok&&c.sure)?3:0.5); }
  }
  countryList().forEach(c=>{
    if(new RegExp('\\b(?:republic|government|kingdom|state|federation|commonwealth|ministry)\\s+of\\s+(?:the\\s+)?'+escRe(c.name)+'\\b','i').test(t)) add(c.iso,3);
  });
  const r=Object.keys(sc).map(iso=>({iso,s:sc[iso]})).sort((a,b)=>b.s-a.s);
  if(r.length&&r[0].s>=3&&(r.length<2||r[0].s-r[1].s>=1)) return {iso:r[0].iso,name:(PROFILES[r[0].iso]||{}).name||countryName(r[0].iso),via:'Text'};
  return null;
}
function profileFields(P,text){
  const lines=String(text).split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
  const o={}, L=P.L||{}, rx=lab=>new RegExp('\\b(?:'+lab+')\\b','i'), dre=new RegExp(DPAT,'i');
  const SKIP=/(father|mother|husband|spouse|guardian|maiden)\W*$/i;
  if(P.num){
    const c=findNum(P,P.num.ci?String(text).toUpperCase():digitFix(text));
    if(c){ o.numFound=true; o.idNumber=(c.ok&&P.num.fmt)?P.num.fmt(c.v):c.v.replace(/\s+/g,' ').trim().toUpperCase(); }
  }
  if(!o.idNumber&&L.id){ const v=lineAfter(lines,rx(L.id),/([A-Z0-9][A-Z0-9\- ]{5,22})/i,x=>/\d{5}/.test(digitFix(x))); if(v) o.idNumber=digitFix(v).trim(); }
  const dt=lab=>{ if(!lab) return ''; const v=lineAfter(lines,rx(lab),dre,x=>!!parseDate(x)); return v?fmtDate(parseDate(v)):''; };
  const nm=lab=>cleanName(lineAfter(lines,rx(lab),NAMEV,x=>!!cleanName(x),SKIP));
  o.dob=dt(L.dob); o.expiry=dt(L.expiry); o.validFrom=dt(L.issue);
  if(L.sur&&L.giv){ const s=nm(L.sur), g=nm(L.giv); o.name=(s&&g)?g+' '+s:(s||g); }
  else if(L.name) o.name=nm(L.name);
  if(L.sex) o.gender=mapGender(lineAfter(lines,rx(L.sex),SEXV));
  if(L.nat){ const v=lineAfter(lines,rx(L.nat),/([A-Za-z]{3,}(?: [A-Za-z]{3,})?)/,notJunk); if(v) o.nationality=v; }
  if(P.parse){ const r=P.parse({lines,text:String(text)})||{}; for(const k in r) if(r[k]) o[k]=r[k]; }
  return o;
}
/* checks shown in the document checklist; they re-run whenever the person edits a field */
function countryChecks(iso,f,docKind){
  const P=PROFILES[iso], out=[]; if(!P||!P.num||!f.idNumber) return out;
  /* Profile number rules are for that country's ID CARD (e.g. Verhoeff is only for the
     12-digit Aadhaar number). A passport/visa number must never be tested with them -
     its check is the MRZ ICAO 7-3-1 check digit. Applying Aadhaar's Verhoeff to a
     passport number was rejecting valid passports. */
  const kind=docKind||f.docType;
  if(kind==='Passport'||kind==='Visa') return out;
  const ok=P.num.ok?!!P.num.ok(f.idNumber):null;
  if(P.num.algo) out.push({state:ok?'pass':'warn',title:P.num.name+' number',detail:ok?'Passes the '+P.num.algo+'.':'Does not pass the '+P.num.algo+'. A digit was probably misread, so compare it with the card and scan again.'});
  if(P.derive&&ok!==false){
    const d=P.derive(f.idNumber)||{}, dob=parseDate(f.dob);
    if(d.dob&&dob) out.push(d.dob.getTime()===dob.getTime()?{state:'pass',title:'Date of birth vs ID number',detail:'The date inside the ID number matches the printed date of birth.'}:{state:'warn',title:'Date of birth vs ID number',detail:'The ID number says '+fmtDate(d.dob)+' but the date of birth reads '+fmtDate(dob)+'. One of them was probably misread.'});
    if(d.year&&dob) out.push(d.year===dob.getUTCFullYear()?{state:'pass',title:'Birth year vs ID number',detail:'The year inside the ID number matches the date of birth.'}:{state:'warn',title:'Birth year vs ID number',detail:'The ID number contains '+d.year+' but the date of birth reads '+dob.getUTCFullYear()+'. One of them was probably misread.'});
    if(d.gender&&f.gender&&f.gender!=='Unspecified') out.push(d.gender===f.gender?{state:'pass',title:'Gender vs ID number',detail:'The ID number agrees with the printed gender.'}:{state:'warn',title:'Gender vs ID number',detail:'The ID number points to '+d.gender+' but the card reads '+f.gender+'.'});
  }
  return out;
}

function extractFields(text,mrz,hint,forceIso){
  text=String(text||'');
  const f={docType:'',name:'',idNumber:'',nationality:'',dob:'',expiry:'',gender:'',visaType:'',entry:'',stay:'',issuer:'',validFrom:''};
  const src={};
  const put=(k,v,s)=>{ if(v){ f[k]=v; src[k]=s; } };
  const dre=new RegExp(DPAT,'i');
  const dateAfter=lab=>{ const v=after(text,lab,dre,x=>!!parseDate(x)); return v?fmtDate(parseDate(v)):''; };

  /* bilingual labels ("Surname/Nom", "Given Names/Prénoms"): drop the translation so it is not read as the name */
  const labels=text.replace(/(sur\s?names?|given\s*names?)(?:[ \t]*[\/|\\][ \t]*[^\s]+|[ \t]+(?:nom|pr[ée]noms?)(?![A-Za-z]))/gi,'$1');
  const oneLine=new RegExp(NAMERE.source.replace('\\s','[ \\t]'));   /* a name value never runs onto the next line */
  const sur=after(labels,'sur\\s?names?',oneLine,notJunk), giv=after(labels,'given\\s*names?',oneLine,notJunk);
  let nm=(sur&&giv)?giv+' '+sur:(after(text,'\\b(?:full\\s*)?name\\b',NAMERE,notJunk,90,/(father|mother|husband|spouse|guardian|maiden)\W{0,4}$/i)||'');
  put('name',nm.toUpperCase(),'Text');
  let id=after(text,'(?:passport|document|id|identity|card|licen[cs]e|dl|permit|visa)\\s*(?:no|number|#)\\.?',/([A-Z0-9][A-Z0-9\-\/]{5,19})/,v=>/\d/.test(v)&&!parseDate(v));
  if(!id){ const m=text.match(/\b784[\- ]?\d{4}[\- ]?\d{7}[\- ]?\d\b/)||text.match(/\b\d{4}\s\d{4}\s\d{4}\b/); if(m) id=m[0]; }
  put('idNumber',id,'Text');
  put('nationality',after(text,'nationality|citizenship(?=\\s*[:\\-])',/([A-Za-z]{3,}(?: [A-Za-z]{3,})?)/,v=>notJunk(v)&&!/^(should|shall|must|may|not|or|and|the|be|is|are|was|used|proof|of|for|to|in|it|this|that|can)\b/i.test(v)),'Text');
  put('dob',dateAfter('date\\s*of\\s*birth|birth\\s*date|d\\.?[o0]\\.?[b8e]\\b|dos\\b'),'Text');
  put('expiry',dateAfter('date\\s*of\\s*expiry|expiry\\s*date|date\\s*of\\s*expiration|expiration|expires|valid\\s*(?:until|till|upto|up\\s*to|thru|to)'),'Text');
  put('validFrom',dateAfter('valid\\s*from|date\\s*of\\s*issue|issue\\s*date|issued\\s*on|issued'),'Text');
  const g=after(text,'\\b(?:sex|gender)\\b',/\b(male|female|m|f|x)\b/i);
  if(g){ const c=g[0].toUpperCase(); put('gender',GENDER[c]||'','Text'); }
  let vt=after(text,'visa\\s*type|type\\s*of\\s*visa|visa\\s*category|category',/([A-Za-z0-9][A-Za-z0-9 \-\/]{1,26})/,v=>!/^(date|number|valid)/i.test(v));
  if(!vt){ const m=text.match(/\b(tourist|business|student|employment|work|transit|visitor|residen[ct]e?|diplomatic|dependent|e-?visa|conference|medical)\b/i); if(m) vt=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase(); }
  put('visaType',vt.trim(),'Text');
  const ent=after(text,'no\\.?\\s*of\\s*entries|entries|entry',/\b(single|multiple|double|once|twice|\d+)\b/i);
  put('stay',after(text,'duration\\s*of\\s*stay|period\\s*of\\s*stay|length\\s*of\\s*stay|stay\\s*duration|permitted\\s*stay|duration',/(\d+\s*(?:days?|months?|years?))/i),'Text');
  put('issuer',after(text,'issuing\\s*(?:country|authority|state)|country\\s*of\\s*issue|place\\s*of\\s*issue',/([A-Z][A-Za-z ]{2,24})/,notJunk),'Text');

  let kind='';
  if((text.match(/\bvisa\b/ig)||[]).length>=2) kind='Visa';
  else if(/passport/i.test(text)) kind='Passport';
  else if(/driving licen|driver'?s licen|permis de conduire/i.test(text)) kind='Driving license';
  else if(/permit/i.test(text)) kind='Permit';
  else if(/identity card|id card|aadhaar|emirates id|national id/i.test(text)) kind='ID card';
  put('docType',kind,'Text');
  if(!f.docType&&hint) put('docType',hint,'Chosen');

  const det=forceIso?{iso:forceIso,name:countryName(forceIso),via:'Chosen'}:detectCountry(text,mrz);
  const P=det?PROFILES[det.iso]:null; let numFound=false;
  /* ID-card profile reading (Aadhaar etc.) only for ID cards. On a passport/visa the
     printed labels + MRZ decide; the profile must not overwrite the passport number
     or mark the document as having no expiry. */
  const isPassportLike=(mrz&&mrz.docType!=='ID card')||f.docType==='Passport'||f.docType==='Visa'||hint==='Passport'||hint==='Visa';
  if(P&&!isPassportLike){
    const pf=profileFields(P,text); numFound=!!pf.numFound;
    ['name','idNumber','dob','expiry','validFrom','gender','nationality'].forEach(k=>put(k,pf[k],'Layout'));
    if(P.nat) put('nationality',P.nat,'Country');
    if(pf.idNumber&&P.derive&&(!P.num.ok||P.num.ok(pf.idNumber))){
      const d=P.derive(pf.idNumber)||{};
      if(!f.dob&&d.dob) put('dob',fmtDate(d.dob),'ID no.');
      if(!f.gender&&d.gender) put('gender',d.gender,'ID no.');
    }
  }
  if(det) put('issuer',det.name,det.via==='MRZ'?'MRZ':(det.via==='Chosen'?'Chosen':'Detected'));
  if(mrz){
    put('docType',mrz.docType,'MRZ'); put('name',mrz.name,'MRZ'); put('idNumber',mrz.idNumber,'MRZ');
    put('nationality',countryName(mrz.nationality),'MRZ'); put('issuer',countryName(mrz.issuer),'MRZ');
    put('dob',fmtDate(mrz.dob),'MRZ'); put('expiry',fmtDate(mrz.expiry),'MRZ'); put('gender',mrz.gender,'MRZ');
  }
  if(!f.name){ const nl=nameLikeLine(text); if(nl) put('name',nl,'Name-like line'); }
  const isVisa=f.docType==='Visa';
  if(isVisa||ent){
    const win=(f.validFrom&&f.expiry)?f.validFrom+' to '+f.expiry:'';
    const e=ent?(/^\d+$/.test(ent)?ent+(ent==='1'?' entry':' entries'):ent[0].toUpperCase()+ent.slice(1).toLowerCase()+' entry'):'';
    put('entry',[e,win].filter(Boolean).join(' \u00B7 '),'Text');
  }
  return {fields:f,src,mrz:mrz||null,country:det,noExpiry:!!(P&&P.noExpiry&&!isPassportLike),needsMore:!mrz&&!isPassportLike&&(!det||!!(P&&P.num&&!numFound))};
}
/* ---- camera image quality ---- */
/* sharpness: variance of the Laplacian of a grey image (low = blurry); glare: share of burnt-out pixels */
function imageQuality(g,W,H){
  let s=0,s2=0,n=0,hi=0;
  for(let i=0;i<g.length;i++) if(g[i]>=250) hi++;
  for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const k=y*W+x, l=4*g[k]-g[k-1]-g[k+1]-g[k-W]-g[k+W]; s+=l; s2+=l*l; n++; }
  const m=n?s/n:0; return {sharp:n?s2/n-m*m:0,glare:g.length?hi/g.length:0};
}
/* evens out shadows and uneven light: each pixel is compared with the average of its neighbourhood, so ink goes dark
   and paper goes light wherever it sits in the frame. Returns a grey image. */
function flattenGray(g,w,h){
  const r=Math.max(12,Math.round(Math.min(w,h)/28)), W1=w+1, I=new Float64Array(W1*(h+1)), out=new Uint8ClampedArray(w*h);
  for(let y=0;y<h;y++){ let row=0; for(let x=0;x<w;x++){ row+=g[y*w+x]; I[(y+1)*W1+x+1]=I[y*W1+x+1]+row; } }
  for(let y=0;y<h;y++){
    const y0=Math.max(0,y-r), y1=Math.min(h,y+r+1);
    for(let x=0;x<w;x++){
      const x0=Math.max(0,x-r), x1=Math.min(w,x+r+1);
      const m=(I[y1*W1+x1]-I[y0*W1+x1]-I[y1*W1+x0]+I[y0*W1+x0])/((x1-x0)*(y1-y0));
      out[y*w+x]=235+(g[y*w+x]-m)*1.8;
    }
  }
  return out;
}
/* is everything we need readable in this frame? Used by the camera to decide when to take the photo */
function readiness(ex,hint){
  const f=ex.fields, miss=[];
  [['idNumber','ID number'],['name','name']].concat(hint==='Visa'?[]:[['dob','date of birth']]).concat(ex.noExpiry?[]:[['expiry','expiry date']]).forEach(([k,l])=>{ if(!f[k]) miss.push(l); });
  const m=ex.mrz;
  if(m?m.checks.some(c=>!c.ok):hint==='Passport') miss.push('bottom lines');
  if(ex.country&&PROFILES[ex.country.iso]&&f.idNumber&&countryChecks(ex.country.iso,f,hint).some(c=>c.state==='warn')) miss.push('a clear ID number');
  return {ok:!miss.length,missing:miss};
}
/*CORE-END*/

/* ================= original js/master.js ================= */
/* SAMPLE TEST CARD. The face on the master card, used only for the sample test. A sample test is never reported as a real
   verification. To switch the feature off, delete the <script src="js/master.js"> line in index.html. */
const MASTER={name:'MASTER TESTER',idNumber:'000000001',dob:'01 Jan 2000',nationality:'Indian',
  photo:'data:image/jpeg;base64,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'};

/* ================= original js/app.js ================= */
/* =================== UI =================== */
const $=id=>document.getElementById(id);
const S={docs:{},ocr:'',mrz:null,src:{},docDesc:null,docFace:null,live:null,report:null,busy:false,cam:false,sel:0,via:'',hint:'',country:null,countryForce:'',noExpiry:false};
const FIELDS=[['docType','Document type'],['name','Full name'],['idNumber','ID number'],['nationality','Nationality'],['dob','Date of birth'],['expiry','Date of expiry'],['gender','Gender'],['visaType','Visa type'],['entry','Entry validity'],['stay','Stay duration'],['issuer','Issuing country'],['validFrom','Valid from']];
const MAPCHK={idNumber:'Document number',dob:'Date of birth',expiry:'Date of expiry'};

/* fields */
function buildFields(){
  $('fields').innerHTML=FIELDS.map(([k,l])=>'<label class="f" for="f-'+k+'"><span class="fl">'+l+'</span><input id="f-'+k+'" data-k="'+k+'" autocomplete="off" placeholder="Not found" readonly><em class="tag" id="t-'+k+'"></em></label>').join('');
  document.querySelectorAll('#fields input').forEach(i=>i.addEventListener('input',()=>{ if(i.readOnly) return; S.src[i.dataset.k]='Edited'; refreshTags(); refreshChecks(); }));
}
function getFields(){ const o={}; FIELDS.forEach(([k])=>o[k]=$('f-'+k).value.trim()); return o; }
function setFields(f,src){
  S.src=src; FIELDS.forEach(([k])=>{ $('f-'+k).value=f[k]||''; }); refreshTags();
}
function refreshTags(){
  FIELDS.forEach(([k])=>{
    const t=$('t-'+k), inp=$('f-'+k), s=S.src[k]; t.className='tag'; t.textContent='';
    inp.classList.toggle('miss',!inp.value&&reqFields(DOCS[S.sel].kind).includes(k));
    if(!inp.value||!s) return;
    if(s==='MRZ'){
      const c=S.mrz&&MAPCHK[k]?S.mrz.checks.find(x=>x.label===MAPCHK[k]):null;
      if(c){ t.textContent=c.ok?'MRZ \u2713':'MRZ \u2717'; t.classList.add(c.ok?'ok':'bad'); } else t.textContent='MRZ';
    } else t.textContent=s;
  });
}
/* country: filled in automatically, the person can change it and the card is read again */
function setCountryUI(det){ S.country=det||null; applyTyping(); }
/* typing by hand is allowed only for an Indian's document. It is decided from what was READ, never from what is typed. */
function indianDocument(){
  if(!S.processed||S.sample) return false;
  const k=DOCS[S.sel].kind;
  if(S.mrz&&S.mrz.nationality) return S.mrz.nationality==='IND';
  const nat=$('f-nationality').value.toLowerCase().replace(/[^a-z]/g,'');
  if(nat) return nat==='ind'||nat.startsWith('india');
  /* no nationality on this document: an Indian passport, ID or licence counts; a visa or permit goes by the saved passport */
  if(k!=='Visa'&&k!=='Permit'&&S.country&&S.country.iso==='IND') return true;
  return !!S.docs.Passport&&passportNationality()==='indian';
}
/* other travellers may add only a secondary detail that was NOT read; anything read stays as it is */
const ADDABLE=['dob','gender','issuer','validFrom','visaType','entry','stay'];
function applyTyping(){
  S.canType=indianDocument();
  S.typable=new Set(S.processed&&!S.sample&&!S.canType&&DOCS[S.sel].kind!=='Passport'?ADDABLE.filter(k=>!$('f-'+k).value):[]);
  /* the nationality box itself always stays locked, so it cannot be changed to get round a rule */
  FIELDS.forEach(([k])=>{ $('f-'+k).readOnly=k==='nationality'||!(S.canType||S.typable.has(k)); });
  applyKind();   /* what is required depends on whether it can be typed */
}
function renderMrz(){
  const m=S.mrz; $('mrzBox').hidden=!m; if(!m) return;
  $('mrzText').textContent=m.lines.join('\n');
  const box=$('mrzChips'); box.textContent='';
  m.checks.forEach(c=>{ const e=document.createElement('span'); e.className='chip '+(c.ok?'ok':'bad'); e.textContent=(c.ok?'\u2713 ':'\u2717 ')+c.label; box.appendChild(e); });
}

/* document checks */
function docChecks(f){
  if(S.demo) return demoChecks();
  const out=[]; const add=(state,title,detail,pick)=>out.push({state,title,detail,pick});
  const today=new Date(); const t0=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  const m=S.mrz;
  if(m){
    const bad=m.checks.filter(c=>!c.ok);
    if(!bad.length) add('pass','Machine-readable zone','All '+m.checks.length+' check digits are correct ('+m.format+' format).');
    else add('fail','Machine-readable zone','Check digit mismatch: '+bad.map(c=>c.label).join(', ')+'. This is either a misread or an altered document.');
  } else add('warn','Machine-readable zone',(S.via==='camera'&&['Driving license','ID card','Permit'].includes(S.hint))?'Not found. Many '+S.hint.toLowerCase()+'s have no machine-readable zone, so the details come from printed text only. Scan again if they look wrong.':'Not found. Details come from printed text only, which is less reliable. Retake the photo with the bottom lines visible.');
  if(S.processed&&S.dropped>0) add('pass','Other-script text ignored',S.dropped+' line'+(S.dropped>1?'s':'')+' could not be read as English (probably your native language) and '+(S.dropped>1?'were':'was')+' left out so '+(S.dropped>1?'they do':'it does')+' not end up in the name.'+(S.lang?' If your name still looks wrong, check that the language below matches the document.':' If the document is also printed in another language, choose it below and press Read again.'),true);
  const cd=S.country;
  if(cd){
    const how={MRZ:'from the machine-readable lines',Text:'from the printed text and number format',Chosen:'because you chose it'}[cd.via]||'';
    add('pass','Issuing country',cd.name+' was selected '+how+'.'+(PROFILES[cd.iso]?' Its card layout and number rules are used to read the details.':' There are no special reading rules for this country yet, so the general reader is used. Check the details below.'));
    if(PROFILES[cd.iso]) countryChecks(cd.iso,f,DOCS[S.sel].kind).forEach(c=>add(c.state,c.title,c.detail));
  } else if(S.processed) add('warn','Issuing country','Could not tell which country issued this document. The general reader was used, so check the details below.');
  if(S.via==='camera'&&S.hint&&f.docType){
    const alike=(x,y)=>x===y||(['ID card','Permit'].includes(x)&&['ID card','Permit'].includes(y));
    if(!alike(f.docType,S.hint)) add('warn','Document type','You chose '+S.hint+' but the document reads as '+f.docType+'.');
  }
  const missing=reqFields(DOCS[S.sel].kind).filter(k=>!f[k]).map(k=>FIELDS.find(x=>x[0]===k)[1].toLowerCase());
  if(!missing.length) add('pass','Required details','Every required detail for this document is filled in.'+(S.noExpiry?' This card has no expiry date.':''));
  else add('fail','Required details','Must be filled in: '+missing.join(', ')+'.');
  const exp=parseDate(f.expiry);
  if(!f.expiry) {} else if(!exp) add('warn','Expiry date','"'+f.expiry+'" is not a readable date.');
  else{
    const days=Math.round((exp.getTime()-t0)/864e5);
    if(days<0) add('fail','Expiry date','Expired on '+fmtDate(exp)+' ('+(-days)+' days ago).');
    else if(days<30) add('warn','Expiry date','Expires on '+fmtDate(exp)+' (in '+days+' days).');
    else add('pass','Expiry date','Valid until '+fmtDate(exp)+' ('+days+' days left).');
  }
  const dob=parseDate(f.dob);
  if(dob){
    const age=Math.floor((t0-dob.getTime())/(365.25*864e5));
    if(dob.getTime()>t0||age>115) add('fail','Date of birth','Implausible date of birth: '+fmtDate(dob)+'.');
    else add('pass','Date of birth','Age on the document: '+age+'.');
  }
  if(f.docType==='Visa'){
    const vf=parseDate(f.validFrom);
    if(vf&&exp){
      if(t0<vf.getTime()) add('warn','Visa window','Not valid yet. Starts '+fmtDate(vf)+'.');
      else if(t0>exp.getTime()) add('fail','Visa window','The visa window ended on '+fmtDate(exp)+'.');
      else add('pass','Visa window','Today is inside '+fmtDate(vf)+' to '+fmtDate(exp)+' ('+Math.round((exp.getTime()-vf.getTime())/864e5)+' days in total).');
    }
  }
  if(m&&S.ocr){
    const flat=S.ocr.toUpperCase().replace(/[^A-Z0-9]/g,'');
    const dts=allDates(S.ocr).map(d=>d.getTime());
    const hits=[];
    if(m.idNumber&&flat.includes(m.idNumber)) hits.push('ID number');
    if(m.dob&&dts.includes(m.dob.getTime())) hits.push('date of birth');
    if(m.expiry&&dts.includes(m.expiry.getTime())) hits.push('expiry date');
    if(hits.length===3) add('pass','Printed text matches MRZ','ID number, date of birth and expiry on the page agree with the bottom lines.');
    else if(hits.length) add('warn','Printed text matches MRZ','Matched: '+hits.join(', ')+'. The rest could not be found in the printed text (may be an OCR miss).');
    else add('warn','Printed text matches MRZ','Could not find the MRZ values in the printed text. Check the photo quality.');
  }
  add(S.docDesc?'pass':(DOCS[S.sel].kind==='Passport'?'fail':'warn'),'Portrait on document',S.docDesc?'A face was found and can be used for matching.':(DOCS[S.sel].kind==='Passport'?'No face found. Retake the photo so the portrait is sharp and fully visible.':'No face found on this document. The passport portrait is used for the face match.'));
  return out;
}
/* problems that stop a document being saved: expired, out of date, or misread */
const BLOCK_TITLES=['Machine-readable zone','Expiry date','Date of birth','Visa window','Date of birth vs ID number','Birth year vs ID number','Gender vs ID number'];
function blockers(list){
  const out=list.filter(c=>{
    if(c.title==='Machine-readable zone'||c.title==='Date of birth') return c.state==='fail';
    if(c.title==='Expiry date') return c.state==='fail'||/not a readable date/.test(c.detail);
    if(c.title==='Visa window') return c.state!=='pass';
    if(BLOCK_TITLES.includes(c.title)||/ number$/.test(c.title)) return c.state==='warn'&&c.title!=='Portrait on document';
    return false;
  });
  /* the date that was READ counts too, so typing a later date does not revive an expired document */
  const now=new Date(), t0=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  const read=[S.mrz&&S.mrz.expiry,parseDate(S.readExpiry)].find(d=>d&&d.getTime()<t0);
  if(read&&!out.some(c=>c.title==='Expiry date')) out.push({state:'fail',title:'Expiry date',detail:'The document as read expired on '+fmtDate(read)+'.'});
  return out;
}
const ST={pass:'Pass',warn:'Review',fail:'Fail'};
function drawChecks(list,el){
  el.textContent='';
  list.forEach(c=>{
    const li=document.createElement('li'); li.className=c.state;
    const dash=document.createElement('i'); dash.className='dash';
    const d=document.createElement('div'); const b=document.createElement('b'); b.textContent=c.title; const sp=document.createElement('span'); sp.textContent=c.detail;
    d.appendChild(b); d.appendChild(sp);
    if(c.pick){
      const row=document.createElement('div'); row.className='langrow'; row.style.cssText='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
      const sel=document.createElement('select'); sel.className='langsel'; LANGS.forEach(([v,n])=>{ const o=document.createElement('option'); o.value=v; o.textContent=n; sel.appendChild(o); }); sel.value=S.lang||'';
      const bt=document.createElement('button'); bt.type='button'; bt.className='lnk'; bt.textContent='Read again';
      bt.addEventListener('click',()=>{ setLang(sel.value); rereadDoc(); });
      row.appendChild(sel); row.appendChild(bt); d.appendChild(row);
    }
    if(c.retry){
      const bt=document.createElement('button'); bt.type='button'; bt.className='lnk'; bt.style.marginTop='8px'; bt.textContent='Try again';
      bt.addEventListener('click',()=>{ S.db={state:'idle',key:'',rows:[]}; refreshGate(); }); d.appendChild(bt);
    }
    const st=document.createElement('em'); st.className='st'; st.textContent=ST[c.state];
    li.appendChild(dash); li.appendChild(d); li.appendChild(st); el.appendChild(li);
  });
}
function refreshChecks(){
  if(!S.processed) return;
  if(S.sample){ S.docChecks=sampleChecks(); drawChecks(S.docChecks,$('checks')); $('docState').textContent='Sample test'; $('saveDoc').disabled=true; $('saveHint').textContent='Sample test card: nothing to save.'; refreshGate(); return; }
  const list=docChecks(getFields()); S.docChecks=list; drawChecks(list,$('checks')); refreshGate();   /* the document on screen counts in the cross-check even before it is saved */
  const fails=list.filter(c=>c.state==='fail').length, warns=list.filter(c=>c.state==='warn').length;
  $('docState').textContent=fails?fails+' problem'+(fails>1?'s':''):(warns?warns+' to review':'All checks passed');
  const kind=DOCS[S.sel].kind, miss=reqFields(kind).filter(k=>!getFields()[k]);
  const noFace=kind==='Passport'&&!S.docDesc;
  const stop=blockers(list);
  $('saveDoc').disabled=miss.length>0||noFace||stop.length>0;
  $('saveHint').textContent=miss.length?'Could not read every field marked * ('+miss.length+' missing). '+(S.canType?'Type them in or scan again.':'Scan again.'):(noFace?'A readable portrait is needed on the passport.':(stop.length?'Cannot be saved: '+stop.map(c=>c.title.toLowerCase()).join(', ')+'.':'Ready to save.'));
}

/* progress */
function setProg(p,t){ $('prog').hidden=false; $('fill').style.width=Math.round(p*100)+'%'; $('progText').textContent=t; if(S.cam) say(t+' '+Math.round(p*100)+'%'); }
function hideProg(){ $('prog').hidden=true; }
function setModel(t){ $('modelStatus').textContent=t; }

/* models */
const MODEL_URL='https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/';
let modelsP=null;
function loadModels(){
  if(!modelsP){
    setModel('Loading face models (about 12 MB, first time only)...');
    modelsP=(async()=>{
      await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      setModel('Face models ready.');
    })();
    modelsP.catch(()=>{ modelsP=null; setModel('Face models could not be loaded. Check your internet connection and reload the page.'); });
  }
  return modelsP;
}

/* OCR */
const workers={}; let ocrP={base:0,span:1,label:''}, ocrQuiet=false;
/* the other script printed on the document (Hindi, Gujarati...). Read together with English, it stops that text turning into junk letters */
const LANGS=[['','English only'],['hin','Hindi'],['mar','Marathi'],['guj','Gujarati'],['ben','Bengali'],['tam','Tamil'],['tel','Telugu'],['kan','Kannada'],['mal','Malayalam'],['pan','Punjabi'],['urd','Urdu'],['ara','Arabic'],['chi_sim','Chinese'],['jpn','Japanese'],['kor','Korean'],['rus','Russian'],['tha','Thai']];
try{ S.lang=localStorage.getItem('cv.lang')||''; }catch(e){ S.lang=''; }
/* first visit: guess the other script from the browser's language list (never from location) */
try{
  if(localStorage.getItem('cv.lang')===null){
    const map={gu:'guj',hi:'hin',mr:'mar',bn:'ben',ta:'tam',te:'tel',kn:'kan',ml:'mal',pa:'pan',ur:'urd',ar:'ara',zh:'chi_sim',ja:'jpn',ko:'kor',ru:'rus',th:'tha'};
    for(const l of (navigator.languages||[navigator.language||''])){ const c=map[String(l).toLowerCase().split('-')[0]]; if(c){ S.lang=c; break; } }
  }
}catch(e){}
/* the country this checkpoint is in. Fixed by the operator here, never chosen by the traveler. Use an ISO 3166 alpha-3 code. */
const CHECKPOINT_COUNTRY='IND';
S.home=CHECKPOINT_COUNTRY;
/* what this lane does: 'entry' = people arriving, 'exit' = people leaving. This is the starting value on a new device.
   An officer switches it with the PIN (the Arrival/Departure button at the top); the choice is then remembered on this device. */
const CHECKPOINT_DIRECTION='entry';
S.dir=CHECKPOINT_DIRECTION==='exit'?'exit':'entry';
try{ const v=localStorage.getItem('cv.dir'); if(v==='entry'||v==='exit') S.dir=v; }catch(e){}
/* SHA-256 of 'cv-officer:' + the officer PIN. The value below is for the placeholder PIN 482915: CHANGE IT before use.
   Make your own in the browser console (https or localhost):
   crypto.subtle.digest('SHA-256',new TextEncoder().encode('cv-officer:YOURPIN')).then(b=>console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''))) */
const OFFICER_PIN_SHA256='c0162aa595a281b31009a375cc9c6d62118ea4fc39b9b3bafcaebb9d13a97717';
function setLang(v){ S.lang=v||''; try{ localStorage.setItem('cv.lang',S.lang); }catch(e){} getWorker(langCode()).catch(()=>{}); const sel=$('lang'); if(sel) sel.value=S.lang; const n=$('langNote'); if(n) n.textContent=S.lang?'This language will be read together with English on the next scan.':''; }
/* run the same picture again, for example after choosing a language */
function rereadDoc(){
  if(!S.clean||S.busy||dstream) return; const keep=S.clean, via=S.via, hint=S.hint;
  return runPipeline(c=>{ c.width=keep.width; c.height=keep.height; c.getContext('2d').drawImage(keep,0,0); },{via,hint});
}
const langCode=()=>S.lang?'eng+'+S.lang:'eng';
/* nd = no dictionary. The normal reader "corrects" names into English words (Patel -> Petal), so names are read by a reader with the word lists switched off */
const NODICT={load_system_dawg:'0',load_freq_dawg:'0',load_unambig_dawg:'0',load_punc_dawg:'0',load_number_dawg:'0',load_bigram_dawg:'0'};
function getWorker(code,nd){
  code=code||'eng'; const key=nd?code+'|nd':code;
  if(!workers[key]){
    workers[key]=Tesseract.createWorker(code,1,{logger:m=>{ if(m.status==='recognizing text'&&!ocrQuiet) setProg(ocrP.base+m.progress*ocrP.span,ocrP.label); }},nd?NODICT:undefined);
    workers[key].catch(()=>{ delete workers[key]; });
  }
  return workers[key];
}
const NAMECHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz .'-";
async function ocrData(canvas,mode,base,span,label,quiet){
  /* the bottom lines and a single name line are always read with the plain English reader */
  const w=await getWorker(mode==='full'||mode==='sparse'?langCode():'eng',mode==='name'||mode==='word'); ocrP={base,span,label}; ocrQuiet=!!quiet;
  const P={mrz:{tessedit_pageseg_mode:'6',tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<',user_defined_dpi:'300'},
    name:{tessedit_pageseg_mode:'7',tessedit_char_whitelist:NAMECHARS,user_defined_dpi:'300'},
    word:{tessedit_pageseg_mode:'8',tessedit_char_whitelist:NAMECHARS,user_defined_dpi:'300'}}[mode]||{tessedit_pageseg_mode:mode==='sparse'?'11':'3',tessedit_char_whitelist:'',preserve_interword_spaces:'1',user_defined_dpi:'300'};
  await w.setParameters(P);
  const r=await w.recognize(canvas); return r.data||{text:''};
}
async function ocr(canvas,mode,base,span,label,quiet){ return (await ocrData(canvas,mode,base,span,label,quiet)).text||''; }
function bottomCrop(src,frac){
  const h=Math.round(src.height*(frac||0.38)), c=document.createElement('canvas'); const sc=Math.min(2,2200/src.width);
  c.width=Math.round(src.width*sc); c.height=Math.round(h*sc);
  const x=c.getContext('2d'); x.filter='grayscale(1) contrast(1.6)'; x.drawImage(src,0,src.height-h,src.width,h,0,0,c.width,c.height); return c;
}

/* file -> canvas */
async function drawFile(file,canvas){
  let w,h,bmp=null,page=null;
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise; page=await pdf.getPage(1);
    const v1=page.getViewport({scale:1}); const sc=1800/Math.max(v1.width,v1.height); const vp=page.getViewport({scale:sc});
    canvas.width=Math.round(vp.width); canvas.height=Math.round(vp.height);
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise; return;
  }
  try{ bmp=await createImageBitmap(file,{imageOrientation:'from-image'}); w=bmp.width; h=bmp.height; }
  catch(e){
    bmp=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('This image format cannot be opened. Use JPG, PNG or WebP.')); i.src=URL.createObjectURL(file); });
    w=bmp.naturalWidth; h=bmp.naturalHeight;
  }
  const long=Math.max(w,h); const sc=long<1200?1200/long:Math.min(1,1800/long);
  canvas.width=Math.round(w*sc); canvas.height=Math.round(h*sc);
  canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);
}

async function detectDocFace(canvas){
  await loadModels();
  for(const conf of [0.4,0.2]){
    const d=await faceapi.detectAllFaces(canvas,new faceapi.SsdMobilenetv1Options({minConfidence:conf})).withFaceLandmarks().withFaceDescriptors();
    if(d.length){ d.sort((a,b)=>b.detection.box.area*b.detection.score-a.detection.box.area*a.detection.score); return d[0]; }
  }
  return null;
}

/* ---- stronger reading: several preprocessing variants, keep whichever reads the most ---- */
function binarize(src){
  const w=src.width,h=src.height,c=document.createElement('canvas'); c.width=w; c.height=h;
  const x=c.getContext('2d'); x.drawImage(src,0,0);
  const im=x.getImageData(0,0,w,h), d=im.data, g=new Float32Array(w*h);
  for(let i=0,j=0;j<g.length;i+=4,j++) g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)/256;
  const f=flattenGray(g,w,h), hist=new Array(256).fill(0); for(let i=0;i<f.length;i++) hist[f[i]]++;
  let sum=0; for(let i=0;i<256;i++) sum+=i*hist[i];
  let sb=0,wb=0,mx=0,th=128; const tot=f.length;
  for(let t=0;t<256;t++){ wb+=hist[t]; if(!wb) continue; const wf=tot-wb; if(!wf) break; sb+=t*hist[t]; const mb=sb/wb, mf=(sum-sb)/wf, v=wb*wf*(mb-mf)*(mb-mf); if(v>mx){ mx=v; th=t; } }
  for(let i=0,j=0;j<f.length;i+=4,j++){ const v=f[j]>th?255:0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; }
  x.putImageData(im,0,0); return c;
}
function rotateCanvas(src,deg){
  const c=document.createElement('canvas'), q=deg===90||deg===270; c.width=q?src.height:src.width; c.height=q?src.width:src.height;
  const x=c.getContext('2d'); x.translate(c.width/2,c.height/2); x.rotate(deg*Math.PI/180); x.drawImage(src,-src.width/2,-src.height/2); return c;
}
const mrzPass=m=>m?m.checks.filter(c=>c.ok).length:-1;
function scoreRead(ex){
  const f=ex.fields; let s=Object.keys(f).filter(k=>f[k]&&k!=='docType'&&k!=='issuer').length;
  if(ex.mrz) s+=2+mrzPass(ex.mrz)*2-ex.mrz.checks.filter(c=>!c.ok).length;
  if(readiness(ex,S.hint).ok) s+=4; return s;
}
/* names are read again word by word: each name word is cut out, enlarged, read several ways without a dictionary, and the most common reading wins */
const lev=(a,b)=>{ const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; };
function wordCrop(src,bb,targetH,bin){
  const h=Math.max(8,bb.y1-bb.y0), w=Math.max(8,bb.x1-bb.x0), pad=Math.round(h*0.35);
  const sx=Math.max(0,bb.x0-pad), sy=Math.max(0,bb.y0-pad), sw=Math.min(src.width-sx,w+2*pad), sh=Math.min(src.height-sy,h+2*pad);
  const sc=Math.min(6,Math.max(1,targetH/h)), m=Math.round(h*sc*0.25), W=Math.round(sw*sc), H=Math.round(sh*sc);
  const c=document.createElement('canvas'); c.width=W+2*m; c.height=H+2*m;
  const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.drawImage(src,sx,sy,sw,sh,m,m,W,H);
  return bin?binarize(c):c;
}
async function refineName(src,ex,lines){
  const f=ex.fields; if(!f.name||ex.src.name==='MRZ'||!lines||!lines.length) return;
  const words=[]; lines.forEach(l=>(l.words||[]).forEach(w=>{ if(w.bbox&&/[A-Za-z]{2,}/.test(w.text||'')) words.push(w); }));
  const clean=t=>String(t||'').toUpperCase().replace(/[^A-Z'.\-]/g,''), az=t=>String(t||'').toUpperCase().replace(/[^A-Z]/g,'');
  const out=[]; let changed=false;
  for(const t of f.name.split(' ')){
    const letters=az(t); if(letters.length<3){ out.push(t); continue; }
    let hit=null, bd=99;
    words.forEach(w=>{ const d=lev(az(w.text),letters); if(d<bd||(d===bd&&hit&&(w.confidence||0)>(hit.confidence||0))){ bd=d; hit=w; } });
    if(!hit||bd>Math.max(1,Math.floor(letters.length/3))){ out.push(t); continue; }
    const votes={}, add=(s,wt)=>{ s=clean(s); if(az(s).length<2) return; votes[s]=(votes[s]||0)+wt; };
    add(t,(hit.confidence||50)/100*1.2);   /* the first reading counts a little extra, so a tie keeps it */
    for(const [h,bin] of [[60,false],[60,true],[96,false],[96,true]]){
      for(const m of ['word','name']){
        try{ const d=await ocrData(wordCrop(src,hit.bbox,h,bin),m,0,0,'',true); add(d.text||'',(d.confidence||0)/100); }catch(e){}
      }
    }
    const key=clean(t), win=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
    if(win&&win[0]!==key&&win[1]>=(votes[key]||0)+0.5){ out.push(win[0]); changed=true; } else out.push(t);
  }
  const n=out.join(' ');
  if(changed&&cleanName(n)){ f.name=n; ex.src.name='Re-read'; }
}
async function readPass(src,base,span,label,quiet){
  const d1=await ocrData(src,'full',base,span*0.6,label,quiet);
  let text=d1.text||'', cl=cleanOcrLines(d1.lines), clean=cl.text, dropped=cl.dropped, mrz=findMrz(text);
  if(!mrz||mrz.checks.some(c=>!c.ok)){
    for(const frac of [0.38,0.26]){
      const t2=await ocr(bottomCrop(src,frac),'mrz',base+span*0.6,span*0.2,'Reading the lines at the bottom',quiet);
      const m2=findMrz(t2)||findMrz(t2+'\n'+text);
      if(m2&&(!mrz||mrzPass(m2)>mrzPass(mrz))) mrz=m2;
      if(m2){ text+='\n'+t2; clean+='\n'+t2; }
      if(mrz&&!mrz.checks.some(c=>!c.ok)) break;
    }
  }
  mrz=repairMrzName(mrz,text);
  const run=t=>extractFields(t,mrz,S.hint,S.countryForce);
  let ex=run(clean);
  if(ex.needsMore){
    const d3=await ocrData(src,'sparse',base+span*0.8,span*0.2,'Reading the card a second way',quiet), c3=cleanOcrLines(d3.lines);
    text+='\n'+(d3.text||''); clean+='\n'+c3.text; dropped+=c3.dropped; mrz=repairMrzName(mrz,text); ex=run(clean);
  }
  const exRaw=run(text); if(scoreRead(exRaw)>scoreRead(ex)+1) ex=exRaw;   /* safety net: the filtered text must not lose real details */
  await refineName(src,ex,d1.lines);
  return {text,mrz,ex,score:scoreRead(ex),rot:0,dropped};
}
async function bestRead(canvas){
  const done=r=>readiness(r.ex,S.hint).ok&&(!r.mrz||!r.mrz.checks.some(c=>!c.ok));
  let best=await readPass(enhance(canvas),0.06,0.30,'Reading text from the page');
  if(masterText(best.text)) return best;
  if(!done(best)){ const r=await readPass(binarize(canvas),0.36,0.22,'Reading again with sharper contrast'); if(r.score>best.score) best=r; }
  if(!done(best)&&best.score<8){
    for(const deg of [90,270,180]){
      setProg(0.58,'Trying the page rotated');
      const r=await readPass(enhance(rotateCanvas(canvas,deg)),0.58,0.08,'',true); r.rot=deg;
      if(r.score>best.score+2) best=r; if(done(best)) break;
    }
  }
  if(best.rot){ const r=rotateCanvas(canvas,best.rot); canvas.width=r.width; canvas.height=r.height; canvas.getContext('2d').drawImage(r,0,0); }
  return best;
}

/* ---- sample test card ---- needs BOTH the printed name and the face of the master card */
const hasMaster=()=>typeof MASTER!=='undefined';
const masterText=t=>hasMaster()&&/MASTER\s*TESTER/i.test(String(t||''));
let masterFaceP=null;
function masterFace(){
  if(!masterFaceP){ masterFaceP=loadImg(MASTER.photo).then(detectDocFace); masterFaceP.catch(()=>{ masterFaceP=null; }); }
  return masterFaceP;
}
async function isMasterCard(text,face){
  if(!masterText(text)||!face) return false;
  const m=await masterFace();
  return !!m&&faceapi.euclideanDistance(face.descriptor,m.descriptor)<=0.55;
}
async function useMasterCard(){
  const m=await masterFace();
  S.sample=true; S.docs={}; S.mrz=null; S.docDesc=m.descriptor; S.docFace=MASTER.photo; S.noExpiry=true; S.db={state:'idle',key:'',rows:[]};
  setFields({docType:'ID card',name:MASTER.name,idNumber:MASTER.idNumber,nationality:MASTER.nationality,dob:MASTER.dob},
    {docType:'Sample',name:'Sample',idNumber:'Sample',nationality:'Sample',dob:'Sample'});
  setCountryUI(null); renderMrz(); refreshDocList();
}
const sampleChecks=()=>[{state:'pass',title:'Sample test card',detail:'The master test card was recognised by its name and face. Document checks are passed for testing only.'}];
function startSample(){ prepScan(); go(2); }

/* =================== SAMPLE MODE (walkthrough videos) ===================
   Starts when the specimen passport is scanned. Accepts only the three SPECIMEN cards below, fills in their saved details, and does not use
   the database. Head turn and live face match stay real. Every screen and report says it is a sample test. */
const SAMPLE_WHO={name:'AARAV SHARMA',nationality:'Indian',dob:'17 May 1994',gender:'Male'};
const SAMPLE_DOCS={
  'Passport':{number:'Z4829103',fields:{docType:'Passport',idNumber:'Z4829103',expiry:'14 Aug 2032',issuer:'Sample'}},
  'ID card':{number:'482910375612',fields:{docType:'ID card',idNumber:'4829 1037 5612',expiry:'01 Jan 2035',issuer:'Sample'}},
  'Visa':{number:'V55501234',fields:{docType:'Visa',idNumber:'V55501234',expiry:'30 Nov 2027',issuer:'Utopia',validFrom:'01 Dec 2026',visaType:'Tourist',entry:'Single',stay:'90 days'}}
};
/* the card must carry the specimen banner and one of the saved numbers; anything headed like a government card is refused */
/* the banner is white on red, which the normal reader drops, so the top strip is read on its own */
async function sampleBanner(){
  for(const frac of [0.15,0.24,0.34]){
    const c=document.createElement('canvas'), W=1400, h=Math.round(S.clean.height*frac);
    c.width=W; c.height=Math.round(h*W/S.clean.width);
    const x=c.getContext('2d'); x.drawImage(S.clean,0,0,S.clean.width,h,0,0,c.width,c.height);
    const im=x.getImageData(0,0,c.width,c.height), d=im.data;
    for(let i=0;i<d.length;i+=4){ const v=(d[i+1]>140&&d[i+2]>140)?0:255; d[i]=d[i+1]=d[i+2]=v; }   /* white lettering becomes black */
    x.putImageData(im,0,0);
    const t=(await ocrData(c,'full',0,0,'',true)).text||'';
    if(/government/i.test(t)) return false;
    if(/demo\s*only/i.test(t)) return true;
  }
  return false;
}
function sampleMatch(text){
  const t=String(text||''); if(!/specimen/i.test(t)||/government\s*of/i.test(t)) return '';
  const k=docKey(t), found=Object.keys(SAMPLE_DOCS).filter(x=>k.includes(docKey(SAMPLE_DOCS[x].number)));
  if(/\bvisa\b/i.test(t)&&found.includes('Visa')) return 'Visa';          /* visa and ID cards may also print the passport number */
  if(found.includes('ID card')) return 'ID card';
  return found.includes('Passport')?'Passport':'';
}
const demoChecks=()=>S.demoMatch===DOCS[S.sel].kind
  ?[{state:'pass',title:'Sample document recognised',detail:'Saved sample details are used. This is not a real document check.'}]
  :[{state:'fail',title:'Not a sample document',detail:'Sample mode accepts only the three specimen cards with their banner.'}];
async function useSample(text){
  const kind=(await sampleBanner())?sampleMatch(text):'';
  if(!kind||!S.docDesc){ S.demoMatch=''; setFields({},{}); return; }
  if(DOCS[S.sel].kind!==kind){ S.hint=kind; selDoc(DOCS.findIndex(d=>d.kind===kind),true); }
  S.demoMatch=kind; S.mrz=null; S.noExpiry=false;
  const f=Object.assign({},SAMPLE_WHO,SAMPLE_DOCS[kind].fields), src={};
  Object.keys(f).forEach(k=>{ src[k]='Sample'; });
  setCountryUI(null); setFields(f,src); renderMrz();
}
/* switched on by scanning the specimen passport; off again for a new traveler or another passport */
function setSample(on){
  S.demo=on; S.docs={};
  let n=$('sampleLabel');
  if(!n){
    n=document.createElement('div'); n.id='sampleLabel'; n.setAttribute('role','status');
    n.style.cssText='position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:900;border:2px solid #fff;border-radius:999px;padding:8px 16px;font:600 13px/1.3 sans-serif;color:#fff;background:#c8141e;pointer-events:none;text-align:center;width:max-content;max-width:92vw';
    n.textContent='SAMPLE MODE \u00B7 simulated result, not a real verification';
    document.body.appendChild(n);
  }
  n.hidden=!on; refreshDocList();
}


/* process a document */
function resetDoc(){
  S.demoMatch=''; S.sample=false;S.readExpiry='';S.dropped=0;S.ocr='';S.mrz=null;S.docDesc=null;S.docFace=null;S.processed=false;S.docChecks=[];S.countryForce='';S.noExpiry=false;
  setCountryUI(null); setFields({}, {}); renderMrz(); $('rawText').textContent='';
  $('checks').innerHTML='<li class="warn"><i class="dash"></i><div><b>No document yet</b><span>Upload a file to run the checks.</span></div><em class="st">Waiting</em></li>';
  $('docState').textContent='Waiting for a document'; refreshGate(); $('saveDoc').disabled=true; $('saveHint').textContent=''; $('preview').hidden=true; $('capHint').hidden=false;
}
function processFile(file){ if(file) return runPipeline(c=>drawFile(file,c),{via:'file',hint:DOCS[S.sel].kind}); }
/* the machine-readable lines are a sure sign of the document type (passport or visa), so if the document shown is not the one selected, switch to it when it is allowed for this traveler */
function autoSwitch(ex){
  if(!ex||!ex.mrz||ex.src.docType!=='MRZ') return false;
  const rt=ex.fields.docType, cur=DOCS[S.sel].kind; if(!rt||rt===cur||rt==='ID card') return false;   /* an ID-style code can be a national ID or a permit, so it never switches */
  const i=DOCS.findIndex(d=>d.kind===rt); if(i<0) return false;
  const r=reqInfo().role[rt]; if(r==='na'||r==='wait') return false;
  S.hint=rt; selDoc(i,true); return true;
}
async function runPipeline(prep,opt){
  opt=opt||{}; if(S.busy) return null; S.busy=true; resetDoc(); S.via=opt.via||'file'; S.hint=opt.hint||''; let ok=false;
  try{
    setProg(0.02,opt.via==='camera'?'Capturing the frame':'Opening file');
    const canvas=$('docCanvas'); await prep(canvas); S.clean=document.createElement('canvas'); S.clean.width=canvas.width; S.clean.height=canvas.height; S.clean.getContext('2d').drawImage(canvas,0,0); $('preview').hidden=false; $('capHint').hidden=true;
    setProg(0.06,'Reading text'); modelsP||loadModels();
    const br=await bestRead(canvas); let text=br.text; const mrz=br.mrz, ex=br.ex; S.dropped=br.dropped||0;
    S.ocr=text; S.mrz=mrz; S.noExpiry=ex.noExpiry;
    setProg(0.68,'Finding the portrait');
    const face=await detectDocFace(canvas);
    if(face){
      S.docDesc=face.descriptor; const b=face.detection.box;
      const pad=0.4, sx=Math.max(0,b.x-b.width*pad), sy=Math.max(0,b.y-b.height*pad), sw=Math.min(canvas.width-sx,b.width*(1+2*pad)), sh=Math.min(canvas.height-sy,b.height*(1+2*pad));
      const c=document.createElement('canvas'); c.width=160; c.height=200; c.getContext('2d').drawImage(canvas,sx,sy,sw,sh,0,0,160,200);
      S.docFace=c.toDataURL('image/jpeg',0.9);
      const x=canvas.getContext('2d'); x.lineWidth=Math.max(4,canvas.width/200); x.strokeStyle='#0000ff'; x.strokeRect(b.x,b.y,b.width,b.height);
    }
    S.processed=true; S.readExpiry=ex.fields.expiry; $('rawText').textContent=text.trim();
    if(!S.demo&&S.docDesc&&sampleMatch(br.text)==='Passport'&&await sampleBanner()) setSample(true);
    else if(S.demo&&DOCS[S.sel].kind==='Passport'&&sampleMatch(br.text)!=='Passport') setSample(false);
    if(S.demo) await useSample(br.text);
    else if(await isMasterCard(text,face)) await useMasterCard();
    else{ autoSwitch(ex); setFields(ex.fields,ex.src); setCountryUI(ex.country); renderMrz(); }
    refreshChecks(); setProg(1,'Done'); ok=true;
  }catch(e){
    $('docState').textContent='Could not read this file';
    drawChecks([{state:'fail',title:'Reading failed',detail:String(e&&e.message||e)}],$('checks'));
  }finally{ setTimeout(hideProg,600); S.busy=false; }
  return {ok};
}

/* uploader wiring */
const drop=$('drop'), fileIn=$('file');
$('pick').addEventListener('click',e=>{ e.stopPropagation(); fileIn.click(); });
drop.addEventListener('click',()=>fileIn.click());
drop.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); fileIn.click(); } });
fileIn.addEventListener('change',()=>{ if(fileIn.files[0]) processFile(fileIn.files[0]); fileIn.value=''; });
['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{ e.preventDefault(); drop.classList.add('over'); }));
['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{ e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop',e=>{ const f=e.dataTransfer.files[0]; if(f) processFile(f); });
/* =================== camera document scan =================== */
const MRZP=(a,b)=>[a.padEnd(44,'<'),b];
const DOCS=[
 {name:'National ID',noun:'national ID card',kind:'ID card',title:'National ID card',ar:1.586,side:'Front side',
  tip:'Hold your national ID card flat with the photo side facing the camera. Keep all four edges inside the frame.',
  reads:'Name, ID number, nationality, date of birth, gender, expiry',
  rows:[['Name','SAMPLE PERSON'],['ID no.','0000 0000 0000'],['Nationality','UTOPIAN'],['Born','01 JAN 1995'],['Gender','F'],['Issued','01 JAN 2022'],['Expiry','31 DEC 2031']]},
 {name:'Passport',noun:'passport',kind:'Passport',title:'Passport',ar:1.42,side:'Photo page',
  tip:'Open your passport to the photo page and hold it flat. The two lines of small text at the bottom must be inside the frame.',
  reads:'Name, passport number, nationality, date of birth, expiry, bottom lines',
  rows:[['Surname','PERSON'],['Given names','SAMPLE'],['Passport no.','X0000000'],['Nationality','UTOPIAN'],['Born','01 JAN 1995'],['Expiry','31 DEC 2031']],
  mrz:MRZP('P<UTOPERSON<<SAMPLE','X000000000UTO9501011F3112319'.padEnd(42,'<')+'00')},
 {name:'Visa',noun:'visa',kind:'Visa',title:'Visa',ar:1.42,side:'Visa page',
  tip:'Show the page with your visa sticker, or hold the printed e-visa flat. Keep the two lines of small text at the bottom in view.',
  reads:'Name, visa number, visa type, entries, validity dates, stay duration',
  rows:[['Name','SAMPLE PERSON'],['Visa no.','V0000000'],['Type','TOURIST'],['Entries','SINGLE'],['Valid to','31 MAR 2026'],['Stay','90 DAYS']],
  mrz:MRZP('V<UTOPERSON<<SAMPLE','V000000000UTO9501011F2603319'.padEnd(44,'<'))},
 {name:'Driving license',noun:'driving license',kind:'Driving license',title:'Driving license',ar:1.586,side:'Front side',
  tip:'Hold your driving license flat with the photo side facing the camera. Avoid glare on the laminate.',
  reads:'Name, license number, date of birth, class, issue and expiry dates',
  rows:[['Name','SAMPLE PERSON'],['License no.','DL00 0000000'],['Born','01 JAN 1995'],['Gender','F'],['Class','B'],['Issued','01 JAN 2022'],['Expiry','31 DEC 2041']]},
 {name:'Permit',noun:'permit',kind:'Permit',title:'Residence permit',ar:1.586,side:'Front side',
  tip:'Hold your residence or work permit card flat with the photo side facing the camera. Keep all four edges inside the frame.',
  reads:'Name, permit number, nationality, date of birth, permit type, validity',
  rows:[['Name','SAMPLE PERSON'],['Permit no.','P0000000'],['Nationality','UTOPIAN'],['Born','01 JAN 1995'],['Type','WORK'],['Valid from','01 JAN 2026'],['Valid to','31 DEC 2027']]}
];
const pad2=n=>String(n).padStart(2,'0');
const dvideo=$('dvideo'); let dstream=null, demoT=0;
const dcam={run:false,prev:null,still:0,needMove:false,cool:0,best:null,bestS:0,glare:0,epoch:0,ready:false,trial:false,miss:'',tries:0,nextTrial:0};
const probe=document.createElement('canvas'), pctx=probe.getContext('2d',{willReadFrequently:true});
function goTo(el){ if(lenis) lenis.scrollTo(el,{offset:-56}); else el.scrollIntoView({behavior:'smooth'}); }
function setBtn(b,t){ b.firstChild.nodeValue=t; }
function say(t){ $('dstat').textContent=t; const i=$('cinstr'); if(dstream){ i.hidden=false; i.textContent=t; } else i.hidden=true; }

function buildScan(){
  const ul=$('dList'), sg=$('segs'); ul.textContent=''; sg.textContent='';
  DOCS.forEach((d,i)=>{
    const li=document.createElement('li'), b=document.createElement('button'), n=document.createElement('span'), e=document.createElement('em');
    b.type='button'; n.textContent=d.name; e.textContent=d.side; b.appendChild(n); b.appendChild(e);
    b.addEventListener('click',()=>selDoc(i)); li.appendChild(b); ul.appendChild(li);
    const g=document.createElement('button'); g.type='button'; g.className='seg'; g.setAttribute('aria-label',d.name); g.addEventListener('click',()=>selDoc(i)); sg.appendChild(g);
  });
  selDoc(DOCS.findIndex(d=>d.kind==='Passport'),true); refreshDocList();
}
function selDoc(i,first){
  if(!first){ const r0=reqInfo().role[DOCS[i].kind]; if(r0==='na'||r0==='wait') return; }
  if(!first&&!$('capShot').hidden) scanReset();
  S.sel=i; if(!first&&S.processed) resetDoc(); applyKind(); const d=DOCS[i], h=$('dName'); $('skipDoc').hidden=reqInfo().role[d.kind]==='req';
  h.textContent=d.name+'.'; h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap');
  $('dTip').textContent=d.tip; $('dReads').textContent=d.reads; $('dIdxL').textContent=pad2(i+1); $('dIdxR').textContent=pad2(i+1);
  [...$('dList').children].forEach((li,k)=>{ li.classList.toggle('on',k===i); li.firstChild.setAttribute('aria-pressed',k===i); });
  [...$('segs').children].forEach((g,k)=>{ g.classList.toggle('on',k===i); g.setAttribute('aria-current',k===i); });
  $('cstage').style.setProperty('--ar',d.ar); $('sdoc').style.setProperty('--ar',d.ar);
  fillSample(d); demoStart(); dcam.still=0; dcam.needMove=false;
  say(dstream?'Place your '+d.noun+' in the frame':'Open the camera to begin');
}
function fillSample(d){
  $('sdTitle').textContent=d.title; $('sdoc').querySelector('.sd-s').textContent='Specimen'; const ul=$('sdRows'); ul.textContent='';
  d.rows.forEach(r=>{ const li=document.createElement('li'), a=document.createElement('span'), b=document.createElement('b'); a.textContent=r[0]; b.textContent=r[1]; li.appendChild(a); li.appendChild(b); ul.appendChild(li); });
  const m=$('sdMrz'); m.textContent=''; m.hidden=!d.mrz;
  if(d.mrz) d.mrz.forEach(t=>{ const sp=document.createElement('span'); sp.textContent=t; m.appendChild(sp); });
}
/* after a successful scan the sample card shows what was really read, in place of the sample records */
const READ_ROWS=[['Name','name'],['ID no.','idNumber'],['Nationality','nationality'],['Born','dob'],['Gender','gender'],['Type','visaType'],['Entries','entry'],['Stay','stay'],['Issued','validFrom'],['Expiry','expiry'],['Country','issuer']];
function showRead(){
  const f=getFields(), ul=$('sdRows'); ul.textContent='';
  $('sdTitle').textContent=f.docType||DOCS[S.sel].title; $('sdoc').querySelector('.sd-s').textContent='Read from your card';
  READ_ROWS.filter(([,k])=>f[k]).slice(0,7).forEach(([l,k])=>{
    const li=document.createElement('li'), a=document.createElement('span'), b=document.createElement('b');
    a.textContent=l; b.textContent=k==='entry'?f[k].split(' \u00B7 ')[0]:f[k]; li.appendChild(a); li.appendChild(b); ul.appendChild(li);
  });
  const m=$('sdMrz'); m.textContent=''; m.hidden=!S.mrz;
  if(S.mrz) S.mrz.lines.forEach(t=>{ const sp=document.createElement('span'); sp.textContent=t; m.appendChild(sp); });
}
/* the sample card plays a looping read: a line sweeps down and each field gets boxed */
function demoStop(){ clearInterval(demoT); }
function demoStart(){
  demoStop(); $('sdw').classList.remove('done');
  const rows=[...$('sdRows').children], N=rows.length; let n=MO?0:2;
  const step=()=>{ const k=Math.min(n,N); rows.forEach((r,i)=>r.classList.toggle('hit',i<k)); $('sdw').style.setProperty('--ly',(18+k/N*70)+'%'); n=(n+1)%(N+3); };
  step(); if(MO) demoT=setInterval(step,700);
}

/* frame geometry: map the on-screen guide to pixels of the video frame */
function guideRect(){
  const st=$('cstage').getBoundingClientRect(), g=$('cguide').getBoundingClientRect(), vw=dvideo.videoWidth, vh=dvideo.videoHeight;
  const sc=Math.max(st.width/vw,st.height/vh), ox=(st.width-vw*sc)/2, oy=(st.height-vh*sc)/2, pad=0.04;
  let w=g.width/sc, h=g.height/sc, x=(g.left-st.left-ox)/sc-w*pad, y=(g.top-st.top-oy)/sc-h*pad; w*=1+2*pad; h*=1+2*pad;
  x=Math.max(0,x); y=Math.max(0,y); w=Math.min(vw-x,w); h=Math.min(vh-y,h); return {x,y,w,h};
}
function probeStats(){
  const r=guideRect(), W=192, H=Math.max(24,Math.round(W*r.h/r.w)); probe.width=W; probe.height=H;
  pctx.drawImage(dvideo,r.x,r.y,r.w,r.h,0,0,W,H);
  const d=pctx.getImageData(0,0,W,H).data, g=new Uint8Array(W*H);
  for(let i=0,j=0;i<d.length;i+=4,j++) g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;
  let e=0; for(let y=1;y<H;y++) for(let x=1;x<W;x++){ const k=y*W+x; e+=Math.abs(g[k]-g[k-1])+Math.abs(g[k]-g[k-W]); }
  let m=0; if(dcam.prev&&dcam.prev.length===g.length){ for(let i=0;i<g.length;i+=3) m+=Math.abs(g[i]-dcam.prev[i]); m/=Math.ceil(g.length/3); }
  dcam.prev=g; return {edge:e/(W*H),motion:m};
}
const sprobe=document.createElement('canvas'), sctx=sprobe.getContext('2d',{willReadFrequently:true});
const MIN_SHARP=45;
/* sharper, larger look at the guide area: how crisp the text is, and whether light is burning out */
function sharpStats(){
  const r=guideRect(), W=480, H=Math.max(60,Math.round(W*r.h/r.w)); sprobe.width=W; sprobe.height=H;
  sctx.drawImage(dvideo,r.x,r.y,r.w,r.h,0,0,W,H);
  const d=sctx.getImageData(0,0,W,H).data, g=new Uint8Array(W*H);
  for(let i=0,j=0;i<d.length;i+=4,j++) g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;
  return imageQuality(g,W,H);
}
/* grey, evened-out copy of a canvas for the text reader; the colour original stays for the preview and the face */
function enhance(src){
  const w=src.width, h=src.height, c=document.createElement('canvas'); c.width=w; c.height=h;
  const x=c.getContext('2d'); x.drawImage(src,0,0);
  const im=x.getImageData(0,0,w,h), d=im.data, g=new Float32Array(w*h);
  for(let i=0,j=0;j<g.length;i+=4,j++) g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)/256;
  const o=flattenGray(g,w,h);
  for(let i=0,j=0;j<o.length;i+=4,j++){ d[i]=d[i+1]=d[i+2]=o[j]; d[i+3]=255; }
  x.putImageData(im,0,0); return c;
}
function cropGuide(c){
  const r=guideRect(), long=Math.max(r.w,r.h), sc=long<1200?1200/long:Math.min(1,1800/long);
  c.width=Math.round(r.w*sc); c.height=Math.round(r.h*sc); c.getContext('2d').drawImage(dvideo,r.x,r.y,r.w,r.h,0,0,c.width,c.height);
}

/* camera lifecycle */
function stopDocCam(){
  dcam.run=false; if(dstream){ dstream.getTracks().forEach(t=>t.stop()); dstream=null; }
  dvideo.srcObject=null; $('capNow').disabled=true; $('cinstr').hidden=true; $('cstage').classList.remove('lock','reading');
}
function scanReset(){
  stopDocCam(); S.cam=false; $('capShot').hidden=true; $('cguide').hidden=false; dvideo.hidden=true; $('cph').hidden=false;
  setBtn($('camBtn'),'Open camera'); $('camBtn').disabled=false; $('camMsg').textContent=''; fillSample(DOCS[S.sel]); demoStart(); say('Open the camera to begin');
}
async function openDocCam(){
  const btn=$('camBtn'); btn.disabled=true; $('camMsg').textContent='';
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot open a camera from here. Open this page over https (or localhost) in Chrome, Edge, Safari or Firefox, or upload a file instead.');
    try{ loadModels(); getWorker(langCode()).catch(()=>{}); getWorker('eng',true).catch(()=>{}); }catch(e){}
    dstream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1440}},audio:false});
    try{ const tr=dstream.getVideoTracks()[0], cp=tr.getCapabilities&&tr.getCapabilities(); if(cp&&cp.focusMode&&cp.focusMode.includes('continuous')) await tr.applyConstraints({advanced:[{focusMode:'continuous'}]}); }catch(e){}
    dvideo.srcObject=dstream; await dvideo.play();
    $('capShot').hidden=true; $('cguide').hidden=false; $('cph').hidden=true; dvideo.hidden=false; demoStart();
    Object.assign(dcam,{run:true,prev:null,still:0,needMove:false,cool:0,bestS:0,glare:0,ready:false,trial:false,miss:'',tries:0,nextTrial:0});
    setBtn(btn,'Close camera'); btn.disabled=false; $('capNow').disabled=false;
    $('camMsg').textContent='It reads automatically once the document is steady inside the frame. You can also press Capture now.';
    say('Place your '+DOCS[S.sel].noun+' in the frame'); dloop();
  }catch(e){
    scanReset(); setBtn(btn,'Try again'); const n=e&&e.name;
    $('camMsg').textContent=(n==='NotAllowedError'||n==='SecurityError')?'Camera access was blocked. Allow the camera for this page in the browser address bar, then try again.':(n==='NotFoundError'?'No camera was found on this device.':String(e&&e.message||e));
  }
}
function dloop(){
  if(!dcam.run||!dstream) return;
  if(dvideo.readyState>=2&&dvideo.videoWidth&&!S.busy&&performance.now()>dcam.cool){
    let st=null; try{ st=probeStats(); }catch(e){}
    if(st){
      const doc=st.edge>4;
      if(doc&&st.motion<3.5&&!dcam.needMove) dcam.still++; else{ dcam.still=0; dcam.bestS=0; dcam.ready=false; dcam.miss=''; dcam.epoch++; if(st.motion>6) dcam.needMove=false; }
      $('cstage').classList.toggle('lock',dcam.still>=3);
      if(dcam.still>=3){
        /* while the card is steady, keep the sharpest frame seen so far */
        try{
          const q=sharpStats(); dcam.glare=q.glare;
          if(q.sharp>dcam.bestS){ dcam.bestS=q.sharp; if(!dcam.best) dcam.best=document.createElement('canvas'); cropGuide(dcam.best); }
        }catch(e){}
      }
      /* the blur hint only holds the read back for about 3 seconds; after that the read test itself decides */
      const blurry=dcam.still>=3&&dcam.still<25&&dcam.bestS<MIN_SHARP;
      if(dcam.ready&&dcam.still>=3){ say('Everything is readable. Capturing'); grab(); return; }
      if(!doc) say('Place your '+DOCS[S.sel].noun+' in the frame');
      else if(dcam.needMove) say('Adjust it, then hold still');
      else if(dcam.still>=3&&dcam.glare>0.25) say('Too bright or glare. Tilt the card a little');
      else if(blurry) say('Looks blurry. Move back a little so it can focus');
      else if(dcam.still>=6&&dcam.tries>=10) say('Still not readable. Try better light, or press Capture now');
      else if(dcam.still>=6&&dcam.miss) say('Not readable yet: '+dcam.miss+'. Hold the whole card flat in the frame');
      else if(dcam.still>=6) say('Checking that everything is readable...');
      else if(dcam.still>=3) say('Hold still...');
      else say('Hold it steady');
      /* while it is steady and sharp, test-read the best frame in the background */
      if(doc&&dcam.still>=6&&!blurry&&!dcam.trial&&!dcam.ready&&performance.now()>=dcam.nextTrial) trialRead();
    }
  }
  setTimeout(dloop,120);
}
/* quick, quiet read of the sharpest frame: is everything we need readable? */
async function trialRead(){
  const src=dcam.best; if(!src||!dcam.bestS) return;
  dcam.trial=true; const epoch=dcam.epoch, kind=DOCS[S.sel].kind;
  try{
    const sc=Math.min(1,1100/src.width), c=document.createElement('canvas'); c.width=Math.round(src.width*sc); c.height=Math.round(src.height*sc);
    c.getContext('2d').drawImage(src,0,0,c.width,c.height);
    const e=enhance(c), d0=await ocrData(e,'full',0,1,'',true); let text=d0.text||'', mrz=findMrz(text); const ctext=cleanOcrLines(d0.lines).text;
    let ex=extractFields(ctext,mrz,kind,''), r=readiness(ex,kind);
    if(!r.ok){
      const t2=await ocr(bottomCrop(e),'mrz',0,1,'',true), m2=findMrz(t2)||findMrz(t2+'\n'+text);
      if(m2&&(!mrz||m2.checks.filter(k=>k.ok).length>mrz.checks.filter(k=>k.ok).length)){ mrz=m2; text+='\n'+t2; ex=extractFields(ctext+'\n'+t2,mrz,kind,''); r=readiness(ex,kind); }
    }
    if(masterText(text)) r={ok:true,missing:[]};
    if(epoch===dcam.epoch){   /* ignore the result if the card moved meanwhile */
      if(r.ok){ dcam.ready=true; dcam.miss=''; } else { dcam.miss=r.missing.join(', '); dcam.tries++; dcam.nextTrial=performance.now()+1000; }
    }
  }catch(err){ dcam.nextTrial=performance.now()+2000; }
  finally{ dcam.trial=false; }
}
function countRead(){ return FIELDS.filter(([k])=>$('f-'+k).value&&S.src[k]!=='Chosen').length; }
function showShot(){
  const s=$('docCanvas'), c=$('capShot'); c.width=s.width; c.height=s.height; c.getContext('2d').drawImage(s,0,0);
  c.hidden=false; dvideo.hidden=true; $('cguide').hidden=true; $('cph').hidden=true;
}
async function grab(){
  if(S.busy||!dstream||dvideo.readyState<2||!dvideo.videoWidth) return;
  dcam.run=false; dvideo.pause(); $('capNow').disabled=true; $('camMsg').textContent='';
  while(dcam.trial) await sleep(80);
  const st=$('cstage'); st.classList.remove('lock'); st.classList.add('reading'); S.cam=true; say('Reading the document');
  let res=null; try{ res=await runPipeline(c=>{
    if(dcam.best&&dcam.bestS>0){ c.width=dcam.best.width; c.height=dcam.best.height; c.getContext('2d').drawImage(dcam.best,0,0); }
    else cropGuide(c);
  },{via:'camera',hint:DOCS[S.sel].kind}); }catch(e){}
  S.cam=false; st.classList.remove('reading');
  if(!dstream) return;
  const n=countRead();
  if(res&&res.ok&&(S.docDesc||DOCS[S.sel].kind!=='Passport')&&(S.mrz||n>=4)){
    stopDocCam(); showShot(); demoStop(); showRead(); $('sdRows').childNodes.forEach(r=>r.classList.add('hit')); $('sdw').classList.add('done');
    setBtn($('camBtn'),'Scan again'); $('camBtn').disabled=false; say(n+' fields read');
    setTimeout(()=>goTo($('s1')),1500);   /* show what was read, then to the details to check and save */
  }else{
    $('camMsg').textContent=!(res&&res.ok)?'Something went wrong while reading. Try again.':((!S.docDesc&&DOCS[S.sel].kind==='Passport')?'Text was read, but no portrait was found. Keep the photo side inside the frame, flat and sharp.':'Not enough could be read. Hold it flat, in good light, filling the frame, and keep still.');
    dvideo.play().catch(()=>{}); Object.assign(dcam,{run:true,still:0,needMove:true,cool:performance.now()+2500,bestS:0,ready:false,miss:'',tries:0,nextTrial:0}); $('capNow').disabled=false;
    say('Could not read it'); dloop();
  }
}
$('camBtn').addEventListener('click',()=>{ if(dstream) scanReset(); else openDocCam(); });
$('capNow').addEventListener('click',()=>grab());
$('rescan').addEventListener('click',()=>{ scanReset(); goTo($('docscan')); openDocCam(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&dstream) scanReset(); });

/* navigation */
function doGo(n){
  ['hero','band','intro'].forEach(id=>{ $(id).hidden=n!==0; });   /* 0 = landing page */
  $('docscan').hidden=n!==1;
  ['s1','s2','s3'].forEach((id,i)=>{ $(id).hidden=(i+1)!==n; });
  document.querySelectorAll('#steps li').forEach(li=>{ const s=+li.dataset.s; li.className=s===(n||1)?'on':(s<n?'done':''); });
  if(n!==2) stopCamera();
  if(n!==1&&dstream) scanReset();
  if(lenis) lenis.scrollTo(0,{immediate:true,force:true}); else window.scrollTo(0,0);
  render(); replayStairs(n);
}
let goBusy=false;
function go(n){
  if(!HTML.classList.contains('mo')){ doGo(n); return; }
  if(goBusy) return; goBusy=true; const w=$('wipe');
  w.className='wipe in';
  setTimeout(()=>{ doGo(n); w.className='wipe out'; setTimeout(()=>{ w.className='wipe'; goBusy=false; },700); },660);
}
$('toStep2').addEventListener('click',()=>{ if(S.sample){ startSample(); return; } if(S.demo){ if(missingDocs().length) return; useFace(); prepScan(); go(2); return; } if(missingDocs().length||crossChecks().some(c=>c.state==='fail')||!((dbState().state==='ok'||dbState().state==='skipped')&&dbState().key===dbKey())) return; useFace(); prepScan(); go(2); });
$('backTo1').addEventListener('click',()=>{ live.run=false; go(1); });
function newTraveler(){ live.run=false; if(S.demo) setSample(false); S.docs={}; S.report=null; resetDoc(); scanReset(); refreshDocList(); selDoc(DOCS.findIndex(d=>d.kind==='Passport')); go(1); }
$('again').addEventListener('click',newTraveler);

/* =================== documents: required set, saving, skipping =================== */
const REQ_BASE=['docType','name','idNumber','nationality','dob','expiry','gender','issuer','validFrom'];
const appFields=kind=>kind==='Visa'?FIELDS.map(x=>x[0]):REQ_BASE;
const VISA_REQ=['docType','name','idNumber','expiry'];
const reqFields=kind=>(kind==='Visa'||(kind!=='Passport'&&!S.canType)?VISA_REQ:appFields(kind)).filter(k=>!(k==='expiry'&&S.noExpiry)&&!(k==='validFrom'&&kind!=='Visa'));
function applyKind(){
  const ap=appFields(DOCS[S.sel].kind);
  FIELDS.forEach(([k])=>{ const inp=$('f-'+k), lb=inp.closest('label'), on=ap.includes(k), req=on&&reqFields(DOCS[S.sel].kind).includes(k); lb.hidden=!on; lb.classList.toggle('req',req); inp.required=req; });
  refreshTags();
}
/* ---- which documents are needed depends on who is travelling and in which direction ----
   The passport is always needed and is scanned first. Its nationality is compared with the country this checkpoint is in,
   which gives the traveler type: citizen, foreign, or unknown (nationality not readable). RULES then says, for the
   direction of this checkpoint (entry or exit) and that type:
     req   = every one of these is needed
     oneof = at least one of these is needed
     na    = not needed, locked
   Anything not listed is optional. 'NATID' in req means the National ID, but only for countries whose citizens carry one.
   Edit the table to change a rule. */
const NATID_COUNTRIES=new Set(['IND','SGP','ARE','PAK','BGD','LKA','MYS','IDN','TUR']);   /* countries whose citizens carry a national ID; add more here */
const RULES={
  entry:{
    citizen:{req:['Passport','NATID'],oneof:[],na:['Visa','Permit']},
    foreign:{req:['Passport'],oneof:['Visa','Permit'],na:[]},
    unknown:{req:['Passport'],oneof:['Visa','Permit'],na:[]}
  },
  exit:{
    /* a citizen leaving needs the passport only. A visa for where they are going, or a residence permit abroad, may be shown but is optional */
    citizen:{req:['Passport'],oneof:[],na:[]},
    foreign:{req:['Passport'],oneof:['Visa','Permit'],na:[]},
    unknown:{req:['Passport'],oneof:['Visa','Permit'],na:[]}
  }
};
const dlabel=k=>{ const d=DOCS.find(x=>x.kind===k); return k==='Permit'?'Residence permit':(d?d.name:k); };
function passportIso(){
  const p=S.docs.Passport; if(!p) return '';
  let c=p.mrz&&p.mrz.nationality; if(c==='D') c='DEU'; if(c&&(ISOMAP[c]||c==='UTO')) return c;
  if(p.country&&ISOMAP[p.country.iso]&&p.country.via!=='Chosen') return p.country.iso;
  const nm=String(p.fields.nationality||'').toLowerCase().replace(/[^a-z]/g,''); if(!nm) return '';
  let best=null; countryList().forEach(c=>{ const x=c.name.toLowerCase().replace(/[^a-z]/g,''); if(x.length>=4&&nm.startsWith(x)&&(!best||x.length>best.n)) best={iso:c.iso,n:x.length}; });
  return best?best.iso:'';
}
function reqInfo(){
  if(S.demo){   /* sample walkthrough: passport first, then ID card and visa */
    const has=!!S.docs.Passport, role={}; DOCS.forEach(d=>{ role[d.kind]='na'; });
    role.Passport='req'; role['ID card']=role.Visa=has?'req':'wait';
    const need=(has?['ID card','Visa']:['Passport']).filter(k=>!S.docs[k]);
    return {role,type:'citizen',need,missing:need.map(dlabel),msg:'Sample mode: scan the specimen passport, then the specimen ID card and visa.'};
  }
  const role={}, home=S.home||'IND', homeName=countryName(home)||home, hasP=!!S.docs.Passport, exit=S.dir==='exit';
  DOCS.forEach(d=>{ role[d.kind]=hasP?'opt':'wait'; }); role.Passport='req';
  let type='none', group=[], msg='Scan the passport first. The system reads the traveler\u2019s nationality from it and then decides which other documents are needed.';
  if(hasP){
    const nat=passportIso(), natName=nat?countryName(nat):'';
    type=!nat?'unknown':(nat===home?'citizen':'foreign');
    const R=RULES[S.dir][type], list=a=>a.map(k=>k==='NATID'?(NATID_COUNTRIES.has(home)?'ID card':''):k).filter(Boolean);
    list(R.na).forEach(k=>{ role[k]='na'; });
    list(R.req).forEach(k=>{ role[k]='req'; });
    group=list(R.oneof); group.forEach(k=>{ role[k]='oneof'; });
    const reqMore=list(R.req).filter(k=>k!=='Passport').map(dlabel), who=
      type==='citizen'?(exit?'Departing':'Arriving')+' citizen of '+homeName+' (passport nationality: '+natName+')':
      type==='foreign'?(exit?'Departing':'Arriving')+' foreign traveler ('+natName+' passport, checkpoint in '+homeName+')':
      'The nationality could not be read from the passport';
    const needTxt=[].concat(reqMore,group.length?['one of '+group.map(dlabel).join(', ')]:[]);
    const naTxt=list(R.na).map(dlabel);
    msg=who+'. '+(needTxt.length?'Needed as well: '+needTxt.join(' and ')+'. ':'Nothing more is needed. ')+(naTxt.length?naTxt.join(' and ')+' not needed. ':'')+
      (type==='unknown'?'If the nationality on the passport is wrong, scan the passport again.':'Other documents are optional and, if shown, are checked against the passport.');
  }
  const need=[], missing=[];
  DOCS.forEach(d=>{ if(role[d.kind]==='req'&&!S.docs[d.kind]){ need.push(d.kind); missing.push(dlabel(d.kind)); } });
  if(group.length&&!group.some(k=>S.docs[k])){ group.forEach(k=>need.push(k)); missing.push(group.map(dlabel).join(' or ')); }
  return {role,type,msg,need,missing};
}
const missingDocs=()=>reqInfo().missing;
const nextNeeded=ex=>{ const n=reqInfo().need; return DOCS.findIndex(x=>n.includes(x.kind)&&!S.docs[x.kind]&&x.kind!==ex); };
function pruneDocs(){ const r=reqInfo().role, gone=[]; Object.keys(S.docs).forEach(k=>{ if(r[k]==='na'){ gone.push(dlabel(k)); delete S.docs[k]; } }); return gone; }
/* ---- database verification: once the documents agree with each other, the registry must confirm the person is real ---- */
const VERIFY_API='/api/verify';   /* served by server/server.js */
let dbTimer=null;
const dbState=()=>S.db||(S.db={state:'idle',key:'',rows:[]});
/* Only travelers with an Indian passport are looked up in the database. For everyone else the documents are only
   cross-checked against each other (crossChecks). If the passport nationality cannot be read, the database check still runs. */
function passportNationality(){   /* 'indian' | 'other' | 'unknown' */
  const p=S.docs.Passport; if(!p) return 'unknown';
  const code=p.mrz&&p.mrz.nationality; if(code) return code==='IND'?'indian':'other';
  if(p.country&&p.country.iso&&p.country.via!=='Chosen') return p.country.iso==='IND'?'indian':'other';
  const nm=String(p.fields.nationality||'').toLowerCase().replace(/[^a-z]/g,''); if(!nm) return 'unknown';
  return (nm==='ind'||nm==='india'||nm.startsWith('indian'))?'indian':'other';
}
const dbRequired=()=>true;   /* foreign travelers are looked up too; the server can be told to skip them (REGISTRY_SKIP_FOREIGN) */
const dbPayload=()=>{ const D=crossDocs(); return Object.keys(D).map(k=>({kind:k,fields:D[k].fields,mrz:(S.docs[k]&&S.docs[k].mrz)?{format:S.docs[k].mrz.format,lines:S.docs[k].mrz.lines}:((S.processed&&DOCS[S.sel].kind===k&&S.mrz)?{format:S.mrz.format,lines:S.mrz.lines}:null)})); };
/* the face descriptor of a document, from the same copy the other checks use: the one on screen if it is being read, else the saved one */
const kindDesc=k=>(S.processed&&DOCS[S.sel].kind===k)?S.docDesc:((S.docs[k]&&S.docs[k].desc)||null);
const descSig=k=>{ const d=kindDesc(k); return d?Array.from(d).slice(0,8).map(x=>x.toFixed(3)).join(','):''; };   /* a rescan of the same document must run the face comparison again */
const dbKey=()=>JSON.stringify(dbPayload().map(d=>[d.kind,d.fields.idNumber,d.fields.name,d.fields.dob,d.fields.gender,d.fields.expiry,d.fields.nationality,descSig(d.kind)]));

/* ---- face on the document against the face photo stored in the database ---- */
const FACE_MIN_PCT=60;   /* live face match needed to be valid */
const FACE_PASS=0.5, FACE_REVIEW=0.6;   /* document and database photo comparisons */
const dbFaceCache=new Map();
function loadImg(src){ return new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>no(new Error('image')); i.src=src; }); }
async function dbPhotoFace(src){   /* find the face in the database photo; the result is kept so a retry does not repeat the work */
  if(!dbFaceCache.has(src)){
    dbFaceCache.set(src,(async()=>{
      const img=await loadImg(src), long=Math.max(img.naturalWidth,img.naturalHeight), sc=long>1200?1200/long:1;
      const c=document.createElement('canvas'); c.width=Math.round(img.naturalWidth*sc); c.height=Math.round(img.naturalHeight*sc);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      return detectDocFace(c);
    })());
    dbFaceCache.get(src).catch(()=>dbFaceCache.delete(src));
  }
  return dbFaceCache.get(src);
}
async function compareDbFaces(faces){   /* one row per document that has a database photo */
  const rows=[];
  for(const k of Object.keys(faces)){
    const title=dlabel(k)+' portrait against the database photo', desc=kindDesc(k);
    if(!desc){ if(k==='Passport') rows.push({state:'fail',title,detail:'No portrait was read from the passport, so it cannot be compared.'}); continue; }
    const f=await dbPhotoFace(faces[k]);
    if(!f){ rows.push({state:'fail',title,detail:'No face could be found in the photo stored in the database.'}); continue; }
    const dist=faceapi.euclideanDistance(desc,f.descriptor), pct=Math.round(Math.max(0,Math.min(1,(0.9-dist)/0.6))*100);
    const st=dist<=FACE_PASS?'pass':(dist<=FACE_REVIEW?'warn':'fail');
    rows.push({state:st,title,detail:(st==='pass'?'Strong match':(st==='warn'?'Possible match, review by a person':'The faces do not match'))+'. Similarity '+pct+'%, distance '+dist.toFixed(3)+' (match at 0.50 or below, review up to 0.60).'});
  }
  return rows;
}
function startDbCheck(key){
  clearTimeout(dbTimer);
  dbTimer=setTimeout(async()=>{   /* a short wait, so typing a correction does not send a request per letter */
    let next;
    try{
      const r=await fetch(VERIFY_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({documents:dbPayload(),checkpoint:{country:S.home,direction:S.dir}})});
      const j=await r.json().catch(()=>null);
      if(!j||!j.checks) throw new Error('http '+r.status);
      next=(r.ok&&!j.error)?{state:j.verified?'ok':'fail',key,rows:j.checks}:{state:'error',key,rows:j.checks};   /* error = the database could not be asked, so nothing is decided */
      if(next.state==='ok'&&j.faces&&Object.keys(j.faces).length){   /* the record is confirmed: now the database photo must show the same face as the document */
        try{
          await loadModels();
          const fr=await compareDbFaces(j.faces);
          next={state:fr.some(c=>c.state==='fail')?'fail':'ok',key,rows:j.checks.concat(fr),faces:j.faces};
        }catch(e){ next={state:'error',key,rows:[{state:'fail',title:'Face comparison with the database',detail:'The face models or the database photo could not be loaded, so the faces could not be compared. Check the internet connection and try again.'}]}; }
      }
    }catch(e){ next={state:'error',key,rows:[]}; }
    if(dbState().key!==key) return;   /* the documents changed while waiting: that newer check decides */
    S.db=next; refreshGate();
  },600);
}
function refreshGate(){
  if(S.demo){
    clearTimeout(dbTimer);
    const need=missingDocs(), x=crossChecks();
    if($('xchecks')) drawChecks(x.length?x:[{state:'warn',title:'Sample mode',detail:'Save the sample documents to compare them.'}],$('xchecks'));
    if($('dbchecks')) drawChecks([{state:'warn',title:'Database not used',detail:'Sample mode: nothing is looked up or saved.'}],$('dbchecks'));
    $('toStep2').disabled=!!need.length; $('nextHint').textContent=need.length?'Sample mode. Still needed: '+need.join(', ')+'.':'Sample mode: documents ready. Continue to the face check.';
    drawGate(need,x.filter(c=>c.state==='fail'),{state:'skipped'},!need.length);
    return;
  }
  if(S.sample){ clearTimeout(dbTimer); drawChecks(sampleChecks(),$('xchecks')); drawChecks([{state:'pass',title:'Database check not used',detail:'This is a sample test.'}],$('dbchecks')); $('toStep2').disabled=false; $('nextHint').textContent='Sample test: continue to the face scan.'; drawGate([],[],{state:'skipped'},true); return; }
  const m=missingDocs(), x=crossChecks(), fails=x.filter(c=>c.state==='fail'), ul=$('xchecks'), dl=$('dbchecks');
  if(ul) drawChecks(x.length?x:[{state:'warn',title:'Waiting for documents',detail:'Save at least two documents and they are compared with each other here.'}],ul);
  const ready=!m.length&&!fails.length; let rows, st=dbState();
  if(!ready){ clearTimeout(dbTimer); S.db=st={state:'idle',key:'',rows:[]}; rows=[{state:'warn',title:'Waiting',detail:'The database check starts once the required documents are saved and agree with each other.'}]; }
  else if(!dbRequired()){   /* non-Indian passport: no database lookup, the cross-check above is the verification */
    clearTimeout(dbTimer);
    const key=dbKey(); if(st.state!=='skipped'||st.key!==key) S.db=st={state:'skipped',key,rows:[{state:'pass',title:'Database check not required',detail:'The passport is not Indian, so the documents are only checked against each other (see the cross-check above).'}]};
    rows=st.rows;
  }
  else{
    const key=dbKey(); if(st.state==='idle'||st.key!==key||st.state==='skipped'){ S.db=st={state:'checking',key,rows:[]}; startDbCheck(key); }
    if(st.state==='checking') rows=[{state:'warn',title:'Checking the database',detail:'Looking this person up in the registry\u2026'}];
    else if(st.state==='error') rows=(st.rows.length?st.rows:[{state:'fail',title:'Database not reachable',detail:'The server did not answer, so the person cannot be confirmed. Check that the server is running.'}]).map((c,i)=>i===0?Object.assign({},c,{retry:true}):c);
    else rows=st.rows;
  }
  if(dl) drawChecks(rows,dl);
  const dbOk=ready&&(st.state==='ok'||st.state==='skipped');
  $('toStep2').disabled=!dbOk;
  const parts=[]; if(m.length) parts.push('Still needed: '+m.join(', ')+'.');
  if(fails.length) parts.push('The documents do not match each other ('+fails.map(c=>c.title.replace(' across documents','').toLowerCase()).join(', ')+'). Pick the wrong document in the list to scan it again, then save it.');
  if(ready&&!dbOk) parts.push(st.state==='checking'?'Checking the database\u2026':(st.state==='error'?'The database could not be asked, see Database verification above.':'The database does not confirm this person. See Database verification above.'));
  $('nextHint').textContent=parts.join(' ');
  drawGate(m,fails,st,dbOk);
}
/* under the scanner: why the person cannot continue yet, or that they can */
/* why the last scan was not accepted, in plain words, most likely cause first */
function photoProblem(){
  const c=S.clean; if(!c||!c.width) return '';
  const W=480, H=Math.max(60,Math.round(W*c.height/c.width)), t=document.createElement('canvas'); t.width=W; t.height=H;
  const x=t.getContext('2d'); x.drawImage(c,0,0,W,H);
  const d=x.getImageData(0,0,W,H).data, g=new Uint8Array(W*H);
  for(let i=0,j=0;i<d.length;i+=4,j++) g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;
  const q=imageQuality(g,W,H);
  return q.glare>0.25?'The picture has too much glare. Tilt the document away from the light.':(q.sharp<MIN_SHARP?'The picture is blurry. Hold still and move back a little so the camera can focus.':'');
}
function whyNotRead(kind){
  const why=[], p=photoProblem(), read=S.mrz?'':String(S.ocr||'').replace(/[^A-Za-z0-9]/g,''), type=$('f-docType').value;
  if(p) why.push(p);
  if(!S.mrz&&read.length<40) why.push('Almost no text could be read. Fill the frame with the document, in good light.');
  else if(S.src.docType&&S.src.docType!=='Chosen'&&type!==kind) why.push('This looks like a '+type.toLowerCase()+', not a '+kind.toLowerCase()+'.');
  if(!S.mrz&&(kind==='Passport'||kind==='Visa')) why.push('The two lines with <<< at the bottom were not read. Keep them inside the frame.'+(kind==='Visa'?' An e-visa may not have them.':''));
  if(S.mrz){ const bad=S.mrz.checks.filter(c=>!c.ok).map(c=>c.label.toLowerCase()); if(bad.length) why.push('The bottom lines were misread ('+bad.join(', ')+').'); }
  return why.join(' ');
}
function drawGate(m,fails,st,dbOk){
  const g=$('gate'); if(!g) return;
  const k=DOCS[S.sel].kind, rd=($('f-docType')&&$('f-docType').value)||'', n={};
  const noun=DOCS[S.sel].noun;
  if(S.sample){
    g.textContent='';
    const li=document.createElement('li'); li.className='pass';
    const dash=document.createElement('i'); dash.className='dash';
    const d=document.createElement('div'), b=document.createElement('b'), sp=document.createElement('span'), bt=document.createElement('button');
    b.textContent='Sample test card recognised'; sp.textContent='Continue to the face scan. The live face is compared with the face on the master card.';
    bt.type='button'; bt.className='btn'; bt.style.marginTop='14px'; bt.textContent='Start face scan'; bt.addEventListener('click',startSample);
    d.append(b,sp,bt); li.append(dash,d); g.appendChild(li); return;
  }
  /* a document has been read and is on screen: offer Save right here, or say exactly what is stopping it */
  if(S.processed&&!(k==='Passport'&&rd&&rd!=='Passport')){
    n.state='warn';
    const miss=reqFields(k).filter(x=>!getFields()[x]).map(x=>FIELDS.find(y=>y[0]===x)[1].toLowerCase());
    if(miss.length){ n.title='Read, but not ready to save'; n.state='fail'; n.title='This '+noun+' was not accepted'; n.detail=(whyNotRead(k)+' Could not read: '+miss.join(', ')+'. '+(S.canType&&!miss.includes('nationality')?'Type it in under Extracted details, or scan it again.':'Scan it again.')).trim(); }
    else if(blockers(S.docChecks).length){ n.state='fail'; n.title='This '+noun+' cannot be accepted'; n.detail=blockers(S.docChecks).map(c=>c.detail).join(' '); }
    else if(k==='Passport'&&!S.docDesc){ n.title='Passport read, but no portrait found'; n.detail='Scan the photo page again, flat and without glare.'; }
    else{ n.title='Check the details, then save'; n.detail='Name: '+getFields().name+'. ID number: '+getFields().idNumber+'. '+(S.canType?'If either is wrong, correct it under Extracted details before saving.':'If either is wrong, scan again instead of saving.')+''+(fails.length?' The documents do not match each other yet, see the cross-check below.':''); n.save=true; }
  }
  else if(!S.docs.Passport){
    n.state='warn'; n.title='Scan and save the passport first';
    n.detail=S.processed
      ?'The document just read looks like a '+rd.toLowerCase()+', but the Passport slot is selected. Show the passport photo page and scan again.'
      :'The other documents stay locked until the passport has been scanned and saved.';
  }
  else if(m.length){ n.state='warn'; n.title='Still needed'; n.detail=m.join(', ')+'. Scan and save '+(m.length>1?'them':'it')+' to continue.'; }
  else if(fails.length){ n.state='fail'; n.title='Documents do not match'; n.detail='The saved documents disagree ('+fails.map(c=>c.title.replace(' across documents','').toLowerCase()).join(', ')+'). Pick the wrong document in the list, scan it again and save it.'; }
  else if(st.state==='checking'){ n.state='warn'; n.title='Checking the database'; n.detail='Looking this person up in the registry. This can take a moment.'; }
  else if(st.state==='error'){ n.state='fail'; n.title='The database could not be asked'; n.detail='Nobody can be confirmed until it answers. See Database verification below and press Try again.'; }
  else if(!dbOk){ n.state='fail'; n.title='The database does not confirm this person'; n.detail='See Database verification below for the reason.'; }
  else if(S.demo){ n.state='pass'; n.title='Ready to continue'; n.detail='Sample documents saved. Continue to the face check.'; }
  else if(st.state==='skipped'){ n.state='pass'; n.title='Ready to continue'; n.detail='The documents agree with each other. No database check is needed for this passport. Continue to the face scan.'; }
  else{ n.state='pass'; n.title='Ready to continue'; n.detail='Everything needed is saved and confirmed. Continue to the face scan.'; }
  g.textContent='';
  const li=document.createElement('li'); li.className=n.state;
  const dash=document.createElement('i'); dash.className='dash';
  const d=document.createElement('div'), b=document.createElement('b'), sp=document.createElement('span'); b.textContent=n.title; sp.textContent=n.detail; d.appendChild(b); d.appendChild(sp);
  if(n.save){
    const bt=document.createElement('button'); bt.type='button'; bt.className='btn'; bt.style.marginTop='14px'; bt.textContent='Save '+noun;
    bt.addEventListener('click',()=>$('saveDoc').click()); d.appendChild(bt);
  }
  if(n.state==='pass'&&!$('toStep2').disabled){   /* the review section is hidden, so the way on is offered here */
    const go2=document.createElement('button'); go2.type='button'; go2.className='btn'; go2.style.marginTop='14px'; go2.textContent='Continue to face scan';
    go2.addEventListener('click',()=>$('toStep2').click()); d.appendChild(go2);
  }
  li.appendChild(dash); li.appendChild(d); g.appendChild(li);
}
function refreshDocList(){
  const R=reqInfo(), LBL={req:'Required',opt:'Optional',oneof:'One of these is needed',na:'Not needed',wait:'After the passport'};
  [...$('dList').children].forEach((li,i)=>{
    const d=DOCS[i], saved=!!S.docs[d.kind], r=R.role[d.kind], lock=r==='na'||r==='wait';
    li.firstChild.lastChild.textContent=saved?'Saved \u2713':(lock?LBL[r]:LBL[r]+' \u00B7 '+d.side);
    li.firstChild.disabled=lock; li.style.opacity=lock?'.45':''; li.classList.toggle('saved',saved);
  });
  $('docsSum').textContent=R.msg;
  refreshGate();
}
function useFace(){ const p=S.docs.Passport; if(p){ S.docDesc=p.desc; S.docFace=p.face; } }
$('saveDoc').addEventListener('click',()=>{
  const kind=DOCS[S.sel].kind, ap=appFields(kind), f=getFields(), g={};
  if(!S.processed||reqFields(kind).some(k=>!f[k])||(kind==='Passport'&&!S.docDesc)||blockers(docChecks(f)).length){ refreshTags(); refreshChecks(); return; }
  ap.forEach(k=>g[k]=f[k]); S.docChecks=docChecks(f);
  S.docs[kind]={fields:g,src:Object.assign({},S.src),mrz:S.mrz,country:S.country,noExpiry:S.noExpiry,desc:S.docDesc,face:S.docFace,checks:S.docChecks,ocr:S.ocr,via:S.via};
  const gone=kind==='Passport'?pruneDocs():[], nxt=nextNeeded();
  resetDoc(); scanReset(); refreshDocList();
  const xf=crossChecks().filter(c=>c.state==='fail'), xnote=(gone.length?' '+gone.join(' and ')+' removed: not needed for this traveler.':'')+(xf.length?' The documents saved so far do not match each other, see the cross-check.':'');
  if(nxt>=0){ selDoc(nxt); const mm=reqInfo().missing; $('saveHint').textContent=kind+' saved. Next: '+(mm.length?mm[0]:DOCS[nxt].name)+'.'+xnote; goTo($('docscan')); setTimeout(()=>{ if(!dstream&&!S.busy&&!S.processed) openDocCam().catch(()=>{}); },1200); }
  else if(xf.length){ $('saveHint').textContent=kind+' saved.'+xnote; goTo($('xchecks')); }
  else{ $('saveHint').textContent=kind+' saved. All required documents are done and they match.'; goTo($('toStep2')); }
});
$('skipDoc').addEventListener('click',()=>{
  const n=nextNeeded(DOCS[S.sel].kind);
  if(n>=0){ selDoc(n); goTo($('docscan')); } else goTo($('toStep2'));
});
/* the same person must be on every saved document: name, date of birth, gender and nationality are compared before the face scan */
function nameLevel(a,b){
  const tk=t=>String(t||'').toUpperCase().replace(/[^A-Z ]/g,' ').split(/\s+/).filter(Boolean);
  let A=tk(a), B=tk(b); if(!A.length||!B.length) return 'diff';
  if(A.slice().sort().join(' ')===B.slice().sort().join(' ')) return 'exact';
  if(A.length>B.length){ const t=A; A=B; B=t; }
  const tol=t=>t.length>=6?2:(t.length>=4?1:0), used=new Set();
  const ok=A.every(t=>{ const j=B.findIndex((l,i)=>!used.has(i)&&(t===l||(t.length===1&&l[0]===t)||lev(t,l)<=tol(t))); if(j<0) return false; used.add(j); return true; });
  return ok&&(A.length>=2||A.length===B.length)?'near':'diff';
}
/* saved documents plus the one on screen (saved or not, required or optional), so a mismatch cannot be skipped by not saving */
function crossDocs(){
  const d={}; Object.keys(S.docs).forEach(k=>{ d[k]={fields:S.docs[k].fields,ocr:S.docs[k].ocr}; });
  if(S.processed){ const k=DOCS[S.sel].kind; d[k]={fields:getFields(),ocr:S.ocr,pending:!S.docs[k]}; }
  return d;
}
/* look-alike characters are treated as the same, so O and 0 or I and 1 do not cause a false mismatch */
const docKey=t=>String(t||'').toUpperCase().replace(/O/g,'0').replace(/I/g,'1').replace(/[^A-Z0-9]/g,'');
function crossChecks(){
  const D=crossDocs(), ks=Object.keys(D), out=[]; if(ks.length<2) return out;
  const F=k=>D[k].fields, row=(state,title,detail)=>out.push({state,title,detail});
  const ref=ks.includes('Passport')?'Passport':ks[0], others=ks.filter(k=>k!==ref), nm=k=>k+(D[k].pending?' (on screen, not saved)':'')+' "'+F(k).name+'"';
  /* name: same words in any order; a missing middle name or one misread letter is only a review */
  const lv=others.map(k=>[k,nameLevel(F(ref).name,F(k).name)]), bad=lv.filter(x=>x[1]==='diff'), near=lv.filter(x=>x[1]==='near');
  if(bad.length) row('fail','Name across documents','The name does not match: '+nm(ref)+' but '+bad.map(x=>nm(x[0])).join(', ')+'.');
  else if(near.length) row('warn','Name across documents','Almost the same, check the spelling: '+[ref].concat(near.map(x=>x[0])).map(nm).join(', ')+'.');
  else row('pass','Name across documents','The name is the same on all '+ks.length+' documents.');
  const dd=ks.filter(k=>F(k).dob), dkey=k=>{ const d=parseDate(F(k).dob); return d?String(d.getTime()):String(F(k).dob).trim(); };
  if(new Set(dd.map(dkey)).size>1) row('fail','Date of birth across documents','The date of birth differs: '+dd.map(k=>k+' '+F(k).dob).join(', ')+'.');
  else row('pass','Date of birth across documents','The date of birth is the same on all '+ks.length+' documents.');
  const gg=ks.filter(k=>F(k).gender);
  if(gg.length>=2){
    if(new Set(gg.map(k=>F(k).gender.toLowerCase())).size>1) row('fail','Gender across documents','The gender differs: '+gg.map(k=>k+' '+F(k).gender).join(', ')+'.');
    else row('pass','Gender across documents','The gender is the same on '+gg.length+' documents.');
  }
  const nat=t=>String(t||'').toUpperCase().replace(/[^A-Z]/g,''), nn=ks.filter(k=>nat(F(k).nationality));
  if(nn.length>=2){
    const base=nat(F(nn[0]).nationality), diff=nn.filter(k=>{ const x=nat(F(k).nationality); return !(x===base||lev(x,base)<=2||x.slice(0,4)===base.slice(0,4)); });
    if(diff.length) row('fail','Nationality across documents','The nationality differs: '+nn.map(k=>k+' '+F(k).nationality).join(', ')+'.');
    else row('pass','Nationality across documents','The nationality is the same on '+nn.length+' documents.');
  }
  if(D.Visa&&D.Passport&&passportNationality()!=='indian'){
    const num=docKey(F('Passport').idNumber), found=num.length>=6&&String(D.Visa.ocr||'').split(/\r?\n/).some(l=>docKey(l).includes(num));
    if(found) row('pass','Passport number on the visa','The visa carries passport number '+F('Passport').idNumber+'.');
    else row('fail','Passport number on the visa','Passport number '+F('Passport').idNumber+' was not found on the visa. It belongs to another passport, or the number was not read. Scan the visa again.');
  }
  const pe=ks.includes('Passport')?parseDate(F('Passport').expiry):null;
  if(pe){
    const over=['Visa','Permit'].filter(k=>D[k]&&(e=>e&&e.getTime()>pe.getTime())(parseDate(F(k).expiry)));
    if(over.length) row('warn','Validity against passport',over.join(' and ')+' runs past the passport expiry ('+fmtDate(pe)+').');
  }
  return out;
}

/* =================== live scan =================== */
const video=$('video'), overlay=$('overlay'); let stream=null; const live={run:false};
const CHALLENGES={turn:'Turn your head slowly to one side'};
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function stopCamera(){ live.run=false; if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } video.srcObject=null; $('camPh').hidden=false; $('instr').hidden=true; }
function prepScan(){
  $('docFaceImg').src=S.docFace||''; $('docFaceImg').style.visibility=S.docFace?'visible':'hidden'; const dbf=dbState().faces&&dbState().faces.Passport||''; $('dbFaceImg').src=dbf; $('dbFaceBox').hidden=!dbf; $('startScan').textContent='Start scan'; $('startScan').disabled=false; $('faceCamMsg').textContent='';
  const lc=$('liveFaceCv'); lc.getContext('2d').clearRect(0,0,lc.width,lc.height);
  drawChal(['Position your face','Turn your head slowly to one side','Look straight and hold still'],-1,[]);
}
function drawChal(labels,now,done,failed){
  const ul=$('chal'); ul.textContent='';
  labels.forEach((l,i)=>{
    const isDone=done.includes(i);
    const li=document.createElement('li'); li.className=failed===i?'no':(isDone?'ok':(i===now?'now':''));
    const dash=document.createElement('i'); dash.className='dash';
    const s=document.createElement('span'); s.textContent=l;
    const st=document.createElement('em'); st.className='st'; st.textContent=failed===i?'Failed':(isDone?'Done':(i===now?'Now':'Queued'));
    li.appendChild(dash); li.appendChild(s); li.appendChild(st); ul.appendChild(li);
  });
}
const ear=(p,a)=>{ const d=(i,j)=>Math.hypot(p[a+i].x-p[a+j].x,p[a+i].y-p[a+j].y); return (d(1,5)+d(2,4))/(2*d(0,3)); };
const yaw=p=>(p[30].x-p[0].x)/(p[16].x-p[0].x);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

$('startScan').addEventListener('click',async()=>{
  const btn=$('startScan'); btn.disabled=true; $('faceCamMsg').textContent='';
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot open a camera from here. Open this file in Chrome, Edge or Firefox, or host it over https.');
    await loadModels();
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720}},audio:false});
    video.srcObject=stream; await video.play(); $('camPh').hidden=true;
    overlay.width=video.videoWidth; overlay.height=video.videoHeight;
    await runScan();
  }catch(e){
    stopCamera(); btn.disabled=false; btn.textContent='Try again';
    const n=e&&e.name; $('faceCamMsg').textContent=(n==='NotAllowedError'||n==='SecurityError')?'Camera access was blocked. Allow the camera for this page in the browser address bar, then try again.':(n==='NotFoundError'?'No camera was found on this device.':String(e&&e.message||e));
  }
});

function drawBox(ctx,b,ok){
  ctx.save();
  if(ok){ ctx.lineWidth=5; ctx.strokeStyle='#0000ff'; ctx.strokeRect(b.x,b.y,b.width,b.height); ctx.lineWidth=1.5; ctx.strokeStyle='#f5f5f5'; ctx.strokeRect(b.x,b.y,b.width,b.height); }
  else { ctx.lineWidth=2; ctx.setLineDash([10,8]); ctx.strokeStyle='#8e8e8e'; ctx.strokeRect(b.x,b.y,b.width,b.height); }
  ctx.restore();
}
async function runScan(){
  live.run=true; const ctx=overlay.getContext('2d'); const instr=$('instr'); instr.hidden=false;
  const opts=new faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:0.5});
  const plan=['turn'];
  const labels=['Position your face',...plan.map(k=>CHALLENGES[k]),'Look straight and hold still'];
  const done=[]; let step=0, stable=0, hold=0, turned=0, ok=false;
  const t0=performance.now(); let stepT=t0; const descs=[]; let lastCap=0; let snap=null;
  drawChal(labels,0,done);
  const say=t=>{ instr.textContent=t; };
  const fail=(msg,idx)=>{ live.run=false; drawChal(labels,-1,done,idx); say(msg); };
  while(live.run){
    const now=performance.now();
    if(now-t0>90000){ fail('Timed out. Press Try again.',step); break; }
    if(now-stepT>25000&&step>0&&step<labels.length-1){ fail('That step was not completed. Press Try again.',step); break; }
    const wantDesc=step===labels.length-1&&stable>=6;
    let det;
    try{
      const q=faceapi.detectSingleFace(video,opts).withFaceLandmarks();
      det=await (wantDesc?q.withFaceDescriptor():q);
    }catch(e){ await sleep(50); continue; }
    ctx.clearRect(0,0,overlay.width,overlay.height);
    if(!det){ stable=0; say('No face found. Look at the camera.'); await sleep(40); continue; }
    const b=det.detection.box, W=overlay.width, H=overlay.height, p=det.landmarks.positions;
    const rel=b.width/W, cx=(b.x+b.width/2)/W, cy=(b.y+b.height/2)/H, y=yaw(p);
    ok=rel>0.22&&rel<0.7&&Math.abs(cx-0.5)<0.2&&Math.abs(cy-0.5)<0.2;
    drawBox(ctx,b,ok);
    if(!ok){ stable=0; say(rel<=0.22?'Move closer':(rel>=0.7?'Move back a little':'Centre your face in the oval')); await sleep(30); continue; }
    const frontal=Math.abs(y-0.5)<0.1;
    if(step===0){
      say(frontal?'Hold still...':'Look straight at the camera'); stable=frontal?stable+1:0;
      if(stable>=12){ done.push(0); step=1; stepT=now; stable=0; drawChal(labels,step,done); }
    }else if(step<=plan.length){
      const kind=plan[step-1]; say(CHALLENGES[kind]);
      turned=Math.abs(y-0.5)>0.14?turned+1:0;
      if(turned>=3){ done.push(step); step++; stepT=now; stable=0; drawChal(labels,step,done); }
    }else{
      say(stable<6?'Look straight and hold still':'Capturing...');
      stable=frontal?stable+1:0;
      if(wantDesc&&det.descriptor&&now-lastCap>180){
        lastCap=now; descs.push(det.descriptor);
        if(!snap){ snap=document.createElement('canvas'); snap.width=120; snap.height=150; const sx=Math.max(0,b.x-b.width*0.3), sy=Math.max(0,b.y-b.height*0.3); snap.getContext('2d').drawImage(video,sx,sy,b.width*1.6,b.height*1.6,0,0,120,150); }
      }
      if(descs.length>=5){ done.push(step); drawChal(labels,-1,done); finishScan(descs,snap); return; }
    }
    await sleep(20);
  }
  ctx.clearRect(0,0,overlay.width,overlay.height);
  $('startScan').disabled=false; $('startScan').textContent='Try again';
}
function finishScan(descs,snap){
  live.run=false; stopCamera();
  const n=descs.length, mean=new Float32Array(128);
  descs.forEach(d=>{ for(let i=0;i<128;i++) mean[i]+=d[i]/n; });
  const dist=faceapi.euclideanDistance(S.docDesc,mean);
  const lc=$('liveFaceCv'); if(snap) lc.getContext('2d').drawImage(snap,0,0);
  S.live={dist,liveness:true,snap:snap?snap.toDataURL('image/jpeg',0.85):''};
  $('startScan').textContent='Scan complete';
  setTimeout(showResult,900);
}

/* =================== result =================== */
function showResult(){
  const L=S.live, ks=Object.keys(S.docs), dc=[];
  if(S.sample) dc.push(...sampleChecks());
  ks.forEach(k=>S.docs[k].checks.forEach(c=>dc.push(Object.assign({},c,{title:k+': '+c.title}))));
  crossChecks().forEach(c=>dc.push(c));
  const pct=Math.round(Math.max(0,Math.min(1,(0.9-L.dist)/0.6))*100);
  const faceState=pct>=FACE_MIN_PCT?'pass':'fail';   /* live face: below the minimum is invalid */
  const docFails=dc.filter(c=>c.state==='fail').length, docWarns=dc.filter(c=>c.state==='warn').length;
  const docPassed=dc.filter(c=>c.state==='pass').length;
  const docState=docFails?'fail':(docWarns?'warn':'pass');
  const overall=(docState==='fail'||faceState==='fail'||!L.liveness)?'fail':((docState==='warn'||faceState==='warn')?'warn':'pass');
  const faceLine=faceState==='pass'?'Faces match':(faceState==='warn'?'Possible match, review by a person':'Faces do not match');
  const all=dc.concat([
    {state:L.liveness?'pass':'fail',title:'Liveness',detail:L.liveness?'Completed a head-turn challenge on camera.':'Challenge not completed.'},
    {state:faceState,title:'Face match',detail:faceLine+'. Similarity '+pct+'%, distance '+L.dist.toFixed(3)+' (at least '+FACE_MIN_PCT+'% is needed).'}
  ]);
  const V={pass:['Verified','Document checks passed and the live face matches the portrait.'],warn:['Needs review','Nothing failed outright, but a person should look at the flagged items.'],fail:['Not verified','At least one check failed. See the list for the reason.']}[overall];
  if(S.demo){
    V[0]='Sample mode result';
    V[1]='Simulated documents, not a real verification. '+(faceState==='pass'?'The live face matches the sample passport photo.':'The live face does not match the sample passport photo.');
  }
  if(S.sample){   /* never shown or saved as a real verification */
    V[0]='This was a sample test';
    V[1]='Not a real verification. '+(faceState==='pass'?'The live face matches the master card.':(faceState==='warn'?'The live face only possibly matches the master card.':'The live face does not match the master card.'));
  }
  const v=$('verdict'); v.className='verdict '+((S.sample||S.demo)&&overall==='pass'?'warn':overall); v.textContent='';
  const h=document.createElement('h2'); h.className='h-lg stair'; const ln=document.createElement('span'); ln.style.setProperty('--k',0); const w=document.createElement('span'); w.className='vw'; w.textContent=V[0]; ln.appendChild(w); h.appendChild(ln); if(HTML.classList.contains('mo')) prepStair(h);
  const p=document.createElement('p'); p.className='lead'; p.textContent=V[1]; v.appendChild(h); v.appendChild(p);
  const rows=[
    ['Document',docState,Math.round(docPassed/dc.length*100),docFails?docFails+' failed':(docWarns?docWarns+' to review':'Passed'),dc.length+' checks run'],
    ['Liveness',L.liveness?'pass':'fail',L.liveness?100:0,L.liveness?'Passed':'Failed','Head turn'],
    ['Face match',faceState,pct,pct+'%','Distance '+L.dist.toFixed(3)]
  ];
  const tl=$('tiles'); tl.textContent='';
  rows.forEach(([t,s,bar,val,sub])=>{
    const li=document.createElement('li'); li.className=s;
    const l=document.createElement('div'); l.className='pl'; const b=document.createElement('b'); b.textContent=t; const sp=document.createElement('span'); sp.textContent=sub; l.appendChild(b); l.appendChild(sp);
    const tr=document.createElement('div'); tr.className='pt'; const fi=document.createElement('i'); fi.style.setProperty('--p',Math.max(3,bar)+'%'); tr.appendChild(fi);
    const pv=document.createElement('div'); pv.className='pv'; pv.textContent=val;
    li.appendChild(l); li.appendChild(tr); li.appendChild(pv); tl.appendChild(li);
  });
  /* person summary at the top: portrait, face match, who it is, and valid or invalid */
  const pf=(S.docs.Passport||S.docs[ks[0]]||{}).fields||(S.sample?{name:MASTER.name,nationality:MASTER.nationality,dob:MASTER.dob,gender:''}:{});
  $('idcPic').src=L.snap?S.live.snap:(S.docFace||'');   /* the live capture; the document portrait only if no live photo was kept */
  $('idcPct').textContent=pct+'%';
  $('idcName').textContent=pf.name||'Not read';
  $('idcGender').textContent=pf.gender||'\u2014'; $('idcNat').textContent=pf.nationality||'\u2014'; $('idcDob').textContent=pf.dob||'\u2014';
  const iv=$('idcVal'); iv.className='idc-val '+(S.demo?(overall==='pass'?'warn':overall):(S.sample?'warn':overall));
  $('idcValT').textContent=S.demo?(overall==='fail'?'Sample: failed':'Sample: passed'):S.sample?'Sample test':(overall==='pass'?'Valid':(overall==='warn'?'Needs review':'Invalid'));
  const rec=$('rec'); rec.textContent='';
  ks.forEach(k=>{
    const hr=document.createElement('tr'), hh=document.createElement('th'), hd=document.createElement('td'); hh.textContent=k; hd.textContent=S.docs[k].via==='camera'?'Camera scan':'Uploaded file'; hr.appendChild(hh); hr.appendChild(hd); rec.appendChild(hr);
    const f=S.docs[k].fields; FIELDS.forEach(([fk,l])=>{ if(!f[fk]) return; const tr=document.createElement('tr'); const th=document.createElement('th'); th.textContent=l; const td=document.createElement('td'); td.textContent=f[fk]; tr.appendChild(th); tr.appendChild(td); rec.appendChild(tr); });
  });
  drawChecks(all,$('allChecks'));
  const documents={}; ks.forEach(k=>{ const d=S.docs[k]; documents[k]={source:d.via,details:d.fields,mrzFormat:d.mrz?d.mrz.format:null,country:d.country?{code:d.country.iso,name:d.country.name,how:d.country.via}:null}; });
  S.report={checkedAt:new Date().toISOString(),sampleTest:!!(S.sample||S.demo),verdict:V[0],checkpoint:{country:S.home,direction:S.dir,travelerType:reqInfo().type},database:{required:dbRequired(),verified:dbState().state==='ok',checks:dbState().rows},documents,skipped:DOCS.filter(d=>!S.docs[d.kind]&&reqInfo().role[d.kind]!=='na').map(d=>d.name),checks:all,face:{distance:+L.dist.toFixed(4),similarityPercent:pct,state:faceState,source:S.sample?'Sample master card':'Passport portrait'},liveness:L.liveness};
  go(3);
}
/* ---- PDF report ---- */
/* the built-in PDF fonts only have Western European characters, so anything else is swapped for a plain equivalent */
const pdfText=v=>String(v==null||v===''?'-':v).replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\u2713/g,'OK').replace(/\u2717/g,'X').replace(/[^\x20-\x7E\xA0-\xFF\n]/g,'?');
function buildPdf(r){
  const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  const M=16, W=210-2*M, BOTTOM=280; let y=M;
  const room=h=>{ if(y+h>BOTTOM){ doc.addPage(); y=M; } };
  const text=(t,{size=10,bold=false,color=[20,20,20],x=M,w=W,gap=1.5}={})=>{
    doc.setFont('helvetica',bold?'bold':'normal'); doc.setFontSize(size);
    const lh=size*0.45;
    doc.splitTextToSize(pdfText(t),w).forEach(l=>{ room(lh); doc.setFont('helvetica',bold?'bold':'normal'); doc.setFontSize(size); doc.setTextColor(...color); doc.text(l,x,y+lh*0.75); y+=lh; });
    y+=gap;
  };
  const head=t=>{ y+=4; room(18); text(t,{size:12,bold:true,gap:1}); doc.setDrawColor(180); doc.line(M,y,M+W,y); y+=3; };
  const row=(label,value)=>{
    doc.setFont('helvetica','normal'); doc.setFontSize(10);
    const lines=doc.splitTextToSize(pdfText(value),W-48); room(lines.length*4.5+1.5);
    doc.setFont('helvetica','normal'); doc.setFontSize(10);
    doc.setTextColor(110); doc.text(pdfText(label),M,y+3.4);
    doc.setTextColor(20); doc.text(lines,M+48,y+3.4); y+=lines.length*4.5+1.5;
  };
  const COL={pass:[20,120,60],warn:[170,110,0],fail:[190,25,30]}, ST_TXT={pass:'PASS',warn:'REVIEW',fail:'FAIL'};
  const checkList=list=>list.forEach(c=>{
    room(12); const top=y;
    doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...(COL[c.state]||[20,20,20])); doc.text(ST_TXT[c.state]||'-',M,top+3.2);
    text(c.title,{bold:true,x:M+20,w:W-20,gap:0.3});
    text(c.detail,{size:9,color:[80,80,80],x:M+20,w:W-20,gap:2.5});
  });
  const picture=(src,x,label)=>{
    if(!src) return false;
    try{ doc.addImage(src,'JPEG',x,y,28,35); }catch(e){ return false; }
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(110); doc.text(label,x,y+39); return true;
  };

  text('Identity Verification Report',{size:18,bold:true});
  text('Checked: '+new Date(r.checkedAt).toLocaleString(),{size:9,color:[110,110,110]});
  if(r.sampleTest) text('SAMPLE TEST - not a real verification',{size:13,bold:true,color:COL.fail});
  const failed=r.checks.some(c=>c.state==='fail'), review=r.checks.some(c=>c.state==='warn');
  y+=2; text('Result: '+r.verdict,{size:15,bold:true,color:r.sampleTest?COL.warn:COL[failed?'fail':(review?'warn':'pass')]});
  y+=2; room(42);
  const hasLive=picture(S.live&&S.live.snap,M,'Live capture');
  const hasDoc=picture(S.docFace,hasLive?M+36:M,'Document portrait');
  if(hasLive||hasDoc) y+=42;

  head('Summary');
  row('Face match',r.face.similarityPercent+'% (distance '+r.face.distance+', against '+r.face.source+')');
  row('Liveness',r.liveness?'Passed':'Failed');
  row('Checkpoint',[r.checkpoint.country,r.checkpoint.direction==='exit'?'Departure':'Arrival','traveler type: '+r.checkpoint.travelerType].join(', '));
  row('Database',r.sampleTest?'Not used (sample test)':(r.database.verified?'Verified':'Not verified'));
  if(r.skipped.length&&!r.sampleTest) row('Documents not scanned',r.skipped.join(', '));

  Object.keys(r.documents).forEach(k=>{
    const d=r.documents[k]; head(k);
    row('Source',d.source==='camera'?'Camera scan':'Uploaded file');
    FIELDS.forEach(([fk,l])=>{ if(d.details[fk]) row(l,d.details[fk]); });
  });

  head('All checks'); checkList(r.checks);
  if(r.database.checks&&r.database.checks.length&&!r.sampleTest){ head('Database checks'); checkList(r.database.checks); }

  y+=4; text('This report records automated readability, consistency and face-matching checks. It does not prove that a document is genuine and is not a certified anti-spoofing result.',{size:8,color:[110,110,110]});

  const n=doc.getNumberOfPages();
  for(let i=1;i<=n;i++){
    doc.setPage(i); doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(110);
    doc.text('Page '+i+' of '+n,210-M,290,{align:'right'});
    if(r.sampleTest) doc.text('SAMPLE TEST - not a real verification',M,290);
  }
  return doc;
}
$('dl').addEventListener('click',()=>{
  if(!S.report) return;
  if(!window.jspdf){ alert('The PDF library could not be loaded. Check your internet connection and reload the page.'); return; }
  try{
    const who=String((S.docs.Passport&&S.docs.Passport.fields.name)||'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');
    buildPdf(S.report).save('verification-report'+(who?'-'+who:'')+'-'+S.report.checkedAt.slice(0,10)+'.pdf');
  }catch(e){ console.error(e); alert('Could not create the PDF report: '+(e&&e.message||e)); }
});

const GL={C:['01111','10000','10000','10000','01111'],H:['10001','10001','11111','10001','10001'],E:['11111','10000','11110','10000','11111'],K:['10001','10010','11100','10010','10001']};
function buildWm(){
  const el=$('wm');
  'CHECK'.split('').forEach((ch,n)=>{
    const L=document.createElement('div'); L.className='wm__l'; L.style.setProperty('--n',n);
    GL[ch].forEach((row,r)=>{
      const R=document.createElement('div'); R.className='wm__r'; R.style.setProperty('--r',r);
      for(const m of row.matchAll(/1+/g)){ const i=document.createElement('i'); i.style.gridColumn=(m.index+1)+' / span '+m[0].length; R.appendChild(i); }
      L.appendChild(R);
    });
    el.appendChild(L);
  });
}
function initNav(){
  let last=window.scrollY;
  window.addEventListener('scroll',()=>{ const y=window.scrollY; $('nav').classList.toggle('hide',y>last&&y>140); last=y; },{passive:true});
}

/* =================== liquid scroll =================== */
const HTML=document.documentElement;
const MO=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqSticky=matchMedia('(min-width:64em) and (min-height:760px)');
const FINE=matchMedia('(pointer:fine)').matches;
let lenis=null, LQ=[], lastY=0, vel=0, mx=0, my=0, tmx=0, tmy=0, MQS=[], IO=null;
const clamp01=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const HINTS={docType:'Passport, ID, visa, license or permit',name:'Printed text and bottom lines',idNumber:'Check digit tested',nationality:'Code turned into a name',dob:'Check digit tested',expiry:'Check digit tested',gender:'M, F or X',visaType:'Printed label',entry:'Printed label',stay:'Printed label',issuer:'Picked from the document',validFrom:'Printed label'};

/* own smooth wheel, used only if the Lenis library cannot load */
function fallbackScroller(){
  let target=window.scrollY, cur=target, selfT=0;
  const set=y=>{ selfT=performance.now()+160; window.scrollTo(0,y); };
  const lim=y=>Math.max(0,Math.min(HTML.scrollHeight-innerHeight,y));
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.defaultPrevented) return;
    if(e.target.closest&&e.target.closest('[data-lenis-prevent],textarea,input,pre')) return;
    e.preventDefault();
    let d=e.deltaY; if(e.deltaMode===1) d*=32; else if(e.deltaMode===2) d*=innerHeight;
    target=lim(target+d);
  },{passive:false});
  window.addEventListener('scroll',()=>{ if(performance.now()>selfT&&Math.abs(window.scrollY-cur)>2) cur=target=window.scrollY; },{passive:true});
  return{
    scrollTo(t,o){ o=o||{}; let y=typeof t==='number'?t:t.getBoundingClientRect().top+window.scrollY+(o.offset||0); y=lim(y); target=y; if(o.immediate){ cur=y; set(y); } },
    raf(){ if(Math.abs(target-cur)>0.4){ cur=lerp(cur,target,0.085); set(cur); } else if(cur!==target){ cur=target; set(cur); } }
  };
}

/* masked line reveals */
function prepStair(h){
  h.querySelectorAll(':scope>span').forEach(sp=>{
    if(sp.dataset.w) return; sp.dataset.w=1;
    const b=document.createElement('b'); while(sp.firstChild) b.appendChild(sp.firstChild); sp.appendChild(b);
  });
  if(IO) IO.observe(h);
}
function replayStairs(n){
  if(!HTML.classList.contains('mo')) return;
  const roots=n===0?['hero','intro']:(n===1?['docscan','s1']:['s'+n]);
  roots.forEach(id=>$(id).querySelectorAll('.stair').forEach(h=>{ h.classList.remove('is-in'); IO.unobserve(h); IO.observe(h); }));
}

/* marquee band */
function buildBand(){
  const rows=[['Name','ID number','Nationality','Date of birth','Date of expiry'],['Gender','Visa type','Entry validity','Stay duration','Issuing country']];
  MQS=[...document.querySelectorAll('.mq')].map((el,i)=>{
    const t=el.firstElementChild; t.textContent='';
    for(let c=0;c<4;c++) rows[i].forEach(w=>{ const sp=document.createElement('span'); sp.textContent=w; const d=document.createElement('i'); d.className='dsh'; sp.appendChild(d); t.appendChild(sp); });
    return {el,t,dir:i%2?1:-1,pos:0};
  });
}

/* held opening screen */
function updateHero(y){
  const hero=$('hero'), flood=$('flood');
  if(hero.hidden) return;
  if(!mqSticky.matches){ hero.style.setProperty('--hp',0); flood.style.visibility='hidden'; return; }
  const hp=clamp01(y/(innerHeight*0.9));
  hero.style.setProperty('--hp',hp.toFixed(4));
  const k=clamp01((hp-0.32)/0.58);
  if(k<=0){ flood.style.visibility='hidden'; return; }
  const f=1-Math.pow(1-k,3);
  const hr=hero.getBoundingClientRect(), wr=$('wm').getBoundingClientRect();
  const t=wr.top-hr.top, r=hr.right-wr.right, b=hr.bottom-wr.bottom, l=wr.left-hr.left;
  flood.style.visibility='visible';
  flood.style.clipPath='inset('+t*(1-f)+'px '+r*(1-f)+'px '+b*(1-f)+'px '+l*(1-f)+'px)';
}

function render(){
  if(!HTML.classList.contains('mo')) return;
  const y=window.scrollY, vh=innerHeight, max=HTML.scrollHeight-vh;
  $('nav').style.setProperty('--sp',max>0?clamp01(y/max).toFixed(4):0);
  updateHero(y);
  for(const el of LQ){
    if(!el.getClientRects().length) continue;
    const tgt=clamp01((vh*0.98-el.getBoundingClientRect().top)/(vh*0.45));
    let c=el.__e===undefined?tgt:lerp(el.__e,tgt,0.14);
    if(Math.abs(c-tgt)<0.002) c=tgt;
    if(c!==el.__e){ el.__e=c; el.style.setProperty('--e',c.toFixed(3)); }
  }
}
const lqUpdate=render;

function frame(t){
  if(lenis) lenis.raf(t);
  const y=window.scrollY; vel=lerp(vel,y-lastY,0.12); lastY=y;
  mx=lerp(mx,tmx,0.06); my=lerp(my,tmy,0.06);
  const hero=$('hero'); if(!hero.hidden){ hero.style.setProperty('--mx',mx.toFixed(4)); hero.style.setProperty('--my',my.toFixed(4)); }
  /* marquee: drifts on its own, speeds up and reverses with scroll */
  const band=$('band');
  if(!band.hidden&&MQS.length){
    const br=band.getBoundingClientRect();
    if(br.bottom>0&&br.top<innerHeight){
      MQS.forEach(m=>{
        const half=m.t.scrollWidth/2; if(!half) return;
        m.pos+=m.dir*0.6+m.dir*vel*0.35;
        const x=((m.pos%half)+half)%half-half;
        m.t.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';
      });
    }
  }
  render();
  requestAnimationFrame(frame);
}

function initMotion(){
  if(!MO) return;
  HTML.classList.add('mo');
  buildBand();
  IO=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('is-in'); IO.unobserve(en.target); } }),{threshold:0.2});
  document.querySelectorAll('.stair').forEach(prepStair);
  document.querySelectorAll('.panel,.stage,.dcard,.chal:not(.how-rows),.prs,.verdict,table.rec,.checks,.two').forEach(e=>e.setAttribute('data-lq','up'));
  LQ=[...document.querySelectorAll('[data-lq]')];
  if(window.Lenis){ try{ lenis=new Lenis({lerp:0.075,wheelMultiplier:0.95}); }catch(e){ lenis=null; } }
  if(!lenis&&FINE) lenis=fallbackScroller();
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href^="#"]'); if(!a) return;
    const el=document.querySelector(a.getAttribute('href')); if(!el) return;
    e.preventDefault(); if(lenis) lenis.scrollTo(el,{offset:-56}); else el.scrollIntoView({behavior:'smooth'});
  });
  if(matchMedia('(hover:hover)').matches){
    document.addEventListener('pointermove',e=>{
      tmx=(e.clientX/innerWidth-0.5)*2; tmy=(e.clientY/innerHeight-0.5)*2;
      const b=e.target.closest&&e.target.closest('.btn');
      if(b&&!b.disabled){ const r=b.getBoundingClientRect(); b.style.setProperty('--bx',((e.clientX-(r.left+r.width/2))*0.18).toFixed(1)+'px'); b.style.setProperty('--by',((e.clientY-(r.top+r.height/2))*0.3).toFixed(1)+'px'); }
    },{passive:true});
    document.addEventListener('pointerout',e=>{ const b=e.target.closest&&e.target.closest('.btn'); if(b){ b.style.removeProperty('--bx'); b.style.removeProperty('--by'); } });
  }
  window.addEventListener('resize',()=>{ render(); });
  mqSticky.addEventListener('change',()=>{ render(); });
  lastY=window.scrollY; render(); requestAnimationFrame(frame);
}
buildWm(); initNav(); buildFields(); buildScan(); resetDoc(); initMotion();

/* ---- landing page <-> main page, same tab ---- */
document.querySelectorAll('a[href="#docscan"],a[href="#top"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault(); e.stopPropagation();
  const n=a.getAttribute('href')==='#docscan'?1:0;
  const hash=n?'#verify':'';
  if(location.hash!==hash) history.pushState(null,'',location.pathname+location.search+hash);
  go(n);
}));
window.addEventListener('popstate',()=>{ live.run=false; goBusy=false; $('wipe').className='wipe'; doGo(location.hash==='#verify'?1:0); });
if(location.hash==='#verify') doGo(1);

/* ---- officer lane switch ---- */
(function(){
  const badge=$('dirBadge'), dlg=$('ofc'), pin=$('ofcPin'), msg=$('ofcMsg'); let fails=0, lockUntil=0;
  const paint=()=>{ badge.textContent=S.dir==='exit'?'Departure':'Arrival'; badge.dataset.d=S.dir; };
  const close=()=>{ dlg.hidden=true; pin.value=''; msg.textContent=''; badge.focus(); };
  const hash=async v=>{ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cv-officer:'+v)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); };
  async function apply(d){
    if(Date.now()<lockUntil){ msg.textContent='Too many wrong PINs. Wait '+Math.ceil((lockUntil-Date.now())/1000)+' seconds.'; return; }
    if(!window.crypto||!crypto.subtle){ msg.textContent='The PIN check needs https or localhost.'; return; }
    let ok=false; try{ ok=pin.value&&(await hash(pin.value))===OFFICER_PIN_SHA256; }catch(e){}
    if(!ok){ fails++; pin.value=''; if(fails>=3){ lockUntil=Date.now()+30000; fails=0; msg.textContent='Wrong PIN. Locked for 30 seconds.'; } else msg.textContent='Wrong PIN.'; return; }
    fails=0; const changed=d!==S.dir; S.dir=d; try{ localStorage.setItem('cv.dir',d); }catch(e){}
    paint(); close(); if(changed) newTraveler(); else refreshDocList();
  }
  badge.addEventListener('click',()=>{ dlg.hidden=false; pin.focus(); });
  $('ofcEntry').addEventListener('click',()=>apply('entry'));
  $('ofcExit').addEventListener('click',()=>apply('exit'));
  $('ofcCancel').addEventListener('click',close);
  dlg.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  paint();
})();
window.addEventListener('load',()=>{ if(window.faceapi) loadModels(); else setModel('Face library failed to load. Check your internet connection and reload.'); });

/* ================= original js/cursor.js ================= */
/* Dot-cloud cursor trail. White dots + "difference" blending: white on black, black on white. */
(() => {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1000;mix-blend-mode:difference';
  document.body.append(c);
  const GAP = 10, R = 140, cells = new Map();
  let x = 0, y = 0, hx = 0, hy = 0, energy = 0, running = false;
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  const hash = (i, j) => { const t = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return t - Math.floor(t); };

  function draw() {
    hx += (x - hx) * .09; hy += (y - hy) * .09;
    energy *= .95;
    if (energy > .03) {
      for (let i = Math.floor((hx - R) / GAP); i <= (hx + R) / GAP; i++)
        for (let j = Math.floor((hy - R) / GAP); j <= (hy + R) / GAP; j++) {
          const d = Math.hypot(i * GAP - hx, j * GAP - hy) / R;
          const v = (1 - d - hash(i, j) * .45) * 1.6 * energy;
          const key = i + ',' + j;
          if (v > .05 && v > (cells.get(key)?.v || 0)) cells.set(key, { i, j, v: Math.min(v, 1) });
        }
    }
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff';
    cells.forEach((p, key) => {
      g.globalAlpha = Math.min(1, p.v * 3);   // solid black or white, fading only at the end
      const s = 1.5 + p.v * 2;
      g.fillRect(p.i * GAP - s / 2, p.j * GAP - s / 2, s, s);
      if ((p.v *= .93) < .03) cells.delete(key);
    });
    running = cells.size > 0 || energy > .03;
    if (running) requestAnimationFrame(draw);
  }

  addEventListener('pointermove', e => {
    if (!running) { hx = e.clientX; hy = e.clientY; }
    energy = Math.min(1, energy + Math.hypot(e.clientX - x, e.clientY - y) / 120);
    x = e.clientX; y = e.clientY;
    if (!running) { running = true; requestAnimationFrame(draw); }
  }, { passive: true });
  addEventListener('resize', size);
  size();
})();
