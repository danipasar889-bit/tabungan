const K='tabungan_bunga_v1';
let S,ui={v:1,fp:'all',fPer:'all',tp:'all',r2:'w',n2:{m:'m',c:0},chSel:null,mgrUnlocked:false,pinFail:0,pinLockUntil:0,badgeQ:[],badgeT:null,toastUntil:0,viewOnly:false,viewGen:0,viewCode:'',viewTrunc:false,viewGistId:'',viewEtag:'',viewRawBase:'',viewCheckedAt:0,viewOffline:false,viewLoading:false,viewIsPreview:false,gistSyncing:false,gistRequeue:false,gistErr:'',gistTimer:null,viewPollTimer:null,repPid:null,repDef:false,repSelKey:'',repLastKey:'',repCycleKey:'',printPids:[],printYm:'',printSplit:true,lastRepPid:null,txIO:null,txMoreIO:null,txScrollFn:null,txQueue:[],txQueueT:null,txRows:[],txRendered:0,txRevealed:false,txStarted:false,debtTab:'all',debtView:'list',debtType:'hutang',debtEditId:null,daQ:[],daIdx:0,daCurId:null,daTimer:null,daEndAt:0,daCanceled:false,debtLastDay:'',realS:null,mg:null,fg:null,dg:null,ug:null,txView:'list',calSel:'',chessUrl:null};
const isView=()=>!!ui.viewOnly;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let PF={};try{PF=JSON.parse(localStorage.getItem('tabungan_pref'))||{}}catch(e){}

// ===== Sistem Mata Uang Global Lengkap (52 Negara — Penyimpanan Internal Tetap IDR 100% Akurat) =====
const CURRENCIES=[
  {c:'IDR',s:'Rp',f:'🇮🇩',n:'Rupiah Indonesia',r:1,d:0},
  {c:'USD',s:'$',f:'🇺🇸',n:'Dolar Amerika Serikat',r:16200,d:2},
  {c:'EUR',s:'€',f:'🇪🇺',n:'Euro Eropa',r:17500,d:2},
  {c:'GBP',s:'£',f:'🇬🇧',n:'Pound Sterling Inggris',r:20600,d:2},
  {c:'SGD',s:'S$',f:'🇸🇬',n:'Dolar Singapura',r:12100,d:2},
  {c:'MYR',s:'RM',f:'🇲🇾',n:'Ringgit Malaysia',r:3650,d:2},
  {c:'JPY',s:'¥',f:'🇯🇵',n:'Yen Jepang',r:106,d:0},
  {c:'KRW',s:'₩',f:'🇰🇷',n:'Won Korea Selatan',r:11.6,d:0},
  {c:'CNY',s:'CN¥',f:'🇨🇳',n:'Yuan Tiongkok',r:2240,d:2},
  {c:'AUD',s:'A$',f:'🇦🇺',n:'Dolar Australia',r:10400,d:2},
  {c:'CAD',s:'C$',f:'🇨🇦',n:'Dolar Kanada',r:11500,d:2},
  {c:'CHF',s:'CHF ',f:'🇨🇭',n:'Franc Swiss',r:18400,d:2},
  {c:'HKD',s:'HK$',f:'🇭🇰',n:'Dolar Hong Kong',r:2080,d:2},
  {c:'TWD',s:'NT$',f:'🇹🇼',n:'Dolar Taiwan Baru',r:500,d:0},
  {c:'THB',s:'฿',f:'🇹🇭',n:'Baht Thailand',r:475,d:2},
  {c:'VND',s:'₫',f:'🇻🇳',n:'Dong Vietnam',r:0.64,d:0},
  {c:'PHP',s:'₱',f:'🇵🇭',n:'Peso Filipina',r:280,d:2},
  {c:'BND',s:'B$',f:'🇧🇳',n:'Dolar Brunei',r:12100,d:2},
  {c:'INR',s:'₹',f:'🇮🇳',n:'Rupee India',r:192,d:2},
  {c:'SAR',s:'SAR ',f:'🇸🇦',n:'Riyal Arab Saudi',r:4320,d:2},
  {c:'AED',s:'AED ',f:'🇦🇪',n:'Dirham Uni Emirat Arab',r:4410,d:2},
  {c:'QAR',s:'QAR ',f:'🇶🇦',n:'Riyal Qatar',r:4450,d:2},
  {c:'KWD',s:'KD ',f:'🇰🇼',n:'Dinar Kuwait',r:52700,d:2},
  {c:'BHD',s:'BD ',f:'🇧🇭',n:'Dinar Bahrain',r:43000,d:2},
  {c:'OMR',s:'OMR ',f:'🇴🇲',n:'Rial Oman',r:42100,d:2},
  {c:'TRY',s:'₺',f:'🇹🇷',n:'Lira Turki',r:455,d:2},
  {c:'RUB',s:'₽',f:'🇷🇺',n:'Rubel Rusia',r:165,d:2},
  {c:'NZD',s:'NZ$',f:'🇳🇿',n:'Dolar Selandia Baru',r:9400,d:2},
  {c:'SEK',s:'kr ',f:'🇸🇪',n:'Krona Swedia',r:1500,d:2},
  {c:'NOK',s:'kr ',f:'🇳🇴',n:'Krone Norwegia',r:1460,d:2},
  {c:'DKK',s:'kr ',f:'🇩🇰',n:'Krone Denmark',r:2340,d:2},
  {c:'PLN',s:'zł',f:'🇵🇱',n:'Zloty Polandia',r:4020,d:2},
  {c:'CZK',s:'Kč',f:'🇨🇿',n:'Koruna Ceko',r:695,d:2},
  {c:'HUF',s:'Ft',f:'🇭🇺',n:'Forint Hungaria',r:42,d:0},
  {c:'BRL',s:'R$',f:'🇧🇷',n:'Real Brasil',r:2780,d:2},
  {c:'MXN',s:'MX$',f:'🇲🇽',n:'Peso Meksiko',r:810,d:2},
  {c:'ARS',s:'AR$',f:'🇦🇷',n:'Peso Argentina',r:15.5,d:2},
  {c:'CLP',s:'CL$',f:'🇨🇱',n:'Peso Chili',r:16.8,d:0},
  {c:'COP',s:'CO$',f:'🇨🇴',n:'Peso Kolombia',r:3.8,d:0},
  {c:'ZAR',s:'R ',f:'🇿🇦',n:'Rand Afrika Selatan',r:890,d:2},
  {c:'EGP',s:'E£',f:'🇪🇬',n:'Pound Mesir',r:325,d:2},
  {c:'NGN',s:'₦',f:'🇳🇬',n:'Naira Nigeria',r:10.4,d:2},
  {c:'MAD',s:'MAD ',f:'🇲🇦',n:'Dirham Maroko',r:1620,d:2},
  {c:'PKR',s:'Rs ',f:'🇵🇰',n:'Rupee Pakistan',r:58,d:2},
  {c:'BDT',s:'৳',f:'🇧🇩',n:'Taka Bangladesh',r:135,d:2},
  {c:'LKR',s:'LKR ',f:'🇱🇰',n:'Rupee Sri Lanka',r:55,d:2},
  {c:'NPR',s:'NPR ',f:'🇳🇵',n:'Rupee Nepal',r:120,d:2},
  {c:'MMK',s:'K ',f:'🇲🇲',n:'Kyat Myanmar',r:7.7,d:0},
  {c:'KHR',s:'៛',f:'🇰🇭',n:'Riel Kamboja',r:4,d:0},
  {c:'LAK',s:'₭',f:'🇱🇦',n:'Kip Laos',r:0.74,d:0},
  {c:'JOD',s:'JOD ',f:'🇯🇴',n:'Dinar Yordania',r:22850,d:2},
  {c:'ILS',s:'₪',f:'🇮🇱',n:'Shekel Israel',r:4450,d:2}
];
const CUR_MAP=Object.fromEntries(CURRENCIES.map(x=>[x.c,x]));
function getCur(){
  const code=PF&&PF.cur&&CUR_MAP[PF.cur]?PF.cur:'IDR';
  const base=CUR_MAP[code];
  const liveR=PF&&PF.fxRates&&PF.fxRates[code]>0?PF.fxRates[code]:base.r;
  return{...base,r:code==='IDR'?1:liveR};
}
function updateCurBtn(){
  const b=$('curBtn');if(!b)return;
  const cur=getCur();
  b.textContent=`${cur.f} ${cur.c}`;
  b.classList.toggle('fx',cur.c!=='IDR');
  b.title=`Mata uang tampilan: ${cur.n} (${cur.c}) — Ketuk untuk ubah`;
}
function isDataSaver(){
  if(PF&&typeof PF.saveData==='boolean')return PF.saveData;
  try{const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;if(c&&(c.saveData||c.type==='cellular'||/2g|3g/i.test(c.effectiveType||'')))return true}catch(e){}
  return true;
}
function isFxAuto(){return !PF||PF.fxAuto!==false}
function setFxAuto(on){PF.fxAuto=!!on;savePF();if(on)autoSyncFxRates(false)}
function setCurrency(code){
  if(!CUR_MAP[code])return;
  PF.cur=code;savePF();updateCurBtn();closeM();render();
  const c=getCur();
  toast(code==='IDR'?'Tampilan mata uang kembali ke Rupiah (IDR)':`Tampilan diubah ke ${c.f} ${c.n} (${c.c})`);
  if(code!=='IDR'&&isFxAuto())autoSyncFxRates(false);
}
async function fetchFxRatesMulti(){
  const sources=[
    {name:'ExchangeRate-API',url:'https://open.er-api.com/v6/latest/IDR',parse:j=>j&&j.rates?j.rates:null,upper:true},
    {name:'Currency-API (CDN)',url:'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/idr.min.json',parse:j=>j&&j.idr?j.idr:null,upper:false}
  ];
  for(const src of sources){
    try{
      const ctrl=typeof AbortController==='function'?new AbortController():null;
      const tm=ctrl?setTimeout(()=>ctrl.abort(),6500):null;
      const res=await fetch(src.url,{cache:'no-store',signal:ctrl?ctrl.signal:undefined});
      if(tm)clearTimeout(tm);
      if(!res.ok)continue;
      const j=await res.json();
      const raw=src.parse(j);if(!raw)continue;
      const map={};let okCnt=0;
      CURRENCIES.forEach(x=>{
        if(x.c==='IDR')return;
        const val=raw[src.upper?x.c:x.c.toLowerCase()];
        if(typeof val==='number'&&val>0){map[x.c]=1/val;okCnt++}
      });
      if(okCnt>=20)return{map,source:src.name};
    }catch(e){}
  }
  return null;
}
let _fxBusy=false;
async function autoSyncFxRates(force=false){
  if(_fxBusy)return false;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;
  if(!force&&!isFxAuto())return false;
  const maxAge=isDataSaver()?864e5:432e5; // 24 jam (hemat data) / 12 jam (normal)
  if(!force&&PF.fxAt&&(Date.now()-PF.fxAt)<maxAge)return false;
  _fxBusy=true;
  try{
    const out=await fetchFxRatesMulti();
    if(out){
      PF.fxRates=out.map;PF.fxAt=Date.now();PF.fxSrc=out.source;savePF();
      if(getCur().c!=='IDR'&&!isPrinting())render();
      if($('curGrid'))openCurrencyModal($('curSearch')?.value||'');
      return true;
    }
  }finally{_fxBusy=false}
  return false;
}
async function refreshFxRates(){
  const st=$('fxSt');
  if(st)st.textContent='Menyinkronkan kurs terbaru…';
  const ok=await autoSyncFxRates(true);
  if(ok){
    toast('Kurs 52 mata uang berhasil disinkronkan!');
    openCurrencyModal($('curSearch')?.value||'');
    render();
  }else{
    if(st)st.textContent='Offline — menggunakan kurs tersimpan terakhir.';
    toast('Gagal ambil kurs online, tetap pakai kurs offline');
  }
}
function filterCurList(q){
  const box=$('curGrid');if(!box)return;
  const s=String(q||'').trim().toLowerCase(),active=getCur().c;
  const list=s?CURRENCIES.filter(x=>x.c.toLowerCase().includes(s)||x.n.toLowerCase().includes(s)||x.s.toLowerCase().includes(s)):CURRENCIES;
  box.innerHTML=list.length?list.map(x=>{
    const rateVal=(PF.fxRates&&PF.fxRates[x.c]>0)?PF.fxRates[x.c]:x.r;
    const sub=x.c==='IDR'?'Mata uang utama':`1 ${x.c} ≈ Rp${Math.round(rateVal).toLocaleString('id-ID')}`;
    return `<button type="button" class="cur-item${x.c===active?' on':''}" onclick="setCurrency('${x.c}')">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-extrabold truncate">${x.f} ${x.c} <span class="mu font-semibold">(${esc(x.s.trim())})</span></p>
        <p class="text-[10px] mu truncate">${esc(x.n)}</p>
        <p class="text-[9.5px] mu num">${sub}</p>
      </div>
      ${x.c===active?'<span style="color:var(--pri2);font-weight:900">✓</span>':''}
    </button>`;
  }).join(''):'<p class="text-xs mu text-center py-4" style="grid-column:1/-1">Mata uang tidak ditemukan.</p>';
}
function openCurrencyModal(initQ=''){
  const cur=getCur(),at=PF.fxAt?`Sinkron ${shortDate(PF.fxAt)}, ${timeStr(PF.fxAt)} (${PF.fxSrc||'Live'})`:'Kurs standar offline';
  modal('Mode Mata Uang Tampilan',
    `<div class="tile flex items-center justify-between gap-2 text-xs">
      <div class="min-w-0"><p class="font-extrabold">${cur.f} ${esc(cur.n)} (${cur.c})</p><p id="fxSt" class="text-[11px] mu">${esc(at)} · Penyimpanan tetap IDR</p></div>
      ${cur.c!=='IDR'?`<button type="button" class="btn text-[11px] flex-none" style="padding:.28rem .55rem" onclick="setCurrency('IDR')">Reset IDR</button>`:''}
    </div>
    <label class="sw-box">
      <div><p class="text-xs font-bold">Sinkron kurs otomatis</p><p class="text-[10px] mu">Perbarui kurs otomatis ${isDataSaver()?'1×/24 jam (super hemat ~3 KB)':'1×/12 jam'} saat online.</p></div>
      <input type="checkbox"${isFxAuto()?' checked':''} onchange="setFxAuto(this.checked)">
    </label>
    <input id="curSearch" class="inp text-xs sm:text-sm" placeholder="Cari negara / kode (mis. USD, Jepang, Malaysia, Euro)…" value="${esc(initQ)}" oninput="filterCurList(this.value)">
    <div id="curGrid" class="cur-grid"></div>
    <button type="button" class="btn pri-soft w-full text-xs" onclick="refreshFxRates()">🔄 Sinkronkan Kurs Sekarang (52 Mata Uang)</button>`);
  filterCurList(initQ);
}

// Format mata uang & pembulatan (internal tetap presisi penuh IDR; tampilan otomatis ikuti mata uang pilihan)
const isRound=()=>S&&S.set?S.set.round!==false:true;
function fmt(n,d=2,forceDec=false){
  const cur=getCur();
  if(cur.c==='IDR'){
    const rd=isRound()&&!forceDec,dec=rd?0:d;
    let v=rd?Math.round(n):n;
    if(Object.is(v,-0)||Math.abs(v)<(rd?0.5:Math.pow(10,-dec)/2))v=0;
    return 'Rp'+(v<0?'-':'')+Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:dec,maximumFractionDigits:dec});
  }
  const conv=n/cur.r;
  const dec=forceDec?Math.max(cur.d,Math.min(4,d)):cur.d;
  let v=dec===0?Math.round(conv):conv;
  if(Object.is(v,-0)||Math.abs(v)<Math.pow(10,-dec)/2)v=0;
  return (v<0?'-':'')+cur.s+Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:dec,maximumFractionDigits:dec});
}
const rp=(n,d=2,forceDec=false)=>{const cur=getCur();return PF.hide?cur.s+' ••••••••':fmt(n,d,forceDec)};
function rpSm(n,d=4){
  const cur=getCur();
  if(PF.hide)return cur.s+' ••••••••';
  if(cur.c==='IDR'){
    if(isRound()&&Math.abs(n)>1e-9&&Math.abs(n)<0.5)return (n<0?'-':'')+'< Rp1';
    return fmt(n,d);
  }
  const conv=n/cur.r,minStep=cur.d===0?0.5:Math.pow(10,-cur.d)/2;
  if(Math.abs(conv)>1e-12&&Math.abs(conv)<minStep){
    const floorStr=cur.d===0?'1':('0,'+'0'.repeat(cur.d-1)+'1');
    return (conv<0?'-':'')+'< '+cur.s+floorStr;
  }
  return fmt(n,Math.max(cur.d,2));
}
function snapAmt(a,max,fromAll){
  if(fromAll)return max;
  if(isRound()&&Math.round(max)>0&&a===Math.round(max)&&Math.abs(max-a)<=0.5)return max;
  return a;
}

// Pure-JS SHA-256 (berjalan konsisten di https, localhost, file://, maupun iframe pratinjau)
const _SK=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256(str){
  const b=Array.from(new TextEncoder().encode(str)),bl=b.length*8;
  b.push(0x80);while(b.length%64!==56)b.push(0);
  b.push(0,0,0,0,(bl>>>24)&255,(bl>>>16)&255,(bl>>>8)&255,bl&255);
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const ro=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Int32Array(64);
  for(let i=0;i<b.length;i+=64){
    for(let j=0;j<16;j++)w[j]=(b[i+j*4]<<24)|(b[i+j*4+1]<<16)|(b[i+j*4+2]<<8)|b[i+j*4+3];
    for(let j=16;j<64;j++){const s0=ro(w[j-15],7)^ro(w[j-15],18)^(w[j-15]>>>3),s1=ro(w[j-2],17)^ro(w[j-2],19)^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)|0}
    let[a,c,d,e,f,g,h,k]=H;
    for(let j=0;j<64;j++){
      const S1=ro(f,6)^ro(f,11)^ro(f,25),ch=(f&g)^(~f&h),t1=(k+S1+ch+_SK[j]+w[j])|0;
      const S0=ro(a,2)^ro(a,13)^ro(a,22),mj=(a&c)^(a&d)^(c&d),t2=(S0+mj)|0;
      k=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0;
    }
    H=[(H[0]+a)|0,(H[1]+c)|0,(H[2]+d)|0,(H[3]+e)|0,(H[4]+f)|0,(H[5]+g)|0,(H[6]+h)|0,(H[7]+k)|0];
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
function genSalt(){
  try{const a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('')}
  catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36)}
}
function ensureSalt(){if(!S.sec.salt)S.sec.salt=genSalt();return S.sec.salt}
function hashPin(pin,ctx='mgr'){
  let h=`tb3|${ensureSalt()}|${ctx}|${pin}`;
  for(let i=0;i<160;i++)h=sha256(h);
  return h;
}
const validPin=s=>/^\d{4,6}$/.test(String(s||''));
const hasMgrPin=()=>!!(S&&S.sec&&S.sec.mgrHash);
function withdrawPinMode(p){
  if(!p)return null;
  const m=p.pinMode||'global';
  if(m==='off')return null;
  if(m==='custom'&&p.pinHash)return'custom';
  if(m==='mgr'&&hasMgrPin())return'mgr';
  if(m==='global'&&S.sec&&S.sec.wdPinAll&&hasMgrPin())return'mgr';
  return null;
}

const def=()=>({set:{rate:2.5,tax:10,h:1,m:0,round:true,tierAuto:true},sec:{mgrHash:null,mgrHint:'',salt:'',wdPinAll:false},pk:[],mgr:0,mgrV:0,mgrArchTot:0,mgrArchOut:0,mgrW:[],hist:[],debts:[],ndid:1,last:null,off:0,nid:1,game:{v:2,pk:{}}});
const hasValidGame=d=>!!(d&&d.game&&typeof d.game==='object'&&!Array.isArray(d.game)&&d.game.pk&&typeof d.game.pk==='object'&&!Array.isArray(d.game.pk));

function migrateAll(doBackfill=false){
  S.set=Object.assign({rate:2.5,tax:10,h:1,m:0,round:true,tierAuto:true},S.set||{});
  if(S.set.tierAuto===undefined)S.set.tierAuto=true;
  S.sec=Object.assign({mgrHash:null,mgrHint:'',salt:'',wdPinAll:false},S.sec||{});
  S.mgrW=Array.isArray(S.mgrW)?S.mgrW:[];
  if(typeof migrateDebts==='function')migrateDebts();
  S.pk.forEach(p=>{
    if(!p.pinMode)p.pinMode='global';
    if(p.pinHash===undefined)p.pinHash=null;
    if(!p.freq)p.freq='d';
    if(p.wish===undefined)p.wish='';
    if(!Array.isArray(p.msHit))p.msHit=[];
    if(p.lockUntil===undefined)p.lockUntil='';
    p.streak=Object.assign({used:0,startTs:0,dead:false},p.streak&&typeof p.streak==='object'?p.streak:{});
    p.rew=Object.assign({rate:0,day:'',month:'',mCount:0,lastGame:''},p.rew&&typeof p.rew==='object'?p.rew:{});
    p.ch=p.ch&&typeof p.ch==='object'?p.ch:null;
  });
  if(S.mgrV===2){
    S.pk.forEach(p=>{if(p.mgrTot==null)p.mgrTot=0;if(p.mgrOut==null)p.mgrOut=0});
    if(S.mgrArchTot==null)S.mgrArchTot=0;
    if(S.mgrArchOut==null)S.mgrArchOut=0;
    migrateGame(doBackfill);
    return;
  }
  let sumTot=0;
  S.pk.forEach(p=>{
    const t=S.hist.filter(h=>h.type==='bunga'&&h.pid===p.id).reduce((a,h)=>a+(h.t||0),0);
    const o=S.mgrW.filter(w=>w.pid===p.id).reduce((a,w)=>a+(w.amt||0),0);
    p.mgrTot=t;p.mgrOut=o;sumTot+=t;
  });
  S.mgrArchTot=Math.max(0,(S.mgr||0)-sumTot);
  S.mgrArchOut=S.mgrW.filter(w=>w.pid==='arch').reduce((a,w)=>a+(w.amt||0),0);
  S.mgrV=2;
  S.mgr=mgrTotAll();
  migrateGame(doBackfill);
  save();
}

function load(){
  let d=null;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}
  const valid=!!(d&&d.set),hadGame=valid&&hasValidGame(d);
  S=valid?Object.assign(def(),d):def();
  if(S.last==null)S.last=prevB(vnow());
  migrateAll(valid&&!hadGame);
}
function save(){if(isView())return;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}if(typeof scheduleGistSync==='function')scheduleGistSync()}
const vnow=()=>isView()?(ui.viewGen||Date.now()):Date.now()+(S?S.off:0);
function nextB(t){const b=new Date(t);b.setHours(S.set.h,S.set.m,0,0);if(b.getTime()<=t)b.setDate(b.getDate()+1);return b.getTime()}
function prevB(t){const d=new Date(nextB(t));d.setDate(d.getDate()-1);return d.getTime()}
function tierOfPocket(p){
  if(!p||typeof TIERS==='undefined')return {rate:2.5,fee:10,quota:1,name:'Penabung'};
  const badges=typeof getPocketBadges==='function'?getPocketBadges(p.id):{};
  const depSum=typeof pocketDepositTotal==='function'?pocketDepositTotal(p.id):0;
  let idx=0;
  for(let i=0;i<TIERS.length;i++){
    if(Object.prototype.hasOwnProperty.call(badges,TIERS[i].id))idx=Math.max(idx,i);
    if(depSum+1e-9>=TIERS[i].min)idx=Math.max(idx,i);
  }
  return TIERS[idx]||TIERS[0];
}
function pocketBonusInfo(p){
  const td=dayKey(vnow()),ym=td.slice(0,7);
  const r=p&&p.rew?p.rew:{rate:0,day:'',month:'',mCount:0,lastGame:''};
  const mCount=r.month===ym?(+r.mCount||0):0;
  const claimedToday=r.day===td;
  const activeBonus=(+r.rate>0&&r.day===td)?Math.min(1,+r.rate):0;
  return{activeBonus,claimedToday,mCount,mLeft:Math.max(0,20-mCount),canClaim:!claimedToday&&mCount<20,lastGame:r.lastGame||''};
}
const baseRateOf=p=>{
  if(p&&p.rate!=null)return p.rate;
  if(!S||!S.set||S.set.rate<=0)return 0;
  if(S.set.tierAuto!==false&&p)return tierOfPocket(p).rate;
  return S.set.rate;
};
const baseFeeOf=p=>{
  if(!S||!S.set)return 10;
  if(S.set.tierAuto!==false&&p)return tierOfPocket(p).fee;
  return S.set.tax;
};
const isTimeLocked=p=>!!(p&&p.lockUntil&&isYmd(p.lockUntil)&&dayKey(vnow())<p.lockUntil);
const rateOf=p=>{
  const br=baseRateOf(p);
  const lk=isTimeLocked(p)?0.25:0;
  if(br<=0&&lk<=0&&!(p&&p.rew&&+p.rew.rate>0))return 0;
  const b=p&&p.rew&&+p.rew.rate>0?Math.min(1,+p.rew.rate):0;
  return +(br+lk+b).toFixed(4);
};
const feeOf=p=>{
  const bf=baseFeeOf(p);
  const hasB=p&&p.rew&&+p.rew.rate>0;
  return +(bf+(hasB?0.25:0)).toFixed(4);
};
function calc(p){const g=p.bal*rateOf(p)/100/365,t=g*feeOf(p)/100;return{g,t,n:g-t}}
function payout(ts){
  S.pk.forEach(p=>{
    if(p.bal<=0){if(p.rew)p.rew.rate=0;return}
    const c=calc(p);
    if(p.rew&&+p.rew.rate>0)p.rew.rate=0; // Bonus berlaku 1 hari (1x pencairan)
    if(c.g<=0)return;
    p.bal+=c.n;p.int+=c.n;p.mgrTot=(p.mgrTot||0)+c.t;
    S.hist.push({ts,type:'bunga',pid:p.id,name:p.name,amt:c.n,g:c.g,t:c.t,n:c.n});
  });
  S.mgr=mgrTotAll();
  if(S.hist.length>6000)S.hist=S.hist.slice(-6000);
}
function catchUp(){if(isView())return 0;let c=0;while(c<4000){const nb=nextB(S.last);if(nb>vnow())break;payout(nb);S.last=nb;c++}if(c)save();return c}
const hh=()=>String(S.set.h).padStart(2,'0')+':'+String(S.set.m).padStart(2,'0');
const p2=n=>String(n).padStart(2,'0');
const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const dayLabel=ts=>new Date(ts).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const timeStr=ts=>new Date(ts).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':');

// Helper saldo keuntungan pengelola per slot
const mgrTotAll=()=>S.pk.reduce((a,p)=>a+(p.mgrTot||0),0)+(S.mgrArchTot||0);
const mgrLegacyOut=()=>(S.mgrW||[]).filter(w=>w.pid==null).reduce((a,w)=>a+w.amt,0);
const mgrOut=()=>(S.mgrW||[]).reduce((a,w)=>a+w.amt,0);
const mgrAvAll=()=>Math.max(0,mgrTotAll()-mgrOut());
const slotMgrRaw=p=>Math.max(0,(p.mgrTot||0)-(p.mgrOut||0));
const slotMgrAv=p=>Math.max(0,Math.min(slotMgrRaw(p),mgrAvAll()));
const archMgrRaw=()=>Math.max(0,(S.mgrArchTot||0)-(S.mgrArchOut||0));
const archMgrAv=()=>Math.max(0,Math.min(archMgrRaw(),mgrAvAll()));
const hasArch=()=>S.mgrArchTot>1e-9||(S.mgrW||[]).some(w=>w.pid==='arch'||(w.pid!=null&&!getP(w.pid)));

// Helper salin teks aman (mendukung clipboard API & fallback iframe)
function safeCopy(txt){
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).catch(()=>fallbackCopy(txt));
  }else fallbackCopy(txt);
}
function fallbackCopy(txt){
  try{const t=document.createElement('textarea');t.value=txt;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.focus();t.select();document.execCommand('copy');t.remove()}catch(e){}
}

// Helper UI & Modal PIN
function pinField(id,lab,ph='••••••'){
  return `<label class="block text-sm"><span class="mu">${lab}</span><div class="relative mt-1"><input id="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" class="inp pin-inp" style="padding-right:2.8rem" placeholder="${ph}" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,6)" onkeydown="if(event.key==='Enter'){const b=$('okb');if(b)b.click()}"><button type="button" class="btn ib" style="position:absolute;right:.35rem;top:50%;transform:translateY(-50%);border:0;background:transparent" onclick="togglePinVis('${id}',this)" aria-label="Tampilkan PIN">${ic('eye',18)}</button></div></label>`;
}
function togglePinVis(id,btn){
  const e=$(id);if(!e)return;
  const show=e.type==='password';e.type=show?'text':'password';
  btn.innerHTML=ic(show?'eyeoff':'eye',18);
}
function focusSoon(id){setTimeout(()=>{const e=$(id);if(e)try{e.focus()}catch(_){}},40)}

function setupMgrPin(title,desc,onDone){
  modal(title,
    `<p class="text-sm mu">${desc}</p>`+
    pinField('np1','PIN baru (4–6 digit angka)')+
    pinField('np2','Ulangi PIN baru')+
    fld('npHint','Petunjuk PIN (opsional)',S.sec.mgrHint||'','placeholder="mis. tahun lahir atau angka favorit" maxlength="60"')+
    `<p class="text-xs mu">PIN disimpan dalam bentuk terenkripsi lokal di perangkat ini. Jangan lupa mencatatnya karena aplikasi berjalan offline.</p>`,
    ()=>{
      const p1=$('np1').value,p2v=$('np2').value;
      if(!validPin(p1))return'PIN harus berisi 4 sampai 6 digit angka.';
      if(p1!==p2v)return'Konfirmasi PIN tidak cocok.';
      S.sec.mgrHash=hashPin(p1,'mgr');
      S.sec.mgrHint=$('npHint').value.trim();
      save();renderNav();toast('PIN Pengelola disimpan');
      if(onDone){onDone();return false}
    },'Simpan PIN');
  focusSoon('np1');
}

function pinPrompt({title,sub,check,showMgrHelp,onOk}){
  const help=showMgrHelp?`<div class="flex items-center justify-between pt-1">${S.sec.mgrHint?`<button type="button" class="lnk" onclick="$('pHintBox').classList.toggle('hidden')">Lihat petunjuk</button>`:'<span></span>'}<button type="button" class="lnk" style="color:var(--bad)" onclick="forgotMgrPin()">Lupa PIN?</button></div>${S.sec.mgrHint?`<p id="pHintBox" class="hidden text-xs tile">Petunjuk: <b>${esc(S.sec.mgrHint)}</b></p>`:''}`:'';
  modal(title,
    (sub?`<div class="tile text-sm">${sub}</div>`:'')+
    pinField('vPin','Masukkan PIN (4–6 digit)')+help,
    ()=>{
      const now=Date.now();
      if(now<ui.pinLockUntil){
        const sec=Math.ceil((ui.pinLockUntil-now)/1000);
        return`Terlalu banyak percobaan salah. Coba lagi dalam ${sec} detik.`;
      }
      const v=$('vPin').value;
      if(!validPin(v))return'Masukkan 4 sampai 6 digit angka.';
      if(!check(v)){
        ui.pinFail++;
        $('vPin').value='';focusSoon('vPin');
        if(ui.pinFail>=5){ui.pinFail=0;ui.pinLockUntil=Date.now()+30000;return'PIN salah 5×. Tunggu 30 detik sebelum mencoba lagi.'}
        return`PIN salah (${ui.pinFail}/5).`;
      }
      ui.pinFail=0;
      const keep=onOk();
      return keep===false?false:undefined;
    },'Konfirmasi');
  focusSoon('vPin');
}

function requireMgrPin(sub,onOk){
  if(!hasMgrPin()){
    setupMgrPin('Buat PIN Pengelola','Menu Pengelola dan pencairan keuntungan dilindungi PIN. Buat PIN 4–6 digit terlebih dahulu.',()=>{closeM();onOk()});
    return false;
  }
  pinPrompt({
    title:'Verifikasi PIN Pengelola',
    sub,
    showMgrHelp:true,
    check:v=>hashPin(v,'mgr')===S.sec.mgrHash,
    onOk
  });
  return false;
}

function requirePocketPin(p,sub,onOk){
  const mode=withdrawPinMode(p);
  if(!mode){onOk();return}
  if(mode==='mgr'){requireMgrPin(sub,onOk);return}
  pinPrompt({
    title:'Verifikasi PIN penarikan',
    sub:sub+`<p class="text-xs mu mt-1">Gunakan PIN khusus kantong <b>${esc(p.name)}</b>${hasMgrPin()?' (atau PIN Pengelola)':''}.</p>`,
    showMgrHelp:false,
    check:v=>hashPin(v,'pk:'+p.id)===p.pinHash||(hasMgrPin()&&hashPin(v,'mgr')===S.sec.mgrHash),
    onOk
  });
}

function forgotMgrPin(){if(isView())return;
  modal('Lupa PIN Pengelola?',
    `<p class="text-sm">Karena aplikasi ini berjalan 100% offline tanpa server, PIN yang lupa tidak bisa dikirim lewat email atau SMS.</p>`+
    (S.sec.mgrHint?`<p class="text-xs tile">Petunjuk yang kamu simpan: <b>${esc(S.sec.mgrHint)}</b></p>`:'')+
    `<p class="text-xs mu">Jika benar-benar lupa dan ingin memulai ulang dari nol, ketik <b>HAPUS</b> di bawah ini. Seluruh data tabungan dan PIN akan dihapus.</p>`+
    fld('fWipe','Ketik HAPUS untuk reset paksa','','placeholder="HAPUS"'),
    ()=>{
      if($('fWipe').value.trim().toUpperCase()!=='HAPUS')return'Ketik kata HAPUS untuk melanjutkan.';
      clearBadgeToast();S=def();S.mgrV=2;S.last=prevB(vnow());ui.mgrUnlocked=false;ui.pinFail=0;ui.pinLockUntil=0;
      save();go(1);render();toast('Semua data & PIN telah direset');
    },'Reset paksa','bad');
}

function lockMgr(){ui.mgrUnlocked=false;go(1);toast('Menu Pengelola dikunci')}

function groupDays(rows,fn){
  let last='',h='';
  rows.forEach(r=>{const k=dayKey(r.ts);if(k!==last){h+=`<div class="dh">${dayLabel(r.ts)}</div>`;last=k}h+=fn(r)});
  return h;
}
function pk(ts,m){const d=new Date(ts);if(m==='m')return new Date(d.getFullYear(),d.getMonth(),1).getTime();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
function pl(k,m){
  const s=new Date(k);if(m==='m')return s.toLocaleDateString('id-ID',{month:'long',year:'numeric'});
  const e=new Date(k);e.setDate(e.getDate()+6);const mo=d=>d.toLocaleDateString('id-ID',{month:'short'});
  return s.getMonth()===e.getMonth()?`${s.getDate()}–${e.getDate()} ${mo(e)} ${e.getFullYear()}`:`${s.getDate()} ${mo(s)}–${e.getDate()} ${mo(e)} ${e.getFullYear()}`;
}
function rekap(id,items,cols,nl,nf,mode,fn){
  const m={},cur=pk(vnow(),mode);m[cur]={};
  items.forEach(i=>{const k=pk(i.ts,mode);m[k]=m[k]||{};m[k][i.k]=(m[k][i.k]||0)+i.a});
  const ks=Object.keys(m).map(Number).sort((a,b)=>b-a).slice(0,12);
  $(id).innerHTML=`<div class="flex gap-2 mb-2"><button class="btn ${mode==='w'?'pri':''}" onclick="${fn}('w')">Mingguan</button><button class="btn ${mode==='m'?'pri':''}" onclick="${fn}('m')">Bulanan</button></div><div class="card overflow-x-auto"><table class="w-full text-xs num"><thead><tr class="mu text-left"><th class="p-2">Periode</th>${cols.map(c=>`<th class="p-2 text-right">${c[1]}</th>`).join('')}<th class="p-2 text-right">${nl}</th></tr></thead><tbody>${ks.map(k=>{const v=m[k];return `<tr class="row"><td class="p-2 whitespace-nowrap font-bold">${pl(k,mode)}${k===cur?' <span class="mu font-normal">(berjalan)</span>':''}</td>${cols.map(c=>`<td class="p-2 text-right whitespace-nowrap">${rp(v[c[0]]||0)}</td>`).join('')}<td class="p-2 text-right whitespace-nowrap font-bold">${rp(nf(v))}</td></tr>`}).join('')}</tbody></table></div>`;
}
const setR2=m=>{ui.r2=m;renderFin()};

function enterTab(n){
  clearPrintArea();
  if(n!==4)ui.mgrUnlocked=false;
  ui.v=n;
  for(let i=1;i<5;i++)$('p'+i).classList.toggle('hidden',i!==n);
  $('p'+n).classList.add('fade');
  renderNav();
  if(n===4)renderMgr();
  try{window.scrollTo(0,0)}catch(e){}
  if(n===2)setTimeout(()=>setupTxReveal(),40);
  else cleanupTxReveal();
}
function go(n){
  if(n===4){
    if(isView())return;
    if(!rateOn()){lockInfo();return}
    if(!ui.mgrUnlocked){
      requireMgrPin('Masukkan PIN untuk membuka menu <b>Pengelola</b>.',()=>{ui.mgrUnlocked=true;enterTab(4)});
      return;
    }
  }
  enterTab(n);
}

function render(){
  if(!isView())evalAllBadges();
  const vw=isView();
  $('gearBtn').classList.toggle('hidden',vw);
  $('dAct').classList.toggle('hidden',vw);
  const vb=$('viewBar');
  if(vw){
    vb.classList.remove('hidden');
    const dotCol=ui.viewOffline?'var(--am)':ui.viewLoading?'var(--pri)':'var(--ok)';
    const stTxt=ui.viewLoading?'Memperbarui…':ui.viewOffline?'Offline · data tersimpan':(ui.viewCheckedAt?'Dicek '+timeStr(ui.viewCheckedAt):'Live GitHub Gist');
    vb.innerHTML=`<div class="flex items-center gap-2 min-w-0"><span class="vdot" style="background:${dotCol}"></span><div class="min-w-0"><p class="font-extrabold text-xs sm:text-sm">Mode Penonton Live · Hanya Lihat</p><p class="mu text-[11px]">Data per ${shortDate(ui.viewGen)}, ${timeStr(ui.viewGen)} · ${stTxt} · Kode <b class="num">${esc(ui.viewCode)}</b></p></div></div><div class="flex gap-1.5 flex-none"><button type="button" class="btn text-[11px] flex items-center gap-1" style="padding:.3rem .6rem" ${ui.viewLoading?'disabled':''} onclick="refreshGistViewer(true)"><span class="${ui.viewLoading?'spin':''}" style="display:inline-flex">${ic('refresh',12)}</span><span>Perbarui</span></button><button type="button" class="btn text-[11px] flex items-center gap-1" style="padding:.3rem .6rem" onclick="exitViewerMode()">${ic('logout',12)}<span>Keluar</span></button></div>`;
  }else{vb.classList.add('hidden');vb.innerHTML=''}
  const p2Add=$('p2AddBtn'),p2Rep=$('p2RepBtn'),pkCnt=$('pkCount');
  if(p2Add)p2Add.classList.toggle('hidden',vw);
  if(p2Rep)p2Rep.disabled=!S.pk.length;
  if(pkCnt)pkCnt.textContent=S.pk.length?`${S.pk.length} kantong tabungan aktif`:'Belum ada kantong tabungan';
  const tot=S.pk.reduce((a,p)=>a+p.bal,0),it=S.pk.reduce((a,p)=>a+p.int,0);
  $('dTotal').textContent=rp(tot);$('dInt').textContent=rpSm(it,2);
  $('dHour').textContent='setiap jam '+hh();
  if(vw)$('dCd').textContent=(ui.viewOffline?'offline · ':'live · ')+shortDate(ui.viewGen);
  const days=vw?0:Math.round(S.off/86400000);
  $('dSim').textContent=days>0?'Mode uji coba: waktu dimajukan '+days+' hari.':'';
  $('pockets').innerHTML=S.pk.length?S.pk.map(p=>{
    const c=calc(p),r=rateOf(p),fe=feeOf(p),dr=r/100/365*(1-fe/100),y=p.bal*(Math.pow(1+dr,365)-1),pinM=!vw&&withdrawPinMode(p),g=pocketGameSummary(p.id);
    const bStyle=badgeStyleVars(g.cur),st=pocketStreakInfo(p),dep=dailyDepositStatus(p.id),bw=pocketBonusInfo(p),ch=calcChallengeProgress(p),locked=isTimeLocked(p);
    const stCls=st.days>0?(st.lv>=4?' hot':''):' off',prioCls=g.cur.prio?' prio':'';
    const rewPill=bw.activeBonus>0?`<span class="rew-pill" title="Bonus bunga permainan 1 hari (fee +0,25%)">🎮 +${String(bw.activeBonus).replace('.',',')}%</span>`:'';
    const lockPill=locked?`<span class="lock-pill" title="Dana terkunci hingga ${esc(fmtYmd(p.lockUntil))} (+0,25%/thn)">🔒 s.d. ${esc(fmtYmd(p.lockUntil))}</span>`:'';
    const goldPill=dep.goldDisc?`<span class="gold-pill" title="Disiplin 4 periode berturut-turut (+1 pelindung streak)">🏅 Disiplin Emas</span>`:'';
    const chBox=ch
      ?`<div class="pk-ch" onclick="openChallengeModal(${p.id})"><div class="flex items-center justify-between gap-2 text-[10px] mb-1"><span style="color:var(--info)"><b>🎯 ${esc(ch.title)}</b></span><span class="num font-bold" style="color:${ch.done?'var(--ok)':'var(--tx)'}">${ch.done?'Selesai ✓':ch.progLabel}</span></div><div class="pg" style="height:5px"><i style="width:${ch.pct.toFixed(1)}%;background:${ch.done?'var(--ok)':'var(--info)'}"></i></div></div>`
      :(vw?'':`<button type="button" class="pk-ch w-full text-left flex items-center justify-between text-[10px]" style="color:var(--mu)" onclick="openChallengeModal(${p.id})"><span>🎯 Pasang Tantangan Menabung (7h / 30h)</span><span style="color:var(--info);font-weight:700">+ Mulai</span></button>`);
    return `<div class="pk-card" style="border-top:3.5px solid ${p.color||'#0f9d8a'}">
      <div class="flex justify-between items-start gap-2">
        <div class="min-w-0 flex-1">
          <div class="pk-head">
            <p class="font-extrabold text-sm sm:text-base truncate">${p.icon||'🌱'} ${esc(p.name)}</p>
            <button type="button" class="pk-badge${prioCls}" style="${bStyle}" onclick="openBadgeGallery(${p.id})" title="${g.count}/${g.total} lencana · Ketuk untuk lihat keuntungan" aria-label="Lencana ${esc(g.level)}">${ic(g.cur.icon||'shield',12)}<span>${esc(g.level)}</span><span class="pk-badge-cnt num">${g.count}/${g.total}</span></button>
          </div>
          <p class="text-[11px] mu mt-0.5">Imbal ${String(r).replace('.',',')}%/thn · Fee ${String(fe).replace('.',',')}%${locked?' · +0,25% kunci':''}${p.rate!=null?' · khusus':''}</p>
        </div>
        <div class="flex items-center gap-1 flex-none">
          <button type="button" class="btn ib" style="padding:.3rem .45rem" onclick="openWhatIf(${p.id})" title="Simulasi Proyeksi What-If" aria-label="Proyeksi">${ic('chart',15)}</button>
          ${vw?'':`<button class="btn ib" style="padding:.3rem .45rem" onclick="editPocket(${p.id})" aria-label="Ubah">${ic('edit',15)}</button>`}
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mt-2">
        <button type="button" class="streak-pill${stCls}" style="--fc:${st.col};--fb:${st.bg};--fd:${st.bd}" onclick="openStreakDetail(${p.id})" title="Ketuk untuk detail streak &amp; jatah pelindung"><span class="flame-ic">${flameSvg(st.lv,13)}</span><span class="num">${st.days>0?st.days+'h':'Padam'}</span><span class="mu font-semibold">· ${st.rem}/${st.quota}×</span></button>
        <span class="dep-pill ${dep.cls}">${dep.done?ic('check',11):''}<span>${esc(dep.label)}</span></span>
        ${goldPill}${lockPill}${rewPill}
      </div>
      <p class="num text-2xl font-extrabold mt-2.5">${rp(p.bal)}</p>${goalHtml(p)}${chBox}${flowHtml(p)}
      <div class="text-xs mt-2.5 pt-2 border-t space-y-1${r>0?'':' off-rate'}" style="border-color:var(--ln)">
        <p class="flex justify-between gap-2"><span class="mu">Imbal cair besok</span><b class="num" style="color:var(--ok)">+${rpSm(c.n,2)}</b></p>
        <p class="flex justify-between gap-2"><span class="mu">Total imbal didapat</span><b class="num">${rpSm(p.int,2)}</b></p>
        <p class="flex justify-between gap-2"><span class="mu">Estimasi 1 tahun</span><b class="num">${rpSm(y,2)}</b></p>
      </div>
      ${r>0?'':'<p class="text-[11px] mu mt-1.5">Imbal hasil 0% — aktifkan di Pengaturan bila ingin simulasi</p>'}
      ${vw?'':`<div class="flex gap-2 mt-3">
        <button class="btn ok flex-1 text-xs sm:text-sm" onclick="money(${p.id},1)">Setor</button>
        <button class="btn flex-1 text-xs sm:text-sm flex items-center justify-center gap-1.5" ${locked?'disabled':''} onclick="money(${p.id},-1)">${locked?ic('lock',13):(pinM?ic('lock',13):'')}<span>${locked?'Terkunci':'Tarik'}</span></button>
      </div>`}
    </div>`}).join(''):`<div class="card p-6 text-center sm:col-span-2 lg:col-span-3"><p class="font-bold">Belum ada tabungan</p><p class="mu text-sm mt-1">${vw?'Belum ada kantong tabungan pada data yang dibagikan.':'Tekan “+ Baru”, beri nama, lalu mulai menyetor.'}</p></div>`;
  renderTx();renderFin();renderExtra();if($('debtM')&&ui.debtView==='list'&&!isView())renderDebtsList();
}

const MN=d=>d.toLocaleDateString('id-ID',{month:'long',year:'numeric'});
const nd=n=>new Date(n.c||vnow());
function navLabel(n){const d=nd(n);return n.m==='m'?MN(d):n.m==='d'?d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):String(d.getFullYear())}
function navIn(n,ts){const a=nd(n),b=new Date(ts);return n.m==='all'||(n.m==='y'?a.getFullYear()===b.getFullYear():n.m==='m'?a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth():dayKey(a)===dayKey(b))}
function navAhead(n){const d=nd(n),t=new Date(vnow());
  if(n.m==='m')return d.getFullYear()*12+d.getMonth()<t.getFullYear()*12+t.getMonth();
  if(n.m==='y')return d.getFullYear()<t.getFullYear();
  return dayKey(d)<dayKey(t)}
function navStep(k,dir){const n=ui[k],d=nd(n);
  if(n.m==='m'){d.setDate(1);d.setMonth(d.getMonth()+dir)}else if(n.m==='y')d.setFullYear(d.getFullYear()+dir);else d.setDate(d.getDate()+dir);
  n.c=d.getTime();renderTx()}
function navMode(k,m){ui[k].m=m;ui[k].c=0;renderTx()}
function navHtml(k,modes){
  const n=ui[k],ok=navAhead(n);
  return (modes?`<select class="inp" style="width:auto" onchange="navMode('${k}',this.value)">${[['m','Bulanan'],['d','Harian'],['y','Tahunan'],['all','Semua waktu']].map(o=>`<option value="${o[0]}"${n.m===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>`:'')+(n.m==='all'?'':`<button class="btn" onclick="navStep('${k}',-1)" aria-label="Sebelumnya">‹</button><b class="flex-1 text-center text-sm">${navLabel(n)}</b><button class="btn" ${ok?'':'disabled'} onclick="navStep('${k}',1)" aria-label="Berikutnya">›</button>`);
}
function cleanupTxReveal(){
  if(ui.txIO){try{ui.txIO.disconnect()}catch(e){}ui.txIO=null}
  if(ui.txMoreIO){try{ui.txMoreIO.disconnect()}catch(e){}ui.txMoreIO=null}
  if(ui.txScrollFn){window.removeEventListener('scroll',ui.txScrollFn);ui.txScrollFn=null}
  clearTimeout(ui.txQueueT);ui.txQueueT=null;
  ui.txQueue=[];
}
function flushTxQueue(){
  if(!ui.txQueue.length){ui.txQueueT=null;return}
  const el=ui.txQueue.shift();
  if(el&&el.isConnected&&!el.classList.contains('tx-show')){
    el.classList.add('tx-show');
    if(!ui.txRevealed){
      ui.txRevealed=true;
      const cue=$('txCue'),sub=$('txSub');
      if(cue)cue.classList.add('hidden');
      if(sub&&ui.txRows.length)sub.textContent=`${ui.txRows.length} transaksi pada periode ini`;
    }
  }
  ui.txQueueT=ui.txQueue.length?setTimeout(flushTxQueue,65):null;
}
function queueTxShow(el){
  if(!el||el.classList.contains('tx-show')||el.dataset.txq)return;
  el.dataset.txq='1';
  ui.txQueue.push(el);
  if(!ui.txQueueT)ui.txQueueT=setTimeout(flushTxQueue,25);
}
function txRowHtml(h,isAll){
  const isB=h.type==='bunga',isS=h.type==='setor',isT=h.type==='tarik',tr=h.type==='transfer',outF=hOut(h);
  const lab=isB?'Imbal harian':isS?'Setoran':isT?'Penarikan':hLab(h);
  const title=isAll?`${lab} · ${esc(h.name)}`:lab;
  const rowCls=isB?'tx-bunga':isS?'tx-setor':tr?'tx-trf':'tx-tarik';
  const tagHtml=isB?'<span class="tx-tag tx-tag-b">Imbal</span>':isS?'<span class="tx-tag tx-tag-s">Setor</span>':tr?'<span class="tx-tag tx-tag-x">Trf</span>':'<span class="tx-tag tx-tag-t">Tarik</span>';
  const amtCol=isB?'var(--am)':tr?'var(--pri2)':outF?'var(--bad)':'var(--ok)';
  return `<div class="row tx-item ${rowCls} p-3 flex justify-between items-center gap-3" style="cursor:pointer" onclick="receipt(${S.hist.indexOf(h)})"><div class="min-w-0"><p class="font-bold text-sm truncate">${tagHtml}${title}</p><p class="text-xs mu mt-0.5">${timeStr(h.ts)}</p>${h.note?`<p class="text-xs mu truncate">“${esc(h.note)}”</p>`:''}</div><b class="num text-sm whitespace-nowrap" style="color:${amtCol}">${outF?'-':'+'}${isB?rpSm(h.amt,2):rp(h.amt)}</b></div>`;
}
function appendTxChunk(){
  const listEl=$('fList');
  if(!listEl||ui.txRendered>=ui.txRows.length)return;
  const oldSent=$('txSent');if(oldSent)oldSent.remove();
  const isAll=ui.tp==='all';
  const end=Math.min(ui.txRows.length,ui.txRendered+24);
  let lastDay=ui.txLastDay||'';
  let html='';
  for(let i=ui.txRendered;i<end;i++){
    const h=ui.txRows[i],k=dayKey(h.ts);
    if(k!==lastDay){html+=`<div class="dh tx-dh">${dayLabel(h.ts)}</div>`;lastDay=k}
    html+=txRowHtml(h,isAll);
  }
  ui.txRendered=end;
  ui.txLastDay=lastDay;
  const wrap=document.createElement('div');
  wrap.innerHTML=html;
  const added=[];
  while(wrap.firstChild){
    const n=wrap.firstChild;
    listEl.appendChild(n);
    added.push(n);
  }
  if(ui.txRendered<ui.txRows.length){
    const sent=document.createElement('div');
    sent.id='txSent';
    sent.className='tx-sent';
    sent.textContent='Gulir untuk memuat transaksi berikutnya…';
    listEl.appendChild(sent);
    if(ui.txMoreIO)ui.txMoreIO.observe(sent);
  }
  if(ui.txIO&&ui.txStarted){
    added.forEach(n=>ui.txIO.observe(n));
  }
}
function hideTxRows(){
  clearTimeout(ui.txQueueT);ui.txQueueT=null;ui.txQueue=[];
  const listEl=$('fList'),cue=$('txCue'),sub=$('txSub');
  if(listEl){
    listEl.querySelectorAll('.tx-dh,.tx-item').forEach(n=>{n.classList.remove('tx-show');delete n.dataset.txq});
  }
  ui.txRevealed=false;
  if(cue&&ui.txRows.length)cue.classList.remove('hidden');
  if(sub&&ui.txRows.length)sub.textContent=`${ui.txRows.length} transaksi · gulir untuk membuka`;
}
function setupTxReveal(){
  cleanupTxReveal();
  const listEl=$('fList'),sec=$('txSec');
  if(!listEl||!sec||!ui.txRows.length||ui.v!==2)return;
  const startObserving=()=>{
    if(ui.txStarted)return;
    ui.txStarted=true;
    const nodes=listEl.querySelectorAll('.tx-dh,.tx-item');
    if(typeof IntersectionObserver==='function'){
      ui.txIO=new IntersectionObserver(entries=>{
        entries.sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
        entries.forEach(en=>{
          if(en.isIntersecting){
            queueTxShow(en.target);
          }else{
            en.target.classList.remove('tx-show');
            delete en.target.dataset.txq;
          }
        });
      },{rootMargin:'-15px 0px -30px 0px',threshold:0.04});
      nodes.forEach(n=>ui.txIO.observe(n));
      ui.txMoreIO=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting))appendTxChunk();
      },{rootMargin:'120px 0px'});
      const sent=$('txSent');if(sent)ui.txMoreIO.observe(sent);
    }else{
      nodes.forEach(n=>queueTxShow(n));
    }
  };
  const stopObserving=()=>{
    if(!ui.txStarted)return;
    ui.txStarted=false;
    if(ui.txIO){try{ui.txIO.disconnect()}catch(e){}ui.txIO=null}
    if(ui.txMoreIO){try{ui.txMoreIO.disconnect()}catch(e){}ui.txMoreIO=null}
    hideTxRows();
  };
  const checkScroll=()=>{
    if(ui.v!==2)return;
    const rect=sec.getBoundingClientRect();
    const canScroll=document.documentElement.scrollHeight>window.innerHeight+40;
    const scrolled=!canScroll||window.scrollY>20;
    const inArea=rect.top<window.innerHeight-65&&rect.bottom>75;
    if(scrolled&&inArea){
      if(!ui.txStarted)startObserving();
      const sent=$('txSent');
      if(sent&&sent.getBoundingClientRect().top<window.innerHeight+100)appendTxChunk();
    }else{
      if(ui.txStarted)stopObserving();
    }
  };
  const cue=$('txCue');
  if(cue){cue.style.cursor='pointer';cue.onclick=()=>{if(!ui.txStarted)startObserving()}}
  ui.txScrollFn=checkScroll;
  window.addEventListener('scroll',checkScroll,{passive:true});
  checkScroll();
}
function setTxView(v){
  ui.txView=v==='cal'?'cal':'list';
  if(ui.txView==='cal'&&ui.n2.m!=='m'){ui.n2.m='m';ui.n2.c=0}
  renderTx();
}
function pickCalDay(dk){ui.calSel=ui.calSel===dk?'':dk;renderTx()}
function renderTxCalendar(rows){
  const calEl=$('txCal'),sub=$('txSub');if(!calEl)return;
  const d=nd(ui.n2),y=d.getFullYear(),m=d.getMonth();
  const firstDow=(new Date(y,m,1).getDay()+6)%7; // Senin=0
  const dim=new Date(y,m+1,0).getDate();
  const td=dayKey(vnow());
  const byDay={};
  rows.forEach(h=>{
    const x=new Date(h.ts);
    if(x.getFullYear()!==y||x.getMonth()!==m)return;
    const k=dayKey(h.ts);
    if(!byDay[k])byDay[k]={inAmt:0,bungaAmt:0,outAmt:0,items:[]};
    if(h.type==='setor')byDay[k].inAmt+=h.amt||0;
    else if(h.type==='bunga')byDay[k].bungaAmt+=h.amt||0;
    else if(h.type==='tarik')byDay[k].outAmt+=h.amt||0;
    byDay[k].items.push(h);
  });
  const dueByDay={};
  if(!isView()&&Array.isArray(S.debts)){
    S.debts.filter(x=>x.status!=='paid'&&isYmd(x.due)).forEach(x=>{
      if(x.due.startsWith(y+'-'+p2(m+1)+'-')){
        if(!dueByDay[x.due])dueByDay[x.due]=[];
        dueByDay[x.due].push(x);
      }
    });
  }
  const cells=[];
  for(let i=0;i<firstDow;i++)cells.push('<div class="cal-cell empty"></div>');
  for(let day=1;day<=dim;day++){
    const dk=`${y}-${p2(m+1)}-${p2(day)}`;
    const info=byDay[dk],dues=dueByDay[dk];
    const isSel=ui.calSel===dk,isTd=dk===td;
    const dotsHtml=(info&&info.inAmt>0?'<i class="cal-dot-in" title="Setoran"></i>':'')
      +(info&&info.bungaAmt>0?'<i class="cal-dot-int" title="Imbal Harian"></i>':'')
      +(info&&info.outAmt>0?'<i class="cal-dot-out" title="Penarikan"></i>':'')
      +(dues&&dues.length?'<span class="cal-dot-due" title="Jatuh Tempo">!</span>':'');
    cells.push(`<button type="button" class="cal-cell${isTd?' today':''}${isSel?' sel':''}" onclick="pickCalDay('${dk}')"><span class="num">${day}</span><span class="cal-dots">${dotsHtml}</span></button>`);
  }
  const selDk=ui.calSel&&ui.calSel.startsWith(`${y}-${p2(m+1)}-`)?ui.calSel:'';
  let detailHtml='<p class="text-[11px] mu text-center">Ketuk tanggal pada kalender untuk melihat rincian mutasi &amp; jatuh tempo.</p>';
  if(selDk){
    const info=byDay[selDk],dues=dueByDay[selDk]||[];
    const txHtml=info&&info.items.length
      ?info.items.map(h=>{const outF=hOut(h),isB=h.type==='bunga',tr=h.type==='transfer',col=isB?'var(--am)':tr?'var(--pri2)':outF?'var(--bad)':'var(--ok)';return `<p class="flex justify-between gap-2 text-xs py-1 border-t" style="border-color:var(--ln)"><span class="truncate">${isB?'<span class="tx-tag tx-tag-b">Imbal</span>':h.type==='setor'?'<span class="tx-tag tx-tag-s">Setor</span>':''}${hLab(h)} · <b>${esc(h.name)}</b></span><b class="num whitespace-nowrap" style="color:${col}">${outF?'-':'+'}${isB?rpSm(h.amt,2):rp(h.amt)}</b></p>`}).join('')
      :'<p class="text-xs mu">Tidak ada transaksi tabungan pada tanggal ini.</p>';
    const dueHtml=dues.length
      ?dues.map(x=>`<p class="flex justify-between gap-2 text-xs py-1 border-t" style="border-color:var(--ln)"><span style="color:${x.type==='hutang'?'var(--bad)':'var(--info)'}"><b>! ${x.type==='hutang'?'Hutang':'Piutang'}:</b> ${esc(x.name)}</span><b class="num">${rp(debtRem(x))}</b></p>`).join('')
      :'';
    detailHtml=`<div class="cal-day-box space-y-1"><p class="text-xs font-extrabold">${esc(fmtYmdLong(selDk))}</p>${txHtml}${dueHtml}</div>`;
  }
  calEl.innerHTML=`<div class="flex flex-wrap items-center justify-between gap-2 text-[10px] mu">
      <span><i class="cal-dot-in mr-1"></i>Setoran · <i class="cal-dot-int mx-1"></i>Imbal · <i class="cal-dot-out mx-1"></i>Penarikan · <b style="color:var(--am)">!</b> Jatuh tempo</span>
      <span class="font-bold">${esc(MN(d))}</span>
    </div>
    <div class="cal-head"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div>
    <div class="cal-grid">${cells.join('')}</div>
    ${detailHtml}`;
  if(sub)sub.textContent=`Kalender ${MN(d)} · ketuk tanggal untuk rincian`;
}
function renderTx(){
  cleanupTxReveal();
  ui.txRows=[];ui.txRendered=0;ui.txLastDay='';ui.txRevealed=false;ui.txStarted=false;
  if(ui.tp!=='all'&&!S.pk.some(p=>p.id===ui.tp))ui.tp='all';
  $('tSel').innerHTML=S.pk.length?'<option value="all">Semua penabung</option>'+S.pk.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join(''):'<option value="all">Belum ada</option>';
  $('tSel').value=S.pk.length?String(ui.tp):'all';
  const isAll=ui.tp==='all';
  const rows=isAll?S.hist:S.hist.filter(h=>h.pid===ui.tp);
  const isCal=ui.txView==='cal';
  const tL=$('txTabList'),tC=$('txTabCal'),listEl=$('fList'),calEl=$('txCal'),cue=$('txCue'),sub=$('txSub');
  if(tL)tL.classList.toggle('on',!isCal);
  if(tC)tC.classList.toggle('on',isCal);
  if(listEl)listEl.classList.toggle('hidden',isCal);
  if(calEl)calEl.classList.toggle('hidden',!isCal);
  if(isCal){
    if(cue)cue.classList.add('hidden');
    if(ui.n2.m!=='m')ui.n2.m='m';
    $('nf').innerHTML=navHtml('n2',false);
    renderTxCalendar(rows);
    return;
  }
  $('nf').innerHTML=navHtml('n2',true);
  const shown=rows.filter(h=>navIn(ui.n2,h.ts)).sort((a,b)=>b.ts-a.ts).slice(0,400);
  if(!S.pk.length){
    if(cue)cue.classList.add('hidden');
    if(sub)sub.textContent='Belum ada tabungan';
    listEl.innerHTML=`<p class="p-4 mu text-sm">${isView()?'Belum ada tabungan pada data ini.':'Tambahkan tabungan dulu di menu Ringkasan atau Kantong.'}</p>`;
    return;
  }
  if(!shown.length){
    if(cue)cue.classList.add('hidden');
    if(sub)sub.textContent='0 transaksi pada periode ini';
    listEl.innerHTML='<p class="p-4 mu text-sm">Belum ada transaksi pada periode ini.</p>';
    return;
  }
  ui.txRows=shown;
  listEl.innerHTML='';
  appendTxChunk();
  if(cue){cue.classList.remove('hidden');cue.onclick=()=>{if(!ui.txStarted){ui.txStarted=false;setupTxReveal();const nodes=listEl.querySelectorAll('.tx-dh,.tx-item');nodes.forEach(n=>queueTxShow(n))}}}
  if(sub)sub.textContent=`${shown.length} transaksi · gulir untuk membuka`;
  if(ui.v===2)setupTxReveal();
}
const FIN_PERS=[['1m','Bulan ini'],['3m','3 Bulan'],['6m','6 Bulan'],['1y','1 Tahun'],['all','Semua']];
function setFinPer(k){ui.fPer=k;ui.chSel=null;renderFin()}
function finPerStart(k){
  const n=new Date(vnow());
  if(k==='1m')return new Date(n.getFullYear(),n.getMonth(),1,0,0,0,0).getTime();
  if(k==='3m')return new Date(n.getFullYear(),n.getMonth()-2,1,0,0,0,0).getTime();
  if(k==='6m')return new Date(n.getFullYear(),n.getMonth()-5,1,0,0,0,0).getTime();
  if(k==='1y')return new Date(n.getFullYear()-1,n.getMonth()+1,1,0,0,0,0).getTime();
  return 0;
}
function hNetAmt(h){return h.type==='bunga'?(h.n!=null?h.n:(h.amt||0)):(h.amt||0)}
function renderHealth(rows,isAll,inn,out,allScopeRows){
  const el=$('fh');if(!el)return;
  const scopePks=isAll?S.pk:S.pk.filter(p=>p.id===ui.fp);
  const scopeName=isAll?'Semua penabung':(scopePks[0]?scopePks[0].name:'');
  const full=allScopeRows||rows;
  const hasActivity=full.some(h=>h.type==='setor'||h.type==='tarik'||h.type==='bunga'||(!isAll&&h.type==='transfer'));
  if(!scopePks.length||!hasActivity){
    el.innerHTML=`<div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2"><span style="color:var(--pri)">${ic('heart',17)}</span><b class="text-sm">Kesehatan finansial</b></div>
      <span class="pill" style="background:var(--in);color:var(--mu)">Belum ada data</span>
    </div>
    <p class="text-xs mu mt-2">Penilaian otomatis akan muncul setelah ada transaksi setoran, imbal hasil, atau penarikan${scopeName?' pada '+esc(scopeName):''}.</p>`;
    return;
  }
  const saveRatio=inn>1e-9?Math.max(0,Math.min(1,(inn-out)/inn)):(out>1e-9?0:1);
  const sRatio=saveRatio*35;
  const st=isAll?streakDays():pocketStreakDays(ui.fp,full);
  const sStreak=Math.min(1,st/30)*20;
  const now=new Date(vnow()),mSet=new Set();
  for(let i=0;i<3;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);mSet.add(d.getFullYear()+'-'+p2(d.getMonth()+1))}
  const hitM=new Set();
  full.forEach(h=>{if(h.type==='setor'){const k=dayKey(h.ts).slice(0,7);if(mSet.has(k))hitM.add(k)}});
  const actM=hitM.size,sCons=(actM/3)*25;
  const withGoal=scopePks.filter(p=>p.goal>0);
  const lockedCnt=scopePks.filter(p=>isTimeLocked(p)).length;
  const totBal=scopePks.reduce((a,p)=>a+(p.bal||0),0);
  let sGoal=0,goalLabel='',goalVal='';
  if(withGoal.length){
    const avgG=withGoal.reduce((a,p)=>a+Math.min(1,(p.bal||0)/p.goal),0)/withGoal.length;
    sGoal=Math.min(20,avgG*17+(lockedCnt>0?3:0));goalLabel='Rata-rata target';goalVal=Math.round(avgG*100)+'%';
  }else{
    sGoal=Math.min(20,(totBal>0?(8+Math.min(1,totBal/300000)*9):0)+(lockedCnt>0?3:0));
    goalLabel='Target saldo';goalVal=lockedCnt>0?lockedCnt+' terkunci':'Belum diatur';
  }
  const score=Math.max(0,Math.min(100,Math.round(sRatio+sStreak+sCons+sGoal)));
  const stInfo=score>=85?['Sangat Sehat','var(--ok)','rgba(52,211,153,.15)']
    :score>=70?['Sehat','var(--ok)','rgba(52,211,153,.15)']
    :score>=50?['Cukup Sehat','var(--am)','rgba(251,191,36,.15)']
    :score>=30?['Perlu Perhatian','var(--am)','rgba(251,191,36,.15)']
    :['Kurang Sehat','var(--bad)','rgba(248,113,113,.16)'];
  const parts=[
    {p:sRatio/35,tip:'Pengeluaran cukup tinggi dibanding pemasukan pada periode ini. Kurangi penarikan agar saldo bertumbuh.'},
    {p:sCons/25,tip:'Usahakan menyetor rutin setiap bulan dalam 3 bulan terakhir untuk menjaga konsistensi.'},
    {p:sStreak/20,tip:'Baru saja ada penarikan. Tahan penarikan minimal 30 hari agar skor disiplin meningkat.'},
    {p:withGoal.length?sGoal/20:0.4,tip:withGoal.length?'Terus tambah setoran agar target saldo & milestone lebih cepat tercapai.':'Atur target saldo atau kunci dana berjangka agar progres lebih terukur.'}
  ].sort((a,b)=>a.p-b.p);
  const advice=score>=85?'Pola menabung sangat kuat! Rasio simpanan, konsistensi 3 bulan, dan disiplin sudah terjaga.':parts[0].tip;
  const R=26,C=2*Math.PI*R,dash=(score/100)*C;
  el.innerHTML=`<div class="flex items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2 min-w-0"><span style="color:var(--pri);flex:none">${ic('heart',17)}</span><div class="min-w-0"><b class="text-sm block">Kesehatan finansial</b><span class="text-[11px] mu truncate block">${esc(scopeName)}</span></div></div>
      <span class="pill" style="background:${stInfo[2]};color:${stInfo[1]}">${stInfo[0]}</span>
    </div>
    <div class="flex items-center gap-4">
      <svg viewBox="0 0 64 64" style="width:68px;height:68px;flex:none" role="img" aria-label="Skor kesehatan finansial ${score} dari 100">
        <circle cx="32" cy="32" r="${R}" fill="none" style="stroke:var(--in)" stroke-width="7"/>
        <circle cx="32" cy="32" r="${R}" fill="none" style="stroke:${stInfo[1]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 32 32)"/>
        <text x="32" y="36" text-anchor="middle" font-size="15" font-weight="800" style="fill:var(--tx)">${score}</text>
      </svg>
      <div class="flex-1 min-w-0">
        <p class="text-xs font-bold">Skor <span class="num">${score}/100</span></p>
        <div class="pg mt-1.5"><i style="width:${score}%;background:${stInfo[1]}"></i></div>
        <p class="text-xs mu mt-1.5 leading-relaxed">${advice}</p>
      </div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
      <div class="tile" style="padding:.52rem .62rem"><p class="text-[10px] mu">Rasio menabung</p><p class="num text-sm mt-0.5">${Math.round(saveRatio*100)}%</p></div>
      <div class="tile" style="padding:.52rem .62rem"><p class="text-[10px] mu">Tanpa penarikan</p><p class="num text-sm mt-0.5">${st} hari</p></div>
      <div class="tile" style="padding:.52rem .62rem"><p class="text-[10px] mu">Aktif setor (3 bln)</p><p class="num text-sm mt-0.5">${actM}/3 bln</p></div>
      <div class="tile" style="padding:.52rem .62rem"><p class="text-[10px] mu">${goalLabel}</p><p class="num text-sm mt-0.5">${goalVal}</p></div>
    </div>`;
}
function renderFin(){
  if(ui.fp!=='all'&&!S.pk.some(p=>p.id===ui.fp))ui.fp='all';
  $('fSel').innerHTML=S.pk.length?'<option value="all">Semua penabung</option>'+S.pk.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join(''):'<option value="all">Belum ada</option>';
  $('fSel').value=S.pk.length?String(ui.fp):'all';
  const perEl=$('fPer');
  if(perEl)perEl.innerHTML=FIN_PERS.map(o=>`<button type="button" class="an-pill${ui.fPer===o[0]?' on':''}" onclick="setFinPer('${o[0]}')">${o[1]}</button>`).join('');
  const isAll=ui.fp==='all';
  const allScopeRows=isAll?S.hist:S.hist.filter(h=>h.pid===ui.fp);
  const startTs=finPerStart(ui.fPer||'all');
  const rows=startTs>0?allScopeRows.filter(h=>h.ts>=startTs):allScopeRows;
  let sS=0,sB=0,sBGross=0,sBFee=0,sTrIn=0,sTrOut=0,sTarik=0,depCnt=0;
  rows.forEach(h=>{
    if(h.type==='setor'){sS+=h.amt||0;depCnt++}
    else if(h.type==='bunga'){sB+=hNetAmt(h);sBGross+=h.g!=null?h.g:(h.amt||0);sBFee+=h.t||0}
    else if(h.type==='tarik'){sTarik+=h.amt||0}
    else if(!isAll&&h.type==='transfer'){if(h.dir==='in')sTrIn+=h.amt||0;else if(h.dir==='out')sTrOut+=h.amt||0}
  });
  const inn=cleanZero(sS+sB+sTrIn),out=cleanZero(sTarik+sTrOut),net=cleanZero(inn-out);
  $('fIn').textContent=rp(inn);$('fOut').textContent=rp(out);$('fNet').textContent=rp(net);
  $('fNet').style.color=net>1e-9?'var(--ok)':net<-1e-9?'var(--bad)':'var(--tx)';

  const nowD=new Date(vnow()),mCurY=nowD.getFullYear(),mCurM=nowD.getMonth();
  const prevD=new Date(mCurY,mCurM-1,1),mPrvY=prevD.getFullYear(),mPrvM=prevD.getMonth();
  let curMIn=0,prvMIn=0;
  allScopeRows.forEach(h=>{
    const d=new Date(h.ts),y=d.getFullYear(),m=d.getMonth();
    const isIn=h.type==='setor'||h.type==='bunga'||(!isAll&&h.type==='transfer'&&h.dir==='in');
    if(!isIn)return;
    const v=hNetAmt(h);
    if(y===mCurY&&m===mCurM)curMIn+=v;
    else if(y===mPrvY&&m===mPrvM)prvMIn+=v;
  });
  let momTxt='Baru mulai',momCls='eq';
  if(prvMIn>1e-9){
    const dp=(curMIn-prvMIn)/prvMIn*100;
    momTxt=(dp>=0?'+':'')+dp.toFixed(0)+'% vs bln lalu';
    momCls=dp>0.5?'up':dp<-0.5?'dn':'eq';
  }else if(curMIn>1e-9){momTxt='Aktif bln ini';momCls='up'}

  const savePct=inn>1e-9?Math.max(0,Math.min(100,(inn-out)/inn*100)):0;
  const avgDep=depCnt>0?sS/depCnt:0;
  const fSub=$('fSub');
  const perLbl=(FIN_PERS.find(x=>x[0]===(ui.fPer||'all'))||['','Semua'])[1];
  if(fSub)fSub.textContent=`Periode: ${perLbl} · ${isAll?'transfer antar kantong tidak digandakan':'termasuk transfer masuk/keluar'}`;
  const metaEl=$('fMeta');
  if(metaEl){
    metaEl.innerHTML=`
      <div class="tile"><p class="text-[10px] mu">Rasio Menabung</p><p class="num text-sm mt-0.5" style="color:${savePct>=50?'var(--ok)':savePct>=20?'var(--am)':'var(--bad)'}">${savePct.toFixed(1).replace('.',',')}%</p><p class="text-[10px] mu mt-0.5">${rows.length} transaksi</p></div>
      <div class="tile"><p class="text-[10px] mu">Imbal Bersih (${esc(perLbl)})</p><p class="num text-sm mt-0.5" style="color:var(--ok)">+${rpSm(sB,2)}</p><p class="text-[10px] mu mt-0.5 num">Fee ${rpSm(sBFee,2)}</p></div>
      <div class="tile"><p class="text-[10px] mu">Tren Bulan Ini</p><p class="num text-sm mt-0.5">${rp(curMIn,0)}</p><span class="an-delta ${momCls}">${momTxt}</span></div>
      <div class="tile"><p class="text-[10px] mu">Rata-rata Setor</p><p class="num text-sm mt-0.5">${rp(avgDep,0)}</p><p class="text-[10px] mu mt-0.5 num">${depCnt}× setoran</p></div>`;
  }

  renderHealth(rows,isAll,inn,out,allScopeRows);
  chart(allScopeRows,isAll);
  const rkItems=rows.map(h=>{
    if(h.type==='transfer'){
      if(isAll)return null;
      return{ts:h.ts,k:h.dir==='in'?'trIn':'trOut',a:h.amt||0};
    }
    return{ts:h.ts,k:h.type,a:hNetAmt(h)};
  }).filter(Boolean);
  const rkCols=isAll
    ?[['setor','Setoran'],['bunga','Imbal bersih'],['tarik','Penarikan']]
    :[['setor','Setoran'],['bunga','Imbal bersih'],['trIn','Trf Masuk'],['tarik','Penarikan'],['trOut','Trf Keluar']];
  rekap('rk2',rkItems,rkCols,'Bersih',v=>(v.setor||0)+(v.bunga||0)+(v.trIn||0)-(v.tarik||0)-(v.trOut||0),ui.r2,'setR2');
}

const hLab=h=>h.type==='bunga'?'Bunga cair harian':h.type==='setor'?'Setor':h.type==='tarik'?'Tarik':(h.dir==='out'?'Transfer ke ':'Transfer dari ')+esc(h.other||'');
const hOut=h=>h.type==='tarik'||(h.type==='transfer'&&h.dir==='out');
const goalHtml=p=>{
  if(!p.goal)return'';
  const pc=Math.min(100,p.bal/p.goal*100);
  const wish=p.wish?`<p class="text-[11px] font-bold mb-1 truncate" style="color:var(--pri)">✨ Impian: ${esc(p.wish)}</p>`:'';
  const dots=[25,50,75,100].map(m=>`<span class="ms-dot${pc+1e-9>=m?' hit':''}">${m}%</span>`).join('');
  return `<div class="ms-wrap">${wish}<div class="pg"><i style="width:${pc}%;background:${p.color||'#0f9d8a'}"></i></div><div class="ms-dots">${dots}</div><p class="text-[11px] mu mt-1">${pc.toFixed(0)}% dari ${rp(p.goal,0)}${p.bal>=p.goal?' · tercapai 🎉':''}</p></div>`;
};
function savePF(){try{localStorage.setItem('tabungan_pref',JSON.stringify(PF))}catch(e){}}
const isDark=()=>true;
function applyTheme(){const r=document.documentElement;r.setAttribute('data-theme','dark');if(PF.theme){delete PF.theme;savePF()}const tb=$('thBtn');if(tb)tb.classList.add('hidden');$('eye').innerHTML=ic(PF.hide?'eyeoff':'eye',18)}
function toggleTheme(){applyTheme()}
function togglePriv(){PF.hide=!PF.hide;savePF();applyTheme();clearPrintArea();render()}
function toast(m,dur=2400){const t=$('toast');t.textContent=m;t.classList.add('on');ui.toastUntil=Date.now()+dur;clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),dur)}
function clearBadgeToast(){ui.badgeQ=[];clearTimeout(ui.badgeT);ui.badgeT=null}
function queueBadgeToast(items){
  if(!items||!items.length)return;
  ui.badgeQ=ui.badgeQ||[];
  items.forEach(x=>{if(!ui.badgeQ.some(y=>y.pid===x.pid&&y.id===x.id))ui.badgeQ.push(x)});
  clearTimeout(ui.badgeT);
  const show=()=>{
    const list=ui.badgeQ.splice(0);if(!list.length)return;
    const multiPk=new Set(list.map(x=>x.pid)).size>1;
    const names=list.map(x=>multiPk?`${x.name} (${x.pname})`:x.name).join(', ');
    toast(`${list.length} lencana baru: ${names}`,3600);
  };
  ui.badgeT=setTimeout(()=>{
    if((ui.toastUntil||0)>Date.now())ui.badgeT=setTimeout(show,1100);
    else show();
  },0);
}
const dots=s=>{const[a,b]=String(s).split(',');const f=a.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return b!=null?f+','+b:f};
function fmtIn(el){
  if(isRound()){el.value=dots(el.value.replace(/\D/g,''));delete el.dataset.v;return}
  const v=el.value.replace(/[^\d,]/g,''),[a,...r]=v.split(',');
  el.value=r.length?dots(a)+','+r.join('').slice(0,4):dots(a);delete el.dataset.v;
}
const numOf=id=>{const e=$(id);return e.dataset.v?+e.dataset.v:parseFloat(e.value.replace(/\./g,'').replace(',','.'))};
const isAllPicked=id=>!!($(id)&&$(id).dataset.v);
function amtBlock(id,all){
  const im=isRound()?'numeric':'decimal';
  return `<label class="block text-sm"><span class="mu">Jumlah (Rp)</span><input id="${id}" class="inp mt-1" inputmode="${im}" placeholder="10.000" oninput="fmtIn(this)"></label><div class="flex flex-wrap gap-2">${[10000,50000,100000].map(n=>`<button type="button" class="chip" onclick="addAmt('${id}',${n})">+${n/1000}rb</button>`).join('')}${all!=null?`<button type="button" class="chip" onclick="allAmt('${id}'${typeof all==='number'?','+all:''})">Semua</button>`:''}</div>`;
}
function addAmt(id,n){const e=$(id);const base=isRound()?Math.round(numOf(id)||0):(numOf(id)||0);e.value=String(base+n).replace('.',',');fmtIn(e)}
function allAmt(id,v){
  if(v==null)v=getP(+$('tF').value).bal;
  const e=$(id);e.dataset.v=v;
  e.value=isRound()?(v>0&&v<0.5?dots(v.toFixed(4).replace('.',',')):dots(String(Math.round(v)))):dots(v.toFixed(v>0&&v<1?4:2).replace('.',','));
}
const ICONS=['🌱','🏠','💻','✈️','🎓','🏍️','🛒','💍'],COLS=['#0f9d8a','#1769c4','#e0803a','#c2478f','#7a5af8','#3d9a3d'];
function pick(id,b){document.querySelectorAll('#'+id+'>button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel')}
const pv=id=>{const b=document.querySelector('#'+id+' .sel');return b?b.dataset.v:null};

function syncPinBox(){const b=$('fPinBox'),m=$('fPinMode');if(b&&m)b.classList.toggle('hidden',m.value!=='custom')}
function pocketForm(p){
  const ic0=p?p.icon||ICONS[0]:ICONS[0],co=p?p.color||COLS[0]:COLS[0];
  const pm=p&&p.pinMode?p.pinMode:'global',gOn=!!(S.sec&&S.sec.wdPinAll&&hasMgrPin()),hasC=!!(p&&p.pinHash);
  const opts=gOn
    ?[['global','PIN Pengelola (ikut global)'],['custom','PIN khusus kantong ini'],['off','Tanpa PIN (kecualikan dari global)']]
    :[['global','Nonaktif (ikut global)'],['mgr','Pakai PIN Pengelola'],['custom','PIN khusus kantong ini'],...(pm==='off'?[['off','Tanpa PIN']]:[])];
  const fq=p&&p.freq?p.freq:'d';
  return fld('fName','Nama tabungan',p?p.name:'','placeholder="mis. Tabungan Adik A"')+
    fld('fGoal','Target saldo Rp (opsional)',p&&p.goal?dots(String(Math.round(p.goal))):'','inputmode="numeric" placeholder="mis. 1.000.000" oninput="this.value=dots(this.value.replace(/\\D/g,\'\'))"')+
    fld('fWish','Impian / Wishlist target (opsional)',p&&p.wish?p.wish:'','placeholder="mis. Beli Sepeda, Laptop Sekolah" maxlength="60"')+
    `<div class="grid grid-cols-2 gap-2">
      <label class="block text-sm"><span class="mu">Jadwal Komitmen</span>
        <select id="fFreq" class="inp mt-1 text-xs sm:text-sm">${[['d','Harian'],['w','Mingguan'],['m','Bulanan']].map(o=>`<option value="${o[0]}"${fq===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>
      </label>
      <label class="block text-sm"><span class="mu">Kunci Dana s.d. (+0,25%)</span>
        <input id="fLock" type="date" class="inp mt-1 text-xs sm:text-sm" value="${esc(p&&p.lockUntil?p.lockUntil:'')}">
      </label>
    </div>`+
    `<div><p class="text-sm mu mb-1">Ikon</p><div id="pIc" class="flex flex-wrap gap-2">${ICONS.map(i=>`<button type="button" class="chip${i===ic0?' sel':''}" data-v="${i}" onclick="pick('pIc',this)">${i}</button>`).join('')}</div></div>`+
    `<div><p class="text-sm mu mb-1">Warna</p><div id="pCo" class="flex gap-2">${COLS.map(c=>`<button type="button" class="sw${c===co?' sel':''}" style="background:${c}" data-v="${c}" onclick="pick('pCo',this)" aria-label="Warna"></button>`).join('')}</div></div>`+
    `<div class="pt-2 border-t space-y-2" style="border-color:var(--ln)">
      <label class="block text-sm"><span class="mu">PIN penarikan tabungan (opsional)</span>
        <select id="fPinMode" class="inp mt-1" onchange="syncPinBox()">${opts.map(o=>`<option value="${o[0]}"${pm===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>
      </label>
      <div id="fPinBox" class="space-y-2${pm==='custom'?'':' hidden'}">
        ${hasC?'<p class="text-xs mu">PIN khusus sudah aktif. Kosongkan kolom di bawah bila tidak ingin mengganti.</p>':''}
        ${pinField('fPin1',hasC?'PIN khusus baru (4–6 digit)':'Buat PIN khusus (4–6 digit)')}
        ${pinField('fPin2','Ulangi PIN khusus')}
      </div>
    </div>`;
}
function readForm(p){
  const n=$('fName').value.trim();if(!n)return{err:'Nama tabungan wajib diisi.'};
  const gRaw=$('fGoal').value.replace(/\./g,'').trim(),g=gRaw?parseInt(gRaw,10):null;
  const pm=$('fPinMode').value;let newPin=null;
  if(pm==='custom'){
    const p1=$('fPin1').value,p2v=$('fPin2').value,hasC=!!(p&&p.pinHash);
    if(!hasC||p1||p2v){
      if(!validPin(p1))return{err:'PIN khusus kantong harus 4–6 digit angka.'};
      if(p1!==p2v)return{err:'Konfirmasi PIN khusus tidak cocok.'};
      newPin=p1;
    }
  }
  const wish=($('fWish')?.value||'').trim(),freq=$('fFreq')?.value||'d',lockUntil=$('fLock')?.value||'';
  return{n,g:g>0?g:null,wish,freq,lockUntil:isYmd(lockUntil)?lockUntil:'',i:pv('pIc')||ICONS[0],c:pv('pCo')||COLS[0],pm,newPin};
}

function shortRp(n){
  if(PF.hide)return '•••';
  const cur=getCur(),raw=cur.c==='IDR'?n:(n/cur.r),v=Math.abs(raw),sg=raw<0?'-':'',pre=cur.c==='IDR'?'':cur.s;
  const f1=x=>x.toFixed(1).replace('.',',').replace(/,0$/,'');
  if(v>=1e9)return sg+pre+f1(v/1e9)+(cur.c==='IDR'?'M':'B');
  if(v>=1e6)return sg+pre+f1(v/1e6)+(cur.c==='IDR'?'jt':'M');
  if(v>=1e3)return sg+pre+f1(v/1e3)+(cur.c==='IDR'?'rb':'K');
  return sg+pre+(cur.d>0&&v<100?v.toFixed(Math.min(2,cur.d)).replace('.',','):Math.round(v).toLocaleString('id-ID'));
}
function pickTrend(i){ui.chSel=i;updateChartCursor(i)}
function panChart(dir){ui.chOff=Math.max(0,Math.min(60,(ui.chOff||0)+dir));ui.chSel=null;renderFin()}
function resetChartPan(){ui.chOff=0;ui.chSel=null;renderFin()}
function updateChartCursor(i){
  const cd=ui._chData;if(!cd||!cd.d.length)return;
  const idx=Math.max(0,Math.min(cd.d.length-1,i));
  ui.chSel=idx;
  const item=cd.d[idx],x=cd.xAt[idx],yA=cd.yA[idx],yB=cd.yB[idx];
  const ln=$('chCurLn'),rA=$('chRingA'),rB=$('chRingB'),foot=$('chFoot');
  if(ln){ln.setAttribute('x1',x.toFixed(1));ln.setAttribute('x2',x.toFixed(1));ln.style.opacity='.75'}
  if(rA){rA.setAttribute('cx',x.toFixed(1));rA.setAttribute('cy',yA.toFixed(1));rA.style.opacity='.28'}
  if(rB){rB.setAttribute('cx',x.toFixed(1));rB.setAttribute('cy',yB.toFixed(1));rB.style.opacity='.28'}
  if(foot){
    foot.innerHTML=`<b>📅 ${esc(item.fl)}</b><span class="num"><span style="color:var(--ok)">Masuk ${rp(item.a)}</span> · <span style="color:var(--bad)">Keluar ${rp(item.b)}</span> · <span style="color:var(--info)">Bersih ${rp(item.a-item.b)}</span></span>`;
  }
}
function bindChartScrub(){
  const el=$('chScrub');if(!el||!ui._chData)return;
  let down=false,startX=0,moved=false;
  const pick=cx=>{
    const rect=el.getBoundingClientRect();if(!rect.width)return;
    const padL=58/360,padR=16/360;
    const rel=((cx-rect.left)/rect.width-padL)/(1-padL-padR);
    const ratio=Math.max(0,Math.min(1,rel));
    const idx=Math.round(ratio*(ui._chData.d.length-1));
    updateChartCursor(idx);
  };
  el.onpointerdown=e=>{down=true;startX=e.clientX;moved=false;try{el.setPointerCapture(e.pointerId)}catch(_){}pick(e.clientX)};
  el.onpointermove=e=>{if(down){if(Math.abs(e.clientX-startX)>8)moved=true;pick(e.clientX)}else if(e.pointerType==='mouse')pick(e.clientX)};
  el.onpointerup=()=>{down=false};
  el.onpointercancel=()=>{down=false};
}
function smoothLinePath(pts){
  if(!pts.length)return '';
  if(pts.length===1)return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
    const cp1x=p1[0]+(p2[0]-p0[0])/6,cp1y=p1[1]+(p2[1]-p0[1])/6;
    const cp2x=p2[0]-(p3[0]-p1[0])/6,cp2y=p2[1]-(p3[1]-p1[1])/6;
    d+=` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
function chart(rows,isAll=true){
  const n=new Date(vnow()),offM=Math.max(0,ui.chOff||0),d=[];
  for(let i=5;i>=0;i--){
    const m=new Date(n.getFullYear(),n.getMonth()-i-offM,1);let a=0,b=0,bg=0;
    rows.forEach(h=>{
      const x=new Date(h.ts);
      if(x.getFullYear()!==m.getFullYear()||x.getMonth()!==m.getMonth())return;
      if(h.type==='tarik')b+=h.amt||0;
      else if(h.type==='setor')a+=h.amt||0;
      else if(h.type==='bunga'){const v=hNetAmt(h);a+=v;bg+=v}
      else if(!isAll&&h.type==='transfer'){if(h.dir==='in')a+=h.amt||0;else if(h.dir==='out')b+=h.amt||0}
    });
    d.push({l:m.toLocaleDateString('id-ID',{month:'short'}),fl:MN(m),a:cleanZero(a),b:cleanZero(b),bg:cleanZero(bg)});
  }
  const vals=d.flatMap(x=>[x.a,x.b]);
  const rawMax=Math.max(...vals),rawMin=Math.min(...vals);
  const hi=rawMax>0?rawMax:0;
  const lo=rawMax>0&&rawMin<rawMax?rawMin:0;
  const mid=(lo+hi)/2;
  const span=hi-lo;
  const W=360,padL=58,padR=16,topY=18,botY=118,midY=(topY+botY)/2,plotW=W-padL-padR;
  const xAt=i=>padL+(i*plotW/(d.length-1));
  const yAt=v=>span>0?Math.max(topY,Math.min(botY,botY-(v-lo)/span*(botY-topY))):botY;
  const guides=[
    {y:topY,lbl:'Tinggi',val:hi},
    {y:midY,lbl:'Sedang',val:mid},
    {y:botY,lbl:'Rendah',val:lo}
  ];
  const gHtml=guides.map(g=>`<line x1="${padL}" y1="${g.y}" x2="${W-padR}" y2="${g.y}" style="stroke:var(--ln)" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="${padL-6}" y="${g.y-1}" text-anchor="end" font-size="7.5" font-weight="700" style="fill:var(--mu)">${g.lbl}</text>
    <text x="${padL-6}" y="${g.y+7.5}" text-anchor="end" font-size="7.5" style="fill:var(--mu)">${hi>0?shortRp(g.val):'-'}</text>`).join('');
  const coordsA=d.map((x,i)=>[xAt(i),yAt(x.a)]);
  const coordsB=d.map((x,i)=>[xAt(i),yAt(x.b)]);
  const pathA=smoothLinePath(coordsA);
  const pathB=smoothLinePath(coordsB);
  const areaA=`${pathA} L${xAt(d.length-1).toFixed(1)},${botY} L${xAt(0).toFixed(1)},${botY} Z`;
  const areaB=`${pathB} L${xAt(d.length-1).toFixed(1)},${botY} L${xAt(0).toFixed(1)},${botY} Z`;
  const selI=typeof ui.chSel==='number'&&ui.chSel>=0&&ui.chSel<d.length?ui.chSel:(d.length-1);
  ui._chData={d,xAt:d.map((_,i)=>xAt(i)),yA:d.map(x=>yAt(x.a)),yB:d.map(x=>yAt(x.b))};
  const dotsA=d.map((x,i)=>`<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(x.a).toFixed(1)}" r="3.4" style="fill:var(--ok);stroke:var(--card)" stroke-width="1.6"><title>${x.fl} · Pemasukan ${rp(x.a)}</title></circle>`).join('');
  const dotsB=d.map((x,i)=>`<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(x.b).toFixed(1)}" r="3.4" style="fill:var(--bad);stroke:var(--card)" stroke-width="1.6"><title>${x.fl} · Pengeluaran ${rp(x.b)}</title></circle>`).join('');
  const xLbls=d.map((x,i)=>`<text x="${xAt(i).toFixed(1)}" y="139" text-anchor="middle" font-size="9.5" font-weight="${selI===i?800:600}" style="fill:${selI===i?'var(--tx)':'var(--mu)'}">${x.l}</text>`).join('');
  const curD=d[selI];
  $('ch').innerHTML=`<div class="flex justify-between items-center gap-2 mb-1.5">
      <b class="text-sm">Grafik Tren 6 Bulan</b>
      <span class="text-xs mu whitespace-nowrap"><span style="color:var(--ok)">●</span> Masuk <span style="color:var(--bad)" class="ml-1.5">●</span> Keluar</span>
    </div>
    <div id="chFoot" class="chart-tip"><b>📅 ${esc(curD.fl)}</b><span class="num"><span style="color:var(--ok)">Masuk ${rp(curD.a)}</span> · <span style="color:var(--bad)">Keluar ${rp(curD.b)}</span> · <span style="color:var(--info)">Bersih ${rp(curD.a-curD.b)}</span></span></div>
    <div id="chScrub" class="chart-scrub">
      <svg viewBox="0 0 ${W} 148" class="w-full" role="img" aria-label="Line Chart tren pemasukan dan pengeluaran 6 bulan">
        <defs>
          <linearGradient id="lcIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34D399" stop-opacity=".26"/><stop offset="100%" stop-color="#34D399" stop-opacity="0"/></linearGradient>
          <linearGradient id="lcOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F87171" stop-opacity=".18"/><stop offset="100%" stop-color="#F87171" stop-opacity="0"/></linearGradient>
        </defs>
        ${gHtml}
        <line id="chCurLn" x1="${xAt(selI).toFixed(1)}" y1="${topY}" x2="${xAt(selI).toFixed(1)}" y2="${botY}" style="stroke:var(--pri2);opacity:.65" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="${areaA}" fill="url(#lcIn)"/>
        <path d="${areaB}" fill="url(#lcOut)"/>
        <path d="${pathA}" fill="none" style="stroke:var(--ok)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${pathB}" fill="none" style="stroke:var(--bad)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle id="chRingA" cx="${xAt(selI).toFixed(1)}" cy="${yAt(curD.a).toFixed(1)}" r="8" style="fill:var(--ok);opacity:.26"/>
        <circle id="chRingB" cx="${xAt(selI).toFixed(1)}" cy="${yAt(curD.b).toFixed(1)}" r="8" style="fill:var(--bad);opacity:.26"/>
        ${dotsA}${dotsB}${xLbls}
      </svg>
    </div>
    <div class="chart-pan-bar">
      <button type="button" class="chart-pan-btn" onclick="panChart(1)">‹ Bulan Lalu</button>
      <span class="text-[10px] mu truncate">⇄ Geser grafik · ${esc(d[0].fl.split(' ')[0])}–${esc(d[d.length-1].fl)}</span>
      <div class="flex items-center gap-1 flex-none">
        ${offM>0?'<button type="button" class="chart-pan-btn" style="color:var(--pri2);border-color:var(--pri-bd)" onclick="resetChartPan()">Kini</button>':''}
        <button type="button" class="chart-pan-btn" ${offM>0?'':'disabled'} onclick="panChart(-1)">Baru ›</button>
      </div>
    </div>`;
  bindChartScrub();
}
function dl(name,txt,type){try{const url=URL.createObjectURL(new Blob([txt],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('File diunduh')}catch(e){toast('Unduhan tidak didukung di sini')}}
function dlJson(){PF.lastBackup=Date.now();savePF();dl('backup-tabungan-'+dayKey(vnow())+'.json',JSON.stringify(S),'application/json')}
function dlCsv(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',L=['Tanggal,Jam,Tabungan,Jenis,Jumlah,Bunga kotor,Pajak,Catatan'];
  S.hist.slice().sort((a,b)=>a.ts-b.ts).forEach(h=>L.push([dayKey(h.ts),timeStr(h.ts),h.name,h.type==='transfer'?'transfer '+(h.dir==='out'?'keluar':'masuk'):h.type,isRound()?Math.round(h.amt):h.amt,h.g!=null?(isRound()?Math.round(h.g):h.g):'',h.t!=null?(isRound()?Math.round(h.t):h.t):'',h.note||''].map(q).join(',')));
  dl('riwayat-tabungan-'+dayKey(vnow())+'.csv','\ufeff'+L.join('\n'),'text/csv')}
function upJson(el){if(isView()){el.value='';return}const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!d.set||!Array.isArray(d.pk)||!Array.isArray(d.hist))throw 0;const hadGame=hasValidGame(d);clearBadgeToast();S=Object.assign(def(),d);if(S.last==null)S.last=prevB(vnow());migrateAll(!hadGame);ui.mgrUnlocked=false;catchUp();evalAllBadges({silent:true,backfill:false});save();closeM();if(ui.v===4)enterTab(1);render();toast('Backup dipulihkan')}catch(e){toast('File backup tidak valid')}el.value=''};r.readAsText(f)}

const IC={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',chart:'<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.2-1"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',swap:'<path d="M17 4l4 4-4 4M21 8H7M7 20l-4-4 4-4M3 16h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',award:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',print:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',check:'<path d="M20 6 9 17l-5-5"/>',star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1-1.3-1.5-3-1.5s-3 .5-3 1.5 1.3 1.5 3 1.5 3 .5 3 1.5-1.3 1.5-3 1.5-3-.5-3-1.5"/>',back:'<path d="m15 18-6-6 6-6"/>',game:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M7 5.5v3M5.5 7h3M15.5 7h3M5.7 15.7l2.6 2.6M8.3 15.7l-2.6 2.6M15.5 16h3M15.5 18h3"/>',heart:'<path d="M3 12h4l2.5-7 5 14L17 12h4"/>',calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/><line x1="8" y1="19" x2="12" y2="19"/><line x1="16" y1="19" x2="16.01" y2="19"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',refresh:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',ledger:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',alert:'<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',bug:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',crown:'<path d="m2 7 4.41 4.41A2 2 0 0 0 7.83 12h8.34a2 2 0 0 0 1.42-.59L22 7l-2 11H4L2 7z"/><path d="M4 18h16v2H4z"/><path d="m12 4 2.5 5h-5L12 4z"/>'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const NAV=[['Ringkasan','home'],['Kantong','wallet'],['Analitik','chart'],['Pengelola','brief']];
function renderNav(){$('nav').innerHTML=NAV.map((x,i)=>{
  if(i===3&&isView())return'';
  const locked=i===3&&(!rateOn()||!ui.mgrUnlocked);
  return `<button type="button" onclick="go(${i+1})" class="nav-btn${ui.v===i+1?' active':''}" aria-current="${ui.v===i+1?'page':'false'}">${ic(locked?'lock':x[1])}<span>${x[0]}</span></button>`;
}).join('')}
const flat=(rows,fn)=>rows.map(fn).join('');
const rateOn=()=>S.set.rate>0||S.pk.some(p=>p.rate!=null&&p.rate>0);
const flow=pid=>{let i=0,o=0;S.hist.forEach(h=>{if(h.pid!==pid)return;if(h.type==='setor'||h.type==='bunga'||(h.type==='transfer'&&h.dir==='in'))i+=h.amt;else if(h.type==='tarik'||(h.type==='transfer'&&h.dir==='out'))o+=h.amt});return{i,o}};
const flowTiles=(i,o,sm)=>[['Masuk',i,'var(--ok)'],['Keluar',o,'var(--bad)'],['Bersih',i-o,'var(--tx)']].map(x=>`<div class="tile"${sm?' style="padding:.4rem"':''}><p class="${sm?'text-[10px]':'text-xs'} mu">${x[0]}</p><p class="num ${sm?'text-[11px]':'text-sm sm:text-lg'} mt-1 break-words" style="color:${x[2]}">${rp(x[1])}</p></div>`).join('');
const flowHtml=p=>{const f=flow(p.id);return `<div class="grid grid-cols-3 gap-1 mt-3">${flowTiles(f.i,f.o,1)}</div>`};

function renderExtra(){spark();renderIns();if(!isView())renderMgr();donut();
  let i=0,o=0;S.hist.forEach(h=>{if(h.type==='setor'||h.type==='bunga')i+=h.amt;else if(h.type==='tarik')o+=h.amt});
  $('pt').innerHTML=flowTiles(i,o,0).replace('>Masuk<','>Pemasukan<').replace('>Keluar<','>Pengeluaran<').replace('>Bersih<','>Kas Bersih<');
  renderNav();if(ui.v===4&&(!rateOn()||isView()))enterTab(1);
  const off=!rateOn();['dRate','dBadge','dIntC'].forEach(id=>$(id).classList.toggle('off-rate',off));
  $('dHint').textContent=off?(isView()?'Simulasi bunga saat ini 0%.':'Bunga 0% — aktifkan di Pengaturan jika ingin simulasi bunga.'):'';
  $('dRate').textContent='+'+rpSm(S.pk.reduce((a,p)=>a+calc(p).n,0),2)+' / hari'}

const SP_RANGES=[
  {k:'14d',short:'2M',label:'Tren 2 minggu lalu',days:14},
  {k:'30d',short:'1B',label:'Tren 1 bulan lalu',days:30},
  {k:'90d',short:'3B',label:'Tren 3 bulan lalu',days:90},
  {k:'180d',short:'6B',label:'Tren 6 bulan lalu',days:180},
  {k:'365d',short:'1T',label:'Tren 1 tahun lalu',days:365}
];
const SP_MORE=[
  {k:'7d',short:'7H',label:'Tren 7 hari lalu',days:7},
  {k:'730d',short:'2T',label:'Tren 2 tahun lalu',days:730},
  {k:'all',short:'Semua',label:'Tren semua waktu',days:0}
];
function setSparkRange(k){ui.spRange=k;ui.spOff=0;ui.spIdx=null;spark()}
function panSpark(dir){
  const rk=ui.spRange||'14d';
  const cfg=SP_RANGES.find(x=>x.k===rk)||SP_MORE.find(x=>x.k===rk)||SP_RANGES[0];
  if(!cfg.days){ui.spOff=0;spark();return}
  const step=Math.max(7,Math.round(cfg.days/2));
  ui.spOff=Math.max(0,Math.min(1825,(ui.spOff||0)+dir*step));
  ui.spIdx=null;spark();
}
function resetSparkPan(){ui.spOff=0;ui.spIdx=null;spark()}
function openSparkMore(){
  const cur=ui.spRange||'14d';
  modal('Rentang Riwayat Tren Lainnya',
    `<p class="text-xs mu">Pilih rentang waktu tambahan untuk melihat perkembangan saldo di grafik tren:</p>
    <div class="grid gap-2">${SP_MORE.map(o=>`<button type="button" class="btn w-full flex items-center justify-between text-xs sm:text-sm${cur===o.k?' pri':''}" onclick="closeM();setSparkRange('${o.k}')"><span>📈 ${o.label}</span><span class="mu text-[11px]">${o.days?o.days+' hari':'Sejak awal'}</span></button>`).join('')}</div>`);
}
function updateSparkCursor(idx){
  const d=ui._spData;if(!d||!d.pts.length)return;
  const i=Math.max(0,Math.min(d.pts.length-1,idx));
  ui.spIdx=i;
  const pt=d.pts[i],xy=d.coords[i];
  const ln=$('spLine'),dt=$('spDot'),ring=$('spRing'),tip=$('spTip');
  if(ln){ln.setAttribute('x1',xy[0].toFixed(1));ln.setAttribute('x2',xy[0].toFixed(1));ln.style.opacity='1'}
  if(dt){dt.setAttribute('cx',xy[0].toFixed(1));dt.setAttribute('cy',xy[1].toFixed(1))}
  if(ring){ring.setAttribute('cx',xy[0].toFixed(1));ring.setAttribute('cy',xy[1].toFixed(1));ring.style.opacity='.28'}
  if(tip){
    const d0=pt.v-d.startV;
    const dc=d0>1e-9?'var(--ok)':d0<-1e-9?'var(--bad)':'var(--mu)';
    tip.innerHTML=`<span class="mu">📅 <b style="color:var(--tx)">${shortDate(pt.ts)}</b></span><span class="num"><b style="color:var(--pri2)">${rp(pt.v)}</b> <span style="color:${dc}">(${d0>=0?'+':''}${shortRp(d0)})</span></span>`;
  }
}
function bindSparkScrub(){
  const el=$('spScrub');if(!el||!ui._spData)return;
  let down=false;
  const pick=cx=>{
    const rect=el.getBoundingClientRect();if(!rect.width)return;
    const ratio=Math.max(0,Math.min(1,(cx-rect.left)/rect.width));
    const idx=Math.round(ratio*(ui._spData.pts.length-1));
    updateSparkCursor(idx);
  };
  el.onpointerdown=e=>{down=true;try{el.setPointerCapture(e.pointerId)}catch(_){}pick(e.clientX)};
  el.onpointermove=e=>{if(down||e.pointerType==='mouse')pick(e.clientX)};
  el.onpointerup=()=>{down=false};
  el.onpointercancel=()=>{down=false};
}
function spark(){
  const rk=ui.spRange||'14d';
  const cfg=SP_RANGES.find(x=>x.k===rk)||SP_MORE.find(x=>x.k===rk)||SP_RANGES[0];
  const isMore=SP_MORE.some(x=>x.k===rk);
  const tot=S.pk.reduce((a,p)=>a+p.bal,0),now=vnow(),dMap={};
  let minTs=now;
  S.hist.forEach(h=>{
    if(h.ts<minTs)minTs=h.ts;
    const k=dayKey(h.ts);
    dMap[k]=(dMap[k]||0)+(h.type==='tarik'?-h.amt:(h.type==='setor'||h.type==='bunga')?h.amt:0);
  });
  let days=cfg.days;
  if(!days){days=Math.max(14,Math.min(1825,Math.ceil((now-minTs)/864e5)+1));ui.spOff=0}
  const offDays=Math.max(0,ui.spOff||0);
  const totalBack=days+offDays;
  const allRaw=[];
  let c=tot;
  const t=new Date(now);
  for(let i=0;i<totalBack;i++){allRaw.unshift({v:Math.max(0,c),ts:t.getTime()});c-=dMap[dayKey(t.getTime())]||0;t.setDate(t.getDate()-1)}
  const raw=allRaw.slice(0,days);
  const step=raw.length>48?Math.ceil(raw.length/48):1;
  const ptsArr=[];
  for(let i=0;i<raw.length;i+=step)ptsArr.push(raw[i]);
  if(ptsArr[ptsArr.length-1]!==raw[raw.length-1])ptsArr.push(raw[raw.length-1]);
  if(ptsArr.length<2)ptsArr.push(raw[0]||{v:tot,ts:now});
  const vals=ptsArr.map(x=>x.v),mx=Math.max(...vals),mn=Math.min(...vals),span=mx-mn||1;
  const W=240,H=58,padT=6,padB=6,plotH=H-padT-padB;
  const coords=ptsArr.map((x,i)=>[i*W/(ptsArr.length-1),padT+plotH-(x.v-mn)/span*plotH]);
  const lineD=smoothLinePath(coords);
  const areaD=`${lineD} L${W},${H} L0,${H} Z`;
  const startV=raw[0]?raw[0].v:tot,endV=raw[raw.length-1]?raw[raw.length-1].v:tot,diff=endV-startV;
  const pct=startV>1e-9?(diff/startV*100):(endV>1e-9?100:0);
  const dCol=diff>1e-9?'var(--ok)':diff<-1e-9?'var(--bad)':'var(--pri2)';
  const actIdx=(typeof ui.spIdx==='number'&&ui.spIdx>=0&&ui.spIdx<ptsArr.length)?ui.spIdx:(ptsArr.length-1);
  const actPt=ptsArr[actIdx],actXY=coords[actIdx];
  ui._spData={pts:ptsArr,coords,startV};
  const lblEl=$('spLbl'),delEl=$('spDelta'),rngEl=$('spRanges');
  if(lblEl)lblEl.textContent=offDays>0?`${cfg.label} (−${offDays}h)`:cfg.label;
  if(delEl){
    delEl.className='sp-delta num '+(diff>1e-9?'up':diff<-1e-9?'dn':'eq');
    delEl.textContent=(diff>1e-9?'+':'')+(Math.abs(pct)<0.05?'0':pct.toFixed(1).replace('.',','))+'%';
  }
  if(rngEl){
    rngEl.innerHTML=SP_RANGES.map(o=>`<button type="button" class="sp-btn${rk===o.k?' on':''}" onclick="setSparkRange('${o.k}')">${o.short}</button>`).join('')
      +`<button type="button" class="sp-btn${isMore?' on':''}" onclick="openSparkMore()">${isMore?cfg.short+' ▾':'Lainnya ▾'}</button>`;
  }
  const canPan=!!cfg.days;
  $('sp').innerHTML=`<div id="spTip" class="chart-tip"><span class="mu">⇄ Geser grafik · <b style="color:var(--tx)">${shortDate(actPt.ts)}</b></span><b class="num" style="color:var(--pri2)">${rp(actPt.v)}</b></div>
  <div id="spScrub" class="chart-scrub">
    <svg viewBox="0 0 ${W} ${H}" style="height:62px" role="img" aria-label="${esc(cfg.label)}">
      <defs><linearGradient id="spGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${diff<-1e-9?'#F87171':'#3B82F6'}" stop-opacity=".38"/><stop offset="100%" stop-color="${diff<-1e-9?'#F87171':'#3B82F6'}" stop-opacity="0"/></linearGradient></defs>
      <path d="${areaD}" fill="url(#spGrad)"/>
      <path d="${lineD}" fill="none" style="stroke:${dCol}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <line id="spLine" x1="${actXY[0].toFixed(1)}" y1="${padT}" x2="${actXY[0].toFixed(1)}" y2="${H-padB}" style="stroke:var(--pri2);opacity:.55" stroke-width="1" stroke-dasharray="2.5 2"/>
      <circle id="spRing" cx="${actXY[0].toFixed(1)}" cy="${actXY[1].toFixed(1)}" r="7" style="fill:${dCol};opacity:.24"/>
      <circle id="spDot" cx="${actXY[0].toFixed(1)}" cy="${actXY[1].toFixed(1)}" r="3.4" style="fill:${dCol};stroke:#04070E" stroke-width="1.5"/>
    </svg>
  </div>
  <div class="chart-pan-bar">
    <button type="button" class="chart-pan-btn" ${canPan?'':'disabled'} onclick="panSpark(1)" aria-label="Geser ke masa lalu">‹ Lalu</button>
    <span class="text-[9.5px] mu num truncate">${shortDate(raw[0].ts)} – ${offDays>0?shortDate(raw[raw.length-1].ts):'Sekarang'}</span>
    <div class="flex items-center gap-1 flex-none">
      ${offDays>0?'<button type="button" class="chart-pan-btn" style="color:var(--pri2);border-color:var(--pri-bd)" onclick="resetSparkPan()">Kini</button>':''}
      <button type="button" class="chart-pan-btn" ${canPan&&offDays>0?'':'disabled'} onclick="panSpark(-1)" aria-label="Geser ke terbaru">Baru ›</button>
    </div>
  </div>`;
  bindSparkScrub();
}

function renderIns(){
  const bs=S.hist.filter(h=>h.type==='bunga'),dp=S.hist.filter(h=>h.type==='setor');
  const dy=new Set(bs.map(h=>dayKey(h.ts))).size||1,mo=new Set(dp.map(h=>dayKey(h.ts).slice(0,7))).size||1;
  const st=streakDays();
  $('ins').innerHTML=[['Streak tanpa penarikan',st+' hari'],['Rata-rata bunga bersih/hari',rpSm(bs.reduce((a,h)=>a+h.n,0)/dy,2)],['Rata-rata setoran/bulan',rp(dp.reduce((a,h)=>a+h.amt,0)/mo)]].map((r,k)=>`<div class="tile${k===1&&!rateOn()?' off-rate':''}"><p class="text-xs mu">${r[0]}</p><p class="num mt-1">${r[1]}</p></div>`).join('')}

function mgrCardHtml({title,color,av,tot,out,penabungInt,onCair,sub}){
  const pc=tot>1e-9?Math.min(100,out/tot*100):0;
  const tiny=isRound()&&av>1e-9&&av<0.5;
  const badge=tiny?`<span class="pill" style="background:var(--in);color:var(--am)">&lt; Rp1</span>`:av>1e-9?`<span class="pill" style="background:rgba(180,83,9,.14);color:var(--am)">Siap cair</span>`:tot>1e-9?`<span class="pill" style="background:rgba(11,122,85,.14);color:var(--ok)">Sudah cair</span>`:`<span class="pill" style="background:var(--in);color:var(--mu)">Belum ada</span>`;
  return `<div class="card p-4" style="border-top:4px solid ${color}">
    <div class="flex items-start justify-between gap-2">
      <div><p class="font-extrabold text-sm">${title}</p>${sub?`<p class="text-[11px] mu">${sub}</p>`:''}</div>
      ${badge}
    </div>
    <p class="text-xs mu mt-3">Fee pengelola tersedia</p>
    <p class="num text-xl" style="color:var(--am)">${rpSm(av,av>0&&av<1?4:2)}</p>
    <div class="pg mt-2"><i style="width:${pc}%;background:var(--am)"></i></div>
    <div class="text-xs mt-2.5 space-y-1">
      <p class="flex justify-between gap-2"><span class="mu">Total fee terkumpul</span><span class="num">${rpSm(tot,4)}</span></p>
      <p class="flex justify-between gap-2"><span class="mu">Sudah dicairkan</span><span class="num" style="color:var(--bad)">${rpSm(out,4)}</span></p>
      ${penabungInt!=null?`<p class="flex justify-between gap-2 pt-1.5 mt-1 border-t" style="border-color:var(--ln)"><span class="mu">Bunga bersih penabung</span><b class="num" style="color:var(--ok)">${rpSm(penabungInt,2)}</b></p>`:''}
    </div>
    <button class="btn pri w-full mt-3 text-sm flex items-center justify-center gap-1.5" ${av>1e-9?'':'disabled'} onclick="${onCair}">${ic('lock',14)}<span>Cairkan slot ini</span></button>
  </div>`;
}


function renderMgr(){
  const avAll=mgrAvAll(),totAll=mgrTotAll(),outAll=mgrOut(),leg=mgrLegacyOut();
  $('mAv').textContent=rpSm(avAll,2);$('mTot').textContent=rpSm(totAll,2);$('mWtot').textContent=rpSm(outAll,2);
  $('mAllBtn').disabled=avAll<=1e-9;$('mPickBtn').disabled=avAll<=1e-9;
  const legEl=$('mLeg');
  if(leg>1e-9){
    legEl.classList.remove('hidden');
    legEl.innerHTML=`Terdapat pencairan lama (sebelum pembaruan per slot) sebesar <b class="num">${rp(leg)}</b> yang tidak terikat ke penabung tertentu. Batas cair per slot otomatis menyesuaikan saldo tersedia global.`;
  }else legEl.classList.add('hidden');

  const arch=hasArch();
  const mc=$('mSel').value||'all';
  $('mSel').innerHTML='<option value="all">Semua penabung</option>'+S.pk.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')+(arch?'<option value="arch">Arsip / kantong terhapus</option>':'');
  const validOpt=mc==='all'||(mc==='arch'&&arch)||S.pk.some(p=>String(p.id)===mc);
  $('mSel').value=validOpt?mc:'all';
  const mf=$('mSel').value;

  const nowM=vnow(),tdKey=dayKey(nowM),ymKey=tdKey.slice(0,7),yrKey=tdKey.slice(0,4);
  let incDay=0,incMon=0,incYr=0;
  if(mf!=='arch'){
    S.hist.forEach(h=>{
      if(h.type!=='bunga'||(mf!=='all'&&String(h.pid)!==mf))return;
      const k=dayKey(h.ts),v=h.t||0;
      if(k===tdKey)incDay+=v;
      if(k.slice(0,7)===ymKey)incMon+=v;
      if(k.slice(0,4)===yrKey)incYr+=v;
    });
  }
  const scopePks=mf==='arch'?[]:(mf==='all'?S.pk:S.pk.filter(p=>String(p.id)===mf));
  const estDay=scopePks.reduce((a,p)=>a+calc(p).t,0);
  const incScopeTxt=mf==='all'?'Semua penabung':mf==='arch'?'Arsip terhapus':(scopePks[0]?scopePks[0].name:'Slot');
  if($('mIncScope'))$('mIncScope').textContent=incScopeTxt;
  if($('mIncDay'))$('mIncDay').textContent='+'+rpSm(incDay,2);
  if($('mIncDaySub'))$('mIncDaySub').textContent='Est. '+rpSm(estDay,2)+'/hr';
  if($('mIncMon'))$('mIncMon').textContent='+'+rpSm(incMon,2);
  if($('mIncMonSub'))$('mIncMonSub').textContent='Est. '+rpSm(estDay*30,2)+'/bln';
  if($('mIncYr'))$('mIncYr').textContent='+'+rpSm(incYr,2);
  if($('mIncYrSub'))$('mIncYrSub').textContent='Est. '+rpSm(estDay*365,2)+'/thn';

  const cards=S.pk.map(p=>mgrCardHtml({
    title:`${p.icon||'🌱'} ${esc(p.name)}`,
    sub:`Saldo penabung ${rp(p.bal,0)}`,
    color:p.color||'#0f9d8a',
    av:slotMgrAv(p),
    tot:p.mgrTot||0,
    out:p.mgrOut||0,
    penabungInt:p.int||0,
    onCair:`cairkanSlot(${p.id})`
  }));
  if(arch){
    cards.push(mgrCardHtml({
      title:'🗂️ Arsip / kantong terhapus',
      sub:'Sisa fee dari tabungan yang sudah dihapus',
      color:'#667085',
      av:archMgrAv(),
      tot:S.mgrArchTot||0,
      out:S.mgrArchOut||0,
      penabungInt:null,
      onCair:`cairkanSlot('arch')`
    }));
  }
  $('mPk').innerHTML=cards.length?cards.join(''):'<p class="mu text-sm">Belum ada kantong.</p>';

  const day={};
  if(mf!=='arch'){
    S.hist.filter(h=>h.type==='bunga'&&(mf==='all'||String(h.pid)===mf)).forEach(h=>{const k=dayKey(h.ts);day[k]=day[k]||{ts:h.ts,a:0};day[k].a+=h.t});
  }
  const ir=Object.values(day).sort((a,b)=>b.ts-a.ts).slice(0,120);
  $('mIn').innerHTML=ir.length?ir.map(r=>`<div class="row p-3 flex justify-between gap-2"><span class="text-sm">${dayLabel(r.ts)}</span><b class="num text-sm" style="color:var(--am)">+${rpSm(r.a,4)}</b></div>`).join(''):`<p class="p-4 mu text-sm">${mf==='arch'?'Riwayat harian kantong terhapus tidak lagi disimpan.':'Belum ada pemasukan pajak.'}</p>`;

  const w=(S.mgrW||[]).filter(x=>mf==='all'?true:mf==='arch'?(x.pid==='arch'||(x.pid!=null&&!getP(x.pid))):String(x.pid)===mf).slice().sort((a,b)=>b.ts-a.ts);
  $('mOutLbl').textContent=w.length?'Ketuk baris untuk batal':'';
  $('mOut').innerHTML=w.length?w.map(x=>`<div class="row p-3 flex justify-between items-center gap-3" style="cursor:pointer" onclick="voidMgrW(${S.mgrW.indexOf(x)})"><div><p class="font-bold text-sm">${esc(x.name||'Pencairan lama (gabungan)')}</p><p class="text-xs mu">${dayLabel(x.ts)}, ${timeStr(x.ts)}</p>${x.note?`<p class="text-xs mu">“${esc(x.note)}”</p>`:''}</div><b class="num text-sm whitespace-nowrap" style="color:var(--bad)">-${rpSm(x.amt,x.amt>0&&x.amt<1?4:2)}</b></div>`).join(''):'<p class="p-4 mu text-sm">Belum ada pencairan.</p>';
}

function cairkanSlot(pid){if(isView())return;
  const isA=pid==='arch',p=isA?null:getP(pid);
  if(!isA&&!p)return;
  const nm=isA?'Arsip / kantong terhapus':p.name;
  const raw=isA?archMgrRaw():slotMgrRaw(p),av=isA?archMgrAv():slotMgrAv(p);
  if(av<=1e-9)return toast('Tidak ada keuntungan tersedia di slot ini');
  const capInfo=raw-av>1e-9?`<p class="text-xs" style="color:var(--am)">Dibatasi saldo tersedia global (${rpSm(av,2)}) karena ada pencairan lama gabungan.</p>`:'';
  const tinyInfo=isRound()&&av<0.5?`<p class="text-xs mu">Fee masih berupa pecahan kecil (<b class="num">${rp(av,4,true)}</b>). Tekan <b>Semua</b> untuk tetap mencairkan atau tunggu hingga minimal Rp1.</p>`:'';
  modal('Cairkan keuntungan slot',
    `<div class="tile text-sm space-y-1">
      <p class="flex justify-between gap-2"><span class="mu">Slot penabung</span><b>${esc(nm)}</b></p>
      <p class="flex justify-between gap-2"><span class="mu">Fee siap dicairkan</span><b class="num" style="color:var(--am)">${rpSm(av,4)}</b></p>
      ${!isA?`<p class="flex justify-between gap-2"><span class="mu">Bunga bersih penabung</span><span class="num" style="color:var(--ok)">${rpSm(p.int,2)}</span></p>`:''}
    </div>${capInfo}${tinyInfo}`+
    amtBlock('fAmt',av)+
    fld('fNote','Catatan (opsional)','','placeholder="mis. penabung tarik penuh"'),
    ()=>{
      const rawIn=numOf('fAmt'),a=snapAmt(rawIn,av,isAllPicked('fAmt'));
      if(!(a>0))return'Masukkan jumlah lebih dari 0.';
      if(a>av+1e-9)return'Melebihi fee tersedia di slot ini.';
      const amt=Math.min(a,av),note=$('fNote').value.trim();
      requireMgrPin(`Konfirmasi cairkan fee <b class="num" style="color:var(--am)">${rpSm(amt,4)}</b> dari slot <b>${esc(nm)}</b>.`,()=>{
        if(isA)S.mgrArchOut=(S.mgrArchOut||0)+amt;else p.mgrOut=(p.mgrOut||0)+amt;
        S.mgrW.push({ts:vnow(),pid:isA?'arch':p.id,name:nm,amt,note});
        save();render();toast('Keuntungan '+nm+' dicairkan');
      });
      return false;
    },'Lanjut (PIN)');
}

function cairkanPilih(){if(isView())return;
  const opts=[
    ...S.pk.map(p=>({id:String(p.id),nm:(p.icon||'🌱')+' '+p.name,av:slotMgrAv(p)})),
    ...(archMgrAv()>1e-9?[{id:'arch',nm:'🗂️ Arsip / kantong terhapus',av:archMgrAv()}]:[])
  ].filter(x=>x.av>1e-9);
  if(!opts.length)return toast('Belum ada keuntungan yang bisa dicairkan');
  modal('Pilih slot penabung',`<div class="grid gap-2">${opts.map(o=>`<button class="btn w-full flex justify-between items-center gap-2" onclick="closeM();cairkanSlot(${o.id==='arch'?"'arch'":o.id})"><span class="truncate">${esc(o.nm)}</span><b class="num whitespace-nowrap" style="color:var(--am)">${rpSm(o.av,o.av<1?4:2)}</b></button>`).join('')}</div>`);
}

function cairkanSemua(){if(isView())return;
  let rem=mgrAvAll();
  if(rem<=1e-9)return toast('Belum ada keuntungan yang bisa dicairkan');
  const list=[];
  S.pk.forEach(p=>{const a=Math.min(slotMgrRaw(p),rem);if(a>1e-9){list.push({pid:p.id,name:p.name,amt:a,p});rem-=a}});
  const aa=Math.min(archMgrRaw(),rem);
  if(aa>1e-9){list.push({pid:'arch',name:'Arsip / kantong terhapus',amt:aa,p:null});rem-=aa}
  const tot=list.reduce((s,x)=>s+x.amt,0);
  modal('Cairkan semua slot?',
    `<p class="text-sm mu">Masing-masing slot tetap dicatat terpisah di riwayat pencairan:</p>
    <div class="tile text-sm space-y-1 max-h-52 overflow-auto">${list.map(x=>`<p class="flex justify-between gap-2"><span>${esc(x.name)}</span><b class="num" style="color:var(--am)">${rpSm(x.amt,4)}</b></p>`).join('')}<p class="flex justify-between gap-2 pt-2 mt-1 border-t font-extrabold" style="border-color:var(--ln)"><span>Total</span><span class="num">${rpSm(tot,2)}</span></p></div>`+
    fld('fNote','Catatan (opsional)','','placeholder="mis. tutup buku bulanan"'),
    ()=>{
      const note=$('fNote').value.trim()||'Pencairan semua slot';
      requireMgrPin(`Konfirmasi cairkan semua slot (<b>${list.length} slot</b>) total <b class="num" style="color:var(--am)">${rpSm(tot,2)}</b>.`,()=>{
        const ts=vnow();
        list.forEach(x=>{
          if(x.p)x.p.mgrOut=(x.p.mgrOut||0)+x.amt;else S.mgrArchOut=(S.mgrArchOut||0)+x.amt;
          S.mgrW.push({ts,pid:x.pid,name:x.name,amt:x.amt,note});
        });
        save();render();toast('Keuntungan dicairkan ('+list.length+' slot)');
      });
      return false;
    },'Lanjut (PIN)');
}

function voidMgrW(idx){if(isView())return;
  const w=(S.mgrW||[])[idx];if(!w)return;
  modal('Batalkan pencairan?',`<p class="text-sm">Pencairan fee <b>${rpSm(w.amt,w.amt>0&&w.amt<1?4:2)}</b> dari <b>${esc(w.name||'Pencairan lama (gabungan)')}</b> akan dibatalkan dan dikembalikan ke saldo tersedia.</p>`,()=>{
    requireMgrPin(`Batalkan pencairan fee <b class="num">${rpSm(w.amt,2)}</b> (${esc(w.name||'gabungan')}).`,()=>{
      const curIdx=S.mgrW.indexOf(w);if(curIdx<0)return;
      if(w.pid==='arch'){S.mgrArchOut=Math.max(0,(S.mgrArchOut||0)-w.amt)}
      else if(w.pid!=null){const p=getP(w.pid);if(p)p.mgrOut=Math.max(0,(p.mgrOut||0)-w.amt);else S.mgrArchOut=Math.max(0,(S.mgrArchOut||0)-w.amt)}
      S.mgrW.splice(curIdx,1);save();render();toast('Pencairan dibatalkan');
    });
    return false;
  },'Ya, batalkan','bad');
}

function donut(){const tot=S.pk.reduce((a,p)=>a+p.bal,0),R=40,C=2*Math.PI*R,co=p=>p.color||'#0f9d8a';let o=0;
  const seg=tot>0?S.pk.filter(p=>p.bal>0).map(p=>{const l=p.bal/tot*C,x=`<circle cx="60" cy="60" r="${R}" fill="none" stroke="${co(p)}" stroke-width="16" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-o}" transform="rotate(-90 60 60)"/>`;o+=l;return x}).join(''):'';
  const leg=S.pk.map(p=>`<p class="text-xs flex justify-between gap-2"><span><i style="background:${co(p)};display:inline-block;width:8px;height:8px;border-radius:50%"></i> ${esc(p.name)}</span><b class="num">${tot>0?(p.bal/tot*100).toFixed(0):0}%</b></p>`).join('');
  $('dn').innerHTML=`<b class="text-sm">Porsi saldo antar kantong</b><div class="flex items-center gap-4 mt-2"><svg viewBox="0 0 120 120" style="width:120px;flex:none" role="img" aria-label="Porsi saldo"><circle cx="60" cy="60" r="${R}" fill="none" style="stroke:var(--in)" stroke-width="16"/>${seg}</svg><div class="flex-1 space-y-1">${leg||'<p class="text-xs mu">Belum ada kantong.</p>'}</div></div>`}

const ABOUT='<p class="text-sm"><b>Mengapa aplikasi ini dibuat?</b></p><p class="text-sm">Aplikasi ini dibuat sebagai sarana edukasi agar adik-adik semangat menabung dan memahami cara kerja bunga serta investasi. Pengelola dana mendampingi, mencatat setoran dan penarikan, lalu menunjukkan bagaimana saldo bertumbuh lewat bunga majemuk harian.</p><p class="text-sm mu">Keuntungan pengelola berasal dari potongan pajak atau fee atas bunga, bukan dari saldo pokok.</p>';
function about(){modal('Tentang aplikasi',ABOUT)}
function lockInfo(){modal('Menu Pengelola belum aktif',`<p class="text-sm">Menu ini aktif setelah simulasi bunga dihidupkan. Keuntungan pengelola berasal dari potongan atas bunga, jadi saat bunga 0% belum ada keuntungan yang bisa dikelola.</p>${ABOUT}<button class="btn pri w-full" onclick="closeM();openSettings()">Atur bunga di Pengaturan</button>`)}
function openMenu(){const it=(i,t,f,sub,badge='')=>`<button class="btn w-full flex items-center gap-3" style="text-align:left" onclick="closeM();${f}">${ic(i,18)}<span class="min-w-0 flex-1"><span class="flex items-center justify-between gap-2"><span>${t}</span>${badge}</span>${sub?`<span class="block text-[11px] font-normal mu">${sub}</span>`:''}</span></button>`;
  let dbBtn='';
  if(!isView()){
    const ds=Array.isArray(S.debts)?S.debts:[];
    const hCnt=ds.filter(d=>d.status!=='paid'&&d.type==='hutang').length;
    const pCnt=ds.filter(d=>d.status!=='paid'&&d.type==='piutang').length;
    const dueCnt=getDueDebts(true).length;
    const dbLbl='<span style="color:var(--bad)">Hutang</span> &amp; <span style="color:var(--info)">Piutang</span>';
    const dbSub=(hCnt||pCnt)?`${hCnt} hutang · ${pCnt} piutang aktif`:'Catat jadwal & pengingat jatuh tempo WA';
    const dbBadge=dueCnt?`<span class="pill" style="background:var(--bad-bg);color:var(--bad)">${dueCnt} jatuh tempo</span>`:'';
    dbBtn=it('ledger',dbLbl,'openDebts()',dbSub,dbBadge);
  }
  const vwLbl=isView()?'Mode Penonton Live (aktif)':'Mode Penonton Live';
  const vwSub=isView()
    ?'Perbarui data, salin link tetap, atau keluar'
    :(GC&&GC.token&&GC.gistId)
      ?(ui.gistSyncing?'Menyinkronkan ke GitHub Gist…':ui.gistErr?'Gagal sinkron · ketuk untuk periksa':GC.pending?'Menunggu internet untuk sinkron…':GC.auto?'Aktif · otomatis sinkron via GitHub Gist':'Terhubung · sinkron manual ke GitHub Gist')
      :'Hubungkan GitHub Gist untuk pantau otomatis';
  const devWaUrl='https://wa.me/6281528416232?text='+encodeURIComponent('Halo Developer, saya ingin melaporkan saran/bug pada aplikasi Tabungan Imbal Hasil: ');
  const bugBtn=`<a href="${devWaUrl}" target="_blank" rel="noopener" class="btn w-full flex items-center gap-3" style="text-align:left;text-decoration:none" onclick="closeM()"><span style="color:var(--pri);flex:none">${ic('bug',18)}</span><span class="min-w-0 flex-1"><span class="block">Laporkan Saran &amp; Bug</span><span class="block text-[11px] font-normal mu">Langsung ke WhatsApp developer (081528416232)</span></span></a>`;
  modal('Menu',`<div class="grid gap-2">${dbBtn}${it('game','Permainan','openGames()','Catur Stockfish, Domino, UNO, Matematika &amp; Finansial')}${it('cloud',vwLbl,'openViewerModal()',vwSub)}${it('chat','Kak Saku AI','openAI()','Pendamping menabung offline')}${bugBtn}${it('info','Tentang aplikasi','about()')}</div>`)}

const QCH=['Evaluasi tabunganku','Status lencana & naik level','Cek streak & Disiplin Emas','Cek kunci dana & wishlist','Cek hutang & piutang','Bonus bunga game','Simulasi nabung 5rb/hari'];
function streakDays(){const lt=S.hist.filter(h=>h.type==='tarik').reduce((a,h)=>Math.max(a,h.ts),0),f0=S.hist.length?Math.min(...S.hist.map(h=>h.ts)):vnow();return Math.max(0,Math.floor((vnow()-(lt||f0))/864e5))}
function aiHello(){
  if(!S.pk.length)return 'Halo, aku <b>Kak Saku</b> 👋<br>Belum ada kantong nih. Yuk buat kantong pertamamu lewat tombol <b>+ Kantong</b>, nanti aku bantu pantau ya!';
  const tot=S.pk.reduce((a,p)=>a+p.bal,0),st=streakDays();
  let h='Halo, aku <b>Kak Saku</b> 👋<br>'+(st>=7&&S.hist.length?`Keren! Sudah <b>${st} hari</b> berturut-turut tanpa penarikan. Pertahankan ya 🔥`:`Total tabunganmu sekarang <b>${rp(tot)}</b> di ${S.pk.length} kantong.`);
  if(!rateOn())h+='<br><span class="mu">Bunga masih 0%. Kalau mau lihat simulasi bunga, aktifkan di Pengaturan ya.</span>';
  return h+'<br>Mau tanya apa? Pilih tombol di bawah atau ketik sendiri 😊'}
function money1(s){const m=s.match(/(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?/);if(!m)return null;let n=m[1];n=/^\d{1,3}(\.\d{3})+$/.test(n)?n.replace(/\./g,''):n.replace(',','.');let v=parseFloat(n);const u=m[2];if(u==='jt'||u==='juta')v*=1e6;else if(u)v*=1e3;return isNaN(v)?null:v}
const durTxt=d=>d<60?Math.round(d)+' hari':d<330?Math.round(d/30)+' bulan':(d/365).toFixed(1).replace('.',',').replace(',0','')+' tahun';
function aiSim(t){
  let w=t,fm=w.match(/(?:tiap|setiap|per|\/)\s*(hari|minggu|bulan)|\b(harian|mingguan|bulanan)\b/),fu=fm?(fm[1]||({harian:'hari',mingguan:'minggu',bulanan:'bulan'})[fm[2]]):null;
  if(fm)w=w.replace(fm[0],' ');
  let dm=w.match(/(\d+(?:[.,]\d+)?)\s*(hari|minggu|bulan|tahun|thn)\b/),dn=null,du=null;
  if(dm){dn=parseFloat(dm[1].replace(',','.'));du=dm[2];w=w.replace(dm[0],' ')}
  else{const sm=w.match(/\bse(tahun|bulan|minggu)\b/);if(sm){dn=1;du=sm[1];w=w.replace(sm[0],' ')}}
  const amt=money1(w);if(!amt||amt<=0)return null;
  const per={hari:1,minggu:7,bulan:30}[fu||'hari'],mul={hari:1,minggu:7,bulan:30,tahun:365,thn:365}[du||'tahun'],want=Math.round((dn||1)*mul),days=Math.min(3650,want);
  const r=S.set.rate/100/365,tx=S.set.tax/100;let b=0,cap=0;
  for(let d=0;d<days;d++){if(d%per===0){b+=amt;cap+=amt}b+=b*r*(1-tx)}
  const nt=[];if(!fu)nt.push('aku anggap setornya tiap hari');if(!dn)nt.push('aku pakai durasi 1 tahun');if(want>days)nt.push('durasi kubatasi 10 tahun');
  return `🧮 Kalau nabung <b>${fmt(amt,0)}</b> tiap ${fu||'hari'} selama <b>${durTxt(days)}</b>:<br>• Total setoran: <b>${fmt(cap)}</b><br>• Bunga bersih: <b>${fmt(b-cap)}</b><br>• Saldo akhir: <b>${fmt(b)}</b>`+(nt.length?`<br><span class="mu">(${nt.join(', ')})</span>`:'')+(S.set.rate>0?`<br><span class="mu">Pakai bunga ${String(S.set.rate).replace('.',',')}% per tahun dan fee ${String(S.set.tax).replace('.',',')}%, dihitung dari nol.</span>`:'<br><span class="mu">Bunga di aplikasimu masih 0%, jadi hasilnya murni dari setoran. Aktifkan bunga di Pengaturan untuk lihat efek bunga majemuk.</span>')+'<br>Konsisten sedikit-sedikit itu kuncinya 💪'}
const STOP=['tabungan','dana','kantong','tabunganku'];
function findPk(t){const ws=t.split(/[^\p{L}\d]+/u);return S.pk.find(p=>p.name.toLowerCase().split(/[^\p{L}\d]+/u).some(w=>w.length>=3&&!STOP.includes(w)&&ws.includes(w)))}
function aiGoal(t){
  if(!S.pk.length)return 'Belum ada kantong, jadi belum ada target yang bisa dihitung. Buat kantong dulu ya 😊';
  const nm=findPk(t),list=(nm?[nm]:S.pk).filter(p=>p.goal);
  if(!list.length)return (nm?`Kantong <b>${esc(nm.name)}</b> belum punya target.`:'Belum ada kantong yang punya target.')+' Isi <b>Target saldo</b> lewat ikon pensil di kartu kantong, nanti aku hitung kapan tercapai 🎯';
  return list.map(p=>{
    const rem=p.goal-p.bal;if(rem<=0)return `🎉 <b>${esc(p.name)}</b> sudah mencapai target. Selamat!`;
    const st=S.hist.filter(h=>h.pid===p.id&&h.type==='setor'),f0=st.length?Math.min(...st.map(h=>h.ts)):vnow();
    const avg=st.reduce((a,h)=>a+h.amt,0)/Math.max(7,(vnow()-f0)/864e5),rr=rateOf(p)/100/365*(1-S.set.tax/100);
    if(avg<=0)return `<b>${esc(p.name)}</b>: masih kurang ${rp(rem)}, tapi belum ada setoran yang bisa jadi patokan. Mulai setor dulu ya 💪`;
    let b=p.bal,d=0;while(b<p.goal&&d<36500){b+=b*rr+avg;d++}
    return d>=36500?`<b>${esc(p.name)}</b>: masih kurang ${rp(rem)} dan butuh waktu sangat lama. Coba naikkan setoran rutinmu ya.`:`🎯 <b>${esc(p.name)}</b>: kurang ${rp(rem)} lagi. Dengan pola setoranmu (≈${rp(avg)}/hari${rateOn()?' plus bunga':''}), target diperkirakan tercapai sekitar <b>${durTxt(d)}</b> lagi.`}).join('<br><br>')}
function aiEval(){
  if(!S.pk.length)return 'Belum ada kantong untuk dievaluasi nih. Yuk buat kantong pertama dulu 😊';
  const tot=S.pk.reduce((a,p)=>a+p.bal,0),sE=S.hist.filter(h=>h.type==='setor').reduce((a,h)=>a+h.amt,0),tK=S.hist.filter(h=>h.type==='tarik').reduce((a,h)=>a+h.amt,0),bg=S.pk.reduce((a,p)=>a+calc(p).n,0);
  let h=`📊 Ringkasan tabunganmu:<br>• Total saldo: <b>${rp(tot)}</b> di ${S.pk.length} kantong<br>• Total setor ${rp(sE)}, total tarik ${rp(tK)}`;
  h+=rateOn()?`<br>• Bunga bersih harian: <b>${rpSm(bg,2)}</b>`:'<br>• Bunga masih 0%. Aktifkan di Pengaturan kalau mau simulasi bunga.';
  const tips=[];
  if(sE>0&&tK>sE*.5)tips.push('Penarikanmu sudah lebih dari separuh setoran. Coba tahan jajan sedikit ya.');
  else if(sE>0&&tK===0)tips.push('Belum pernah menarik. Hebat, terus pertahankan!');
  if(S.pk.length>1&&tot>0&&Math.max(...S.pk.map(p=>p.bal))/tot>.7)tips.push('Sebagian besar uangmu ada di satu kantong. Boleh dibagi ke kantong tujuan lain.');
  if(!S.pk.some(p=>p.goal))tips.push('Coba isi target saldo supaya makin semangat.');
  if(!S.hist.some(h=>h.type==='setor'))tips.push('Belum ada setoran. Mulai dari nominal kecil pun tidak apa-apa.');
  return h+(tips.length?'<br><br>💡 '+tips.join('<br>💡 '):'')}
function aiHabit(){
  const now=vnow(),r=S.hist.filter(h=>now-h.ts<=30*864e5),sN=r.filter(h=>h.type==='setor'),tN=r.filter(h=>h.type==='tarik'),sS=sN.reduce((a,h)=>a+h.amt,0),tS=tN.reduce((a,h)=>a+h.amt,0);
  if(!S.hist.some(h=>h.type==='setor'||h.type==='tarik'))return 'Belum ada transaksi untuk dianalisis. Yuk mulai dengan setoran kecil, nanti aku pantau kebiasaanmu 🌱';
  const st=streakDays();
  return `🔥 Streak tanpa penarikan: <b>${st} hari</b><br>• 30 hari terakhir: ${sN.length}× setor (${rp(sS)}), ${tN.length}× tarik (${rp(tS)})<br><br>`+(tS>sS*.5&&tS>0?'💡 Penarikanmu cukup besar dibanding setoran. Tips: tunda belanja 24 jam. Kalau besok masih perlu, baru ditarik.':tN.length===0?'👏 Tidak ada penarikan sebulan ini. Kebiasaanmu bagus banget!':'👏 Setoranmu masih jauh lebih besar dari penarikan. Pertahankan ya!')}
function aiReply(q){
  const t=q.toLowerCase();
  if(/^(hai|halo|hallo|hi|hello|pagi|siang|sore|malam|assalam)/.test(t)&&t.length<25)return aiHello();
  if(/terima kasih|makasih|thanks|thx/.test(t))return 'Sama-sama! Aku senang bisa bantu 😊 Semangat terus nabungnya ya!';
  if(/\d/.test(t)&&/simulasi|kalau|jika|andai|nabung|menabung|setor/.test(t)&&!/target|tercapai/.test(t))return aiSim(t)||'Aku butuh nominalnya dulu nih 😊 Contoh: <i>Kalau nabung 5000 tiap hari selama 1 tahun jadi berapa?</i>';
  if(/target|tercapai|berapa lama|kapan (bisa|lunas|cukup)|goal/.test(t))return aiGoal(t);
  if(/kebiasaan|habit|streak|jajan|boros|konsisten|rajin/.test(t))return aiHabit();
  if(/majemuk|compound/.test(t))return '📈 <b>Bunga majemuk</b> artinya bunga ikut dihitung lagi bunganya. Tiap hari bunga masuk ke saldo, jadi besok bunga dihitung dari saldo yang lebih besar.<br>Contoh: Rp1.000.000 dengan bunga 2,5% per tahun dapat sekitar Rp68 per hari (sebelum pajak). Makin lama ditabung, makin terasa efeknya!';
  if(/pajak|fee|pengelola|potongan/.test(t))return `💼 Pengelola mendapat keuntungan dari <b>potongan pajak/fee atas bunga</b> (sekarang ${String(S.set.tax).replace('.',',')}%), bukan dari saldo pokokmu. Jadi uang pokok tetap utuh.`+(isView()?'<br><span class="mu">Rincian total pencairan pengelola tidak ditampilkan pada mode penonton.</span>':rateOn()?`<br>Sejauh ini fee pengelola terkumpul <b>${rpSm(mgrTotAll(),2)}</b>, sudah dicairkan ${rpSm(mgrOut(),2)}, tersedia <b>${rpSm(mgrAvAll(),2)}</b>.`:'<br>Karena bunga masih 0%, belum ada potongan yang terkumpul.');
  if(/evaluasi|ringkas|rangkum|kondisi|saldo|total|tabunganku|bagaimana tabungan|gimana tabungan|cek tabungan|berapa.*bunga|bunga.*(berapa|dapat|hari ini|besok)|bungaku/.test(t))return aiEval();
  if(/bunga/.test(t))return `🌱 Bunga dihitung tiap hari: saldo × bunga tahunan ÷ 365, lalu dipotong fee dan dimasukkan ke saldo jam ${hh()}. Karena masuk ke saldo, bunganya ikut berbunga besok.`+(rateOn()?'':'<br><span class="mu">Bunga di aplikasimu masih 0%. Aktifkan di Pengaturan untuk mencobanya.</span>');
  if(/kantong|bagi|membagi|dana darurat|tips/.test(t))return '🗂️ Tips membagi kantong:<br>• <b>Dana darurat</b> untuk kebutuhan mendadak<br>• <b>Tujuan</b> misalnya sepeda atau sekolah, isi target saldonya<br>• <b>Jajan</b> biar tetap senang-senang<br>Beri nama dan ikon berbeda supaya mudah dibedakan.';
  if(/lencana|level|tingkat|naik|prioritas|badge/.test(t)){
    if(!S.pk.length)return 'Belum ada kantong tabungan untuk dicek lencananya 😊';
    const nm=findPk(t),list=nm?[nm]:S.pk;
    return list.map(p=>{
      const g=pocketGameSummary(p.id),c=g.cur,nx=g.next;
      const fN=x=>String(x).replace('.',',');
      return `🏅 <b>${esc(p.name)}</b>: <b>${esc(g.level)}</b> (${g.count}/${g.total})<br>• Keuntungan: Imbal <b>${fN(c.rate)}%/thn</b>, Fee <b>${fN(c.fee)}%</b>, Pelindung Streak <b>${c.quota}×</b>`+(nx?`<br>• Naik ke <b>${esc(nx.name)}</b> (${fN(nx.rate)}%, fee ${fN(nx.fee)}%, streak ${nx.quota}×): ${g.progTxt}`:'<br>• 🎉 Sudah di tingkat tertinggi <b>Investor Prioritas</b>!');
    }).join('<br><br>');
  }
  if(/pelindung|shield|api|streak/.test(t)){
    if(!S.pk.length)return 'Belum ada kantong tabungan.';
    const nm=findPk(t),list=nm?[nm]:S.pk;
    return list.map(p=>{
      const st=pocketStreakInfo(p);
      return `🔥 <b>${esc(p.name)}</b>: <b>${st.days>0?st.days+' hari':'Padam'}</b> (${esc(st.name)})<br>• Sisa pelindung streak: <b>${st.rem} / ${st.quota}×</b>`+(st.days>0?`<br>• Menuju tingkat api berikutnya: <b>${st.nextDays} hari</b>`:'<br>• Yuk setor hari ini supaya api menyala lagi!');
    }).join('<br><br>');
  }
  if(/kunci|lock|berjangka|deposito|wishlist|impian|milestone/.test(t)){
    if(!S.pk.length)return 'Belum ada kantong tabungan.';
    return S.pk.map(p=>{
      const lk=isTimeLocked(p)?`🔒 Terkunci s.d. <b>${esc(fmtYmd(p.lockUntil))}</b> (+0,25%/thn)`:'🔓 Bebas tarik';
      const wl=p.goal?`🎯 ${p.wish?`<b>${esc(p.wish)}</b> · `:''}${Math.min(100,p.bal/p.goal*100).toFixed(0)}% dari ${rp(p.goal,0)}`:'Belum ada target';
      return `<b>${esc(p.name)}</b><br>• ${lk}<br>• ${wl}`;
    }).join('<br><br>');
  }
  if(/proyeksi|what.?if|bagi setor|split|disiplin|emas|jadwal|komitmen/.test(t)){
    if(!S.pk.length)return 'Buat kantong dulu, lalu kamu bisa pakai <b>Proyeksi What-If</b> (ikon grafik di kartu kantong) atau <b>Bagi Setor</b> di halaman Ringkasan!';
    const fLbl={d:'Harian',w:'Mingguan',m:'Bulanan'};
    return S.pk.map(p=>{
      const dp=dailyDepositStatus(p.id);
      return `<b>${esc(p.name)}</b> · Komitmen <b>${fLbl[p.freq||'d']}</b><br>• ${dp.goldDisc?'🏅 <b>Disiplin Emas aktif!</b> (+1 pelindung streak)':`Konsistensi: ${dp.consec}/4 periode menuju Disiplin Emas`}`;
    }).join('<br><br>')+'<br><br>💡 Gunakan tombol <b>Bagi Setor</b> di Ringkasan untuk membagi 1 setoran ke semua kantong sekaligus, atau ikon grafik di kartu kantong untuk simulasi <b>Proyeksi 1–10 tahun</b>.';
  }
  if(/hutang|utang|piutang|tagih/.test(t)){
    if(isView())return 'Catatan hutang & piutang bersifat pribadi dan tidak ditampilkan di Mode Penonton.';
    const ds=(S.debts||[]).filter(d=>d.status!=='paid');
    if(!ds.length)return '✨ Tidak ada catatan hutang atau piutang yang masih aktif.';
    const h=ds.filter(d=>d.type==='hutang'),p=ds.filter(d=>d.type==='piutang'),due=getDueDebts(true);
    return `📒 <b>Ringkasan Hutang &amp; Piutang</b><br>• Hutang aktif: <b>${h.length}</b> (${rp(h.reduce((a,x)=>a+debtRem(x),0))})<br>• Piutang aktif: <b>${p.length}</b> (${rp(p.reduce((a,x)=>a+debtRem(x),0))})`+(due.length?`<br>• ⚠️ <b>${due.length}</b> catatan sudah jatuh tempo!`:'<br>• Belum ada yang jatuh tempo.');
  }
  if(/bonus|game|permainan|reward|tantangan|misi|challenge/.test(t)){
    if(!S.pk.length)return 'Mainkan Game Matematika, Catur, atau Edukasi Finansial di menu Permainan untuk dapat bonus bunga 0%–1% selama 1 hari (maks 1×/hari, 20×/bulan; fee +0,25% saat aktif).';
    return S.pk.map(p=>{
      const bw=pocketBonusInfo(p),ch=calcChallengeProgress(p);
      return `🎮 <b>${esc(p.name)}</b>: ${bw.activeBonus>0?`Bonus aktif <b>+${String(bw.activeBonus).replace('.',',')}%</b> hari ini`:(bw.claimedToday?'Sudah klaim hari ini':'Siap klaim bonus game')} · Kuota bulan ini <b>${bw.mCount}/20×</b>`+(ch?`<br>• 🎯 ${esc(ch.title)}: <b>${ch.done?'Selesai ✓':ch.progLabel}</b>`:'');
    }).join('<br><br>');
  }
  if(/investasi|invest/.test(t))return '🌳 Investasi artinya menaruh uang supaya bertumbuh. Dasarnya: uang yang disimpan + waktu + hasil (seperti bunga). Mulai kecil, rutin, dan sabar. Di sini kamu belajar dasarnya lewat bunga majemuk.';
  return 'Hmm, aku belum paham maksudmu 🙈 Coba tanyakan:<br>• <i>Evaluasi tabunganku</i><br>• <i>Status lencana &amp; naik level</i><br>• <i>Cek streak &amp; pelindung</i><br>• <i>Cek kunci dana &amp; wishlist</i><br>• <i>Cek jadwal komitmen &amp; Disiplin Emas</i><br>• <i>Cek hutang &amp; piutang</i><br>• <i>Bonus bunga game</i><br>• <i>Simulasi nabung 5rb/hari</i>'}
function openAI(){
  if($('ai'))return;
  if(!ui.ai||!ui.ai.length)ui.ai=[{r:'a',h:aiHello()}];
  const d=document.createElement('div');d.id='ai';d.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center';d.style.background='rgba(5,15,20,.6)';
  d.innerHTML=`<div class="card aip sheet-card flex flex-col w-full sm:max-w-lg" style="height:min(88dvh,680px);padding-bottom:env(safe-area-inset-bottom,0px)"><div class="flex items-center justify-between p-4" style="border-bottom:1px solid var(--ln)"><div><p class="font-extrabold">Kak Saku AI</p><p class="text-xs mu">Pendamping menabung · jalan offline</p></div><div class="flex gap-2"><button class="btn" style="padding:.35rem .7rem" onclick="aiReset()">Reset</button><button class="btn ib" onclick="closeAI()" aria-label="Tutup">${ic('x')}</button></div></div><div id="aiM" class="flex-1 overflow-auto p-3 space-y-2"></div><div class="flex gap-2 overflow-x-auto px-3 pb-2">${QCH.map(c=>`<button class="chip whitespace-nowrap" onclick="aiSend('${c}')">${c}</button>`).join('')}</div><div class="flex gap-2 p-3"><input id="aiI" class="inp" placeholder="Ketik pertanyaanmu…" onkeydown="if(event.key==='Enter')aiSend()"><button class="btn pri" onclick="aiSend()">Kirim</button></div></div>`;
  document.body.appendChild(d);aiRender()}
function aiRender(){const m=$('aiM');if(!m)return;
  m.innerHTML=ui.ai.map(x=>`<div class="flex ${x.r==='u'?'justify-end':'justify-start'}"><div class="text-sm px-3 py-2" style="max-width:85%;border-radius:1rem;${x.r==='u'?'background:var(--pri);color:var(--onpri)':'background:var(--in)'}">${x.h}</div></div>`).join('')+(ui.aiT?'<p class="text-xs mu px-1">Kak Saku sedang mengetik…</p>':'');
  m.scrollTop=m.scrollHeight}
function aiSend(q){const i=$('aiI');q=(q||(i&&i.value)||'').trim();if(!q||ui.aiT)return;if(i)i.value='';
  const k=ui.aiK=(ui.aiK||0)+1;ui.ai.push({r:'u',h:esc(q)});ui.aiT=1;aiRender();
  setTimeout(()=>{if(k!==ui.aiK)return;let h;try{h=aiReply(q)}catch(e){h='Aduh, aku bingung sebentar 😅 Coba tanya dengan cara lain ya.'}ui.aiT=0;ui.ai.push({r:'a',h});aiRender()},250)}
function aiReset(){ui.aiK=(ui.aiK||0)+1;ui.aiT=0;ui.ai=[{r:'a',h:aiHello()}];aiRender()}
function closeAI(){const d=$('ai');if(d)d.remove()}

const OPR=/[+\-×÷]/,OPX=/^[+\-×÷]$/;
function calcEval(e){
  const m=e.match(/\d*\.?\d+%?|[+\-×÷]/g)||[],t=[],val=x=>typeof x==='string'&&x.endsWith('%')?parseFloat(x)/100:+x;
  for(let i=0;i<m.length;i++){if(m[i]==='-'&&(!t.length||OPX.test(t[t.length-1]))&&i+1<m.length&&!OPX.test(m[i+1]))t.push('-'+m[++i]);else t.push(m[i])}
  const r=[t[0]];
  for(let i=1;i<t.length;i+=2){const op=t[i],b=t[i+1];if(op==='×'||op==='÷'){const a=val(r.pop());r.push(op==='×'?a*val(b):a/val(b))}else r.push(op,b)}
  let v=val(r[0]);for(let i=1;i<r.length;i+=2){const b=r[i+1],x=typeof b==='string'&&b.endsWith('%')?v*parseFloat(b)/100:val(b);v=r[i]==='+'?v+x:v-x}return v}
function kc(k){let e=ui.cx||'';
  if(k==='C')e='';else if(k==='⌫')e=e.slice(0,-1);
  else if(k==='='){const v=calcEval(e);if(e&&isFinite(v))e=String(+v.toFixed(8))}
  else if('+-×÷'.includes(k)){if(!e){if(k==='-')e='-'}else if(e==='-'){}else if(k==='-'&&/[×÷]$/.test(e))e+=k;else e=e.replace(/[+\-×÷]+$/,'')+k}
  else if(k==='%'){if(/\d$/.test(e))e+='%'}
  else if(e.endsWith('%')){}
  else if(k===','){const l=e.split(OPR).pop();if(!l.includes('.'))e+=l===''?'0.':'.'}
  else e+=k;
  ui.cx=e;cxRender()}
function cxRender(){const ce=$('cxE'),cr=$('cxR');if(!ce||!cr)return;const e=ui.cx||'';ce.textContent=e.replace(/\./g,',');const v=e&&!OPR.test(e.slice(-1))?calcEval(e):NaN;
  cr.textContent=isFinite(v)?v.toLocaleString('id-ID',{maximumFractionDigits:6}):(e?'…':'0')}
function initCx(){const ck=$('cxK');if(!ck)return;ck.innerHTML=['C','⌫','%','÷','7','8','9','×','4','5','6','-','1','2','3','+','0','00',',','='].map(k=>`<button class="btn${k==='='?' pri':''}" style="padding:.85rem 0;font-size:1.05rem" onclick="kc('${k}')">${k}</button>`).join('');cxRender()}
function openCalc(){
  modal('Kalkulator',`<div class="tile text-right"><p id="cxE" class="text-xs mu" style="min-height:1.1rem;word-break:break-all"></p><p id="cxR" class="num text-3xl mt-0.5 break-all">0</p></div><div id="cxK" class="grid grid-cols-4 gap-2"></div>`);
  initCx();
}

const refNo=h=>'TB-'+h.ts.toString(36).toUpperCase()+'-'+h.pid;
function receipt(i){const h=S.hist[i];if(!h)return;const tx=!isView()&&(h.type==='setor'||h.type==='tarik');
  const nom=h.type==='bunga'?rpSm(h.amt,2):rp(h.amt);
  modal('Bukti transaksi',`<div class="text-sm space-y-1">${[['No. Ref',refNo(h)],['Tanggal',dayLabel(h.ts)+', '+timeStr(h.ts)],['Kantong',esc(h.name)],['Jenis',hLab(h)],['Nominal',nom],...(h.type==='bunga'?[['Rincian',`Kotor ${rpSm(h.g,4)} − fee ${rpSm(h.t,4)}`]]:[]),['Catatan',esc(h.note||'-')]].map(r=>`<p class="flex justify-between gap-3"><span class="mu">${r[0]}</span><b class="text-right">${r[1]}</b></p>`).join('')}</div><div class="grid gap-2"><button class="btn pri" onclick="copyRc(${i})">Salin bukti transaksi</button>${tx?`<button class="btn" onclick="editNote(${i})">Edit catatan</button><button class="btn bad" onclick="voidTx(${i})">Batalkan transaksi</button>`:''}</div>`)}
function copyRc(i){const h=S.hist[i],t=['BUKTI TRANSAKSI','No. Ref : '+refNo(h),'Tanggal : '+dayLabel(h.ts)+', '+timeStr(h.ts),'Kantong : '+h.name,'Jenis   : '+hLab(h).replace(/&amp;/g,'&'),'Nominal : '+fmt(h.amt),h.note?'Catatan : '+h.note:'','Ramadhani mubarak'].filter(Boolean).join('\n');
  safeCopy(t);toast('Bukti transaksi disalin')}
function editNote(i){if(isView())return;const h=S.hist[i];modal('Edit catatan',fld('fNote','Catatan',h.note||''),()=>{h.note=$('fNote').value.trim();save();render();toast('Catatan diperbarui')})}
function voidTx(i){if(isView())return;const h=S.hist[i],p=getP(h.pid);if(!p)return;
  modal('Batalkan transaksi?',`<p class="text-sm">${hLab(h)} ${rp(h.amt)} akan dibatalkan dan saldo ${esc(p.name)} dikembalikan.</p>`,()=>{
    const exec=()=>{
      const idx=S.hist.indexOf(h);if(idx<0)return;
      if(h.type==='setor'){if(p.bal<h.amt-1e-9){toast('Saldo tidak cukup untuk membatalkan setoran ini');return}p.bal-=h.amt}else p.bal+=h.amt;
      S.hist.splice(idx,1);save();render();toast('Transaksi dibatalkan');
    };
    if(h.type==='setor'&&withdrawPinMode(p)){requirePocketPin(p,`Batalkan setoran <b class="num">${rp(h.amt)}</b> pada <b>${esc(p.name)}</b>.`,exec);return false}
    if(h.type==='setor'&&p.bal<h.amt-1e-9)return'Saldo tidak cukup untuk membatalkan setoran ini.';
    exec();
  },'Ya, batalkan','bad')}

function modal(title,body,ok,label,cls){
  ui.repPid=null;ui.repDef=false;ui.repSelKey='';ui.repLastKey='';
  const m=$('modal');
  m.innerHTML=`<div class="card modal-card"><h3 class="font-extrabold text-lg mb-3">${title}</h3><div class="space-y-3">${body}</div><p id="err" class="text-sm mt-2" style="color:var(--bad)"></p><div class="flex gap-2 mt-4"><button class="btn flex-1" onclick="closeM()">${ok?'Batal':'Tutup'}</button>${ok?`<button id="okb" class="btn ${cls||'pri'} flex-1">${label||'Simpan'}</button>`:''}</div></div>`;
  m.classList.remove('hidden');m.classList.add('flex');
  if(ok)$('okb').onclick=()=>{const r=ok();if(typeof r==='string'&&r)$('err').textContent=r;else if(r!==false)closeM()};
}
function closeM(){ui.repPid=null;ui.repDef=false;ui.repSelKey='';ui.repLastKey='';const m=$('modal');m.classList.add('hidden');m.classList.remove('flex');m.innerHTML=''}
const fld=(id,lab,val,extra='')=>`<label class="block text-sm"><span class="mu">${lab}</span><input id="${id}" class="inp mt-1" value="${esc(val)}" ${extra}></label>`;
const getP=id=>S.pk.find(p=>p.id===id);

function addPocket(){if(isView())return;
  modal('Tambah tabungan',pocketForm(),()=>{
    const f=readForm();if(f.err)return f.err;
    const commit=()=>{
      const id=S.nid++;
      S.pk.push({id,name:f.n,bal:0,int:0,mgrTot:0,mgrOut:0,rate:null,goal:f.g,wish:f.wish,freq:f.freq,lockUntil:f.lockUntil,msHit:[],icon:f.i,color:f.c,pinMode:f.pm,pinHash:f.pm==='custom'?hashPin(f.newPin,'pk:'+id):null,streak:{used:0,startTs:0,dead:false},rew:{rate:0,day:'',month:'',mCount:0,lastGame:''},ch:null});
      save();render();toast('Tabungan ditambahkan');
    };
    if(f.pm==='mgr'&&!hasMgrPin()){
      setupMgrPin('Buat PIN Pengelola','Kamu memilih PIN Pengelola untuk kantong ini. Buat PIN 4–6 digit terlebih dahulu.',()=>{commit();closeM()});
      return false;
    }
    commit();
  },'Tambah');
}
function editPocket(id){if(isView())return;
  const p=getP(id);
  modal('Ubah tabungan',pocketForm(p)+fld('fRate','Bunga khusus % per tahun (kosongkan = ikut bunga global)',p.rate!=null?p.rate:'','inputmode="decimal" placeholder="ikut global"')+`<button class="btn bad w-full" onclick="delPocket(${id})">Hapus tabungan ini</button>`,()=>{
    const f=readForm(p);if(f.err)return f.err;
    const rv=$('fRate').value.trim().replace(',','.');let r=null;
    if(rv!==''){r=parseFloat(rv);if(isNaN(r)||r<0||r>100)return'Bunga harus 0–100.'}
    const oldMode=withdrawPinMode(p);
    const pinChanged=(p.pinMode||'global')!==f.pm||!!f.newPin;
    const commit=()=>{
      const oldName=p.name;
      p.name=f.n;p.goal=f.g;p.wish=f.wish;p.freq=f.freq;p.lockUntil=f.lockUntil;p.icon=f.i;p.color=f.c;p.rate=r;
      p.pinMode=f.pm;
      if(f.pm==='custom'&&f.newPin)p.pinHash=hashPin(f.newPin,'pk:'+p.id);
      else if(f.pm!=='custom')p.pinHash=null;
      S.hist.forEach(h=>{if(h.pid===id)h.name=f.n;if(h.type==='transfer'&&(h.otherPid===id||(h.otherPid==null&&h.other===oldName)))h.other=f.n});
      (S.mgrW||[]).forEach(w=>{if(w.pid===id)w.name=f.n});
      save();render();toast('Perubahan disimpan');
    };
    const needSetupMgr=f.pm==='mgr'&&!hasMgrPin();
    const afterVerify=()=>{
      if(needSetupMgr){
        setupMgrPin('Buat PIN Pengelola','Buat PIN Pengelola 4–6 digit untuk mengaktifkan kunci penarikan pada kantong ini.',()=>{commit();closeM()});
        return false;
      }
      commit();
    };
    if(oldMode&&pinChanged){
      requirePocketPin(p,`Verifikasi PIN untuk mengubah pengaturan kunci pada <b>${esc(p.name)}</b>.`,afterVerify);
      return false;
    }
    if(needSetupMgr)return afterVerify();
    commit();
  });
}
function delPocket(id){if(isView())return;
  const p=getP(id),rem=slotMgrRaw(p);
  const feeNote=rem>1e-9?`<p class="text-xs p-2.5 rounded-lg" style="background:var(--in);color:var(--am)">Sisa fee pengelola <b>${rpSm(rem,4)}</b> dari slot ini tetap aman dan dipindahkan ke kartu <b>Arsip / kantong terhapus</b> di menu Pengelola.</p>`:'';
  modal('Hapus tabungan?',`<p class="text-sm">Tabungan “${esc(p.name)}” dengan saldo ${rp(p.bal)} akan dihapus beserta riwayat mutasinya. Tindakan ini tidak bisa dibatalkan.</p>${feeNote}`,()=>{
    const exec=()=>{
      S.mgrArchTot=(S.mgrArchTot||0)+(p.mgrTot||0);
      S.mgrArchOut=(S.mgrArchOut||0)+(p.mgrOut||0);
      S.pk=S.pk.filter(x=>x.id!==id);S.hist=S.hist.filter(h=>h.pid!==id);if(S.game&&S.game.pk)delete S.game.pk[id];S.mgr=mgrTotAll();save();render();toast('Tabungan dihapus');
    };
    if(withdrawPinMode(p)){requirePocketPin(p,`Verifikasi PIN untuk menghapus kantong <b>${esc(p.name)}</b>.`,exec);return false}
    exec();
  },'Ya, hapus','bad');
}
function money(id,dir){if(isView())return;
  const p=getP(id),setor=dir>0;
  if(!setor&&isTimeLocked(p)){toast('Dana terkunci hingga '+fmtYmd(p.lockUntil));return}
  const mgrRem=!setor?slotMgrAv(p):0,needPin=!setor&&!!withdrawPinMode(p);
  const settleInfo=mgrRem>1e-9?`<p class="text-xs p-2.5 rounded-lg" style="background:var(--in)">Jika tarik semua, serahkan ke penabung <b class="num">${rp(p.bal)}</b>. Fee pengelola slot ini <b class="num" style="color:var(--am)">${rpSm(mgrRem,4)}</b> tetap terpisah dan siap dicairkan di menu Pengelola.</p>`:'';
  modal((setor?'Setor ke ':'Tarik dari ')+esc(p.name),`<p class="text-sm mu">Saldo saat ini ${rp(p.bal)}</p>${settleInfo}`+amtBlock('fAmt',setor?null:p.bal)+fld('fNote','Catatan (opsional)','','placeholder="mis. uang saku, jajan, bonus"'),()=>{
    const rawIn=numOf('fAmt'),a=setor?rawIn:snapAmt(rawIn,p.bal,isAllPicked('fAmt'));
    if(!(a>0))return'Masukkan jumlah lebih dari 0.';
    if(!setor&&a>p.bal+1e-9)return'Saldo tidak cukup.';
    const amt=setor?a:Math.min(a,p.bal),note=$('fNote').value.trim();
    const exec=()=>{
      const preStreak=!setor?pocketStreakInfo(p):null;
      p.bal+=setor?amt:-amt;if(p.bal<1e-9)p.bal=0;
      const ts=vnow();
      S.hist.push({ts,type:setor?'setor':'tarik',pid:p.id,name:p.name,amt,note});
      if(setor){
        if(!p.streak)p.streak={used:0,startTs:0,dead:false};
        if(p.streak.dead||!p.streak.startTs){p.streak.dead=false;p.streak.startTs=ts}
        checkMilestones(p);
      }else if(preStreak&&preStreak.days>0){
        if(!p.streak)p.streak={used:0,startTs:0,dead:false};
        if(preStreak.rem>0){
          save();render();
          setTimeout(()=>promptStreakShield(p.id,preStreak),60);
          return;
        }else{
          p.streak.dead=true;p.streak.startTs=ts;
        }
      }
      save();render();
      if(!setor&&preStreak&&preStreak.days>0&&preStreak.rem<=0){
        toast('Penarikan berhasil · Streak padam (jatah pelindung habis)',3200);
      }else{
        toast(!setor&&p.bal===0&&mgrRem>1e-9?'Saldo kosong · fee pengelola '+rpSm(mgrRem,mgrRem<1?4:2)+' siap dicairkan':(setor?'Setoran berhasil':'Penarikan berhasil'));
      }
    };
    if(needPin){
      requirePocketPin(p,`Konfirmasi tarik <b class="num">${rp(amt)}</b> dari <b>${esc(p.name)}</b>.`,exec);
      return false;
    }
    exec();
  },setor?'Setor':(needPin?'Lanjut (PIN)':'Tarik'),setor?'ok':'pri');
}
function tSync(){const p=getP(+$('tF').value);if(p)$('tB').textContent='Saldo: '+rp(p.bal)+(withdrawPinMode(p)?' · dilindungi PIN':'')}
function transfer(){if(isView())return;
  if(S.pk.length<2)return modal('Transfer antar kantong','<p class="text-sm">Butuh minimal 2 kantong tabungan.</p>');
  const opt=sel=>S.pk.map(p=>`<option value="${p.id}"${p.id===sel?' selected':''}>${p.icon||'🌱'} ${esc(p.name)}</option>`).join('');
  modal('Transfer antar kantong',`<label class="block text-sm"><span class="mu">Dari</span><select id="tF" class="inp mt-1" onchange="tSync()">${opt(S.pk[0].id)}</select></label><label class="block text-sm"><span class="mu">Ke</span><select id="tT" class="inp mt-1">${opt(S.pk[1].id)}</select></label><p id="tB" class="text-xs mu"></p>`+amtBlock('fAmt',true)+fld('fNote','Catatan (opsional)','','placeholder="mis. pindah dana"'),()=>{
    const f=getP(+$('tF').value),t=getP(+$('tT').value);
    const a=snapAmt(numOf('fAmt'),f.bal,isAllPicked('fAmt'));
    if(f.id===t.id)return'Pilih dua kantong yang berbeda.';
    if(isTimeLocked(f))return'Kantong '+f.name+' sedang terkunci hingga '+fmtYmd(f.lockUntil)+'.';
    if(!(a>0))return'Masukkan jumlah lebih dari 0.';
    if(a>f.bal+1e-9)return'Saldo tidak cukup.';
    const amt=Math.min(a,f.bal),note=$('fNote').value.trim();
    const exec=()=>{
      f.bal=f.bal-amt<1e-9?0:f.bal-amt;t.bal+=amt;const ts=vnow();
      S.hist.push({ts,type:'transfer',dir:'out',pid:f.id,name:f.name,other:t.name,otherPid:t.id,amt,note},{ts,type:'transfer',dir:'in',pid:t.id,name:t.name,other:f.name,otherPid:f.id,amt,note});
      save();render();toast('Transfer berhasil');
    };
    if(withdrawPinMode(f)){
      requirePocketPin(f,`Konfirmasi transfer <b class="num">${rp(amt)}</b> dari <b>${esc(f.name)}</b> ke <b>${esc(t.name)}</b>.`,exec);
      return false;
    }
    exec();
  },'Transfer');
  tSync();
}

function manageMgrPin(){if(isView())return;
  if(!hasMgrPin()){
    setupMgrPin('Buat PIN Pengelola','PIN ini dipakai untuk membuka menu Pengelola dan setiap kali mencairkan keuntungan.',()=>openSettings());
    return;
  }
  requireMgrPin('Masukkan PIN Pengelola saat ini untuk mengganti PIN.',()=>{
    setupMgrPin('Ubah PIN Pengelola','Masukkan PIN Pengelola baru (4–6 digit angka).',()=>openSettings());
    return false;
  });
}

function openSettings(){if(isView())return;
  const mp=hasMgrPin(),wdOn=!!(S.sec.wdPinAll&&mp),taOn=S.set.tierAuto!==false;
  modal('Pengaturan',
    `<div class="set-sec">
      <p class="set-sec-t">Imbal Hasil &amp; Jadwal</p>
      <div class="set-row">
        <label for="sRate">Imbal hasil dasar (%)<small>Dipakai jika otomatis lencana nonaktif (0 = nonaktif)</small></label>
        <input id="sRate" class="inp" inputmode="decimal" value="${esc(String(S.set.rate).replace('.',','))}">
      </div>
      <div class="set-row">
        <label for="sTax">Fee pengelola dasar (%)<small>Potongan atas imbal hasil</small></label>
        <input id="sTax" class="inp" inputmode="decimal" value="${esc(String(S.set.tax).replace('.',','))}">
      </div>
      <div class="set-row">
        <label for="sHour">Jam pencairan harian<small>Waktu masuk imbal hasil harian</small></label>
        <input id="sHour" class="inp" type="time" value="${esc(hh())}">
      </div>
      <label class="sw-box">
        <div><p class="text-xs sm:text-sm font-bold">Keuntungan lencana otomatis</p><p class="text-[11px] mu">Imbal hasil (2,5%–3,5%), fee (10%–5,5%), &amp; jatah streak otomatis naik mengikuti lencana.</p></div>
        <input id="sTierAuto" type="checkbox"${taOn?' checked':''}>
      </label>
    </div>
    <div class="set-sec">
      <p class="set-sec-t">Tampilan &amp; Hemat Data</p>
      <label class="sw-box">
        <div><p class="text-xs sm:text-sm font-bold">Bulatkan mata uang</p><p class="text-[11px] mu">Tanpa koma desimal. Pecahan harian tetap dihitung penuh.</p></div>
        <input id="sRound" type="checkbox"${isRound()?' checked':''}>
      </label>
      <label class="sw-box">
        <div><p class="text-xs sm:text-sm font-bold">Mode Super Hemat Data <span class="saver-pill ml-1">0 KB Aset</span></p><p class="text-[11px] mu">Semua aset web lokal tanpa CDN, gabungkan kirim Gist, jeda pantau 4 mnt, &amp; kurs 1×/24 jam.</p></div>
        <input id="sSaveData" type="checkbox"${isDataSaver()?' checked':''}>
      </label>
      <label class="sw-box">
        <div><p class="text-xs sm:text-sm font-bold">Sinkron kurs mata uang otomatis</p><p class="text-[11px] mu">Ambil kurs terbaru secara diam-diam saat online (~3 KB).</p></div>
        <input id="sFxAuto" type="checkbox"${isFxAuto()?' checked':''}>
      </label>
    </div>
    <div class="set-sec">
      <p class="set-sec-t">Keamanan &amp; PIN</p>
      <div class="sw-box" style="cursor:default">
        <div><p class="text-xs sm:text-sm font-bold">PIN Pengelola <span class="pill ml-1" style="background:${mp?'rgba(11,122,85,.14)':'var(--card)'};color:${mp?'var(--ok)':'var(--mu)'}">${mp?'Aktif':'Belum diatur'}</span></p><p class="text-[11px] mu">Wajib untuk menu Pengelola &amp; pencairan.</p></div>
        <button type="button" class="btn text-xs whitespace-nowrap" onclick="manageMgrPin()">${mp?'Ubah PIN':'Buat PIN'}</button>
      </div>
      <label class="sw-box">
        <div><p class="text-xs sm:text-sm font-bold">Wajib PIN saat tarik tabungan</p><p class="text-[11px] mu">Bisa juga diatur khusus per kantong.</p></div>
        <input id="sWdPin" type="checkbox"${wdOn?' checked':''}>
      </label>
    </div>
    <div class="set-sec">
      <div class="flex items-center justify-between gap-2">
        <p class="set-sec-t">Cadangan Data</p>
        ${(()=>{const d=PF.lastBackup?Math.floor((Date.now()-PF.lastBackup)/864e5):999;return d>=7?`<span class="pill" style="background:rgba(251,191,36,.15);color:var(--am)">${PF.lastBackup?`Sudah ${d}h belum backup`:'Belum pernah backup'}</span>`:`<span class="pill" style="background:rgba(52,211,153,.14);color:var(--ok)">Backup ${d===0?'hari ini':d+'h lalu'}</span>`})()}
      </div>
      <div class="set-grid-2">
        <button type="button" class="btn text-xs sm:text-sm" onclick="exportData()">Ekspor Teks</button>
        <button type="button" class="btn text-xs sm:text-sm" onclick="importData()">Impor Teks</button>
        <button type="button" class="btn text-xs sm:text-sm" onclick="dlJson()">Unduh (.json)</button>
        <label class="btn text-xs sm:text-sm text-center cursor-pointer flex items-center justify-center">Unggah (.json)<input type="file" accept=".json,application/json" class="hidden" onchange="upJson(this)"></label>
      </div>
      <button type="button" class="btn pri w-full text-xs sm:text-sm" onclick="quickBackupWa()">⚡ Cadangan Cepat ke WA / Catatan (Termasuk Hutang)</button>
      <button type="button" class="btn w-full text-xs sm:text-sm" onclick="dlCsv()">Ekspor Riwayat (.csv)</button>
    </div>`,
  ()=>{
    const r=parseFloat($('sRate').value.replace(',','.')),x=parseFloat($('sTax').value.replace(',','.'));
    if(isNaN(r)||r<0||r>100)return'Imbal hasil harus 0–100.';
    if(isNaN(x)||x<0||x>100)return'Fee harus 0–100.';
    const [h,m]=($('sHour').value||'01:00').split(':').map(Number);
    const round=$('sRound').checked,wantWd=$('sWdPin').checked,tierAuto=$('sTierAuto').checked;
    const saveData=$('sSaveData')?$('sSaveData').checked:true,fxAuto=$('sFxAuto')?$('sFxAuto').checked:true;
    const commit=wdVal=>{
      S.set={rate:r,tax:x,h:h||0,m:m||0,round,tierAuto};
      S.sec.wdPinAll=wdVal;
      PF.saveData=saveData;PF.fxAuto=fxAuto;savePF();
      if(isView()&&ui.viewGistId)startViewerPolling();
      save();render();toast('Pengaturan disimpan');
      if(fxAuto)autoSyncFxRates(false);
    };
    if(wantWd&&!hasMgrPin()){
      setupMgrPin('Buat PIN Pengelola','Buat PIN Pengelola 4–6 digit untuk mengaktifkan PIN penarikan tabungan.',()=>{commit(true);closeM()});
      return false;
    }
    if(wdOn&&!wantWd&&hasMgrPin()){
      requireMgrPin('Masukkan PIN Pengelola untuk menonaktifkan wajib PIN tarik tabungan.',()=>commit(false));
      return false;
    }
    commit(wantWd);
  });
}
function exportData(){if(isView())return;
  modal('Ekspor data',`<p class="text-sm mu">Salin teks ini lalu simpan di catatan atau kirim ke dirimu sendiri. Tempel lewat menu Impor untuk memulihkan.</p><textarea id="xj" class="inp" rows="7" readonly>${esc(JSON.stringify(S))}</textarea><button class="btn pri w-full" onclick="copyJ()">Salin teks</button>`);
}
function copyJ(){PF.lastBackup=Date.now();savePF();const t=$('xj');t.select();safeCopy(t.value);toast('Teks disalin');$('err').style.color='var(--ok)';$('err').textContent='Teks dipilih dan disalin. Bila belum, tahan lalu salin manual.'}
function quickBackupWa(){if(isView())return;
  PF.lastBackup=Date.now();savePF();
  const raw=JSON.stringify(S);
  safeCopy(raw);
  const tot=S.pk.reduce((a,p)=>a+(p.bal||0),0),dh=(S.debts||[]).filter(d=>d.status!=='paid').length;
  const summary=`CADANGAN TABUNGAN (${shortDate(vnow())})\nKantong: ${S.pk.length} · Total Saldo: ${fmt(tot,0)} · Hutang/Piutang aktif: ${dh}\n(Teks JSON cadangan sudah disalin ke clipboard — tempel di chat WA pribadi atau Catatan untuk menyimpan.)`;
  toast('Data cadangan disalin! Membuka opsi simpan…',3200);
  if(navigator.share){navigator.share({title:'Cadangan Tabungan',text:raw}).catch(()=>{})}
  else{
    const wa='https://wa.me/?text='+encodeURIComponent(raw.length<=3500?raw:summary);
    try{window.open(wa,'_blank','noopener')}catch(e){}
  }
}
function importData(){if(isView())return;
  modal('Impor data',`<p class="text-sm mu">Tempel teks hasil ekspor. Data saat ini akan diganti.</p><textarea id="ij" class="inp" rows="7" placeholder='{"set":...}'></textarea>`,()=>{
    let d;try{d=JSON.parse($('ij').value)}catch(e){return'Teks bukan data yang valid.'}
    if(!d||!d.set||!Array.isArray(d.pk)||!Array.isArray(d.hist))return'Format data tidak dikenali.';
    const hadGame=hasValidGame(d);clearBadgeToast();S=Object.assign(def(),d);if(S.last==null)S.last=prevB(vnow());migrateAll(!hadGame);ui.mgrUnlocked=false;catchUp();evalAllBadges({silent:true,backfill:false});save();if(ui.v===4)enterTab(1);render();toast('Data diimpor');
  },'Impor');
}

// Sistem Pencapaian (berdasarkan total setoran) dan Rapor Penabung (tidak mengubah saldo, bunga, pajak, atau riwayat)
const TIERS=[
  {id:'tier_penabung',min:0,max:300000,tag:'< Rp300rb',name:'Penabung',rate:2.5,fee:10,quota:1,icon:'coin',col:'#34D399',bg:'rgba(52,211,153,.15)',bd:'rgba(52,211,153,.42)',pCol:'#047857',pBg:'#ECFDF5',desc:'Imbal 2,50%/thn · Fee 10% · Streak 1×',check:c=>c.depSum>0},
  {id:'tier_nasabah',min:300000,max:1000000,tag:'Rp300rb',name:'Nasabah',rate:2.7,fee:9,quota:2,icon:'shield',col:'#38BDF8',bg:'rgba(56,189,248,.16)',bd:'rgba(56,189,248,.45)',pCol:'#0369A1',pBg:'#F0F9FF',desc:'Imbal 2,70%/thn · Fee 9% · Streak 2×',check:c=>c.depSum+1e-9>=300000},
  {id:'tier_investor',min:1000000,max:5000000,tag:'Rp1jt',name:'Investor',rate:2.85,fee:8.25,quota:3,icon:'star',col:'#60A5FA',bg:'rgba(96,165,250,.17)',bd:'rgba(96,165,250,.48)',pCol:'#1D4ED8',pBg:'#EFF6FF',desc:'Imbal 2,85%/thn · Fee 8,25% · Streak 3×',check:c=>c.depSum+1e-9>=1000000},
  {id:'tier_investor_1',min:5000000,max:10000000,tag:'Rp5jt',name:'Investor Muda',rate:3.0,fee:7.5,quota:4,icon:'star',col:'#818CF8',bg:'rgba(129,140,248,.18)',bd:'rgba(129,140,248,.5)',pCol:'#4338CA',pBg:'#EEF2FF',desc:'Imbal 3,00%/thn · Fee 7,50% · Streak 4×',check:c=>c.depSum+1e-9>=5000000},
  {id:'tier_investor_2',min:10000000,max:25000000,tag:'Rp10jt',name:'Investor Andal',rate:3.15,fee:6.75,quota:5,icon:'target',col:'#C084FC',bg:'rgba(192,132,252,.18)',bd:'rgba(192,132,252,.5)',pCol:'#7E22CE',pBg:'#FAF5FF',desc:'Imbal 3,15%/thn · Fee 6,75% · Streak 5×',check:c=>c.depSum+1e-9>=10000000},
  {id:'tier_investor_3',min:25000000,max:50000000,tag:'Rp25jt',name:'Investor Ulung',rate:3.35,fee:6.0,quota:6,icon:'target',col:'#FB7185',bg:'rgba(251,113,133,.18)',bd:'rgba(251,113,133,.5)',pCol:'#BE123C',pBg:'#FFF1F2',desc:'Imbal 3,35%/thn · Fee 6,00% · Streak 6×',check:c=>c.depSum+1e-9>=25000000},
  {id:'tier_investor_4',min:50000000,max:75000000,tag:'Rp50jt',name:'Investor Utama',rate:3.55,fee:5.25,quota:7,icon:'award',col:'#FBBF24',bg:'rgba(251,191,36,.18)',bd:'rgba(251,191,36,.52)',pCol:'#B45309',pBg:'#FFFBEB',desc:'Imbal 3,55%/thn · Fee 5,25% · Streak 7×',check:c=>c.depSum+1e-9>=50000000},
  {id:'tier_investor_5',min:75000000,max:100000000,tag:'Rp75jt',name:'Investor Elit',rate:3.75,fee:4.5,quota:8,icon:'award',col:'#FDE047',bg:'rgba(253,224,71,.2)',bd:'rgba(253,224,71,.58)',pCol:'#A16207',pBg:'#FEFCE8',desc:'Imbal 3,75%/thn · Fee 4,50% · Streak 8×',check:c=>c.depSum+1e-9>=75000000},
  {id:'tier_investor_prioritas',min:100000000,max:250000000,tag:'≥ Rp100jt',name:'Investor Prioritas',rate:4.0,fee:3.8,quota:10,prio:true,icon:'crown',col:'#F5D061',bg:'rgba(245,208,97,.22)',bd:'rgba(245,208,97,.78)',pCol:'#92600A',pBg:'#FEF9C3',desc:'Imbal 4,00%/thn · Fee 3,80% · Streak 10×',check:c=>c.depSum+1e-9>=100000000}
];
const badgeStyleVars=b=>`--bc:${b.col||'#34D399'};--bb:${b.bg||'rgba(52,211,153,.15)'};--bd:${b.bd||'rgba(52,211,153,.42)'}`;
const BADGES=TIERS;
const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const cleanZero=x=>Math.abs(x)<1e-9?0:x;
const shortDate=ts=>new Date(ts).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const getPocketBadges=pid=>(S&&S.game&&S.game.pk&&S.game.pk[pid]&&S.game.pk[pid].badges)?S.game.pk[pid].badges:{};

function pocketDepositTotal(pid,rows,src){
  const st=src||S;
  if(isView()&&ui.viewTrunc&&!rows&&!src){
    const pk=getP(pid);
    if(pk&&typeof pk._dep==='number')return cleanZero(pk._dep);
  }
  const list=rows||st.hist.filter(h=>h.pid===pid);
  let sum=0;
  for(let i=0;i<list.length;i++)if(list[i].type==='setor')sum+=list[i].amt||0;
  return cleanZero(sum);
}

const FLAME_PAL=[
  {lv:0,name:'Padam',col:'#94A0B4',core:'#CBD5E1',bg:'rgba(148,160,180,.1)',bd:'rgba(148,160,180,.25)'},
  {lv:1,name:'Api Kecil',col:'#FB923C',core:'#FED7AA',bg:'rgba(251,146,60,.14)',bd:'rgba(251,146,60,.38)'},
  {lv:2,name:'Api Hangat',col:'#F59E0B',core:'#FEF08A',bg:'rgba(245,158,11,.15)',bd:'rgba(245,158,11,.42)'},
  {lv:3,name:'Api Menyala',col:'#F97316',core:'#FDE047',bg:'rgba(249,115,22,.16)',bd:'rgba(249,115,22,.46)'},
  {lv:4,name:'Api Membara',col:'#EF4444',core:'#FCA5A5',bg:'rgba(239,68,68,.17)',bd:'rgba(239,68,68,.48)'},
  {lv:5,name:'Api Panas',col:'#EC4899',core:'#FBCFE8',bg:'rgba(236,72,153,.18)',bd:'rgba(236,72,153,.52)'},
  {lv:6,name:'Api Ungu',col:'#A855F7',core:'#E9D5FF',bg:'rgba(168,85,247,.18)',bd:'rgba(168,85,247,.52)'},
  {lv:7,name:'Api Biru',col:'#38BDF8',core:'#E0F2FE',bg:'rgba(56,189,248,.19)',bd:'rgba(56,189,248,.55)'},
  {lv:8,name:'Api Inti',col:'#7DD3FC',core:'#FFFFFF',bg:'rgba(125,211,252,.22)',bd:'rgba(224,242,254,.65)'}
];
function flameSvg(lv,size=14){
  const p=FLAME_PAL[Math.min(FLAME_PAL.length-1,Math.max(0,lv|0))];
  const sc=lv<=0?.82:Math.min(1.18,.86+lv*0.045);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="transform:scale(${sc.toFixed(2)})" aria-hidden="true"><path d="M12.3 2.4c.5 3.2-1.8 5.1-3.1 6.7-1.4 1.7-2.2 3.4-2.2 5.4a5.5 5.5 0 0 0 11 0c0-3.2-1.9-5.6-3.7-7.7-.6-.7-1.3-1.5-1.5-2.6-.1-.6-.4-1.2-.5-1.8z" fill="${p.col}" opacity="${lv===0?.45:1}"/><path d="M12 10.6c.4 1.5-.6 2.5-1.2 3.3-.6.7-1 1.5-1 2.4a2.7 2.7 0 0 0 5.4 0c0-1.6-.9-2.7-1.8-3.8-.5-.6-1-1.2-1.4-1.9z" fill="${p.core}" opacity="${lv===0?.25:.92}"/></svg>`;
}
function streakFlameStage(days){
  if(days<=0)return{...FLAME_PAL[0],nextDays:1,pct:0};
  const baseSteps=[1,7,20,35,50];
  if(days<50){
    let idx=1;
    for(let i=0;i<baseSteps.length;i++)if(days>=baseSteps[i])idx=i+1;
    const curMin=baseSteps[idx-1],nxt=baseSteps[idx]||50;
    const p=FLAME_PAL[Math.min(idx,4)];
    return{...p,lv:idx,nextDays:nxt,pct:Math.min(100,Math.max(0,(days-curMin)/Math.max(1,nxt-curMin)*100))};
  }
  // Setelah 50 hari, setiap tingkat berikutnya naik 1,25x lipat dari 50 hari
  let lv=5,curMin=50,nxt=Math.round(50*1.25);
  while(days>=nxt&&lv<20){curMin=nxt;nxt=Math.round(nxt*1.25);lv++}
  const pal=FLAME_PAL[Math.min(FLAME_PAL.length-1,lv)];
  const label=lv>=FLAME_PAL.length?`${pal.name} Lv.${lv}`:pal.name;
  return{...pal,name:label,lv,nextDays:nxt,pct:Math.min(100,Math.max(0,(days-curMin)/Math.max(1,nxt-curMin)*100))};
}
function pocketStreakInfo(p,rows){
  const pk=typeof p==='object'?p:getP(p);
  const pid=pk?pk.id:p;
  const list=rows||S.hist.filter(h=>h.pid===pid);
  const tier=tierOfPocket(pk);
  const gBonus=(pk&&typeof dailyDepositStatus==='function'&&dailyDepositStatus(pk.id).goldDisc)?1:0;
  const quota=(tier.quota||1)+gBonus;
  const st=pk&&pk.streak?pk.streak:{used:0,startTs:0,dead:false};
  const used=Math.max(0,+st.used||0),rem=Math.max(0,quota-used);
  let days=0;
  if(!st.dead&&list.length){
    let base=st.startTs||0;
    if(!base){
      let lastTarik=0,earliest=Infinity;
      for(let i=0;i<list.length;i++){
        const h=list[i];
        if(h.ts<earliest)earliest=h.ts;
        if(h.type==='tarik'&&h.ts>lastTarik)lastTarik=h.ts;
      }
      base=lastTarik||earliest;
    }
    days=Math.max(0,Math.floor((vnow()-base)/86400000));
    if(days===0&&list.some(h=>h.type==='setor'&&h.ts>=base))days=1;
  }
  const fl=streakFlameStage(days);
  return{days,quota,used,rem,dead:!!st.dead||days<=0,...fl};
}
function pocketStreakDays(pid,rows){
  const pk=getP(pid);
  return pk?pocketStreakInfo(pk,rows).days:0;
}
function promptStreakShield(pid,pre){
  const p=getP(pid);if(!p)return;
  modal('Pelindung Streak',
    `<div class="tile text-center space-y-2 py-4">
      <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl" style="background:${pre.bg};border:1px solid ${pre.bd}">${flameSvg(pre.lv,28)}</div>
      <p class="font-extrabold text-base">Streak ${pre.days} hari (${esc(pre.name)}) terancam padam!</p>
      <p class="text-xs mu">Kamu baru saja melakukan penarikan pada <b>${esc(p.name)}</b>. Gunakan 1× jatah pelindung agar api tetap menyala?</p>
      <p class="text-xs font-bold" style="color:var(--pri)">Sisa jatah pelindung: ${pre.rem} dari ${pre.quota}×</p>
    </div>
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn bad text-xs sm:text-sm" onclick="resolveStreakShield(${p.id},false)">Biarkan Padam</button>
      <button type="button" class="btn pri text-xs sm:text-sm" onclick="resolveStreakShield(${p.id},true)">Pakai 1× Pelindung</button>
    </div>`);
}
function resolveStreakShield(pid,useShield){
  const p=getP(pid);if(!p)return;
  if(!p.streak)p.streak={used:0,startTs:0,dead:false};
  if(useShield){
    p.streak.used=(+p.streak.used||0)+1;
    p.streak.dead=false;
    save();closeM();render();
    toast('Pelindung dipakai · Streak tetap menyala!');
  }else{
    p.streak.dead=true;p.streak.startTs=vnow();
    save();closeM();render();
    toast('Streak padam · mulai lagi dengan setoran berikutnya');
  }
}
function openStreakDetail(pid){
  const p=getP(pid);if(!p)return;
  const st=pocketStreakInfo(p),t=tierOfPocket(p);
  modal('Status Streak Api',
    `<div class="tile text-center space-y-2 py-4" style="border:1px solid ${st.bd};background:${st.bg}">
      <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl" style="background:rgba(0,0,0,.28);border:1px solid ${st.bd}">${flameSvg(st.lv,30)}</div>
      <p class="font-extrabold text-base" style="color:${st.col}">${esc(st.name)} · ${st.days} hari</p>
      <div class="pg" style="background:rgba(0,0,0,.3);height:7px"><i style="width:${st.pct.toFixed(1)}%;background:${st.col}"></i></div>
      <p class="text-[11px] mu">${st.days>0?`Menuju tingkat api berikutnya: <b>${st.nextDays} hari</b>${st.days>=50?' (skala 1,25×)':''}`:'Setor hari ini untuk menyalakan api streak!'}</p>
    </div>
    <div class="tile text-xs space-y-1.5">
      <p class="flex justify-between"><span class="mu">Lencana saat ini</span><b>${esc(t.name)}</b></p>
      <p class="flex justify-between"><span class="mu">Jatah pelindung streak</span><b class="num">${st.rem} / ${st.quota}× tersisa</b></p>
      <p class="text-[11px] mu pt-1 border-t" style="border-color:var(--ln)">Streak padam jika ada penarikan dan jatah pelindung habis. Setelah 50 hari, tiap tingkat api berikutnya naik 1,25× lipat.</p>
    </div>`);
}
function checkMilestones(p){
  if(!p||!p.goal||p.goal<=0)return;
  if(!Array.isArray(p.msHit))p.msHit=[];
  const pc=p.bal/p.goal*100;
  let newest=0;
  [25,50,75,100].forEach(m=>{if(pc+1e-9>=m&&!p.msHit.includes(m)){p.msHit.push(m);newest=m}});
  if(newest>0){
    const wTxt=p.wish?` (“${p.wish}”)`:'';
    setTimeout(()=>toast(`🎉 Milestone ${newest}% tercapai untuk ${p.name}${wTxt}!`,3600),350);
  }
}
function dailyDepositStatus(pid){
  const p=getP(pid),freq=p&&p.freq?p.freq:'d',now=vnow(),td=dayKey(now);
  const deps=S.hist.filter(h=>h.pid===pid&&h.type==='setor');
  let consec=0;
  if(freq==='d'){
    const dSet=new Set(deps.map(h=>dayKey(h.ts)));
    const cur=new Date(now);
    if(!dSet.has(dayKey(cur.getTime())))cur.setDate(cur.getDate()-1);
    while(dSet.has(dayKey(cur.getTime()))&&consec<60){consec++;cur.setDate(cur.getDate()-1)}
  }else if(freq==='w'){
    const wSet=new Set(deps.map(h=>pk(h.ts,'w')));
    let curW=pk(now,'w');
    if(!wSet.has(curW))curW-=7*864e5;
    while(wSet.has(curW)&&consec<20){consec++;curW-=7*864e5}
  }else{
    const mSet=new Set(deps.map(h=>dayKey(h.ts).slice(0,7)));
    const cur=new Date(now);cur.setDate(1);
    const kOf=d=>d.getFullYear()+'-'+p2(d.getMonth()+1);
    if(!mSet.has(kOf(cur)))cur.setMonth(cur.getMonth()-1);
    while(mSet.has(kOf(cur))&&consec<24){consec++;cur.setMonth(cur.getMonth()-1)}
  }
  const goldDisc=consec>=4;
  if(freq==='w'){
    const curW=pk(now,'w'),done=deps.some(h=>pk(h.ts,'w')===curW);
    return{done,goldDisc,consec,freq,label:done?'Sudah setor minggu ini':'Belum setor minggu ini',cls:done?'ok':'warn'};
  }
  if(freq==='m'){
    const curM=td.slice(0,7),done=deps.some(h=>dayKey(h.ts).slice(0,7)===curM);
    return{done,goldDisc,consec,freq,label:done?'Sudah setor bulan ini':'Belum setor bulan ini',cls:done?'ok':'warn'};
  }
  let lastDepTs=0,doneToday=false;
  for(let i=0;i<deps.length;i++){
    const h=deps[i];
    if(dayKey(h.ts)===td){doneToday=true;break}
    if(h.ts>lastDepTs)lastDepTs=h.ts;
  }
  if(doneToday)return{done:true,goldDisc,consec,freq,minAmt:2000,mult:1,missedDays:0,label:'Sudah setor hari ini',cls:'ok'};
  if(!lastDepTs)return{done:false,goldDisc,consec,freq,minAmt:2000,mult:1,missedDays:0,label:'Belum setor',cls:'warn'};
  const diff=diffYmd(dayKey(lastDepTs),td),missed=Math.max(0,diff-1);
  if(missed<=0)return{done:false,goldDisc,consec,freq,minAmt:2000,mult:1,missedDays:0,label:'Belum setor',cls:'warn'};
  const mult=Math.pow(2,Math.min(missed,6)),minAmt=2000*mult;
  return{done:false,goldDisc,consec,freq,minAmt,mult,missedDays:missed,label:`Terlewat ${missed}h · min ${shortRp(minAmt)} (${mult}×)`,cls:'due'};
}

function evalPocketBadges(p,opts={},rows){
  if(!p||isView())return{changed:false,added:[]};
  if(!S.game||typeof S.game!=='object'||Array.isArray(S.game))S.game={v:2,pk:{}};
  if(!S.game.pk||typeof S.game.pk!=='object'||Array.isArray(S.game.pk))S.game.pk={};
  let changed=false;
  let entry=S.game.pk[p.id];
  if(!entry||typeof entry!=='object'||!entry.badges||typeof entry.badges!=='object'){
    entry={badges:{}};
    S.game.pk[p.id]=entry;
    changed=true;
  }
  const list=rows||S.hist.filter(h=>h.pid===p.id);
  const ctx={depSum:pocketDepositTotal(p.id,list)};
  const ts=opts.ts!==undefined?opts.ts:vnow();
  const added=[];
  for(let i=0;i<BADGES.length;i++){
    const b=BADGES[i];
    if(hasOwn(entry.badges,b.id))continue;
    if(b.check(ctx)){
      entry.badges[b.id]=ts;
      changed=true;
      added.push({pid:p.id,pname:p.name,id:b.id,name:b.name,tag:b.tag,ts});
    }
  }
  return{changed,added};
}

function evalAllBadges(opts={}){
  if(!S||!Array.isArray(S.pk)||isView())return[];
  const byPid={};
  for(let i=0;i<S.hist.length;i++){
    const h=S.hist[i];
    if(!byPid[h.pid])byPid[h.pid]=[];
    byPid[h.pid].push(h);
  }
  const ts=opts.backfill?0:vnow();
  let changed=false;
  const newly=[];
  for(let i=0;i<S.pk.length;i++){
    const p=S.pk[i];
    const res=evalPocketBadges(p,{ts},byPid[p.id]||[]);
    if(res.changed)changed=true;
    if(res.added.length)newly.push(...res.added);
  }
  if(changed)save();
  if(!opts.silent&&newly.length)queueBadgeToast(newly);
  return newly;
}

function migrateGame(doBackfill){
  let dirty=false;
  if(!S.game||typeof S.game!=='object'||Array.isArray(S.game)){S.game={v:2,pk:{}};dirty=true;doBackfill=true}
  if(S.game.v!==2){S.game.v=2;dirty=true;doBackfill=true}
  if(!S.game.pk||typeof S.game.pk!=='object'||Array.isArray(S.game.pk)){S.game.pk={};dirty=true;doBackfill=true}
  const validIds=new Set(S.pk.map(p=>String(p.id)));
  const validBadges=new Set(BADGES.map(b=>b.id));
  Object.keys(S.game.pk).forEach(k=>{
    if(!validIds.has(String(k))){delete S.game.pk[k];dirty=true;return}
    const e=S.game.pk[k];
    if(!e||typeof e!=='object'||Array.isArray(e)||!e.badges||typeof e.badges!=='object'||Array.isArray(e.badges)){
      S.game.pk[k]={badges:{}};dirty=true;
    }else{
      Object.keys(e.badges).forEach(bid=>{
        const v=e.badges[bid];
        if(!validBadges.has(bid)||typeof v!=='number'||!isFinite(v)||v<0){delete e.badges[bid];dirty=true}
      });
    }
  });
  if(doBackfill)evalAllBadges({silent:true,backfill:true});
  if(dirty)save();
}

function pocketGameSummary(pid){
  const badges=getPocketBadges(pid);
  const depSum=pocketDepositTotal(pid);
  let count=0,idx=0;
  for(let i=0;i<BADGES.length;i++){
    if(hasOwn(badges,BADGES[i].id)){count++;idx=i}
    if(depSum+1e-9>=BADGES[i].min)idx=Math.max(idx,i);
  }
  const cur=BADGES[idx],next=BADGES[idx+1]||null;
  let pct=100,remain=0,progTxt='Tingkatan tertinggi tercapai';
  if(next){
    const span=Math.max(1,next.min-cur.min);
    pct=Math.min(100,Math.max(0,(depSum-cur.min)/span*100));
    remain=Math.max(0,next.min-depSum);
    progTxt=PF.hide?`${pct.toFixed(0)}% menuju ${next.name}`:`Kurang ${rp(remain,0)} lagi menuju ${next.name}`;
  }else if(depSum+1e-9<cur.max){
    const span=Math.max(1,cur.max-cur.min);
    pct=Math.min(100,Math.max(0,(depSum-cur.min)/span*100));
    remain=Math.max(0,cur.max-depSum);
    progTxt=PF.hide?`${pct.toFixed(0)}% menuju puncak`:`Kurang ${rp(remain,0)} lagi menuju Rp100.000.000`;
  }
  return{badges,depSum,count,total:BADGES.length,level:cur.name,cur,next,pct,remain,progTxt};
}

const reportClock=()=>isView()?Date.now():vnow();
function reportCycleDate(ts){
  const d=new Date(ts!=null?ts:reportClock());
  if(d.getHours()<23||(d.getHours()===23&&d.getMinutes()<59)){
    d.setDate(d.getDate()-1);
  }
  return d;
}
function reportCycleKey(ts){
  const d=reportCycleDate(ts);
  return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
}
function isReportGracePeriod(ts){
  const d=new Date(ts!=null?ts:reportClock());
  return d.getDate()===1&&(d.getHours()<23||(d.getHours()===23&&d.getMinutes()<59));
}
function defaultReportMonthKey(ts){
  const d=reportCycleDate(ts);
  return d.getFullYear()+'-'+p2(d.getMonth()+1);
}

function last12Months(){
  const now=new Date(reportClock()),out=[];
  for(let i=0;i<12;i++){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1,0,0,0,0);
    out.push({key:d.getFullYear()+'-'+p2(d.getMonth()+1),y:d.getFullYear(),m:d.getMonth(),label:MN(d)});
  }
  return out;
}

function signedFlow(h){
  if(h.type==='setor')return h.amt||0;
  if(h.type==='bunga')return (h.n!=null?h.n:h.amt)||0;
  if(h.type==='tarik')return -(h.amt||0);
  if(h.type==='transfer')return h.dir==='in'?(h.amt||0):h.dir==='out'?-(h.amt||0):0;
  return 0;
}

function buildDailyHistory(p,y,m,start,end,openingRaw){
  const daysInMonth=new Date(y,m+1,0).getDate();
  const byDay={};
  for(let i=0;i<S.hist.length;i++){
    const h=S.hist[i];
    if(h.pid!==p.id||h.ts<start||h.ts>=end)continue;
    const isB=h.type==='bunga';
    const val=isB?((h.n!=null?h.n:h.amt)||0):(h.amt||0);
    if(val<=1e-9)continue;
    const day=new Date(h.ts).getDate();
    if(day<1||day>daysInMonth)continue;
    if(!byDay[day])byDay[day]=[];
    byDay[day].push(h);
  }
  const monthName=new Date(y,m,1).toLocaleDateString('id-ID',{month:'long'});
  const daily=[];
  let runBal=openingRaw,totIn=0,totOut=0;
  for(let day=1;day<=daysInMonth;day++){
    const list=byDay[day];
    if(!list||!list.length)continue;
    list.sort((a,b)=>a.ts-b.ts);
    let dayIn=0,dayOut=0,setorEntry=null,bungaEntry=null;
    const setorNotes=[],items=[];
    for(let j=0;j<list.length;j++){
      const h=list[j];
      const isB=h.type==='bunga';
      const out=hOut(h);
      const val=isB?((h.n!=null?h.n:h.amt)||0):(h.amt||0);
      if(out)dayOut+=val;else dayIn+=val;
      const nt=(h.note||'').trim();
      if(h.type==='setor'){
        if(!setorEntry){setorEntry={time:'',lbl:'Setoran',note:'',val:0,isB:false,out:false};items.push(setorEntry)}
        setorEntry.val+=val;
        if(nt&&!setorNotes.includes(nt))setorNotes.push(nt);
      }else if(isB){
        if(!bungaEntry){bungaEntry={time:'',lbl:'Imbal harian',note:'',val:0,isB:true,out:false};items.push(bungaEntry)}
        bungaEntry.val+=val;
      }else{
        const lbl=h.type==='tarik'?'Penarikan':(h.dir==='out'?'Transfer ke ':'Transfer dari ')+(h.other||'');
        items.push({time:timeStr(h.ts),lbl,note:nt,val,isB:false,out});
      }
    }
    if(setorEntry&&setorNotes.length)setorEntry.note=setorNotes.join(', ');
    if(dayIn<=1e-9&&dayOut<=1e-9)continue;
    dayIn=cleanZero(dayIn);
    dayOut=cleanZero(dayOut);
    totIn+=dayIn;
    totOut+=dayOut;
    runBal+=dayIn-dayOut;
    const weekday=new Date(y,m,day).toLocaleDateString('id-ID',{weekday:'long'});
    daily.push({day,dateLabel:`${day} ${monthName} ${y}`,weekday,items,dayIn,dayOut,balAfter:cleanZero(runBal)});
  }
  return{daysInMonth,daily,totIn:cleanZero(totIn),totOut:cleanZero(totOut)};
}

function calcMonthlyReport(p,ym){
  const months=last12Months();
  const defKey=defaultReportMonthKey();
  const selKey=ym||defKey;
  const sel=months.find(x=>x.key===selKey)||months[0];
  const start=new Date(sel.y,sel.m,1,0,0,0,0).getTime();
  const end=new Date(sel.y,sel.m+1,1,0,0,0,0).getTime();
  let flowSinceStart=0,netChange=0,setor=0,tarik=0,intGross=0,intFee=0,intNet=0,trIn=0,trOut=0,txCount=0;
  for(let i=0;i<S.hist.length;i++){
    const h=S.hist[i];
    if(h.pid!==p.id||h.ts<start)continue;
    const sf=signedFlow(h);
    flowSinceStart+=sf;
    if(h.ts<end){
      netChange+=sf;
      txCount++;
      if(h.type==='setor')setor+=h.amt||0;
      else if(h.type==='tarik')tarik+=h.amt||0;
      else if(h.type==='bunga'){
        intGross+=h.g!=null?h.g:(h.amt||0);
        intFee+=h.t!=null?h.t:0;
        intNet+=h.n!=null?h.n:(h.amt||0);
      }else if(h.type==='transfer'){
        if(h.dir==='in')trIn+=h.amt||0;
        else if(h.dir==='out')trOut+=h.amt||0;
      }
    }
  }
  const openingRaw=(p.bal||0)-flowSinceStart;
  const closingRaw=openingRaw+netChange;
  const dh=buildDailyHistory(p,sel.y,sel.m,start,end,openingRaw);
  const badgesMap=getPocketBadges(p.id);
  const monthBadges=BADGES.filter(b=>{
    const ts=badgesMap[b.id];
    return typeof ts==='number'&&ts>0&&ts>=start&&ts<end;
  }).map(b=>({id:b.id,name:b.name,tag:b.tag,icon:b.icon,ts:badgesMap[b.id]})).sort((a,b)=>a.ts-b.ts);
  return{
    months,key:sel.key,y:sel.y,m:sel.m,label:sel.label,start,end,
    daysInMonth:dh.daysInMonth,
    daily:dh.daily,
    dailyTotIn:dh.totIn,
    dailyTotOut:dh.totOut,
    gracePeriod:isReportGracePeriod(),
    defKey,
    opening:cleanZero(openingRaw),
    setor:cleanZero(setor),
    tarik:cleanZero(tarik),
    intGross:cleanZero(intGross),
    intFee:cleanZero(intFee),
    intNet:cleanZero(intNet),
    trIn:cleanZero(trIn),
    trOut:cleanZero(trOut),
    closing:cleanZero(closingRaw),
    netChange:cleanZero(netChange),
    txCount,
    badges:monthBadges,
    truncated:S.hist.length>=6000||(isView()&&ui.viewTrunc)
  };
}

const rpSigned=(n,sm=false)=>PF.hide?rp(0):(n>1e-9?'+'+(sm?rpSm(n,2):rp(n)):n<-1e-9?'-'+(sm?rpSm(Math.abs(n),2):rp(Math.abs(n))):rp(0));
const rpIn=(n,sm=false)=>PF.hide?rp(0):(n>1e-9?'+'+(sm?rpSm(n,2):rp(n)):rp(0));
const rpOut=n=>PF.hide?rp(0):(n>1e-9?'-'+rp(n):rp(0));

function reportNarrative(p,r){
  if(r.txCount===0)return`Belum ada transaksi pada bulan ${r.label}, sehingga saldo tetap di ${rp(r.closing)}.`;
  if(r.netChange>1e-9){
    const ins=[['setoran',r.setor,false],['bunga bersih',r.intNet,true],['transfer masuk',r.trIn,false]].sort((a,b)=>b[1]-a[1]);
    const top=ins[0],topTxt=top[2]?rpSm(top[1],2):rp(top[1]);
    let s=`Saldo naik sebesar ${rpSm(r.netChange,2)} pada ${r.label}. Pendorong utamanya berasal dari ${top[0]} sebesar ${topTxt}.`;
    if(r.tarik<=1e-9&&r.setor>1e-9)s+=' Tidak ada penarikan sepanjang bulan ini.';
    else if(r.tarik>1e-9)s+=` Total penarikan pada bulan ini sebesar ${rp(r.tarik)}.`;
    return s;
  }
  if(r.netChange<-1e-9){
    const outs=[['penarikan',r.tarik],['transfer keluar',r.trOut]].sort((a,b)=>b[1]-a[1]);
    const top=outs[0];
    let s=`Saldo turun sebesar ${rpSm(Math.abs(r.netChange),2)} pada ${r.label}. Penyebab utamanya adalah ${top[0]} sebesar ${rp(top[1])}.`;
    const totIn=r.setor+r.intNet+r.trIn;
    if(totIn>1e-9)s+=` Total dana masuk pada bulan ini sebesar ${rpSm(totIn,2)}.`;
    return s;
  }
  return`Saldo akhir pada ${r.label} sama dengan saldo awal (${rp(r.closing)}) karena jumlah dana masuk dan keluar seimbang.`;
}

function levelCardHtml(g,streak,actionHtml){
  const cur=g.cur||TIERS[0],nxt=g.next,st=badgeStyleVars(cur);
  const fN=n=>String(n).replace('.',',');
  const cmpBox=nxt
    ?`<div class="tier-cmp">
        <div class="flex items-center justify-between gap-2"><span class="mu">Naik ke <b style="color:${nxt.col}">${esc(nxt.name)}</b></span><span class="mu num">${g.progTxt}</span></div>
        <div class="tier-cmp-grid">
          <div class="tier-cmp-item"><span class="mu block text-[9px]">Imbal/thn</span><b class="num" style="color:var(--ok)">${fN(cur.rate)}% → ${fN(nxt.rate)}%</b></div>
          <div class="tier-cmp-item"><span class="mu block text-[9px]">Fee</span><b class="num" style="color:var(--am)">${fN(cur.fee)}% → ${fN(nxt.fee)}%</b></div>
          <div class="tier-cmp-item"><span class="mu block text-[9px]">Streak</span><b class="num" style="color:var(--info)">${cur.quota}× → ${nxt.quota}×</b></div>
        </div>
      </div>`
    :`<div class="tier-cmp flex items-center justify-between gap-2"><span style="color:var(--ok)"><b>Tingkat Tertinggi</b></span><span class="num mu">Imbal ${fN(cur.rate)}% · Fee ${fN(cur.fee)}% · Streak ${cur.quota}×</span></div>`;
  return `<div class="tier-hero${cur.prio?' prio':''} space-y-2.5" style="${st}">
    <div class="flex items-center justify-between gap-2.5">
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="tier-medal">${ic(cur.icon||'award',20)}</span>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <p class="font-extrabold text-sm truncate" style="color:var(--bc)">${esc(g.level)}</p>
            <span class="pill num" style="background:rgba(0,0,0,.3);color:var(--tx)">${g.count}/${g.total}</span>
          </div>
          <p class="text-[11px] mu num mt-0.5">Setoran ${rp(g.depSum,0)} · Imbal ${fN(cur.rate)}% · Fee ${fN(cur.fee)}%</p>
        </div>
      </div>
      ${actionHtml||''}
    </div>
    <div class="pg" style="background:rgba(0,0,0,.32);height:7px"><i style="width:${g.pct.toFixed(1)}%;background:linear-gradient(90deg,var(--bc),#fff)"></i></div>
    ${cmpBox}
    <div class="flex flex-wrap items-center justify-between gap-1 text-[11px] mu">
      <span>Jatah pelindung: <b>${cur.quota}×</b></span>
      <span class="whitespace-nowrap">Streak aktif: <b>${streak} hari</b></span>
    </div>
  </div>`;
}

function reportRows(r,p){
  const netCol=r.netChange>1e-9?'var(--ok)':r.netChange<-1e-9?'var(--bad)':'var(--tx)';
  const totImbal=p&&typeof p.int==='number'?p.int:r.intNet;
  return [
    ['Saldo awal bulan',rp(r.opening),''],
    ['Total setoran',rpIn(r.setor),r.setor>1e-9?'var(--ok)':''],
    ['Total penarikan',rpOut(r.tarik),r.tarik>1e-9?'var(--bad)':''],
    ['Imbal hasil kotor',rpSm(r.intGross,4),''],
    ['Fee pengelola',rpSm(r.intFee,4),r.intFee>1e-9?'var(--am)':''],
    ['Imbal hasil bersih',rpIn(r.intNet,true),r.intNet>1e-9?'var(--ok)':''],
    ['Total imbal didapat',rpSm(totImbal,2),totImbal>1e-9?'var(--ok)':''],
    ['Transfer masuk',rpIn(r.trIn),r.trIn>1e-9?'var(--pri)':''],
    ['Transfer keluar',rpOut(r.trOut),r.trOut>1e-9?'var(--pri)':''],
    ['Saldo akhir bulan',rp(r.closing),'',true],
    ['Keuntungan bersih',rpSigned(r.netChange,true),netCol,true],
    ['Jumlah transaksi',`${r.txCount} transaksi`,'']
  ];
}

function openReportHub(){
  if(!S.pk.length){toast('Belum ada kantong tabungan');return}
  const target=getP(ui.lastRepPid)||S.pk[0];
  openReport(target.id);
}

function openReport(pid,ym){
  if(!isView())evalAllBadges({silent:true,backfill:false});
  const p=getP(pid)||S.pk[0];if(!p)return;
  ui.lastRepPid=p.id;
  const r=calcMonthlyReport(p,ym),g=pocketGameSummary(p.id),streak=pocketStreakDays(p.id);
  const iconTxt=p.icon?`<span aria-hidden="true">${esc(p.icon)}</span> `:'';
  const rowsHtml=reportRows(r,p).map(x=>`<div class="flex justify-between items-center gap-3 py-1.5 text-sm${x[3]?' font-extrabold':''}" style="border-top:1px solid var(--ln)"><span class="${x[3]?'':'mu'}">${x[0]}</span><span class="num whitespace-nowrap text-right"${x[2]?` style="color:${x[2]}"`:''}>${x[1]}</span></div>`).join('');
  let goalBox='';
  if(p.goal>0){
    const pc=Math.min(100,p.bal/p.goal*100),rem=Math.max(0,p.goal-p.bal);
    goalBox=`<div class="tile space-y-1.5">
      <div class="flex justify-between items-center gap-2 text-xs"><span class="font-bold">Progres target saat ini</span><b class="num">${pc.toFixed(0)}%</b></div>
      <div class="pg" style="background:var(--ln)"><i style="width:${pc.toFixed(1)}%;background:${p.color||'#0f9d8a'}"></i></div>
      <p class="text-xs mu flex justify-between gap-2"><span>${rp(p.bal)} dari ${rp(p.goal,0)}</span><span>${rem<=1e-9?'Target tercapai':'Kurang '+rp(rem)}</span></p>
    </div>`;
  }
  const unlockedAll=BADGES.filter(b=>hasOwn(g.badges,b.id));
  const badgeList=unlockedAll.length
    ?`<div class="flex flex-wrap gap-1.5">${unlockedAll.map(b=>{
        const ts=g.badges[b.id],isMonth=typeof ts==='number'&&ts>0&&ts>=r.start&&ts<r.end;
        return `<span class="pk-badge" style="${badgeStyleVars(b)};cursor:default">${ic(b.icon,12)}<span>${esc(b.name)}</span>${isMonth?'<span class="pk-badge-cnt">Baru</span>':''}</span>`;
      }).join('')}</div>`
    :'<p class="text-xs mu">Belum ada lencana. Mulai setoran untuk membuka lencana pertama.</p>';
  const warnTxt=isView()&&ui.viewTrunc?'Data pantau ini hanya menyertakan sebagian riwayat terbaru. Sebagian riwayat lama mungkin tidak tampil pada rapor ini.':'Riwayat transaksi sudah mencapai batas 6.000 catatan. Sebagian riwayat lama mungkin tidak lagi tersedia.';
  const warnBox=r.truncated?`<div class="flex items-start gap-2 text-xs p-2.5 rounded-lg" style="background:var(--in);color:var(--am);border:1px solid var(--ln)"><span style="flex:none;margin-top:1px">${ic('info',15)}</span><span>${warnTxt}</span></div>`:'';
  const graceBox=r.gracePeriod&&r.key===r.defKey?`<div class="flex items-start gap-2 text-[11px] p-2 rounded-lg" style="background:var(--in);color:var(--mu);border:1px solid var(--ln)"><span style="flex:none;color:var(--pri);margin-top:1px">${ic('info',14)}</span><span>Periode bawaan masih menampilkan <b>${esc(r.label)}</b> hingga hari ini pukul 23:59 agar laporan bulan kemarin tetap bisa dicetak.</span></div>`:'';
  const pkPicker=S.pk.length>1
    ?`<select class="inp text-xs flex-1 min-w-0" style="padding:.44rem .58rem" aria-label="Pilih penabung" onchange="openReport(+this.value,'${esc(r.key)}')">${S.pk.map(x=>`<option value="${x.id}"${x.id===p.id?' selected':''}>${esc((x.icon||'🌱')+' '+x.name)}</option>`).join('')}</select>`:'';
  const multiBtn=S.pk.length>1
    ?`<button type="button" class="btn w-full flex items-center justify-center gap-1.5 text-xs" onclick="openMultiPrintModal('${esc(r.key)}')">${ic('layers',14)}<span>Cetak &amp; PDF Beberapa Penabung Sekaligus</span></button>`:'';
  const body=`
    <div class="flex items-center gap-2">
      ${pkPicker||`<div class="min-w-0 flex-1"><div class="pk-head"><p class="font-extrabold text-base truncate">${iconTxt}${esc(p.name)}</p><span class="pk-badge" style="${badgeStyleVars(g.cur)};cursor:default">${ic(g.cur.icon||'shield',11)}<span>${esc(g.level)}</span></span></div></div>`}
      <select class="inp text-xs flex-none" style="width:auto;padding:.44rem .58rem" aria-label="Pilih bulan rapor" onchange="openReport(${p.id},this.value)">${r.months.map(m=>`<option value="${m.key}"${m.key===r.key?' selected':''}>${esc(m.label)}</option>`).join('')}</select>
    </div>
    <p class="text-[11px] mu">Periode 1–${r.daysInMonth} ${esc(r.label)}</p>
    ${graceBox}
    ${levelCardHtml(g,streak,`<button type="button" class="btn text-xs whitespace-nowrap" style="padding:.35rem .65rem" onclick="openBadgeGallery(${p.id},'${esc(r.key)}')">Galeri</button>`)}
    <div class="rounded-xl px-3 py-1 border" style="border-color:var(--ln)">${rowsHtml.replace('border-top:1px solid var(--ln)','border-top:0')}</div>
    ${goalBox}
    <div class="space-y-1.5">
      <p class="text-xs font-extrabold">Lencana diraih (${unlockedAll.length}/${g.total})</p>
      ${badgeList}
    </div>
    ${warnBox}
    <p class="text-[11px] mu text-center">Cetak &amp; PDF diperbarui otomatis setiap hari pukul 23:59.</p>
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn flex items-center justify-center gap-1.5 text-sm" onclick="copyReport(${p.id},'${esc(r.key)}')">${ic('copy',15)}<span>Salin rapor</span></button>
      <button type="button" class="btn pri flex items-center justify-center gap-1.5 text-sm" onclick="printReport(${p.id},'${esc(r.key)}')">${ic('print',15)}<span>Cetak &amp; PDF</span></button>
    </div>
    ${multiBtn}`;
  modal('Rapor Penabung',body);
  ui.repPid=p.id;ui.repDef=!ym;ui.repSelKey=r.key;ui.repLastKey=r.defKey;
}

function openMultiPrintModal(ym){
  if(!S.pk.length){toast('Belum ada kantong tabungan');return}
  if(!isView())evalAllBadges({silent:true,backfill:false});
  const months=last12Months(),defKey=defaultReportMonthKey(),selKey=ym||defKey;
  const rows=S.pk.map(p=>{
    const g=pocketGameSummary(p.id);
    return `<label class="mp-row">
      <div class="flex items-center gap-2.5 min-w-0">
        <input type="checkbox" class="mp-chk" value="${p.id}" checked onchange="syncMultiBtn()">
        <div class="min-w-0">
          <div class="pk-head">
            <span class="font-bold text-sm truncate">${p.icon||'🌱'} ${esc(p.name)}</span>
            <span class="pk-badge" style="${badgeStyleVars(g.cur)};cursor:default">${ic(g.cur.icon||'shield',11)}<span>${esc(g.level)}</span></span>
          </div>
          <p class="text-[11px] mu num mt-0.5">Saldo ${rp(p.bal)}</p>
        </div>
      </div>
    </label>`;
  }).join('');
  const backId=ui.lastRepPid&&getP(ui.lastRepPid)?ui.lastRepPid:S.pk[0].id;
  const body=`
    <div class="flex items-center justify-between gap-2">
      <p class="text-xs mu">Pilih penabung yang ingin dicetak / dijadikan PDF sekaligus.</p>
      <button type="button" class="btn text-xs flex items-center gap-1 flex-none" style="padding:.32rem .58rem" onclick="openReport(${backId},'${esc(selKey)}')">${ic('back',13)}<span>Kembali</span></button>
    </div>
    <label class="block text-xs"><span class="mu">Periode bulan</span>
      <select id="mpMonth" class="inp mt-1 text-sm">${months.map(m=>`<option value="${m.key}"${m.key===selKey?' selected':''}>${esc(m.label)}</option>`).join('')}</select>
    </label>
    <div class="flex items-center justify-between gap-2">
      <span class="text-xs font-extrabold">Daftar penabung (${S.pk.length})</span>
      <button type="button" class="lnk text-xs" onclick="toggleMultiAll()">Pilih / Hapus semua</button>
    </div>
    <div class="space-y-1.5 max-h-60 overflow-auto">${rows}</div>
    <label class="sw-box">
      <div><p class="text-xs font-bold">Pisah halaman tiap penabung</p><p class="text-[11px] mu">Tiap penabung mulai di halaman baru agar rapi saat dibagi.</p></div>
      <input id="mpSplit" type="checkbox" checked>
    </label>
    <button type="button" id="mpGoBtn" class="btn pri w-full flex items-center justify-center gap-1.5 text-sm" onclick="runMultiPrint()">${ic('print',15)}<span>Cetak &amp; PDF (${S.pk.length} Penabung)</span></button>`;
  modal('Cetak Banyak Penabung',body);
}
function toggleMultiAll(){
  const chks=Array.from(document.querySelectorAll('.mp-chk'));
  const allOn=chks.length&&chks.every(c=>c.checked);
  chks.forEach(c=>c.checked=!allOn);
  syncMultiBtn();
}
function syncMultiBtn(){
  const cnt=document.querySelectorAll('.mp-chk:checked').length;
  const btn=$('mpGoBtn');
  if(!btn)return;
  btn.disabled=cnt===0;
  btn.innerHTML=`${ic('print',15)}<span>Cetak &amp; PDF (${cnt} Penabung)</span>`;
}
function runMultiPrint(){
  const pids=Array.from(document.querySelectorAll('.mp-chk:checked')).map(c=>+c.value).filter(Boolean);
  const err=$('err');
  if(!pids.length){if(err)err.textContent='Pilih minimal 1 penabung.';return}
  const ym=$('mpMonth')?$('mpMonth').value:'';
  const split=$('mpSplit')?$('mpSplit').checked:true;
  printMultiReport(pids,ym,split);
}

function openBadgeGallery(pid,ym){
  const p=getP(pid);if(!p)return;
  const g=pocketGameSummary(p.id),streak=pocketStreakDays(p.id);
  const iconTxt=p.icon?`<span aria-hidden="true">${esc(p.icon)}</span> `:'';
  const unlocked=BADGES.filter(b=>hasOwn(g.badges,b.id));
  const locked=BADGES.filter(b=>!hasOwn(g.badges,b.id));
  const cardHtml=(b,on)=>{
    const ts=g.badges[b.id];
    const dt=on?(ts>0?'Diraih '+shortDate(ts):'Diraih sebelumnya'):'Belum terbuka';
    return `<div class="bdg-card ${on?'on':'off'}${b.prio?' prio':''}" style="${badgeStyleVars(b)}">
      <div class="flex items-center justify-between gap-1.5">
        <span class="bdg-ic" style="background:rgba(0,0,0,.28);color:${on?'var(--bc)':'var(--mu)'};border:1px solid ${on?'var(--bd)':'var(--ln)'}">${ic(on?b.icon:'lock',17)}</span>
        <span class="pill num flex items-center gap-0.5" style="background:${on?'rgba(0,0,0,.28)':'var(--card)'};color:${on?'var(--bc)':'var(--mu)'}">${on?ic('check',10):''}${b.tag}</span>
      </div>
      <div>
        <p class="text-xs font-extrabold" style="color:${on?'var(--tx)':'var(--mu)'}">${esc(b.name)}</p>
        <p class="text-[10px] mu mt-0.5 leading-snug">${esc(b.desc)}</p>
      </div>
      <p class="text-[10px] font-bold mt-auto" style="color:${on?'var(--bc)':'var(--mu)'}">${dt}</p>
    </div>`;
  };
  const backBtn=`<button type="button" class="btn text-xs flex items-center gap-1 whitespace-nowrap" style="padding:.35rem .65rem" onclick="openReport(${p.id},'${esc(ym||'')}')">${ic('back',14)}<span>Rapor</span></button>`;
  const body=`
    <div class="flex items-center justify-between gap-2">
      <p class="font-extrabold text-sm truncate">${iconTxt}${esc(p.name)}</p>
      ${backBtn}
    </div>
    ${levelCardHtml(g,streak,'')}
    <div class="space-y-1.5">
      <p class="text-xs font-extrabold">Sudah diraih (${unlocked.length}/${g.total})</p>
      ${unlocked.length?`<div class="bdg-grid">${unlocked.map(b=>cardHtml(b,true)).join('')}</div>`:'<p class="text-xs mu">Belum ada lencana yang diraih. Mulai menyetor untuk membuka lencana pertama.</p>'}
    </div>
    ${locked.length?`<div class="space-y-1.5"><p class="text-xs font-extrabold">Target berikutnya (${locked.length})</p><div class="bdg-grid">${locked.map(b=>cardHtml(b,false)).join('')}</div></div>`:''}`;
  modal('Galeri Lencana',body);
}

function copyReport(pid,ym){
  const p=getP(pid);if(!p)return;
  const r=calcMonthlyReport(p,ym),g=pocketGameSummary(p.id);
  const pad=(k,v)=>k.padEnd(18,' ')+': '+v;
  const lines=[
    'RAPOR PENABUNG',
    'Tabungan Imbal Hasil',
    pad('Kantong',p.name),
    pad('Periode',r.label),
    pad('Tingkatan',`${g.level} (${g.count}/${g.total} lencana · total setor ${rp(g.depSum,0)})`),
    '',
    'RINGKASAN BULANAN',
    ...reportRows(r,p).map(x=>pad(x[0],x[1]))
  ];
  if(p.goal>0){
    const pc=Math.min(100,p.bal/p.goal*100),rem=Math.max(0,p.goal-p.bal);
    lines.push('','PROGRES TARGET SAAT INI',pad('Target saldo',rp(p.goal,0)),pad('Saldo saat ini',rp(p.bal)),pad('Pencapaian',`${pc.toFixed(0)}% (${rem<=1e-9?'Target tercapai':'Kurang '+rp(rem)})`));
  }
  const unlockedAll=BADGES.filter(b=>hasOwn(g.badges,b.id));
  lines.push('','LENCANA DIRAIH');
  if(unlockedAll.length)unlockedAll.forEach(b=>{const ts=g.badges[b.id];lines.push(`- ${b.name} (${b.tag}${ts>0?', '+shortDate(ts):''})`)});
  else lines.push('Belum ada lencana yang diraih.');
  if(r.truncated)lines.push('','Catatan: Sebagian riwayat lama mungkin tidak tersedia pada rapor ini.');
  lines.push('','Ramadhani mubarak');
  safeCopy(lines.join('\n'));
  toast('Rapor disalin');
}

function buildReportPrintHtml(p,r,g){
  const iconTxt=p.icon?`${esc(p.icon)} `:'';
  const printedAt=reportClock();
  // Urutan Ringkasan bulanan: Jumlah transaksi di atas Keuntungan bersih (paling bawah)
  const rawRows=reportRows(r,p).filter(x=>x[0]!=='Saldo awal bulan'&&x[0]!=='Saldo akhir bulan');
  const netRow=rawRows.find(x=>x[0]==='Keuntungan bersih');
  const txRow=rawRows.find(x=>x[0]==='Jumlah transaksi');
  const rowsList=rawRows.filter(x=>x[0]!=='Keuntungan bersih'&&x[0]!=='Jumlah transaksi');
  if(txRow)rowsList.push(txRow);
  if(netRow)rowsList.push(netRow);
  const rowsHtml=rowsList.map(x=>{
      const col=x[2]==='var(--ok)'?'#0B7A55':x[2]==='var(--bad)'?'#C0392B':x[2]==='var(--am)'?'#B45309':x[2]==='var(--pri)'?'#0B3D2E':'';
      const lbl=x[0].replace(/bunga/gi,'Imbal hasil').replace(/^Perubahan bersih$/,'Keuntungan bersih');
      return `<tr${x[3]?' class="pr-tot"':''}><td>${lbl}</td><td class="pr-num"${col?` style="color:${col}"`:''}>${x[1]}</td></tr>`;
    }).join('');
  let goalHtmlP='';
  if(p.goal>0){
    const pc=Math.min(100,p.bal/p.goal*100),rem=Math.max(0,p.goal-p.bal);
    goalHtmlP=`<div class="pr-box pr-keep">
      <p class="pr-sec">Progres target saat ini</p>
      <table class="pr-kv"><tr><td>${rp(p.bal)} dari ${rp(p.goal,0)}</td><td class="pr-num"><b>${pc.toFixed(0)}% · ${rem<=1e-9?'Target tercapai':'Kurang '+rp(rem)}</b></td></tr></table>
      <span class="pr-bar"><i style="width:${pc.toFixed(1)}%"></i></span>
    </div>`;
  }
  // Lencana selalu diperbarui setiap hari (tampilkan seluruh lencana yang sudah diraih per tanggal cetak hari ini + tanda Baru bulan ini)
  const unlockedAll=BADGES.filter(b=>hasOwn(g.badges,b.id));
  const bdgHtml=unlockedAll.length
    ?`<div class="pr-bdg-grid">${unlockedAll.map(b=>{
        const ts=g.badges[b.id];
        const isMonth=typeof ts==='number'&&ts>0&&ts>=r.start&&ts<r.end;
        const dtTxt=ts>0?`Diraih ${shortDate(ts)}`:`Aktif per ${shortDate(printedAt)}`;
        return `<div class="pr-bdg-chip${b.prio?' pr-prio':''}" style="border-left-color:${b.pCol};background:${b.pBg}">
          <div><b style="color:${b.pCol}">${esc(b.name)}</b><span class="pr-bdg-tag" style="background:#fff;color:${b.pCol};border:1px solid ${b.pCol}">${b.tag}</span>${isMonth?'<span class="pr-bdg-new">Baru</span>':''}</div>
          <div class="pr-bdg-ben">${esc(b.desc)}</div>
          <div class="pr-mu" style="font-size:6.5pt;margin-top:.8pt">${esc(dtTxt)}</div>
        </div>`;
      }).join('')}</div>`
    :`<p class="pr-mu" style="margin:0;font-size:8.4pt">Belum ada lencana per ${esc(shortDate(printedAt))} — mulai setoran pertama untuk membuka lencana Penabung.</p>`;
  let estLines=0;
  const dailyRowsHtml=r.daily.map(d=>{
    const multi=d.items.length>1;
    estLines+=Math.max(1,d.items.length*0.95);
    const subRows=d.items.map(it=>{
      const nomTxt=it.isB?rpSm(it.val,2):rp(it.val);
      const tagCls=it.isB?'pr-tx-tag-b':it.out?'pr-tx-tag-t':it.lbl==='Setoran'?'pr-tx-tag-s':'pr-tx-tag-x';
      const timePart=it.time?`<span class="pr-tx-t">${esc(it.time)}</span> `:'';
      const notePart=it.note?` <span class="pr-tx-n">“${esc(it.note)}”</span>`:'';
      const amtCol=it.out?'#C0392B':it.isB?'#1d4ed8':'#0B7A55';
      const amtHtml=multi?`<span class="pr-tx-amt" style="color:${amtCol}">${PF.hide?rp(0):(it.out?'-':'+')+nomTxt}</span>`:'';
      return `<div class="pr-tx-row"><span class="pr-tx-main"><span class="pr-tx-tag ${tagCls}">${esc(it.lbl)}</span>${timePart}${notePart}</span>${amtHtml}</div>`;
    }).join('');
    const detailHtml=`<div class="pr-tx-list">${subRows}</div>`;
    const inCell=d.dayIn>1e-9?`<span style="color:#0B7A55">${rpIn(d.dayIn,d.dayIn<1)}</span>`:'<span class="pr-mu">-</span>';
    const outCell=d.dayOut>1e-9?`<span style="color:#C0392B">${rpOut(d.dayOut)}</span>`:'<span class="pr-mu">-</span>';
    return `<tr>
      <td><span class="pr-day-dt">${esc(d.dateLabel)}</span></td>
      <td>${detailHtml}</td>
      <td class="pr-num">${inCell}</td>
      <td class="pr-num">${outCell}</td>
      <td class="pr-num">${rp(d.balAfter)}</td>
    </tr>`;
  }).join('');
  const densCls=estLines>24?' pr-d3':estLines>13?' pr-d2':'';
  const hCls=densCls;
  const dailyBody=r.daily.length
    ?`${dailyRowsHtml}
      <tr class="pr-tot">
        <td colspan="2">Total</td>
        <td class="pr-num" style="color:${r.dailyTotIn>1e-9?'#0B7A55':''}">${r.dailyTotIn>1e-9?rpIn(r.dailyTotIn,r.dailyTotIn<1):rp(0)}</td>
        <td class="pr-num" style="color:${r.dailyTotOut>1e-9?'#C0392B':''}">${r.dailyTotOut>1e-9?rpOut(r.dailyTotOut):rp(0)}</td>
        <td class="pr-num">${rp(r.closing)}</td>
      </tr>`
    :`<tr><td colspan="5" class="pr-mu" style="text-align:center">Belum ada transaksi.</td></tr>`;
  const dailyHtml=`<table class="pr-htbl">
      <thead><tr>
        <th>Tanggal, Bulan &amp; Tahun</th>
        <th>Rincian Transaksi</th>
        <th class="pr-num">Pemasukan</th>
        <th class="pr-num">Pengeluaran</th>
        <th class="pr-num">Saldo</th>
      </tr></thead>
      <tbody>${dailyBody}</tbody>
    </table>`;
  const warnTxt=isView()&&ui.viewTrunc?'Perhatian: Data pantau ini hanya menyertakan sebagian riwayat terbaru. Sebagian riwayat lama mungkin tidak tersedia dalam rapor ini.':'Perhatian: Riwayat transaksi sudah mencapai batas 6.000 catatan. Sebagian riwayat yang lebih lama mungkin tidak lagi tersedia dalam rapor ini.';
  const warnHtml=r.truncated?`<div class="pr-warn">${warnTxt}</div>`:'';
  const curTier=g.cur||TIERS[0];
  return `<table class="pr-h"><tr>
      <td><div class="pr-brand">Ramadhani mubarak · Tabungan Imbal Hasil</div><h1 class="pr-title">Rapor Penabung</h1></td>
      <td style="text-align:right;padding-left:10pt"><div style="font-weight:800;font-size:10.5pt">${iconTxt}${esc(p.name)}<span class="pr-badge${curTier.prio?' pr-prio':''}" style="${curTier.prio?'':`color:${curTier.pCol};border-color:${curTier.pCol};background:${curTier.pBg}`}">${curTier.prio?'👑 ':''}${esc(g.level)} · ${g.count}/${g.total}</span></div><div class="pr-mu" style="font-size:8.2pt">Periode 1–${r.daysInMonth} ${esc(r.label)}</div><div class="pr-mu" style="font-size:7.4pt">Dicetak ${shortDate(printedAt)}, ${timeStr(printedAt)}</div></td>
    </tr></table>
    <div class="pr-box pr-keep">
      <p class="pr-sec">Tingkatan saat ini</p>
      <table class="pr-kv"><tr><td><b style="color:${curTier.pCol}">${esc(g.level)}</b> (Setoran ${rp(g.depSum,0)})</td><td class="pr-num pr-mu">${g.count}/${g.total} lencana</td></tr></table>
      <span class="pr-bar"><i style="width:${g.pct.toFixed(1)}%;background:${curTier.pCol}"></i></span>
      <p class="pr-mu" style="margin:2.5pt 0 0;font-size:7.4pt">${g.progTxt}</p>
    </div>
    <div class="pr-box pr-keep">
      <p class="pr-sec">Ringkasan bulanan</p>
      <table class="pr-tbl">${rowsHtml}</table>
    </div>
    ${goalHtmlP}
    <div class="pr-box pr-keep">
      <p class="pr-sec">Lencana &amp; pencapaian (diperbarui ${esc(shortDate(printedAt))})</p>
      ${bdgHtml}
    </div>
    <div class="pr-hbox${hCls}">${dailyHtml}</div>
    ${warnHtml}
    <div class="pr-foot">Rapor ini dibuat secara otomatis dari catatan pada aplikasi Tabungan Imbal Hasil.${isView()?` Mode penonton live · kode cek ${esc(ui.viewCode)}.`:''}${PF.hide?' Mode sembunyikan saldo sedang aktif saat dokumen ini dicetak.':''} Terima kasih telah rajin menabung.</div>`;
}

function clearPrintArea(){ui.printPids=[];ui.printYm='';ui.printSplit=true;const el=$('printArea');if(el)el.innerHTML=''}
function isPrinting(){try{return!!(window.matchMedia&&window.matchMedia('print').matches)}catch(e){return false}}
function fillPrintArea(pids,ym,splitPage=true){
  const area=$('printArea');
  if(!area)return false;
  if(!isView())evalAllBadges({silent:true,backfill:false});
  const list=(Array.isArray(pids)?pids:[pids]).map(id=>getP(id)).filter(Boolean);
  if(!list.length)return false;
  area.innerHTML=list.map((p,i)=>{
    const r=calcMonthlyReport(p,ym||undefined),g=pocketGameSummary(p.id);
    const sepCls=i===0?'':(splitPage?' pr-doc-break':' pr-doc-gap');
    return `<div class="pr-doc${sepCls}">${buildReportPrintHtml(p,r,g)}</div>`;
  }).join('');
  return true;
}
function printMultiReport(pids,ym,splitPage=true){
  if(typeof window.print!=='function'){toast('Cetak tidak didukung di perangkat ini');return}
  const clean=(Array.isArray(pids)?pids:[pids]).filter(id=>!!getP(id));
  if(!clean.length){toast('Pilih minimal 1 penabung');return}
  ui.printPids=clean;ui.printYm=ym||'';ui.printSplit=!!splitPage;
  if(!fillPrintArea(ui.printPids,ui.printYm,ui.printSplit)){clearPrintArea();return}
  try{window.print()}catch(e){toast('Gagal membuka dialog cetak')}
}
function printReport(pid,ym){
  printMultiReport([pid],ym,true);
}

// Game Matematika (Mudah: 10 soal/20d, Sedang: 10 soal/15d, Sulit: 10 soal/10d)
const MATH_CFG={
  easy:{id:'easy',name:'Mudah',count:10,sec:20,desc:'Penjumlahan & pengurangan ringan',col:'var(--ok)',bg:'rgba(11,122,85,.14)'},
  med:{id:'med',name:'Sedang',count:10,sec:15,desc:'Tambah, kurang, kali & bagi dasar',col:'var(--am)',bg:'rgba(180,83,9,.14)'},
  hard:{id:'hard',name:'Sulit',count:10,sec:10,desc:'Angka besar, perkalian & operasi campuran',col:'var(--bad)',bg:'rgba(192,57,43,.14)'}
};
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function makeMathChoices(ans,lv){
  const set=new Set([ans]);
  const smart=lv==='easy'?[1,-1,2,-2,3,-3,10]:[10,-10,1,-1,2,-2,5,-5,lv==='hard'?20:4];
  for(let i=0;i<smart.length&&set.size<4;i++){
    if(Math.random()<.65){
      const c=ans+smart[i];
      if(ans>=0&&c<0)continue;
      set.add(c);
    }
  }
  const spread=lv==='easy'?6:lv==='med'?12:24;
  let guard=0;
  while(set.size<4&&guard<80){
    guard++;
    const step=guard<30?rnd(1,spread):rnd(1,spread*2);
    const cand=ans+(Math.random()<.5?-step:step);
    if(ans>=0&&cand<0)continue;
    set.add(cand);
  }
  const arr=Array.from(set);
  for(let i=arr.length-1;i>0;i--){const j=rnd(0,i);[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr;
}
function genMathQ(lv){
  let q='',ans=0;
  if(lv==='easy'){
    const op=Math.random()<.55?'+':'-';
    if(op==='+'){const a=rnd(2,20),b=rnd(2,20);q=`${a} + ${b}`;ans=a+b}
    else{const a=rnd(6,25),b=rnd(1,a);q=`${a} − ${b}`;ans=a-b}
  }else if(lv==='med'){
    const t=rnd(0,3);
    if(t===0){const a=rnd(15,85),b=rnd(12,75);q=`${a} + ${b}`;ans=a+b}
    else if(t===1){const a=rnd(30,99),b=rnd(10,a-5);q=`${a} − ${b}`;ans=a-b}
    else if(t===2){const a=rnd(3,12),b=rnd(2,12);q=`${a} × ${b}`;ans=a*b}
    else{const b=rnd(2,12),c=rnd(2,12);q=`${b*c} ÷ ${b}`;ans=c}
  }else{
    const t=rnd(0,4);
    if(t===0){const a=rnd(65,260),b=rnd(45,240);q=`${a} + ${b}`;ans=a+b}
    else if(t===1){const a=rnd(110,340),b=rnd(35,a-15);q=`${a} − ${b}`;ans=a-b}
    else if(t===2){const a=rnd(7,19),b=rnd(4,14);q=`${a} × ${b}`;ans=a*b}
    else if(t===3){const b=rnd(4,15),c=rnd(6,19);q=`${b*c} ÷ ${b}`;ans=c}
    else{
      const a=rnd(3,12),b=rnd(3,9),c=rnd(5,30),plus=Math.random()<.5||a*b<=c;
      q=plus?`${a} × ${b} + ${c}`:`${a} × ${b} − ${c}`;
      ans=plus?a*b+c:a*b-c;
    }
  }
  return{q,ans,opts:makeMathChoices(ans,lv)};
}
function stopMathTimers(){
  if(!ui.mg)return;
  clearInterval(ui.mg.iv);clearTimeout(ui.mg.nt);
  ui.mg.iv=null;ui.mg.nt=null;
}
function openMath(){
  if($('mg'))return;
  const d=document.createElement('div');
  d.id='mg';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeMath();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--pri2);flex:none">${ic('game',18)}</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Game Matematika · Hitung Cepat</span>
    </div>
    <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeMath()" aria-label="Tutup">${ic('x',16)}</button>
  </div>
  <div class="gm-body"><div id="mgB" class="gm-inner narrow space-y-3 my-auto"></div></div>`;
  document.body.appendChild(d);
  renderMathMenu();
}
function closeMath(){stopMathTimers();ui.mg=null;const d=$('mg');if(d)d.remove()}
function renderMathMenu(){
  stopMathTimers();ui.mg=null;
  const b=$('mgB');if(!b)return;
  const best=PF.mathBest||{};
  b.innerHTML=`<p class="text-sm mu">Pilih tingkat kesulitan. Jawab 10 soal sebelum waktu habis di setiap soal.</p>
    <div class="grid gap-2.5">${Object.values(MATH_CFG).map(c=>{
      const rec=best[c.id];
      return `<button type="button" class="card p-3.5 text-left w-full flex items-center justify-between gap-3 cursor-pointer" style="background:var(--in)" onclick="startMath('${c.id}')">
        <div class="min-w-0">
          <div class="flex items-center gap-2"><b class="text-sm">${c.name}</b><span class="pill" style="background:${c.bg};color:${c.col}">${c.count} soal · ${c.sec} detik/soal</span></div>
          <p class="text-xs mu mt-1">${c.desc}</p>
        </div>
        <div class="text-right whitespace-nowrap"><span class="text-[10px] mu block">Terbaik</span><b class="num text-sm">${rec!=null?rec+'/'+c.count:'-'}</b></div>
      </button>`;
    }).join('')}</div>`;
}
function startMath(lv){
  const cfg=MATH_CFG[lv];if(!cfg)return;
  stopMathTimers();
  const qs=[];for(let i=0;i<cfg.count;i++)qs.push(genMathQ(lv));
  ui.mg={cfg,qs,i:0,score:0,combo:0,maxCombo:0,wrong:0,timeout:0,log:[],locked:false,endAt:0,startedAt:Date.now(),iv:null,nt:null,showLog:false};
  renderMathQ();
}
function renderMathQ(){
  const g=ui.mg,b=$('mgB');if(!g||!b)return;
  stopMathTimers();
  const q=g.qs[g.i],c=g.cfg;
  g.locked=false;g.endAt=Date.now()+c.sec*1000;
  b.innerHTML=`<div class="flex items-center justify-between gap-2 text-xs">
      <span class="pill" style="background:${c.bg};color:${c.col}">${c.name}</span>
      <b class="num">Soal ${g.i+1} / ${c.count}</b>
      <span class="mu">Benar: <b class="num" style="color:var(--ok)">${g.score}</b>${g.combo>=2?` · <b style="color:var(--am)">🔥${g.combo}×</b>`:''}</span>
    </div>
    <div>
      <div class="flex justify-between text-xs mb-1"><span class="mu">Sisa waktu</span><b id="mgT" class="num" style="color:var(--pri)">${c.sec} detik</b></div>
      <div class="pg" style="height:8px"><i id="mgBar" style="width:100%;background:var(--pri);transition:width .1s linear"></i></div>
    </div>
    <div class="tile text-center py-7 px-3">
      <p class="text-xs mu mb-1">Berapa hasilnya?</p>
      <p class="num text-3xl sm:text-4xl font-extrabold">${q.q}</p>
    </div>
    <div id="mgOpts" class="grid grid-cols-2 gap-2.5">${q.opts.map(v=>`<button type="button" class="mg-opt num" data-v="${v}" onclick="ansMath(${v})">${v}</button>`).join('')}</div>
    <p id="mgFb" class="text-xs text-center font-bold" style="min-height:1.1rem"></p>
    <button type="button" class="btn w-full text-xs" onclick="renderMathMenu()">Ganti tingkat</button>`;
  g.iv=setInterval(()=>{
    if(!ui.mg||ui.mg!==g||g.locked)return;
    const rem=Math.max(0,g.endAt-Date.now());
    const sec=Math.ceil(rem/1000),pct=rem/(c.sec*1000)*100;
    const col=rem<=3000?'var(--bad)':rem<=5000?'var(--am)':'var(--pri)';
    const te=$('mgT'),be=$('mgBar');
    if(te){te.textContent=sec+' detik';te.style.color=col}
    if(be){be.style.width=pct.toFixed(1)+'%';be.style.background=col}
    if(rem<=0)ansMath(null);
  },80);
}
function ansMath(val){
  const g=ui.mg;if(!g||g.locked)return;
  g.locked=true;stopMathTimers();
  const q=g.qs[g.i],ok=val===q.ans,to=val===null;
  if(ok){g.score++;g.combo++;if(g.combo>g.maxCombo)g.maxCombo=g.combo;playGameSfx('ok')}else{g.combo=0;if(to)g.timeout++;else g.wrong++;playGameSfx('err')}
  g.log.push({q:q.q,ans:q.ans,pick:val,ok,to});
  document.querySelectorAll('#mgOpts button').forEach(btn=>{
    btn.disabled=true;
    const bv=+btn.dataset.v;
    if(bv===q.ans)btn.classList.add('hit');
    else if(!ok&&bv===val)btn.classList.add('miss');
  });
  const fb=$('mgFb');
  if(fb){
    fb.style.color=ok?'var(--ok)':'var(--bad)';
    fb.textContent=ok?'Benar!':to?`Waktu habis · jawaban ${q.ans}`:`Kurang tepat · jawaban ${q.ans}`;
  }
  g.nt=setTimeout(()=>{
    if(!ui.mg||ui.mg!==g)return;
    g.i++;
    if(g.i<g.cfg.count)renderMathQ();
    else renderMathEnd();
  },650);
}
function toggleMathLog(){if(!ui.mg)return;ui.mg.showLog=!ui.mg.showLog;renderMathEnd(true)}
function renderMathEnd(skipSave){
  const g=ui.mg,b=$('mgB');if(!g||!b)return;
  stopMathTimers();
  const c=g.cfg,pct=Math.round(g.score/c.count*100);
  if(!skipSave){
    g.elapsed=Math.max(1,Math.round((Date.now()-g.startedAt)/1000));
    PF.mathBest=PF.mathBest||{};
    const prev=PF.mathBest[c.id];
    g.isNew=prev==null||g.score>prev;
    if(g.isNew){PF.mathBest[c.id]=g.score;savePF()}recordGameStat('math',pct>=70,g.score);
  }
  const msg=pct>=90?'Luar biasa! Hitunganmu sangat cepat dan tepat.':pct>=70?'Bagus! Terus berlatih biar makin mahir.':pct>=50?'Cukup baik. Coba sekali lagi untuk naikkan skor.':'Jangan menyerah, latihan sedikit demi sedikit pasti bisa!';
  const logHtml=g.showLog?`<div class="card overflow-hidden max-h-52 overflow-auto">${g.log.map((x,i)=>`<div class="${i?'row ':''}px-3 py-2 flex justify-between items-center gap-2 text-xs num"><span>${i+1}. ${x.q} = <b>${x.ans}</b></span><span style="color:${x.ok?'var(--ok)':'var(--bad)'};font-weight:700">${x.ok?'Benar':x.to?'Habis':'Jawab '+x.pick}</span></div>`).join('')}</div>`:'';
  b.innerHTML=`<div class="tile text-center py-5 px-3 space-y-1">
      <span class="pill" style="background:${c.bg};color:${c.col}">${c.name} · ${c.sec} detik/soal</span>
      <p class="num text-4xl font-extrabold mt-2">${g.score} / ${c.count}</p>
      <p class="text-xs font-bold" style="color:${g.isNew?'var(--ok)':'var(--mu)'}">${g.isNew?'Rekor baru! · ':''}Nilai ${pct} · Waktu ${g.elapsed} detik</p>
      <p class="text-xs mu pt-1">${msg}</p>
    </div>
    <div class="grid grid-cols-3 gap-2 text-center">
      <div class="tile"><p class="text-[11px] mu">Benar</p><p class="num text-base mt-0.5" style="color:var(--ok)">${g.score}</p></div>
      <div class="tile"><p class="text-[11px] mu">Salah</p><p class="num text-base mt-0.5" style="color:var(--bad)">${g.wrong}</p></div>
      <div class="tile"><p class="text-[11px] mu">Habis</p><p class="num text-base mt-0.5" style="color:var(--am)">${g.timeout}</p></div>
    </div>
    <button type="button" class="btn w-full text-xs" onclick="toggleMathLog()">${g.showLog?'Sembunyikan':'Lihat'} pembahasan soal</button>
    ${logHtml}
    ${(!isView()&&S.pk.length)?(()=>{const bonus=g.score<=0?0:Math.min(1,+(g.score/c.count).toFixed(2));return `<button type="button" class="btn ok w-full text-xs sm:text-sm" onclick="closeMath();offerGameReward('Game Matematika',${bonus},'Skor ${g.score}/${c.count} (${pct}%)')">🎁 Klaim Bonus Bunga (+${String(bonus).replace('.',',')}% / 1 hari)</button>`})():''}
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn pri" onclick="startMath('${c.id}')">Main lagi</button>
      <button type="button" class="btn" onclick="renderMathMenu()">Pilih tingkat</button>
    </div>`;
}



// ===== Tantangan Menabung Berkala (Weekly / Monthly Challenge) =====
const CHALLENGES=[
  {id:'no_wd_7',title:'7 Hari Tanpa Jajan',days:7,target:0,kind:'nowd',desc:'Tahan penarikan selama 7 hari penuh'},
  {id:'save_7',title:'Target Mingguan Rp35rb',days:7,target:35000,kind:'dep',desc:'Kumpulkan setoran Rp35.000 dalam 7 hari'},
  {id:'save_30',title:'Tantangan 30 Hari Rp150rb',days:30,target:150000,kind:'dep',desc:'Kumpulkan setoran Rp150.000 dalam 30 hari'}
];
function calcChallengeProgress(p){
  if(!p||!p.ch||!p.ch.id)return null;
  const ch=p.ch,start=ch.startTs||0,end=start+ch.days*864e5,now=vnow();
  if(ch.kind==='nowd'){
    const withdrew=S.hist.some(h=>h.pid===p.id&&h.type==='tarik'&&h.ts>=start&&h.ts<=end);
    if(withdrew)return{...ch,pct:0,done:false,failed:true,progLabel:'Gagal (ada penarikan)'};
    const d=Math.min(ch.days,Math.max(0,Math.floor((now-start)/864e5)));
    return{...ch,pct:Math.min(100,d/ch.days*100),done:d>=ch.days,failed:false,progLabel:`${d}/${ch.days} hari`};
  }
  const dep=S.hist.filter(h=>h.pid===p.id&&h.type==='setor'&&h.ts>=start&&h.ts<=end).reduce((a,h)=>a+(h.amt||0),0);
  const pct=ch.target>0?Math.min(100,dep/ch.target*100):0;
  return{...ch,pct,done:dep+1e-9>=ch.target,failed:false,progLabel:`${shortRp(dep)} / ${shortRp(ch.target)}`};
}
function openChallengeModal(pid){
  const p=getP(pid);if(!p)return;
  const cur=calcChallengeProgress(p);
  const curHtml=cur
    ?`<div class="tile space-y-1.5">
        <div class="flex items-center justify-between gap-2"><b class="text-sm">🎯 ${esc(cur.title)}</b><span class="pill" style="background:${cur.done?'rgba(52,211,153,.15)':cur.failed?'var(--bad-bg)':'var(--info-bg)'};color:${cur.done?'var(--ok)':cur.failed?'var(--bad)':'var(--info)'}">${cur.done?'Tercapai!':cur.failed?'Gagal':cur.progLabel}</span></div>
        <div class="pg"><i style="width:${cur.pct.toFixed(1)}%;background:${cur.done?'var(--ok)':'var(--info)'}"></i></div>
        <p class="text-[11px] mu">${esc(cur.desc)}</p>
        ${isView()?'':`<button type="button" class="btn bad w-full text-xs mt-1" onclick="cancelChallenge(${p.id})">Hentikan / Ganti Tantangan</button>`}
      </div>`:'';
  const pickHtml=isView()?'':`<p class="text-xs font-bold">Pilih tantangan baru untuk ${esc(p.name)}</p>
    <div class="grid gap-2">${CHALLENGES.map(c=>`<button type="button" class="card p-3 text-left w-full cursor-pointer" style="background:var(--in)" onclick="startChallenge(${p.id},'${c.id}')"><b class="text-sm block">🎯 ${esc(c.title)}</b><span class="text-xs mu">${esc(c.desc)}</span></button>`).join('')}</div>`;
  modal('Tantangan Menabung',curHtml+pickHtml);
}
function startChallenge(pid,cid){if(isView())return;
  const p=getP(pid),c=CHALLENGES.find(x=>x.id===cid);if(!p||!c)return;
  p.ch={...c,startTs:vnow()};save();closeM();render();toast('Tantangan dimulai: '+c.title);
}
function cancelChallenge(pid){if(isView())return;
  const p=getP(pid);if(!p)return;
  p.ch=null;save();closeM();render();toast('Tantangan dihentikan');
}

// ===== Integrasi Reward Permainan ke Tabungan (0%–1%, 1 hari, 1x/hari, maks 20x/bln, fee +0,25%) =====
function offerGameReward(gameName,rawBonus,detailTxt){
  if(isView()||!S.pk.length)return;
  const bonus=Math.max(0,Math.min(1,Math.round((+rawBonus||0)*100)/100));
  const bStr=String(bonus).replace('.',',');
  if(bonus<=0){
    modal('Hasil Permainan',`<div class="tile text-center space-y-2 py-4"><p class="text-2xl">🎮</p><p class="font-extrabold text-base">${esc(gameName)}</p><p class="text-xs mu">${esc(detailTxt)}</p><p class="text-sm font-bold" style="color:var(--bad)">Bonus bunga: 0%</p><p class="text-[11px] mu">Kinerja belum cukup untuk mendapat bonus bunga. Coba lagi ya!</p></div>`);
    return;
  }
  const opts=S.pk.map(p=>{
    const bw=pocketBonusInfo(p);
    const st=bw.claimedToday?'(sudah klaim hari ini)':bw.mLeft<=0?'(kuota 20×/bln habis)':`(${bw.mCount}/20× bln ini)`;
    return `<option value="${p.id}"${bw.canClaim?'':' disabled'}>${esc((p.icon||'🌱')+' '+p.name)} ${st}</option>`;
  }).join('');
  const anyOk=S.pk.some(p=>pocketBonusInfo(p).canClaim);
  modal('🎁 Reward Bonus Bunga',
    `<div class="tile text-center space-y-1.5 py-4" style="border:1px solid var(--pri-bd);background:var(--pri-bg)">
      <p class="text-xs font-bold" style="color:var(--ok)">${esc(gameName)}</p>
      <p class="num text-3xl font-extrabold" style="color:var(--ok)">+${bStr}%</p>
      <p class="text-xs mu">${esc(detailTxt)}</p>
      <p class="text-[11px] mu">Berlaku <b>1 hari</b> (1× pencairan) · Fee pengelola naik <b>+0,25%</b> saat aktif.</p>
    </div>
    <label class="block text-xs"><span class="mu">Pilih kantong penerima bonus</span><select id="rwPk" class="inp mt-1 text-sm">${opts}</select></label>
    ${anyOk?'':'<p class="text-xs" style="color:var(--am)">Semua kantong sudah mengklaim hari ini atau mencapai batas 20× bulan ini.</p>'}`,
    anyOk?()=>{
      const pid=+$('rwPk')?.value,p=getP(pid);
      if(!p)return'Pilih kantong tabungan.';
      const bw=pocketBonusInfo(p);
      if(!bw.canClaim)return'Kantong ini sudah mencapai batas klaim hari ini / bulan ini.';
      const td=dayKey(vnow()),ym=td.slice(0,7);
      const prevM=(p.rew&&p.rew.month===ym)?(+p.rew.mCount||0):0;
      p.rew={rate:bonus,day:td,month:ym,mCount:prevM+1,lastGame:gameName};
      save();render();
      toast(`Bonus +${bStr}% aktif 1 hari untuk ${p.name} (fee +0,25%)`,3400);
    }:null,
    'Klaim Bonus');
}

// ===== Mini Game Edukasi Finansial: Misi Belanja Hemat & Bunga Majemuk =====
const FIN_QS=[
  {cat:'Belanja Hemat',q:'Botol minum A Rp12.000 isi 600ml. Botol B Rp18.000 isi 1.000ml. Mana yang lebih hemat per ml?',opts:['Botol A (Rp20/ml)','Botol B (Rp18/ml)','Sama saja','Botol A karena lebih murah'],ans:1,exp:'Botol B hanya Rp18/ml, lebih hemat Rp2/ml dibanding Botol A (Rp20/ml).'},
  {cat:'Bunga Majemuk',q:'Kamu diberi pilihan: Rp500.000 hari ini, ATAU Rp1.000 yang digandakan 2× setiap hari selama 12 hari. Mana lebih besar?',opts:['Rp500.000 langsung','Rp1.000 digandakan 12 hari','Sama besar','Tidak bisa dihitung'],ans:1,exp:'Rp1.000 × 2¹¹ = Rp2.048.000! Itulah kekuatan pertumbuhan eksponensial.'},
  {cat:'Belanja Hemat',q:'Sepatu Rp200.000 diskon 20%, dibanding toko lain Rp190.000 diskon 10%. Mana harga akhirnya lebih murah?',opts:['Rp200.000 diskon 20% (Rp160rb)','Rp190.000 diskon 10% (Rp171rb)','Sama-sama Rp170rb','Tergantung warna'],ans:0,exp:'Rp200rb − 20% = Rp160.000, lebih murah Rp11.000 dari Rp190rb − 10% (Rp171.000).'},
  {cat:'Bunga Majemuk',q:'Apa perbedaan utama imbal hasil majemuk dibanding bunga tunggal?',opts:['Bunga majemuk bunganya ikut berbunga','Bunga majemuk hanya sekali setahun','Bunga tunggal selalu lebih besar','Tidak ada bedanya'],ans:0,exp:'Pada bunga majemuk, imbal hasil harian masuk ke saldo sehingga besok ikut menghasilkan imbal lagi.'},
  {cat:'Belanja Hemat',q:'Uang saku Rp10.000/hari. Jika jajan dikurangi Rp3.000/hari dan ditabung, berapa terkumpul dalam 30 hari (belum termasuk imbal)?',opts:['Rp60.000','Rp90.000','Rp120.000','Rp30.000'],ans:1,exp:'Rp3.000 × 30 hari = Rp90.000. Kebiasaan kecil konsisten hasilnya besar!'},
  {cat:'Kebutuhan vs Keinginan',q:'Uangmu tinggal Rp50.000. Buku tulis sekolah habis (Rp15.000) dan ada skin game diskon (Rp45.000). Mana prioritas utama?',opts:['Beli skin game mumpung diskon','Beli buku tulis dulu, sisanya ditabung','Pinjam teman untuk beli keduanya','Habiskan untuk jajan'],ans:1,exp:'Utamakan kebutuhan pokok (buku sekolah) sebelum keinginan, lalu simpan sisanya.'},
  {cat:'Belanja Hemat',q:'Paket snack 1 bungkus Rp4.000, atau paket hemat 3 bungkus Rp10.500. Berapa penghematan per bungkus jika beli paket?',opts:['Rp500/bungkus','Rp1.000/bungkus','Rp1.500/bungkus','Tidak hemat'],ans:0,exp:'Rp10.500 ÷ 3 = Rp3.500/bungkus, hemat Rp500 per bungkus.'},
  {cat:'Disiplin Menabung',q:'Kapan waktu terbaik menyisihkan uang untuk ditabung?',opts:['Sisa jajan di akhir bulan','Di awal segera setelah dapat uang','Kalau ingat saja','Saat sudah dewasa saja'],ans:1,exp:'Menyisihkan di awal ("pay yourself first") memastikan tabungan selalu terisi rutin.'},
  {cat:'Dana Darurat',q:'Apa fungsi utama memiliki kantong Dana Darurat?',opts:['Untuk membeli barang mewah','Untuk biaya tak terduga seperti sakit atau perbaikan mendadak','Untuk dipinjamkan ke orang asing','Untuk jajan akhir pekan'],ans:1,exp:'Dana darurat melindungi keuanganmu saat terjadi hal tak terduga tanpa perlu berhutang.'},
  {cat:'Inflasi',q:'Dulu bakso semangkuk Rp10.000, sekarang Rp15.000. Fenomena kenaikan harga barang dari waktu ke waktu ini disebut?',opts:['Deflasi','Inflasi','Diskon','Dividen'],ans:1,exp:'Inflasi membuat daya beli uang tunai menurun, itulah mengapa menabung dengan imbal hasil penting.'},
  {cat:'Keamanan Finansial',q:'Ada pesan WA menawarkan "Gandakan uang Rp100rb jadi Rp1jt dalam 2 jam, cukup transfer dulu". Sikap paling tepat adalah?',opts:['Langsung transfer biar cepat kaya','Coba sedikit dulu Rp50rb','Abaikan & blokir karena itu ciri penipuan','Bagikan ke grup keluarga'],ans:2,exp:'Janji keuntungan tidak masuk akal dalam waktu singkat hampir pasti penipuan (investasi bodong).'},
  {cat:'Aturan 24 Jam',q:'Saat melihat barang lucu di toko online yang sebenarnya tidak direncanakan, apa manfaat "Aturan Tunggu 24 Jam"?',opts:['Menghindari belanja impulsif karena emosi sesaat','Membuat harga barang pasti turun','Supaya barang dibeli orang lain','Tidak ada manfaatnya'],ans:0,exp:'Menunggu 24 jam memberi waktu berpikir jernih apakah barang itu benar-benar dibutuhkan.'},
  {cat:'Target Tabungan',q:'Kamu ingin beli sepeda Rp600.000 dalam 6 bulan. Berapa minimal yang perlu ditabung setiap bulan?',opts:['Rp50.000/bulan','Rp100.000/bulan','Rp150.000/bulan','Rp60.000/bulan'],ans:1,exp:'Rp600.000 ÷ 6 bulan = Rp100.000/bulan (bisa lebih cepat dengan tambahan imbal hasil harian!).'},
  {cat:'Hutang Sehat',q:'Jika terpaksa meminjam uang untuk kebutuhan mendesak, hal terpenting yang wajib dilakukan adalah?',opts:['Melupakan tanggal jatuh tempo','Mencatat nominal & tanggal jatuh tempo lalu melunasi tepat waktu','Meminjam lagi untuk menutup hutang lama','Menghindari pemberi pinjaman'],ans:1,exp:'Mencatat jatuh tempo dan melunasi tepat waktu menjaga kepercayaan dan kesehatan finansial.'},
  {cat:'Kunci Dana',q:'Apa keuntungan mengaktifkan fitur Kunci Dana Berjangka di kantong tabunganmu?',opts:['Saldo tidak bisa bertambah','Tahan godaan menarik uang & dapat tambahan imbal +0,25%/thn','Fee jadi naik 2 kali lipat','Tabungan langsung terhapus'],ans:1,exp:'Kunci Dana Berjangka melindungi target jangka panjang sekaligus memberi ekstra imbal +0,25%/tahun.'},
  {cat:'Bagi Setor',q:'Kamu dapat THR Rp200.000 dan membaginya: 50% tabungan utama, 30% wishlist, 20% jajan. Berapa rupiah untuk wishlist?',opts:['Rp40.000','Rp60.000','Rp100.000','Rp80.000'],ans:1,exp:'30% × Rp200.000 = Rp60.000 untuk wishlist, Rp100.000 tabungan utama, dan Rp40.000 jajan.'}
];
function openFinGame(){
  if($('fg'))return;
  const d=document.createElement('div');
  d.id='fg';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeFinGame();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--pri2);flex:none">${ic('coin',18)}</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Edukasi Finansial · Misi Cerdas Uang</span>
    </div>
    <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeFinGame()" aria-label="Tutup">${ic('x',16)}</button>
  </div>
  <div class="gm-body"><div id="fgB" class="gm-inner narrow space-y-3 my-auto"></div></div>`;
  document.body.appendChild(d);
  startFinGame();
}
function closeFinGame(){ui.fg=null;const d=$('fg');if(d)d.remove()}
function startFinGame(){
  const qs=FIN_QS.slice().sort(()=>Math.random()-.5).slice(0,6);
  ui.fg={qs,i:0,score:0,locked:false};
  renderFinQ();
}
function renderFinQ(){
  const g=ui.fg,b=$('fgB');if(!g||!b)return;
  g.locked=false;
  const q=g.qs[g.i];
  b.innerHTML=`<div class="flex items-center justify-between text-xs">
      <span class="pill" style="background:var(--pri-bg);color:var(--pri)">${esc(q.cat)}</span>
      <b class="num">Misi ${g.i+1} / ${g.qs.length}</b>
      <span class="mu">Benar: <b class="num" style="color:var(--ok)">${g.score}</b></span>
    </div>
    <div class="pg" style="height:6px"><i style="width:${(g.i/g.qs.length*100).toFixed(0)}%;background:var(--pri)"></i></div>
    <div class="tile p-4"><p class="text-sm font-bold leading-relaxed">${esc(q.q)}</p></div>
    <div id="fgOpts" class="grid gap-2">${q.opts.map((o,idx)=>`<button type="button" class="fin-opt text-xs sm:text-sm font-semibold" data-i="${idx}" onclick="ansFinGame(${idx})">${esc(o)}</button>`).join('')}</div>
    <div id="fgExp" class="hidden tile text-xs leading-relaxed"></div>
    <button id="fgNext" type="button" class="btn pri w-full text-sm hidden" onclick="nextFinQ()">Lanjut</button>`;
}
function ansFinGame(idx){
  const g=ui.fg;if(!g||g.locked)return;
  g.locked=true;
  const q=g.qs[g.i],ok=idx===q.ans;
  if(ok){g.score++;playGameSfx('ok')}else playGameSfx('err');
  document.querySelectorAll('#fgOpts button').forEach(btn=>{
    btn.disabled=true;
    const bi=+btn.dataset.i;
    if(bi===q.ans)btn.classList.add('hit');
    else if(!ok&&bi===idx)btn.classList.add('miss');
  });
  const ex=$('fgExp'),nx=$('fgNext');
  if(ex){ex.classList.remove('hidden');ex.innerHTML=`<b style="color:${ok?'var(--ok)':'var(--bad)'}">${ok?'Tepat sekali!':'Belum tepat.'}</b> ${esc(q.exp)}`}
  if(nx){nx.classList.remove('hidden');nx.textContent=g.i+1<g.qs.length?'Misi Berikutnya':'Lihat Hasil'}
}
function nextFinQ(){
  const g=ui.fg;if(!g)return;
  g.i++;
  if(g.i<g.qs.length)renderFinQ();
  else renderFinEnd();
}
function renderFinEnd(){
  const g=ui.fg,b=$('fgB');if(!g||!b)return;
  const pct=Math.round(g.score/g.qs.length*100);
  const bonus=g.score<=0?0:Math.min(1,+(g.score/g.qs.length).toFixed(2));
  recordGameStat('fin',pct>=70,pct);
  if(pct>=70)playGameSfx('win');
  b.innerHTML=`<div class="tile text-center py-5 space-y-1.5">
      <p class="text-xs font-bold" style="color:var(--pri)">Misi Selesai</p>
      <p class="num text-4xl font-extrabold">${g.score} / ${g.qs.length}</p>
      <p class="text-xs mu">Nilai ${pct}% · ${pct>=80?'Hebat! Paham banget mengelola uang!':'Terus berlatih supaya makin cerdas finansial!'}</p>
    </div>
    ${(!isView()&&S.pk.length)?`<button type="button" class="btn ok w-full text-xs sm:text-sm" onclick="closeFinGame();offerGameReward('Edukasi Finansial',${bonus},'Skor ${g.score}/${g.qs.length} (${pct}%)')">🎁 Klaim Bonus Bunga (+${String(bonus).replace('.',',')}% / 1 hari)</button>`:''}
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn pri text-sm" onclick="startFinGame()">Main lagi</button>
      <button type="button" class="btn text-sm" onclick="closeFinGame()">Tutup</button>
    </div>`;
}

// ===== 1. Simulasi Proyeksi "What-If" Interaktif per Kantong =====
function openWhatIf(pid){
  const p=getP(pid);if(!p)return;
  ui.wf={pid:p.id,freq:'m',amt:100000,yrs:3};
  modal('Proyeksi What-If · '+esc(p.name),
    `<div class="tile space-y-1 text-xs">
      <p class="flex justify-between"><span class="mu">Saldo awal</span><b class="num">${rp(p.bal,0)}</b></p>
      <p class="flex justify-between"><span class="mu">Imbal hasil &amp; Fee aktif</span><b class="num" style="color:var(--ok)">${String(rateOf(p)).replace('.',',')}%/thn · Fee ${String(feeOf(p)).replace('.',',')}%</b></p>
    </div>
    <div class="flex gap-2">
      <button id="wfM" type="button" class="btn pri flex-1 text-xs" onclick="setWfFreq('m')">Setoran Bulanan</button>
      <button id="wfW" type="button" class="btn flex-1 text-xs" onclick="setWfFreq('w')">Setoran Mingguan</button>
    </div>
    <div class="space-y-1">
      <div class="flex justify-between text-xs"><span id="wfAmtLbl" class="mu">Setoran rutin / bulan</span><b id="wfAmtVal" class="num">Rp100.000</b></div>
      <input id="wfAmt" type="range" class="rng" min="10000" max="2000000" step="10000" value="100000" oninput="syncWhatIf()">
    </div>
    <div class="space-y-1">
      <div class="flex justify-between text-xs"><span class="mu">Durasi menabung</span><b id="wfYrVal" class="num">3 tahun</b></div>
      <input id="wfYr" type="range" class="rng" min="1" max="10" step="1" value="3" oninput="syncWhatIf()">
    </div>
    <div id="wfOut" class="tile space-y-2.5"></div>`);
  syncWhatIf();
}
function setWfFreq(f){
  if(!ui.wf)return;
  ui.wf.freq=f;
  const bm=$('wfM'),bw=$('wfW'),sl=$('wfAmt'),lb=$('wfAmtLbl');
  if(bm)bm.classList.toggle('pri',f==='m');
  if(bw)bw.classList.toggle('pri',f==='w');
  if(lb)lb.textContent=f==='m'?'Setoran rutin / bulan':'Setoran rutin / minggu';
  if(sl){sl.max=f==='m'?'2000000':'500000';sl.step=f==='m'?'10000':'5000';if(+sl.value>+sl.max)sl.value=sl.max}
  syncWhatIf();
}
function syncWhatIf(){
  if(!ui.wf)return;
  const p=getP(ui.wf.pid);if(!p)return;
  const amt=+$('wfAmt')?.value||0,yrs=+$('wfYr')?.value||1,freq=ui.wf.freq||'m';
  if($('wfAmtVal'))$('wfAmtVal').textContent=fmt(amt,0);
  if($('wfYrVal'))$('wfYrVal').textContent=yrs+' tahun';
  const days=yrs*365,per=freq==='m'?30:7;
  const dr=rateOf(p)/100/365*(1-feeOf(p)/100);
  let bal=p.bal||0,cap=p.bal||0;
  for(let d=0;d<days;d++){if(d%per===0){bal+=amt;cap+=amt}bal+=bal*dr}
  const profit=Math.max(0,bal-cap),tot=Math.max(1,bal);
  const capPct=cap/tot*100,intPct=100-capPct;
  const out=$('wfOut');
  if(out)out.innerHTML=`
    <div class="text-center">
      <p class="text-[11px] mu">Perkiraan Saldo Akhir (${yrs} tahun)</p>
      <p class="num text-2xl font-extrabold mt-0.5" style="color:var(--ok)">${rp(bal,0)}</p>
    </div>
    <div class="wf-bar"><i class="wf-cap" style="width:${capPct.toFixed(1)}%"></i><i class="wf-int" style="width:${intPct.toFixed(1)}%"></i></div>
    <div class="grid grid-cols-2 gap-2 text-xs">
      <div class="p-2 rounded-lg" style="background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.3)"><span class="mu block text-[10px]">Total Pokok Setoran</span><b class="num" style="color:var(--info)">${rp(cap,0)} (${capPct.toFixed(0)}%)</b></div>
      <div class="p-2 rounded-lg" style="background:var(--pri-bg);border:1px solid var(--pri-bd)"><span class="mu block text-[10px]">Imbal Hasil Majemuk</span><b class="num" style="color:var(--ok)">+${rp(profit,0)} (${intPct.toFixed(0)}%)</b></div>
    </div>`;
}

// ===== 2. Setor Bagi Otomatis (Auto-Split Deposit) =====
function openSplitDeposit(){if(isView())return;
  if(S.pk.length<2)return modal('Bagi Setor Otomatis','<p class="text-sm">Butuh minimal 2 kantong tabungan untuk menggunakan fitur Bagi Setor.</p>');
  const n=S.pk.length,base=Math.floor(100/n),rem=100-base*n;
  const rows=S.pk.map((p,i)=>`<div class="flex items-center justify-between gap-2 tile" style="padding:.48rem .65rem">
      <div class="min-w-0 flex-1"><p class="text-xs font-bold truncate">${p.icon||'🌱'} ${esc(p.name)}</p><p id="spAmt_${p.id}" class="text-[11px] mu num">Rp0</p></div>
      <div class="flex items-center gap-1 flex-none"><input id="spPct_${p.id}" type="number" min="0" max="100" class="inp num text-xs text-right" style="width:66px;padding:.35rem .45rem" value="${base+(i===0?rem:0)}" oninput="syncSplitPrev()"><span class="text-xs mu font-bold">%</span></div>
    </div>`).join('');
  modal('Bagi Setor Otomatis',
    amtBlock('spTot',null)+
    `<div class="flex items-center justify-between gap-2">
      <span class="text-xs font-bold">Porsi pembagian (<span id="spSum" class="num" style="color:var(--ok)">100%</span>)</span>
      <button type="button" class="lnk text-xs" onclick="splitEvenPreset()">Bagi Rata</button>
    </div>
    <div class="space-y-1.5 max-h-56 overflow-auto">${rows}</div>`+
    fld('spNote','Catatan (opsional)','','placeholder="mis. uang saku bulanan"'),
    ()=>{
      const tot=numOf('spTot');if(!(tot>0))return'Masukkan total setoran lebih dari 0.';
      let sumP=0;const parts=[];
      S.pk.forEach(p=>{const v=Math.max(0,parseFloat($('spPct_'+p.id)?.value)||0);sumP+=v;parts.push({p,pct:v})});
      if(Math.abs(sumP-100)>0.01)return`Total persentase harus tepat 100% (sekarang ${sumP.toFixed(0)}%).`;
      const ts=vnow(),note=($('spNote')?.value||'').trim()||'Bagi Setor Otomatis';
      let allocated=0;
      const active=parts.filter(x=>x.pct>0);
      active.forEach((x,i)=>{
        const amt=i===active.length-1?Math.max(0,tot-allocated):(isRound()?Math.round(tot*x.pct/100):+(tot*x.pct/100).toFixed(2));
        allocated+=amt;
        if(amt>0){
          x.p.bal+=amt;
          S.hist.push({ts,type:'setor',pid:x.p.id,name:x.p.name,amt,note});
          if(!x.p.streak)x.p.streak={used:0,startTs:0,dead:false};
          if(x.p.streak.dead||!x.p.streak.startTs){x.p.streak.dead=false;x.p.streak.startTs=ts}
          checkMilestones(x.p);
        }
      });
      save();render();toast(`Berhasil membagi ${rp(tot,0)} ke ${active.length} kantong!`);
    },'Setor Semua','ok');
  const tEl=$('spTot');if(tEl)tEl.addEventListener('input',syncSplitPrev);
  syncSplitPrev();
}
function splitEvenPreset(){
  const n=S.pk.length,base=Math.floor(100/n),rem=100-base*n;
  S.pk.forEach((p,i)=>{const e=$('spPct_'+p.id);if(e)e.value=base+(i===0?rem:0)});
  syncSplitPrev();
}
function syncSplitPrev(){
  const tot=numOf('spTot')||0;let sumP=0;
  S.pk.forEach(p=>{
    const pct=Math.max(0,parseFloat($('spPct_'+p.id)?.value)||0);
    sumP+=pct;
    const ae=$('spAmt_'+p.id);if(ae)ae.textContent=rp(tot>0?tot*pct/100:0,0);
  });
  const se=$('spSum');
  if(se){se.textContent=sumP.toFixed(0)+'%';se.style.color=Math.abs(sumP-100)<=0.01?'var(--ok)':'var(--bad)'}
}

// ===== Audio SFX & Statistik Terintegrasi untuk Semua Permainan =====
let _gAudioCtx=null;
function playGameSfx(kind){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!_gAudioCtx)_gAudioCtx=new AC();
    if(_gAudioCtx.state==='suspended')_gAudioCtx.resume().catch(()=>{});
    const ctx=_gAudioCtx,t=ctx.currentTime;
    const tone=(freq,dur,type='triangle',gain=0.14,delay=0)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type=type;o.frequency.setValueAtTime(freq,t+delay);
      g.gain.setValueAtTime(0.001,t+delay);
      g.gain.exponentialRampToValueAtTime(gain,t+delay+0.012);
      g.gain.exponentialRampToValueAtTime(0.001,t+delay+dur);
      o.connect(g);g.connect(ctx.destination);
      o.start(t+delay);o.stop(t+delay+dur+0.02);
    };
    if(kind==='dom'){tone(210,0.06,'sine',0.22);tone(540,0.035,'triangle',0.11)}
    else if(kind==='card'){tone(420,0.055,'triangle',0.13);tone(640,0.045,'sine',0.08,0.02)}
    else if(kind==='act'){tone(520,0.09,'sawtooth',0.1);tone(780,0.12,'triangle',0.14,0.06)}
    else if(kind==='ok'){tone(587,0.09,'triangle',0.15);tone(880,0.14,'triangle',0.14,0.07)}
    else if(kind==='err'){tone(220,0.12,'sawtooth',0.12);tone(165,0.16,'sawtooth',0.11,0.09)}
    else if(kind==='win'){[523,659,784,1046].forEach((f,i)=>tone(f,i===3?0.36:0.14,'triangle',0.16,i*0.085))}
  }catch(e){}
}
function recordGameStat(key,won,bestVal){
  PF.gStats=PF.gStats||{};
  const s=PF.gStats[key]||{played:0,wins:0,best:0};
  s.played++;if(won)s.wins++;
  if(typeof bestVal==='number'&&bestVal>s.best)s.best=bestVal;
  PF.gStats[key]=s;savePF();
}

// ===== QR Generator & Scanner 100% Offline (Perbaikan Kamera Multi-Fallback + Ganti Kamera + Foto Multi-Skala) =====
const AppQR=(()=>{
  const VER={1:[26,7,1,19,0,0,[]],2:[44,10,1,34,0,0,[6,18]],3:[70,15,1,55,0,0,[6,22]],4:[100,20,1,80,0,0,[6,26]],5:[134,26,1,108,0,0,[6,30]],6:[172,18,2,68,0,0,[6,34]]};
  const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
  for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d}
  for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
  const gmul=(a,b)=>(a&&b)?EXP[LOG[a]+LOG[b]]:0;
  const rsRem=(data,deg)=>{
    let gen=[1];
    for(let i=0;i<deg;i++){const nxt=new Array(gen.length+1).fill(0);for(let j=0;j<gen.length;j++){nxt[j]^=gen[j];nxt[j+1]^=gmul(gen[j],EXP[i])}gen=nxt}
    const buf=data.concat(new Array(deg).fill(0));
    for(let i=0;i<data.length;i++){const c=buf[i];if(c)for(let j=1;j<gen.length;j++)buf[i+j]^=gmul(gen[j],c)}
    return buf.slice(data.length);
  };
  function encode(text){
    const raw=new TextEncoder().encode(text);
    let ver=0;
    for(let v=1;v<=6;v++){const c=VER[v],cap=c[2]*c[3]+c[4]*c[5];if(12+raw.length*8<=cap*8){ver=v;break}}
    if(!ver)return null;
    const [,ec,b1,d1,b2,d2,align]=VER[ver],cap=b1*d1+b2*d2;
    const bits=[],push=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>i)&1)};
    push(4,4);push(raw.length,8);for(const b of raw)push(b,8);
    push(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
    const cw=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];cw.push(v)}
    for(let pi=0;cw.length<cap;pi^=1)cw.push(pi?0x11:0xec);
    const bd=[],be=[];let off=0;
    for(const [cnt,dl] of [[b1,d1],[b2,d2]])for(let k=0;k<cnt;k++){const blk=cw.slice(off,off+dl);off+=dl;bd.push(blk);be.push(rsRem(blk,ec))}
    const fin=[],maxD=Math.max(...bd.map(x=>x.length));
    for(let i=0;i<maxD;i++)for(const b of bd)if(i<b.length)fin.push(b[i]);
    for(let i=0;i<ec;i++)for(const b of be)fin.push(b[i]);
    const sz=ver*4+17,mat=Array.from({length:sz},()=>new Uint8Array(sz)),fn=Array.from({length:sz},()=>new Uint8Array(sz));
    const setF=(r,c,v)=>{if(r>=0&&r<sz&&c>=0&&c<sz){mat[r][c]=v?1:0;fn[r][c]=1}};
    for(const [fr,fc] of [[0,0],[0,sz-7],[sz-7,0]])for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){
      const in7=dr>=0&&dr<=6&&dc>=0&&dc<=6;
      setF(fr+dr,fc+dc,in7&&(dr===0||dr===6||dc===0||dc===6||(dr>=2&&dr<=4&&dc>=2&&dc<=4)));
    }
    for(const ar of align)for(const ac of align){if(fn[ar][ac])continue;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)setF(ar+dr,ac+dc,Math.max(Math.abs(dr),Math.abs(dc))!==1)}
    for(let i=8;i<sz-8;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
    setF(sz-8,8,1);
    for(let i=0;i<9;i++){if(!fn[8][i])setF(8,i,0);if(!fn[i][8])setF(i,8,0)}
    for(let i=0;i<8;i++){setF(8,sz-1-i,0);setF(sz-1-i,8,0)}
    const ab=[];for(const x of fin)for(let i=7;i>=0;i--)ab.push((x>>i)&1);
    for(let c=sz-1,bi=0,up=true;c>0;c-=2,up=!up){
      if(c===6)c--;
      for(let st=0;st<sz;st++){const r=up?sz-1-st:st;for(const dc of [0,-1]){const cc=c+dc;if(!fn[r][cc])mat[r][cc]=bi<ab.length?ab[bi++]:0}}
    }
    for(let r=0;r<sz;r++)for(let c=0;c<sz;c++)if(!fn[r][c]&&((r+c)%2===0))mat[r][c]^=1;
    const fi=0x77c4;
    for(let i=0;i<6;i++)mat[8][i]=(fi>>(14-i))&1;
    mat[8][7]=(fi>>8)&1;mat[8][8]=(fi>>7)&1;mat[7][8]=(fi>>6)&1;
    for(let i=0;i<6;i++)mat[5-i][8]=(fi>>(5-i))&1;
    for(let i=0;i<8;i++)mat[8][sz-1-i]=(fi>>i)&1;
    for(let i=0;i<7;i++)mat[sz-1-i][8]=(fi>>(14-i))&1;
    return mat;
  }
  function render(canvas,text,px=184){
    const mat=encode(text);if(!mat||!canvas)return false;
    const sz=mat.length,q=3,tot=sz+q*2,sc=Math.max(2,Math.floor(px/tot)),out=tot*sc;
    canvas.width=out;canvas.height=out;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,out,out);
    ctx.fillStyle='#04070E';
    for(let r=0;r<sz;r++)for(let c=0;c<sz;c++)if(mat[r][c])ctx.fillRect((c+q)*sc,(r+q)*sc,sc,sc);
    return true;
  }
  let stream=null,raf=0,det=null,jsQrP=null,curFacing='environment',lastVid=null,lastCb=null;
  function ensureJsQR(){
    if(window.jsQR)return Promise.resolve(true);
    if(jsQrP)return jsQrP;
    const urls=['https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://unpkg.com/jsqr@1.4.0/dist/jsQR.js','https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js'];
    jsQrP=(async()=>{
      for(const src of urls){
        try{
          await new Promise(res=>{const s=document.createElement('script');s.src=src;s.async=true;const tm=setTimeout(res,4500);s.onload=()=>{clearTimeout(tm);res()};s.onerror=()=>{clearTimeout(tm);res()};document.head.appendChild(s)});
          if(window.jsQR)return true;
        }catch(e){}
      }
      return !!window.jsQR;
    })();
    return jsQrP;
  }
  async function decodeCanvas(cv){
    if('BarcodeDetector' in window){
      try{if(!det)det=new window.BarcodeDetector({formats:['qr_code']});const r=await det.detect(cv);if(r&&r[0]&&r[0].rawValue)return r[0].rawValue}catch(e){}
    }
    await ensureJsQR();
    if(typeof window.jsQR==='function'){
      const ctx=cv.getContext('2d',{willReadFrequently:true}),img=ctx.getImageData(0,0,cv.width,cv.height);
      const c=window.jsQR(img.data,img.width,img.height,{inversionAttempts:'attemptBoth'});
      if(c&&c.data)return c.data;
    }
    return null;
  }
  async function acquire(facing){
    const md=navigator.mediaDevices;
    if(!md||!md.getUserMedia)throw new Error(!window.isSecureContext?'Kamera butuh koneksi HTTPS. Gunakan Foto QR atau Kode 4-Digit.':'Kamera tidak tersedia di perangkat ini.');
    const tries=[{video:{facingMode:{ideal:facing}},audio:false},{video:{facingMode:facing},audio:false},{video:true,audio:false}];
    let lastErr=null;
    for(const c of tries){try{return await md.getUserMedia(c)}catch(e){lastErr=e}}
    try{
      const devs=(await md.enumerateDevices()).filter(d=>d.kind==='videoinput');
      const pick=devs.find(d=>facing==='environment'?/back|rear|environment/i.test(d.label):/front|user|selfie/i.test(d.label))||devs[0];
      if(pick)return await md.getUserMedia({video:{deviceId:{exact:pick.deviceId}},audio:false});
    }catch(e){lastErr=e}
    throw new Error(lastErr&&lastErr.name==='NotAllowedError'?'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser.':'Gagal membuka kamera. Gunakan Foto QR atau Kode 4-Digit.');
  }
  async function startCam(videoEl,onDetect,facing=curFacing){
    stopCam();
    curFacing=facing||'environment';lastVid=videoEl;lastCb=onDetect;
    ensureJsQR();
    stream=await acquire(curFacing);
    videoEl.setAttribute('playsinline','');videoEl.setAttribute('autoplay','');videoEl.muted=true;
    videoEl.srcObject=stream;
    await new Promise(res=>{
      if(videoEl.readyState>=1)return res();
      const dn=()=>{videoEl.removeEventListener('loadedmetadata',dn);res()};
      videoEl.addEventListener('loadedmetadata',dn);setTimeout(dn,1500);
    });
    try{await videoEl.play()}catch(e){}
    const tmp=document.createElement('canvas'),tctx=tmp.getContext('2d',{willReadFrequently:true});
    let busy=false,fi=0,lastScan=0;
    const tick=async(ts)=>{
      if(!stream)return;
      if(!busy&&ts-lastScan>=160&&videoEl.readyState>=2&&videoEl.videoWidth>0){
        busy=true;lastScan=ts;fi++;
        try{
          const vw=videoEl.videoWidth,vh=videoEl.videoHeight;
          if(fi%2===0){
            const side=Math.round(Math.min(vw,vh)*0.78),sx=Math.round((vw-side)/2),sy=Math.round((vh-side)/2),out=Math.min(540,side);
            tmp.width=out;tmp.height=out;tctx.drawImage(videoEl,sx,sy,side,side,0,0,out,out);
          }else{
            const sc=Math.min(1,640/Math.max(vw,vh));
            tmp.width=Math.max(160,Math.round(vw*sc));tmp.height=Math.max(160,Math.round(vh*sc));
            tctx.drawImage(videoEl,0,0,tmp.width,tmp.height);
          }
          const v=await decodeCanvas(tmp);
          if(v){stopCam();onDetect(v);return}
        }catch(e){}
        busy=false;
      }
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
  }
  async function flipCam(){
    if(!lastVid||!lastCb)return;
    await startCam(lastVid,lastCb,curFacing==='environment'?'user':'environment');
  }
  function stopCam(){
    cancelAnimationFrame(raf);raf=0;
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
    if(lastVid){try{lastVid.pause()}catch(e){}lastVid.srcObject=null}
  }
  async function decodeFile(file){
    let src=null,w=0,h=0;
    try{src=await createImageBitmap(file);w=src.width;h=src.height}
    catch(e){
      src=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)});
      w=src.naturalWidth||src.width;h=src.naturalHeight||src.height;
    }
    const c=document.createElement('canvas');
    for(const ms of [1000,620,380]){
      const sc=Math.min(1,ms/Math.max(w,h));
      c.width=Math.max(120,Math.round(w*sc));c.height=Math.max(120,Math.round(h*sc));
      c.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0,c.width,c.height);
      const val=await decodeCanvas(c);
      if(val)return val;
    }
    return null;
  }
  return{render,startCam,flipCam,stopCam,decodeFile};
})();

// ===== MULTI-PLAYER MABAR MANAGER (Domino 2–4 Pemain · UNO 2–10 Pemain · 4-Digit + QR + Link WA) =====
const MabarMgr={
  peer:null,conn:null,conns:new Map(),players:[],myId:'',game:'',role:'',code:'',maxPlayers:4,connected:false,status:'Siap mabar',camOn:false,
  reset(){
    AppQR.stopCam();this.camOn=false;
    if(this.conn){try{this.conn.close()}catch(e){}}
    this.conns.forEach(c=>{try{c.close()}catch(e){}});
    this.conns.clear();
    if(this.peer){try{this.peer.destroy()}catch(e){}}
    this.peer=null;this.conn=null;this.players=[];this.myId='';this.role='';this.code='';this.connected=false;this.status='Siap menghubungkan';
  },
  async loadPeer(){
    if(window.Peer)return window.Peer;
    for(const src of ['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js']){
      try{
        await new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;const tm=setTimeout(()=>no(0),6000);s.onload=()=>{clearTimeout(tm);window.Peer?ok():no(0)};s.onerror=()=>{clearTimeout(tm);no(0)};document.head.appendChild(s)});
        if(window.Peer)return window.Peer;
      }catch(e){}
    }
    throw new Error('Butuh koneksi Wi-Fi / internet untuk Mabar.');
  },
  cfg(){return{secure:true,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}}},
  broadcastRoster(){
    const list=this.players.map(p=>({id:p.id,name:p.name}));
    this.broadcast({type:'roster',players:list,max:this.maxPlayers});
  },
  async hostRoom(game,maxPlayers,onRoster,onMsg,attempt=0){
    this.reset();this.game=game;this.role='host';this.maxPlayers=maxPlayers;this.myId='host';
    this.players=[{id:'host',name:'Host (P1)'}];
    this.status=`Membuat room (maks ${maxPlayers} pemain)…`;
    const PeerCls=await this.loadPeer();
    const code=String(rnd(1000,9999));this.code=code;
    return new Promise((resolve,reject)=>{
      const p=new PeerCls(`tb-mb-${game}-${code}`,this.cfg());
      this.peer=p;let settled=false;
      const tm=setTimeout(()=>{if(!settled){settled=true;reject(new Error('Server sibuk, coba klik lagi.'))}},9000);
      p.on('open',()=>{
        if(settled)return;settled=true;clearTimeout(tm);this.connected=true;
        this.status=`Room ${code} aktif (1/${maxPlayers} pemain). Undang teman untuk bergabung!`;
        resolve(code);
      });
      p.on('connection',conn=>{
        const pid=conn.peer||('g_'+Date.now()+'_'+rnd(10,99));
        conn.on('open',()=>{
          if(this.players.length>=this.maxPlayers){
            try{conn.send({type:'full',max:this.maxPlayers})}catch(e){}
            setTimeout(()=>{try{conn.close()}catch(e){}},200);
            return;
          }
          this.conns.set(pid,conn);
          const num=this.players.length+1;
          this.players.push({id:pid,name:`Pemain ${num}`});
          try{conn.send({type:'welcome',id:pid,name:`Pemain ${num}`,players:this.players,max:this.maxPlayers})}catch(e){}
          this.broadcastRoster();
          this.status=`Room ${this.code}: ${this.players.length}/${this.maxPlayers} pemain siap!`;
          toast(`Pemain ${num} bergabung! (${this.players.length}/${this.maxPlayers})`);
          if(onRoster)onRoster();
        });
        conn.on('data',d=>{
          if(d&&d.type==='set_name'&&typeof d.name==='string'){
            const pl=this.players.find(x=>x.id===pid);
            if(pl&&d.name.trim()){pl.name=d.name.trim().slice(0,16);this.broadcastRoster();if(onRoster)onRoster()}
            return;
          }
          if(onMsg)onMsg(pid,d);
        });
        conn.on('close',()=>{
          this.conns.delete(pid);
          const left=this.players.find(x=>x.id===pid);
          this.players=this.players.filter(x=>x.id!==pid);
          this.broadcastRoster();
          if(left)toast(`${left.name} keluar dari room`);
          this.status=`Room ${this.code}: ${this.players.length}/${this.maxPlayers} pemain terhubung.`;
          if(onRoster)onRoster(pid);
        });
      });
      p.on('error',err=>{
        if(settled)return;settled=true;clearTimeout(tm);
        if(err&&err.type==='unavailable-id'&&attempt<3){this.hostRoom(game,maxPlayers,onRoster,onMsg,attempt+1).then(resolve,reject);return}
        reject(new Error(err&&err.type==='network'?'Tidak ada koneksi internet.':(err?.message||'Gagal membuat room.')));
      });
    });
  },
  async joinRoom(game,rawCode,myName,onRoster,onMsg){
    let clean=String(rawCode||'').trim();
    const m=clean.match(/TBM:(dom|uno):(\d{4})/i)||clean.match(/mabar=(dom|uno):(\d{4})/i);
    if(m)clean=m[2];
    clean=clean.replace(/\D/g,'').slice(0,4);
    if(clean.length!==4)throw new Error('Masukkan 4 digit kode room.');
    this.reset();this.game=game;this.role='guest';this.code=clean;this.status=`Menghubungkan ke room ${clean}…`;
    const PeerCls=await this.loadPeer();
    return new Promise((resolve,reject)=>{
      const p=new PeerCls(this.cfg());this.peer=p;let settled=false;
      const tm=setTimeout(()=>{if(!settled){settled=true;reject(new Error(`Room ${clean} tidak merespons.`))}},11000);
      p.on('open',()=>{
        const conn=p.connect(`tb-mb-${game}-${clean}`,{reliable:true});
        this.conn=conn;
        conn.on('open',()=>{
          if(!settled){settled=true;clearTimeout(tm);this.connected=true;AppQR.stopCam();this.camOn=false;this.status=`Terhubung ke Room ${clean}! Menunggu Host mulai…`;resolve()}
          if(myName&&myName.trim())try{conn.send({type:'set_name',name:myName.trim().slice(0,16)})}catch(e){}
        });
        conn.on('data',d=>{
          if(d&&d.type==='full'){toast(`Room penuh (maks ${d.max} pemain)`);this.reset();if(onRoster)onRoster();return}
          if(d&&d.type==='welcome'){this.myId=d.id;this.players=d.players||[];this.maxPlayers=d.max||this.maxPlayers;this.status=`Gabung sebagai ${d.name} (${this.players.length}/${this.maxPlayers}). Menunggu Host…`;if(onRoster)onRoster();return}
          if(d&&d.type==='roster'){this.players=d.players||[];this.maxPlayers=d.max||this.maxPlayers;this.status=`Room ${this.code}: ${this.players.length}/${this.maxPlayers} pemain di lobi.`;if(onRoster)onRoster();return}
          if(onMsg)onMsg('host',d);
        });
        conn.on('close',()=>{this.connected=false;this.status='Koneksi ke Host terputus';toast('Koneksi mabar terputus');if(onRoster)onRoster()});
        conn.on('error',()=>{if(!settled){settled=true;clearTimeout(tm);reject(new Error(`Gagal gabung ke room ${clean}`))}});
      });
      p.on('error',err=>{
        if(settled)return;settled=true;clearTimeout(tm);
        reject(new Error(err?.type==='peer-unavailable'?`Room ${clean} tidak ditemukan.`:'Gagal terhubung ke server mabar.'));
      });
    });
  },
  sendTo(pid,obj){const c=this.conns.get(pid);if(c&&c.open)try{c.send(obj)}catch(e){}},
  broadcast(obj){this.conns.forEach(c=>{if(c&&c.open)try{c.send(obj)}catch(e){}})},
  send(obj){if(this.conn&&this.conn.open)try{this.conn.send(obj)}catch(e){}}
};

function getMabarInviteUrl(game,code){
  try{const u=new URL(location.href);u.hash=`mabar=${game}:${code}`;return u.toString()}
  catch(e){return location.href.split('#')[0]+`#mabar=${game}:${code}`}
}
function copyMabarInvite(game,code){
  safeCopy(getMabarInviteUrl(game,code));
  toast(`Link & kode ${code} disalin!`);
}
function checkMabarHash(){
  const m=(location.hash||'').match(/mabar=(dom|uno):(\d{4})/i);
  if(!m)return false;
  const g=m[1].toLowerCase(),code=m[2];
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(g==='dom'){openDomino();ui.dg.mode='mabar';ui.dg.lobby=true;renderDomino();domJoinMabar(code)}
  else if(g==='uno'){openUno();ui.ug.mode='mabar';ui.ug.lobby=true;renderUno();unoJoinMabar(code)}
  return true;
}
function mabarPanelHtml(game,title,maxP,onHostFn,onStartFn,onJoinFn,onCamFn,onFlipFn,onFileFn,onBackFn){
  const isHost=MabarMgr.role==='host'&&MabarMgr.code;
  const isGuest=MabarMgr.role==='guest'&&MabarMgr.connected;
  const pCount=MabarMgr.players.length;
  const rosterHtml=MabarMgr.players.length
    ?`<div class="mb-roster">
        <div class="flex items-center justify-between text-[11px] font-bold"><span>👥 Pemain di Room</span><span class="num" style="color:var(--pri2)">${pCount} / ${maxP}</span></div>
        ${MabarMgr.players.map((pl,i)=>`<div class="mb-player-row"><span>${i===0?'👑':'👤'} <b>${esc(pl.name)}</b>${pl.id===MabarMgr.myId?' (Kamu)':''}</span><span class="text-[10px]" style="color:var(--ok)">Siap</span></div>`).join('')}
      </div>`:'';
  return `<div class="mb-box my-auto">
    <div class="flex items-center justify-between gap-2">
      <div><p class="font-extrabold text-sm">🌐 Mabar ${esc(title)} (2–${maxP} Pemain)</p><p class="text-[11px] mu">${esc(MabarMgr.status)}</p></div>
      <button type="button" class="btn text-xs" style="padding:.3rem .6rem" onclick="${onBackFn}">← vs AI</button>
    </div>
    ${!isGuest?`<button type="button" class="btn pri w-full text-sm" onclick="${onHostFn}">${isHost?'🔄 Buat Room Baru':'🎲 Buat Room (2–'+maxP+' Pemain)'}</button>`:''}
    ${isHost?`<div class="tile text-center space-y-2.5">
      <p class="text-[11px] mu">Bagikan kode 4-digit, link WA, atau QR ke hingga ${maxP-1} teman:</p>
      <p class="mb-code">${esc(MabarMgr.code)}</p>
      <div class="mb-qr-wrap"><canvas id="mbQrCv" width="180" height="180"></canvas></div>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="btn text-xs" onclick="copyMabarInvite('${game}','${esc(MabarMgr.code)}')">📋 Salin Link</button>
        <a href="https://wa.me/?text=${encodeURIComponent(`Ayo Mabar ${title} (2-${maxP} orang)! Klik untuk langsung gabung: ${getMabarInviteUrl(game,MabarMgr.code)} (Kode: ${MabarMgr.code})`)}" target="_blank" rel="noopener" class="btn text-xs text-center" style="text-decoration:none">💬 Undang WA</a>
      </div>
      ${rosterHtml}
      <button type="button" class="btn ok w-full text-sm font-extrabold" ${pCount>=2?'':'disabled'} onclick="${onStartFn}">${pCount>=2?`▶ Mulai Permainan (${pCount} Pemain)`:`Menunggu minimal 2 pemain (${pCount}/${maxP})…`}</button>
    </div>`:''}
    ${isGuest?`<div class="tile space-y-2.5">${rosterHtml}<p class="text-xs text-center mu">Menunggu Host menekan tombol Mulai Permainan…</p></div>`:''}
    ${!isHost&&!isGuest?`<div class="pt-2.5 border-t space-y-2" style="border-color:var(--ln)">
      <p class="text-xs font-bold">Gabung ke Room Teman</p>
      <input id="mbNameIn" class="inp text-xs" maxlength="16" placeholder="Nama kamu (opsional, mis. Budi)" value="${esc(PF.mbName||'')}" oninput="PF.mbName=this.value;savePF()">
      <input id="mbCodeIn" class="inp num text-center text-lg font-extrabold" style="letter-spacing:.35em;padding-left:.8em" inputmode="numeric" maxlength="4" placeholder="1234" onkeydown="if(event.key==='Enter')${onJoinFn}">
      <button type="button" class="btn pri w-full text-sm" onclick="${onJoinFn}">🚀 Gabung Room</button>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button type="button" class="btn text-xs" onclick="${onCamFn}">${MabarMgr.camOn?'⏹ Tutup Kamera':'📷 Scan QR Teman'}</button>
        <label class="btn text-xs text-center cursor-pointer flex items-center justify-center">🖼️ Foto QR<input type="file" accept="image/*" class="hidden" onchange="${onFileFn}(this)"></label>
      </div>
      <div id="mbCamWrap" class="mb-cam${MabarMgr.camOn?'':' hidden'}"><video id="mbVideo" autoplay playsinline muted></video><div class="mb-reticle"></div></div>
      ${MabarMgr.camOn?`<div class="mb-cam-bar"><button type="button" class="btn text-xs" onclick="${onFlipFn}">🔄 Ganti Kamera</button></div>`:''}
    </div>`:''}
  </div>`;
}

// ===== 3. DOMINO (GAPLE) PRO — LAYAR PENUH, TANPA SWIPE (SERPENT GRID), AI 3 LEVEL & MABAR 2–4 PEMAIN =====
const DOM_PIPS={0:[],1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function domFaceHtml(n){
  const set=DOM_PIPS[n]||[];
  let h='<div class="dom-face">';
  for(let i=0;i<9;i++)h+=set.includes(i)?`<i class="dom-pip dp-${n}"></i>`:'<span></span>';
  return h+'</div>';
}
function domTileHtml(t,opts={}){
  const ori=opts.ori||'h',cls=opts.cls||'',tag=opts.btn?'button':'div';
  const a=opts.flip?t[1]:t[0],b=opts.flip?t[0]:t[1];
  const extra=opts.btn?`type="button" ${opts.dis?'disabled':''} onclick="${opts.onclick}"`:'';
  const badge=opts.endTag?`<span class="dom-end-tag ${opts.endTag}">${opts.endTag==='l'?'KIRI':'KANAN'}</span>`:'';
  return `<${tag} class="dom-tile ${ori} ${cls}" ${extra} aria-label="Batu ${t[0]} dan ${t[1]}">${badge}${domFaceHtml(a)}<span class="dom-sep"></span>${domFaceHtml(b)}</${tag}>`;
}
function openDomino(){
  if($('dg'))return;
  const d=document.createElement('div');
  d.id='dg';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeDomino();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--pri2);font-size:1.05rem;flex:none">🁣</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Domino (Gaple) Pro</span>
    </div>
    <div class="flex items-center gap-1.5 flex-none">
      <button type="button" id="dgMabarBtn" class="btn pri-soft text-[11px]" style="padding:.28rem .58rem" onclick="toggleDomMabar()">🌐 Mabar</button>
      <button type="button" class="btn text-[11px]" style="padding:.28rem .48rem" onclick="toggleDomHelp()">?</button>
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeDomino()" aria-label="Tutup">${ic('x',16)}</button>
    </div>
  </div>
  <div class="gm-body"><div id="dgB" class="gm-inner"></div></div>`;
  document.body.appendChild(d);
  startDomino(PF.domLv||2);
}
function closeDomino(){
  if(MabarMgr.game==='dom')MabarMgr.reset();
  ui.dg=null;const d=$('dg');if(d)d.remove();
}
function toggleDomHelp(){if(!ui.dg)return;ui.dg.showHelp=!ui.dg.showHelp;renderDomino()}
function setDomLevel(lv){PF.domLv=lv;savePF();startDomino(lv)}
function toggleDomMabar(){
  if(!ui.dg)return;
  if(ui.dg.mode==='mabar'){MabarMgr.reset();startDomino(PF.domLv||2)}
  else{MabarMgr.reset();ui.dg.mode='mabar';ui.dg.lobby=true;renderDomino()}
}
async function domHostMabar(){
  try{
    const code=await MabarMgr.hostRoom('dom',4,()=>renderDomino(),(pid,d)=>domOnMabarMsg(pid,d));
    toast('Room Domino '+code+' siap (maks 4 pemain)!');renderDomino();
    setTimeout(()=>AppQR.render($('mbQrCv'),`TBM:dom:${code}`,180),30);
  }catch(e){MabarMgr.status='Gagal: '+(e.message||'cek internet');toast(e.message||'Gagal buat room');renderDomino()}
}
async function domJoinMabar(rawOverride){
  const raw=rawOverride!=null?rawOverride:($('mbCodeIn')?.value||'');
  const nm=($('mbNameIn')?.value||PF.mbName||'').trim();
  try{
    await MabarMgr.joinRoom('dom',raw,nm,()=>renderDomino(),(pid,d)=>domOnMabarMsg(pid,d));
    renderDomino();
  }catch(e){MabarMgr.status='Gagal: '+(e.message||'kode salah');toast(e.message||'Gagal gabung room');renderDomino()}
}
async function domToggleQrCam(){
  if(MabarMgr.camOn){AppQR.stopCam();MabarMgr.camOn=false;renderDomino();return}
  MabarMgr.camOn=true;renderDomino();
  const v=$('mbVideo');if(!v)return;
  try{await AppQR.startCam(v,val=>{MabarMgr.camOn=false;domJoinMabar(val)})}
  catch(e){MabarMgr.camOn=false;toast(e.message||'Gagal buka kamera');renderDomino()}
}
async function domFlipQrCam(){
  try{await AppQR.flipCam();toast('Kamera diganti!')}catch(e){toast(e.message||'Hanya 1 kamera tersedia')}
}
async function domQrFile(inp){
  const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
  const val=await AppQR.decodeFile(f);
  if(!val){toast('QR tidak terbaca dari gambar');return}
  domJoinMabar(val);
}
function domStartMabarHost(){
  if(MabarMgr.players.length<2){toast('Butuh minimal 2 pemain!');return}
  const deck=[];
  for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)deck.push([a,b]);
  for(let i=deck.length-1;i>0;i--){const j=rnd(0,i);[deck[i],deck[j]]=[deck[j],deck[i]]}
  const pls=MabarMgr.players.slice(0,4).map(x=>({id:x.id,name:x.name,hand:deck.splice(0,7)}));
  const first=rnd(0,pls.length-1);
  ui.dg={mode:'mabar',lobby:false,role:'host',lv:2,players:pls,myIdx:0,turnIdx:first,p:pls[0].hand,pool:deck,board:[],left:null,right:null,lastIdx:-1,turn:first===0?'p':'opp',pass:0,msg:`${pls[first].name} jalan pertama!`,aiLog:`Mabar ${pls.length} Pemain aktif`,over:false,pickSide:null,showHelp:false,result:null};
  domSyncMabar();renderDomino();
}
function domSyncMabar(){
  const g=ui.dg;if(!g||g.mode!=='mabar'||MabarMgr.role!=='host'||!g.players)return;
  const summary=g.players.map((pl,i)=>({id:pl.id,name:pl.name,count:pl.hand.length,pts:pl.hand.reduce((s,t)=>s+t[0]+t[1],0),isTurn:i===g.turnIdx}));
  g.players.forEach((pl,idx)=>{
    if(idx===0)return;
    const isMy=idx===g.turnIdx;
    const view={
      myIdx:idx,players:summary,turnIdx:g.turnIdx,p:pl.hand,poolCount:g.pool.length,
      board:g.board,left:g.left,right:g.right,lastIdx:g.lastIdx,
      turn:isMy?'p':'opp',over:g.over,aiLog:g.aiLog,
      msg:g.over?g.msg:(isMy?(g.board.length?`Giliranmu! Cocokkan ${g.left} (Kiri) atau ${g.right} (Kanan).`:'Giliranmu jalan pertama!'):`Menunggu giliran ${g.players[g.turnIdx]?.name||'pemain lain'}…`),
      result:g.result?{winnerId:g.result.winnerId,winnerName:g.result.winnerName,won:g.result.winnerId===pl.id,draw:g.result.draw,reason:g.result.reason,scores:g.result.scores,bonus:0}:null
    };
    MabarMgr.sendTo(pl.id,{type:'dom_state',state:view});
  });
}
function domOnMabarMsg(fromPid,msg){
  if(!msg||typeof msg!=='object')return;
  if(msg.type==='dom_state'&&MabarMgr.role==='guest'){
    const s=msg.state;
    ui.dg=Object.assign(ui.dg||{},{mode:'mabar',lobby:false,role:'guest',myIdx:s.myIdx,players:s.players,turnIdx:s.turnIdx,p:s.p,poolCount:s.poolCount,board:s.board,left:s.left,right:s.right,lastIdx:s.lastIdx,turn:s.turn,over:s.over,msg:s.msg,aiLog:s.aiLog,result:s.result,pickSide:null});
    playGameSfx(s.over?(s.result&&s.result.won?'win':'err'):'dom');
    renderDomino();
  }else if(msg.type==='dom_act'&&MabarMgr.role==='host'){
    const g=ui.dg;if(!g||!g.players)return;
    if(msg.act==='rematch'){domStartMabarHost();return}
    const pIdx=g.players.findIndex(x=>x.id===fromPid);
    if(g.over||pIdx<0||pIdx!==g.turnIdx)return;
    if(msg.act==='play')domMabarPlace(pIdx,msg.idx,msg.side);
    else if(msg.act==='draw')domMabarDraw(pIdx);
  }
}
function domMabarPlace(pIdx,idx,side){
  const g=ui.dg;if(!g||g.over)return;
  const pl=g.players[pIdx];if(!pl)return;
  const tile=pl.hand.splice(idx,1)[0];if(!tile)return;
  let placed=tile;
  if(!g.board.length){g.board.push(tile);g.left=tile[0];g.right=tile[1];g.lastIdx=0}
  else if(side==='L'){placed=tile[1]===g.left?tile:[tile[1],tile[0]];g.board.unshift(placed);g.left=placed[0];g.lastIdx=0}
  else{placed=tile[0]===g.right?tile:[tile[1],tile[0]];g.board.push(placed);g.right=placed[1];g.lastIdx=g.board.length-1}
  playGameSfx('dom');g.pass=0;g.pickSide=null;
  g.aiLog=`${pl.name} taruh [${placed[0]}|${placed[1]}] di ${side==='L'?'Kiri':'Kanan'}`;
  if(!pl.hand.length){
    domFinishMabar(pl.id,pl.name,`${pl.name} menghabiskan semua batu duluan!`,false);
    return;
  }
  g.turnIdx=(g.turnIdx+1)%g.players.length;
  g.turn=g.turnIdx===0?'p':'opp';
  g.msg=g.turn==='p'?`Giliranmu! Cocokkan ${g.left} (Kiri) atau ${g.right} (Kanan).`:`Menunggu giliran ${g.players[g.turnIdx].name}…`;
  domSyncMabar();renderDomino();
}
function domMabarDraw(pIdx){
  const g=ui.dg;if(!g||g.over)return;
  const pl=g.players[pIdx];if(!pl)return;
  if(g.pool.length){
    pl.hand.push(g.pool.pop());playGameSfx('card');
    g.aiLog=`${pl.name} mengambil 1 batu`;
    if(pIdx===0)g.msg='Kamu mengambil 1 batu dari tumpukan.';
  }else{
    g.pass++;
    g.aiLog=`${pl.name} lewat (Pass)`;
    if(g.pass>=g.players.length){
      const scores=g.players.map(x=>({id:x.id,name:x.name,pts:x.hand.reduce((s,t)=>s+t[0]+t[1],0)})).sort((a,b)=>a.pts-b.pts);
      const draw=scores.length>1&&scores[0].pts===scores[1].pts;
      domFinishMabar(draw?'':scores[0].id,draw?'Seri':scores[0].name,'Meja terkunci (Deadlock) — pemenang sisa titik terkecil!',draw);
      return;
    }
    g.turnIdx=(g.turnIdx+1)%g.players.length;
    g.turn=g.turnIdx===0?'p':'opp';
    g.msg=g.turn==='p'?`Giliranmu! Cocokkan ${g.left} (Kiri) atau ${g.right} (Kanan).`:`Menunggu giliran ${g.players[g.turnIdx].name}…`;
  }
  domSyncMabar();renderDomino();
}
function domFinishMabar(winId,winName,reason,draw){
  const g=ui.dg;if(!g)return;
  g.over=true;
  const scores=g.players.map(x=>({id:x.id,name:x.name,pts:x.hand.reduce((s,t)=>s+t[0]+t[1],0),left:x.hand.length})).sort((a,b)=>a.pts-b.pts);
  g.result={winnerId:winId,winnerName:winName,won:winId==='host',draw,reason,scores,bonus:0};
  playGameSfx(winId==='host'?'win':'err');
  domSyncMabar();renderDomino();
}
function startDomino(lv=2){
  const deck=[];
  for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)deck.push([a,b]);
  for(let i=deck.length-1;i>0;i--){const j=rnd(0,i);[deck[i],deck[j]]=[deck[j],deck[i]]}
  ui.dg={mode:'ai',lobby:false,lv,p:deck.slice(0,7),ai:deck.slice(7,14),pool:deck.slice(14),board:[],left:null,right:null,lastIdx:-1,turn:'p',pass:0,pDead:new Set(),aiDead:new Set(),msg:'Giliranmu! Ketuk batu menyala biru untuk memulai.',aiLog:'',over:false,pickSide:null,showHelp:false};
  renderDomino();
}
function domCanPlay(tile,g){
  if(!g.board.length)return true;
  return tile[0]===g.left||tile[1]===g.left||tile[0]===g.right||tile[1]===g.right;
}
function domPlace(who,idx,side){
  const g=ui.dg;if(!g||g.over)return;
  if(g.mode==='mabar'){
    if(g.role==='guest'){g.pickSide=null;MabarMgr.send({type:'dom_act',act:'play',idx,side});return}
    domMabarPlace(0,idx,side);return;
  }
  const hand=who==='p'?g.p:g.ai;
  const tile=hand.splice(idx,1)[0];if(!tile)return;
  let placed=tile;
  if(!g.board.length){g.board.push(tile);g.left=tile[0];g.right=tile[1];g.lastIdx=0}
  else if(side==='L'){placed=tile[1]===g.left?tile:[tile[1],tile[0]];g.board.unshift(placed);g.left=placed[0];g.lastIdx=0}
  else{placed=tile[0]===g.right?tile:[tile[1],tile[0]];g.board.push(placed);g.right=placed[1];g.lastIdx=g.board.length-1}
  playGameSfx('dom');g.pass=0;g.pickSide=null;
  if(who==='ai')g.aiLog=`AI taruh [${placed[0]}|${placed[1]}] di ${side==='L'?'Kiri':'Kanan'}`;
  if(!hand.length){finishDomino(who==='p'?'win':'lose',who==='p'?'Semua batumu habis duluan!':'Batu AI habis duluan.');return}
  g.turn=who==='p'?'ai':'p';
  g.msg=g.turn==='p'?`Giliranmu! Cocokkan ${g.left} (Kiri) atau ${g.right} (Kanan).`:'AI sedang menganalisis…';
  renderDomino();
  if(g.turn==='ai')setTimeout(domAiTurn,500);
}
function domPlayerTap(idx){
  const g=ui.dg;if(!g||g.over||g.turn!=='p')return;
  const t=g.p[idx];if(!t||!domCanPlay(t,g))return;
  if(!g.board.length){domPlace('p',idx,'R');return}
  const canL=t[0]===g.left||t[1]===g.left,canR=t[0]===g.right||t[1]===g.right;
  if(canL&&canR&&g.left!==g.right){g.pickSide=g.pickSide===idx?null:idx;renderDomino();return}
  domPlace('p',idx,canL?'L':'R');
}
function domDrawOrPass(){
  const g=ui.dg;if(!g||g.over||g.turn!=='p')return;
  if(g.mode==='mabar'){
    if(g.role==='guest'){MabarMgr.send({type:'dom_act',act:'draw'});return}
    domMabarDraw(0);return;
  }
  if(g.board.length){g.pDead.add(g.left);g.pDead.add(g.right)}
  if(g.pool.length){
    const t=g.pool.pop();g.p.push(t);playGameSfx('card');
    g.msg=`Kamu mengambil batu [${t[0]}|${t[1]}].`;renderDomino();
  }else{
    g.pass++;
    if(g.pass>=2){finishDomino('deadlock','Meja terkunci (Deadlock) — pemenang dihitung dari sisa titik terkecil!');return}
    g.turn='ai';g.msg='Kamu lewat (Pass). Giliran AI…';renderDomino();
    setTimeout(domAiTurn,500);
  }
}
function domAiTurn(){
  const g=ui.dg;if(!g||g.over||g.mode!=='ai'||g.turn!=='ai')return;
  const moves=[];
  g.ai.forEach((t,i)=>{
    if(!g.board.length){moves.push({i,side:'R',t,newL:t[0],newR:t[1]});return}
    if(t[0]===g.left||t[1]===g.left){const nl=t[1]===g.left?t[0]:t[1];moves.push({i,side:'L',t,newL:nl,newR:g.right})}
    if((t[0]===g.right||t[1]===g.right)&&(g.left!==g.right)){const nr=t[0]===g.right?t[1]:t[0];moves.push({i,side:'R',t,newL:g.left,newR:nr})}
  });
  if(!moves.length){
    if(g.board.length){g.aiDead.add(g.left);g.aiDead.add(g.right)}
    if(g.pool.length){g.ai.push(g.pool.pop());g.msg='AI mengambil batu…';renderDomino();setTimeout(domAiTurn,340);return}
    g.pass++;
    if(g.pass>=2){finishDomino('deadlock','Meja terkunci (Deadlock) — pemenang dihitung dari sisa titik terkecil!');return}
    g.turn='p';g.aiLog='AI tidak punya batu cocok (Pass)';g.msg='AI lewat! Giliranmu menyerang.';renderDomino();return;
  }
  const aiFreq=[0,0,0,0,0,0,0],seen=[0,0,0,0,0,0,0];
  g.ai.forEach(t=>{aiFreq[t[0]]++;seen[t[0]]++;if(t[1]!==t[0]){aiFreq[t[1]]++;seen[t[1]]++}});
  g.board.forEach(t=>{seen[t[0]]++;if(t[1]!==t[0])seen[t[1]]++});
  const scoreMove=(m)=>{
    const remHand=g.ai.filter((_,k)=>k!==m.i),isDbl=m.t[0]===m.t[1],pips=m.t[0]+m.t[1];
    if(g.lv===1)return pips+Math.random()*12;
    let sc=pips*1.5+(isDbl?14:0);
    const followUps=remHand.filter(x=>x[0]===m.newL||x[1]===m.newL||x[0]===m.newR||x[1]===m.newR).length;
    sc+=followUps*6;if(followUps===0&&remHand.length>0)sc-=18;
    if(g.pDead.has(m.newL))sc+=g.lv===3?22:11;if(g.pDead.has(m.newR))sc+=g.lv===3?22:11;
    if(g.lv===3&&g.pDead.has(m.newL)&&g.pDead.has(m.newR))sc+=30;
    if(g.lv===3&&m.newL===m.newR&&seen[m.newL]>=6){const myPts=remHand.reduce((a,x)=>a+x[0]+x[1],0);sc+=myPts<18?25:-10}
    sc+=(aiFreq[m.newL]+aiFreq[m.newR])*2.5;return sc;
  };
  moves.sort((a,b)=>scoreMove(b)-scoreMove(a));
  domPlace('ai',moves[0].i,moves[0].side);
}
function finishDomino(res,reason){
  const g=ui.dg;if(!g)return;
  g.over=true;
  const pPts=g.p.reduce((s,t)=>s+t[0]+t[1],0),aiPts=(g.ai||[]).reduce((s,t)=>s+t[0]+t[1],0);
  let won=res==='win',draw=false;
  if(res==='deadlock'){if(pPts<aiPts)won=true;else if(pPts===aiPts)draw=true}
  const lvMul=g.lv===3?1:g.lv===2?0.85:0.65;
  const bonus=won?Math.min(1,Math.max(0.35,+((0.55+Math.min(0.45,aiPts/55))*lvMul).toFixed(2))):draw?0.3:0;
  recordGameStat('domino',won,aiPts);
  playGameSfx(won?'win':'err');
  g.result={won,draw,reason,pPts,aiPts,bonus};
  renderDomino();
}
function domBuildSerpentHtml(g){
  if(!g.board.length)return '<p class="text-xs mu text-center my-auto">Meja siap — ketuk batu mana saja untuk diletakkan</p>';
  const n=g.board.length,vw=window.innerWidth||390;
  const perRow=vw>=640?(n>21?8:n>12?7:6):(n>20?7:n>12?6:n>6?5:4);
  const scaleCls=n>20?'dom-s4':n>14?'dom-s3':n>8?'dom-s2':'dom-s1';
  const rowCnt=Math.ceil(n/perRow);
  const gridCells=new Array(rowCnt*perRow).fill('');
  for(let k=0;k<n;k++){
    const r=Math.floor(k/perRow),pos=k%perRow,isRev=r%2===1;
    const c=isRev?(perRow-1-pos):pos;
    const t=g.board[k],isL=k===0,isR=k===n-1;
    const endTag=n>1?(isL?'l':(isR?'r':'')):'';
    const cls=(k===g.lastIdx?'last ':'')+(isL?'end-l ':isR?'end-r ':'');
    gridCells[r*perRow+c]=`<div class="dom-slot">${domTileHtml(t,{ori:'h',flip:isRev,cls,endTag})}</div>`;
  }
  const body=gridCells.map(x=>x||'<div class="dom-slot"></div>').join('');
  return `<div class="${scaleCls} dom-snake-grid my-auto" style="grid-template-columns:repeat(${perRow},minmax(0,1fr))">${body}</div>`;
}
function renderDomino(){
  const g=ui.dg,b=$('dgB');if(!g||!b)return;
  const mbBtn=$('dgMabarBtn');
  if(mbBtn)mbBtn.textContent=g.mode==='mabar'?'🤖 Mode AI':'🌐 Mabar';
  if(g.mode==='mabar'&&g.lobby){
    b.innerHTML=mabarPanelHtml('dom','Domino',4,'domHostMabar()','domStartMabarHost()','domJoinMabar()','domToggleQrCam()','domFlipQrCam()','domQrFile','toggleDomMabar()');
    if(MabarMgr.role==='host'&&MabarMgr.code)setTimeout(()=>AppQR.render($('mbQrCv'),`TBM:dom:${MabarMgr.code}`,180),20);
    return;
  }
  const lvNames={1:'Santai',2:'Pintar',3:'Master'},isMb=g.mode==='mabar';
  if(g.over&&g.result){
    const r=g.result;
    if(isMb){
      const rematchFn=MabarMgr.role==='host'?'domStartMabarHost()':"MabarMgr.send({type:'dom_act',act:'rematch'})";
      b.innerHTML=`<div class="tile text-center py-6 space-y-2.5 my-auto">
        <p class="text-4xl">${r.won?'🏆':r.draw?'🤝':'🁣'}</p>
        <p class="font-extrabold text-lg">${r.draw?'Pertandingan Seri!':r.won?'Kamu Menang!':`${esc(r.winnerName)} Menang!`}</p>
        <p class="text-xs mu">${esc(r.reason)}</p>
        <div class="space-y-1 text-left pt-2">${(r.scores||[]).map((sc,i)=>`<div class="mb-player-row"><span>#${i+1} <b>${esc(sc.name)}</b></span><span class="num">${sc.pts} titik (${sc.left} batu)</span></div>`).join('')}</div>
        <div class="grid grid-cols-2 gap-2 pt-2"><button type="button" class="btn pri text-sm" onclick="${rematchFn}">🔥 Main lagi</button><button type="button" class="btn text-sm" onclick="closeDomino()">Tutup</button></div>
      </div>`;
      return;
    }
    b.innerHTML=`<div class="tile text-center py-6 space-y-2 my-auto">
        <p class="text-4xl">${r.won?'🏆':r.draw?'🤝':'🤖'}</p>
        <p class="font-extrabold text-lg">${r.won?'Kamu Menang!':r.draw?'Seri!':'AI Menang'}</p>
        <p class="text-xs mu">${esc(r.reason)}</p>
        <div class="grid grid-cols-2 gap-2 pt-2 text-xs">
          <div class="p-2.5 rounded-lg" style="background:var(--card)"><span class="mu block">Sisa Titikmu</span><b class="num text-base">${r.pPts}</b></div>
          <div class="p-2.5 rounded-lg" style="background:var(--card)"><span class="mu block">Sisa Titik AI</span><b class="num text-base">${r.aiPts}</b></div>
        </div>
        ${(!isView()&&S.pk.length)?`<button type="button" class="btn ok w-full text-xs sm:text-sm mt-2" onclick="closeDomino();offerGameReward('Domino (${lvNames[g.lv]})',${r.bonus},'${r.won?'Menang':'Selesai'} vs AI ${lvNames[g.lv]} · Titik ${r.pPts} vs ${r.aiPts}')">🎁 Klaim Bonus Bunga (+${String(r.bonus).replace('.',',')}% / 1 hari)</button>`:''}
        <div class="grid grid-cols-2 gap-2 pt-2"><button type="button" class="btn pri text-sm" onclick="startDomino(${g.lv})">🔥 Main lagi</button><button type="button" class="btn text-sm" onclick="closeDomino()">Tutup</button></div>
      </div>`;
    return;
  }
  const poolCount=isMb&&g.role==='guest'?g.poolCount:(g.pool||[]).length;
  const hasPlay=g.p.some(t=>domCanPlay(t,g));
  const pSum=g.p.reduce((s,t)=>s+t[0]+t[1],0);
  const helpBox=g.showHelp?`<div class="tile text-[11px] mu leading-relaxed"><b>Cara Main Domino:</b><br>1. Semua batu di meja tampil penuh dalam jalur zig-zag (tanpa perlu geser/swipe).<br>2. Ketuk batumu yang menyala biru (cocok dengan angka <b>KIRI</b> atau <b>KANAN</b>).<br>3. Mabar mendukung <b>2 sampai 4 pemain</b> sekaligus!</div>`:'';
  let oppSection='';
  if(isMb&&g.players){
    const list=g.players.map((pl,i)=>({name:pl.name,count:pl.hand?pl.hand.length:pl.count,isMe:i===g.myIdx,isTurn:i===g.turnIdx}));
    oppSection=`<div class="mb-opp-strip">${list.filter(x=>!x.isMe).map(x=>`<span class="mb-opp-chip${x.isTurn?' turn':''}"><span>👤 ${esc(x.name)}</span><span class="pill num" style="background:var(--card);color:var(--pri2)">${x.count} batu</span></span>`).join('')}</div>`;
  }else{
    const aiCnt=(g.ai||[]).length;
    const aiBacks=Array.from({length:Math.min(10,aiCnt)},()=>'<span class="dom-back"></span>').join('')+(aiCnt>10?`<span class="text-[10px] mu">+${aiCnt-10}</span>`:'');
    oppSection=`<div class="dom-ai-bar"><div class="min-w-0"><p class="text-xs font-extrabold">🤖 AI ${lvNames[g.lv]} (${aiCnt} batu)</p>${g.aiLog?`<p class="text-[10px] mu truncate">${esc(g.aiLog)}</p>`:''}</div><div class="dom-backs">${aiBacks}</div></div>`;
  }
  const endsBar=g.board.length
    ?`<div class="dom-ends">
        <span class="dom-end-badge"><span>⬅ KIRI</span><b>${g.left}</b></span>
        <span class="mu text-[10px] num">${g.board.length} batu terlihat semua</span>
        <span class="dom-end-badge justify-self-end"><b>${g.right}</b><span>KANAN ➡</span></span>
      </div>`:'';
  const pickBox=g.pickSide!=null&&g.p[g.pickSide]
    ?`<div class="dom-pick-bar">
        <p class="text-xs font-extrabold text-center" style="color:#FEF08A">Batu [${g.p[g.pickSide][0]}|${g.p[g.pickSide][1]}] cocok di kedua ujung! Pilih sisi:</p>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" class="btn pri text-xs" onclick="domPlace('p',${g.pickSide},'L')">⬅ Taruh KIRI (${g.left})</button>
          <button type="button" class="btn ok text-xs" onclick="domPlace('p',${g.pickSide},'R')">Taruh KANAN (${g.right}) ➡</button>
        </div>
      </div>`:'';
  const handHtml=g.p.map((t,i)=>{
    const ok=g.turn==='p'&&domCanPlay(t,g);
    const cls=g.pickSide===i?'picked':(ok?'play':'dim');
    return domTileHtml(t,{ori:'v',btn:true,dis:!ok,cls,onclick:`domPlayerTap(${i})`});
  }).join('');
  b.innerHTML=`<div class="flex items-center justify-between gap-2">
      ${isMb?`<span class="pill" style="background:var(--pri-bg);color:var(--pri2)">🌐 Room ${esc(MabarMgr.code)} · ${(g.players||[]).length}P</span>`:`<div class="g-diff">${[1,2,3].map(n=>`<button type="button" class="${g.lv===n?'on':''}" onclick="setDomLevel(${n})">${lvNames[n]}</button>`).join('')}</div>`}
      <span class="pill" style="background:var(--in);color:var(--tx);border:1px solid var(--ln)">Tumpukan: <b class="num">${poolCount}</b></span>
    </div>
    ${helpBox}
    ${oppSection}
    <div class="g-turn ${g.turn==='p'?'you':'ai'}">${esc(g.msg)}${isMb&&g.aiLog?` · <span style="opacity:.8">${esc(g.aiLog)}</span>`:''}</div>
    ${endsBar}
    <div class="dom-snake-board">${domBuildSerpentHtml(g)}</div>
    ${pickBox}
    <div class="space-y-2">
      <div class="flex items-center justify-between text-xs">
        <span class="font-bold">Batu Kamu (${g.p.length}) · <span class="mu num">${pSum} titik</span></span>
        ${g.turn==='p'&&!hasPlay?`<button type="button" class="btn pri text-xs" style="padding:.32rem .75rem" onclick="domDrawOrPass()">${poolCount?'➕ Ambil Batu':'⏭ Lewat (Pass)'}</button>`:''}
      </div>
      <div class="flex flex-wrap gap-2 justify-center">${handHtml}</div>
    </div>`;
}

// ===== 4. UNO PRO — LAYAR PENUH + AI TAKTIS 3 LEVEL + MABAR 2–10 PEMAIN =====
const UNO_COLS=['r','b','g','y'];
const UNO_CN={r:'Merah',b:'Biru',g:'Hijau',y:'Kuning'};
const UNO_HEX={r:'#EF4444',b:'#3B82F6',g:'#22C55E',y:'#FACC15'};
const UNO_SUB={'⊘':'LEWATI','⇄':'BALIK','+2':'AMBIL +2','W':'WARNA','+4':'WARNA +4'};
function unoCardHtml(card,opts={}){
  const colCls=opts.overrideCol||card.c,sub=UNO_SUB[card.v]||'',mid=card.v==='W'?'🌈':card.v;
  const tag=opts.btn?'button':'div',extra=opts.btn?`type="button" ${opts.dis?'disabled':''} onclick="${opts.onclick}"`:'';
  return `<${tag} class="uno-card ${colCls} ${opts.cls||''}" ${extra} aria-label="Kartu ${UNO_CN[card.c]||'Bebas'} ${sub||card.v}">
    <span class="uno-c-tl">${card.v}</span><span class="uno-c-mid">${mid}</span>${sub?`<span class="uno-c-sub">${sub}</span>`:''}<span class="uno-c-br">${card.v}</span>
  </${tag}>`;
}
function openUno(){
  if($('ug'))return;
  const d=document.createElement('div');
  d.id='ug';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeUno();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--bad);font-size:1.05rem;flex:none">🃏</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">UNO Pro · AI &amp; Mabar</span>
    </div>
    <div class="flex items-center gap-1.5 flex-none">
      <button type="button" id="ugMabarBtn" class="btn pri-soft text-[11px]" style="padding:.28rem .58rem" onclick="toggleUnoMabar()">🌐 Mabar</button>
      <button type="button" class="btn text-[11px]" style="padding:.28rem .48rem" onclick="toggleUnoHelp()">?</button>
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeUno()" aria-label="Tutup">${ic('x',16)}</button>
    </div>
  </div>
  <div class="gm-body"><div id="ugB" class="gm-inner"></div></div>`;
  document.body.appendChild(d);
  startUno(PF.unoLv||2);
}
function closeUno(){
  if(MabarMgr.game==='uno')MabarMgr.reset();
  ui.ug=null;const d=$('ug');if(d)d.remove();
}
function toggleUnoHelp(){if(!ui.ug)return;ui.ug.showHelp=!ui.ug.showHelp;renderUno()}
function setUnoLevel(lv){PF.unoLv=lv;savePF();startUno(lv)}
function toggleUnoMabar(){
  if(!ui.ug)return;
  if(ui.ug.mode==='mabar'){MabarMgr.reset();startUno(PF.unoLv||2)}
  else{MabarMgr.reset();ui.ug.mode='mabar';ui.ug.lobby=true;renderUno()}
}
async function unoHostMabar(){
  try{
    const code=await MabarMgr.hostRoom('uno',10,()=>renderUno(),(pid,d)=>unoOnMabarMsg(pid,d));
    toast('Room UNO '+code+' siap (maks 10 pemain)!');renderUno();
    setTimeout(()=>AppQR.render($('mbQrCv'),`TBM:uno:${code}`,180),30);
  }catch(e){MabarMgr.status='Gagal: '+(e.message||'cek internet');toast(e.message||'Gagal buat room');renderUno()}
}
async function unoJoinMabar(rawOverride){
  const raw=rawOverride!=null?rawOverride:($('mbCodeIn')?.value||'');
  const nm=($('mbNameIn')?.value||PF.mbName||'').trim();
  try{
    await MabarMgr.joinRoom('uno',raw,nm,()=>renderUno(),(pid,d)=>unoOnMabarMsg(pid,d));
    renderUno();
  }catch(e){MabarMgr.status='Gagal: '+(e.message||'kode salah');toast(e.message||'Gagal gabung room');renderUno()}
}
async function unoToggleQrCam(){
  if(MabarMgr.camOn){AppQR.stopCam();MabarMgr.camOn=false;renderUno();return}
  MabarMgr.camOn=true;renderUno();
  const v=$('mbVideo');if(!v)return;
  try{await AppQR.startCam(v,val=>{MabarMgr.camOn=false;unoJoinMabar(val)})}
  catch(e){MabarMgr.camOn=false;toast(e.message||'Gagal buka kamera');renderUno()}
}
async function unoFlipQrCam(){
  try{await AppQR.flipCam();toast('Kamera diganti!')}catch(e){toast(e.message||'Hanya 1 kamera tersedia')}
}
async function unoQrFile(inp){
  const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
  const val=await AppQR.decodeFile(f);
  if(!val){toast('QR tidak terbaca dari gambar');return}
  unoJoinMabar(val);
}
function unoStartMabarHost(){
  if(MabarMgr.players.length<2){toast('Butuh minimal 2 pemain!');return}
  const dk=makeUnoDeck();
  const pls=MabarMgr.players.slice(0,10).map(x=>({id:x.id,name:x.name,hand:dk.splice(0,7),uno:false}));
  let top=dk.pop();while(top.c==='w'||UNO_SUB[top.v]){dk.unshift(top);top=dk.pop()}
  const first=rnd(0,pls.length-1);
  ui.ug={mode:'mabar',lobby:false,role:'host',lv:2,players:pls,myIdx:0,turnIdx:first,dir:1,deck:dk,discard:[top],p:pls[0].hand,curCol:top.c,turn:first===0?'p':'opp',pickCol:null,unoCalled:false,msg:`${pls[first].name} jalan pertama!`,aiLog:`Mabar ${pls.length} Pemain aktif`,over:false,showHelp:false,result:null};
  unoSyncMabar();renderUno();
}
function unoSyncMabar(){
  const g=ui.ug;if(!g||g.mode!=='mabar'||MabarMgr.role!=='host'||!g.players)return;
  const top=g.discard[g.discard.length-1];
  const summary=g.players.map((pl,i)=>({id:pl.id,name:pl.name,count:pl.hand.length,uno:pl.uno,isTurn:i===g.turnIdx}));
  g.players.forEach((pl,idx)=>{
    if(idx===0)return;
    const isMy=idx===g.turnIdx;
    const view={
      myIdx:idx,players:summary,turnIdx:g.turnIdx,dir:g.dir,p:pl.hand,deckCount:g.deck.length,top,curCol:g.curCol,
      turn:isMy?'p':'opp',over:g.over,unoCalled:pl.uno,aiLog:g.aiLog,
      msg:g.over?g.msg:(isMy?'Giliranmu! Mainkan kartu menyala atau ambil dari dek.':`Menunggu giliran ${g.players[g.turnIdx]?.name||'pemain lain'}…`),
      result:g.result?{winnerId:g.result.winnerId,winnerName:g.result.winnerName,won:g.result.winnerId===pl.id,scores:g.result.scores,bonus:0}:null
    };
    MabarMgr.sendTo(pl.id,{type:'uno_state',state:view});
  });
}
function unoOnMabarMsg(fromPid,msg){
  if(!msg||typeof msg!=='object')return;
  if(msg.type==='uno_state'&&MabarMgr.role==='guest'){
    const s=msg.state;
    ui.ug=Object.assign(ui.ug||{},{mode:'mabar',lobby:false,role:'guest',myIdx:s.myIdx,players:s.players,turnIdx:s.turnIdx,dir:s.dir,p:s.p,deckCount:s.deckCount,discard:[s.top],curCol:s.curCol,turn:s.turn,over:s.over,unoCalled:s.unoCalled,msg:s.msg,aiLog:s.aiLog,result:s.result,pickCol:null});
    playGameSfx(s.over?(s.result&&s.result.won?'win':'err'):'card');
    renderUno();
  }else if(msg.type==='uno_act'&&MabarMgr.role==='host'){
    const g=ui.ug;if(!g||!g.players)return;
    if(msg.act==='rematch'){unoStartMabarHost();return}
    const pIdx=g.players.findIndex(x=>x.id===fromPid);
    if(pIdx<0)return;
    if(msg.act==='uno'){g.players[pIdx].uno=true;unoSyncMabar();toast(`${g.players[pIdx].name} teriak UNO!`);return}
    if(g.over||pIdx!==g.turnIdx)return;
    if(msg.act==='play')unoMabarPlay(pIdx,msg.idx,msg.col);
    else if(msg.act==='draw')unoMabarDraw(pIdx);
  }
}
function unoMabarNextIdx(g,steps=1){
  const n=g.players.length;
  return (g.turnIdx+steps*g.dir+n*4)%n;
}
function unoMabarPlay(pIdx,idx,chosenCol){
  const g=ui.ug;if(!g||g.over)return;
  const pl=g.players[pIdx];if(!pl)return;
  const card=pl.hand.splice(idx,1)[0];if(!card)return;
  g.discard.push(card);g.curCol=card.c==='w'?(chosenCol||'r'):card.c;g.pickCol=null;
  playGameSfx(UNO_SUB[card.v]?'act':'card');

  if(!pl.hand.length){
    g.over=true;
    const scores=g.players.map(x=>({id:x.id,name:x.name,left:x.hand.length})).sort((a,b)=>a.left-b.left);
    g.result={winnerId:pl.id,winnerName:pl.name,won:pl.id==='host',scores,bonus:0};
    g.msg=`🏆 ${pl.name} MENANG UNO!`;
    playGameSfx(pl.id==='host'?'win':'err');
    unoSyncMabar();renderUno();return;
  }
  let penNote='';
  if(pl.hand.length===1&&!pl.uno){const pen=unoDrawCard(g);if(pen)pl.hand.push(pen);penNote=' (Lupa UNO! +1)';playGameSfx('err')}
  else pl.uno=false;

  const n=g.players.length,actName=UNO_SUB[card.v]||card.v;
  let adv=1;
  if(card.v==='⇄'){
    if(n===2){adv=2;g.aiLog=`${pl.name} main BALIK (giliran lanjut)`}
    else{g.dir*=-1;adv=1;g.aiLog=`${pl.name} membalik arah (${g.dir===1?'↻':'↺'})!`}
  }else if(card.v==='⊘'){
    const skipped=g.players[unoMabarNextIdx(g,1)];
    adv=2;g.aiLog=`${pl.name} melewati ${skipped.name}!`;
  }else if(card.v==='+2'){
    const tgt=g.players[unoMabarNextIdx(g,1)];
    for(let k=0;k<2;k++){const c=unoDrawCard(g);if(c)tgt.hand.push(c)}
    adv=2;g.aiLog=`${tgt.name} kena +2 kartu dari ${pl.name}!`;
  }else if(card.v==='+4'){
    const tgt=g.players[unoMabarNextIdx(g,1)];
    for(let k=0;k<4;k++){const c=unoDrawCard(g);if(c)tgt.hand.push(c)}
    adv=2;g.aiLog=`${tgt.name} kena +4 (${UNO_CN[g.curCol]}) dari ${pl.name}!`;
  }else{
    g.aiLog=`${pl.name} main ${UNO_CN[g.curCol]} ${card.v==='W'?'(Warna)':actName}${penNote}`;
  }
  g.turnIdx=unoMabarNextIdx(g,adv);
  g.turn=g.turnIdx===0?'p':'opp';
  g.p=g.players[0].hand;g.unoCalled=g.players[0].uno;
  g.msg=g.turn==='p'?'Giliranmu! Mainkan kartu menyala atau ambil dari dek.':`Menunggu giliran ${g.players[g.turnIdx].name}…`;
  unoSyncMabar();renderUno();
}
function unoMabarDraw(pIdx){
  const g=ui.ug;if(!g||g.over)return;
  const pl=g.players[pIdx];if(!pl)return;
  const c=unoDrawCard(g);if(c)pl.hand.push(c);
  playGameSfx('card');
  g.aiLog=`${pl.name} mengambil 1 kartu`;
  g.turnIdx=unoMabarNextIdx(g,1);
  g.turn=g.turnIdx===0?'p':'opp';
  g.p=g.players[0].hand;
  g.msg=g.turn==='p'?'Giliranmu! Mainkan kartu menyala atau ambil dari dek.':`Menunggu giliran ${g.players[g.turnIdx].name}…`;
  unoSyncMabar();renderUno();
}
function makeUnoDeck(){
  const dk=[];
  UNO_COLS.forEach(c=>{dk.push({c,v:'0'});['1','2','3','4','5','6','7','8','9','⊘','⇄','+2'].forEach(v=>{dk.push({c,v});dk.push({c,v})})});
  for(let i=0;i<4;i++){dk.push({c:'w',v:'W'});dk.push({c:'w',v:'+4'})}
  for(let i=dk.length-1;i>0;i--){const j=rnd(0,i);[dk[i],dk[j]]=[dk[j],dk[i]]}
  return dk;
}
function startUno(lv=2){
  const dk=makeUnoDeck(),p=dk.splice(0,7),ai=dk.splice(0,7);
  let top=dk.pop();while(top.c==='w'||UNO_SUB[top.v]){dk.unshift(top);top=dk.pop()}
  ui.ug={mode:'ai',lobby:false,lv,deck:dk,discard:[top],p,ai,curCol:top.c,turn:'p',pickCol:null,unoCalled:false,pLacks:new Set(),msg:'Giliranmu! Ketuk kartu menyala yang cocok warna atau angka.',aiLog:'',over:false,showHelp:false};
  renderUno();
}
function unoDrawCard(g){
  if(!g.deck.length&&g.discard.length>1){
    const top=g.discard.pop();g.deck=g.discard.splice(0);
    for(let i=g.deck.length-1;i>0;i--){const j=rnd(0,i);[g.deck[i],g.deck[j]]=[g.deck[j],g.deck[i]]}
    g.discard=[top];
  }
  return g.deck.pop()||null;
}
function unoCanPlay(card,g){const top=g.discard[g.discard.length-1];return card.c==='w'||card.c===g.curCol||card.v===top.v}
function unoPlay(who,idx,chosenCol){
  const g=ui.ug;if(!g||g.over)return;
  if(g.mode==='mabar'){
    if(g.role==='guest'){g.pickCol=null;MabarMgr.send({type:'uno_act',act:'play',idx,col:chosenCol});return}
    unoMabarPlay(0,idx,chosenCol);return;
  }
  const hand=who==='p'?g.p:g.ai,opp=who==='p'?g.ai:g.p;
  const card=hand.splice(idx,1)[0];if(!card)return;
  g.discard.push(card);g.curCol=card.c==='w'?(chosenCol||'r'):card.c;g.pickCol=null;
  if(who==='p'&&g.pLacks)g.pLacks.delete(g.curCol);
  playGameSfx(UNO_SUB[card.v]?'act':'card');
  if(!hand.length){finishUno(who==='p');return}
  let penNote='';
  if(who==='p'&&hand.length===1&&!g.unoCalled){const pen=unoDrawCard(g);if(pen)hand.push(pen);penNote=' (Lupa UNO! +1 kartu)';playGameSfx('err')}
  else if(who==='p')g.unoCalled=false;
  let skipOpp=false;
  const actName=UNO_SUB[card.v]||card.v,actor=who==='p'?'Kamu':'AI',target=who==='p'?'AI':'Kamu';
  if(card.v==='⊘'||card.v==='⇄'){skipOpp=true;g.msg=`${actor} main ${actName} — giliran lanjut lagi!${penNote}`}
  else if(card.v==='+2'){for(let k=0;k<2;k++){const c=unoDrawCard(g);if(c)opp.push(c)}skipOpp=true;g.msg=`${target} kena AMBIL +2 kartu!${penNote}`}
  else if(card.v==='+4'){for(let k=0;k<4;k++){const c=unoDrawCard(g);if(c)opp.push(c)}skipOpp=true;g.msg=`WARNA +4 (${UNO_CN[g.curCol]})! ${target} ambil 4 kartu!${penNote}`}
  else g.msg=`${actor} main ${UNO_CN[g.curCol]} ${card.v==='W'?'(Ganti Warna)':card.v}.${penNote}`;
  if(who!=='p')g.aiLog=`AI main ${UNO_CN[g.curCol]} ${actName}`+(hand.length===1?' · UNO!':'');
  g.turn=skipOpp?who:(who==='p'?'ai':'p');
  renderUno();
  if(g.turn==='ai')setTimeout(unoAiTurn,640);
}
function unoTap(idx){
  const g=ui.ug;if(!g||g.over||g.turn!=='p')return;
  const c=g.p[idx];if(!c||!unoCanPlay(c,g))return;
  if(c.c==='w'){g.pickCol=idx;renderUno();return}
  unoPlay('p',idx,c.c);
}
function unoShout(){
  const g=ui.ug;if(!g)return;
  if(g.mode==='mabar'){
    if(g.role==='guest'){g.unoCalled=true;MabarMgr.send({type:'uno_act',act:'uno'});playGameSfx('ok');renderUno();return}
    g.players[0].uno=true;g.unoCalled=true;playGameSfx('ok');unoSyncMabar();renderUno();return;
  }
  g.unoCalled=true;playGameSfx('ok');renderUno();
}
function unoPlayerDraw(){
  const g=ui.ug;if(!g||g.over||g.turn!=='p')return;
  if(g.mode==='mabar'){
    if(g.role==='guest'){MabarMgr.send({type:'uno_act',act:'draw'});return}
    unoMabarDraw(0);return;
  }
  if(g.pLacks)g.pLacks.add(g.curCol);
  const c=unoDrawCard(g);if(c)g.p.push(c);
  playGameSfx('card');
  g.turn='ai';g.msg='Kamu ambil 1 kartu. Giliran AI…';renderUno();
  setTimeout(unoAiTurn,560);
}
function unoAiTurn(){
  const g=ui.ug;if(!g||g.over||g.mode!=='ai'||g.turn!=='ai')return;
  const playable=[];g.ai.forEach((c,i)=>{if(unoCanPlay(c,g))playable.push({c,i})});
  if(!playable.length){const c=unoDrawCard(g);if(c)g.ai.push(c);g.turn='p';g.aiLog='AI mengambil 1 kartu';g.msg='AI ambil kartu. Giliranmu!';renderUno();return}
  const colCnt={r:0,b:0,g:0,y:0};g.ai.forEach(x=>{if(x.c!=='w')colCnt[x.c]++});
  const bestCol=UNO_COLS.slice().sort((a,b)=>(colCnt[b]*10+(g.lv>=2&&g.pLacks.has(b)?14:0))-(colCnt[a]*10+(g.lv>=2&&g.pLacks.has(a)?14:0)))[0];
  const urgent=g.p.length<=2,nearEnd=g.ai.length<=3;
  playable.sort((a,b)=>{
    if(g.lv===1)return Math.random()-.5;
    const sc=x=>{const v=x.c.v,col=x.c.c;if(col==='w')return v==='+4'?(urgent?98:(nearEnd?75:6)):(nearEnd?70:10);let s=30+(colCnt[col]||0)*5;if(v==='+2')s+=urgent?60:(g.lv===3?28:18);else if(v==='⊘'||v==='⇄')s+=urgent?48:(g.lv===3?24:14);else s+=(parseInt(v,10)||0)*1.2;if(g.lv===3&&g.pLacks.has(col))s+=16;return s};
    return sc(b)-sc(a);
  });
  unoPlay('ai',playable[0].i,bestCol);
}
function finishUno(won){
  const g=ui.ug;if(!g)return;
  g.over=true;
  const aiLen=(g.ai||[]).length;
  const lvMul=g.lv===3?1:g.lv===2?0.85:0.65;
  const bonus=won?Math.min(1,Math.max(0.4,+((0.55+Math.min(0.45,aiLen*0.07))*lvMul).toFixed(2))):0;
  recordGameStat('uno',won,aiLen);
  playGameSfx(won?'win':'err');
  g.result={won,aiLeft:aiLen,pLeft:g.p.length,bonus};
  renderUno();
}
function renderUno(){
  const g=ui.ug,b=$('ugB');if(!g||!b)return;
  const mbBtn=$('ugMabarBtn');
  if(mbBtn)mbBtn.textContent=g.mode==='mabar'?'🤖 Mode AI':'🌐 Mabar';
  if(g.mode==='mabar'&&g.lobby){
    b.innerHTML=mabarPanelHtml('uno','UNO',10,'unoHostMabar()','unoStartMabarHost()','unoJoinMabar()','unoToggleQrCam()','unoFlipQrCam()','unoQrFile','toggleUnoMabar()');
    if(MabarMgr.role==='host'&&MabarMgr.code)setTimeout(()=>AppQR.render($('mbQrCv'),`TBM:uno:${MabarMgr.code}`,180),20);
    return;
  }
  const lvNames={1:'Santai',2:'Pintar',3:'Master'},isMb=g.mode==='mabar';
  if(g.over&&g.result){
    const r=g.result;
    if(isMb){
      const rematchFn=MabarMgr.role==='host'?'unoStartMabarHost()':"MabarMgr.send({type:'uno_act',act:'rematch'})";
      b.innerHTML=`<div class="tile text-center py-6 space-y-2.5 my-auto">
        <p class="text-4xl">${r.won?'🏆':'🃏'}</p>
        <p class="font-extrabold text-lg">${r.won?'UNO! Kamu Menang!':`${esc(r.winnerName)} Menang!`}</p>
        <div class="space-y-1 text-left pt-2">${(r.scores||[]).map((sc,i)=>`<div class="mb-player-row"><span>#${i+1} <b>${esc(sc.name)}</b></span><span class="num">${sc.left} kartu tersisa</span></div>`).join('')}</div>
        <div class="grid grid-cols-2 gap-2 pt-2"><button type="button" class="btn pri text-sm" onclick="${rematchFn}">🔥 Main lagi</button><button type="button" class="btn text-sm" onclick="closeUno()">Tutup</button></div>
      </div>`;
      return;
    }
    b.innerHTML=`<div class="tile text-center py-6 space-y-2 my-auto">
        <p class="text-4xl">${r.won?'🏆':'🤖'}</p>
        <p class="font-extrabold text-lg">${r.won?'UNO! Kamu Menang!':'AI Menang!'}</p>
        <p class="text-xs mu">${r.won?`AI masih memegang ${r.aiLeft} kartu.`:`Kamu masih memegang ${r.pLeft} kartu.`}</p>
        ${(!isView()&&S.pk.length)?`<button type="button" class="btn ok w-full text-xs sm:text-sm mt-2" onclick="closeUno();offerGameReward('UNO (${lvNames[g.lv]})',${r.bonus},'${r.won?'Menang':'Kalah'} vs AI ${lvNames[g.lv]} · Sisa kartu AI: ${r.aiLeft}')">🎁 Klaim Bonus Bunga (+${String(r.bonus).replace('.',',')}% / 1 hari)</button>`:''}
        <div class="grid grid-cols-2 gap-2 pt-2"><button type="button" class="btn pri text-sm" onclick="startUno(${g.lv})">🔥 Main lagi</button><button type="button" class="btn text-sm" onclick="closeUno()">Tutup</button></div>
      </div>`;
    return;
  }
  const top=g.discard[g.discard.length-1];
  const deckCount=isMb&&g.role==='guest'?g.deckCount:(g.deck||[]).length;
  const hasPlay=g.p.some(c=>unoCanPlay(c,g));
  const helpBox=g.showHelp?`<div class="tile text-[11px] mu leading-relaxed"><b>Cara Main UNO:</b><br>1. Cocokkan warna atau angka kartu tengah.<br>2. Mabar mendukung <b>2 sampai 10 pemain</b> sekaligus (kartu ⇄ membalik arah putaran untuk 3+ pemain)!<br>3. Sisa 2 kartu? Tekan <b>TERIAK UNO!</b> sebelum buang kartu.</div>`:'';
  let topOppsHtml='';
  if(isMb&&g.players){
    const list=g.players.map((pl,i)=>({name:pl.name,count:pl.hand?pl.hand.length:pl.count,isMe:i===g.myIdx,isTurn:i===g.turnIdx,uno:pl.uno||(pl.hand?pl.hand.length===1:pl.count===1)}));
    topOppsHtml=`<div class="mb-opp-strip">${list.filter(x=>!x.isMe).map(x=>`<span class="mb-opp-chip${x.isTurn?' turn':''}${x.uno?' uno':''}"><span>👤 ${esc(x.name)}</span><span class="pill num" style="background:var(--card);color:${x.uno?'#F87171':'var(--pri2)'}">${x.count}${x.uno?' UNO!':''}</span></span>`).join('')}</div>`;
  }else{
    const aiCnt=(g.ai||[]).length;
    const aiFan=Array.from({length:Math.min(8,aiCnt)},()=>'<span class="uno-mini-back">UNO</span>').join('');
    topOppsHtml=`<div class="flex items-center justify-between w-full text-xs"><span class="font-extrabold">🤖 AI ${lvNames[g.lv]} (${aiCnt} kartu)</span><span class="text-[11px] mu truncate max-w-[55%]">${esc(g.aiLog||'Siap bertanding')}</span></div><div class="uno-ai-fan">${aiFan}</div>`;
  }
  const colPicker=g.pickCol!=null
    ?`<div class="dom-pick-bar text-center"><p class="text-xs font-extrabold" style="color:#FEF08A">Pilih Warna Berikutnya:</p><div class="grid grid-cols-4 gap-1.5">${UNO_COLS.map(c=>`<button type="button" class="btn text-xs font-extrabold" style="background:${UNO_HEX[c]};color:${c==='y'?'#1C1906':'#fff'};border:0" onclick="unoPlay('p',${g.pickCol},'${c}')">${UNO_CN[c]}</button>`).join('')}</div></div>`:'';
  const handHtml=g.p.map((c,i)=>{
    const ok=g.turn==='p'&&unoCanPlay(c,g);
    return unoCardHtml(c,{btn:true,dis:!ok,cls:ok?'play':'dim',onclick:`unoTap(${i})`});
  }).join('');
  const unoBtn=(g.p.length===2&&g.turn==='p')
    ?(g.unoCalled?`<span class="pill" style="background:rgba(52,211,153,.18);color:var(--ok)">✓ UNO Siap!</span>`:`<button type="button" class="uno-shout" onclick="unoShout()">🔊 TERIAK UNO!</button>`)
    :'';
  b.innerHTML=`<div class="flex items-center justify-between gap-2">
      ${isMb?`<span class="pill" style="background:var(--pri-bg);color:var(--pri2)">🌐 Room ${esc(MabarMgr.code)} · ${(g.players||[]).length}P · ${g.dir===-1?'↺':'↻'}</span>`:`<div class="g-diff">${[1,2,3].map(n=>`<button type="button" class="${g.lv===n?'on':''}" onclick="setUnoLevel(${n})">${lvNames[n]}</button>`).join('')}</div>`}
      <span class="pill" style="background:${UNO_HEX[g.curCol]}22;color:${UNO_HEX[g.curCol]};border:1px solid ${UNO_HEX[g.curCol]}88">Warna: <b>${UNO_CN[g.curCol]}</b></span>
    </div>
    ${helpBox}
    <div class="uno-arena">
      ${topOppsHtml}
      <div class="uno-center">
        <button type="button" class="uno-card back${g.turn==='p'&&!hasPlay?' draw-need':''}" ${g.turn==='p'?'':'disabled'} onclick="unoPlayerDraw()">
          <span class="uno-c-mid" style="font-size:.95rem">AMBIL</span>
          <span class="uno-c-sub">${deckCount} kartu</span>
        </button>
        <div class="uno-col-ring rc-${g.curCol}">${unoCardHtml(top,{overrideCol:g.curCol,cls:''})}</div>
      </div>
    </div>
    <div class="g-turn ${g.turn==='p'?'you':'ai'}">${esc(g.msg)}${isMb&&g.aiLog?` · <span style="opacity:.8">${esc(g.aiLog)}</span>`:''}</div>
    ${colPicker}
    <div class="space-y-1">
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="font-bold">Kartumu (${g.p.length})</span>
        ${unoBtn}
      </div>
      <div class="uno-hand">${handHtml}</div>
    </div>`;
}

// ===== 5. PERMAINAN BARU LAYAR PENUH: NEON STACK (TETRIS PRO — 100% OFFLINE ARCADE) =====
const TET_SHAPES={
  I:{m:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],c:'#38BDF8'},
  O:{m:[[1,1],[1,1]],c:'#FACC15'},
  T:{m:[[0,1,0],[1,1,1],[0,0,0]],c:'#C084FC'},
  S:{m:[[0,1,1],[1,1,0],[0,0,0]],c:'#34D399'},
  Z:{m:[[1,1,0],[0,1,1],[0,0,0]],c:'#F87171'},
  J:{m:[[1,0,0],[1,1,1],[0,0,0]],c:'#60A5FA'},
  L:{m:[[0,0,1],[1,1,1],[0,0,0]],c:'#FB923C'}
};
const TET_KEYS=Object.keys(TET_SHAPES);
function tetRotMat(m){return m[0].map((_,c)=>m.map(r=>r[c]).reverse())}
function tetBag(){
  const a=TET_KEYS.slice();
  for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function openTetris(){
  if($('tetG'))return;
  const d=document.createElement('div');
  d.id='tetG';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeTetris();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--pri2);font-size:1.05rem;flex:none">🧱</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Neon Stack · Tetris Pro</span>
    </div>
    <div class="flex items-center gap-1.5 flex-none">
      <button type="button" id="tetPauseBtn" class="btn text-[11px]" style="padding:.28rem .58rem" onclick="tetTogglePause()">⏸ Jeda</button>
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeTetris()" aria-label="Tutup">${ic('x',16)}</button>
    </div>
  </div>
  <div class="gm-body">
    <div class="tet-wrap">
      <div class="tet-top">
        <div class="tet-stat"><span>Skor</span><b id="tetSc">0</b></div>
        <div class="tet-stat"><span>Baris</span><b id="tetLn">0</b></div>
        <div class="tet-stat"><span>Level</span><b id="tetLv">1</b></div>
        <div class="tet-stat"><span>Rekor</span><b id="tetHi" style="color:var(--am)">${PF.tetBest||0}</b></div>
      </div>
      <div class="tet-stage">
        <div class="tet-side">
          <div class="tet-mini-box"><span>Simpan</span><canvas id="tetHoldCv" width="56" height="56"></canvas></div>
          <button type="button" class="btn text-[10px]" style="padding:.34rem .25rem" onclick="tetHold()">⇄ Hold</button>
        </div>
        <div class="tet-board-box">
          <canvas id="tetCv" width="220" height="440"></canvas>
          <div id="tetOver" class="hidden" style="position:absolute;inset:4px;border-radius:.62rem;background:rgba(4,7,14,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;text-align:center"></div>
        </div>
        <div class="tet-side">
          <div class="tet-mini-box"><span>Berikut</span><canvas id="tetNextCv" width="56" height="56"></canvas></div>
          <button type="button" class="btn text-[10px]" style="padding:.34rem .25rem" onclick="startTetris()">↻ Ulang</button>
        </div>
      </div>
      <div class="tet-pad">
        <button type="button" class="tet-key" onclick="tetMove(-1,0)">◀<small>Kiri</small></button>
        <button type="button" class="tet-key" onclick="tetRotate()">↻<small>Putar</small></button>
        <button type="button" class="tet-key" onclick="tetMove(0,1)">▼<small>Turun</small></button>
        <button type="button" class="tet-key" onclick="tetMove(1,0)">▶<small>Kanan</small></button>
        <button type="button" class="tet-key drop" onclick="tetHardDrop()">⬇<small>Jatuh</small></button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(d);
  window.addEventListener('keydown',tetKeyHandler);
  startTetris();
}
function closeTetris(){
  if(ui.tet&&ui.tet.raf)cancelAnimationFrame(ui.tet.raf);
  window.removeEventListener('keydown',tetKeyHandler);
  ui.tet=null;
  const d=$('tetG');if(d)d.remove();
}
function tetKeyHandler(e){
  if(!ui.tet||!$('tetG'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();tetMove(-1,0)}
  else if(e.key==='ArrowRight'){e.preventDefault();tetMove(1,0)}
  else if(e.key==='ArrowDown'){e.preventDefault();tetMove(0,1)}
  else if(e.key==='ArrowUp'||e.key==='x'||e.key==='X'){e.preventDefault();tetRotate()}
  else if(e.key===' '){e.preventDefault();tetHardDrop()}
  else if(e.key==='c'||e.key==='C'||e.key==='Shift'){e.preventDefault();tetHold()}
  else if(e.key==='p'||e.key==='P'){e.preventDefault();tetTogglePause()}
}
function startTetris(){
  if(ui.tet&&ui.tet.raf)cancelAnimationFrame(ui.tet.raf);
  const cv=$('tetCv');if(!cv)return;
  const maxH=Math.max(280,Math.min(440,(window.innerHeight||680)-255));
  const cell=Math.max(14,Math.floor(maxH/20));
  cv.width=cell*10;cv.height=cell*20;
  const bag=tetBag().concat(tetBag());
  ui.tet={board:Array.from({length:20},()=>Array(10).fill(null)),cell,bag,cur:null,next:bag.shift(),hold:null,canHold:true,score:0,lines:0,level:1,combo:0,over:false,paused:false,lastTs:0,acc:0,raf:0};
  const ov=$('tetOver');if(ov){ov.classList.add('hidden');ov.innerHTML=''}
  const pb=$('tetPauseBtn');if(pb)pb.textContent='⏸ Jeda';
  tetSpawn();tetSyncUi();tetDraw();
  const loop=(ts)=>{
    const t=ui.tet;if(!t)return;
    if(!t.lastTs)t.lastTs=ts;
    const dt=ts-t.lastTs;t.lastTs=ts;
    if(!t.over&&!t.paused){
      t.acc+=dt;
      const spd=Math.max(95,720-(t.level-1)*58);
      if(t.acc>=spd){t.acc=0;tetStepDown()}
    }
    tetDraw();
    t.raf=requestAnimationFrame(loop);
  };
  ui.tet.raf=requestAnimationFrame(loop);
}
function tetCollide(b,m,x,y){
  for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++){
    if(!m[r][c])continue;
    const nx=x+c,ny=y+r;
    if(nx<0||nx>=10||ny>=20)return true;
    if(ny>=0&&b[ny][nx])return true;
  }
  return false;
}
function tetSpawn(forcedKey){
  const t=ui.tet;if(!t)return;
  if(t.bag.length<5)t.bag.push(...tetBag());
  const k=forcedKey||t.next;
  if(!forcedKey)t.next=t.bag.shift();
  const sp=TET_SHAPES[k],m=sp.m.map(r=>r.slice());
  t.cur={k,m,c:sp.c,x:Math.floor((10-m[0].length)/2),y:-1};
  t.canHold=!forcedKey;
  if(tetCollide(t.board,t.cur.m,t.cur.x,t.cur.y+1)){
    t.over=true;tetFinish();
  }
}
function tetMove(dx,dy){
  const t=ui.tet;if(!t||t.over||t.paused||!t.cur)return false;
  if(!tetCollide(t.board,t.cur.m,t.cur.x+dx,t.cur.y+dy)){
    t.cur.x+=dx;t.cur.y+=dy;
    if(dy>0){t.score+=1;tetSyncUi()}
    return true;
  }
  return false;
}
function tetRotate(){
  const t=ui.tet;if(!t||t.over||t.paused||!t.cur)return;
  const rm=tetRotMat(t.cur.m);
  for(const kick of [0,-1,1,-2,2]){
    if(!tetCollide(t.board,rm,t.cur.x+kick,t.cur.y)){
      t.cur.m=rm;t.cur.x+=kick;playGameSfx('card');return;
    }
  }
}
function tetHold(){
  const t=ui.tet;if(!t||t.over||t.paused||!t.cur||!t.canHold)return;
  const prev=t.hold;t.hold=t.cur.k;
  playGameSfx('card');
  if(prev)tetSpawn(prev);else tetSpawn();
  t.canHold=false;tetSyncUi();
}
function tetHardDrop(){
  const t=ui.tet;if(!t||t.over||t.paused||!t.cur)return;
  let drop=0;
  while(!tetCollide(t.board,t.cur.m,t.cur.x,t.cur.y+1)){t.cur.y++;drop++}
  t.score+=drop*2;playGameSfx('dom');tetLock();
}
function tetStepDown(){
  if(!tetMove(0,1))tetLock();
}
function tetLock(){
  const t=ui.tet;if(!t||!t.cur)return;
  const {m,x,y,c}=t.cur;
  for(let r=0;r<m.length;r++)for(let col=0;col<m[r].length;col++){
    if(m[r][col]&&y+r>=0&&y+r<20)t.board[y+r][x+col]=c;
  }
  let cleared=0;
  for(let r=19;r>=0;r--){
    if(t.board[r].every(Boolean)){t.board.splice(r,1);t.board.unshift(Array(10).fill(null));cleared++;r++}
  }
  if(cleared>0){
    const pts=[0,100,300,500,800][cleared]||800;
    t.combo++;t.lines+=cleared;t.score+=pts*t.level+(t.combo>1?50*t.combo:0);
    t.level=1+Math.floor(t.lines/8);
    playGameSfx(cleared>=4?'win':'ok');
  }else t.combo=0;
  tetSpawn();tetSyncUi();
}
function tetTogglePause(){
  const t=ui.tet;if(!t||t.over)return;
  t.paused=!t.paused;
  const pb=$('tetPauseBtn');if(pb)pb.textContent=t.paused?'▶ Lanjut':'⏸ Jeda';
}
function tetSyncUi(){
  const t=ui.tet;if(!t)return;
  if($('tetSc'))$('tetSc').textContent=t.score;
  if($('tetLn'))$('tetLn').textContent=t.lines;
  if($('tetLv'))$('tetLv').textContent=t.level;
  if($('tetHi'))$('tetHi').textContent=Math.max(PF.tetBest||0,t.score);
  tetDrawMini($('tetNextCv'),t.next);
  tetDrawMini($('tetHoldCv'),t.hold);
}
function tetDrawMini(cv,key){
  if(!cv)return;
  const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);
  if(!key||!TET_SHAPES[key])return;
  const {m,c}=TET_SHAPES[key],sz=11,w=m[0].length*sz,h=m.length*sz;
  const ox=Math.floor((cv.width-w)/2),oy=Math.floor((cv.height-h)/2);
  ctx.fillStyle=c;
  for(let r=0;r<m.length;r++)for(let col=0;col<m[r].length;col++){
    if(m[r][col])ctx.fillRect(ox+col*sz+1,oy+r*sz+1,sz-2,sz-2);
  }
}
function tetDraw(){
  const t=ui.tet,cv=$('tetCv');if(!t||!cv)return;
  const ctx=cv.getContext('2d'),sz=t.cell;
  ctx.fillStyle='#03060D';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.strokeStyle='rgba(96,165,250,.08)';ctx.lineWidth=1;
  for(let x=1;x<10;x++){ctx.beginPath();ctx.moveTo(x*sz,0);ctx.lineTo(x*sz,cv.height);ctx.stroke()}
  for(let y=1;y<20;y++){ctx.beginPath();ctx.moveTo(0,y*sz);ctx.lineTo(cv.width,y*sz);ctx.stroke()}
  const drawCell=(x,y,col,alpha=1)=>{
    if(y<0)return;
    ctx.globalAlpha=alpha;ctx.fillStyle=col;
    ctx.fillRect(x*sz+1,y*sz+1,sz-2,sz-2);
    ctx.fillStyle='rgba(255,255,255,.22)';
    ctx.fillRect(x*sz+2,y*sz+2,sz-4,3);
    ctx.globalAlpha=1;
  };
  for(let r=0;r<20;r++)for(let c=0;c<10;c++)if(t.board[r][c])drawCell(c,r,t.board[r][c],1);
  if(t.cur&&!t.over){
    let gy=t.cur.y;while(!tetCollide(t.board,t.cur.m,t.cur.x,gy+1))gy++;
    for(let r=0;r<t.cur.m.length;r++)for(let c=0;c<t.cur.m[r].length;c++)if(t.cur.m[r][c])drawCell(t.cur.x+c,gy+r,t.cur.c,0.22);
    for(let r=0;r<t.cur.m.length;r++)for(let c=0;c<t.cur.m[r].length;c++)if(t.cur.m[r][c])drawCell(t.cur.x+c,t.cur.y+r,t.cur.c,1);
  }
}
function tetFinish(){
  const t=ui.tet,ov=$('tetOver');if(!t||!ov)return;
  const isNew=t.score>(PF.tetBest||0);
  if(isNew){PF.tetBest=t.score;savePF()}
  recordGameStat('tetris',t.score>=500,t.score);
  playGameSfx(isNew?'win':'err');
  const bonus=t.score>=200?Math.min(1,+(Math.min(1,t.score/2500)).toFixed(2)):0;
  ov.classList.remove('hidden');
  ov.innerHTML=`<p class="text-3xl">${isNew?'🏆':'🧱'}</p>
    <p class="font-extrabold text-base">${isNew?'Rekor Baru!':'Permainan Selesai'}</p>
    <p class="num text-2xl font-extrabold" style="color:var(--pri2)">${t.score}</p>
    <p class="text-[11px] mu">${t.lines} baris · Level ${t.level}</p>
    ${(bonus>0&&!isView()&&S.pk.length)?`<button type="button" class="btn ok w-full text-xs" onclick="closeTetris();offerGameReward('Neon Stack (Tetris)',${bonus},'Skor ${t.score} · ${t.lines} baris (Level ${t.level})')">🎁 Klaim Bonus (+${String(bonus).replace('.',',')}%)</button>`:''}
    <button type="button" class="btn pri w-full text-xs" onclick="startTetris()">🔥 Main Lagi</button>`;
}

// Sistem Penonton Live (Mode Hanya Lihat Otomatis via GitHub Gist)
const GK='tabungan_gist_v1',GVK='tabungan_gist_view_v1',G_FILE='tabungan-pantau.json';
const V_T2C={setor:0,tarik:1,bunga:2,transfer:3},V_C2T=['setor','tarik','bunga','transfer'];
const defGC=()=>({token:'',gistId:'',auto:true,days:-1,lastSync:0,lastCode:'',lastDataHash:'',pending:false});
function loadGC(){try{return Object.assign(defGC(),JSON.parse(localStorage.getItem(GK))||{})}catch(e){return defGC()}}
function saveGC(){try{localStorage.setItem(GK,JSON.stringify(GC))}catch(e){}}
function clearGC(){GC=defGC();try{localStorage.removeItem(GK)}catch(e){}}
function loadGV(){try{return JSON.parse(localStorage.getItem(GVK))||null}catch(e){return null}}
function saveGV(v){GV=v;try{localStorage.setItem(GVK,JSON.stringify(v))}catch(e){}}
function clearGV(){GV=null;try{localStorage.removeItem(GVK)}catch(e){}}
let GC=loadGC(),GV=loadGV();

function extractGistId(raw){
  const s=String(raw||'').trim();
  if(!s)return null;
  let m=s.match(/[#?&]gist=([a-f0-9]{20,64})/i);
  if(m)return m[1].toLowerCase();
  m=s.match(/gist\.githubusercontent\.com\/(?:[^/\s]+\/)?([a-f0-9]{20,64})(?:\/|$|[?#])/i);
  if(m)return m[1].toLowerCase();
  m=s.match(/gist\.github\.com\/(?:[^/\s]+\/)?([a-f0-9]{20,64})(?:\/|$|[?#])/i);
  if(m)return m[1].toLowerCase();
  m=s.match(/api\.github\.com\/gists\/([a-f0-9]{20,64})(?:\/|$|[?#])/i);
  if(m)return m[1].toLowerCase();
  if(/^[a-f0-9]{20,64}$/i.test(s))return s.toLowerCase();
  return null;
}
function extractRawBase(rawUrl){
  const m=String(rawUrl||'').match(/^(https:\/\/gist\.githubusercontent\.com\/[^/\s]+\/[a-f0-9]{20,64}\/raw)(?:\/|$)/i);
  return m?m[1]:'';
}
function getGistShareUrl(id){
  try{
    const u=new URL(location.href);
    u.searchParams.delete('lihat');
    u.searchParams.delete('gist');
    u.hash='gist='+id;
    return u.toString();
  }catch(e){
    return location.href.split('#')[0].split('?')[0]+'#gist='+id;
  }
}
function maskToken(tok){
  if(!tok)return'';
  if(tok.length<=10)return'••••••';
  return tok.slice(0,4)+'••••••'+tok.slice(-4);
}
function viewerPayloadObj(days){
  const srcS=isView()?(ui.realS||S):S;
  const gen=Date.now()+(srcS.off||0),cut=days>0?gen-days*86400000:days===0?Infinity:0;
  const histRaw=days===0?[]:days>0?srcS.hist.filter(h=>h.ts>=cut):srcS.hist;
  const tr=histRaw.length<srcS.hist.length?1:0;
  const validBadges=new Set(BADGES.map(b=>b.id));
  const gm={};
  if(srcS.game&&srcS.game.pk){
    srcS.pk.forEach(p=>{
      const b=srcS.game.pk[p.id]&&srcS.game.pk[p.id].badges;
      if(!b)return;
      const clean={};
      Object.keys(b).forEach(k=>{if(validBadges.has(k)&&typeof b[k]==='number'&&isFinite(b[k])&&b[k]>=0)clean[k]=b[k]});
      if(Object.keys(clean).length)gm[p.id]=clean;
    });
  }
  const core={
    v:1,gen,
    set:{r:srcS.set.rate,x:srcS.set.tax,h:srcS.set.h,m:srcS.set.m,rd:srcS.set.round!==false},
    pk:srcS.pk.map(p=>({id:p.id,n:p.name,b:p.bal,i:p.int,d:pocketDepositTotal(p.id,null,srcS),r:p.rate!=null?p.rate:null,g:p.goal||null,ic:p.icon||'🌱',c:p.color||'#0f9d8a',w:p.wish||'',fq:p.freq||'d',lk:p.lockUntil||'',sk:p.streak?{u:+p.streak.used||0,t:+p.streak.startTs||0,x:p.streak.dead?1:0}:null})),
    hist:histRaw.map(h=>{
      const row=[h.ts,V_T2C[h.type],h.pid,h.amt,h.note||''];
      if(h.type==='bunga')row.push(h.g!=null?h.g:h.amt,h.t!=null?h.t:0,h.n!=null?h.n:h.amt);
      else if(h.type==='transfer')row.push(h.dir==='in'?1:0,h.other||'',h.otherPid||0);
      return row;
    }),
    gm,tr
  };
  const ch=sha256('tbv1|'+JSON.stringify(core)).slice(0,8).toUpperCase();
  return Object.assign(core,{ch});
}
function viewerPayloadDataHash(obj){
  return sha256('tbh1|'+JSON.stringify({set:obj.set,pk:obj.pk,hist:obj.hist,gm:obj.gm,tr:obj.tr}));
}
function unpackViewerObj(obj){
  if(!obj||obj.v!==1||!obj.set||!Array.isArray(obj.pk)||!Array.isArray(obj.hist)||typeof obj.ch!=='string')
    throw new Error('Format data pantau tidak dikenali.');
  const core={v:obj.v,gen:obj.gen,set:obj.set,pk:obj.pk,hist:obj.hist,gm:obj.gm||{},tr:obj.tr?1:0};
  if(obj.as!==undefined)core.as=obj.as;
  const expect=sha256('tbv1|'+JSON.stringify(core)).slice(0,8).toUpperCase();
  if(obj.ch.toUpperCase()!==expect)
    throw new Error('Data pantau tidak valid atau rusak.');
  const pkMap={};
  const pk=obj.pk.map(p=>{
    const item={id:p.id,name:String(p.n||''),bal:+p.b||0,int:+p.i||0,mgrTot:0,mgrOut:0,rate:p.r!=null?+p.r:null,goal:p.g>0?+p.g:null,icon:p.ic||'🌱',color:p.c||'#0f9d8a',pinMode:'off',pinHash:null,wish:String(p.w||''),freq:p.fq||'d',lockUntil:p.lk||'',msHit:[],streak:p.sk?{used:+p.sk.u||0,startTs:+p.sk.t||0,dead:!!p.sk.x}:{used:0,startTs:0,dead:false}};
    if(typeof p.d==='number'&&isFinite(p.d)&&p.d>=0)item._dep=p.d;
    pkMap[item.id]=item.name;
    return item;
  });
  const hist=obj.hist.map(r=>{
    const type=V_C2T[r[1]];if(!type)return null;
    const h={ts:+r[0]||0,type,pid:r[2],name:pkMap[r[2]]||'',amt:+r[3]||0};
    if(r[4])h.note=String(r[4]);
    if(type==='bunga'){h.g=+r[5]||0;h.t=+r[6]||0;h.n=+r[7]||0}
    else if(type==='transfer'){h.dir=r[5]===1?'in':'out';h.other=String(r[6]||'');if(r[7])h.otherPid=r[7]}
    return h;
  }).filter(Boolean);
  const validBadges=new Set(BADGES.map(b=>b.id));
  const gpk={};
  Object.keys(core.gm).forEach(k=>{
    if(pkMap[k]!==undefined&&core.gm[k]&&typeof core.gm[k]==='object'){
      const clean={};
      Object.keys(core.gm[k]).forEach(bid=>{const v=core.gm[k][bid];if(validBadges.has(bid)&&typeof v==='number'&&isFinite(v)&&v>=0)clean[bid]=v});
      gpk[k]={badges:clean};
    }
  });
  const vs=def();
  vs.set={rate:+obj.set.r||0,tax:+obj.set.x||0,h:+obj.set.h||0,m:+obj.set.m||0,round:obj.set.rd!==false};
  vs.pk=pk;vs.hist=hist;vs.mgrV=2;vs.last=prevB(core.gen||Date.now());
  vs.game={v:2,pk:gpk};
  return{state:vs,gen:+core.gen||Date.now(),code:expect,trunc:!!core.tr};
}
function gistStatusHtml(){
  const st=ui.gistSyncing?['Menyinkronkan…','var(--pri)','rgba(11,61,46,.12)']
    :ui.gistErr?['Gagal sinkron','var(--bad)','rgba(192,57,43,.14)']
    :GC.pending?['Menunggu internet','var(--am)','rgba(180,83,9,.14)']
    :GC.auto?['Aktif · Otomatis','var(--ok)','rgba(11,122,85,.14)']
    :['Aktif · Manual','var(--pri)','var(--card)'];
  const lastTxt=GC.lastSync?`${shortDate(GC.lastSync)}, ${timeStr(GC.lastSync)}`:'Belum pernah';
  return `<div class="flex items-center justify-between gap-2">
      <span class="text-xs font-extrabold flex items-center gap-1.5"><span style="color:var(--pri)">${ic('cloud',15)}</span>GitHub Gist</span>
      <span class="pill" style="background:${st[2]};color:${st[1]}">${st[0]}</span>
    </div>
    <p class="text-[11px] mu">Terakhir sinkron: <b>${lastTxt}</b>${GC.lastCode?` · Kode <b class="num">${esc(GC.lastCode)}</b>`:''}</p>
    <p class="text-[11px] mu truncate">ID Gist: <span class="num">${esc(GC.gistId)}</span></p>
    ${ui.gistErr?`<p class="text-[11px]" style="color:var(--bad)">${esc(ui.gistErr)}</p>`:''}`;
}
function updateGistModalStatus(){
  const box=$('gStatusBox');
  if(box)box.innerHTML=gistStatusHtml();
  const btn=$('gSyncBtn');
  if(btn){
    btn.disabled=!!ui.gistSyncing;
    btn.innerHTML=`<span class="${ui.gistSyncing?'spin':''}" style="display:inline-flex">${ic('refresh',14)}</span><span>${ui.gistSyncing?'Menyinkronkan…':'Sinkron sekarang'}</span>`;
  }
}
function scheduleGistSync(){
  if(isView()||!GC||!GC.token||!GC.gistId||!GC.auto)return;
  if(ui.gistSyncing){ui.gistRequeue=true;return}
  clearTimeout(ui.gistTimer);
  ui.gistTimer=setTimeout(()=>{ui.gistTimer=null;syncToGist({force:false,quiet:true})},isDataSaver()?8500:3000);
}
async function syncToGist(opts={}){
  if(isView()||!GC||!GC.token)return{ok:false,error:'Token GitHub belum diatur.'};
  if(!GC.gistId&&!opts.allowCreate)return{ok:false,error:'ID Gist belum diatur.'};
  if(ui.gistSyncing){ui.gistRequeue=true;return{ok:false,busy:true,error:'Sinkronisasi sedang berjalan…'}}
  const days=typeof GC.days==='number'?GC.days:-1;
  const obj=viewerPayloadObj(days);
  const dh=viewerPayloadDataHash(obj);
  if(!opts.force&&GC.gistId&&dh===GC.lastDataHash&&!GC.pending)return{ok:true,skipped:true};
  if(typeof navigator!=='undefined'&&navigator.onLine===false){
    GC.pending=true;saveGC();
    ui.gistErr='Tidak ada koneksi internet. Akan sinkron otomatis saat online.';
    updateGistModalStatus();
    return{ok:false,offline:true,error:ui.gistErr};
  }
  clearTimeout(ui.gistTimer);ui.gistTimer=null;
  ui.gistSyncing=true;ui.gistErr='';
  updateGistModalStatus();
  const isCreate=!GC.gistId;
  const url=isCreate?'https://api.github.com/gists':'https://api.github.com/gists/'+encodeURIComponent(GC.gistId);
  const payload={description:'Tabungan Bunga Harian - Data Pantau Live',files:{[G_FILE]:{content:JSON.stringify(obj)}}};
  if(isCreate)payload.public=false;
  try{
    const res=await fetch(url,{
      method:isCreate?'POST':'PATCH',
      headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+GC.token,'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    if(!res.ok){
      let msg='Gagal menyinkronkan (HTTP '+res.status+').';
      if(res.status===401)msg='Token GitHub tidak valid atau sudah kedaluwarsa.';
      else if(res.status===403)msg='Token tidak punya izin “gist” atau terkena batas permintaan GitHub.';
      else if(res.status===404)msg='Gist tidak ditemukan (mungkin sudah dihapus). Kosongkan ID Gist lalu simpan untuk membuat baru.';
      else if(res.status===422)msg='Data ditolak oleh GitHub Gist.';
      ui.gistErr=msg;
      if(!isCreate){GC.pending=true;saveGC()}
      return{ok:false,error:msg};
    }
    const data=await res.json();
    GC.gistId=String(data.id||GC.gistId).toLowerCase();
    GC.lastSync=Date.now();
    GC.lastCode=obj.ch;
    GC.lastDataHash=dh;
    GC.pending=false;
    saveGC();
    ui.gistErr='';
    return{ok:true,gistId:GC.gistId,code:obj.ch};
  }catch(e){
    ui.gistErr='Gagal terhubung ke GitHub. Periksa koneksi internetmu.';
    if(!isCreate){GC.pending=true;saveGC()}
    return{ok:false,error:ui.gistErr};
  }finally{
    ui.gistSyncing=false;
    updateGistModalStatus();
    if(ui.gistRequeue){ui.gistRequeue=false;scheduleGistSync()}
  }
}
async function manualGistSync(){
  const err=$('err');if(err)err.textContent='';
  const res=await syncToGist({force:true});
  if(res.ok){
    const linkEl=$('gLinkBox');if(linkEl)linkEl.value=getGistShareUrl(GC.gistId);
    toast('Data berhasil disinkronkan ke GitHub Gist');
  }else if(!res.busy){
    if(err)err.textContent=res.error||'Gagal menyinkronkan.';
  }
}
function gistDaysOpts(val){
  return[[-1,'Semua riwayat'],[90,'90 hari terakhir'],[30,'30 hari terakhir'],[0,'Ringkasan saldo saja']]
    .map(o=>`<option value="${o[0]}"${Number(val)===o[0]?' selected':''}>${o[1]}</option>`).join('');
}
function gistTokenField(id,lab,ph){
  return `<label class="block text-xs"><span class="mu">${lab}</span><div class="relative mt-1"><input id="${id}" type="password" autocomplete="off" spellcheck="false" class="inp text-sm" style="padding-right:2.6rem" placeholder="${ph}"><button type="button" class="btn ib" style="position:absolute;right:.3rem;top:50%;transform:translateY(-50%);border:0;background:transparent" onclick="togglePinVis('${id}',this)" aria-label="Tampilkan token">${ic('eye',16)}</button></div></label>`;
}
async function saveGistConfig(){
  const err=$('err');if(err)err.textContent='';
  const tokIn=$('gTok'),idIn=$('gId'),daysIn=$('gDays'),autoIn=$('gAuto'),btn=$('gSaveBtn');
  if(!tokIn||!idIn||!daysIn||!autoIn)return;
  const rawTok=tokIn.value.trim(),rawId=idIn.value.trim();
  const token=rawTok||GC.token;
  if(!token){if(err)err.textContent='Personal Access Token GitHub wajib diisi.';return}
  let gistId='';
  if(rawId){
    gistId=extractGistId(rawId);
    if(!gistId){if(err)err.textContent='Format ID atau link Gist tidak valid.';return}
  }
  const prev=Object.assign({},GC);
  const prevLbl=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent='Menyinkronkan…'}
  GC.token=token;
  GC.gistId=gistId;
  GC.days=Number(daysIn.value);
  GC.auto=!!autoIn.checked;
  GC.pending=true;
  if(gistId!==prev.gistId){GC.lastDataHash='';GC.lastCode='';GC.lastSync=0}
  const res=await syncToGist({force:true,allowCreate:true});
  if(!res.ok){
    GC=prev;saveGC();ui.gistErr=prev.gistId?ui.gistErr:'';
    updateGistModalStatus();
    if(btn){btn.disabled=false;btn.textContent=prevLbl}
    if(err)err.textContent=res.error||'Gagal menghubungkan ke GitHub Gist.';
    return;
  }
  openViewerModal();
  toast(prev.gistId&&prev.gistId===GC.gistId?'Pengaturan Gist disimpan & disinkronkan':'Terhubung! Link pantau tetap siap dibagikan',3200);
}
function disconnectGist(){
  if(isView())return;
  modal('Putuskan koneksi Gist?',
    `<p class="text-sm">Token GitHub dan ID Gist akan dihapus dari perangkat ini. Semua data tabungan lokal tetap aman dan tidak ikut terhapus.</p><p class="text-xs mu">Catatan: Untuk menonaktifkan link lama sepenuhnya, hapus juga Gist terkait di <b>gist.github.com</b>.</p>`,
    ()=>{
      clearTimeout(ui.gistTimer);ui.gistTimer=null;
      ui.gistErr='';ui.gistRequeue=false;
      clearGC();
      toast('Koneksi GitHub Gist diputus');
    },'Ya, putuskan','bad');
}
async function fetchGistPayload(id,opts={}){
  const url='https://api.github.com/gists/'+encodeURIComponent(id);
  const headers={'Accept':'application/vnd.github+json'};
  if(!opts.force&&ui.viewEtag&&ui.viewGistId===id)headers['If-None-Match']=ui.viewEtag;
  if(GC&&GC.token&&GC.gistId===id)headers['Authorization']='Bearer '+GC.token;
  let primaryErr=null;
  try{
    const res=await fetch(url,{headers,cache:'no-store'});
    if(res.status===304)return{notModified:true};
    if(res.status===404)throw new Error('Gist tidak ditemukan. Pastikan link atau ID Gist benar dan belum dihapus.');
    if(res.ok){
      const etag=res.headers.get('etag')||'';
      const data=await res.json();
      const files=data.files||{};
      const file=files[G_FILE]||Object.values(files).find(f=>f&&/\.json$/i.test(f.filename||''));
      if(!file)throw new Error('File data pantau ('+G_FILE+') tidak ditemukan di Gist ini.');
      const rawBase=extractRawBase(file.raw_url);
      let rawTxt=file.content||'';
      if(file.truncated&&file.raw_url){
        const rf=await fetch(file.raw_url,{cache:'no-store'});
        if(!rf.ok)throw new Error('Gagal mengunduh isi data pantau.');
        rawTxt=await rf.text();
      }
      const obj=JSON.parse(rawTxt);
      return{parsed:unpackViewerObj(obj),obj,etag,rawBase};
    }
    if(res.status!==403&&res.status<500)throw new Error('Gagal memuat data Gist (HTTP '+res.status+').');
    primaryErr=new Error(res.status===403?'Batas permintaan GitHub tercapai sementara.':'Server GitHub sedang sibuk (HTTP '+res.status+').');
  }catch(e){
    if(/tidak ditemukan|tidak valid|tidak dikenali|rusak/i.test(e.message||''))throw e;
    primaryErr=e;
  }
  const savedBase=(ui.viewGistId===id&&ui.viewRawBase)||(GV&&GV.gistId===id&&GV.rawBase)||'';
  const fallbacks=[];
  if(savedBase)fallbacks.push(savedBase+'/'+encodeURIComponent(G_FILE)+'?t='+Date.now());
  fallbacks.push('https://gist.githubusercontent.com/raw/'+encodeURIComponent(id)+'/'+encodeURIComponent(G_FILE)+'?t='+Date.now());
  for(let i=0;i<fallbacks.length;i++){
    try{
      const r2=await fetch(fallbacks[i],{cache:'no-store'});
      if(r2.ok){
        const obj=JSON.parse(await r2.text());
        return{parsed:unpackViewerObj(obj),obj,etag:'',rawBase:savedBase};
      }
    }catch(_){}
  }
  throw primaryErr||new Error('Gagal memuat data dari GitHub Gist.');
}
function stopViewerPolling(){
  clearInterval(ui.viewPollTimer);
  ui.viewPollTimer=null;
}
function startViewerPolling(){
  stopViewerPolling();
  ui.viewPollTimer=setInterval(()=>{
    if(isView()&&ui.viewGistId&&!document.hidden&&navigator.onLine!==false&&!isPrinting()){
      refreshGistViewer(false);
    }
  },isDataSaver()?240000:60000);
}
async function loadGistViewer(rawOrId,opts={}){
  const s=String(rawOrId||'').trim();
  if(/^TBV[01]\.|[#?&]lihat=/i.test(s))throw new Error('Link/kode pantau manual sudah tidak didukung. Gunakan link live GitHub Gist (#gist=...) atau ID Gist.');
  const id=extractGistId(s);
  if(!id)throw new Error('Link atau ID GitHub Gist tidak valid.');
  if(ui.viewLoading&&!opts.force)return false;
  ui.viewLoading=true;
  if(isView()&&!isPrinting())render();
  try{
    const res=await fetchGistPayload(id,{force:!!opts.force});
    const now=Date.now();
    if(res.notModified){
      ui.viewCheckedAt=now;ui.viewOffline=false;ui.viewLoading=false;
      if(GV&&GV.gistId===id)saveGV(Object.assign({},GV,{checkedAt:now}));
      if(!isPrinting())render();
      if(opts.notify)toast('Data sudah paling baru');
      return true;
    }
    const changed=!isView()||ui.viewGistId!==id||ui.viewCode!==res.parsed.code||ui.viewGen!==res.parsed.gen;
    enterViewerMode(res.parsed,{gistId:id,etag:res.etag,rawBase:res.rawBase,checkedAt:now,offline:false,keepModal:!!opts.keepModal,silent:!!opts.silent,isPreview:!!opts.isPreview});
    saveGV({gistId:id,etag:res.etag,rawBase:res.rawBase,checkedAt:now,raw:res.obj});
    if(!opts.isPreview){
      try{
        const target='#gist='+id;
        if(location.hash!==target)history.replaceState(null,'',location.pathname+location.search+target);
      }catch(e){}
    }
    if(opts.notify)toast(changed?'Data pantauan diperbarui':'Data sudah paling baru');
    return true;
  }catch(e){
    ui.viewLoading=false;
    if(opts.allowCache!==false&&GV&&GV.gistId===id&&GV.raw&&!/tidak ditemukan/i.test(e.message||'')){
      try{
        const parsed=unpackViewerObj(GV.raw);
        enterViewerMode(parsed,{gistId:id,etag:GV.etag||'',rawBase:GV.rawBase||'',checkedAt:GV.checkedAt||0,offline:true,keepModal:!!opts.keepModal,silent:!!opts.silent,isPreview:!!opts.isPreview});
        if(opts.notify)toast('Offline · menampilkan data tersimpan');
        return true;
      }catch(_){}
    }
    if(isView()&&ui.viewGistId===id){
      ui.viewOffline=true;
      if(!isPrinting())render();
      if(opts.notify)toast(e.message||'Gagal memperbarui data',3200);
      return false;
    }
    throw e;
  }
}
function refreshGistViewer(manual=false){
  if(!isView()||!ui.viewGistId)return Promise.resolve(false);
  return loadGistViewer(ui.viewGistId,{force:!!manual,notify:!!manual,silent:true,keepModal:true,allowCache:false,isPreview:!!ui.viewIsPreview}).catch(()=>false);
}
async function refreshGistFromModal(){
  const btn=$('gRefBtn');
  if(btn){btn.disabled=true;btn.textContent='Memperbarui…'}
  await refreshGistViewer(true);
  if(isView()&&$('gRefBtn'))openViewerModal();
}
async function previewGistViewer(){
  if(!GC||!GC.gistId)return;
  const err=$('err'),btn=$('gPrevBtn');
  if(err)err.textContent='';
  if(btn){btn.disabled=true;btn.textContent='Memuat…'}
  try{
    if(GC.pending&&navigator.onLine!==false)await syncToGist({force:false,quiet:true});
    await loadGistViewer(GC.gistId,{force:true,allowCache:true,isPreview:true});
  }catch(e){
    if(btn){btn.disabled=false;btn.textContent='Pratinjau live'}
    if(err)err.textContent=e.message||'Gagal membuka pratinjau live.';
  }
}
async function openGistFromInput(){
  const inp=$('gJoin'),err=$('err'),btn=$('gJoinBtn');
  if(!inp)return;
  if(err)err.textContent='';
  const raw=inp.value.trim();
  if(!raw){if(err)err.textContent='Tempel link live (#gist=...) atau ID Gist terlebih dahulu.';return}
  if(btn){btn.disabled=true;btn.textContent='Memuat…'}
  try{
    await loadGistViewer(raw,{force:true,allowCache:true,isPreview:false});
  }catch(e){
    if(btn){btn.disabled=false;btn.textContent='Buka tampilan live'}
    if(err)err.textContent=e.message||'Gagal membuka data GitHub Gist.';
  }
}
function copyGistShare(kind,customId){
  const id=customId||(isView()?ui.viewGistId:GC.gistId);
  if(!id)return toast('Belum ada ID Gist');
  if(kind==='link'){
    const isWeb=/^https?:$/i.test(location.protocol);
    safeCopy(getGistShareUrl(id));
    toast(isWeb?'Link pantau tetap disalin':'Link lokal disalin · unggah ke web agar bisa diklik orang lain',3200);
  }else{
    safeCopy(id);
    toast('ID Gist disalin');
  }
}
function enterViewerMode(parsed,meta={}){
  if(!isView())ui.realS=S;
  const firstEnter=!isView()||ui.viewGistId!==(meta.gistId||'');
  clearBadgeToast();clearPrintArea();if(typeof closeDebtAlert==='function')closeDebtAlert();if(typeof closeDebts==='function')closeDebts();
  S=parsed.state;
  ui.viewOnly=true;
  ui.viewGen=parsed.gen;
  ui.viewCode=parsed.code;
  ui.viewTrunc=parsed.trunc;
  ui.viewGistId=meta.gistId||'';
  ui.viewEtag=meta.etag||'';
  ui.viewRawBase=meta.rawBase||'';
  ui.viewCheckedAt=meta.checkedAt||Date.now();
  ui.viewOffline=!!meta.offline;
  ui.viewLoading=false;
  ui.viewIsPreview=!!meta.isPreview;
  ui.mgrUnlocked=false;
  if(firstEnter){ui.fp='all';ui.tp='all';ui.chSel=null}
  startViewerPolling();
  if(!meta.keepModal)closeM();
  if(firstEnter)enterTab(1);
  render();
  if(!meta.silent)toast(meta.offline?'Mode Penonton Live (offline · data tersimpan)':'Masuk Mode Penonton Live');
}
function exitViewerMode(){
  if(!isView())return;
  const doExit=()=>{
    stopViewerPolling();
    clearPrintArea();
    ui.viewOnly=false;ui.viewGen=0;ui.viewCode='';ui.viewTrunc=false;
    ui.viewGistId='';ui.viewEtag='';ui.viewRawBase='';ui.viewCheckedAt=0;
    ui.viewOffline=false;ui.viewLoading=false;ui.viewIsPreview=false;ui.chSel=null;
    if(ui.realS){S=ui.realS;ui.realS=null}else load();
    try{
      if(/[?&](gist|lihat)=/i.test(location.search))history.replaceState(null,'',location.pathname);
      else if(/(gist|lihat)=/i.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
    }catch(e){}
    catchUp();enterTab(1);render();
    toast('Keluar dari Mode Penonton');
  };
  if(ui.viewIsPreview||(ui.realS&&ui.realS.pk&&ui.realS.pk.length)){doExit();return}
  modal('Keluar dari Mode Penonton?',`<p class="text-sm">Kamu akan kembali ke tampilan tabungan lokal di perangkat ini. Kamu bisa memantau lagi kapan saja dengan membuka link live GitHub Gist yang sama.</p>`,doExit,'Ya, keluar');
}
function openViewerModal(){
  const isWeb=/^https?:$/i.test(location.protocol);
  const connected=!!(GC&&GC.token&&GC.gistId);
  const guideHtml=`<details class="tile text-xs">
      <summary class="font-bold cursor-pointer">Cara membuat Token GitHub (1 menit)</summary>
      <ol class="list-decimal pl-4 mt-2 space-y-1 mu leading-relaxed">
        <li>Buka <b>github.com/settings/tokens</b> lalu pilih <b>Generate new token (classic)</b>.</li>
        <li>Isi nama bebas (mis. <i>Tabungan Live</i>) dan atur masa berlaku sesuai kebutuhan.</li>
        <li>Centang izin <b>gist</b> saja (tidak perlu izin lain), lalu klik <b>Generate token</b>.</li>
        <li>Salin tokennya lalu tempel di kolom bawah ini. Token hanya tersimpan lokal di perangkatmu.</li>
      </ol>
    </details>`;
  let topSec='';
  if(isView()){
    const stTxt=ui.viewOffline?'Offline · menampilkan data tersimpan':`Terhubung ke GitHub Gist${ui.viewCheckedAt?' · dicek '+timeStr(ui.viewCheckedAt):''}`;
    topSec=`<div class="tile text-sm space-y-1">
        <p class="font-extrabold flex items-center gap-2"><span class="vdot" style="background:${ui.viewOffline?'var(--am)':'var(--ok)'}"></span>Mode Penonton Live</p>
        <p class="text-xs mu">Data per <b>${shortDate(ui.viewGen)}, ${timeStr(ui.viewGen)}</b></p>
        <p class="text-xs mu">${stTxt}</p>
        <p class="text-xs mu">Kode verifikasi: <b class="num">${esc(ui.viewCode)}</b></p>
        <p class="text-[11px] mu truncate">ID Gist: <span class="num">${esc(ui.viewGistId)}</span></p>
        <p class="text-[11px] mu pt-1">Data otomatis dicek setiap 1 menit saat halaman aktif dan tidak dapat diubah dari tampilan ini.</p>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" id="gRefBtn" class="btn pri text-xs flex items-center justify-center gap-1.5" onclick="refreshGistFromModal()">${ic('refresh',14)}<span>Perbarui data</span></button>
        <button type="button" class="btn text-xs flex items-center justify-center gap-1.5" onclick="copyGistShare('link','${esc(ui.viewGistId)}')">${ic('share',14)}<span>Salin link tetap</span></button>
      </div>
      <button type="button" class="btn w-full flex items-center justify-center gap-2 text-xs" onclick="closeM();exitViewerMode()">${ic('logout',15)}<span>Keluar dari Mode Penonton</span></button>`;
  }else if(connected){
    const shareUrl=getGistShareUrl(GC.gistId);
    topSec=`<div id="gStatusBox" class="tile space-y-1">${gistStatusHtml()}</div>
      <div class="space-y-1.5">
        <p class="text-xs font-bold">Link pantau tetap (bagikan sekali saja)</p>
        <input id="gLinkBox" class="inp text-xs" readonly value="${esc(shareUrl)}" onclick="this.select()">
        ${isWeb?'<p class="text-[11px] mu">Setiap ada transaksi, data di link ini diperbarui otomatis tanpa perlu mengirim link baru. PIN dan pencairan pengelola tidak ikut dikirim.</p>':'<p class="text-[11px] p-2 rounded-lg" style="background:var(--in);color:var(--am)">File dibuka langsung dari perangkat. Link baru bisa diklik orang lain saat dibuka melalui alamat web (mis. GitHub Pages).</p>'}
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="btn pri text-xs flex items-center justify-center gap-1.5" onclick="copyGistShare('link')">${ic('share',14)}<span>Salin link tetap</span></button>
        <button type="button" class="btn text-xs flex items-center justify-center gap-1.5" onclick="copyGistShare('id')">${ic('copy',14)}<span>Salin ID Gist</span></button>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" id="gSyncBtn" class="btn text-xs flex items-center justify-center gap-1.5" onclick="manualGistSync()">${ic('refresh',14)}<span>Sinkron sekarang</span></button>
        <button type="button" id="gPrevBtn" class="btn text-xs" onclick="previewGistViewer()">Pratinjau live</button>
      </div>
      <details class="pt-2 border-t" style="border-color:var(--ln)">
        <summary class="text-xs font-bold cursor-pointer">Pengaturan koneksi Gist</summary>
        <div class="space-y-2.5 mt-2.5">
          <p class="text-[11px] mu">Token aktif: <b class="num">${esc(maskToken(GC.token))}</b></p>
          ${gistTokenField('gTok','Ganti token GitHub (kosongkan jika tetap)','ghp_…')}
          <label class="block text-xs"><span class="mu">ID Gist (kosongkan untuk buat Gist baru)</span><input id="gId" class="inp mt-1 text-sm" value="${esc(GC.gistId)}" placeholder="otomatis buat baru"></label>
          <label class="block text-xs"><span class="mu">Cakupan riwayat transaksi</span><select id="gDays" class="inp mt-1 text-sm">${gistDaysOpts(GC.days)}</select></label>
          <label class="sw-box"><div><p class="text-xs font-bold">Sinkronisasi otomatis</p><p class="text-[11px] mu">Kirim pembaruan setiap ada perubahan data.</p></div><input id="gAuto" type="checkbox"${GC.auto?' checked':''}></label>
          <button type="button" id="gSaveBtn" class="btn pri w-full text-xs" onclick="saveGistConfig()">Simpan &amp; sinkronkan</button>
          <button type="button" class="btn bad w-full text-xs" onclick="disconnectGist()">Putuskan koneksi Gist</button>
        </div>
      </details>`;
  }else{
    topSec=`<p class="text-xs mu leading-relaxed">Hubungkan ke <b>GitHub Gist</b> (rahasia/secret) agar penabung cukup membuka <b>1 link tetap</b> yang diperbarui otomatis setiap saldo berubah. PIN dan pencairan pengelola tidak pernah diunggah.</p>
      ${guideHtml}
      <div class="space-y-2.5">
        ${gistTokenField('gTok','Personal Access Token GitHub (izin gist)','ghp_… atau github_pat_…')}
        <label class="block text-xs"><span class="mu">ID / Link Gist lama (opsional — kosongkan untuk buat baru)</span><input id="gId" class="inp mt-1 text-sm" placeholder="kosongkan untuk membuat baru"></label>
        <label class="block text-xs"><span class="mu">Cakupan riwayat transaksi</span><select id="gDays" class="inp mt-1 text-sm">${gistDaysOpts(GC.days)}</select></label>
        <label class="sw-box"><div><p class="text-xs font-bold">Sinkronisasi otomatis</p><p class="text-[11px] mu">Kirim pembaruan setiap ada perubahan saldo atau pengaturan.</p></div><input id="gAuto" type="checkbox"${GC.auto?' checked':''}></label>
        <button type="button" id="gSaveBtn" class="btn pri w-full text-sm" onclick="saveGistConfig()">Hubungkan &amp; Buat Link Live</button>
      </div>`;
  }
  const joinSec=`<div class="pt-3 border-t space-y-2" style="border-color:var(--ln)">
      <p class="font-bold text-sm">${isView()?'Ganti ke link live lain':'Buka sebagai penonton'}</p>
      <input id="gJoin" class="inp text-xs" placeholder="Tempel link live (#gist=...) atau ID Gist" onkeydown="if(event.key==='Enter')openGistFromInput()">
      <button type="button" id="gJoinBtn" class="btn w-full text-xs" onclick="openGistFromInput()">Buka tampilan live</button>
    </div>`;
  modal('Mode Penonton Live',topSec+joinSec);
  if(connected&&!isView())updateGistModalStatus();
}
async function checkViewerHash(){
  const h=location.hash||'',q=location.search||'',both=h+q;
  if(/[#?&]gist=/i.test(both)){
    const src=/gist=/i.test(h)?h:q;
    try{
      return await loadGistViewer(src,{allowCache:true,isPreview:false});
    }catch(e){
      toast(e.message||'Link live GitHub Gist tidak valid atau gagal dimuat',3500);
      return false;
    }
  }
  if(/[#?&]lihat=/i.test(both)){
    toast('Link pantau manual sudah tidak didukung. Minta link live GitHub Gist dari pengelola.',4000);
    try{history.replaceState(null,'',location.pathname)}catch(e){}
  }
  return false;
}

// Sistem Hutang (Merah) & Piutang (Biru) dengan Pop-up Jatuh Tempo & Auto-WhatsApp 5 Detik
const WA_DUE_MSG='Sudah jatuh tempo, ayo bayar hutang';
const WA_DUE_SEC=20;
const isYmd=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
function parseYmd(s){
  if(!isYmd(s))return null;
  const [y,m,d]=s.split('-').map(Number);
  return new Date(y,m-1,d,0,0,0,0);
}
function fmtYmd(s){
  const d=parseYmd(s);
  return d?d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-';
}
function fmtYmdLong(s){
  const d=parseYmd(s);
  return d?d.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'-';
}
function diffYmd(fromYmd,toYmd){
  const a=parseYmd(fromYmd),b=parseYmd(toYmd);
  if(!a||!b)return 0;
  return Math.round((b.getTime()-a.getTime())/86400000);
}
function normWa(raw){
  let d=String(raw||'').replace(/\D/g,'');
  if(!d)return'';
  if(d.startsWith('0'))d='62'+d.slice(1);
  else if(d.startsWith('8'))d='62'+d;
  return d;
}
const waDueUrl=wa=>'https://wa.me/'+encodeURIComponent(wa)+'?text='+encodeURIComponent(WA_DUE_MSG);
const getDebt=id=>(S&&Array.isArray(S.debts))?S.debts.find(x=>x.id===id):null;
const debtRem=d=>!d||d.status==='paid'?0:Math.max(0,cleanZero((+d.amt||0)-(+d.paid||0)));

function migrateDebts(){
  if(!S||typeof S!=='object')return;
  if(!Array.isArray(S.debts))S.debts=[];
  let maxId=0;
  const td=dayKey(Date.now()+(S.off||0));
  const clean=[];
  for(let i=0;i<S.debts.length;i++){
    const x=S.debts[i];
    if(!x||typeof x!=='object')continue;
    const type=x.type==='piutang'?'piutang':'hutang';
    const amt=+x.amt;
    if(!(amt>0)||!isFinite(amt))continue;
    let id=parseInt(x.id,10);
    if(!(id>0)||clean.some(c=>c.id===id))id=maxId+1;
    if(id>maxId)maxId=id;
    const paid=Math.max(0,Math.min(amt,+x.paid||0));
    const status=(x.status==='paid'||amt-paid<=1e-9)?'paid':'open';
    const date=isYmd(x.date)?x.date:td;
    const due=isYmd(x.due)?x.due:date;
    const wa=type==='piutang'?normWa(x.wa||''):'';
    clean.push({
      id,type,
      name:String(x.name||'Tanpa nama').trim()||'Tanpa nama',
      amt,paid:status==='paid'?amt:paid,
      date,due,wa,
      note:String(x.note||'').trim(),
      status,
      paidAt:status==='paid'?(+x.paidAt||0):0,
      ackDate:isYmd(x.ackDate)?x.ackDate:''
    });
  }
  S.debts=clean;
  S.ndid=Math.max(parseInt(S.ndid,10)||1,maxId+1);
}

function getDueDebts(includeAck=false){
  if(isView()||!S||!Array.isArray(S.debts))return[];
  const td=dayKey(vnow());
  const prio=d=>d.type==='hutang'?0:(d.wa?2:1);
  return S.debts.filter(d=>d.status!=='paid'&&debtRem(d)>1e-9&&isYmd(d.due)&&d.due<=td&&(includeAck||d.ackDate!==td))
    .sort((a,b)=>(prio(a)-prio(b))||a.due.localeCompare(b.due)||(a.id-b.id));
}

function debtDueBadge(d){
  if(d.status==='paid')return`<span class="pill" style="background:rgba(52,211,153,.14);color:var(--ok)">Lunas</span>`;
  const td=dayKey(vnow()),df=diffYmd(td,d.due);
  if(df<0)return`<span class="pill" style="background:var(--bad-bg);color:var(--bad)">Terlambat ${Math.abs(df)} hari</span>`;
  if(df===0)return`<span class="pill" style="background:rgba(251,191,36,.18);color:var(--am)">Jatuh tempo hari ini</span>`;
  if(df<=3)return`<span class="pill" style="background:rgba(251,191,36,.12);color:var(--am)">${df} hari lagi</span>`;
  return`<span class="pill" style="background:var(--card);color:var(--mu)">${df} hari lagi</span>`;
}

function openDebts(tab,editId){
  if(isView())return;
  if(tab)ui.debtTab=tab;
  let d=$('debtM');
  if(!d){
    d=document.createElement('div');
    d.id='debtM';
    d.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center';
    d.style.background='rgba(5,15,20,.68)';
    d.innerHTML=`<div class="card aip sheet-card flex flex-col w-full sm:max-w-lg p-5">
      <div class="flex items-center justify-between gap-2 pb-3 mb-3" style="border-bottom:1px solid var(--ln)">
        <div class="flex items-center gap-2">
          <span style="color:var(--pri)">${ic('ledger',20)}</span>
          <div>
            <p class="font-extrabold leading-tight"><span style="color:var(--bad)">Hutang</span> &amp; <span style="color:var(--info)">Piutang</span></p>
            <p class="text-[11px] mu">Catatan pribadi · tidak tampil di Mode Penonton</p>
          </div>
        </div>
        <button type="button" class="btn ib" onclick="closeDebts()" aria-label="Tutup">${ic('x')}</button>
      </div>
      <div id="debtB" class="space-y-3"></div>
    </div>`;
    document.body.appendChild(d);
  }
  if(editId!=null){
    const item=getDebt(editId);
    if(item){renderDebtForm(item.type,item.id);return}
  }
  renderDebtsList();
}
function closeDebts(){
  const d=$('debtM');if(d)d.remove();
  ui.debtView='list';ui.debtEditId=null;
}
function setDebtTab(tab){ui.debtTab=tab;renderDebtsList()}
function markDebtAck(id){
  const d=getDebt(id);if(!d)return;
  d.ackDate=dayKey(vnow());save();
}

function renderDebtsList(){
  const b=$('debtB');if(!b)return;
  ui.debtView='list';ui.debtEditId=null;
  const ds=Array.isArray(S.debts)?S.debts:[];
  const openH=ds.filter(d=>d.status!=='paid'&&d.type==='hutang');
  const openP=ds.filter(d=>d.status!=='paid'&&d.type==='piutang');
  const paidAll=ds.filter(d=>d.status==='paid');
  const totH=openH.reduce((a,d)=>a+debtRem(d),0);
  const totP=openP.reduce((a,d)=>a+debtRem(d),0);
  const dueAll=getDueDebts(true);
  const td=dayKey(vnow());

  const tab=ui.debtTab||'all';
  let list=[];
  if(tab==='paid')list=paidAll.slice().sort((a,b)=>(b.paidAt||0)-(a.paidAt||0)||(b.id-a.id));
  else if(tab==='hutang')list=openH.slice().sort((a,b)=>a.due.localeCompare(b.due)||(a.id-b.id));
  else if(tab==='piutang')list=openP.slice().sort((a,b)=>a.due.localeCompare(b.due)||(a.id-b.id));
  else list=[...openH,...openP].sort((a,b)=>a.due.localeCompare(b.due)||(a.id-b.id));

  const dueBanner=dueAll.length
    ?`<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl text-xs" style="background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.4)">
        <span class="flex items-center gap-1.5 min-w-0" style="color:var(--am)">${ic('alert',15)}<span><b>${dueAll.length}</b> catatan sudah jatuh tempo</span></span>
        <button type="button" class="btn text-[11px] whitespace-nowrap" style="padding:.28rem .58rem;border-color:rgba(251,191,36,.5);color:var(--am)" onclick="checkDueAlerts({forceOpen:true,includeAck:true})">Lihat pop-up</button>
      </div>`:'';

  const cardsHtml=list.length?list.map(d=>{
    const isH=d.type==='hutang',paid=d.status==='paid',rem=debtRem(d),hasPart=!paid&&d.paid>1e-9;
    const col=isH?'var(--bad)':'var(--info)';
    const bg=isH?'var(--bad-bg)':'var(--info-bg)';
    const overdue=!paid&&d.due<=td;
    const pc=d.amt>0?Math.min(100,d.paid/d.amt*100):0;
    const waRow=!isH?(d.wa
      ?`<p class="text-[11px] mu mt-1.5 flex items-center gap-1.5"><span style="color:var(--info)">${ic('phone',12)}</span><span class="num">+${esc(d.wa)}</span></p>`
      :(!paid?`<p class="text-[11px] mu mt-1.5">Nomor WhatsApp belum diisi</p>`:'')):'';
    const actRow=paid
      ?`<div class="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t text-[11px]" style="border-color:var(--ln)">
          <span class="mu">${d.paidAt?'Lunas '+shortDate(d.paidAt):'Sudah lunas'}</span>
          <div class="flex gap-1.5">
            <button type="button" class="btn text-[11px]" style="padding:.28rem .55rem" onclick="reopenDebt(${d.id})">Buka lagi</button>
            <button type="button" class="btn db-btn-h text-[11px]" style="padding:.28rem .55rem" onclick="renderDebtDel(${d.id})">Hapus</button>
          </div>
        </div>`
      :`<div class="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t" style="border-color:var(--ln)">
          ${!isH&&d.wa?`<a href="${waDueUrl(d.wa)}" class="btn db-btn-p text-[11px] flex items-center gap-1" style="padding:.3rem .6rem;text-decoration:none" onclick="markDebtAck(${d.id})">${ic('phone',12)}<span>Tagih WA</span></a>`:''}
          <button type="button" class="btn db-btn-ok text-[11px]" style="padding:.3rem .6rem" onclick="markDebtPaid(${d.id})">Lunas</button>
          <button type="button" class="btn text-[11px]" style="padding:.3rem .6rem" onclick="renderDebtPay(${d.id})">Cicil</button>
          <button type="button" class="btn text-[11px]" style="padding:.3rem .55rem" onclick="renderDebtForm('${d.type}',${d.id})">Ubah</button>
          <button type="button" class="btn db-btn-h text-[11px]" style="padding:.3rem .55rem" onclick="renderDebtDel(${d.id})">Hapus</button>
        </div>`;
    return `<div class="db-card ${d.type}${paid?' paid':''}">
      <div class="flex items-center justify-between gap-2">
        <span class="pill" style="background:${bg};color:${col}">${isH?'HUTANG':'PIUTANG'}</span>
        ${debtDueBadge(d)}
      </div>
      <div class="flex items-baseline justify-between gap-2 mt-2">
        <p class="font-extrabold text-sm min-w-0 truncate">${esc(d.name)}</p>
        <p class="num text-base whitespace-nowrap" style="color:${paid?'var(--ok)':col}">${rp(paid?d.amt:rem)}</p>
      </div>
      ${hasPart?`<div class="mt-1.5"><div class="pg" style="background:var(--card)"><i style="width:${pc.toFixed(1)}%;background:${col}"></i></div><p class="text-[11px] mu mt-0.5 num">Terbayar ${rp(d.paid)} dari ${rp(d.amt)} (${pc.toFixed(0)}%)</p></div>`:''}
      <div class="grid grid-cols-2 gap-2 mt-2 text-[11px] p-2 rounded-lg" style="background:var(--card)">
        <div><span class="mu block">${isH?'Tgl Hutang':'Tgl Piutang'}</span><b class="num">${esc(fmtYmd(d.date))}</b></div>
        <div><span class="mu block">Jatuh Tempo</span><b class="num" style="color:${overdue?(d.due<td?'var(--bad)':'var(--am)'):'var(--tx)'}">${esc(fmtYmd(d.due))}</b></div>
      </div>
      ${waRow}
      ${d.note?`<p class="text-xs mu mt-1.5">“${esc(d.note)}”</p>`:''}
      ${actRow}
    </div>`;
  }).join(''):`<div class="tile text-center py-6 px-3">
    <p class="text-sm font-bold">${tab==='paid'?'Belum ada riwayat lunas':tab==='hutang'?'Tidak ada hutang aktif':tab==='piutang'?'Tidak ada piutang aktif':'Belum ada catatan aktif'}</p>
    <p class="text-xs mu mt-1">${tab==='all'&&paidAll.length?`Ada ${paidAll.length} catatan di tab Lunas.`:'Tekan tombol merah untuk mencatat Hutang atau biru untuk Piutang.'}</p>
  </div>`;

  b.innerHTML=`
    <div class="grid grid-cols-2 gap-2">
      <div class="db-tile-h">
        <p class="text-[11px] font-bold" style="color:var(--bad)">Total Hutang</p>
        <p class="num text-base sm:text-lg mt-0.5 break-words" style="color:var(--bad)">${rp(totH)}</p>
        <p class="text-[10px] mu mt-0.5">${openH.length} belum lunas</p>
      </div>
      <div class="db-tile-p">
        <p class="text-[11px] font-bold" style="color:var(--info)">Total Piutang</p>
        <p class="num text-base sm:text-lg mt-0.5 break-words" style="color:var(--info)">${rp(totP)}</p>
        <p class="text-[10px] mu mt-0.5">${openP.length} belum lunas</p>
      </div>
    </div>
    ${dueBanner}
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn bad text-xs sm:text-sm" onclick="renderDebtForm('hutang',null)">+ Hutang</button>
      <button type="button" class="btn info text-xs sm:text-sm" onclick="renderDebtForm('piutang',null)">+ Piutang</button>
    </div>
    <div class="db-tabs">
      <button type="button" class="db-tab${tab==='all'?' on':''}" onclick="setDebtTab('all')">Semua (${openH.length+openP.length})</button>
      <button type="button" class="db-tab${tab==='hutang'?' on-h':''}" onclick="setDebtTab('hutang')">Hutang (${openH.length})</button>
      <button type="button" class="db-tab${tab==='piutang'?' on-p':''}" onclick="setDebtTab('piutang')">Piutang (${openP.length})</button>
      <button type="button" class="db-tab${tab==='paid'?' on':''}" onclick="setDebtTab('paid')">Lunas (${paidAll.length})</button>
    </div>
    <div class="space-y-2.5">${cardsHtml}</div>`;
}

function setDebtType(type){
  ui.debtType=type==='piutang'?'piutang':'hutang';
  const isP=ui.debtType==='piutang';
  const bh=$('dbSegH'),bp=$('dbSegP'),ww=$('dbWaWrap'),dlb=$('dbDateLbl'),ni=$('dbName'),sb=$('dbSaveBtn');
  if(bh)bh.className=isP?'':'act-h';
  if(bp)bp.className=isP?'act-p':'';
  if(ww)ww.classList.toggle('hidden',!isP);
  if(dlb)dlb.textContent=isP?'Tanggal Piutang':'Tanggal Hutang';
  if(ni)ni.placeholder=isP?'mis. Andi (yang berhutang ke kamu)':'mis. Budi / Toko (tempat kamu berhutang)';
  if(sb){
    sb.className='btn flex-1 '+(isP?'info':'bad');
    sb.textContent=ui.debtEditId!=null?'Simpan perubahan':(isP?'Simpan Piutang':'Simpan Hutang');
  }
}

function renderDebtForm(type,editId){
  const b=$('debtB');if(!b)return;
  const item=editId!=null?getDebt(editId):null;
  ui.debtView='form';
  ui.debtEditId=item?item.id:null;
  ui.debtType=item?item.type:(type==='piutang'?'piutang':'hutang');
  const td=dayKey(vnow()),dt=item?item.date:td,du=item?item.due:td;
  const isP=ui.debtType==='piutang';
  b.innerHTML=`
    <div class="flex items-center justify-between gap-2">
      <p class="font-extrabold text-sm">${item?'Ubah catatan':'Tambah catatan baru'}</p>
      <button type="button" class="btn text-xs flex items-center gap-1" style="padding:.3rem .6rem" onclick="renderDebtsList()">${ic('back',14)}<span>Kembali</span></button>
    </div>
    <div class="db-seg">
      <button type="button" id="dbSegH" class="${isP?'':'act-h'}" onclick="setDebtType('hutang')">Hutang</button>
      <button type="button" id="dbSegP" class="${isP?'act-p':''}" onclick="setDebtType('piutang')">Piutang</button>
    </div>
    ${fld('dbName','Nama pihak',item?item.name:'','maxlength="60"')}
    ${amtBlock('dbAmt',null)}
    <div class="grid grid-cols-2 gap-2">
      <label class="block text-sm"><span id="dbDateLbl" class="mu">${isP?'Tanggal Piutang':'Tanggal Hutang'}</span><input id="dbDate" type="date" class="inp mt-1 text-xs sm:text-sm" value="${esc(dt)}"></label>
      <label class="block text-sm"><span class="mu">Tanggal Jatuh Tempo</span><input id="dbDue" type="date" class="inp mt-1 text-xs sm:text-sm" value="${esc(du)}"></label>
    </div>
    <div id="dbWaWrap" class="${isP?'':'hidden'}">
      <label class="block text-sm"><span class="mu" style="color:var(--info)">Nomor WhatsApp (khusus Piutang)</span><input id="dbWa" type="tel" inputmode="tel" class="inp mt-1" value="${esc(item&&item.wa?item.wa:'')}" placeholder="081234567890" maxlength="20"></label>
      <p class="text-[11px] mu mt-1">Awalan 08 otomatis diubah ke 628. Saat jatuh tempo, pop-up akan otomatis membuka WhatsApp setelah hitung mundur 20 detik.</p>
    </div>
    ${fld('dbNote','Catatan (opsional)',item?item.note:'','placeholder="mis. pinjam modal, beli barang" maxlength="100"')}
    <p id="dbErr" class="text-sm" style="color:var(--bad)"></p>
    <div class="flex gap-2 pt-1">
      <button type="button" class="btn flex-1" onclick="renderDebtsList()">Batal</button>
      <button type="button" id="dbSaveBtn" class="btn flex-1 ${isP?'info':'bad'}" onclick="saveDebtForm()">${item?'Simpan perubahan':(isP?'Simpan Piutang':'Simpan Hutang')}</button>
    </div>`;
  setDebtType(ui.debtType);
  if(item){
    const ae=$('dbAmt');
    if(ae){
      const raw=isRound()?String(Math.round(item.amt)):String(item.amt).replace('.',',');
      ae.value=dots(raw);
    }
  }
  focusSoon('dbName');
}

function saveDebtForm(){
  const err=$('dbErr');if(err)err.textContent='';
  const type=ui.debtType==='piutang'?'piutang':'hutang';
  const name=($('dbName').value||'').trim();
  if(!name){err.textContent='Nama pihak wajib diisi.';return}
  const amt=numOf('dbAmt');
  if(!(amt>0)||!isFinite(amt)){err.textContent='Masukkan jumlah lebih dari 0.';return}
  const date=$('dbDate').value,due=$('dbDue').value;
  if(!isYmd(date)){err.textContent='Tanggal hutang/piutang wajib diisi.';return}
  if(!isYmd(due)){err.textContent='Tanggal jatuh tempo wajib diisi.';return}
  let wa='';
  if(type==='piutang'){
    const rawWa=($('dbWa').value||'').trim();
    if(rawWa){
      wa=normWa(rawWa);
      if(wa.length<9||wa.length>15){err.textContent='Nomor WhatsApp tidak valid (gunakan 9–15 digit).';return}
    }
  }
  const note=($('dbNote').value||'').trim();
  const td=dayKey(vnow());
  let saved=null,shouldAlert=false;
  if(ui.debtEditId!=null){
    const item=getDebt(ui.debtEditId);
    if(!item){renderDebtsList();return}
    if(amt<item.paid-1e-9&&item.status!=='paid'){err.textContent=`Jumlah tidak boleh kurang dari yang sudah dicicil (${rp(item.paid)}).`;return}
    const resetAck=item.due!==due||item.type!==type||item.wa!==wa;
    item.type=type;item.name=name;item.amt=amt;item.date=date;item.due=due;item.wa=wa;item.note=note;
    if(item.status==='paid'){item.paid=amt}
    else if(amt-item.paid<=1e-9){item.paid=amt;item.status='paid';item.paidAt=vnow()}
    if(resetAck)item.ackDate='';
    saved=item;
    shouldAlert=item.status!=='paid'&&item.due<=td&&item.ackDate!==td;
    toast('Perubahan disimpan');
  }else{
    if(!Array.isArray(S.debts))S.debts=[];
    const id=S.ndid=(parseInt(S.ndid,10)||1)+1,recId=id-1;
    saved={id:recId,type,name,amt,paid:0,date,due,wa,note,status:'open',paidAt:0,ackDate:''};
    S.debts.push(saved);
    shouldAlert=saved.due<=td;
    toast(type==='piutang'?'Piutang ditambahkan':'Hutang ditambahkan');
  }
  if(ui.debtTab!=='all'&&ui.debtTab!==type)ui.debtTab='all';
  save();
  renderDebtsList();
  if(shouldAlert&&saved)checkDueAlerts({forceOpen:true,firstId:saved.id});
}

function renderDebtPay(id){
  const d=getDebt(id),b=$('debtB');if(!d||!b)return;
  ui.debtView='pay';
  const rem=debtRem(d),isH=d.type==='hutang',col=isH?'var(--bad)':'var(--info)';
  b.innerHTML=`
    <div class="flex items-center justify-between gap-2">
      <p class="font-extrabold text-sm">Catat cicilan ${isH?'hutang':'piutang'}</p>
      <button type="button" class="btn text-xs flex items-center gap-1" style="padding:.3rem .6rem" onclick="renderDebtsList()">${ic('back',14)}<span>Kembali</span></button>
    </div>
    <div class="tile text-sm space-y-1">
      <p class="flex justify-between gap-2"><span class="mu">Nama</span><b>${esc(d.name)}</b></p>
      <p class="flex justify-between gap-2"><span class="mu">Total</span><span class="num">${rp(d.amt)}</span></p>
      <p class="flex justify-between gap-2"><span class="mu">Sudah dibayar</span><span class="num" style="color:var(--ok)">${rp(d.paid)}</span></p>
      <p class="flex justify-between gap-2 pt-1.5 mt-1 border-t font-extrabold" style="border-color:var(--ln)"><span>Sisa</span><span class="num" style="color:${col}">${rp(rem)}</span></p>
    </div>
    ${amtBlock('dbPayAmt',rem)}
    <p id="dbErr" class="text-sm" style="color:var(--bad)"></p>
    <div class="flex gap-2">
      <button type="button" class="btn flex-1" onclick="renderDebtsList()">Batal</button>
      <button type="button" class="btn flex-1 ${isH?'bad':'info'}" onclick="saveDebtPay(${d.id})">Simpan bayar</button>
    </div>`;
  focusSoon('dbPayAmt');
}

function saveDebtPay(id){
  const d=getDebt(id),err=$('dbErr');if(!d)return;
  const rem=debtRem(d);
  const a=snapAmt(numOf('dbPayAmt'),rem,isAllPicked('dbPayAmt'));
  if(!(a>0)||!isFinite(a)){if(err)err.textContent='Masukkan jumlah lebih dari 0.';return}
  if(a>rem+1e-9){if(err)err.textContent='Melebihi sisa tagihan.';return}
  d.paid=Math.min(d.amt,(d.paid||0)+a);
  if(d.amt-d.paid<=1e-9){d.paid=d.amt;d.status='paid';d.paidAt=vnow();toast((d.type==='hutang'?'Hutang ':'Piutang ')+d.name+' lunas!')}
  else toast('Cicilan dicatat');
  save();renderDebtsList();
}

function markDebtPaid(id,fromAlert=false){
  const d=getDebt(id);if(!d)return;
  d.paid=d.amt;d.status='paid';d.paidAt=vnow();d.ackDate=dayKey(vnow());
  save();
  toast((d.type==='hutang'?'Hutang ':'Piutang ')+d.name+' ditandai lunas');
  if($('debtM')&&ui.debtView==='list')renderDebtsList();
  if(fromAlert)nextDebtAlert();
}

function reopenDebt(id){
  const d=getDebt(id);if(!d)return;
  d.status='open';d.paid=0;d.paidAt=0;d.ackDate='';
  save();
  toast('Catatan dibuka kembali');
  renderDebtsList();
  if(d.due<=dayKey(vnow()))checkDueAlerts({forceOpen:true,firstId:d.id});
}

function renderDebtDel(id){
  const d=getDebt(id),b=$('debtB');if(!d||!b)return;
  ui.debtView='del';
  const isH=d.type==='hutang';
  b.innerHTML=`
    <p class="font-extrabold text-base">Hapus catatan ${isH?'hutang':'piutang'}?</p>
    <p class="text-sm mu">${isH?'Hutang':'Piutang'} atas nama <b style="color:var(--tx)">${esc(d.name)}</b> sebesar <b class="num" style="color:${isH?'var(--bad)':'var(--info)'}">${rp(d.amt)}</b> (jatuh tempo ${esc(fmtYmd(d.due))}) akan dihapus permanen.</p>
    <div class="flex gap-2 pt-2">
      <button type="button" class="btn flex-1" onclick="renderDebtsList()">Batal</button>
      <button type="button" class="btn bad flex-1" onclick="delDebt(${d.id})">Ya, hapus</button>
    </div>`;
}

function delDebt(id){
  if(!Array.isArray(S.debts))return;
  S.debts=S.debts.filter(x=>x.id!==id);
  save();toast('Catatan dihapus');renderDebtsList();
}

function stopDebtTimer(){
  clearInterval(ui.daTimer);
  ui.daTimer=null;
}

function closeDebtAlert(){
  stopDebtTimer();
  ui.daQ=[];ui.daIdx=0;ui.daCurId=null;ui.daEndAt=0;ui.daCanceled=false;
  const el=$('debtAlert');if(el)el.remove();
}

function checkDueAlerts(opts={}){
  if(isView()||isPrinting())return false;
  if($('debtAlert')&&!opts.forceOpen)return false;
  if(!opts.forceOpen){
    const mOpen=$('modal')&&!$('modal').classList.contains('hidden');
    if(mOpen||$('ai')||$('mg')||$('cg')||$('gh')||$('debtM'))return false;
  }
  const list=getDueDebts(!!opts.includeAck);
  if(opts.firstId!=null){
    const fd=getDebt(opts.firstId);
    const td=dayKey(vnow());
    if(fd&&fd.status!=='paid'&&debtRem(fd)>1e-9&&fd.due<=td){
      const rest=list.filter(x=>x.id!==fd.id);
      list.length=0;list.push(fd,...rest);
    }
  }
  if(!list.length)return false;
  stopDebtTimer();
  ui.daQ=list.map(x=>x.id);
  ui.daIdx=0;
  showCurrentDebtAlert();
  return true;
}

function nextDebtAlert(){
  stopDebtTimer();
  ui.daIdx++;
  while(ui.daIdx<ui.daQ.length){
    const d=getDebt(ui.daQ[ui.daIdx]);
    if(d&&d.status!=='paid'&&debtRem(d)>1e-9)return showCurrentDebtAlert();
    ui.daIdx++;
  }
  closeDebtAlert();
}

function dismissDebtAlert(){
  stopDebtTimer();
  const d=getDebt(ui.daCurId);
  if(d){
    d.ackDate=dayKey(vnow());
    save();
    if($('debtM')&&ui.debtView==='list')renderDebtsList();
  }
  nextDebtAlert();
}

function editDebtWaFromAlert(id){
  stopDebtTimer();
  const d=getDebt(id);
  if(d){d.ackDate=dayKey(vnow());save()}
  closeDebtAlert();
  openDebts('piutang',id);
  focusSoon('dbWa');
}

function onManualDebtWa(id){
  stopDebtTimer();
  const d=getDebt(id);
  if(d){
    d.ackDate=dayKey(vnow());
    save();
    if($('debtM')&&ui.debtView==='list')renderDebtsList();
  }
}

function fireDebtWaRedirect(id){
  if(isView()||ui.daCurId!==id||!$('debtAlert'))return;
  const d=getDebt(id);
  if(!d||!d.wa||d.status==='paid')return;
  d.ackDate=dayKey(vnow());
  save();
  if($('debtM')&&ui.debtView==='list')renderDebtsList();
  const numEl=$('daNum'),ringEl=$('daRing'),txtEl=$('daTimerTxt'),cBtn=$('daCancelBtn');
  if(numEl)numEl.textContent='0';
  if(ringEl)ringEl.setAttribute('stroke-dashoffset',(2*Math.PI*32).toFixed(2));
  if(txtEl)txtEl.textContent='Membuka WhatsApp… Jika tidak terbuka otomatis, tekan tombol biru di bawah.';
  if(cBtn)cBtn.classList.add('hidden');
  try{window.location.href=waDueUrl(d.wa)}catch(e){}
}

function startDebtWaTimer(d){
  stopDebtTimer();
  const C=2*Math.PI*32;
  ui.daCanceled=false;
  ui.daEndAt=Date.now()+WA_DUE_SEC*1000;
  const cBtn=$('daCancelBtn');
  if(cBtn){
    cBtn.classList.remove('hidden');
    cBtn.textContent='Batalkan Timer';
    cBtn.setAttribute('onclick','cancelDebtWaTimer()');
  }
  const update=()=>{
    if(isView()||!$('debtAlert')||ui.daCurId!==d.id||ui.daCanceled){stopDebtTimer();return}
    const rem=Math.max(0,ui.daEndAt-Date.now());
    const sec=Math.ceil(rem/1000);
    const prog=1-(rem/(WA_DUE_SEC*1000));
    const numEl=$('daNum'),ringEl=$('daRing'),txtEl=$('daTimerTxt');
    if(numEl)numEl.textContent=String(sec);
    if(ringEl)ringEl.setAttribute('stroke-dashoffset',(prog*C).toFixed(2));
    if(txtEl&&sec>0)txtEl.textContent=`Otomatis masuk ke WhatsApp dalam ${sec} detik…`;
    if(rem<=0&&!document.hidden){
      stopDebtTimer();
      fireDebtWaRedirect(d.id);
    }
  };
  update();
  ui.daTimer=setInterval(update,100);
}

function cancelDebtWaTimer(){
  stopDebtTimer();
  ui.daCanceled=true;
  const txtEl=$('daTimerTxt'),cBtn=$('daCancelBtn');
  if(txtEl)txtEl.textContent='Timer dibatalkan. Kamu tetap bisa membuka WhatsApp lewat tombol di bawah.';
  if(cBtn){
    cBtn.textContent='Mulai Ulang 20d';
    cBtn.setAttribute('onclick','restartDebtWaTimer()');
  }
}

function restartDebtWaTimer(){
  const d=getDebt(ui.daCurId);
  if(!d||!d.wa)return;
  startDebtWaTimer(d);
}

function showCurrentDebtAlert(){
  stopDebtTimer();
  const d=getDebt(ui.daQ[ui.daIdx]);
  if(!d||d.status==='paid'){nextDebtAlert();return}
  ui.daCurId=d.id;
  ui.daCanceled=false;
  const isH=d.type==='hutang',rem=debtRem(d),td=dayKey(vnow()),late=Math.max(0,-diffYmd(td,d.due));
  const col=isH?'var(--bad)':'var(--info)';
  const bg=isH?'var(--bad-bg)':'var(--info-bg)';
  const bd=isH?'var(--bad-bd)':'var(--info-bd)';
  const dueTxt=late>0?`Terlambat ${late} hari`:'Jatuh tempo hari ini';
  const stepTxt=ui.daQ.length>1?`<span class="pill num" style="background:var(--card);color:var(--mu)">${ui.daIdx+1}/${ui.daQ.length}</span>`:'';
  const C=(2*Math.PI*32).toFixed(2);

  let bodyExtra='',btns='';
  if(isH){
    btns=`<button type="button" class="btn ok w-full text-sm" onclick="markDebtPaid(${d.id},true)">Tandai Sudah Lunas</button>
      <button type="button" class="btn w-full text-sm" onclick="dismissDebtAlert()">Tutup (ingatkan besok)</button>`;
  }else if(d.wa){
    bodyExtra=`<div class="db-wa-box space-y-2">
        <div class="db-cd-wrap">
          <svg viewBox="0 0 76 76" style="width:78px;height:78px;transform:rotate(-90deg)" aria-hidden="true">
            <circle cx="38" cy="38" r="32" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/>
            <circle id="daRing" cx="38" cy="38" r="32" fill="none" stroke="var(--info)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/>
          </svg>
          <span id="daNum" class="db-cd-num">${WA_DUE_SEC}</span>
        </div>
        <p id="daTimerTxt" class="text-xs font-bold" style="color:var(--info)">Otomatis masuk ke WhatsApp dalam ${WA_DUE_SEC} detik…</p>
        <p class="text-[11px] mu">Pesan otomatis: <b style="color:var(--tx)">“${esc(WA_DUE_MSG)}”</b></p>
      </div>`;
    btns=`<a id="daWaLink" href="${waDueUrl(d.wa)}" class="btn info w-full text-sm flex items-center justify-center gap-2" style="text-decoration:none" onclick="onManualDebtWa(${d.id})">${ic('phone',15)}<span>Buka WhatsApp Sekarang</span></a>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" id="daCancelBtn" class="btn text-xs" onclick="cancelDebtWaTimer()">Batalkan Timer</button>
        <button type="button" class="btn db-btn-ok text-xs" onclick="markDebtPaid(${d.id},true)">Tandai Lunas</button>
      </div>
      <button type="button" class="btn w-full text-xs mu" onclick="dismissDebtAlert()">Lewati / Tutup</button>`;
  }else{
    bodyExtra=`<div class="tile text-xs mu">Nomor WhatsApp belum diisi pada piutang ini, sehingga tidak dapat masuk ke WhatsApp secara otomatis.</div>`;
    btns=`<button type="button" class="btn info w-full text-sm" onclick="editDebtWaFromAlert(${d.id})">Isi Nomor WhatsApp</button>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="btn db-btn-ok text-xs" onclick="markDebtPaid(${d.id},true)">Tandai Lunas</button>
        <button type="button" class="btn text-xs" onclick="dismissDebtAlert()">Tutup</button>
      </div>`;
  }

  let el=$('debtAlert');
  if(!el){
    el=document.createElement('div');
    el.id='debtAlert';
    el.className='fixed inset-0 flex items-center justify-center fade';
    el.style.cssText='z-index:58;background:rgba(5,10,16,.78)';
    document.body.appendChild(el);
  }
  el.innerHTML=`<div class="card modal-card space-y-3" style="border-top:4px solid ${col}">
    <div class="flex items-center justify-between gap-2">
      <span class="pill flex items-center gap-1.5" style="background:${bg};color:${col};border:1px solid ${bd}">${ic('alert',12)}<span>${isH?'HUTANG JATUH TEMPO':'PIUTANG JATUH TEMPO'}</span></span>
      ${stepTxt}
    </div>
    <div>
      <h3 class="font-extrabold text-lg leading-snug" style="color:${col}">${isH?'Segera lunasi hutang!':'Waktunya menagih hutang!'}</h3>
      <p class="text-xs mu mt-0.5">${isH?'Catatan hutang ini sudah memasuki jatuh tempo.':'Catatan piutang ini sudah memasuki jatuh tempo.'}</p>
    </div>
    <div class="tile text-sm space-y-1.5" style="border:1px solid ${bd}">
      <p class="flex justify-between gap-2"><span class="mu">Nama</span><b class="text-right">${esc(d.name)}</b></p>
      <p class="flex justify-between gap-2"><span class="mu">${d.paid>1e-9?'Sisa':'Jumlah'}</span><b class="num text-base" style="color:${col}">${rp(rem)}</b></p>
      <p class="flex justify-between gap-2"><span class="mu">${isH?'Tanggal Hutang':'Tanggal Piutang'}</span><span class="num">${esc(fmtYmdLong(d.date))}</span></p>
      <p class="flex justify-between gap-2"><span class="mu">Jatuh Tempo</span><b class="num" style="color:${late>0?'var(--bad)':'var(--am)'}">${esc(fmtYmdLong(d.due))}</b></p>
      <p class="flex justify-between gap-2"><span class="mu">Status</span><b style="color:${late>0?'var(--bad)':'var(--am)'}">${dueTxt}</b></p>
      ${!isH&&d.wa?`<p class="flex justify-between gap-2"><span class="mu">WhatsApp</span><b class="num" style="color:var(--info)">+${esc(d.wa)}</b></p>`:''}
      ${d.note?`<p class="flex justify-between gap-2"><span class="mu">Catatan</span><span class="text-right">“${esc(d.note)}”</span></p>`:''}
    </div>
    ${bodyExtra}
    <div class="space-y-2 pt-1">${btns}</div>
  </div>`;

  if(!isH&&d.wa)startDebtWaTimer(d);
}

function syncDeviceMode(){
  const r=document.documentElement;
  if(!r)return;
  const vw=window.innerWidth||r.clientWidth||360;
  const sw=Math.min(screen.width||vw,screen.height||vw);
  const coarse=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
  const noHover=!!(window.matchMedia&&window.matchMedia('(hover:none)').matches);
  const hasTouch=coarse||noHover||(navigator.maxTouchPoints||0)>0;
  const uaMob=/Android|iPhone|iPod|Mobile/i.test(navigator.userAgent||'');
  const isPhoneDesktop=hasTouch&&vw>=760&&((sw>0&&sw<=540)||(sw>0&&vw/sw>=1.55)||(uaMob&&(coarse||noHover)));
  const mode=isPhoneDesktop?'touch-desktop':vw<768?'mobile':vw<1024?'tablet':'desktop';
  if(r.getAttribute('data-device')!==mode)r.setAttribute('data-device',mode);
}
let _devRaf=0;
function scheduleDeviceMode(){
  if(_devRaf)return;
  _devRaf=requestAnimationFrame(()=>{_devRaf=0;syncDeviceMode();if(ui.dg&&!ui.dg.lobby&&!ui.dg.over)renderDomino()});
}

function tick(){
  const curCycleKey=reportCycleKey(),curRepKey=defaultReportMonthKey();
  if(!ui.repCycleKey){
    ui.repCycleKey=curCycleKey;
  }else if(ui.repCycleKey!==curCycleKey){
    ui.repCycleKey=curCycleKey;
    PF.lastReportRefresh=Date.now();savePF();
    if(isView()&&ui.viewGistId&&!isPrinting()){
      refreshGistViewer(false);
    }else if(!isView()){
      if(catchUp()&&!isPrinting())render();
      if(GC&&GC.token&&GC.gistId&&GC.auto)syncToGist({force:false,quiet:true});
    }
    if(ui.repPid!=null&&!isPrinting()){
      openReport(ui.repPid,ui.repDef?undefined:ui.repSelKey);
    }
  }else if(ui.repPid!=null&&ui.repDef&&ui.repLastKey&&ui.repLastKey!==curRepKey&&!isPrinting()){
    openReport(ui.repPid);
  }
  if(isView()||isPrinting())return;
  if(catchUp())render();
  const curDay=dayKey(vnow());
  if(!ui.debtLastDay)ui.debtLastDay=curDay;
  else if(ui.debtLastDay!==curDay){ui.debtLastDay=curDay;if(evalAllBadges({silent:true}).length)render();checkDueAlerts();}
  let d=Math.max(0,nextB(vnow())-vnow());
  const dd=Math.floor(d/864e5);d%=864e5;
  $('dCd').textContent=(dd?dd+' hari ':'')+p2(Math.floor(d/36e5))+':'+p2(Math.floor(d%36e5/6e4))+':'+p2(Math.floor(d%6e4/1e3));
}
syncDeviceMode();load();document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ic(e.dataset.i,+e.dataset.s||18));applyTheme();updateCurBtn();catchUp();evalAllBadges({silent:true,backfill:false});save();render();enterTab(1);tick();if(!checkMabarHash())checkViewerHash().then(v=>{if(!v)setTimeout(()=>checkDueAlerts(),350)});
setTimeout(()=>autoSyncFxRates(false),900);
setInterval(tick,1000);
window.addEventListener('resize',scheduleDeviceMode,{passive:true});
window.addEventListener('orientationchange',scheduleDeviceMode,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleDeviceMode,{passive:true});
window.addEventListener('hashchange',()=>{if(!checkMabarHash())checkViewerHash()});
window.addEventListener('beforeprint',()=>{
  const a=$('printArea');
  if(ui.printPids&&ui.printPids.length&&(!a||!a.innerHTML.trim()))fillPrintArea(ui.printPids,ui.printYm,ui.printSplit);
});
window.addEventListener('online',()=>{
  autoSyncFxRates(false);
  if(isView()&&ui.viewGistId)refreshGistViewer(false);
  else if(GC&&GC.token&&GC.gistId&&(GC.pending||GC.auto))syncToGist({force:false,quiet:true});
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(ui.mgrUnlocked){ui.mgrUnlocked=false;if(ui.v===4)enterTab(1)}}
  else if(isView()&&ui.viewGistId){tick();if(Date.now()-(ui.viewCheckedAt||0)>15000)refreshGistViewer(false)}
  else{tick();if(evalAllBadges().length)render();if(GC&&GC.token&&GC.gistId&&GC.pending)syncToGist({force:false,quiet:true});checkDueAlerts()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('debtAlert'))dismissDebtAlert();else if($('debtM'))closeDebts();else if($('cg'))closeChess();else if($('gh'))closeGames();else if($('tetG'))closeTetris();else if($('ug'))closeUno();else if($('dg'))closeDomino();else if($('fg'))closeFinGame();else if($('mg'))closeMath();else if($('ai'))closeAI();else if(!$('modal').classList.contains('hidden'))closeM()}});


if('serviceWorker' in navigator&&/^https?:$/i.test(location.protocol)){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})});
}
window.addEventListener('message',(e)=>{
  const d=e&&e.data;
  if(!d||d.type!=='CHESS_REWARD')return;
  recordGameStat('chess',!!d.won,d.acc||0);
  if(isView()||!S.pk.length)return;
  closeChess();
  setTimeout(()=>offerGameReward('Catur (vs Stockfish)',d.bonus,d.detail||'Pertandingan selesai'),60);
});

/* ===== PERMAINAN: Hub Game + Catur Offline Pro AI Live ===== */
IC.chess='<circle cx="12" cy="7" r="3"/><path d="M9.5 12h5M10 12c0 3-2 4-2 7h8c0-3-2-4-2-7M6.5 20h11"/>';
const CHESS_PRO_HTML="<!DOCTYPE html><html lang=\"id\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover\"><title>Catur Offline Pro — AI Live</title><style>:root{--bg:#04070E;--bg-grad:radial-gradient(circle at top,#0C1A38 0%,#050914 55%,#03050A 100%);--panel:#0A1224;--panel-2:#070D1B;--panel-3:#101C36;--border:rgba(96,165,250,.16);--border-strong:rgba(96,165,250,.32);--text:#F1F5F9;--muted:#8B9DB8;--accent:#3B82F6;--accent-hover:#60A5FA;--accent-glow:rgba(59,130,246,.35);--gold:#F5C451;--danger:#EF4444;--sq-light:#DBEAFE;--sq-dark:#254E8A;--sq-last:rgba(96,165,250,.52);--sq-select:rgba(250,204,21,.68);--radius:10px}\nbody.theme-green{--sq-light:#eeeed2;--sq-dark:#769656}\nbody.theme-wood{--sq-light:#f0d9b5;--sq-dark:#b58863}\nbody.theme-blue{--sq-light:#DBEAFE;--sq-dark:#254E8A}\n*,*::before,*::after{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:var(--bg);background-image:var(--bg-grad);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,\"Inter\",\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;user-select:none;-webkit-user-select:none}\n.hidden{display:none!important}\n.confetti-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1500}\n.app-shell{width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden}\n.mobile-top,.mobile-bottom{display:none}\n.workspace{flex:1;min-height:0;display:flex;justify-content:center;align-items:center;gap:18px;padding:12px 18px;max-width:1140px;width:100%;margin:0 auto}\n.board-area{display:flex;align-items:center;justify-content:center;gap:10px;height:100%;min-width:0}\n.eval-bar-v{width:24px;height:100%;max-height:660px;background:#101E3A;border-radius:6px;overflow:hidden;position:relative;display:flex;flex-direction:column;justify-content:flex-end;flex-shrink:0;border:1px solid rgba(0,0,0,.55);box-shadow:inset 0 1px 3px rgba(0,0,0,.4)}\n.eval-fill-v{width:100%;background:linear-gradient(180deg,#fff 0%,#e9e8e3 100%);transition:height .42s cubic-bezier(.22,1,.36,1)}\n.eval-label-v{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:9px;font-weight:800;color:#1c1b19;pointer-events:none}\n.eval-label-v.dark-side{bottom:auto;top:5px;color:#f5f4f0}\n.board-column{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:100%}\n.player-bar{width:100%;height:40px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px;flex-shrink:0}\n.player-left{display:flex;align-items:center;gap:9px;min-width:0}\n.player-icon{width:32px;height:32px;border-radius:8px;background:var(--panel);border:1px solid var(--border-strong);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;box-shadow:0 2px 6px rgba(0,0,0,.25)}\n.player-info{display:flex;flex-direction:column;min-width:0}\n.player-name-row{display:flex;align-items:center;gap:6px}\n.player-name{font-size:13.5px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.acc-pill{font-size:10px;font-weight:800;padding:1px 6px;border-radius:99px;background:rgba(59,130,246,.22);color:#93C5FD;display:none}\n.acc-pill.show{display:inline-block}\n.captured-row{font-size:11.5px;color:var(--muted);line-height:1.1;min-height:13px;display:flex;align-items:center;gap:1px}\n.clock{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:15.5px;font-weight:800;background:var(--panel);color:var(--muted);padding:5px 12px;border-radius:7px;border:1px solid var(--border);min-width:72px;text-align:center;flex-shrink:0;transition:background .2s ease,color .2s ease,box-shadow .2s ease}\n.clock.active{background:#f5f4f0;color:#1c1b19;border-color:#f5f4f0;box-shadow:0 0 14px rgba(255,255,255,.16)}\n.clock.low{background:#c43030;color:#fff;border-color:#ef5353}\n.board-frame{position:relative;border-radius:6px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08);flex-shrink:0;background:var(--sq-dark)}\n.board{width:100%;height:100%;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);touch-action:none;position:relative}\n.sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}\n.sq.light{background:var(--sq-light)}.sq.dark{background:var(--sq-dark)}\n.sq.last-move::before{content:\"\";position:absolute;inset:0;background:var(--sq-last);pointer-events:none}\n.sq.selected::before{content:\"\";position:absolute;inset:0;background:var(--sq-select);pointer-events:none}\n.sq.in-check{background:radial-gradient(circle,#ff5252 0%,#c81e1e 70%,#7a0f0f 100%)!important}\n.sq.king-winner{box-shadow:inset 0 0 0 4px var(--gold),inset 0 0 22px rgba(245,196,81,.85);animation:winPulse 1.3s ease-in-out infinite alternate}\n.sq.king-mated{background:radial-gradient(circle,#ff3b3b 0%,#990f0f 78%,#4d0505 100%)!important;animation:mateShake .45s ease}\n@keyframes winPulse{from{box-shadow:inset 0 0 0 3px var(--gold),inset 0 0 14px rgba(245,196,81,.65)}to{box-shadow:inset 0 0 0 5px #ffe28a,inset 0 0 26px rgba(245,196,81,.95)}}\n@keyframes mateShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}\n.sq.drag-over{box-shadow:inset 0 0 0 4px rgba(255,255,255,.78)}\n.coord-file,.coord-rank{position:absolute;font-size:10px;font-weight:700;pointer-events:none;line-height:1;z-index:2;opacity:.9}\n.coord-rank{top:3px;left:4px}.coord-file{bottom:3px;right:4px}\n.sq.light .coord-file,.sq.light .coord-rank{color:var(--sq-dark)}.sq.dark .coord-file,.sq.dark .coord-rank{color:var(--sq-light)}\n.sq.legal::after{content:\"\";width:28%;height:28%;border-radius:50%;background:rgba(0,0,0,.22);pointer-events:none;z-index:3}\n.sq.legal-capture::after{content:\"\";position:absolute;inset:5%;border-radius:50%;border:5px solid rgba(0,0,0,.22);pointer-events:none;z-index:3}\n.piece{width:88%;height:88%;position:relative;z-index:4;pointer-events:none;display:flex;align-items:center;justify-content:center;transform:rotate(0deg);transition:transform .45s cubic-bezier(.22,1,.36,1),opacity .12s ease;will-change:transform}\n.board.pieces-rotated .piece{transform:rotate(180deg)}\n.piece.hidden-anim{opacity:0!important}\n.piece.just-dropped{animation:pieceSettle .18s cubic-bezier(.22,1,.36,1)}\n@keyframes pieceSettle{0%{transform:scale(1.12)}100%{transform:scale(1)}}\n.board.pieces-rotated .piece.just-dropped{animation:pieceSettleRot .18s cubic-bezier(.22,1,.36,1)}\n@keyframes pieceSettleRot{0%{transform:rotate(180deg) scale(1.12)}100%{transform:rotate(180deg) scale(1)}}\n.piece svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 2.5px rgba(0,0,0,.3))}\n.piece.dragging-src{opacity:.2}\n.anim-layer{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}\n.anim-piece{position:absolute;top:0;left:0;display:flex;align-items:center;justify-content:center;pointer-events:none;will-change:transform}\n.anim-piece svg{width:88%;height:88%;display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.42))}\n.drag-ghost{position:fixed;top:0;left:0;pointer-events:none;z-index:9999;transform:translate(-50%,-50%) scale(1.16);filter:drop-shadow(0 10px 16px rgba(0,0,0,.5));will-change:transform,left,top}\n.drag-ghost.rotated{transform:translate(-50%,-50%) rotate(180deg) scale(1.16)}\n.drag-ghost svg{width:100%;height:100%;display:block}\n.sq-badge{position:absolute;top:2px;right:2px;width:20px;height:20px;border-radius:50%;font-size:10px;font-weight:900;color:#fff;display:flex;align-items:center;justify-content:center;z-index:6;box-shadow:0 2px 6px rgba(0,0,0,.48);pointer-events:none}\n.badge-brilliant{background:#1baca6}.badge-best{background:#3B82F6}.badge-good{background:#96bc4b}.badge-inaccuracy{background:#f0c15c;color:#1f1e1c}.badge-mistake{background:#e58f2a}.badge-blunder{background:#ca3431}\n.arrow-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}\n.side-panel{width:304px;height:100%;max-height:740px;background:var(--panel);border:1px solid var(--border);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;flex-shrink:0;box-shadow:0 12px 32px rgba(0,0,0,.4)}\n.panel-header{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--panel-2);border-bottom:1px solid var(--border)}\n.brand{display:flex;align-items:center;gap:8px}\n.brand-logo{width:30px;height:30px;border-radius:8px;background:rgba(59,130,246,.2);color:var(--accent);display:flex;align-items:center;justify-content:center;font-size:18px}\n.brand-text{display:flex;flex-direction:column;line-height:1.15}.brand-title{font-size:13.5px;font-weight:800}.brand-sub{font-size:10px;font-weight:700;color:var(--accent);letter-spacing:.03em}\n.header-actions{display:flex;align-items:center;gap:6px}\n.pill-btn{height:30px;padding:0 11px;border-radius:7px;border:none;font-size:12px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:4px}\n.pill-btn.primary{background:var(--accent);color:#F8FAFC}.pill-btn.primary:hover{background:var(--accent-hover)}\n.icon-btn{width:30px;height:30px;border-radius:7px;border:1px solid var(--border);background:var(--panel-3);color:var(--text);font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center}\n.icon-btn:hover{background:#101E3A}\n.coach-card{padding:11px 12px;background:linear-gradient(180deg,#0E1A35 0%,#0A1224 100%);border-bottom:1px solid var(--border)}\n.coach-card-top{display:flex;align-items:center;gap:8px;margin-bottom:6px}\n.coach-avatar{width:32px;height:32px;border-radius:50%;background:#101E3A;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;border:2px solid var(--accent)}\n.coach-tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}\n.tag-color{font-size:10px;font-weight:800;padding:2px 7px;border-radius:99px}.tag-color.tag-w{background:#f2f2ef;color:#1c1b19}.tag-color.tag-b{background:#161514;color:#f2f2ef;border:1px solid #555}\n.tag-live{font-size:10px;font-weight:800;padding:2px 7px;border-radius:99px;background:rgba(59,130,246,.22);color:#93C5FD}\n.tag-opening{font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:115px}\n.coach-opening-line{font-size:11px;color:#60A5FA;font-weight:700;margin-bottom:3px}\n.coach-card-text{font-size:12.5px;line-height:1.42;color:var(--text)}\n.speaking-wave{margin-left:auto;display:flex;align-items:flex-end;gap:2px;height:14px;opacity:.22}\n.speaking-wave span{width:3px;height:4px;border-radius:2px;background:var(--accent)}\n.speaking-wave.active{opacity:1}.speaking-wave.active span:nth-child(1){animation:wave .55s infinite alternate}.speaking-wave.active span:nth-child(2){animation:wave .55s .18s infinite alternate}.speaking-wave.active span:nth-child(3){animation:wave .55s .36s infinite alternate}\n@keyframes wave{from{height:4px}to{height:14px}}\n.status-line{padding:7px 12px;font-size:12px;font-weight:700;color:var(--muted);background:var(--panel-2);border-bottom:1px solid var(--border)}\n.move-list-wrap{flex:1;min-height:0;overflow-y:auto;padding:4px 0}\n.move-list{display:flex;flex-direction:column}\n.move-row{display:grid;grid-template-columns:36px 1fr 1fr;align-items:center;font-size:12.5px;padding:3px 10px}\n.move-row:nth-child(even){background:rgba(255,255,255,.025)}\n.move-num{color:var(--muted);font-size:11px}\n.move-cell{padding:4px 7px;border-radius:5px;cursor:pointer;display:flex;align-items:center;gap:4px;font-weight:600}\n.move-cell:hover{background:rgba(255,255,255,.08)}.move-cell.active{background:rgba(59,130,246,.32);color:#fff}\n.mini-tag{font-size:10px;font-weight:900;padding:0 4px;border-radius:3px;color:#fff}\n.review-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:7px 10px;border-top:1px solid var(--border);background:var(--panel-2)}\n.nav-btn{height:30px;border:1px solid var(--border);border-radius:6px;background:var(--panel-3);color:var(--text);cursor:pointer;font-size:12px}\n.nav-btn:hover{background:#152547}\n.action-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:7px 10px 10px;background:var(--panel-2)}\n.act-btn{padding:8px 4px;border:1px solid var(--border);border-radius:7px;background:var(--panel-3);color:var(--text);font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}\n.act-btn:hover{background:#152547}.act-btn.danger:hover{background:rgba(226,85,85,.22);border-color:var(--danger)}\n.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;z-index:1000}\n.modal{width:100%;max-width:430px;background:var(--panel);border:1px solid var(--border-strong);border-radius:14px;padding:18px;box-shadow:0 22px 50px rgba(0,0,0,.65);position:relative;overflow:hidden}\n.modal-sm{max-width:320px;text-align:center}.modal-scroll{max-height:86dvh;overflow-y:auto}\n.modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}\n.modal h3{margin:0;font-size:16px}\n.close-btn{width:30px;height:30px;border-radius:8px;border:none;background:var(--panel-3);color:var(--text);cursor:pointer;font-size:14px}\n.settings-section{border-top:1px solid var(--border);padding-top:13px;margin-top:13px}\n.settings-section:first-of-type{border-top:none;padding-top:0;margin-top:0}\n.settings-section h4{margin:0 0 9px;font-size:13px;color:#93C5FD}\n.form-group{margin-bottom:10px;display:flex;flex-direction:column;gap:5px}\n.form-group label{font-size:12px;color:var(--muted);font-weight:600}\nselect,textarea,input[type=\"range\"]{width:100%;background:var(--panel-2);color:var(--text);border:1px solid var(--border-strong);border-radius:8px;padding:8px 10px;font-size:13px;font-family:inherit}\ntextarea{resize:vertical;font-family:ui-monospace,monospace;font-size:11px}\n.switch-row{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:8px;cursor:pointer}\n.switch-row input[type=\"checkbox\"]{width:18px;height:18px;accent-color:var(--accent)}\n.seg-control{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}\n.seg-control.seg-3{grid-template-columns:repeat(3,1fr)}\n.seg-btn{padding:9px 6px;border-radius:8px;border:1px solid var(--border);background:var(--panel-2);color:var(--muted);font-weight:700;font-size:12px;cursor:pointer}\n.seg-btn.active{background:rgba(59,130,246,.24);border-color:var(--accent);color:#fff}\n.primary-btn{background:linear-gradient(135deg,#2563EB,#3B82F6);color:#F8FAFC;border:none;border-radius:9px;padding:11px 14px;font-weight:800;font-size:13.5px;cursor:pointer;box-shadow:0 4px 14px var(--accent-glow)}\n.primary-btn:hover{background:var(--accent-hover)}\n.secondary-btn{background:var(--panel-3);color:var(--text);border:1px solid var(--border-strong);border-radius:9px;padding:9px 12px;font-weight:700;font-size:12.5px;cursor:pointer}\n.secondary-btn:hover{background:#152547}.full{width:100%}\n.neural-box{background:var(--panel-2);border:1px solid rgba(59,130,246,.38);border-radius:9px;padding:10px;margin-bottom:10px;display:flex;flex-direction:column;gap:8px}\n.neural-top{font-size:12px;color:#DBEAFE;line-height:1.38}\n.progress-track{width:100%;height:7px;border-radius:99px;background:#0D1830;overflow:hidden}\n.progress-fill{height:100%;background:linear-gradient(90deg,var(--accent),#60A5FA);transition:width .25s ease}\n.voice-dual-box{background:var(--panel-2);border:1px solid var(--border);border-radius:9px;padding:9px;margin-bottom:10px;display:flex;flex-direction:column;gap:8px}\n.voice-row{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:6px;font-size:12px}\n.voice-row select{width:auto;padding:5px 7px;font-size:12px}\n.mini-btn{background:var(--panel-3);color:var(--text);border:1px solid var(--border-strong);border-radius:6px;padding:5px 9px;font-size:11px;font-weight:700;cursor:pointer}\n.sfx-list{display:flex;flex-direction:column;gap:5px}\n.sfx-item{display:flex;align-items:center;justify-content:space-between;gap:6px;background:var(--panel-2);border:1px solid var(--border);border-radius:7px;padding:6px 9px;font-size:12px}\n.sfx-actions{display:flex;gap:4px}\n.hint-note{font-size:11.5px;color:var(--muted);line-height:1.42;margin:4px 0 8px}\n.lan-status{padding:8px 10px;border-radius:8px;background:var(--panel-2);border:1px solid var(--border);font-size:12px;font-weight:700;margin-bottom:10px;color:#f0c15c}\n.lan-status.connected{color:#93C5FD;border-color:var(--accent)}\n.promo-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}\n.promo-choice{aspect-ratio:1;border-radius:9px;border:1px solid var(--border-strong);background:var(--panel-2);cursor:pointer;padding:6px}\n.promo-choice:hover{border-color:var(--accent);background:var(--panel-3)}\n.modal-victory{max-width:360px;text-align:center;padding:24px 20px 20px;background:linear-gradient(180deg,#0D1A36 0%,#050A16 100%);border:1px solid rgba(245,196,81,.45);animation:victoryPop .42s cubic-bezier(.22,1,.36,1)}\n@keyframes victoryPop{0%{opacity:0;transform:scale(.84) translateY(18px)}100%{opacity:1;transform:scale(1) translateY(0)}}\n.victory-glow{position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:240px;height:140px;background:radial-gradient(circle,rgba(245,196,81,.32) 0%,transparent 72%);pointer-events:none}\n.victory-emblem{width:68px;height:68px;margin:0 auto 10px;border-radius:50%;background:linear-gradient(135deg,#f7d26a 0%,#d49422 100%);display:flex;align-items:center;justify-content:center;font-size:36px;box-shadow:0 8px 26px rgba(245,196,81,.45);animation:crownFloat 2.2s ease-in-out infinite alternate}\n@keyframes crownFloat{from{transform:translateY(0) scale(1)}to{transform:translateY(-5px) scale(1.04)}}\n.victory-kicker{font-size:11px;font-weight:900;letter-spacing:.16em;color:var(--gold);margin-bottom:4px}\n.victory-title{font-size:22px!important;font-weight:900;margin:0 0 6px!important}\n.gameover-desc{color:var(--muted);font-size:13px;margin:0 0 16px;line-height:1.4}\n.victory-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:rgba(0,0,0,.25);border:1px solid var(--border);border-radius:10px;padding:10px 8px;margin-bottom:16px}\n.v-stat{display:flex;flex-direction:column;gap:2px}.v-stat-label{font-size:10.5px;color:var(--muted)}.v-stat-val{font-size:15px;font-weight:800;color:var(--text)}\n.gameover-actions{display:grid;grid-template-columns:1.2fr 1fr;gap:8px}\n.toast{position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:#071022;color:#fff;border:1px solid var(--accent);padding:9px 16px;border-radius:99px;font-size:12.5px;font-weight:700;z-index:2000;box-shadow:0 8px 24px rgba(0,0,0,.55);max-width:90vw;text-align:center}\n@media (max-width:820px){\n  .side-panel,.eval-bar-v{display:none}\n  .mobile-top{display:flex;flex-direction:column;background:var(--panel);border-bottom:1px solid var(--border);flex-shrink:0}\n  .coach-strip{display:flex;align-items:center;gap:9px;padding:7px 11px}\n  .coach-meta{flex:1;min-width:0}\n  .coach-text{font-size:12px;line-height:1.32;color:var(--text);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px}\n  .eval-bar-h{height:13px;width:100%;background:#101E3A;position:relative;overflow:hidden}\n  .eval-fill-h{height:100%;background:#f5f4f0;transition:width .42s cubic-bezier(.22,1,.36,1)}\n  .eval-label-h{position:absolute;left:7px;top:50%;transform:translateY(-50%);font-size:9px;font-weight:800;color:#1c1b19;text-shadow:0 0 3px rgba(255,255,255,.8)}\n  .move-ticker{height:25px;display:flex;align-items:center;gap:6px;overflow-x:auto;padding:0 10px;background:var(--panel-2);font-size:11.5px;color:var(--muted);scrollbar-width:none}\n  .move-ticker::-webkit-scrollbar{display:none}\n  .ticker-item{white-space:nowrap;padding:2px 6px;border-radius:5px;cursor:pointer}\n  .ticker-item.active{background:rgba(59,130,246,.34);color:#fff;font-weight:700}\n  .workspace{padding:4px 0;gap:0;align-items:center}\n  .board-area,.board-column{width:100%;gap:4px}\n  .player-bar{height:36px;padding:0 11px}\n  .board-frame{border-radius:0;box-shadow:0 8px 24px rgba(0,0,0,.45)}\n  .mobile-bottom{display:grid;grid-template-columns:repeat(5,1fr);background:var(--panel);border-top:1px solid var(--border);padding:5px 4px calc(5px + env(safe-area-inset-bottom,0px)) 4px;flex-shrink:0}\n  .mob-btn{background:transparent;border:none;color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 2px;border-radius:8px;cursor:pointer}\n  .mob-btn span{font-size:16px;line-height:1.1}.mob-btn small{font-size:10px;color:var(--muted);font-weight:600}\n  .mob-btn.danger span{color:#f07676}.mob-btn:active{background:var(--panel-3)}\n}\n.vfx-layer{position:absolute;inset:0;pointer-events:none;z-index:8;overflow:hidden}\n.vfx-burst{position:absolute;transform:translate(-50%,-50%);font-size:30px;font-weight:900;text-shadow:0 0 18px currentColor;animation:vfxPop .82s cubic-bezier(.22,1,.36,1) forwards;pointer-events:none}\n@keyframes vfxPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.35)}28%{opacity:1;transform:translate(-50%,-50%) scale(1.38)}100%{opacity:0;transform:translate(-50%,-85%) scale(1.75)}}\n.sq.spell-target{box-shadow:inset 0 0 0 3px #38bdf8,inset 0 0 16px rgba(56,189,248,.65)!important;cursor:crosshair}\n.sq.spell-target:hover{box-shadow:inset 0 0 0 4px #f5c451,inset 0 0 22px rgba(245,196,81,.85)!important}\n.sq-fx{position:absolute;inset:0;pointer-events:none;z-index:3;display:flex;align-items:center;justify-content:center;font-size:18px}\n.sq-fx-badge{position:absolute;bottom:2px;left:2px;font-size:11px;line-height:1;z-index:6;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.85))}\n.sq.fx-wall{background:linear-gradient(135deg,#57534e,#292524)!important;box-shadow:inset 0 0 0 2px #a8a29e}\n.sq.fx-freeze::after{content:\"\";position:absolute;inset:0;background:rgba(56,189,248,.34);border:2px solid rgba(186,230,253,.8);pointer-events:none;z-index:5}\n.sq.fx-root{box-shadow:inset 0 0 0 3px #22c55e,inset 0 0 14px rgba(34,197,94,.45)}\n.sq.fx-meteor{box-shadow:inset 0 0 0 3px #ef4444,inset 0 0 18px rgba(239,68,68,.7);animation:winPulse .65s infinite alternate}\n.sq.fx-blackhole{background:radial-gradient(circle,#090512 22%,#4c1d95 62%,rgba(139,92,246,.35) 100%)!important;box-shadow:inset 0 0 16px #a855f7}\n.sq.fx-portal{box-shadow:inset 0 0 0 3px #22d3ee,inset 0 0 16px rgba(34,211,238,.55)}\n.sq.fx-lava{box-shadow:inset 0 0 0 2px #f97316,inset 0 0 14px rgba(249,115,22,.45)}\n.fantasy-dock{width:100%;background:linear-gradient(180deg,#0B152C 0%,#060C1A 100%);border:1px solid rgba(168,85,247,.38);border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:5px;flex-shrink:0;box-shadow:0 6px 18px rgba(0,0,0,.4)}\n.fantasy-top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n.realm-tabs{display:flex;gap:4px}\n.realm-btn{border:1px solid var(--border);background:var(--panel-2);color:var(--muted);border-radius:99px;padding:2px 8px;font-size:10.5px;font-weight:800;cursor:pointer}\n.realm-btn.active{background:rgba(168,85,247,.26);border-color:#c084fc;color:#fff}\n.spell-strip{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}\n.spell-strip::-webkit-scrollbar{display:none}\n.spell-btn{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:var(--panel-3);color:var(--text);font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;transition:transform .1s,border-color .15s,background .15s}\n.spell-btn:hover:not(:disabled){border-color:#c084fc;background:#16264A;transform:translateY(-1px)}\n.spell-btn.casting{border-color:#f5c451;background:rgba(245,196,81,.22);color:#fef08a}\n.spell-btn:disabled{opacity:.38;cursor:not-allowed}\n.spell-cost{font-size:10px;font-weight:900;padding:1px 5px;border-radius:99px;background:rgba(56,189,248,.22);color:#7dd3fc}\n.spell-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px;border-radius:7px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.48);font-size:11px;font-weight:700;color:#e0f2fe}\n.qr-box{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border-radius:10px;background:var(--panel-2);border:1px solid rgba(59,130,246,.42);margin-top:8px}\n.qr-canvas-wrap{background:#fff;padding:10px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.4)}\n.qr-cam-wrap{position:relative;width:100%;max-width:290px;aspect-ratio:1;margin:8px auto 0;border-radius:12px;overflow:hidden;background:#000;border:2px solid var(--accent)}\n.qr-cam-wrap video{width:100%;height:100%;object-fit:cover;display:block}\n.qr-reticle{position:absolute;inset:18%;border:2.5px solid #3B82F6;border-radius:12px;box-shadow:0 0 0 999px rgba(0,0,0,.42);pointer-events:none}\n@media (max-width:820px){.fantasy-dock{border-radius:0;border-left:0;border-right:0;padding:5px 8px}}\n\n#fantasyGuideModal{z-index:1200}\n.fg-intro{background:rgba(59,130,246,.14);border:1px solid rgba(96,165,250,.38);border-radius:10px;padding:10px;font-size:11.5px;line-height:1.45;color:#DBEAFE;margin-bottom:10px}\n.fg-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:10px}\n.fg-tab{padding:6px 4px;border-radius:8px;border:1px solid var(--border);background:var(--panel-2);color:var(--muted);font-size:11px;font-weight:800;cursor:pointer}\n.fg-tab.active{background:rgba(59,130,246,.28);border-color:#60A5FA;color:#fff}\n.fg-list{display:flex;flex-direction:column;gap:7px;max-height:46dvh;overflow-y:auto;padding-right:2px;margin-bottom:12px}\n.fg-item{background:var(--panel-2);border:1px solid var(--border);border-radius:10px;padding:9px 10px;display:flex;flex-direction:column;gap:4px}\n.fg-item-h{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.fg-item-name{font-size:12.5px;font-weight:800;color:#F8FAFC}\n.fg-item-how{font-size:11px;color:#93C5FD;font-weight:600}\n.fg-item-desc{font-size:11px;color:var(--muted);line-height:1.38}\n\n@keyframes spellDealIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}\n.board-column{max-width:100%;min-width:0}\n.fantasy-dock{width:100%;max-width:100%;min-width:0;overflow:hidden;padding:5px 7px;gap:4px}\n.fantasy-top{display:flex;align-items:center;justify-content:space-between;gap:5px;min-width:0;flex-wrap:nowrap}\n.f-badges{display:flex;align-items:center;gap:4px;min-width:0;overflow:hidden}\n.f-pill{padding:1.5px 7px;border-radius:99px;font-size:10px;font-weight:800;white-space:nowrap;background:rgba(59,130,246,.18);border:1px solid rgba(96,165,250,.45);color:#DBEAFE}\n.f-pill.ts{background:rgba(245,196,81,.22);border-color:#f5c451;color:#fde68a}\n.spell-offer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;width:100%;min-width:0}\n.spell-card{position:relative;display:flex;flex-direction:column;gap:2px;min-width:0;width:100%;overflow:hidden;padding:5px 7px;border-radius:8px;border:1.2px solid rgba(96,165,250,.3);background:linear-gradient(155deg,#0E1C38,#060C1A);color:var(--text);text-align:left;cursor:pointer;animation:spellDealIn .24s cubic-bezier(.22,1,.36,1);transition:transform .14s,border-color .16s,box-shadow .16s,opacity .16s}\n.spell-card:hover:not(:disabled){transform:translateY(-1px);border-color:#60A5FA;box-shadow:0 5px 14px rgba(37,99,235,.28)}\n.spell-card.casting{border-color:#f5c451;background:rgba(245,196,81,.18);box-shadow:0 0 12px rgba(245,196,81,.35)}\n.spell-card:disabled{opacity:.42;cursor:not-allowed}\n.spell-card-top{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}\n.spell-card-name{font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}\n.spell-card-meta{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;overflow:hidden}\n.spell-card-sub{font-size:9px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}\n.tier-tag{padding:1px 5px;border-radius:99px;font-size:8.5px;font-weight:900;letter-spacing:.01em;white-space:nowrap;flex:none}\n.tier-common{background:rgba(147,197,253,.16);color:#93C5FD;border:1px solid rgba(147,197,253,.38)}\n.tier-rare{background:rgba(56,189,248,.18);color:#38BDF8;border:1px solid rgba(56,189,248,.48)}\n.tier-epic{background:rgba(192,132,252,.2);color:#D8B4FE;border:1px solid rgba(192,132,252,.52)}\n.tier-legendary{background:rgba(250,204,21,.22);color:#FDE047;border:1px solid rgba(250,204,21,.65)}\n.spell-card.t-epic{border-color:rgba(192,132,252,.44)}\n.spell-card.t-legendary{border-color:rgba(250,204,21,.6);background:linear-gradient(155deg,#1D180B,#080F20)}\n.spell-used-note{font-size:10.5px;color:#93C5FD;text-align:center;padding:4px 8px;border-radius:7px;background:rgba(59,130,246,.12);border:1px dashed rgba(96,165,250,.35);grid-column:1/-1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fg-tabs.fg-5{grid-template-columns:repeat(5,1fr)}\n.qr-cam-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}\n.sq.fx-fog{background:radial-gradient(circle,rgba(148,163,184,.48) 0%,rgba(51,65,85,.62) 100%)!important;box-shadow:inset 0 0 12px rgba(203,213,225,.45)}\n@media (max-width:820px){\n  body.fantasy-active .coach-strip{padding:4px 9px;gap:7px}\n  body.fantasy-active .coach-avatar{width:26px;height:26px;font-size:14px}\n  body.fantasy-active .coach-text{-webkit-line-clamp:1;font-size:11px;margin-top:1px}\n  body.fantasy-active .eval-bar-h{height:10px}\n  body.fantasy-active .move-ticker{height:21px;font-size:10.5px}\n  body.fantasy-active .player-bar{height:30px;padding:0 9px}\n  body.fantasy-active .player-icon{width:25px;height:25px;font-size:13px}\n  body.fantasy-active .player-name{font-size:12px}\n  body.fantasy-active .clock{font-size:13px;padding:3px 8px;min-width:58px}\n  body.fantasy-active .board-column{gap:3px}\n  body.fantasy-active .fantasy-dock{width:100% !important;max-width:100vw !important;border-radius:0;border-left:0;border-right:0;padding:4px 7px}\n  body.fantasy-active .mobile-bottom{padding:3px 4px calc(3px + env(safe-area-inset-bottom,0px)) 4px}\n  body.fantasy-active .mob-btn{padding:2px 2px}\n  body.fantasy-active .mob-btn span{font-size:15px}\n}\n</style></head><body><canvas id=\"confettiCanvas\" class=\"confetti-canvas hidden\" aria-hidden=\"true\"></canvas>\n\n  <div id=\"app\" class=\"app-shell\">\n    <!-- MOBILE TOP BAR: AI LIVE COACH + EVAL + MOVE TICKER -->\n    <header class=\"mobile-top\">\n      <div class=\"coach-strip\" id=\"mobileCoachStrip\">\n        <div class=\"coach-avatar\" id=\"mobileCoachAvatar\" aria-hidden=\"true\">👩</div>\n        <div class=\"coach-meta\">\n          <div class=\"coach-tags\">\n            <span class=\"tag-color tag-w\" id=\"mobileCoachColor\">Putih</span>\n            <span class=\"tag-live\" id=\"mobileCoachBadge\">AI Live</span>\n            <span class=\"tag-opening\" id=\"mobileOpening\">Posisi Awal</span>\n          </div>\n          <div class=\"coach-text\" id=\"mobileCoachText\">Putih, giliranmu melangkah. Geser atau tekan bidak untuk mulai!</div>\n        </div>\n        <div class=\"speaking-wave\" id=\"mobileWave\" aria-hidden=\"true\">\n          <span></span><span></span><span></span>\n        </div>\n      </div>\n      <div class=\"eval-bar-h\" title=\"Evaluasi Live\">\n        <div class=\"eval-fill-h\" id=\"evalFillH\" style=\"width: 50%\"></div>\n        <span class=\"eval-label-h\" id=\"evalLabelH\">0.0</span>\n      </div>\n      <div class=\"move-ticker\" id=\"moveTicker\" aria-label=\"Riwayat langkah\"></div>\n    </header>\n\n    <!-- MAIN WORKSPACE -->\n    <main class=\"workspace\">\n      <!-- BOARD & VERTICAL EVAL BAR -->\n      <section class=\"board-area\">\n        <div class=\"eval-bar-v\" title=\"Evaluasi Live\">\n          <div class=\"eval-fill-v\" id=\"evalFillV\" style=\"height: 50%\"></div>\n          <span class=\"eval-label-v\" id=\"evalLabelV\">0.0</span>\n        </div>\n\n        <div class=\"board-column\" id=\"boardColumn\">\n          <!-- TOP PLAYER BAR -->\n          <div class=\"player-bar\" id=\"topPlayerBar\">\n            <div class=\"player-left\">\n              <div class=\"player-icon\" id=\"topPlayerIcon\">🤖</div>\n              <div class=\"player-info\">\n                <div class=\"player-name-row\">\n                  <span class=\"player-name\" id=\"topPlayerName\">Bot Offline (1300)</span>\n                  <span class=\"acc-pill\" id=\"topAcc\" title=\"Akurasi Live\"></span>\n                </div>\n                <div class=\"captured-row\" id=\"topCaptured\"></div>\n              </div>\n            </div>\n            <div class=\"clock\" id=\"topClock\">10:00</div>\n          </div>\n\n          <!-- CHESSBOARD -->\n          <div class=\"board-frame\" id=\"boardFrame\">\n            <div class=\"board\" id=\"board\" role=\"grid\" aria-label=\"Papan Catur\"></div>\n            <div class=\"anim-layer\" id=\"animLayer\" aria-hidden=\"true\"></div>\n            <div class=\"vfx-layer\" id=\"vfxLayer\" aria-hidden=\"true\"></div>\n            <svg class=\"arrow-layer\" id=\"arrowLayer\" viewBox=\"0 0 800 800\" preserveAspectRatio=\"none\" aria-hidden=\"true\"></svg>\n          </div>\n\n          <!-- FANTASY KOSMOS DOCK (Tanpa Mana · 16 Kekuatan · Pilih 1 dari 2 Acak) -->\n          <div id=\"fantasyDock\" class=\"fantasy-dock hidden\">\n            <div class=\"fantasy-top\">\n              <div class=\"f-badges\">\n                <span class=\"f-pill\" id=\"fantasyTurnPill\">✨ Pilih 1 dari 2</span>\n                <span class=\"f-pill ts hidden\" id=\"tsBadge\">⏳ 2× Langkah!</span>\n              </div>\n              <div class=\"realm-tabs\" id=\"realmTabs\">\n                <button type=\"button\" class=\"realm-btn\" id=\"btnDockGuide\" title=\"Panduan 16 Kekuatan & Tier\">📖 16 Skill</button>\n              </div>\n            </div>\n            <div id=\"spellBanner\" class=\"spell-banner hidden\">\n              <span id=\"spellBannerTxt\">Pilih target di papan...</span>\n              <button type=\"button\" class=\"mini-btn\" id=\"btnCancelSpell\">Batal</button>\n            </div>\n            <div class=\"spell-offer-grid\" id=\"spellStrip\"></div>\n          </div>\n\n          <!-- BOTTOM PLAYER BAR -->\n          <div class=\"player-bar\" id=\"bottomPlayerBar\">\n            <div class=\"player-left\">\n              <div class=\"player-icon\" id=\"bottomPlayerIcon\">♔</div>\n              <div class=\"player-info\">\n                <div class=\"player-name-row\">\n                  <span class=\"player-name\" id=\"bottomPlayerName\">Anda (Putih)</span>\n                  <span class=\"acc-pill\" id=\"bottomAcc\" title=\"Akurasi Live\"></span>\n                </div>\n                <div class=\"captured-row\" id=\"bottomCaptured\"></div>\n              </div>\n            </div>\n            <div class=\"clock\" id=\"bottomClock\">10:00</div>\n          </div>\n        </div>\n      </section>\n\n      <!-- DESKTOP RIGHT PANEL -->\n      <aside class=\"side-panel\">\n        <div class=\"panel-header\">\n          <div class=\"brand\">\n            <span class=\"brand-logo\">♞</span>\n            <div class=\"brand-text\">\n              <span class=\"brand-title\">Catur Offline</span>\n              <span class=\"brand-sub\">AI Live Pro</span>\n            </div>\n          </div>\n          <div class=\"header-actions\">\n            <button class=\"pill-btn primary\" id=\"btnNewDesktop\" title=\"Permainan Baru & 1v1 LAN\">＋ Baru</button>\n            <button class=\"icon-btn\" id=\"btnSettingsDesktop\" title=\"Pengaturan & Suara AI Live\">⚙️</button>\n          </div>\n        </div>\n\n        <!-- DESKTOP AI LIVE COACH CARD -->\n        <div class=\"coach-card\" id=\"desktopCoachCard\">\n          <div class=\"coach-card-top\">\n            <div class=\"coach-avatar\" id=\"desktopCoachAvatar\">👩</div>\n            <div class=\"coach-tags\">\n              <span class=\"tag-color tag-w\" id=\"desktopCoachColor\">Putih</span>\n              <span class=\"tag-live\" id=\"desktopCoachBadge\">AI Live</span>\n            </div>\n            <div class=\"speaking-wave\" id=\"desktopWave\" aria-hidden=\"true\">\n              <span></span><span></span><span></span>\n            </div>\n          </div>\n          <div class=\"coach-opening-line\" id=\"desktopOpening\">Posisi Awal</div>\n          <div class=\"coach-card-text\" id=\"desktopCoachText\">Putih, giliranmu melangkah. Geser atau tekan bidak untuk mulai!</div>\n        </div>\n\n        <!-- STATUS BANNER -->\n        <div class=\"status-line\" id=\"statusLine\">Giliran Putih melangkah</div>\n\n        <!-- MOVE LIST -->\n        <div class=\"move-list-wrap\" id=\"moveListWrap\">\n          <div class=\"move-list\" id=\"moveList\"></div>\n        </div>\n\n        <!-- REVIEW NAVIGATION -->\n        <div class=\"review-bar\">\n          <button class=\"nav-btn\" id=\"btnFirst\" title=\"Langkah Awal\">⏮</button>\n          <button class=\"nav-btn\" id=\"btnPrev\" title=\"Langkah Sebelumnya\">◀</button>\n          <button class=\"nav-btn\" id=\"btnNext\" title=\"Langkah Berikutnya\">▶</button>\n          <button class=\"nav-btn\" id=\"btnLast\" title=\"Posisi Terbaru\">⏭</button>\n        </div>\n\n        <!-- CLEAN ACTION BAR (NO UNDO, NO FLIP, NO HINT) -->\n        <div class=\"action-bar\">\n          <button class=\"act-btn\" id=\"btnDraw\" title=\"Tawarkan Remis\">½ Remis</button>\n          <button class=\"act-btn danger\" id=\"btnResign\" title=\"Menyerah\">⚑ Nyerah</button>\n          <button class=\"act-btn\" id=\"btnPgn\" title=\"Salin Notasi PGN\">📋 PGN</button>\n        </div>\n      </aside>\n    </main>\n\n    <!-- MOBILE BOTTOM BAR (ULTRA CLEAN: 5 BALANCED CONTROLS) -->\n    <nav class=\"mobile-bottom\" aria-label=\"Kontrol Cepat\">\n      <button class=\"mob-btn\" id=\"btnNewMob\"><span>＋</span><small>Baru</small></button>\n      <button class=\"mob-btn\" id=\"btnDrawMob\"><span>½</span><small>Remis</small></button>\n      <button class=\"mob-btn danger\" id=\"btnResignMob\"><span>⚑</span><small>Nyerah</small></button>\n      <button class=\"mob-btn\" id=\"btnPgnMob\"><span>📋</span><small>PGN</small></button>\n      <button class=\"mob-btn\" id=\"btnSettingsMob\"><span>⚙️</span><small>Atur</small></button>\n    </nav>\n  </div>\n\n  <!-- FLOATING DRAG GHOST -->\n  <div id=\"dragGhost\" class=\"drag-ghost hidden\" aria-hidden=\"true\"></div>\n\n  <!-- PROMOTION MODAL -->\n  <div class=\"modal-backdrop hidden\" id=\"promoModal\">\n    <div class=\"modal modal-sm\">\n      <h3>Pilih Promosi Pion</h3>\n      <div class=\"promo-grid\" id=\"promoGrid\"></div>\n    </div>\n  </div>\n\n  <!-- NEW GAME MODAL (INCLUDES BOT, 1v1 LOKAL & 1v1 LAN OFFLINE) -->\n  <div class=\"modal-backdrop hidden\" id=\"newGameModal\">\n    <div class=\"modal modal-scroll\">\n      <div class=\"modal-head\">\n        <h3>♟️ Permainan Baru</h3>\n        <button class=\"close-btn\" data-close=\"newGameModal\">✕</button>\n      </div>\n\n      <div class=\"form-group\">\n        <label>Gaya Catur</label>\n        <div class=\"seg-control\" id=\"ruleSeg\">\n          <button class=\"seg-btn active\" data-rule=\"classic\">♟️ Klasik</button>\n          <button class=\"seg-btn\" data-rule=\"fantasy\">✨ Fantasy Kosmos</button>\n        </div>\n      </div>\n\n      <div class=\"form-group hidden\" id=\"fantasyOptBox\">\n        <label for=\"fantasyDeckSelect\">Sistem Kekuatan Fantasy Kosmos</label>\n        <select id=\"fantasyDeckSelect\">\n          <option value=\"draft2\" selected>🎲 Acak 2-Pilih-1 · 16 Kekuatan (Tanpa Mana · Tier %)</option>\n        </select>\n        <p class=\"hint-note\"><strong>Tanpa sistem Mana/Energi!</strong> Tiap giliran muncul <strong>2 kartu acak</strong> dari <strong>16 kekuatan</strong> (Common 48%, Rare 30%, Epic 16%, Legendary 6%) — langsung pilih 1 gratis. Raja &amp; sesama skill saling kebal!</p>\n      </div>\n\n      <div class=\"form-group\">\n        <label>Mode Permainan</label>\n        <div class=\"seg-control seg-3\" id=\"modeSeg\">\n          <button class=\"seg-btn active\" data-mode=\"bot\">🤖 Bot</button>\n          <button class=\"seg-btn\" data-mode=\"local\">👥 1v1 Lokal</button>\n          <button class=\"seg-btn\" data-mode=\"lan\">📡 1v1 LAN</button>\n        </div>\n      </div>\n\n      <!-- BOT & LOCAL OPTIONS -->\n      <div id=\"standardModePane\">\n        <div class=\"form-group\" id=\"botLevelGroup\">\n          <label for=\"botLevelSelect\">Kekuatan Bot Offline</label>\n          <select id=\"botLevelSelect\">\n            <option value=\"1\">Pemula (~800 ELO)</option>\n            <option value=\"2\" selected>Menengah (~1300 ELO)</option>\n            <option value=\"3\">Lanjutan (~1700 ELO)</option>\n            <option value=\"4\">Master (~2000 ELO)</option>\n            <option value=\"5\">Grandmaster (~2400 ELO)</option>\n          </select>\n        </div>\n\n        <div class=\"form-group\" id=\"playerColorGroup\">\n          <label>Bermain Sebagai</label>\n          <div class=\"seg-control seg-3\" id=\"colorSeg\">\n            <button class=\"seg-btn active\" data-color=\"random\">🎲 Acak</button>\n            <button class=\"seg-btn\" data-color=\"w\">♔ Putih</button>\n            <button class=\"seg-btn\" data-color=\"b\">♚ Hitam</button>\n          </div>\n        </div>\n\n        <div class=\"form-group\">\n          <p class=\"hint-note\" style=\"margin:0;padding:7px 9px;border-radius:8px;background:rgba(59,130,246,.12);border:1px solid rgba(96,165,250,.28);color:#DBEAFE\">♟️ <strong>Aturan Giliran:</strong> Warna Putih/Hitam diacak secara adil (saat pilih Acak atau 1v1 LAN), dan <strong>Putih selalu melangkah pertama</strong>.</p>\n        </div>\n\n        <div class=\"form-group hidden\" id=\"rotatePiecesGroup\">\n          <label class=\"switch-row\">\n            <span>Putar bidak menghadap giliran (1v1)</span>\n            <input type=\"checkbox\" id=\"rotatePiecesCheck\" checked />\n          </label>\n          <p class=\"hint-note\">Papan tetap stabil, hanya bidak-bidak yang berputar halus 180° menghadap pemain yang sedang mendapat giliran.</p>\n        </div>\n\n        <div class=\"form-group\">\n          <label for=\"timeControlSelect\">Kontrol Waktu</label>\n          <select id=\"timeControlSelect\">\n            <option value=\"180\">Blitz 3 Menit</option>\n            <option value=\"300\">Blitz 5 Menit</option>\n            <option value=\"600\" selected>Rapid 10 Menit</option>\n            <option value=\"900\">Rapid 15 Menit</option>\n            <option value=\"0\">Tanpa Batas Waktu</option>\n          </select>\n        </div>\n\n        <button class=\"primary-btn full\" id=\"btnStartGame\">Mulai Bermain</button>\n      </div>\n\n      <!-- 1v1 LAN: KODE 4-DIGIT (TOMBOL DI BAWAH INPUT) + SCAN QR LANGSUNG JOIN -->\n      <div id=\"lanModePane\" class=\"hidden\">\n        <div class=\"lan-status\" id=\"lanStatus\">Status: Siap menghubungkan</div>\n        <div class=\"seg-control\" id=\"lanTypeSeg\">\n          <button class=\"seg-btn active\" data-ltype=\"quick\">⚡ Cepat (4-Digit)</button>\n          <button class=\"seg-btn\" data-ltype=\"qr\">📷 Scan QR (LAN)</button>\n        </div>\n\n        <div id=\"lanQuickPane\">\n          <p class=\"hint-note\">Paling cepat! <strong>Pemain 1</strong> buat kode 4 angka, <strong>Pemain 2</strong> ketik kodenya di bawah lalu klik Gabung.</p>\n          <button class=\"primary-btn full\" id=\"btnQuickHost\">🎲 Buat Ruang (Kode 4-Digit)</button>\n          <div id=\"quickCodeBox\" class=\"neural-box hidden\" style=\"margin-top:8px;text-align:center\">\n            <div style=\"font-size:11px;color:var(--muted)\">Bagikan kode 4-digit ini ke temanmu:</div>\n            <div id=\"quickCodeVal\" style=\"font-size:32px;font-weight:900;letter-spacing:8px;color:var(--accent)\">----</div>\n            <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px\">\n              <button class=\"secondary-btn\" id=\"btnCopyQuick\">📋 Salin Kode</button>\n              <button class=\"secondary-btn\" id=\"btnShareQuick\">💬 Kirim WA</button>\n            </div>\n          </div>\n          <div class=\"form-group\" style=\"margin-top:12px;padding-top:10px;border-top:1px solid var(--border)\">\n            <label for=\"quickCodeIn\">Gabung ke ruang teman (masukkan 4 angka)</label>\n            <div style=\"display:flex;flex-direction:column;gap:8px\">\n              <input id=\"quickCodeIn\" type=\"text\" inputmode=\"numeric\" maxlength=\"4\" placeholder=\"1234\" style=\"width:100%;background:var(--panel-2);color:var(--text);border:1px solid var(--border-strong);border-radius:8px;padding:10px;font-size:20px;font-weight:900;text-align:center;letter-spacing:8px\" />\n              <button class=\"primary-btn full\" id=\"btnQuickJoin\">🚀 Gabung Ruang</button>\n            </div>\n          </div>\n        </div>\n\n        <div id=\"lanQrPane\" class=\"hidden\">\n          <p class=\"hint-note\">Buat Room langsung tampil <strong>QR Code</strong> — perangkat 2 cukup klik <strong>Scan QR</strong> untuk langsung join otomatis!</p>\n          <div class=\"seg-control\" id=\"qrRoleSeg\">\n            <button class=\"seg-btn active\" data-qrole=\"host\">📱 Buat Room (Tampil QR)</button>\n            <button class=\"seg-btn\" data-qrole=\"scan\">📷 Scan QR Teman</button>\n          </div>\n\n          <div id=\"qrHostPane\">\n            <button class=\"primary-btn full\" id=\"btnQrCreateRoom\">✨ Buat Room &amp; Tampilkan QR</button>\n            <div id=\"qrShowBox\" class=\"qr-box hidden\">\n              <div class=\"qr-canvas-wrap\"><canvas id=\"qrCanvas\" width=\"210\" height=\"210\"></canvas></div>\n              <div id=\"qrCaption\" style=\"font-size:12px;font-weight:700;color:#d6efc0;text-align:center\">Minta teman scan QR ini — langsung join otomatis!</div>\n              <button class=\"primary-btn full hidden\" id=\"btnQrScanReply\">📷 Scan QR Balasan Teman (Mode Tanpa Sinyal)</button>\n            </div>\n          </div>\n\n          <div id=\"qrScanPane\" class=\"hidden\">\n            <button class=\"primary-btn full\" id=\"btnStartQrCam\">📷 Buka Kamera Scan QR</button>\n            <div id=\"qrCamWrap\" class=\"qr-cam-wrap hidden\">\n              <video id=\"qrVideo\" autoplay playsinline muted></video>\n              <div class=\"qr-reticle\"></div>\n            </div>\n            <div id=\"qrCamActions\" class=\"qr-cam-actions hidden\">\n              <button class=\"secondary-btn\" id=\"btnFlipQrCam\">🔄 Ganti Kamera</button>\n              <button class=\"secondary-btn\" id=\"btnStopQrCam\">⏹ Tutup Kamera</button>\n            </div>\n            <label class=\"secondary-btn full\" style=\"display:block;text-align:center;margin-top:6px;cursor:pointer\">🖼️ Atau Pilih Foto QR dari Galeri<input type=\"file\" id=\"qrFileIn\" accept=\"image/*\" style=\"display:none\" /></label>\n            <div id=\"qrGuestReplyBox\" class=\"qr-box hidden\">\n              <div class=\"qr-canvas-wrap\"><canvas id=\"qrReplyCanvas\" width=\"210\" height=\"210\"></canvas></div>\n              <div style=\"font-size:11.5px;color:#fde68a;text-align:center\">Mode 0% internet: tunjukkan QR balasan ini ke HP 1 agar tersambung.</div>\n            </div>\n          </div>\n\n          <details style=\"margin-top:10px\">\n            <summary style=\"font-size:11px;color:var(--muted);cursor:pointer\">Cadangan salin-tempel manual (jika kamera tidak tersedia)</summary>\n            <div style=\"display:flex;flex-direction:column;gap:6px;margin-top:6px\">\n              <textarea id=\"lanManualIn\" rows=\"2\" placeholder=\"Tempel kode QR/undangan di sini...\"></textarea>\n              <button class=\"secondary-btn full\" id=\"btnManualProcess\">Proses Kode Manual</button>\n              <textarea id=\"lanManualOut\" rows=\"2\" readonly placeholder=\"Kode hasil muncul di sini...\"></textarea>\n            </div>\n          </details>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- SETTINGS MODAL (PIPER + KOKORO + BROWSER TTS + BOARD AUDIO) -->\n  <div class=\"modal-backdrop hidden\" id=\"settingsModal\">\n    <div class=\"modal modal-scroll\">\n      <div class=\"modal-head\">\n        <h3>⚙️ Pengaturan &amp; Suara AI Live</h3>\n        <button class=\"close-btn\" data-close=\"settingsModal\">✕</button>\n      </div>\n\n      <div class=\"settings-section\">\n        <h4>🗣️ Mesin Suara AI Live</h4>\n        <label class=\"switch-row\">\n          <span>Suara AI Live (Aktif Otomatis)</span>\n          <input type=\"checkbox\" id=\"optVoiceEnabled\" checked />\n        </label>\n\n        <div class=\"form-group\">\n          <label for=\"optTtsEngine\">Pilih Mesin Suara (TTS Engine)</label>\n          <select id=\"optTtsEngine\">\n            <option value=\"browser\" selected>⚡ Browser TTS (Instan 100% Offline)</option>\n            <option value=\"piper\">🇮🇩 Piper TTS Neural (Bahasa Indonesia, ~60 MB)</option>\n            <option value=\"kokoro\">✨ Kokoro-82M Neural (Ultra Natural EN, ~80 MB)</option>\n          </select>\n        </div>\n\n        <div class=\"neural-box hidden\" id=\"neuralBox\">\n          <div class=\"neural-top\">\n            <span id=\"neuralStatusText\">Model belum diunduh. Unduh sekali untuk pakai offline permanen.</span>\n          </div>\n          <div class=\"progress-track hidden\" id=\"neuralProgressWrap\">\n            <div class=\"progress-fill\" id=\"neuralProgressFill\" style=\"width: 0%\"></div>\n          </div>\n          <button class=\"secondary-btn full\" id=\"btnLoadNeural\">⬇️ Unduh &amp; Aktifkan Model Neural</button>\n        </div>\n\n        <div class=\"form-group\">\n          <label for=\"optVoiceRate\">Kecepatan Bicara (<span id=\"rateVal\">1.00x</span>)</label>\n          <input type=\"range\" id=\"optVoiceRate\" min=\"0.8\" max=\"1.35\" step=\"0.05\" value=\"1.0\" />\n        </div>\n\n        <div class=\"voice-dual-box\">\n          <div class=\"voice-row\">\n            <span>♔ Suara Koreksi Putih</span>\n            <select id=\"optWhiteGender\">\n              <option value=\"female\" selected>👩 Perempuan</option>\n              <option value=\"male\">👨 Laki-laki</option>\n            </select>\n            <button class=\"mini-btn\" id=\"btnTestWhite\">▶ Tes</button>\n          </div>\n          <div class=\"voice-row\">\n            <span>♚ Suara Koreksi Hitam</span>\n            <select id=\"optBlackGender\">\n              <option value=\"male\" selected>👨 Laki-laki</option>\n              <option value=\"female\">👩 Perempuan</option>\n            </select>\n            <button class=\"mini-btn\" id=\"btnTestBlack\">▶ Tes</button>\n          </div>\n          <button class=\"secondary-btn full\" id=\"btnSwapVoices\">⇄ Tukar Suara Putih &amp; Hitam</button>\n        </div>\n\n        <div id=\"browserVoicePickers\">\n          <div class=\"form-group\">\n            <label for=\"optVoiceFemale\">Suara Perempuan (Browser)</label>\n            <select id=\"optVoiceFemale\"></select>\n          </div>\n          <div class=\"form-group\">\n            <label for=\"optVoiceMale\">Suara Laki-laki (Browser)</label>\n            <select id=\"optVoiceMale\"></select>\n          </div>\n        </div>\n\n        <p class=\"hint-note\" id=\"voiceDiagNote\">Status: Siap berbicara. Jika model Neural belum diunduh atau sedang offline, otomatis memakai Browser TTS agar suara tetap aktif.</p>\n      </div>\n\n      <div class=\"settings-section\">\n        <h4>🔊 Efek Suara Papan (Kayu Akustik)</h4>\n        <label class=\"switch-row\">\n          <span>Efek Suara Bidak</span>\n          <input type=\"checkbox\" id=\"optSfxEnabled\" checked />\n        </label>\n        <label class=\"switch-row\">\n          <span>Panah Koreksi saat Blunder</span>\n          <input type=\"checkbox\" id=\"optShowArrows\" checked />\n        </label>\n        <div class=\"sfx-list\" id=\"sfxList\"></div>\n      </div>\n\n      <div class=\"settings-section\">\n        <h4>🎨 Tema Papan</h4>\n        <div class=\"form-group\">\n          <label for=\"optTheme\">Gaya Warna Papan</label>\n          <select id=\"optTheme\">\n            <option value=\"blue\" selected>Biru Malam (Default)</option>\n            <option value=\"green\">Hijau Klasik</option>\n            <option value=\"wood\">Kayu Turnamen</option>\n          </select>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- EXCITING CHECKMATE / VICTORY MODAL -->\n  <div class=\"modal-backdrop hidden\" id=\"gameOverModal\">\n    <div class=\"modal modal-victory\">\n      <div class=\"victory-glow\"></div>\n      <div class=\"victory-emblem\" id=\"victoryEmblem\">👑</div>\n      <div class=\"victory-kicker\" id=\"victoryKicker\">SKAKMAT</div>\n      <h3 class=\"victory-title\" id=\"gameOverTitle\">Putih Menang!</h3>\n      <p id=\"gameOverDesc\" class=\"gameover-desc\"></p>\n\n      <div class=\"victory-stats\">\n        <div class=\"v-stat\">\n          <span class=\"v-stat-label\">Langkah</span>\n          <strong class=\"v-stat-val\" id=\"statMoves\">0</strong>\n        </div>\n        <div class=\"v-stat\">\n          <span class=\"v-stat-label\">Akurasi Putih</span>\n          <strong class=\"v-stat-val\" id=\"statAccW\">-</strong>\n        </div>\n        <div class=\"v-stat\">\n          <span class=\"v-stat-label\">Akurasi Hitam</span>\n          <strong class=\"v-stat-val\" id=\"statAccB\">-</strong>\n        </div>\n      </div>\n\n      <button class=\"primary-btn full hidden\" id=\"btnClaimChessReward\" style=\"margin-bottom:8px;background:linear-gradient(135deg,#f5c451,#d99a1e);color:#1a1304\">🎁 Klaim Bonus Bunga Tabungan</button>\n      <div class=\"gameover-actions\">\n        <button class=\"primary-btn\" id=\"btnRematch\">🔥 Main Lagi</button>\n        <button class=\"secondary-btn\" data-close=\"gameOverModal\">Lihat Papan</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- FANTASY KOSMOS GUIDE MODAL -->\n  <div class=\"modal-backdrop hidden\" id=\"fantasyGuideModal\">\n    <div class=\"modal modal-scroll\" style=\"max-width:480px\">\n      <div class=\"modal-head\">\n        <h3>✨ Panduan Fantasy Kosmos (16 Kekuatan)</h3>\n        <button class=\"close-btn\" data-close=\"fantasyGuideModal\">✕</button>\n      </div>\n      <div class=\"fg-intro\">\n        <strong>Aturan Fantasy Kosmos (v16):</strong><br>\n        1. <strong>Tanpa Mana/Energi:</strong> Semua kekuatan langsung siap pakai tanpa menunggu energi.<br>\n        2. <strong>Acak 2-Pilih-1:</strong> Setiap giliran muncul <strong>2 kartu acak</strong> dari <strong>16 kekuatan</strong> sesuai peluang Tier (Common 48%, Rare 30%, Epic 16%, Legendary 6%), dan kamu <strong>hanya boleh memakai 1 per giliran</strong>.<br>\n        3. <strong>Kebal Raja &amp; Anti-Tumpuk Skill:</strong> Semua skill <strong>tidak bisa</strong> diarahkan ke Raja sendiri, Raja musuh, maupun petak/bidak yang sudah terikat skill lain.\n      </div>\n      <div class=\"fg-tabs fg-5\" id=\"fgTabs\">\n        <button type=\"button\" class=\"fg-tab active\" data-fg=\"all\">Semua</button>\n        <button type=\"button\" class=\"fg-tab\" data-fg=\"common\">Common</button>\n        <button type=\"button\" class=\"fg-tab\" data-fg=\"rare\">Rare</button>\n        <button type=\"button\" class=\"fg-tab\" data-fg=\"epic\">Epic</button>\n        <button type=\"button\" class=\"fg-tab\" data-fg=\"legendary\">Legend</button>\n      </div>\n      <div class=\"fg-list\" id=\"fgList\"></div>\n      <button type=\"button\" class=\"primary-btn full\" data-close=\"fantasyGuideModal\">Mengerti, Lanjut ✨</button>\n    </div>\n  </div>\n\n  <!-- TOAST -->\n  <div id=\"toast\" class=\"toast hidden\" role=\"status\" aria-live=\"polite\"></div><script>(function () {\n  \"use strict\";\n\n  const PIECE_SVG = {\n    wK: `<svg viewBox=\"0 0 45 45\"><g fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22.5 11.63V6M20 8h5\"/><path d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\" fill=\"#fff\"/><path d=\"M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z\"/><path d=\"M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0\" fill=\"none\"/></g></svg>`,\n    wQ: `<svg viewBox=\"0 0 45 45\"><g fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"12\" r=\"2.6\"/><circle cx=\"14\" cy=\"9\" r=\"2.6\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.6\"/><circle cx=\"31\" cy=\"9\" r=\"2.6\"/><circle cx=\"39\" cy=\"12\" r=\"2.6\"/><path d=\"M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z\"/><path d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path d=\"M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0\" fill=\"none\"/></g></svg>`,\n    wR: `<svg viewBox=\"0 0 45 45\"><g fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5\"/><path d=\"M34 14l-3 3H14l-3-3\"/><path d=\"M31 17v12.5H14V17\"/><path d=\"M31 29.5l1.5 2.5h-20l1.5-2.5\"/><path d=\"M11 14h23\" fill=\"none\"/></g></svg>`,\n    wB: `<svg viewBox=\"0 0 45 45\"><g fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.5\"/><path d=\"M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5\" fill=\"none\"/></g></svg>`,\n    wN: `<svg viewBox=\"0 0 45 45\"><g fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3\"/><circle cx=\"9.5\" cy=\"25.5\" r=\".7\" fill=\"#1b1a18\"/><circle cx=\"15\" cy=\"15.5\" r=\"1.2\" fill=\"#1b1a18\"/></g></svg>`,\n    wP: `<svg viewBox=\"0 0 45 45\"><path d=\"M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z\" fill=\"#fff\" stroke=\"#1b1a18\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>`,\n    bK: `<svg viewBox=\"0 0 45 45\"><g fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22.5 11.63V6M20 8h5\" stroke=\"#111\"/><path d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\"/><path d=\"M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z\"/><path d=\"M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0\" fill=\"none\" stroke=\"#e5e3df\" stroke-width=\"1.2\"/></g></svg>`,\n    bQ: `<svg viewBox=\"0 0 45 45\"><g fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"12\" r=\"2.6\"/><circle cx=\"14\" cy=\"9\" r=\"2.6\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.6\"/><circle cx=\"31\" cy=\"9\" r=\"2.6\"/><circle cx=\"39\" cy=\"12\" r=\"2.6\"/><path d=\"M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z\"/><path d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path d=\"M11 30c3.5-1 19.5-1 23 0M11.5 33.5c6-1 16-1 22 0M12 37c6 1 15 1 21 0\" fill=\"none\" stroke=\"#e5e3df\" stroke-width=\"1.2\"/></g></svg>`,\n    bR: `<svg viewBox=\"0 0 45 45\"><g fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z\"/><path d=\"M14 29.5v-13h17v13H14zM14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z\"/><path d=\"M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23\" fill=\"none\" stroke=\"#e5e3df\" stroke-width=\"1.1\"/></g></svg>`,\n    bB: `<svg viewBox=\"0 0 45 45\"><g fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.5\"/><path d=\"M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5\" fill=\"none\" stroke=\"#e5e3df\" stroke-width=\"1.2\"/></g></svg>`,\n    bN: `<svg viewBox=\"0 0 45 45\"><g fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3\"/><circle cx=\"9.5\" cy=\"25.5\" r=\".7\" fill=\"#e5e3df\" stroke=\"#e5e3df\"/><circle cx=\"15\" cy=\"15.5\" r=\"1.1\" fill=\"#e5e3df\" stroke=\"#e5e3df\"/><path d=\"M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z\" fill=\"#e5e3df\" stroke=\"none\" opacity=\"0.22\"/></g></svg>`,\n    bP: `<svg viewBox=\"0 0 45 45\"><path d=\"M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z\" fill=\"#22211f\" stroke=\"#111\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>`\n  };\n\n  const PIECE_NAME_ID = { P: \"Pion\", N: \"Kuda\", B: \"Gajah\", R: \"Benteng\", Q: \"Menteri\", K: \"Raja\" };\n  const PIECE_NAME_EN = { P: \"Pawn\", N: \"Knight\", B: \"Bishop\", R: \"Rook\", Q: \"Queen\", K: \"King\" };\n  const PIECE_SYMBOL = { wP:\"♙\",wN:\"♘\",wB:\"♗\",wR:\"♖\",wQ:\"♕\",wK:\"♔\",bP:\"♟\",bN:\"♞\",bB:\"♝\",bR:\"♜\",bQ:\"♛\",bK:\"♚\" };\n  const PIECE_VALUE = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };\n  const FILES = [\"a\", \"b\", \"c\", \"d\", \"e\", \"f\", \"g\", \"h\"];\n  const sqName = (r, c) => FILES[c] + (8 - r);\n  const sqNameUpper = (r, c) => FILES[c].toUpperCase() + (8 - r);\n\n  const Chess = {\n    createInitialState(firstTurn = \"w\") {\n      const backB = [\"bR\",\"bN\",\"bB\",\"bQ\",\"bK\",\"bB\",\"bN\",\"bR\"];\n      const backW = [\"wR\",\"wN\",\"wB\",\"wQ\",\"wK\",\"wB\",\"wN\",\"wR\"];\n      const board = Array.from({ length: 8 }, () => Array(8).fill(null));\n      for (let c = 0; c < 8; c++) { board[0][c] = backB[c]; board[1][c] = \"bP\"; board[6][c] = \"wP\"; board[7][c] = backW[c]; }\n      const state = { board, turn: firstTurn === \"b\" ? \"b\" : \"w\", castling: { wK: true, wQ: true, bK: true, bQ: true }, ep: null, halfmove: 0, fullmove: 1, rep: {} };\n      state.rep[this.posKey(state)] = 1;\n      return state;\n    },\n    clone(st) {\n      return { board: st.board.map((r) => r.slice()), turn: st.turn, castling: { ...st.castling }, ep: st.ep ? { ...st.ep } : null, halfmove: st.halfmove, fullmove: st.fullmove, rep: { ...st.rep } };\n    },\n    posKey(st) {\n      let s = \"\";\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) s += st.board[r][c] || \".\";\n      const cr = (st.castling.wK?\"K\":\"\")+(st.castling.wQ?\"Q\":\"\")+(st.castling.bK?\"k\":\"\")+(st.castling.bQ?\"q\":\"\");\n      return `${s}|${st.turn}|${cr}|${st.ep ? `${st.ep.r}${st.ep.c}` : \"-\"}`;\n    },\n    inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; },\n    findKing(st, color) {\n      const t = color + \"K\";\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (st.board[r][c] === t) return { r, c };\n      return null;\n    },\n    isSquareAttacked(st, r, c, byColor) {\n      const b = st.board, pDir = byColor === \"w\" ? 1 : -1;\n      for (const dc of [-1, 1]) { const pr = r + pDir, pc = c + dc; if (this.inBounds(pr, pc) && b[pr][pc] === byColor + \"P\") return true; }\n      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) { const nr = r+dr, nc = c+dc; if (this.inBounds(nr, nc) && b[nr][nc] === byColor + \"N\") return true; }\n      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const kr = r+dr, kc = c+dc; if (this.inBounds(kr, kc) && b[kr][kc] === byColor + \"K\") return true; }\n      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) { let nr = r+dr, nc = c+dc; while (this.inBounds(nr, nc)) { const p = b[nr][nc]; if (p) { if (p[0] === byColor && (p[1] === \"R\" || p[1] === \"Q\")) return true; break; } nr += dr; nc += dc; } }\n      for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) { let nr = r+dr, nc = c+dc; while (this.inBounds(nr, nc)) { const p = b[nr][nc]; if (p) { if (p[0] === byColor && (p[1] === \"B\" || p[1] === \"Q\")) return true; break; } nr += dr; nc += dc; } }\n      return false;\n    },\n    isInCheck(st, color) { const k = this.findKing(st, color); return k ? this.isSquareAttacked(st, k.r, k.c, color === \"w\" ? \"b\" : \"w\") : false; },\n    generatePseudoMoves(st, color) {\n      const moves = [], b = st.board, opp = color === \"w\" ? \"b\" : \"w\";\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n        const p = b[r][c]; if (!p || p[0] !== color) continue;\n        const type = p[1];\n        if (type === \"P\") {\n          const dir = color === \"w\" ? -1 : 1, startRow = color === \"w\" ? 6 : 1, promoRow = color === \"w\" ? 0 : 7, r1 = r + dir;\n          if (this.inBounds(r1, c) && !b[r1][c]) {\n            if (r1 === promoRow) { for (const pr of [\"Q\",\"R\",\"B\",\"N\"]) moves.push({ fromR:r,fromC:c,toR:r1,toC:c,piece:p,promo:pr }); }\n            else { moves.push({ fromR:r,fromC:c,toR:r1,toC:c,piece:p }); const r2 = r + dir * 2; if (r === startRow && !b[r2][c]) moves.push({ fromR:r,fromC:c,toR:r2,toC:c,piece:p,doublePush:true }); }\n          }\n          for (const dc of [-1, 1]) {\n            const nc = c + dc; if (!this.inBounds(r1, nc)) continue;\n            const target = b[r1][nc];\n            if (target && target[0] === opp) {\n              if (r1 === promoRow) { for (const pr of [\"Q\",\"R\",\"B\",\"N\"]) moves.push({ fromR:r,fromC:c,toR:r1,toC:nc,piece:p,capture:target,promo:pr }); }\n              else moves.push({ fromR:r,fromC:c,toR:r1,toC:nc,piece:p,capture:target });\n            } else if (st.ep && st.ep.r === r1 && st.ep.c === nc) moves.push({ fromR:r,fromC:c,toR:r1,toC:nc,piece:p,capture:opp+\"P\",isEp:true });\n          }\n        } else if (type === \"N\") {\n          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) { const nr=r+dr,nc=c+dc; if (!this.inBounds(nr,nc)) continue; const t=b[nr][nc]; if (!t||t[0]===opp) moves.push({fromR:r,fromC:c,toR:nr,toC:nc,piece:p,capture:t||null}); }\n        } else if (type === \"B\" || type === \"R\" || type === \"Q\") {\n          const dirs = [];\n          if (type === \"B\" || type === \"Q\") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);\n          if (type === \"R\" || type === \"Q\") dirs.push([-1,0],[1,0],[0,-1],[0,1]);\n          for (const [dr, dc] of dirs) { let nr=r+dr,nc=c+dc; while (this.inBounds(nr,nc)) { const t=b[nr][nc]; if (!t) moves.push({fromR:r,fromC:c,toR:nr,toC:nc,piece:p}); else { if (t[0]===opp) moves.push({fromR:r,fromC:c,toR:nr,toC:nc,piece:p,capture:t}); break; } nr+=dr; nc+=dc; } }\n        } else if (type === \"K\") {\n          for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) { if (!dr&&!dc) continue; const nr=r+dr,nc=c+dc; if (!this.inBounds(nr,nc)) continue; const t=b[nr][nc]; if (!t||t[0]===opp) moves.push({fromR:r,fromC:c,toR:nr,toC:nc,piece:p,capture:t||null}); }\n          const homeR = color === \"w\" ? 7 : 0;\n          if (r === homeR && c === 4 && !this.isSquareAttacked(st, homeR, 4, opp)) {\n            if (st.castling[color+\"K\"] && !b[homeR][5] && !b[homeR][6] && b[homeR][7] === color+\"R\" && !this.isSquareAttacked(st,homeR,5,opp) && !this.isSquareAttacked(st,homeR,6,opp)) moves.push({fromR:homeR,fromC:4,toR:homeR,toC:6,piece:p,castle:\"K\"});\n            if (st.castling[color+\"Q\"] && !b[homeR][3] && !b[homeR][2] && !b[homeR][1] && b[homeR][0] === color+\"R\" && !this.isSquareAttacked(st,homeR,3,opp) && !this.isSquareAttacked(st,homeR,2,opp)) moves.push({fromR:homeR,fromC:4,toR:homeR,toC:2,piece:p,castle:\"Q\"});\n          }\n        }\n      }\n      return moves;\n    },\n    applyMoveFast(st, m) {\n      const next = this.clone(st), b = next.board, color = m.piece[0], opp = color === \"w\" ? \"b\" : \"w\";\n      b[m.fromR][m.fromC] = null;\n      if (m.isEp) b[m.fromR][m.toC] = null;\n      if (m.castle === \"K\") { b[m.fromR][5] = color+\"R\"; b[m.fromR][7] = null; }\n      else if (m.castle === \"Q\") { b[m.fromR][3] = color+\"R\"; b[m.fromR][0] = null; }\n      b[m.toR][m.toC] = m.promo ? color + m.promo : m.piece;\n      if (m.piece === \"wK\") { next.castling.wK = false; next.castling.wQ = false; }\n      if (m.piece === \"bK\") { next.castling.bK = false; next.castling.bQ = false; }\n      if ((m.fromR===7&&m.fromC===0)||(m.toR===7&&m.toC===0)) next.castling.wQ = false;\n      if ((m.fromR===7&&m.fromC===7)||(m.toR===7&&m.toC===7)) next.castling.wK = false;\n      if ((m.fromR===0&&m.fromC===0)||(m.toR===0&&m.toC===0)) next.castling.bQ = false;\n      if ((m.fromR===0&&m.fromC===7)||(m.toR===0&&m.toC===7)) next.castling.bK = false;\n      next.ep = m.doublePush ? { r: (m.fromR + m.toR) / 2, c: m.fromC } : null;\n      next.halfmove = (m.piece[1] === \"P\" || m.capture) ? 0 : st.halfmove + 1;\n      if (color === \"b\") next.fullmove = st.fullmove + 1;\n      next.turn = opp;\n      const key = this.posKey(next); next.rep[key] = (next.rep[key] || 0) + 1;\n      return next;\n    },\n    getLegalMoves(st, color = st.turn) {\n      let pseudo = this.generatePseudoMoves(st, color);\n      if (typeof Fantasy !== \"undefined\" && Fantasy.enabled) pseudo = Fantasy.augmentAndFilterMoves(st, pseudo, color);\n      const legal = [];\n      for (const m of pseudo) {\n        if (typeof Fantasy !== \"undefined\" && Fantasy.enabled && Fantasy.isMoveBlocked(st, m)) continue;\n        if (!this.isInCheck(this.applyMoveFast(st, m), color)) legal.push(m);\n      }\n      return legal;\n    },\n    toUCI(m) {\n      return sqName(m.fromR, m.fromC) + sqName(m.toR, m.toC) + (m.promo ? m.promo.toLowerCase() : \"\");\n    },\n    toSAN(st, m, nextState, legalMovesBefore) {\n      let san = \"\";\n      if (m.castle === \"K\") san = \"O-O\";\n      else if (m.castle === \"Q\") san = \"O-O-O\";\n      else {\n        const type = m.piece[1];\n        if (type === \"P\") { if (m.capture) san += FILES[m.fromC] + \"x\"; san += sqName(m.toR, m.toC); if (m.promo) san += \"=\" + m.promo; }\n        else {\n          san += type;\n          const ambig = legalMovesBefore.filter((o) => o.piece === m.piece && o.toR === m.toR && o.toC === m.toC && (o.fromR !== m.fromR || o.fromC !== m.fromC));\n          if (ambig.length > 0) {\n            if (!ambig.some((o) => o.fromC === m.fromC)) san += FILES[m.fromC];\n            else if (!ambig.some((o) => o.fromR === m.fromR)) san += (8 - m.fromR);\n            else san += sqName(m.fromR, m.fromC);\n          }\n          if (m.capture) san += \"x\";\n          san += sqName(m.toR, m.toC);\n        }\n      }\n      if (this.isInCheck(nextState, nextState.turn)) san += this.getLegalMoves(nextState, nextState.turn).length === 0 ? \"#\" : \"+\";\n      return san;\n    },\n    isInsufficientMaterial(st) {\n      const pieces = [];\n      for (let r=0;r<8;r++) for (let c=0;c<8;c++) { const p=st.board[r][c]; if (p && p[1] !== \"K\") pieces.push({p,r,c}); }\n      if (pieces.length === 0) return true;\n      if (pieces.length === 1 && (pieces[0].p[1] === \"N\" || pieces[0].p[1] === \"B\")) return true;\n      if (pieces.length === 2 && pieces[0].p[1] === \"B\" && pieces[1].p[1] === \"B\" && (pieces[0].r+pieces[0].c)%2 === (pieces[1].r+pieces[1].c)%2) return true;\n      return false;\n    },\n    getGameStatus(st) {\n      const legal = this.getLegalMoves(st, st.turn), inCheck = this.isInCheck(st, st.turn);\n      if (legal.length === 0) {\n        if (inCheck) { const winner = st.turn === \"w\" ? \"b\" : \"w\"; return { over: true, type: \"checkmate\", winner, text: `Skakmat! ${winner === \"w\" ? \"Putih\" : \"Hitam\"} meraih kemenangan mutlak.` }; }\n        return { over: true, type: \"stalemate\", winner: null, text: \"Permainan berakhir Remis (Pat / Stalemate).\" };\n      }\n      if ((st.rep[this.posKey(st)] || 0) >= 3) return { over: true, type: \"repetition\", winner: null, text: \"Remis (Pengulangan posisi 3 kali).\" };\n      if (st.halfmove >= 100) return { over: true, type: \"fifty\", winner: null, text: \"Remis (Aturan 50 langkah).\" };\n      if (this.isInsufficientMaterial(st)) return { over: true, type: \"material\", winner: null, text: \"Remis (Materi tidak cukup untuk skakmat).\" };\n      return { over: false, inCheck };\n    },\n    toFEN(st) {\n      let fen = \"\";\n      for (let r = 0; r < 8; r++) {\n        let emp = 0;\n        for (let c = 0; c < 8; c++) {\n          const p = st.board[r][c];\n          if (!p) emp++;\n          else { if (emp) { fen += emp; emp = 0; } fen += p[0] === \"w\" ? p[1] : p[1].toLowerCase(); }\n        }\n        if (emp) fen += emp;\n        if (r < 7) fen += \"/\";\n      }\n      const cr = (st.castling.wK?\"K\":\"\")+(st.castling.wQ?\"Q\":\"\")+(st.castling.bK?\"k\":\"\")+(st.castling.bQ?\"q\":\"\") || \"-\";\n      const ep = st.ep ? sqName(st.ep.r, st.ep.c) : \"-\";\n      return `${fen} ${st.turn} ${cr} ${ep} ${st.halfmove} ${st.fullmove}`;\n    },\n    parseUCI(st, uci) {\n      if (!uci || uci.length < 4) return null;\n      const fc = FILES.indexOf(uci[0]), fr = 8 - parseInt(uci[1], 10);\n      const tc = FILES.indexOf(uci[2]), tr = 8 - parseInt(uci[3], 10);\n      const pr = uci[4] ? uci[4].toUpperCase() : null;\n      const legal = this.getLegalMoves(st, st.turn);\n      return legal.find((x) => x.fromR === fr && x.fromC === fc && x.toR === tr && x.toC === tc && (!pr || x.promo === pr)) || null;\n    },\n    formatMoveNatural(m, lang = \"id\") {\n      if (!m) return \"\";\n      if (lang === \"en\") {\n        if (m.castle === \"K\") return \"kingside castling\";\n        if (m.castle === \"Q\") return \"queenside castling\";\n        return `${PIECE_NAME_EN[m.piece[1]] || \"Piece\"} ${sqNameUpper(m.fromR, m.fromC)} to ${sqNameUpper(m.toR, m.toC)}`;\n      }\n      if (m.castle === \"K\") return \"Rokade pendek\";\n      if (m.castle === \"Q\") return \"Rokade panjang\";\n      const name = PIECE_NAME_ID[m.piece[1]] || \"Bidak\", from = sqNameUpper(m.fromR, m.fromC), to = sqNameUpper(m.toR, m.toC);\n      return m.promo ? `${name} ${from} ke ${to} promosi ${PIECE_NAME_ID[m.promo]}` : `${name} ${from} ke ${to}`;\n    }\n  };\n\n  const SoundDB = {\n    db: null,\n    async init() {\n      if (!window.indexedDB) return;\n      return new Promise((resolve) => {\n        try {\n          const req = indexedDB.open(\"CaturOfflineAudioDB\", 1);\n          req.onupgradeneeded = (e) => { const db = e.target.result; if (!db.objectStoreNames.contains(\"sounds\")) db.createObjectStore(\"sounds\"); };\n          req.onsuccess = (e) => { this.db = e.target.result; resolve(); };\n          req.onerror = () => resolve();\n        } catch { resolve(); }\n      });\n    },\n    async save(key, ab) {\n      if (!this.db) return;\n      return new Promise((resolve) => {\n        try { const tx = this.db.transaction(\"sounds\", \"readwrite\"); tx.objectStore(\"sounds\").put(ab, key); tx.oncomplete = () => resolve(); tx.onerror = () => resolve(); } catch { resolve(); }\n      });\n    },\n    async loadAll() {\n      if (!this.db) return {};\n      return new Promise((resolve) => {\n        try {\n          const tx = this.db.transaction(\"sounds\", \"readonly\"), store = tx.objectStore(\"sounds\"), out = {};\n          const kr = store.getAllKeys();\n          kr.onsuccess = () => {\n            const keys = kr.result || []; if (!keys.length) return resolve(out);\n            let done = 0;\n            keys.forEach((k) => { const g = store.get(k); g.onsuccess = () => { out[k] = g.result; if (++done === keys.length) resolve(out); }; g.onerror = () => { if (++done === keys.length) resolve(out); }; });\n          };\n          kr.onerror = () => resolve(out);\n        } catch { resolve({}); }\n      });\n    }\n  };\n\n  const SFX_LABELS = { move:\"Langkah Biasa\",capture:\"Makan Bidak\",castle:\"Rokade\",check:\"Skak\",promote:\"Promosi Pion\",gameStart:\"Mulai Game\",gameEnd:\"Skakmat / Selesai\" };\n\n  const SoundEngine = {\n    ctx: null, buffers: {}, customBuffers: {}, enabled: true,\n    ensureContext() {\n      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); this.buildSyntheticBuffers(); }\n      if (this.ctx.state === \"suspended\") this.ctx.resume().catch(() => {});\n      return this.ctx;\n    },\n    renderWoodHit(ctx, { dur=0.095, f1=215, f2=460, clickGain=0.52, bodyGain=0.72, decay=38 }) {\n      const sr = ctx.sampleRate, len = Math.floor(sr * dur), buf = ctx.createBuffer(1, len, sr), data = buf.getChannelData(0);\n      let lp = 0;\n      for (let i = 0; i < len; i++) {\n        const t = i / sr, envBody = Math.exp(-t * decay), envClick = Math.exp(-t * 170), pitchDrop = 1 + 0.35 * Math.exp(-t * 95);\n        const body = (Math.sin(2*Math.PI*f1*pitchDrop*t)*0.68 + Math.sin(2*Math.PI*f2*t)*0.32) * envBody * bodyGain;\n        lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38;\n        data[i] = Math.tanh((body + lp * envClick * clickGain) * 1.15);\n      }\n      return buf;\n    },\n    renderChord(ctx, freqs, dur) {\n      const sr = ctx.sampleRate, len = Math.floor(sr * dur), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);\n      for (let i = 0; i < len; i++) {\n        const t = i / sr, env = Math.min(1, t / 0.015) * Math.exp(-t * (5.5 / dur));\n        let v = 0; for (const f of freqs) v += Math.sin(2 * Math.PI * f * t);\n        d[i] = (v / freqs.length) * env * 0.32;\n      }\n      return buf;\n    },\n    buildSyntheticBuffers() {\n      const ctx = this.ctx; if (!ctx) return;\n      this.buffers.move = this.renderWoodHit(ctx, { dur:0.085,f1:205,f2:490,clickGain:0.45,bodyGain:0.78,decay:44 });\n      this.buffers.capture = this.renderWoodHit(ctx, { dur:0.115,f1:165,f2:640,clickGain:0.85,bodyGain:0.92,decay:34 });\n      this.buffers.check = this.renderWoodHit(ctx, { dur:0.14,f1:310,f2:780,clickGain:0.72,bodyGain:0.85,decay:26 });\n      this.buffers.promote = this.renderWoodHit(ctx, { dur:0.16,f1:360,f2:880,clickGain:0.55,bodyGain:0.75,decay:20 });\n      const sr = ctx.sampleRate, cLen = Math.floor(sr * 0.22), cBuf = ctx.createBuffer(1, cLen, sr), cd = cBuf.getChannelData(0), mData = this.buffers.move.getChannelData(0), off = Math.floor(sr * 0.095);\n      for (let i = 0; i < mData.length; i++) { cd[i] += mData[i]*0.9; if (i+off<cLen) cd[i+off] += mData[i]*0.82; }\n      this.buffers.castle = cBuf;\n      this.buffers.gameStart = this.renderChord(ctx, [392, 523.25], 0.24);\n      this.buffers.gameEnd = this.renderChord(ctx, [392, 493.88, 587.33], 0.4);\n    },\n    playSpell(realm) {\n      if (!this.enabled) return;\n      const ctx = this.ensureContext(); if (!ctx) return;\n      const now = ctx.currentTime;\n      const presets = { earth: [110, 146.8, 92.5], sky: [587.3, 880, 1174.6], cosmos: [220, 329.6, 493.9, 740] };\n      const freqs = presets[realm] || presets.cosmos;\n      freqs.forEach((f, idx) => {\n        try {\n          const o = ctx.createOscillator(), g = ctx.createGain();\n          o.type = realm === \"earth\" ? \"sawtooth\" : (realm === \"sky\" ? \"triangle\" : \"sine\");\n          o.frequency.setValueAtTime(f, now + idx * 0.055);\n          o.frequency.exponentialRampToValueAtTime(f * (realm === \"earth\" ? 0.65 : 1.25), now + idx * 0.055 + 0.24);\n          g.gain.setValueAtTime(0.001, now + idx * 0.055);\n          g.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.055 + 0.02);\n          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.28);\n          o.connect(g); g.connect(ctx.destination);\n          o.start(now + idx * 0.055); o.stop(now + idx * 0.055 + 0.3);\n        } catch {}\n      });\n    },\n    playVictoryFanfare() {\n      if (!this.enabled) return;\n      const ctx = this.ensureContext(); if (!ctx) return;\n      const notes = [523.25, 659.25, 783.99, 1046.5], now = ctx.currentTime;\n      notes.forEach((freq, idx) => {\n        try {\n          const osc = ctx.createOscillator(), gain = ctx.createGain();\n          osc.type = \"triangle\"; osc.frequency.setValueAtTime(freq, now + idx * 0.1);\n          gain.gain.setValueAtTime(0.001, now + idx * 0.1);\n          gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.1 + 0.03);\n          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + (idx === 3 ? 0.85 : 0.35));\n          osc.connect(gain); gain.connect(ctx.destination);\n          osc.start(now + idx * 0.1); osc.stop(now + idx * 0.1 + (idx === 3 ? 0.9 : 0.38));\n        } catch {}\n      });\n    },\n    async loadSavedCustomSounds() {\n      await SoundDB.init(); const map = await SoundDB.loadAll(); const ctx = this.ensureContext(); if (!ctx) return;\n      for (const [k, ab] of Object.entries(map)) { try { this.customBuffers[k] = await ctx.decodeAudioData(ab.slice(0)); } catch {} }\n    },\n    async importSound(key, file) {\n      const ctx = this.ensureContext(); if (!ctx || !file) return false;\n      const ab = await file.arrayBuffer(); this.customBuffers[key] = await ctx.decodeAudioData(ab.slice(0));\n      await SoundDB.save(key, ab); return true;\n    },\n    play(name) {\n      if (!this.enabled) return;\n      const ctx = this.ensureContext(); if (!ctx) return;\n      const buf = this.customBuffers[name] || this.buffers[name]; if (!buf) return;\n      try { const src = ctx.createBufferSource(); src.buffer = buf; const g = ctx.createGain(); g.gain.value = 0.85; src.connect(g); g.connect(ctx.destination); src.start(0); } catch {}\n    }\n  };\n\n  const Confetti = {\n    raf: null, particles: [], stopAt: 0,\n    launch() {\n      const canvas = document.getElementById(\"confettiCanvas\"); if (!canvas) return;\n      const ctx = canvas.getContext(\"2d\"); canvas.width = window.innerWidth; canvas.height = window.innerHeight; canvas.classList.remove(\"hidden\");\n      const colors = [\"#f5c451\",\"#81b64c\",\"#ffffff\",\"#38bdf8\",\"#f472b6\",\"#fb923c\"];\n      this.particles = Array.from({ length: 120 }, () => ({ x:canvas.width*(0.2+Math.random()*0.6), y:canvas.height*0.35+(Math.random()-0.5)*80, vx:(Math.random()-0.5)*12, vy:-6-Math.random()*10, size:5+Math.random()*6, color:colors[Math.floor(Math.random()*colors.length)], rot:Math.random()*Math.PI*2, vr:(Math.random()-0.5)*0.25, life:1 }));\n      this.stopAt = Date.now() + 4200; cancelAnimationFrame(this.raf);\n      const tick = () => {\n        ctx.clearRect(0, 0, canvas.width, canvas.height); const now = Date.now(); let alive = 0;\n        for (const p of this.particles) {\n          p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.vx *= 0.99; p.rot += p.vr;\n          if (now > this.stopAt - 900) p.life = Math.max(0, p.life - 0.025);\n          if (p.y < canvas.height + 30 && p.life > 0) { alive++; ctx.save(); ctx.globalAlpha = p.life; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.62); ctx.restore(); }\n        }\n        if (alive > 0 && now < this.stopAt) this.raf = requestAnimationFrame(tick);\n        else { ctx.clearRect(0,0,canvas.width,canvas.height); canvas.classList.add(\"hidden\"); }\n      };\n      this.raf = requestAnimationFrame(tick);\n    },\n    stop() { cancelAnimationFrame(this.raf); document.getElementById(\"confettiCanvas\")?.classList.add(\"hidden\"); }\n  };\n\n  const PST = {\n    P:[[0,0,0,0,0,0,0,0],[50,50,50,50,50,50,50,50],[10,10,20,30,30,20,10,10],[5,5,10,27,27,10,5,5],[0,0,0,24,24,0,0,0],[5,-5,-10,0,0,-10,-5,5],[5,10,10,-22,-22,10,10,5],[0,0,0,0,0,0,0,0]],\n    N:[[-50,-40,-30,-30,-30,-30,-40,-50],[-40,-20,0,0,0,0,-20,-40],[-30,0,10,15,15,10,0,-30],[-30,5,15,20,20,15,5,-30],[-30,0,15,20,20,15,0,-30],[-30,5,10,15,15,10,5,-30],[-40,-20,0,5,5,0,-20,-40],[-50,-40,-30,-30,-30,-30,-40,-50]],\n    B:[[-20,-10,-10,-10,-10,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,10,10,5,0,-10],[-10,5,5,10,10,5,5,-10],[-10,0,10,10,10,10,0,-10],[-10,10,10,10,10,10,10,-10],[-10,5,0,0,0,0,5,-10],[-20,-10,-10,-10,-10,-10,-10,-20]],\n    R:[[0,0,0,0,0,0,0,0],[5,10,10,10,10,10,10,5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[0,0,0,5,5,0,0,0]],\n    Q:[[-20,-10,-10,-5,-5,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,5,5,5,0,-10],[-5,0,5,5,5,5,0,-5],[0,0,5,5,5,5,0,-5],[-10,5,5,5,5,5,0,-10],[-10,0,5,0,0,0,0,-10],[-20,-10,-10,-5,-5,-10,-10,-20]],\n    K:[[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-20,-30,-30,-40,-40,-30,-30,-20],[-10,-20,-20,-20,-20,-20,-20,-10],[20,20,0,0,0,0,20,20],[20,30,10,0,0,10,30,20]]\n  };\n\n  const AIEngine = {\n    book: {\n      \"e4\": [\"e7e5\",\"c7c5\",\"e7e6\",\"c7c6\"],\n      \"d4\": [\"d7d5\",\"g8f6\"],\n      \"e4 e5\": [\"g1f3\",\"f1c4\",\"b1c3\"],\n      \"e4 e5 Nf3\": [\"b8c6\",\"g8f6\"],\n      \"e4 e5 Nf3 Nc6\": [\"f1b5\",\"f1c4\",\"d2d4\"],\n      \"e4 c5\": [\"g1f3\",\"b1c3\"],\n      \"d4 d5\": [\"c2c4\",\"c1f4\",\"g1f3\"],\n      \"d4 Nf6\": [\"c2c4\",\"c1f4\",\"g1f3\"]\n    },\n    pickBookMove(st, sanHist) {\n      if (!sanHist || sanHist.length > 6) return null;\n      const key = sanHist.join(\" \");\n      const list = this.book[key];\n      if (!list || !list.length) return null;\n      const uci = list[Math.floor(Math.random() * list.length)];\n      return Chess.parseUCI(st, uci);\n    },\n    evalStatic(st) {\n      let score = 0, b = st.board, wB = 0, bB = 0;\n      for (let r=0;r<8;r++) for (let c=0;c<8;c++) {\n        const p = b[r][c]; if (!p) continue;\n        if (p === \"wB\") wB++; else if (p === \"bB\") bB++;\n        const val = PIECE_VALUE[p[1]] + PST[p[1]][p[0]===\"w\"?r:7-r][c];\n        score += p[0] === \"w\" ? val : -val;\n      }\n      if (wB >= 2) score += 35;\n      if (bB >= 2) score -= 35;\n      return score;\n    },\n    orderMoves(moves) {\n      return moves.sort((a,b) => ((b.capture?10*PIECE_VALUE[b.capture[1]]-PIECE_VALUE[b.piece[1]]:0)+(b.promo?800:0)) - ((a.capture?10*PIECE_VALUE[a.capture[1]]-PIECE_VALUE[a.piece[1]]:0)+(a.promo?800:0)));\n    },\n    search(st, depth, alpha, beta, maximizing, deadline) {\n      if (Date.now() > deadline) return this.evalStatic(st);\n      const legal = Chess.getLegalMoves(st, st.turn);\n      if (!legal.length) return Chess.isInCheck(st, st.turn) ? (maximizing ? -100000 - depth*100 : 100000 + depth*100) : 0;\n      if (depth <= 0) return this.quiesce(st, alpha, beta, maximizing, 2, deadline);\n      this.orderMoves(legal);\n      if (maximizing) {\n        let best = -Infinity;\n        for (const m of legal) { const v = this.search(Chess.applyMoveFast(st,m), depth-1, alpha, beta, false, deadline); if (v>best) best=v; if (best>alpha) alpha=best; if (beta<=alpha) break; }\n        return best;\n      } else {\n        let best = Infinity;\n        for (const m of legal) { const v = this.search(Chess.applyMoveFast(st,m), depth-1, alpha, beta, true, deadline); if (v<best) best=v; if (best<beta) beta=best; if (beta<=alpha) break; }\n        return best;\n      }\n    },\n    quiesce(st, alpha, beta, maximizing, qDepth, deadline) {\n      const stand = this.evalStatic(st); if (qDepth <= 0 || Date.now() > deadline) return stand;\n      if (maximizing) {\n        if (stand >= beta) return beta; if (stand > alpha) alpha = stand;\n        for (const m of this.orderMoves(Chess.getLegalMoves(st, st.turn).filter((x) => x.capture || x.promo))) { const v = this.quiesce(Chess.applyMoveFast(st,m), alpha, beta, false, qDepth-1, deadline); if (v>=beta) return beta; if (v>alpha) alpha=v; }\n        return alpha;\n      } else {\n        if (stand <= alpha) return alpha; if (stand < beta) beta = stand;\n        for (const m of this.orderMoves(Chess.getLegalMoves(st, st.turn).filter((x) => x.capture || x.promo))) { const v = this.quiesce(Chess.applyMoveFast(st,m), alpha, beta, true, qDepth-1, deadline); if (v<=alpha) return alpha; if (v<beta) beta=v; }\n        return beta;\n      }\n    },\n    findMateInOne(st) {\n      for (const m of Chess.getLegalMoves(st, st.turn)) {\n        const next = Chess.applyMoveFast(st, m);\n        if (Chess.isInCheck(next, next.turn) && Chess.getLegalMoves(next, next.turn).length === 0) return m;\n      }\n      return null;\n    },\n    analyze(st, depth = 2, maxMs = 220, randomness = 0) {\n      const legal = Chess.getLegalMoves(st, st.turn);\n      if (!legal.length) return { bestMove: null, score: 0, mateMove: null };\n      const mateIn1 = this.findMateInOne(st);\n      if (mateIn1) return { bestMove: mateIn1, score: st.turn === \"w\" ? 99999 : -99999, mateMove: mateIn1 };\n      const maximizing = st.turn === \"w\", deadline = Date.now() + maxMs, scored = [];\n      for (const m of this.orderMoves(legal.slice())) scored.push({ move: m, score: this.search(Chess.applyMoveFast(st, m), depth-1, -Infinity, Infinity, !maximizing, deadline) });\n      scored.sort((a,b) => maximizing ? b.score - a.score : a.score - b.score);\n      let chosen = scored[0];\n      if (randomness > 0 && scored.length > 1 && Math.random() < randomness) { const pool = scored.slice(0, Math.min(3, scored.length)); chosen = pool[Math.floor(Math.random()*pool.length)]; }\n      return { bestMove: chosen.move, score: chosen.score, mateMove: null };\n    }\n  };\n\n\n  /* ========================================================================\n     STOCKFISH ENGINE (WASM/JS WEB WORKER WITH AUTOMATIC OFFLINE FALLBACK)\n     ======================================================================== */\n  const StockfishEngine = {\n    worker: null,\n    ready: false,\n    busy: false,\n    pending: null,\n    lastScore: 0,\n    tried: false,\n\n    init() {\n      if (this.tried || typeof Worker === \"undefined\") return;\n      this.tried = true;\n      const urls = [\n        \"https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js\",\n        \"https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js\"\n      ];\n      const boot = (idx) => {\n        if (idx >= urls.length) return;\n        try {\n          const code = `try{importScripts(${JSON.stringify(urls[idx])});}catch(e){postMessage(\"SF_ERR\");}`;\n          const blob = new Blob([code], { type: \"application/javascript\" });\n          const w = new Worker(URL.createObjectURL(blob));\n          this.worker = w;\n          let gotUci = false;\n          const failTimer = setTimeout(() => {\n            if (!gotUci) { try { w.terminate(); } catch {} this.worker = null; boot(idx + 1); }\n          }, 4500);\n\n          w.onmessage = (e) => {\n            const line = String(e.data || \"\");\n            if (line === \"SF_ERR\") { clearTimeout(failTimer); try { w.terminate(); } catch {} this.worker = null; boot(idx + 1); return; }\n            if (line.includes(\"uciok\")) { gotUci = true; clearTimeout(failTimer); w.postMessage(\"isready\"); return; }\n            if (line.includes(\"readyok\")) {\n              this.ready = true;\n              const sub = document.querySelector(\".brand-sub\");\n              if (sub) sub.textContent = \"Stockfish · AI Live\";\n              return;\n            }\n            if (this.pending && line.startsWith(\"info \")) {\n              const cm = line.match(/score (cp|mate) (-?\\d+)/);\n              if (cm) {\n                const raw = parseInt(cm[2], 10);\n                const val = cm[1] === \"mate\" ? (raw > 0 ? 99999 : -99999) : raw;\n                this.lastScore = this.pending.turn === \"w\" ? val : -val;\n              }\n            }\n            if (this.pending && line.startsWith(\"bestmove \")) {\n              const uci = line.split(\" \")[1];\n              const p = this.pending;\n              this.pending = null;\n              this.busy = false;\n              clearTimeout(p.timer);\n              const move = Chess.parseUCI(p.st, uci);\n              p.resolve({ bestMove: move, score: this.lastScore, engine: \"stockfish\" });\n            }\n          };\n          w.onerror = () => { clearTimeout(failTimer); try { w.terminate(); } catch {} this.worker = null; this.ready = false; boot(idx + 1); };\n          w.postMessage(\"uci\");\n        } catch { boot(idx + 1); }\n      };\n      boot(0);\n    },\n\n    analyze(st, { skill = 20, movetime = 240, searchmoves = null } = {}) {\n      if (!this.ready || !this.worker) return Promise.resolve(null);\n      return new Promise((resolve) => {\n        if (this.pending) {\n          clearTimeout(this.pending.timer);\n          try { this.worker.postMessage(\"stop\"); } catch {}\n          this.pending.resolve(null);\n          this.pending = null;\n        }\n        this.busy = true;\n        this.lastScore = 0;\n        const timer = setTimeout(() => {\n          if (this.pending) {\n            try { this.worker.postMessage(\"stop\"); } catch {}\n            const p = this.pending; this.pending = null; this.busy = false;\n            p.resolve(null);\n          }\n        }, movetime + 900);\n        this.pending = { st, turn: st.turn, resolve, timer };\n        try {\n          this.worker.postMessage(`setoption name Skill Level value ${Math.max(0, Math.min(20, skill))}`);\n          this.worker.postMessage(`position fen ${Chess.toFEN(st)}`);\n          const sm = Array.isArray(searchmoves) && searchmoves.length ? ` searchmoves ${searchmoves.join(\" \")}` : \"\";\n          this.worker.postMessage(`go movetime ${movetime}${sm}`);\n        } catch {\n          clearTimeout(timer); this.pending = null; this.busy = false; resolve(null);\n        }\n      });\n    },\n\n    terminate() {\n      if (this.pending) { clearTimeout(this.pending.timer); this.pending = null; }\n      if (this.worker) { try { this.worker.terminate(); } catch {} this.worker = null; }\n      this.ready = false; this.busy = false;\n    }\n  };\n\n  /* ========================================================================\n     FIXED AI LIVE VOICECOACH (ZERO-DELAY LATEST-WINS + LOCAL-FIRST + ANTI-STUCK)\n     ======================================================================== */\n  const VoiceCoach = {\n    isSpeaking: false,\n    voices: [],\n    watchdog: null,\n    startCheck: null,\n    speakDelay: null,\n    resumeBeat: null,\n    seqId: 0,\n    piperModule: null,\n    piperReady: false,\n    kokoroModel: null,\n    kokoroReady: false,\n    neuralLoading: false,\n    settings: { engine: \"browser\", voiceEnabled: true, whiteGender: \"female\", blackGender: \"male\", femaleVoiceURI: \"\", maleVoiceURI: \"\", rate: 1.05 },\n\n    getSynth() {\n      try {\n        if (window.parent && window.parent !== window && window.parent.speechSynthesis) return window.parent.speechSynthesis;\n      } catch {}\n      return window.speechSynthesis || null;\n    },\n\n    init() {\n      this.loadVoices();\n      const synth = this.getSynth();\n      if (synth) {\n        try { synth.addEventListener?.(\"voiceschanged\", () => this.loadVoices()); } catch {}\n        synth.onvoiceschanged = () => this.loadVoices();\n        setTimeout(() => this.loadVoices(), 250);\n        setTimeout(() => this.loadVoices(), 1000);\n      }\n      const unlock = () => {\n        SoundEngine.ensureContext();\n        const s = this.getSynth();\n        if (s) { try { s.resume(); } catch {} }\n        document.removeEventListener(\"pointerdown\", unlock, true);\n        document.removeEventListener(\"keydown\", unlock, true);\n      };\n      document.addEventListener(\"pointerdown\", unlock, true);\n      document.addEventListener(\"keydown\", unlock, true);\n    },\n\n    loadVoices() {\n      const synth = this.getSynth();\n      if (!synth) return;\n      const all = synth.getVoices() || [];\n      if (!all.length) return;\n      this.voices = all;\n      this.autoSelectBestVoices();\n      UI.populateVoiceSelects();\n    },\n\n    autoSelectBestVoices() {\n      const idVoices = this.voices.filter((v) => /^id/i.test(v.lang) || /indones/i.test(v.name));\n      const pool = idVoices.length ? idVoices : this.voices;\n      if (!pool.length) return;\n\n      // Prioritize LOCAL Indonesian voices and cleanly separate Male vs Female ID voices\n      const scoreVoice = (v, wantMale) => {\n        let s = 0;\n        const n = (v.name + \" \" + v.lang).toLowerCase();\n        if (v.localService) s += 120;\n        else s -= 80;\n        if (/online|remote|cloud/.test(n)) s -= 90;\n        if (/^id/.test(v.lang.toLowerCase()) || /indones/.test(n)) s += 90;\n        if (wantMale && /ardi|male|pria|laki|dfz|ide|andika|budi|david|daniel|alex|indonesian.*2/.test(n)) s += 45;\n        if (!wantMale && /gadis|female|wanita|perempuan|damayanti|idc|idd|siti|samantha|indonesian.*1/.test(n)) s += 45;\n        return s;\n      };\n\n      if (!this.settings.femaleVoiceURI) {\n        const bestF = [...pool].sort((a, b) => scoreVoice(b, false) - scoreVoice(a, false))[0];\n        if (bestF) this.settings.femaleVoiceURI = bestF.voiceURI;\n      }\n      if (!this.settings.maleVoiceURI) {\n        const bestM = [...pool].sort((a, b) => scoreVoice(b, true) - scoreVoice(a, true))[0];\n        if (bestM) this.settings.maleVoiceURI = bestM.voiceURI;\n      }\n    },\n\n    getGenderForColor(color) { return color === \"w\" ? this.settings.whiteGender : this.settings.blackGender; },\n\n    getValidBrowserVoice(gender) {\n      const synth = this.getSynth();\n      if (!synth) return null;\n      const live = synth.getVoices() || this.voices;\n      if (!live.length) return null;\n      const uri = gender === \"female\" ? this.settings.femaleVoiceURI : this.settings.maleVoiceURI;\n      const picked = live.find((v) => v.voiceURI === uri);\n      if (picked && picked.localService) return picked;\n      const localId = live.find((v) => v.localService && /^id/i.test(v.lang));\n      if (localId) return localId;\n      return picked || live.find((v) => /^id/i.test(v.lang)) || null;\n    },\n\n    async loadNeuralModel(engine) {\n      if (this.neuralLoading) return;\n      this.neuralLoading = true;\n      UI.setNeuralProgress(5, `Memuat ${engine === \"piper\" ? \"Piper TTS (id_ID)\" : \"Kokoro-82M\"}...`);\n      try {\n        if (engine === \"piper\") {\n          const mod = await import(\"https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web/+esm\");\n          this.piperModule = mod;\n          if (typeof mod.download === \"function\") {\n            await mod.download(\"id_ID-news_tts-medium\", (p) => { const pct = p && p.total ? Math.round((p.loaded/p.total)*100) : 50; UI.setNeuralProgress(pct, `Mengunduh Piper id_ID (${pct}%)...`); });\n          }\n          this.piperReady = true;\n          UI.setNeuralProgress(100, \"✅ Piper TTS (Bahasa Indonesia) siap offline!\");\n          UI.toast(\"Piper TTS Neural aktif!\");\n        } else if (engine === \"kokoro\") {\n          const mod = await import(\"https://cdn.jsdelivr.net/npm/kokoro-js/+esm\");\n          UI.setNeuralProgress(25, \"Mengunduh Kokoro-82M Neural...\");\n          this.kokoroModel = await mod.KokoroTTS.from_pretrained(\"onnx-community/Kokoro-82M-v1.0-ONNX\", {\n            dtype: \"q8\", device: \"wasm\",\n            progress_callback: (info) => { if (info && typeof info.progress === \"number\") UI.setNeuralProgress(Math.min(99, Math.round(info.progress)), `Mengunduh Kokoro-82M (${Math.round(info.progress)}%)...`); }\n          });\n          this.kokoroReady = true;\n          UI.setNeuralProgress(100, \"✅ Kokoro-82M Neural siap offline!\");\n          UI.toast(\"Kokoro-82M Neural aktif!\");\n        }\n      } catch {\n        UI.setNeuralProgress(0, \"⚠️ Gagal memuat Neural (butuh internet 1x). Memakai Browser TTS.\");\n        UI.toast(\"Beralih ke Browser TTS lokal.\");\n      } finally { this.neuralLoading = false; }\n    },\n\n    clearQueue() {\n      this.seqId++;\n      this.isSpeaking = false;\n      clearTimeout(this.watchdog);\n      clearTimeout(this.startCheck);\n      clearTimeout(this.speakDelay);\n      clearInterval(this.resumeBeat);\n      UI.setSpeakingWave(false);\n      const synth = this.getSynth();\n      if (synth) { try { synth.cancel(); } catch {} }\n    },\n\n    // CRITICAL FIX: Latest-Wins (zero backlog delay!) — immediately interrupts stale speech\n    enqueue(item) {\n      const gender = this.getGenderForColor(item.color);\n      UI.renderCoachMessage(item.color, gender, item.badge, item.text, item.opening);\n      if (!this.settings.voiceEnabled) return;\n\n      this.clearQueue();\n      const mySeq = this.seqId;\n      this.isSpeaking = true;\n      UI.setSpeakingWave(true);\n\n      const finish = () => {\n        if (this.seqId !== mySeq) return;\n        clearTimeout(this.watchdog);\n        clearTimeout(this.startCheck);\n        clearInterval(this.resumeBeat);\n        this.isSpeaking = false;\n        UI.setSpeakingWave(false);\n      };\n\n      if (this.settings.engine === \"piper\" && this.piperReady && this.piperModule) {\n        this.speakPiper(item.text, gender, finish).then((ok) => { if (!ok && this.seqId === mySeq) this.speakBrowser(item.text, gender, finish, false, mySeq); });\n        return;\n      }\n      if (this.settings.engine === \"kokoro\" && this.kokoroReady && this.kokoroModel) {\n        this.speakKokoro(item.textEn || item.text, gender, finish).then((ok) => { if (!ok && this.seqId === mySeq) this.speakBrowser(item.text, gender, finish, false, mySeq); });\n        return;\n      }\n      // 60ms gap after cancel() prevents Chrome/Android from silently dropping speak()\n      this.speakDelay = setTimeout(() => {\n        if (this.seqId !== mySeq) return;\n        this.speakBrowser(item.text, gender, finish, false, mySeq);\n      }, 60);\n    },\n\n    async speakPiper(text, gender, onDone) {\n      try {\n        const wavBlob = await this.piperModule.predict({ text, voiceId: \"id_ID-news_tts-medium\" });\n        const ctx = SoundEngine.ensureContext(); if (!ctx || !wavBlob) return false;\n        const audioBuf = await ctx.decodeAudioData(await wavBlob.arrayBuffer());\n        const src = ctx.createBufferSource(); src.buffer = audioBuf;\n        src.playbackRate.value = this.settings.rate * (gender === \"female\" ? 1.05 : 0.94);\n        src.connect(ctx.destination); src.onended = onDone; src.start(0);\n        this.watchdog = setTimeout(onDone, (audioBuf.duration * 1000) / src.playbackRate.value + 1200);\n        return true;\n      } catch { return false; }\n    },\n\n    async speakKokoro(text, gender, onDone) {\n      try {\n        const res = await this.kokoroModel.generate(text, { voice: gender === \"female\" ? \"af_heart\" : \"am_adam\" });\n        const ctx = SoundEngine.ensureContext(); if (!ctx || !res || !res.audio) return false;\n        const audioBuf = ctx.createBuffer(1, res.audio.length, res.sampling_rate || 24000);\n        audioBuf.getChannelData(0).set(res.audio);\n        const src = ctx.createBufferSource(); src.buffer = audioBuf; src.playbackRate.value = this.settings.rate;\n        src.connect(ctx.destination); src.onended = onDone; src.start(0);\n        this.watchdog = setTimeout(onDone, (audioBuf.duration * 1000) / this.settings.rate + 1200);\n        return true;\n      } catch { return false; }\n    },\n\n    speakBrowser(text, gender, onDone, isRetry, mySeq) {\n      const synth = this.getSynth();\n      if (!synth || this.seqId !== mySeq) { onDone(); return; }\n      try {\n        if (synth.paused) synth.resume();\n        const utt = new SpeechSynthesisUtterance(text);\n        utt.lang = \"id-ID\";\n        if (!isRetry) {\n          const v = this.getValidBrowserVoice(gender);\n          if (v) { utt.voice = v; utt.lang = v.lang || \"id-ID\"; }\n        }\n        const sameV = !this.settings.femaleVoiceURI || !this.settings.maleVoiceURI || this.settings.femaleVoiceURI === this.settings.maleVoiceURI;\n        utt.pitch = gender === \"female\" ? (sameV ? 1.18 : 1.06) : (sameV ? 0.76 : 0.88);\n        utt.rate = Math.max(0.8, Math.min(1.35, this.settings.rate * (gender === \"female\" ? 1.03 : 0.96)));\n        utt.volume = 1.0;\n\n        let started = false;\n        utt.onstart = () => { started = true; clearTimeout(this.startCheck); };\n        utt.onend = onDone;\n        utt.onerror = () => {\n          if (!isRetry && this.seqId === mySeq) {\n            try { synth.cancel(); } catch {}\n            this.speakDelay = setTimeout(() => { if (this.seqId === mySeq) this.speakBrowser(text, gender, onDone, true, mySeq); }, 70);\n          } else onDone();\n        };\n\n        window.__activeCoachUtterance = utt;\n        clearInterval(this.resumeBeat);\n        this.resumeBeat = setInterval(() => {\n          if (this.seqId !== mySeq) { clearInterval(this.resumeBeat); return; }\n          try { if (synth.paused) synth.resume(); } catch {}\n        }, 2000);\n\n        clearTimeout(this.startCheck);\n        if (!isRetry) {\n          this.startCheck = setTimeout(() => {\n            if (!started && this.seqId === mySeq) {\n              try { synth.cancel(); } catch {}\n              this.speakDelay = setTimeout(() => { if (this.seqId === mySeq) this.speakBrowser(text, gender, onDone, true, mySeq); }, 70);\n            }\n          }, 700);\n        }\n\n        const estMs = Math.max(2600, Math.min(8500, (text.length * 85) / this.settings.rate + 1600));\n        clearTimeout(this.watchdog);\n        this.watchdog = setTimeout(onDone, estMs);\n\n        synth.speak(utt);\n      } catch { onDone(); }\n    }\n  };\n\n  const OPENINGS = [\n    { moves:\"e4 e5 Nf3 Nc6 Bb5\",name:\"Pembukaan Ruy Lopez\" },{ moves:\"e4 e5 Nf3 Nc6 Bc4\",name:\"Pembukaan Italia\" },\n    { moves:\"e4 e5 Nf3 Nc6 d4\",name:\"Pembukaan Skotlandia\" },{ moves:\"e4 e5 Nf3 Nc6 Nc3 Nf6\",name:\"Pembukaan Empat Kuda\" },\n    { moves:\"e4 e5 Bc4\",name:\"Pembukaan Gajah\" },{ moves:\"e4 e5 f4\",name:\"Gambit Raja\" },\n    { moves:\"e4 c5\",name:\"Pertahanan Sisilia\" },{ moves:\"e4 e6\",name:\"Pertahanan Prancis\" },\n    { moves:\"e4 c6\",name:\"Pertahanan Caro-Kann\" },{ moves:\"e4 d5\",name:\"Pertahanan Skandinavia\" },\n    { moves:\"d4 d5 c4\",name:\"Gambit Menteri\" },{ moves:\"d4 d5 Bf4\",name:\"Sistem London\" },\n    { moves:\"d4 Nf6 c4 g6\",name:\"Pertahanan Hindia Raja\" },{ moves:\"d4 Nf6 Bf4\",name:\"Sistem London\" },\n    { moves:\"c4\",name:\"Pembukaan Inggris\" },{ moves:\"Nf3\",name:\"Pembukaan Reti\" }\n  ];\n\n  const CoachAI = {\n    detectOpening(sanHistory) {\n      const line = sanHistory.join(\" \"); let found = null;\n      for (const op of OPENINGS) if (line.startsWith(op.moves) && (!found || op.moves.length > found.moves.length)) found = op;\n      return found ? found.name : null;\n    },\n    classifyAndComment({ moverColor, move, prevEval, newEval, bestMoveBefore, mateBefore, nextState, sanHistory, statusAfter }) {\n      const who = moverColor === \"w\" ? \"Putih\" : \"Hitam\", whoEn = moverColor === \"w\" ? \"White\" : \"Black\";\n      const opening = this.detectOpening(sanHistory);\n      const playedId = Chess.formatMoveNatural(move, \"id\"), playedEn = Chess.formatMoveNatural(move, \"en\");\n      const bestId = bestMoveBefore ? Chess.formatMoveNatural(bestMoveBefore, \"id\") : \"\", bestEn = bestMoveBefore ? Chess.formatMoveNatural(bestMoveBefore, \"en\") : \"\";\n      const sameAsBest = bestMoveBefore && bestMoveBefore.fromR === move.fromR && bestMoveBefore.fromC === move.fromC && bestMoveBefore.toR === move.toR && bestMoveBefore.toC === move.toC;\n      const loss = moverColor === \"w\" ? (prevEval - newEval) : (newEval - prevEval);\n      const acc = Math.max(5, Math.min(100, Math.round(100 - Math.max(0, loss) * 0.22)));\n\n      if (statusAfter.over && statusAfter.type === \"checkmate\") return { cls:\"brilliant\",symbol:\"!!\",label:\"Skakmat!\",acc:100,opening,text:`${who}, luar biasa! ${playedId} langsung menutup permainan dengan skakmat!`,textEn:`${whoEn}, brilliant! ${playedEn} delivers checkmate!` };\n      if (mateBefore && !sameAsBest) return { cls:\"blunder\",symbol:\"??\",label:\"Terlewat Skakmat\",acc:10,opening,suggestMove:mateBefore,text:`${who}, kamu bisa skakmat saat ${Chess.formatMoveNatural(mateBefore,\"id\")}! Sayang terlewat.`,textEn:`${whoEn}, you had checkmate with ${Chess.formatMoveNatural(mateBefore,\"en\")}!` };\n      const oppMate = AIEngine.findMateInOne(nextState);\n      if (oppMate) return { cls:\"blunder\",symbol:\"??\",label:\"Blunder Fatal\",acc:5,opening,suggestMove:bestMoveBefore,text:`${who}, hati-hati! ${playedId} membuka skakmat lawan.${bestId?` Seharusnya ${bestId}.`:\"\"}`,textEn:`${whoEn}, careful! ${playedEn} allows checkmate.` };\n\n      let cls = \"good\", symbol = \"✓\", label = \"Bagus\";\n      if (loss <= 15 && (sameAsBest || move.capture || move.castle)) { cls=\"best\";symbol=\"★\";label=\"Terbaik\"; }\n      else if (loss >= 220) { cls=\"blunder\";symbol=\"??\";label=\"Blunder\"; }\n      else if (loss >= 110) { cls=\"mistake\";symbol=\"?\";label=\"Kesalahan\"; }\n      else if (loss >= 55) { cls=\"inaccuracy\";symbol=\"?!\";label=\"Kurang Akurat\"; }\n\n      let text = \"\", textEn = \"\";\n      if (cls === \"blunder\") { text = `${who}, blunder saat ${playedId}!${bestId && !sameAsBest ? ` Seharusnya ${bestId}.` : \" Posisimu terancam.\"}`; textEn = `${whoEn}, blunder with ${playedEn}.`; }\n      else if (cls === \"mistake\") { text = `${who}, kurang tepat saat ${playedId}.${bestId && !sameAsBest ? ` Lebih kuat ${bestId}.` : \"\"}`; textEn = `${whoEn}, mistake with ${playedEn}.`; }\n      else if (cls === \"inaccuracy\") { text = `${who}, ${playedId} agak kurang akurat.${bestId && !sameAsBest ? ` Pertimbangkan ${bestId}.` : \"\"}`; textEn = `${whoEn}, ${playedEn} is slightly inaccurate.`; }\n      else if (move.castle) { text = `${who}, ${playedId} sangat baik! Rajamu lebih aman.`; textEn = `${whoEn}, great castling!`; }\n      else if (opening && sanHistory.length <= 8 && cls === \"best\") { text = `${who}, bagus sekali! ${playedId} mengikuti ${opening}.`; textEn = `${whoEn}, solid opening move.`; }\n      else if (Chess.isInCheck(nextState, nextState.turn)) { text = `${who}, skak tajam lewat ${playedId}!`; textEn = `${whoEn}, sharp check with ${playedEn}!`; }\n      else if (cls === \"best\") { text = `${who}, langkah terbaik! ${playedId} memperkuat posisimu.`; textEn = `${whoEn}, best move!`; }\n      else { text = `${who}, ${playedId} cukup solid.`; textEn = `${whoEn}, ${playedEn} is solid.`; }\n      return { cls, symbol, label, acc, opening, suggestMove: (cls === \"blunder\" || cls === \"mistake\") ? bestMoveBefore : null, text, textEn };\n    }\n  };\n\n\n  /* ========================================================================\n     PURE-JS QR CODE ENCODER (ISO/IEC 18004, BYTE MODE, ECC-L, V1-12) + SCANNER\n     ======================================================================== */\n  const QRCodec = (() => {\n    const VER = {\n      1:[26,7,1,19,0,0,[]], 2:[44,10,1,34,0,0,[6,18]], 3:[70,15,1,55,0,0,[6,22]],\n      4:[100,20,1,80,0,0,[6,26]], 5:[134,26,1,108,0,0,[6,30]], 6:[172,18,2,68,0,0,[6,34]],\n      7:[196,20,2,78,0,0,[6,22,38]], 8:[242,24,2,97,0,0,[6,24,42]], 9:[292,30,2,116,0,0,[6,26,46]],\n      10:[346,18,2,68,2,69,[6,28,50]], 11:[404,20,4,81,0,0,[6,30,54]], 12:[466,24,2,92,2,93,[6,32,58]]\n    };\n    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);\n    for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }\n    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];\n    const gmul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;\n    const rsRem = (data, deg) => {\n      let gen = [1];\n      for (let i = 0; i < deg; i++) {\n        const nxt = new Array(gen.length + 1).fill(0);\n        for (let j = 0; j < gen.length; j++) { nxt[j] ^= gen[j]; nxt[j + 1] ^= gmul(gen[j], EXP[i]); }\n        gen = nxt;\n      }\n      const buf = data.concat(new Array(deg).fill(0));\n      for (let i = 0; i < data.length; i++) {\n        const c = buf[i];\n        if (c) for (let j = 1; j < gen.length; j++) buf[i + j] ^= gmul(gen[j], c);\n      }\n      return buf.slice(data.length);\n    };\n    function encode(text) {\n      const raw = new TextEncoder().encode(text);\n      let ver = 0;\n      for (let v = 1; v <= 12; v++) {\n        const c = VER[v], cap = c[2]*c[3] + c[4]*c[5], cc = v < 10 ? 8 : 16;\n        if (4 + cc + raw.length * 8 <= cap * 8) { ver = v; break; }\n      }\n      if (!ver) return null;\n      const [, ec, b1, d1, b2, d2, align] = VER[ver], cap = b1*d1 + b2*d2, cc = ver < 10 ? 8 : 16;\n      const bits = [];\n      const push = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };\n      push(4, 4); push(raw.length, cc);\n      for (const b of raw) push(b, 8);\n      push(0, Math.min(4, cap * 8 - bits.length));\n      while (bits.length % 8) bits.push(0);\n      const cw = [];\n      for (let i = 0; i < bits.length; i += 8) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]; cw.push(v); }\n      for (let pi = 0; cw.length < cap; pi ^= 1) cw.push(pi ? 0x11 : 0xec);\n      const bd = [], be = [];\n      let off = 0;\n      for (const [cnt, dl] of [[b1, d1], [b2, d2]]) for (let k = 0; k < cnt; k++) { const blk = cw.slice(off, off + dl); off += dl; bd.push(blk); be.push(rsRem(blk, ec)); }\n      const fin = [], maxD = Math.max(...bd.map((x) => x.length));\n      for (let i = 0; i < maxD; i++) for (const b of bd) if (i < b.length) fin.push(b[i]);\n      for (let i = 0; i < ec; i++) for (const b of be) fin.push(b[i]);\n      const sz = ver * 4 + 17, mat = Array.from({ length: sz }, () => new Uint8Array(sz)), fn = Array.from({ length: sz }, () => new Uint8Array(sz));\n      const setF = (r, c, v) => { if (r >= 0 && r < sz && c >= 0 && c < sz) { mat[r][c] = v ? 1 : 0; fn[r][c] = 1; } };\n      for (const [fr, fc] of [[0,0],[0,sz-7],[sz-7,0]]) for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {\n        const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;\n        setF(fr + dr, fc + dc, in7 && (dr===0||dr===6||dc===0||dc===6||(dr>=2&&dr<=4&&dc>=2&&dc<=4)));\n      }\n      for (const ar of align) for (const ac of align) { if (fn[ar][ac]) continue; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setF(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1); }\n      for (let i = 8; i < sz - 8; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }\n      setF(sz - 8, 8, 1);\n      for (let i = 0; i < 9; i++) { if (!fn[8][i]) setF(8, i, 0); if (!fn[i][8]) setF(i, 8, 0); }\n      for (let i = 0; i < 8; i++) { setF(8, sz - 1 - i, 0); setF(sz - 1 - i, 8, 0); }\n      if (ver >= 7) {\n        let rem = ver << 12; for (let i = 17; i >= 12; i--) if (rem & (1 << i)) rem ^= 0x1f25 << (i - 12);\n        const vi = (ver << 12) | rem;\n        for (let i = 0; i < 18; i++) { const bit = (vi >> i) & 1, a = sz - 11 + (i % 3), b = Math.floor(i / 3); setF(a, b, bit); setF(b, a, bit); }\n      }\n      const ab = []; for (const x of fin) for (let i = 7; i >= 0; i--) ab.push((x >> i) & 1);\n      for (let c = sz - 1, bi = 0, up = true; c > 0; c -= 2, up = !up) {\n        if (c === 6) c--;\n        for (let step = 0; step < sz; step++) {\n          const r = up ? sz - 1 - step : step;\n          for (const dc of [0, -1]) { const cc = c + dc; if (!fn[r][cc]) mat[r][cc] = bi < ab.length ? ab[bi++] : 0; }\n        }\n      }\n      const masks = [(r,c)=>(r+c)%2===0, (r)=>r%2===0, (r,c)=>c%3===0, (r,c)=>(r+c)%3===0];\n      let bestPen = 1e9, bestMat = mat;\n      for (let m = 0; m < masks.length; m++) {\n        const cand = mat.map((row) => new Uint8Array(row));\n        let dark = 0;\n        for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) { if (!fn[r][c] && masks[m](r, c)) cand[r][c] ^= 1; dark += cand[r][c]; }\n        let rem = ((1 << 3) | m) << 10; for (let i = 14; i >= 10; i--) if (rem & (1 << i)) rem ^= 0x537 << (i - 10);\n        const fi = ((((1 << 3) | m) << 10) | rem) ^ 0x5412;\n        for (let i = 0; i < 6; i++) cand[8][i] = (fi >> (14 - i)) & 1;\n        cand[8][7] = (fi >> 8) & 1; cand[8][8] = (fi >> 7) & 1; cand[7][8] = (fi >> 6) & 1;\n        for (let i = 0; i < 6; i++) cand[5 - i][8] = (fi >> (5 - i)) & 1;\n        for (let i = 0; i < 8; i++) cand[8][sz - 1 - i] = (fi >> i) & 1;\n        for (let i = 0; i < 7; i++) cand[sz - 1 - i][8] = (fi >> (14 - i)) & 1;\n        let pen = Math.abs(dark * 20 - sz * sz * 10);\n        for (let r = 0; r < sz; r++) { let run = 1; for (let c = 1; c < sz; c++) { if (cand[r][c] === cand[r][c-1]) { if (++run >= 5) pen += 3; } else run = 1; } }\n        if (pen < bestPen) { bestPen = pen; bestMat = cand; }\n      }\n      return bestMat;\n    }\n    function renderToCanvas(canvas, text, pxSize = 210) {\n      const mat = encode(text); if (!mat || !canvas) return false;\n      const sz = mat.length, quiet = 3, tot = sz + quiet * 2;\n      const scale = Math.max(2, Math.floor(pxSize / tot)), out = tot * scale;\n      canvas.width = out; canvas.height = out;\n      const ctx = canvas.getContext(\"2d\");\n      ctx.fillStyle = \"#ffffff\"; ctx.fillRect(0, 0, out, out);\n      ctx.fillStyle = \"#090b10\";\n      for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) if (mat[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);\n      return true;\n    }\n    let stream = null, raf = 0, detector = null, jsQrPromise = null, curFacing = \"environment\", lastVideoEl = null, lastOnDetect = null;\n    function ensureJsQR() {\n      if (window.jsQR) return Promise.resolve(true);\n      if (jsQrPromise) return jsQrPromise;\n      const urls = [\n        \"https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js\",\n        \"https://unpkg.com/jsqr@1.4.0/dist/jsQR.js\",\n        \"https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js\"\n      ];\n      jsQrPromise = (async () => {\n        for (const src of urls) {\n          try {\n            await new Promise((res) => {\n              const s = document.createElement(\"script\"); s.src = src; s.async = true;\n              const tm = setTimeout(res, 4500);\n              s.onload = () => { clearTimeout(tm); res(); };\n              s.onerror = () => { clearTimeout(tm); res(); };\n              document.head.appendChild(s);\n            });\n            if (window.jsQR) return true;\n          } catch {}\n        }\n        return Boolean(window.jsQR);\n      })();\n      return jsQrPromise;\n    }\n    async function decodeCanvas(canvas) {\n      if (\"BarcodeDetector\" in window) {\n        try {\n          if (!detector) detector = new window.BarcodeDetector({ formats: [\"qr_code\"] });\n          const res = await detector.detect(canvas);\n          if (res && res[0] && res[0].rawValue) return res[0].rawValue;\n        } catch {}\n      }\n      await ensureJsQR();\n      if (typeof window.jsQR === \"function\") {\n        const ctx = canvas.getContext(\"2d\", { willReadFrequently: true });\n        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);\n        const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: \"attemptBoth\" });\n        if (code && code.data) return code.data;\n      }\n      return null;\n    }\n    async function acquireStream(facing) {\n      const md = navigator.mediaDevices;\n      if (!md || !md.getUserMedia) {\n        const hint = !window.isSecureContext ? \"Kamera memerlukan koneksi HTTPS. Gunakan Pilih Foto QR atau Kode 4-Digit.\" : \"Kamera tidak didukung browser ini. Gunakan Pilih Foto QR.\";\n        throw new Error(hint);\n      }\n      const attempts = [\n        { video: { facingMode: { ideal: facing } }, audio: false },\n        { video: { facingMode: facing }, audio: false },\n        { video: true, audio: false }\n      ];\n      let lastErr = null;\n      for (const c of attempts) {\n        try { return await md.getUserMedia(c); } catch (e) { lastErr = e; }\n      }\n      try {\n        const devs = (await md.enumerateDevices()).filter((d) => d.kind === \"videoinput\");\n        const pick = devs.find((d) => facing === \"environment\" ? /back|rear|environment/i.test(d.label) : /front|user|selfie/i.test(d.label)) || devs[0];\n        if (pick) return await md.getUserMedia({ video: { deviceId: { exact: pick.deviceId } }, audio: false });\n      } catch (e) { lastErr = e; }\n      const msg = lastErr && lastErr.name === \"NotAllowedError\" ? \"Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser.\" : \"Gagal mengakses kamera. Coba Pilih Foto QR atau Kode 4-Digit.\";\n      throw new Error(msg);\n    }\n    async function startCamera(videoEl, onDetect, facing = curFacing) {\n      stopCamera();\n      curFacing = facing || \"environment\";\n      lastVideoEl = videoEl; lastOnDetect = onDetect;\n      ensureJsQR();\n      stream = await acquireStream(curFacing);\n      videoEl.setAttribute(\"playsinline\", \"\");\n      videoEl.setAttribute(\"autoplay\", \"\");\n      videoEl.muted = true;\n      videoEl.srcObject = stream;\n      await new Promise((res) => {\n        if (videoEl.readyState >= 1) return res();\n        const done = () => { videoEl.removeEventListener(\"loadedmetadata\", done); res(); };\n        videoEl.addEventListener(\"loadedmetadata\", done);\n        setTimeout(done, 1500);\n      });\n      try { await videoEl.play(); } catch {}\n      const tmp = document.createElement(\"canvas\");\n      const tctx = tmp.getContext(\"2d\", { willReadFrequently: true });\n      let busy = false, frameIdx = 0, lastScan = 0;\n      const tick = async (ts) => {\n        if (!stream) return;\n        if (!busy && ts - lastScan >= 160 && videoEl.readyState >= 2 && videoEl.videoWidth > 0) {\n          busy = true; lastScan = ts; frameIdx++;\n          try {\n            const vw = videoEl.videoWidth, vh = videoEl.videoHeight;\n            const cropCenter = (frameIdx % 2 === 0);\n            if (cropCenter) {\n              const side = Math.round(Math.min(vw, vh) * 0.78);\n              const sx = Math.round((vw - side) / 2), sy = Math.round((vh - side) / 2);\n              const out = Math.min(540, side);\n              tmp.width = out; tmp.height = out;\n              tctx.drawImage(videoEl, sx, sy, side, side, 0, 0, out, out);\n            } else {\n              const sc = Math.min(1, 640 / Math.max(vw, vh));\n              tmp.width = Math.max(160, Math.round(vw * sc));\n              tmp.height = Math.max(160, Math.round(vh * sc));\n              tctx.drawImage(videoEl, 0, 0, tmp.width, tmp.height);\n            }\n            const val = await decodeCanvas(tmp);\n            if (val) { stopCamera(); onDetect(val); return; }\n          } catch {}\n          busy = false;\n        }\n        raf = requestAnimationFrame(tick);\n      };\n      raf = requestAnimationFrame(tick);\n    }\n    async function flipCamera() {\n      if (!lastVideoEl || !lastOnDetect) return;\n      const next = curFacing === \"environment\" ? \"user\" : \"environment\";\n      await startCamera(lastVideoEl, lastOnDetect, next);\n    }\n    function stopCamera() {\n      cancelAnimationFrame(raf); raf = 0;\n      if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }\n      const v = document.getElementById(\"qrVideo\"); if (v) { try { v.pause(); } catch {} v.srcObject = null; }\n      document.getElementById(\"qrCamWrap\")?.classList.add(\"hidden\");\n      document.getElementById(\"qrCamActions\")?.classList.add(\"hidden\");\n    }\n    async function decodeImageFile(file) {\n      let src = null, w = 0, h = 0;\n      try {\n        src = await createImageBitmap(file); w = src.width; h = src.height;\n      } catch {\n        src = await new Promise((res, rej) => {\n          const r = new FileReader();\n          r.onload = () => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = r.result; };\n          r.onerror = rej; r.readAsDataURL(file);\n        });\n        w = src.naturalWidth || src.width; h = src.naturalHeight || src.height;\n      }\n      const c = document.createElement(\"canvas\");\n      for (const maxSide of [1000, 620, 380]) {\n        const sc = Math.min(1, maxSide / Math.max(w, h));\n        c.width = Math.max(120, Math.round(w * sc)); c.height = Math.max(120, Math.round(h * sc));\n        c.getContext(\"2d\", { willReadFrequently: true }).drawImage(src, 0, 0, c.width, c.height);\n        const val = await decodeCanvas(c);\n        if (val) return val;\n      }\n      return null;\n    }\n    return { renderToCanvas, startCamera, stopCamera, flipCamera, decodeImageFile };\n  })();\n\n  /* ========================================================================\n     FANTASY KOSMOS ENGINE (17 KEKUATAN: BUMI · LANGIT · ALAM SEMESTA)\n     TERINTEGRASI DENGAN STOCKFISH & 1v1 LAN\n     ======================================================================== */\n  const TIER_META = {\n    common:    { name: \"Common\",    cls: \"tier-common\",    cardCls: \"t-common\",    totalPct: 48 },\n    rare:      { name: \"Rare\",      cls: \"tier-rare\",      cardCls: \"t-rare\",      totalPct: 30 },\n    epic:      { name: \"Epic\",      cls: \"tier-epic\",      cardCls: \"t-epic\",      totalPct: 16 },\n    legendary: { name: \"Legendary\", cls: \"tier-legendary\", cardCls: \"t-legendary\", totalPct: 6 }\n  };\n  const SPELLS = [\n    // COMMON (Total 48%)\n    { id:\"bastion\", realm:\"earth\", tier:\"common\", pct:13, icon:\"🪨🛡️\", name:\"Benteng Aegis\", merged:\"Perisai / Tembok Batu\", steps:1,\n      how:\"Ketuk 1 bidakmu (non-Raja) untuk pasang Perisai, ATAU petak kosong untuk bangun Tembok Batu.\",\n      desc:\"Melindungi bidakmu kebal 1× serangan/sihir, atau mendirikan tembok batu 2 giliran untuk memblokir jalur lawan.\" },\n    { id:\"magma_root\", realm:\"earth\", tier:\"common\", pct:12, icon:\"🌿🌋\", name:\"Jerat Magma\", merged:\"Ikat Lawan / Ranjau Lava\", steps:1,\n      how:\"Ketuk 1 bidak lawan (non-Raja) untuk mengikatnya 1 giliran, ATAU petak kosong untuk tanam Ranjau Lava.\",\n      desc:\"Mengikat bidak lawan agar tak bisa bergerak 1 giliran, atau menanam jebakan lava tersembunyi penghangus bidak non-Raja pertama.\" },\n    { id:\"cyclone\", realm:\"sky\", tier:\"common\", pct:12, icon:\"💨🌪️\", name:\"Siklon Angin\", merged:\"Tiup Samping / Tukar Bidak\", steps:1,\n      how:\"Ketuk 1 bidak lawan non-Raja untuk meniupnya 1 petak ke samping, ATAU ketuk 2 bidakmu (non-Raja) untuk bertukar posisi.\",\n      desc:\"Menggeser formasi lawan secara paksa atau menukar cepat posisi dua bidakmu (Raja & skill lain kebal).\" },\n    { id:\"mist_snare\", realm:\"earth\", tier:\"common\", pct:11, icon:\"🌫️🕸️\", name:\"Kabut Perangkap\", merged:\"Zona Kabut / Dorong Mundur\", steps:1,\n      how:\"Ketuk petak kosong untuk tanam Zona Kabut 3 giliran, ATAU ketuk bidak lawan non-Raja untuk mendorongnya mundur 1 petak.\",\n      desc:\"Bidak lawan non-Raja yang menginjak Zona Kabut langsung terikat 1 giliran, atau pukul mundur 1 bidak lawan dari garis depan.\" },\n    // RARE (Total 30%)\n    { id:\"quake_revive\", realm:\"earth\", tier:\"rare\", pct:7, icon:\"🌍⛰️\", name:\"Kebangkitan Bumi\", merged:\"Gempa Kolom + Pion Bangkit\", steps:1,\n      how:\"Ketuk 1 petak pada kolom (A–H) yang bebas skill & bukan Raja.\",\n      desc:\"Mengguncang kolom tersebut untuk mendorong mundur bidak lawan non-Raja, sekaligus membangkitkan 1 Pion gugur di baris awal kolom itu bila kosong.\" },\n    { id:\"aether_gate\", realm:\"sky\", tier:\"rare\", pct:6, icon:\"🌀🪽\", name:\"Gerbang Aether\", merged:\"Sayap Kuda / Portal 2 Arah\", steps:1,\n      how:\"Ketuk 1 bidakmu (non-Raja/non-Kuda) untuk Sayap Lompat Kuda, ATAU ketuk 2 petak kosong untuk buka Portal Dimensi 4 giliran.\",\n      desc:\"Memberi sayap terbang melompati tembok, atau membuka lubang cacing teleportasi 2 arah.\" },\n    { id:\"dawn_pulse\", realm:\"sky\", tier:\"rare\", pct:6, icon:\"☀️⚡\", name:\"Fajar Petir\", merged:\"Sambar Pion / Stun 2 Giliran\", steps:1,\n      how:\"Ketuk 1 bidak lawan non-Raja yang belum terkena efek skill lain.\",\n      desc:\"Menyambar hangus Pion lawan seketika atau melumpuhkan bidak besar lawan selama 2 giliran penuh.\" },\n    { id:\"gravity_pull\", realm:\"cosmos\", tier:\"rare\", pct:6, icon:\"🧲⚔️\", name:\"Magnet Gravitasi\", merged:\"Tarik Paksa Bidak Lawan\", steps:1,\n      how:\"Ketuk 1 bidak lawan non-Raja yang petak di depannya (ke arahmu) kosong & bebas skill.\",\n      desc:\"Menarik paksa bidak lawan maju 1 petak ke arah wilayahmu untuk merusak pertahanan atau menjebaknya.\" },\n    { id:\"mirror_shift\", realm:\"cosmos\", tier:\"rare\", pct:5, icon:\"🪞✨\", name:\"Bayangan Cermin\", merged:\"Lompat Cermin Horizontal\", steps:1,\n      how:\"Ketuk 1 bidakmu (non-Raja) yang petak cerminnya di sisi berlawanan (A↔H, B↔G, C↔F, D↔E) kosong & bebas skill.\",\n      desc:\"Memindahkan seketika bidakmu ke posisi cermin horizontal di baris yang sama untuk serangan kejutan dari sayap lawan.\" },\n    // EPIC (Total 16%)\n    { id:\"frost_storm\", realm:\"sky\", tier:\"epic\", pct:4, icon:\"❄️🌩️\", name:\"Badai Gletser\", merged:\"Beku Area 3×3\", steps:1,\n      how:\"Ketuk 1 petak pusat zona beku (bebas Raja & bebas skill lain).\",\n      desc:\"Membekukan petak & bidak non-Raja yang belum terikat skill di sekitar area 3×3 selama 1 giliran penuh.\" },\n    { id:\"gravity_rift\", realm:\"cosmos\", tier:\"epic\", pct:4, icon:\"🕳️✨\", name:\"Pusaran Bintang\", merged:\"Kloning / Lubang Hitam\", steps:1,\n      how:\"Ketuk Pion/Kuda/Gajahmu untuk Kloning ke sebelah, ATAU ketuk petak kosong untuk buka Lubang Hitam.\",\n      desc:\"Menggandakan pasukanmu secara permanen, atau menyedot bidak non-Raja di sekitar pusaran masuk 1 petak.\" },\n    { id:\"chrono_shift\", realm:\"cosmos\", tier:\"epic\", pct:4, icon:\"⏪⏳\", name:\"Pergeseran Waktu\", merged:\"2× Langkah Berturut-turut\", steps:0,\n      how:\"Langsung aktif saat diketuk (tanpa pilih target di papan).\",\n      desc:\"Menghentikan waktu lawan sehingga kamu mendapat 2 langkah berturut-turut dalam 1 giliran!\" },\n    { id:\"metamorph\", realm:\"sky\", tier:\"epic\", pct:4, icon:\"🦋🔥\", name:\"Metamorfosis\", merged:\"Evolusi Pion / Ubah Kuda↔Gajah\", steps:1,\n      how:\"Ketuk 1 Pionmu (evolusi jadi Kuda/Gajah) ATAU ketuk Kuda/Gajahmu untuk bertukar wujud seketika.\",\n      desc:\"Mengubah Pion biasa menjadi Kuda atau Gajah tanpa harus sampai ujung papan, atau menukar wujud Kuda↔Gajah.\" },\n    // LEGENDARY (Total 6%)\n    { id:\"cataclysm\", realm:\"cosmos\", tier:\"legendary\", pct:2, icon:\"☄️💥\", name:\"Kataklisme Kosmos\", merged:\"Meteor Penghancur +4 Sisi\", steps:1,\n      how:\"Ketuk 1 petak kosong atau bidak lawan non-Raja (bebas skill lain).\",\n      desc:\"Memanggil meteor kosmos yang jatuh di akhir giliran lawan, menghancurkan bidak non-Raja & non-skill di pusat beserta 4 sisinya!\" },\n    { id:\"phoenix_decree\", realm:\"cosmos\", tier:\"legendary\", pct:2, icon:\"👑🌟\", name:\"Dekrit Phoenix\", merged:\"Bangkitkan Bidak Kuat Gugur\", steps:1,\n      how:\"Ketuk 1 petak kosong bebas skill di baris belakangmu (jika ada Benteng/Gajah/Kudamu yang sudah gugur).\",\n      desc:\"Membangkitkan kembali bidak terkuatmu yang gugur (Benteng, Gajah, atau Kuda) tepat di petak pilihanmu!\" },\n    { id:\"cosmic_eclipse\", realm:\"cosmos\", tier:\"legendary\", pct:2, icon:\"🌌⚡\", name:\"Gerhana Semesta\", merged:\"Lumpuhkan 2 Bidak Terkuat\", steps:0,\n      how:\"Langsung aktif saat diketuk (tanpa pilih target di papan).\",\n      desc:\"Gelombang gerhana seketika melumpuhkan hingga 2 bidak lawan terkuat non-Raja yang bebas skill selama 1 giliran penuh!\" }\n  ];\n  const SPELL_MAP = Object.fromEntries(SPELLS.map((s) => [s.id, s]));\n\n  const Fantasy = {\n    enabled: false, deckMode: \"draft2\", realmTab: \"earth\",\n    offer: { w: [], b: [] },\n    usedOffer: { w: false, b: false },\n    casting: null, extraTurn: null,\n    walls: [], roots: [], shields: [], lavas: [], fogs: [], freezes: [], portals: [], blackholes: [], meteors: [], wings: null,\n\n    reset({ enabled = false, deckMode = \"draft2\" } = {}) {\n      this.enabled = Boolean(enabled);\n      this.deckMode = \"draft2\";\n      document.body.classList.toggle(\"fantasy-active\", this.enabled);\n      this.offer = { w: [], b: [] };\n      this.usedOffer = { w: false, b: false };\n      this.casting = null; this.extraTurn = null;\n      this.walls = []; this.roots = []; this.shields = []; this.lavas = []; this.fogs = [];\n      this.freezes = []; this.portals = []; this.blackholes = []; this.meteors = []; this.wings = null;\n      this.rollOffer(\"w\");\n      this.rollOffer(\"b\");\n      this.renderDock();\n    },\n    pickWeightedSpell(excludeIds = []) {\n      const pool = SPELLS.filter((s) => !excludeIds.includes(s.id));\n      const total = pool.reduce((sum, s) => sum + s.pct, 0);\n      let r = Math.random() * total;\n      for (const s of pool) {\n        r -= s.pct;\n        if (r <= 0) return s.id;\n      }\n      return pool[pool.length - 1].id;\n    },\n    rollOffer(color) {\n      const first = this.pickWeightedSpell([]);\n      const second = this.pickWeightedSpell([first]);\n      this.offer[color] = [first, second];\n      this.usedOffer[color] = false;\n    },\n    isKingSquare(st, r, c) {\n      const p = st.board[r]?.[c];\n      return Boolean(p && p[1] === \"K\");\n    },\n    isWall(r, c) { return this.walls.some((w) => w.r === r && w.c === c); },\n    isRooted(r, c) { return this.roots.some((x) => x.r === r && x.c === c); },\n    hasShield(r, c) { return this.shields.some((s) => s.r === r && s.c === c); },\n    hasLava(r, c) { return this.lavas.some((l) => l.r === r && l.c === c); },\n    hasFog(r, c) { return this.fogs.some((f) => f.r === r && f.c === c); },\n    hasPortal(r, c) { return this.portals.some((pt) => (pt.a.r === r && pt.a.c === c) || (pt.b.r === r && pt.b.c === c)); },\n    hasBlackhole(r, c) { return this.blackholes.some((b) => b.r === r && b.c === c); },\n    hasMeteor(r, c) { return this.meteors.some((m) => m.r === r && m.c === c); },\n    isInFreezeZone(r, c) { return this.freezes.some((f) => Math.abs(f.r - r) <= 1 && Math.abs(f.c - c) <= 1); },\n    isFrozen(r, c, st = Game.state) {\n      if (st && this.isKingSquare(st, r, c)) return false;\n      return this.isInFreezeZone(r, c);\n    },\n    hasAnySkillEffect(r, c) {\n      if (this.isWall(r, c) || this.isRooted(r, c) || this.hasShield(r, c)) return true;\n      if (this.hasLava(r, c) || this.hasFog(r, c) || this.isInFreezeZone(r, c) || this.hasPortal(r, c)) return true;\n      if (this.hasBlackhole(r, c) || this.hasMeteor(r, c)) return true;\n      if (this.wings && this.wings.r === r && this.wings.c === c) return true;\n      return false;\n    },\n    isSkillImmuneTarget(st, r, c) {\n      return this.isKingSquare(st, r, c) || this.hasAnySkillEffect(r, c);\n    },\n    findFallenStrongPiece(st, color) {\n      const cnt = { R: 0, B: 0, N: 0 };\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n        const p = st.board[r][c];\n        if (p && p[0] === color && cnt[p[1]] !== undefined) cnt[p[1]]++;\n      }\n      if (cnt.R < 2) return \"R\";\n      if (cnt.B < 2) return \"B\";\n      if (cnt.N < 2) return \"N\";\n      return null;\n    },\n    isMoveBlocked(st, m) {\n      if (!this.enabled) return false;\n      if (this.isWall(m.toR, m.toC)) return true;\n      const isKing = m.piece[1] === \"K\";\n      if (!isKing) {\n        if (this.isFrozen(m.fromR, m.fromC, st) || this.isFrozen(m.toR, m.toC, st)) return true;\n        if (this.isRooted(m.fromR, m.fromC)) return true;\n      }\n      const t = m.piece[1];\n      if (!m.isWingJump && (t === \"B\" || t === \"R\" || t === \"Q\")) {\n        const dr = Math.sign(m.toR - m.fromR), dc = Math.sign(m.toC - m.fromC);\n        let nr = m.fromR + dr, nc = m.fromC + dc;\n        while (nr !== m.toR || nc !== m.toC) {\n          if (this.isWall(nr, nc)) return true;\n          nr += dr; nc += dc;\n        }\n      }\n      if (m.castle) {\n        const path = m.castle === \"K\" ? [5, 6] : [1, 2, 3];\n        if (path.some((cc) => this.isWall(m.fromR, cc))) return true;\n      }\n      return false;\n    },\n    augmentAndFilterMoves(st, pseudo, color) {\n      if (!this.enabled) return pseudo;\n      const out = pseudo.slice();\n      if (this.wings && this.wings.color === color) {\n        const { r, c } = this.wings, p = st.board[r][c];\n        if (p && p[0] === color && p[1] !== \"K\") {\n          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {\n            const nr = r + dr, nc = c + dc;\n            if (!Chess.inBounds(nr, nc) || this.isWall(nr, nc)) continue;\n            const tgt = st.board[nr][nc];\n            if (!tgt || tgt[0] !== color) {\n              if (!out.some((x) => x.fromR===r && x.fromC===c && x.toR===nr && x.toC===nc)) {\n                out.push({ fromR:r, fromC:c, toR:nr, toC:nc, piece:p, capture:tgt||null, isWingJump:true });\n              }\n            }\n          }\n        }\n      }\n      return out;\n    },\n    findAdjacentEmpty(st, r, c) {\n      for (const [dr, dc] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]) {\n        const nr = r + dr, nc = c + dc;\n        if (Chess.inBounds(nr, nc) && !st.board[nr][nc] && !this.hasAnySkillEffect(nr, nc)) return { r: nr, c: nc };\n      }\n      return null;\n    },\n    getValidTargets(spellId, step, firstSq, st, color) {\n      const targets = [], opp = color === \"w\" ? \"b\" : \"w\";\n      const backRow = color === \"w\" ? 7 : 0;\n      const pullDir = color === \"w\" ? 1 : -1;\n      const pushBackDir = opp === \"b\" ? -1 : 1;\n      const fallen = spellId === \"phoenix_decree\" ? this.findFallenStrongPiece(st, color) : null;\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n        if (this.isSkillImmuneTarget(st, r, c)) continue;\n        const p = st.board[r][c];\n        if (spellId === \"bastion\") {\n          if (!p || (p[0] === color && p[1] !== \"K\")) targets.push({ r, c });\n        } else if (spellId === \"magma_root\") {\n          if (!p || (p[0] === opp && p[1] !== \"K\")) targets.push({ r, c });\n        } else if (spellId === \"mist_snare\") {\n          if (!p) targets.push({ r, c });\n          else if (p[0] === opp && p[1] !== \"K\") {\n            const nr = r + pushBackDir;\n            if (Chess.inBounds(nr, c) && !st.board[nr][c] && !this.hasAnySkillEffect(nr, c)) targets.push({ r, c });\n          }\n        } else if (spellId === \"cyclone\") {\n          if (step === 2 && firstSq) {\n            if (p && p[0] === color && p[1] !== \"K\" && !(firstSq.r === r && firstSq.c === c)) targets.push({ r, c });\n          } else {\n            if (p && p[1] !== \"K\") {\n              if (p[0] === color) targets.push({ r, c });\n              else {\n                const canL = c > 0 && !st.board[r][c-1] && !this.hasAnySkillEffect(r, c-1);\n                const canR = c < 7 && !st.board[r][c+1] && !this.hasAnySkillEffect(r, c+1);\n                if (canL || canR) targets.push({ r, c });\n              }\n            }\n          }\n        } else if (spellId === \"quake_revive\") {\n          targets.push({ r, c });\n        } else if (spellId === \"aether_gate\") {\n          if (step === 2 && firstSq) {\n            if (!p && !(firstSq.r === r && firstSq.c === c)) targets.push({ r, c });\n          } else {\n            if (!p || (p[0] === color && p[1] !== \"K\" && p[1] !== \"N\")) targets.push({ r, c });\n          }\n        } else if (spellId === \"dawn_pulse\") {\n          if (p && p[0] === opp && p[1] !== \"K\") targets.push({ r, c });\n        } else if (spellId === \"gravity_pull\") {\n          if (p && p[0] === opp && p[1] !== \"K\") {\n            const nr = r + pullDir;\n            if (Chess.inBounds(nr, c) && !st.board[nr][c] && !this.hasAnySkillEffect(nr, c)) targets.push({ r, c });\n          }\n        } else if (spellId === \"mirror_shift\") {\n          if (p && p[0] === color && p[1] !== \"K\") {\n            const mc = 7 - c;\n            if (mc !== c && !st.board[r][mc] && !this.hasAnySkillEffect(r, mc)) targets.push({ r, c });\n          }\n        } else if (spellId === \"frost_storm\") {\n          targets.push({ r, c });\n        } else if (spellId === \"gravity_rift\") {\n          if (!p) targets.push({ r, c });\n          else if (p[0] === color && (p[1] === \"P\" || p[1] === \"N\" || p[1] === \"B\") && this.findAdjacentEmpty(st, r, c)) targets.push({ r, c });\n        } else if (spellId === \"metamorph\") {\n          if (p && p[0] === color && (p[1] === \"P\" || p[1] === \"N\" || p[1] === \"B\")) targets.push({ r, c });\n        } else if (spellId === \"cataclysm\") {\n          if (!p || (p[0] === opp && p[1] !== \"K\")) targets.push({ r, c });\n        } else if (spellId === \"phoenix_decree\") {\n          if (fallen && r === backRow && !p) targets.push({ r, c });\n        }\n      }\n      return targets;\n    },\n    canCast(spellId, color) {\n      const sp = SPELL_MAP[spellId];\n      if (!this.enabled || !sp || Game.over) return false;\n      if (this.usedOffer[color]) return false;\n      if (!(this.offer[color] || []).includes(spellId)) return false;\n      if (spellId === \"chrono_shift\" && this.extraTurn === color) return false;\n      if (spellId === \"cosmic_eclipse\") {\n        const opp = color === \"w\" ? \"b\" : \"w\";\n        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n          if (this.isSkillImmuneTarget(Game.state, r, c)) continue;\n          const p = Game.state.board[r][c];\n          if (p && p[0] === opp && p[1] !== \"K\") return true;\n        }\n        return false;\n      }\n      if (sp.steps === 0) return true;\n      return this.getValidTargets(spellId, 1, null, Game.state, color).length > 0;\n    },\n    startCast(spellId) {\n      const color = Game.state.turn;\n      if (!Game.isHumanTurn() || !this.canCast(spellId, color)) return;\n      const sp = SPELL_MAP[spellId];\n      if (sp.steps === 0) { this.castSpell({ spellId, color, sq1: null, sq2: null, isRemote: false }); return; }\n      if (this.casting && this.casting.spellId === spellId) { this.cancelCast(); return; }\n      this.casting = { spellId, step: 1, firstSq: null };\n      Game.selected = null; Game.legalForSelected = [];\n      UI.renderBoard(); this.renderDock();\n    },\n    cancelCast() { this.casting = null; UI.renderBoard(); this.renderDock(); },\n    handleBoardClick(r, c) {\n      if (!this.casting) return false;\n      const color = Game.state.turn, sp = SPELL_MAP[this.casting.spellId];\n      const valid = this.getValidTargets(sp.id, this.casting.step, this.casting.firstSq, Game.state, color);\n      if (!valid.some((v) => v.r === r && v.c === c)) {\n        UI.toast(\"Target harus petak biru (Raja & petak berskill kebal)!\");\n        return true;\n      }\n      const p = Game.state.board[r][c];\n      if (this.casting.step === 1 && ((sp.id === \"cyclone\" && p && p[0] === color) || (sp.id === \"aether_gate\" && !p))) {\n        const step2Valid = this.getValidTargets(sp.id, 2, { r, c }, Game.state, color);\n        if (step2Valid.length > 0) {\n          this.casting.firstSq = { r, c };\n          this.casting.step = 2;\n          UI.renderBoard(); this.renderDock();\n          return true;\n        }\n        if (sp.id === \"aether_gate\") { UI.toast(\"Butuh 2 petak kosong bebas skill untuk Portal!\"); return true; }\n      }\n      const sq1 = this.casting.step === 2 ? this.casting.firstSq : { r, c };\n      const sq2 = this.casting.step === 2 ? { r, c } : null;\n      this.casting = null;\n      this.castSpell({ spellId: sp.id, color, sq1, sq2, isRemote: false });\n      return true;\n    },\n    castSpell({ spellId, color, sq1, sq2, isRemote = false }) {\n      const sp = SPELL_MAP[spellId]; if (!sp) return false;\n      const st = Game.state, opp = color === \"w\" ? \"b\" : \"w\";\n      const who = color === \"w\" ? \"Putih\" : \"Hitam\";\n\n      if (sq1 && this.isSkillImmuneTarget(st, sq1.r, sq1.c)) {\n        UI.toast(\"Skill tidak bisa dipakai ke Raja atau petak yang sudah berskill!\");\n        return false;\n      }\n      if (sq2 && this.isSkillImmuneTarget(st, sq2.r, sq2.c)) {\n        UI.toast(\"Target ke-2 kebal skill!\");\n        return false;\n      }\n      if (spellId === \"cyclone\" && sq1 && sq2) {\n        const test = Chess.clone(st);\n        const tmp = test.board[sq1.r][sq1.c]; test.board[sq1.r][sq1.c] = test.board[sq2.r][sq2.c]; test.board[sq2.r][sq2.c] = tmp;\n        if (Chess.isInCheck(test, color)) { UI.toast(\"Tidak bisa menukar — Rajamu akan terkena skak!\"); return false; }\n      }\n      if (spellId === \"mirror_shift\" && sq1) {\n        const mc = 7 - sq1.c;\n        const test = Chess.clone(st);\n        test.board[sq1.r][mc] = test.board[sq1.r][sq1.c]; test.board[sq1.r][sq1.c] = null;\n        if (Chess.isInCheck(test, color)) { UI.toast(\"Tidak bisa cermin — Rajamu akan terkena skak!\"); return false; }\n      }\n\n      this.usedOffer[color] = true;\n      let msg = `${who} mengaktifkan ${sp.icon} ${sp.name}!`;\n\n      if (spellId === \"bastion\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (p && p[0] === color && p[1] !== \"K\") {\n          this.shields.push({ r: sq1.r, c: sq1.c, color });\n          msg = `${who} memasang 🛡️ Perisai Aegis pada ${sqNameUpper(sq1.r, sq1.c)}!`;\n        } else if (!p) {\n          this.walls.push({ r: sq1.r, c: sq1.c, ttl: 4 });\n          msg = `${who} mendirikan 🪨 Tembok Aegis di ${sqNameUpper(sq1.r, sq1.c)}!`;\n        }\n      } else if (spellId === \"magma_root\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (p && p[0] === opp && p[1] !== \"K\") {\n          this.roots.push({ r: sq1.r, c: sq1.c, ttl: 2, kind: \"root\" });\n          msg = `${who} mengikat bidak di ${sqNameUpper(sq1.r, sq1.c)} dengan 🌿 Jerat Magma!`;\n        } else if (!p) {\n          this.lavas.push({ r: sq1.r, c: sq1.c, owner: color });\n          msg = `${who} menanam 🌋 Ranjau Magma tersembunyi di papan!`;\n        }\n      } else if (spellId === \"mist_snare\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (!p) {\n          this.fogs.push({ r: sq1.r, c: sq1.c, owner: color, ttl: 6 });\n          msg = `${who} menyebar 🌫️🕸️ Kabut Perangkap di ${sqNameUpper(sq1.r, sq1.c)}!`;\n        } else if (p[0] === opp && p[1] !== \"K\") {\n          const nr = sq1.r + (opp === \"b\" ? -1 : 1);\n          if (Chess.inBounds(nr, sq1.c) && !st.board[nr][sq1.c] && !this.hasAnySkillEffect(nr, sq1.c)) {\n            st.board[nr][sq1.c] = p; st.board[sq1.r][sq1.c] = null;\n            msg = `${who} mendorong mundur ${PIECE_NAME_ID[p[1]]} ke ${sqNameUpper(nr, sq1.c)} dengan 🌫️ Kabut Perangkap!`;\n          }\n        }\n      } else if (spellId === \"cyclone\" && sq1) {\n        if (sq2) {\n          const tmp = st.board[sq1.r][sq1.c];\n          st.board[sq1.r][sq1.c] = st.board[sq2.r][sq2.c];\n          st.board[sq2.r][sq2.c] = tmp;\n          msg = `${who} menukar ${sqNameUpper(sq1.r, sq1.c)} ↔ ${sqNameUpper(sq2.r, sq2.c)} dengan 🌪️ Siklon Angin!`;\n        } else {\n          const p = st.board[sq1.r][sq1.c];\n          if (p && p[1] !== \"K\") {\n            const nc = (sq1.c < 7 && !st.board[sq1.r][sq1.c+1] && !this.hasAnySkillEffect(sq1.r, sq1.c+1)) ? sq1.c + 1 : sq1.c - 1;\n            if (Chess.inBounds(sq1.r, nc) && !st.board[sq1.r][nc] && !this.hasAnySkillEffect(sq1.r, nc)) {\n              st.board[sq1.r][nc] = p; st.board[sq1.r][sq1.c] = null;\n              msg = `${who} meniup bidak ${sqNameUpper(sq1.r, sq1.c)} ke ${sqNameUpper(sq1.r, nc)} dengan 💨 Siklon Angin!`;\n            }\n          }\n        }\n      } else if (spellId === \"quake_revive\" && sq1) {\n        const col = sq1.c, dir = opp === \"b\" ? -1 : 1;\n        const rows = dir === -1 ? [1,2,3,4,5,6,7] : [6,5,4,3,2,1,0];\n        let pushed = 0;\n        for (const rr of rows) {\n          if (this.isSkillImmuneTarget(st, rr, col)) continue;\n          const p = st.board[rr][col];\n          if (p && p[0] === opp && p[1] !== \"K\") {\n            const nr = rr + dir;\n            if (Chess.inBounds(nr, col) && !st.board[nr][col] && !this.hasAnySkillEffect(nr, col)) {\n              st.board[nr][col] = p; st.board[rr][col] = null; pushed++;\n            }\n          }\n        }\n        const homeP = color === \"w\" ? 6 : 1;\n        let pCnt = 0;\n        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (st.board[r][c] === color + \"P\") pCnt++;\n        let revived = false;\n        if (pCnt < 8 && !st.board[homeP][col] && !this.hasAnySkillEffect(homeP, col)) {\n          st.board[homeP][col] = color + \"P\"; revived = true;\n        }\n        msg = `${who} memicu 🌍⛰️ Kebangkitan Bumi di kolom ${FILES[col].toUpperCase()} (${pushed} bidak terdorong${revived ? \" + 1 Pion bangkit!\" : \"\"})!`;\n      } else if (spellId === \"aether_gate\" && sq1) {\n        if (sq2) {\n          this.portals = [{ a: sq1, b: sq2, ttl: 8 }];\n          msg = `${who} membuka 🌀 Gerbang Aether ${sqNameUpper(sq1.r, sq1.c)} ↔ ${sqNameUpper(sq2.r, sq2.c)}!`;\n        } else {\n          this.wings = { r: sq1.r, c: sq1.c, color };\n          msg = `${who} memberi 🪽 Sayap Aether pada ${sqNameUpper(sq1.r, sq1.c)} — bisa lompat Kuda!`;\n        }\n      } else if (spellId === \"dawn_pulse\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (p && p[0] === opp && p[1] !== \"K\") {\n          if (p[1] === \"P\") {\n            st.board[sq1.r][sq1.c] = null;\n            msg = `☀️⚡ Fajar Petir ${who} menghanguskan Pion di ${sqNameUpper(sq1.r, sq1.c)}!`;\n          } else {\n            this.roots.push({ r: sq1.r, c: sq1.c, ttl: 4, kind: \"stun\" });\n            msg = `☀️⚡ Fajar Petir ${who} melumpuhkan ${PIECE_NAME_ID[p[1]]} di ${sqNameUpper(sq1.r, sq1.c)} selama 2 giliran!`;\n          }\n        }\n      } else if (spellId === \"gravity_pull\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        const nr = sq1.r + (color === \"w\" ? 1 : -1);\n        if (p && p[0] === opp && p[1] !== \"K\" && Chess.inBounds(nr, sq1.c) && !st.board[nr][sq1.c] && !this.hasAnySkillEffect(nr, sq1.c)) {\n          st.board[nr][sq1.c] = p; st.board[sq1.r][sq1.c] = null;\n          msg = `🧲⚔️ Magnet Gravitasi ${who} menarik ${PIECE_NAME_ID[p[1]]} ke ${sqNameUpper(nr, sq1.c)}!`;\n        }\n      } else if (spellId === \"mirror_shift\" && sq1) {\n        const p = st.board[sq1.r][sq1.c], mc = 7 - sq1.c;\n        if (p && p[0] === color && p[1] !== \"K\" && !st.board[sq1.r][mc]) {\n          st.board[sq1.r][mc] = p; st.board[sq1.r][sq1.c] = null;\n          UI.spawnVfx(sq1.r, mc, \"🪞\", \"#38bdf8\");\n          msg = `🪞✨ ${who} memindahkan ${PIECE_NAME_ID[p[1]]} via Bayangan Cermin ke ${sqNameUpper(sq1.r, mc)}!`;\n        }\n      } else if (spellId === \"frost_storm\" && sq1) {\n        this.freezes.push({ r: sq1.r, c: sq1.c, ttl: 2 });\n        msg = `${who} memanggil ❄️🌩️ Badai Gletser di sekitar ${sqNameUpper(sq1.r, sq1.c)} (Raja kebal)!`;\n      } else if (spellId === \"gravity_rift\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (p && p[0] === color) {\n          const spot = this.findAdjacentEmpty(st, sq1.r, sq1.c);\n          if (spot) {\n            st.board[spot.r][spot.c] = p;\n            msg = `${who} menggandakan ${PIECE_NAME_ID[p[1]]} ke ${sqNameUpper(spot.r, spot.c)} dengan ✨ Pusaran Bintang!`;\n          }\n        } else if (!p) {\n          this.blackholes.push({ r: sq1.r, c: sq1.c, ttl: 4 });\n          let pulled = 0;\n          for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {\n            if (Math.max(Math.abs(dr), Math.abs(dc)) !== 2) continue;\n            const sr = sq1.r + dr, sc = sq1.c + dc;\n            if (!Chess.inBounds(sr, sc) || this.isSkillImmuneTarget(st, sr, sc)) continue;\n            const pc = st.board[sr][sc]; if (!pc || pc[1] === \"K\") continue;\n            const tr = sr - Math.sign(dr), tc = sc - Math.sign(dc);\n            if (Chess.inBounds(tr, tc) && !st.board[tr][tc] && !this.hasAnySkillEffect(tr, tc)) {\n              st.board[tr][tc] = pc; st.board[sr][sc] = null; pulled++;\n            }\n          }\n          msg = `${who} membuka 🕳️ Pusaran Bintang di ${sqNameUpper(sq1.r, sq1.c)} (${pulled} bidak tersedot)!`;\n        }\n      } else if (spellId === \"chrono_shift\") {\n        this.extraTurn = color;\n        msg = `⏪⏳ ${who} memicu Pergeseran Waktu — dapat 2 langkah berturut-turut!`;\n      } else if (spellId === \"metamorph\" && sq1) {\n        const p = st.board[sq1.r][sq1.c];\n        if (p && p[0] === color) {\n          let nt = \"N\";\n          if (p[1] === \"P\") nt = Math.random() < 0.5 ? \"N\" : \"B\";\n          else if (p[1] === \"N\") nt = \"B\";\n          else if (p[1] === \"B\") nt = \"N\";\n          st.board[sq1.r][sq1.c] = color + nt;\n          msg = `🦋🔥 Metamorfosis! ${PIECE_NAME_ID[p[1]]} ${who} di ${sqNameUpper(sq1.r, sq1.c)} berubah menjadi ${PIECE_NAME_ID[nt]}!`;\n        }\n      } else if (spellId === \"cataclysm\" && sq1) {\n        this.meteors.push({ r: sq1.r, c: sq1.c, owner: color, ttl: 2 });\n        msg = `☄️💥 ${who} memanggil Kataklisme Kosmos ke ${sqNameUpper(sq1.r, sq1.c)} — segera menghindar!`;\n      } else if (spellId === \"phoenix_decree\" && sq1) {\n        const fallen = this.findFallenStrongPiece(st, color);\n        if (fallen && !st.board[sq1.r][sq1.c]) {\n          st.board[sq1.r][sq1.c] = color + fallen;\n          msg = `👑🌟 Dekrit Phoenix! ${who} membangkitkan ${PIECE_NAME_ID[fallen]} di ${sqNameUpper(sq1.r, sq1.c)}!`;\n        }\n      } else if (spellId === \"cosmic_eclipse\") {\n        const oppList = [];\n        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n          if (this.isSkillImmuneTarget(st, r, c)) continue;\n          const p = st.board[r][c];\n          if (p && p[0] === opp && p[1] !== \"K\") oppList.push({ r, c, p, val: PIECE_VALUE[p[1]] || 0 });\n        }\n        oppList.sort((a, b) => b.val - a.val);\n        const hits = oppList.slice(0, 2);\n        hits.forEach((h) => {\n          this.roots.push({ r: h.r, c: h.c, ttl: 2, kind: \"stun\" });\n          UI.spawnVfx(h.r, h.c, \"🌌\", \"#facc15\");\n        });\n        msg = `🌌⚡ Gerhana Semesta ${who} melumpuhkan ${hits.length} bidak terkuat lawan (${hits.map((h) => sqNameUpper(h.r, h.c)).join(\" & \")})!`;\n      }\n\n      SoundEngine.playSpell(sp.realm);\n      const colHex = sp.tier === \"legendary\" ? \"#facc15\" : sp.tier === \"epic\" ? \"#c084fc\" : sp.tier === \"rare\" ? \"#38bdf8\" : \"#93c5fd\";\n      if (sq1) UI.spawnVfx(sq1.r, sq1.c, sp.icon, colHex);\n      if (sq2) UI.spawnVfx(sq2.r, sq2.c, sp.icon, colHex);\n      UI.toast(msg);\n      UI.updateCoachUI({ color, badge: `${sp.icon} ${sp.name}`, text: msg, opening: \"✨ Fantasy Kosmos\" });\n      if (VoiceCoach.settings.voiceEnabled) VoiceCoach.enqueue(msg, color);\n      if (Game.mode === \"lan\" && !isRemote && LanManager.connected) {\n        LanManager.send({ type: \"spell\", spellId, color, sq1, sq2 });\n      }\n      UI.renderBoard();\n      this.renderDock();\n      return true;\n    },\n    handleMovePostEffects(move, nextState, moverColor) {\n      if (!this.enabled) return { extraTurnUsed: false, shielded: false };\n      let shielded = false;\n      const shIdx = this.shields.findIndex((s) => s.r === move.toR && s.c === move.toC && s.color !== moverColor);\n      if (shIdx >= 0 && move.capture && move.capture[1] !== \"K\") {\n        this.shields.splice(shIdx, 1);\n        nextState.board[move.toR][move.toC] = move.capture;\n        nextState.board[move.fromR][move.fromC] = move.piece;\n        UI.spawnVfx(move.toR, move.toC, \"🛡️\", \"#38bdf8\");\n        UI.toast(\"🛡️ Perisai Aegis menahan serangan!\");\n        shielded = true;\n      } else {\n        const ownSh = this.shields.find((s) => s.r === move.fromR && s.c === move.fromC);\n        if (ownSh) { ownSh.r = move.toR; ownSh.c = move.toC; }\n      }\n\n      const landedPiece = nextState.board[move.toR][move.toC];\n      const landedIsKing = Boolean(landedPiece && landedPiece[1] === \"K\");\n      if (!shielded && !landedIsKing) {\n        const lvIdx = this.lavas.findIndex((l) => l.r === move.toR && l.c === move.toC);\n        if (lvIdx >= 0) {\n          this.lavas.splice(lvIdx, 1);\n          if (landedPiece && landedPiece[1] !== \"K\") {\n            nextState.board[move.toR][move.toC] = null;\n            SoundEngine.playSpell(\"earth\");\n            UI.spawnVfx(move.toR, move.toC, \"🌋\", \"#f97316\");\n            UI.toast(\"🌋 Ranjau Magma meledak! Bidak hangus!\");\n          }\n        }\n        const fgIdx = this.fogs.findIndex((fg) => fg.r === move.toR && fg.c === move.toC && fg.owner !== moverColor);\n        if (fgIdx >= 0 && nextState.board[move.toR][move.toC] && nextState.board[move.toR][move.toC][1] !== \"K\") {\n          this.fogs.splice(fgIdx, 1);\n          this.roots.push({ r: move.toR, c: move.toC, ttl: 2, kind: \"root\" });\n          SoundEngine.playSpell(\"earth\");\n          UI.spawnVfx(move.toR, move.toC, \"🕸️\", \"#94a3b8\");\n          UI.toast(\"🌫️🕸️ Bidak terjebak Kabut Perangkap selama 1 giliran!\");\n        }\n        const pt = this.portals[0];\n        if (pt && nextState.board[move.toR][move.toC] && nextState.board[move.toR][move.toC][1] !== \"K\") {\n          let dst = null;\n          if (pt.a.r === move.toR && pt.a.c === move.toC) dst = pt.b;\n          else if (pt.b.r === move.toR && pt.b.c === move.toC) dst = pt.a;\n          if (dst && !nextState.board[dst.r][dst.c] && !this.isWall(dst.r, dst.c)) {\n            const pc = nextState.board[move.toR][move.toC];\n            nextState.board[dst.r][dst.c] = pc;\n            nextState.board[move.toR][move.toC] = null;\n            if (!Chess.isInCheck(nextState, moverColor)) {\n              SoundEngine.playSpell(\"cosmos\");\n              UI.spawnVfx(dst.r, dst.c, \"🌀\", \"#22d3ee\");\n              UI.toast(`🌀 Teleportasi Gerbang Aether ke ${sqNameUpper(dst.r, dst.c)}!`);\n            } else {\n              nextState.board[move.toR][move.toC] = pc;\n              nextState.board[dst.r][dst.c] = null;\n            }\n          }\n        }\n      }\n\n      this.wings = null;\n\n      const dec = (arr) => arr.filter((x) => { x.ttl--; return x.ttl > 0; });\n      this.walls = dec(this.walls);\n      this.roots = dec(this.roots);\n      this.fogs = dec(this.fogs);\n      this.freezes = dec(this.freezes);\n      this.portals = dec(this.portals);\n      this.blackholes = dec(this.blackholes);\n      const hitMeteors = [];\n      this.meteors = this.meteors.filter((mt) => { mt.ttl--; if (mt.ttl <= 0) { hitMeteors.push(mt); return false; } return true; });\n      for (const mt of hitMeteors) {\n        let blasts = 0;\n        for (const [dr, dc] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) {\n          const nr = mt.r + dr, nc = mt.c + dc;\n          if (!Chess.inBounds(nr, nc)) continue;\n          const victim = nextState.board[nr][nc];\n          if (!victim || victim[1] === \"K\") continue;\n          if (this.hasShield(nr, nc) || this.isRooted(nr, nc) || this.isInFreezeZone(nr, nc)) continue;\n          nextState.board[nr][nc] = null; blasts++;\n        }\n        SoundEngine.playSpell(\"cosmos\");\n        UI.spawnVfx(mt.r, mt.c, \"☄️💥\", \"#facc15\");\n        if (blasts > 0) UI.toast(`☄️💥 Kataklisme Kosmos menghantam ${sqNameUpper(mt.r, mt.c)} (${blasts} bidak musnah)!`);\n      }\n\n      this.rollOffer(moverColor);\n\n      let extraTurnUsed = false;\n      if (this.extraTurn === moverColor) {\n        this.extraTurn = null;\n        nextState.turn = moverColor;\n        extraTurnUsed = true;\n        UI.toast(`⏳ Pergeseran Waktu: ${moverColor === \"w\" ? \"Putih\" : \"Hitam\"} melangkah sekali lagi!`);\n      }\n      this.renderDock();\n      return { extraTurnUsed, shielded };\n    },\n    botConsiderSpell(botColor) {\n      if (!this.enabled || Game.over || this.usedOffer[botColor] || Math.random() > 0.62) return false;\n      const st = Game.state, opp = botColor === \"w\" ? \"b\" : \"w\";\n      const avail = (this.offer[botColor] || []).filter((id) => this.canCast(id, botColor));\n      if (!avail.length) return false;\n      const myPieces = [], oppPieces = [];\n      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {\n        if (this.isSkillImmuneTarget(st, r, c)) continue;\n        const p = st.board[r][c]; if (!p || p[1] === \"K\") continue;\n        if (p[0] === botColor) myPieces.push({ r, c, p, val: PIECE_VALUE[p[1]] || 0 });\n        else oppPieces.push({ r, c, p, val: PIECE_VALUE[p[1]] || 0 });\n      }\n      oppPieces.sort((a, b) => b.val - a.val);\n      myPieces.sort((a, b) => b.val - a.val);\n\n      for (const id of avail) {\n        if (id === \"cosmic_eclipse\" && oppPieces.length >= 1) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: null, sq2: null, isRemote: false });\n        }\n        if (id === \"chrono_shift\" && !Chess.isInCheck(st, botColor)) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: null, sq2: null, isRemote: false });\n        }\n        if (id === \"phoenix_decree\") {\n          const tgts = this.getValidTargets(\"phoenix_decree\", 1, null, st, botColor);\n          if (tgts.length) return this.castSpell({ spellId: id, color: botColor, sq1: tgts[0], sq2: null, isRemote: false });\n        }\n        if (id === \"metamorph\") {\n          const pawn = myPieces.find((x) => x.p[1] === \"P\");\n          if (pawn) return this.castSpell({ spellId: id, color: botColor, sq1: { r: pawn.r, c: pawn.c }, sq2: null, isRemote: false });\n        }\n        if (id === \"cataclysm\" && oppPieces[0] && oppPieces[0].val >= 330) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: { r: oppPieces[0].r, c: oppPieces[0].c }, sq2: null, isRemote: false });\n        }\n        if (id === \"dawn_pulse\" && oppPieces[0]) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: { r: oppPieces[0].r, c: oppPieces[0].c }, sq2: null, isRemote: false });\n        }\n        if (id === \"gravity_pull\") {\n          const tgts = this.getValidTargets(\"gravity_pull\", 1, null, st, botColor);\n          if (tgts.length) return this.castSpell({ spellId: id, color: botColor, sq1: tgts[0], sq2: null, isRemote: false });\n        }\n        if (id === \"gravity_rift\") {\n          const minor = myPieces.find((x) => (x.p[1] === \"B\" || x.p[1] === \"N\" || x.p[1] === \"P\") && this.findAdjacentEmpty(st, x.r, x.c));\n          if (minor) return this.castSpell({ spellId: id, color: botColor, sq1: { r: minor.r, c: minor.c }, sq2: null, isRemote: false });\n        }\n        if (id === \"bastion\") {\n          const threat = myPieces.find((x) => x.val >= 320 && Chess.isSquareAttacked(st, x.r, x.c, opp));\n          if (threat) return this.castSpell({ spellId: id, color: botColor, sq1: { r: threat.r, c: threat.c }, sq2: null, isRemote: false });\n        }\n        if (id === \"magma_root\" && oppPieces[0] && oppPieces[0].val >= 320) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: { r: oppPieces[0].r, c: oppPieces[0].c }, sq2: null, isRemote: false });\n        }\n        if (id === \"mist_snare\" && oppPieces[0]) {\n          const tgts = this.getValidTargets(\"mist_snare\", 1, null, st, botColor);\n          const hit = tgts.find((t) => st.board[t.r][t.c] && st.board[t.r][t.c][0] === opp) || tgts[0];\n          if (hit) return this.castSpell({ spellId: id, color: botColor, sq1: hit, sq2: null, isRemote: false });\n        }\n        if (id === \"frost_storm\" && oppPieces[0] && oppPieces[0].val >= 500) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: { r: oppPieces[0].r, c: oppPieces[0].c }, sq2: null, isRemote: false });\n        }\n        if (id === \"quake_revive\" && oppPieces[0]) {\n          return this.castSpell({ spellId: id, color: botColor, sq1: { r: oppPieces[0].r, c: oppPieces[0].c }, sq2: null, isRemote: false });\n        }\n      }\n      return false;\n    },\n    renderDock() {\n      const dock = document.getElementById(\"fantasyDock\");\n      if (!dock) return;\n      dock.classList.toggle(\"hidden\", !this.enabled);\n      document.body.classList.toggle(\"fantasy-active\", this.enabled);\n      if (!this.enabled) { UI.resizeBoard(); return; }\n      const myCol = (Game.mode === \"bot\" || Game.mode === \"lan\") ? Game.playerColor : Game.state.turn;\n      const tp = document.getElementById(\"fantasyTurnPill\"), tb = document.getElementById(\"tsBadge\");\n      if (tp) tp.textContent = `🎲 ${myCol === \"w\" ? \"Putih\" : \"Hitam\"} · Pilih 1 dari 2`;\n      if (tb) tb.classList.toggle(\"hidden\", !this.extraTurn);\n\n      const banner = document.getElementById(\"spellBanner\"), bTxt = document.getElementById(\"spellBannerTxt\");\n      if (banner && bTxt) {\n        if (this.casting) {\n          const sp = SPELL_MAP[this.casting.spellId];\n          banner.classList.remove(\"hidden\");\n          bTxt.textContent = this.casting.step === 2\n            ? `${sp.icon} ${sp.name} (2/2): Pilih petak ke-2`\n            : `${sp.icon} ${sp.name}: Ketuk petak biru (Raja & skill kebal)`;\n        } else banner.classList.add(\"hidden\");\n      }\n\n      const strip = document.getElementById(\"spellStrip\"); if (!strip) return;\n      const canAct = Game.isHumanTurn() && Game.state.turn === myCol;\n      if (this.usedOffer[myCol]) {\n        strip.innerHTML = `<div class=\"spell-used-note\">✓ 1 kekuatan dipakai. 2 kartu baru muncul giliran berikutnya!</div>`;\n        requestAnimationFrame(() => UI.resizeBoard());\n        return;\n      }\n      const offerIds = this.offer[myCol] || [];\n      strip.innerHTML = offerIds.map((id) => {\n        const sp = SPELL_MAP[id]; if (!sp) return \"\";\n        const tm = TIER_META[sp.tier] || TIER_META.common;\n        const ok = canAct && this.canCast(id, myCol);\n        const isC = this.casting && this.casting.spellId === id;\n        return `<button type=\"button\" class=\"spell-card ${tm.cardCls}${isC ? \" casting\" : \"\"}\" data-spell=\"${id}\" title=\"${sp.desc}\" ${ok || isC ? \"\" : \"disabled\"}>\n          <div class=\"spell-card-top\">\n            <span class=\"spell-card-name\">${sp.icon} ${sp.name}</span>\n            <span class=\"tier-tag ${tm.cls}\">${tm.name}</span>\n          </div>\n          <div class=\"spell-card-meta\">\n            <span class=\"spell-card-sub\">${sp.merged}</span>\n          </div>\n        </button>`;\n      }).join(\"\");\n      strip.querySelectorAll(\"[data-spell]\").forEach((btn) => btn.addEventListener(\"click\", () => this.startCast(btn.dataset.spell)));\n      requestAnimationFrame(() => UI.resizeBoard());\n    }\n  };\n\n  const LanManager = {\n    pc: null, dc: null, peer: null, pConn: null, connected: false, isHost: false, myColor: \"w\",\n    pendingOpts: { fantasy: false, deckMode: \"full\", randomTurn: true },\n    reset() {\n      QRCodec.stopCamera();\n      if (this.dc) { try { this.dc.close(); } catch {} }\n      if (this.pc) { try { this.pc.close(); } catch {} }\n      if (this.pConn) { try { this.pConn.close(); } catch {} }\n      if (this.peer) { try { this.peer.destroy(); } catch {} }\n      this.pc = null; this.dc = null; this.peer = null; this.pConn = null; this.connected = false;\n      UI.setLanStatus(\"Status: Siap menghubungkan\", false);\n    },\n    onMessage(msg) {\n      if (!msg || typeof msg !== \"object\") return;\n      if (msg.type === \"init\") {\n        if (msg.guestColor === \"w\" || msg.guestColor === \"b\") this.myColor = msg.guestColor;\n        UI.closeModal(\"newGameModal\");\n        Game.startNewGame({\n          mode: \"lan\", playerColor: this.myColor, timeSec: 600,\n          fantasy: Boolean(msg.fantasy), deckMode: msg.deckMode || \"full\"\n        });\n        UI.toast(`Terhubung 1v1! Kamu ${this.myColor === \"w\" ? \"Putih (jalan duluan!)\" : \"Hitam (Putih jalan dulu)\"}`);\n      } else if (msg.type === \"move\") {\n        Game.applyRemoteMove(msg.move);\n      } else if (msg.type === \"spell\") {\n        Fantasy.castSpell({ spellId: msg.spellId, color: msg.color, sq1: msg.sq1, sq2: msg.sq2, isRemote: true });\n      } else if (msg.type === \"resign\") {\n        const win = msg.color === \"w\" ? \"b\" : \"w\";\n        Game.finishGame({ type: \"resign\", winner: win, desc: `${msg.color === \"w\" ? \"Putih\" : \"Hitam\"} menyerah.` });\n      } else if (msg.type === \"draw\") {\n        Game.finishGame({ type: \"draw\", winner: null, desc: \"Permainan berakhir Remis.\" });\n      }\n    },\n    onConnected() {\n      if (this.connected) return;\n      this.connected = true;\n      QRCodec.stopCamera();\n      UI.setLanStatus(\"Status: Terhubung!\", true);\n      if (this.isHost) {\n        const hostCol = Math.random() < 0.5 ? \"w\" : \"b\";\n        const guestCol = hostCol === \"w\" ? \"b\" : \"w\";\n        this.myColor = hostCol;\n        this.send({ type: \"init\", fantasy: this.pendingOpts.fantasy, deckMode: this.pendingOpts.deckMode, guestColor: guestCol });\n        UI.closeModal(\"newGameModal\");\n        Game.startNewGame({\n          mode: \"lan\", playerColor: hostCol, timeSec: 600,\n          fantasy: this.pendingOpts.fantasy, deckMode: this.pendingOpts.deckMode\n        });\n        UI.toast(`Terhubung 1v1! Warna acak: Kamu ${hostCol === \"w\" ? \"Putih (jalan duluan!)\" : \"Hitam (Putih jalan dulu)\"}`);\n      } else {\n        UI.setLanStatus(\"Tersambung! Memulai papan...\", true);\n      }\n    },\n    peerConfig() {\n      return {\n        secure: true,\n        config: { iceServers: [{ urls: \"stun:stun.l.google.com:19302\" }, { urls: \"stun:stun1.l.google.com:19302\" }, { urls: \"stun:stun.cloudflare.com:3478\" }] }\n      };\n    },\n    async loadPeerJS() {\n      if (window.Peer) return window.Peer;\n      const cdns = [\"https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js\", \"https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js\"];\n      for (const src of cdns) {\n        try {\n          await new Promise((resolve, reject) => {\n            const s = document.createElement(\"script\"); s.src = src; s.async = true;\n            const tm = setTimeout(() => reject(new Error(\"timeout\")), 5500);\n            s.onload = () => { clearTimeout(tm); window.Peer ? resolve() : reject(new Error(\"no-peer\")); };\n            s.onerror = () => { clearTimeout(tm); reject(new Error(\"load-err\")); };\n            document.head.appendChild(s);\n          });\n          if (window.Peer) return window.Peer;\n        } catch {}\n      }\n      throw new Error(\"Server cepat tidak terjangkau (offline).\");\n    },\n    async createQuickRoom(opts = {}, attempt = 0) {\n      this.reset(); this.isHost = true; this.myColor = \"w\";\n      this.pendingOpts = Object.assign({ fantasy: false, deckMode: \"full\", randomTurn: true }, opts);\n      UI.setLanStatus(\"Membuat ruang 4-digit...\", false);\n      const PeerCls = await this.loadPeerJS();\n      const code = String(Math.floor(1000 + Math.random() * 9000));\n      return new Promise((resolve, reject) => {\n        const p = new PeerCls(\"tb-catur-v12-\" + code, this.peerConfig());\n        this.peer = p;\n        let settled = false;\n        const t = setTimeout(() => { if (!settled) { settled = true; reject(new Error(\"Timeout koneksi server.\")); } }, 8500);\n        p.on(\"open\", () => {\n          if (settled) return;\n          settled = true; clearTimeout(t);\n          UI.setLanStatus(\"Ruang \" + code + \" siap! Menunggu teman bergabung...\", false);\n          resolve(code);\n        });\n        p.on(\"connection\", (conn) => {\n          this.pConn = conn;\n          conn.on(\"open\", () => this.onConnected());\n          conn.on(\"data\", (d) => this.onMessage(d));\n          conn.on(\"close\", () => { this.connected = false; UI.toast(\"Koneksi 1v1 terputus\"); });\n        });\n        p.on(\"error\", (err) => {\n          if (settled) return;\n          settled = true; clearTimeout(t);\n          if (err && err.type === \"unavailable-id\" && attempt < 3) { this.createQuickRoom(opts, attempt + 1).then(resolve, reject); return; }\n          reject(new Error(err && err.type === \"network\" ? \"Tidak ada koneksi internet.\" : (err?.message || \"Gagal membuat ruang.\")));\n        });\n      });\n    },\n    async joinQuickRoom(code) {\n      const clean = String(code || \"\").replace(/\\D/g, \"\").slice(0, 4);\n      if (clean.length !== 4) throw new Error(\"Masukkan 4 digit angka kode ruang.\");\n      this.reset(); this.isHost = false; this.myColor = \"b\";\n      UI.setLanStatus(\"Menghubungkan ke ruang \" + clean + \"...\", false);\n      const PeerCls = await this.loadPeerJS();\n      return new Promise((resolve, reject) => {\n        const p = new PeerCls(this.peerConfig());\n        this.peer = p;\n        let settled = false;\n        const t = setTimeout(() => { if (!settled) { settled = true; reject(new Error(\"Ruang \" + clean + \" tidak merespons.\")); } }, 11000);\n        p.on(\"open\", () => {\n          const conn = p.connect(\"tb-catur-v12-\" + clean, { reliable: true });\n          this.pConn = conn;\n          conn.on(\"open\", () => { if (!settled) { settled = true; clearTimeout(t); this.onConnected(); resolve(); } });\n          conn.on(\"data\", (d) => this.onMessage(d));\n          conn.on(\"close\", () => { this.connected = false; UI.toast(\"Koneksi 1v1 terputus\"); });\n          conn.on(\"error\", () => { if (!settled) { settled = true; clearTimeout(t); reject(new Error(\"Gagal tersambung ke ruang \" + clean)); } });\n        });\n        p.on(\"error\", (err) => {\n          if (settled) return;\n          settled = true; clearTimeout(t);\n          reject(new Error(err?.type === \"peer-unavailable\" ? \"Ruang \" + clean + \" tidak ditemukan.\" : \"Gagal terhubung ke ruang.\"));\n        });\n      });\n    },\n    async packDesc(desc) {\n      const json = JSON.stringify({ t: desc.type === \"offer\" ? \"o\" : \"a\", s: desc.sdp });\n      try {\n        if (typeof CompressionStream !== \"undefined\") {\n          const cs = new CompressionStream(\"deflate-raw\");\n          const w = cs.writable.getWriter();\n          w.write(new TextEncoder().encode(json)); w.close();\n          const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer());\n          let bin = \"\"; for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);\n          return (desc.type === \"offer\" ? \"TBO:\" : \"TBA:\") + \"Z1:\" + btoa(bin).replace(/\\+/g, \"-\").replace(/\\//g, \"_\").replace(/=+$/, \"\");\n        }\n      } catch {}\n      return (desc.type === \"offer\" ? \"TBO:\" : \"TBA:\") + \"J1:\" + btoa(unescape(encodeURIComponent(json)));\n    },\n    async unpackDesc(raw) {\n      let s = String(raw || \"\").trim();\n      if (s.startsWith(\"TBO:\") || s.startsWith(\"TBA:\")) s = s.slice(4);\n      if (!s) throw new Error(\"Kode kosong.\");\n      let json = \"\";\n      if (s.startsWith(\"Z1:\") && typeof DecompressionStream !== \"undefined\") {\n        let b64 = s.slice(3).replace(/-/g, \"+\").replace(/_/g, \"/\");\n        while (b64.length % 4) b64 += \"=\";\n        const bin = atob(b64), bytes = new Uint8Array(bin.length);\n        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);\n        const ds = new DecompressionStream(\"deflate-raw\");\n        const w = ds.writable.getWriter();\n        w.write(bytes); w.close();\n        json = await new Response(ds.readable).text();\n      } else {\n        const body = s.startsWith(\"J1:\") ? s.slice(3) : s;\n        json = decodeURIComponent(escape(atob(body)));\n      }\n      const o = JSON.parse(json);\n      if (o.sdp) return o;\n      return { type: o.t === \"o\" ? \"offer\" : \"answer\", sdp: o.s };\n    },\n    setupPC() {\n      this.reset();\n      this.pc = new RTCPeerConnection({ iceServers: [] });\n      this.pc.onconnectionstatechange = () => {\n        if (this.pc && (this.pc.connectionState === \"disconnected\" || this.pc.connectionState === \"failed\")) {\n          this.connected = false; UI.setLanStatus(\"Status: Koneksi terputus\", false); UI.toast(\"Koneksi 1v1 LAN terputus\");\n        }\n      };\n    },\n    bindDC(dc) {\n      this.dc = dc;\n      dc.onopen = () => this.onConnected();\n      dc.onmessage = (e) => { try { this.onMessage(JSON.parse(e.data)); } catch {} };\n    },\n    waitIceGather(pc) {\n      return new Promise((resolve) => {\n        if (pc.iceGatheringState === \"complete\") return resolve();\n        const c = () => { if (pc.iceGatheringState === \"complete\") { pc.removeEventListener(\"icegatheringstatechange\", c); resolve(); } };\n        pc.addEventListener(\"icegatheringstatechange\", c);\n        setTimeout(resolve, 1300);\n      });\n    },\n    async createQrRoom(opts = {}) {\n      if (navigator.onLine !== false) {\n        try {\n          const code = await this.createQuickRoom(opts);\n          return { kind: \"quick\", qrData: \"TBQ:\" + code, code };\n        } catch {}\n      }\n      this.pendingOpts = Object.assign({ fantasy: false, deckMode: \"full\", randomTurn: true }, opts);\n      this.isHost = true; this.myColor = \"w\"; this.setupPC(); this.bindDC(this.pc.createDataChannel(\"chess\"));\n      await this.pc.setLocalDescription(await this.pc.createOffer());\n      await this.waitIceGather(this.pc);\n      const qrData = await this.packDesc(this.pc.localDescription);\n      UI.setLanStatus(\"QR Offline siap! Minta teman scan lalu scan balasan.\", false);\n      return { kind: \"offline\", qrData };\n    },\n    async handleScannedQr(raw) {\n      const s = String(raw || \"\").trim();\n      if (!s) throw new Error(\"QR tidak terbaca.\");\n      if (s.startsWith(\"TBQ:\") || /^\\d{4}$/.test(s)) {\n        const code = s.startsWith(\"TBQ:\") ? s.slice(4, 8) : s;\n        await this.joinQuickRoom(code);\n        return { kind: \"quickJoined\", code };\n      }\n      if (s.startsWith(\"TBO:\")) {\n        this.isHost = false; this.myColor = \"b\"; this.setupPC();\n        this.pc.ondatachannel = (e) => this.bindDC(e.channel);\n        await this.pc.setRemoteDescription(await this.unpackDesc(s));\n        await this.pc.setLocalDescription(await this.pc.createAnswer());\n        await this.waitIceGather(this.pc);\n        const ans = await this.packDesc(this.pc.localDescription);\n        UI.setLanStatus(\"QR Balasan siap! Tunjukkan ke HP 1.\", false);\n        return { kind: \"offlineAnswer\", qrData: ans };\n      }\n      if (s.startsWith(\"TBA:\") || s.startsWith(\"Z1:\") || s.startsWith(\"J1:\")) {\n        if (!this.pc) throw new Error(\"Buat Room dulu sebelum scan QR balasan.\");\n        await this.pc.setRemoteDescription(await this.unpackDesc(s));\n        UI.setLanStatus(\"Menghubungkan 1v1 Offline...\", false);\n        return { kind: \"offlineAccepted\" };\n      }\n      throw new Error(\"Format QR tidak dikenali.\");\n    },\n    send(obj) {\n      if (this.pConn && this.pConn.open) { this.pConn.send(obj); return; }\n      if (this.dc && this.dc.readyState === \"open\") this.dc.send(JSON.stringify(obj));\n    }\n  };\n\n  const Game = {\n    state: Chess.createInitialState(), history: [], viewIndex: -1, mode: \"bot\", botLevel: 2, playerColor: \"w\",\n    flipped: false, rotatePiecesOnTurn: true, showArrows: true, over: false, winnerColor: null,\n    selectedSq: null, legalForSelected: [], currentEval: 0, arrows: [], accW: [], accB: [],\n    timeControl: 600, clocks: { w: 600, b: 600 }, clockTimer: null, botTimer: null, analysisTimer: null, precomputeTimer: null, pendingPromo: null,\n    cachedKey: \"\", cachedEval: 0, cachedBestMove: null, cachedMateIn1: null,\n    drag: { active:false,moved:false,wasSame:false,pointerId:null,fromR:-1,fromC:-1,startX:0,startY:0,piece:null,hoverSq:null,isTouch:false },\n\n    rawColorChoice: \"random\", firstTurn: \"w\", localWhiteOwner: 1, fantasyDeck: \"full\",\n    init() { this.startNewGame({ mode:\"bot\", botLevel:2, playerColor:\"random\", fantasy:false, deckMode:\"full\", timeSec:600, rotatePieces:true, silent:true }); },\n    startNewGame({ mode=\"bot\", botLevel=2, playerColor=\"random\", fantasy=false, deckMode=\"full\", timeSec=600, rotatePieces=true, silent=false }) {\n      clearTimeout(this.botTimer); clearTimeout(this.analysisTimer); clearTimeout(this.precomputeTimer); clearInterval(this.clockTimer);\n      VoiceCoach.clearQueue(); Confetti.stop();\n      this.rawColorChoice = playerColor;\n      this.fantasyDeck = deckMode || \"full\";\n      const resolvedColor = (playerColor === \"random\") ? (Math.random() < 0.5 ? \"w\" : \"b\") : playerColor;\n      this.localWhiteOwner = Math.random() < 0.5 ? 1 : 2;\n      this.firstTurn = \"w\";\n      this.state = Chess.createInitialState(\"w\"); this.history = []; this.viewIndex = -1; this.mode = mode; this.botLevel = botLevel;\n      this.playerColor = resolvedColor; this.flipped = (mode===\"bot\"||mode===\"lan\") ? (resolvedColor===\"b\") : false;\n      this.rotatePiecesOnTurn = rotatePieces; this.over = false; this.winnerColor = null; this.selectedSq = null; this.legalForSelected = [];\n      this.currentEval = 0; this.arrows = []; this.accW = []; this.accB = []; this.timeControl = timeSec; this.clocks = { w:timeSec, b:timeSec }; this.cachedKey = \"\";\n      Fantasy.reset({ enabled: Boolean(fantasy), deckMode: this.fantasyDeck });\n      UI.resizeBoard();\n      UI.updatePlayerLabels(); UI.updateEval(0); UI.updateClocks(); UI.renderBoard(); UI.renderMoves(); UI.renderArrows([]);\n      const myWho = resolvedColor === \"w\" ? \"Putih\" : \"Hitam\";\n      const modeTag = Fantasy.enabled ? \"✨ Fantasy Kosmos\" : \"Posisi Awal\";\n      UI.setStatus(`Giliran Putih melangkah pertama${Fantasy.enabled ? \" · ✨ Fantasy\" : \"\"}`);\n      const introTxt = mode === \"bot\"\n        ? `Warna acak: Anda main ${myWho}! Putih selalu melangkah pertama.${Fantasy.enabled ? \" Pilih 1 dari 2 kekuatan acak gratis setiap giliran!\" : \"\"}`\n        : (mode === \"local\" ? `Undian acak: Pemain ${this.localWhiteOwner} pegang Putih dan melangkah pertama!` : `Putih melangkah pertama! Geser atau tekan bidak untuk mulai.`);\n      UI.renderCoachMessage(\"w\", VoiceCoach.getGenderForColor(\"w\"), Fantasy.enabled ? \"✨ Fantasy\" : \"AI Live\", introTxt, modeTag);\n      if (!silent) { SoundEngine.play(\"gameStart\"); UI.toast(mode === \"bot\" ? `🎲 Anda main ${myWho} · Putih jalan pertama!` : (mode === \"local\" ? `🎲 Pemain ${this.localWhiteOwner} dapat Putih · Putih jalan pertama!` : \"♟️ Putih melangkah pertama!\")); }\n      if (this.timeControl > 0) this.clockTimer = setInterval(() => this.tickClock(), 1000);\n      if (this.mode === \"bot\" && this.playerColor === \"b\") this.scheduleBotMove(); else this.schedulePrecompute();\n    },\n    shouldRotatePieces() { return this.mode === \"local\" && this.rotatePiecesOnTurn && this.state.turn === \"b\" && this.viewIndex === -1; },\n    schedulePrecompute() {\n      clearTimeout(this.precomputeTimer);\n      const snapState = this.state, snapKey = Chess.posKey(snapState);\n      this.precomputeTimer = setTimeout(() => {\n        if (this.over || Chess.posKey(this.state) !== snapKey) return;\n        const mate = AIEngine.findMateInOne(snapState);\n        const res = mate ? { bestMove: mate, score: snapState.turn === \"w\" ? 99999 : -99999 } : AIEngine.analyze(snapState, 2, 160, 0);\n        this.cachedKey = snapKey; this.cachedBestMove = res.bestMove; this.cachedEval = res.score; this.cachedMateIn1 = mate;\n      }, 90);\n    },\n    tickClock() {\n      if (this.over || this.history.length === 0 || this.timeControl <= 0) return;\n      const side = this.state.turn; this.clocks[side] = Math.max(0, this.clocks[side] - 1); UI.updateClocks();\n      if (this.clocks[side] === 0) { const winner = side === \"w\" ? \"b\" : \"w\"; this.finishGame({ type:\"timeout\", winner, desc:`Waktu ${side===\"w\"?\"Putih\":\"Hitam\"} habis!` }); }\n    },\n    isHumanTurn() { if (this.over || this.viewIndex !== -1) return false; if (this.mode === \"bot\") return this.state.turn === this.playerColor; if (this.mode === \"lan\") return this.state.turn === this.playerColor && LanManager.connected; return true; },\n    getDisplayState() { if (this.viewIndex === -1) return this.state; if (this.viewIndex === 0) return this.history[0] ? this.history[0].stateBefore : this.state; return this.history[this.viewIndex - 1].stateAfter; },\n    canControlPiece(r, c) { if (!this.isHumanTurn()) return false; const p = this.state.board[r][c]; return Boolean(p && p[0] === this.state.turn); },\n    selectSquare(r, c) {\n      if (!this.canControlPiece(r, c)) { this.selectedSq = null; this.legalForSelected = []; UI.renderBoard(); return; }\n      this.selectedSq = { r, c }; this.legalForSelected = Chess.getLegalMoves(this.state, this.state.turn).filter((m) => m.fromR === r && m.fromC === c); UI.renderBoard();\n    },\n    tryUserMove(fromR, fromC, toR, toC, wasDragged = false) {\n      const matches = Chess.getLegalMoves(this.state, this.state.turn).filter((m) => m.fromR===fromR&&m.fromC===fromC&&m.toR===toR&&m.toC===toC);\n      if (!matches.length) return false;\n      if (matches.length > 1 && matches[0].promo) { this.pendingPromo = { matches, wasDragged }; UI.openPromoModal(this.state.turn); return true; }\n      this.executeMove(matches[0], { isRemote:false, wasDragged }); return true;\n    },\n    choosePromotion(pieceType) {\n      if (!this.pendingPromo) return;\n      const { matches, wasDragged } = this.pendingPromo;\n      const move = matches.find((m) => m.promo === pieceType) || matches[0];\n      this.pendingPromo = null; UI.closeModal(\"promoModal\"); this.executeMove(move, { isRemote:false, wasDragged });\n    },\n    applyRemoteMove(raw) {\n      const found = Chess.getLegalMoves(this.state, this.state.turn).find((m) => m.fromR===raw.fromR&&m.fromC===raw.fromC&&m.toR===raw.toR&&m.toC===raw.toC&&(m.promo||null)===(raw.promo||null));\n      if (found) this.executeMove(found, { isRemote:true, wasDragged:false });\n    },\n    executeMove(move, { isRemote = false, wasDragged = false } = {}) {\n      clearTimeout(this.analysisTimer); clearTimeout(this.precomputeTimer);\n      const stateBefore = this.state, beforeKey = Chess.posKey(stateBefore), moverColor = stateBefore.turn;\n      const isBotMove = (this.mode === \"bot\" && moverColor !== this.playerColor);\n      const hasCached = (this.cachedKey === beforeKey);\n      const preEval = hasCached ? this.cachedEval : this.currentEval, preBest = hasCached ? this.cachedBestMove : null, preMate = hasCached ? this.cachedMateIn1 : null;\n      const legalBefore = Chess.getLegalMoves(stateBefore, moverColor), nextState = Chess.applyMoveFast(stateBefore, move);\n      if (Fantasy.enabled) Fantasy.handleMovePostEffects(move, nextState, moverColor);\n      const san = Chess.toSAN(stateBefore, move, nextState, legalBefore), statusAfter = Chess.getGameStatus(nextState);\n\n      this.state = nextState; this.selectedSq = null; this.legalForSelected = []; this.viewIndex = -1; this.arrows = [];\n      const entry = { stateBefore, stateAfter: nextState, move, san, evalAfter: this.currentEval, badge: null };\n      this.history.push(entry);\n\n      if (statusAfter.over && statusAfter.type === \"checkmate\") SoundEngine.playVictoryFanfare();\n      else if (statusAfter.over) SoundEngine.play(\"gameEnd\");\n      else if (statusAfter.inCheck) SoundEngine.play(\"check\");\n      else if (move.promo) SoundEngine.play(\"promote\");\n      else if (move.castle) SoundEngine.play(\"castle\");\n      else if (move.capture) SoundEngine.play(\"capture\");\n      else SoundEngine.play(\"move\");\n\n      if (this.mode === \"lan\" && !isRemote) LanManager.send({ type:\"move\", move:{ fromR:move.fromR,fromC:move.fromC,toR:move.toR,toC:move.toC,promo:move.promo||null } });\n\n      const hideAnimTargets = !wasDragged;\n      UI.renderBoard({ hideSquares: hideAnimTargets ? this.getAnimDestinationSquares(move) : [], settleSquare: wasDragged ? { r:move.toR,c:move.toC } : null });\n      UI.renderMoves(); UI.renderArrows([]); UI.updateClocks();\n      if (hideAnimTargets) UI.animateMove(move, () => UI.revealHiddenPieces());\n\n      if (statusAfter.over) {\n        this.winnerColor = statusAfter.winner;\n        setTimeout(() => { UI.renderBoard(); this.finishGame({ type:statusAfter.type, winner:statusAfter.winner, desc:statusAfter.text }); }, hideAnimTargets ? 240 : 60);\n      } else {\n        UI.setStatus(`Giliran ${this.state.turn === \"w\" ? \"Putih\" : \"Hitam\"} melangkah${statusAfter.inCheck ? \" (SKAK!)\" : \"\"}`);\n      }\n\n      // Fast async Stockfish + Fallback Coach evaluation -> zero perceived delay!\n      const moveIndex = this.history.length - 1;\n      this.analysisTimer = setTimeout(async () => {\n        if (this.history.length - 1 !== moveIndex) return;\n        let usedBest = preBest, usedMate = preMate, usedPrevEval = preEval;\n        if (!isBotMove && !hasCached) {\n          usedMate = AIEngine.findMateInOne(stateBefore);\n          const sfPre = StockfishEngine.ready ? await StockfishEngine.analyze(stateBefore, { skill: 20, movetime: 140 }) : null;\n          const fb = sfPre || AIEngine.analyze(stateBefore, 2, 130, 0);\n          usedBest = fb.bestMove; usedPrevEval = fb.score;\n        }\n        if (this.history.length - 1 !== moveIndex) return;\n        let post;\n        if (statusAfter.over) post = { score: statusAfter.winner===\"w\"?99999:(statusAfter.winner===\"b\"?-99999:0), bestMove: null };\n        else {\n          const sfPost = StockfishEngine.ready ? await StockfishEngine.analyze(nextState, { skill: 20, movetime: 170 }) : null;\n          post = sfPost || AIEngine.analyze(nextState, 2, 140, 0);\n        }\n        if (this.history.length - 1 !== moveIndex) return;\n        this.currentEval = post.score; entry.evalAfter = post.score; UI.updateEval(this.currentEval);\n        if (!statusAfter.over) { this.cachedKey = Chess.posKey(nextState); this.cachedEval = post.score; this.cachedBestMove = post.bestMove; this.cachedMateIn1 = AIEngine.findMateInOne(nextState); }\n\n        if (!isBotMove) {\n          const report = CoachAI.classifyAndComment({ moverColor, move, prevEval:usedPrevEval, newEval:post.score, bestMoveBefore:usedBest, mateBefore:usedMate, nextState, sanHistory:this.history.map((h)=>h.san), statusAfter });\n          entry.badge = { cls:report.cls, symbol:report.symbol, label:report.label };\n          if (moverColor === \"w\") this.accW.push(report.acc); else this.accB.push(report.acc);\n          if (this.showArrows && report.suggestMove) { this.arrows = [{ fromR:report.suggestMove.fromR,fromC:report.suggestMove.fromC,toR:report.suggestMove.toR,toC:report.suggestMove.toC,color:\"#f0c15c\" }]; UI.renderArrows(this.arrows); }\n          UI.updatePlayerLabels(); UI.renderBoard(); UI.renderMoves();\n          VoiceCoach.enqueue({ color:moverColor, text:report.text, textEn:report.textEn, badge:report.label, opening:report.opening||\"\" });\n        } else if (!statusAfter.over && this.cachedMateIn1) {\n          const u = this.playerColor === \"w\" ? \"Putih\" : \"Hitam\", uEn = this.playerColor === \"w\" ? \"White\" : \"Black\";\n          VoiceCoach.enqueue({ color:this.playerColor, text:`${u}, kamu bisa skakmat saat ${Chess.formatMoveNatural(this.cachedMateIn1,\"id\")}!`, textEn:`${uEn}, checkmate with ${Chess.formatMoveNatural(this.cachedMateIn1,\"en\")}!`, badge:\"Peluang Skakmat!\", opening:\"\" });\n        }\n        Fantasy.renderDock();\n        if (!statusAfter.over && this.mode === \"bot\" && this.state.turn !== this.playerColor) this.scheduleBotMove();\n      }, hideAnimTargets ? 80 : 30);\n    },\n    getAnimDestinationSquares(m) {\n      const s = [{ r:m.toR, c:m.toC }];\n      if (m.castle === \"K\") s.push({ r:m.fromR, c:5 }); else if (m.castle === \"Q\") s.push({ r:m.fromR, c:3 });\n      return s;\n    },\n    scheduleBotMove() {\n      clearTimeout(this.botTimer);\n      UI.setStatus(StockfishEngine.ready ? (Fantasy.enabled ? \"Stockfish Fantasy berpikir...\" : \"Stockfish sedang berpikir...\") : \"Bot sedang berpikir...\");\n      const snapTurn = this.state.turn, snapHistLen = this.history.length;\n      this.botTimer = setTimeout(async () => {\n        if (this.over || this.mode !== \"bot\" || this.state.turn === this.playerColor || this.state.turn !== snapTurn || this.history.length !== snapHistLen) return;\n        if (Fantasy.enabled) {\n          const casted = await Fantasy.botConsiderSpell(this.state, this.state.turn);\n          if (casted) await new Promise((r) => setTimeout(r, 650));\n          if (this.over || this.mode !== \"bot\" || this.state.turn === this.playerColor) return;\n        }\n        const cfg = { 1:{depth:1,ms:150,rand:0.42,skill:2},2:{depth:2,ms:280,rand:0.12,skill:8},3:{depth:3,ms:480,rand:0.03,skill:14},4:{depth:3,ms:750,rand:0,skill:18},5:{depth:4,ms:950,rand:0,skill:20} }[this.botLevel] || {depth:2,ms:280,rand:0.12,skill:8};\n        const legal = Chess.getLegalMoves(this.state, this.state.turn);\n        if (!legal.length) {\n          const stNow = Chess.getGameStatus(this.state);\n          if (stNow.over) this.finishGame({ type: stNow.type, winner: stNow.winner, desc: stNow.text });\n          return;\n        }\n        let bestMove = (!Fantasy.enabled && this.botLevel >= 2 && this.firstTurn === \"w\") ? AIEngine.pickBookMove(this.state, this.history.map((h) => h.san)) : null;\n        if (!bestMove && StockfishEngine.ready) {\n          const sm = Fantasy.enabled ? legal.map((m) => Chess.toUCI(m)) : null;\n          const sf = await StockfishEngine.analyze(this.state, { skill: cfg.skill, movetime: cfg.ms, searchmoves: sm });\n          if (sf && sf.bestMove) bestMove = sf.bestMove;\n        }\n        if (this.over || this.mode !== \"bot\" || this.state.turn === this.playerColor) return;\n        if (!bestMove) bestMove = AIEngine.analyze(this.state, cfg.depth, cfg.ms, cfg.rand).bestMove;\n        if (bestMove) this.executeMove(bestMove, { isRemote:false, wasDragged:false });\n      }, 220);\n    },\n    finishGame({ type=\"checkmate\", winner=null, desc=\"\" }) {\n      this.over = true; this.winnerColor = winner; clearTimeout(this.botTimer); clearInterval(this.clockTimer); UI.setStatus(desc);\n      const em = document.getElementById(\"victoryEmblem\"), kk = document.getElementById(\"victoryKicker\"), tt = document.getElementById(\"gameOverTitle\"), ds = document.getElementById(\"gameOverDesc\");\n      if (type === \"checkmate\") { em.textContent=\"👑\";kk.textContent=\"SKAKMAT!\";tt.textContent=`${winner===\"w\"?\"Putih\":\"Hitam\"} Menang!`; }\n      else if (winner) { em.textContent=\"🏆\";kk.textContent=\"KEMENANGAN\";tt.textContent=`${winner===\"w\"?\"Putih\":\"Hitam\"} Menang!`; }\n      else { em.textContent=\"🤝\";kk.textContent=\"SERI / REMIS\";tt.textContent=\"Permainan Remis\"; }\n      ds.textContent = desc;\n      const avg = (a) => a.length ? Math.round(a.reduce((x,y)=>x+y,0)/a.length)+\"%\" : \"-\";\n      document.getElementById(\"statMoves\").textContent = String(Math.ceil(this.history.length/2));\n      document.getElementById(\"statAccW\").textContent = avg(this.accW);\n      document.getElementById(\"statAccB\").textContent = avg(this.accB);\n      const rewBtn = document.getElementById(\"btnClaimChessReward\");\n      if (rewBtn) {\n        if (this.mode === \"bot\" && this.history.length >= 6) {\n          const myAccArr = this.playerColor === \"w\" ? this.accW : this.accB;\n          const myAcc = myAccArr.length ? Math.round(myAccArr.reduce((x,y)=>x+y,0)/myAccArr.length) : 0;\n          const won = winner === this.playerColor, draw = !winner;\n          let bonus = 0;\n          if (won) bonus = Math.min(1, Math.max(0.25, +(myAcc / 100).toFixed(2)));\n          else if (draw) bonus = Math.min(0.65, Math.max(0.15, +((myAcc / 100) * 0.65).toFixed(2)));\n          else bonus = myAcc >= 50 ? Math.min(0.35, +((myAcc / 100) * 0.35).toFixed(2)) : 0;\n          if (myAcc < 25 && !won) bonus = 0;\n          const resTxt = won ? \"Menang\" : draw ? \"Remis\" : \"Kalah\";\n          rewBtn.textContent = `🎁 Klaim Bonus Bunga (+${String(bonus).replace(\".\",\",\")}% / 1 hari)`;\n          rewBtn.classList.remove(\"hidden\");\n          rewBtn.onclick = () => {\n            rewBtn.classList.add(\"hidden\");\n            try { window.parent.postMessage({ type: \"CHESS_REWARD\", bonus, won, acc: myAcc, detail: `${resTxt} vs Stockfish · Akurasi ${myAcc}%` }, \"*\"); } catch {}\n          };\n        } else {\n          rewBtn.classList.add(\"hidden\");\n        }\n      }\n      if (winner) Confetti.launch();\n      UI.openModal(\"gameOverModal\");\n    },\n    exportPGN() {\n      let pgn = \"\";\n      for (let i=0;i<this.history.length;i+=2) { pgn += `${Math.floor(i/2)+1}. ${this.history[i].san}`; if (this.history[i+1]) pgn += ` ${this.history[i+1].san}`; pgn += \" \"; }\n      pgn = pgn.trim() || \"(Belum ada langkah)\";\n      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pgn).then(() => UI.toast(\"Notasi PGN disalin!\")).catch(() => UI.toast(pgn));\n      else UI.toast(\"PGN: \" + pgn);\n    },\n    squareFromPoint(x, y) {\n      const rect = document.getElementById(\"board\").getBoundingClientRect();\n      if (x<rect.left||x>rect.right||y<rect.top||y>rect.bottom) return null;\n      const ci = Math.floor(((x-rect.left)/rect.width)*8), ri = Math.floor(((y-rect.top)/rect.height)*8);\n      return { r:Math.max(0,Math.min(7,this.flipped?7-ri:ri)), c:Math.max(0,Math.min(7,this.flipped?7-ci:ci)) };\n    },\n    onBoardPointerDown(e) {\n      if (e.button !== 0 && e.pointerType === \"mouse\") return;\n      if (!this.isHumanTurn()) return;\n      const sq = this.squareFromPoint(e.clientX, e.clientY); if (!sq) return;\n      if (Fantasy.enabled && Fantasy.casting) { Fantasy.handleBoardClick(sq.r, sq.c); return; }\n      if (this.selectedSq && this.legalForSelected.some((m) => m.toR===sq.r&&m.toC===sq.c)) { this.tryUserMove(this.selectedSq.r, this.selectedSq.c, sq.r, sq.c, false); return; }\n      if (this.canControlPiece(sq.r, sq.c)) {\n        const piece = this.state.board[sq.r][sq.c], wasSame = Boolean(this.selectedSq && this.selectedSq.r===sq.r && this.selectedSq.c===sq.c);\n        this.selectSquare(sq.r, sq.c);\n        this.drag = { active:true,moved:false,wasSame,pointerId:e.pointerId,fromR:sq.r,fromC:sq.c,startX:e.clientX,startY:e.clientY,piece,hoverSq:null,isTouch:e.pointerType===\"touch\" };\n        try { document.getElementById(\"board\").setPointerCapture(e.pointerId); } catch {}\n      } else { this.selectedSq = null; this.legalForSelected = []; UI.renderBoard(); }\n    },\n    onBoardPointerMove(e) {\n      if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;\n      if (!this.drag.moved && Math.hypot(e.clientX-this.drag.startX, e.clientY-this.drag.startY) > 6) {\n        this.drag.moved = true;\n        const sz = document.getElementById(\"board\").getBoundingClientRect().width / 8, g = document.getElementById(\"dragGhost\");\n        g.style.width = `${sz}px`; g.style.height = `${sz}px`; g.innerHTML = PIECE_SVG[this.drag.piece] || \"\";\n        g.classList.toggle(\"rotated\", this.shouldRotatePieces()); g.classList.remove(\"hidden\");\n        document.querySelector(`.sq[data-r=\"${this.drag.fromR}\"][data-c=\"${this.drag.fromC}\"] .piece`)?.classList.add(\"dragging-src\");\n      }\n      if (this.drag.moved) {\n        const g = document.getElementById(\"dragGhost\");\n        g.style.left = `${e.clientX}px`; g.style.top = `${e.clientY + (this.drag.isTouch ? -26 : 0)}px`;\n        const over = this.squareFromPoint(e.clientX, e.clientY), prev = this.drag.hoverSq;\n        if (!prev || !over || prev.r !== over.r || prev.c !== over.c) {\n          document.querySelectorAll(\".sq.drag-over\").forEach((el) => el.classList.remove(\"drag-over\"));\n          if (over) document.querySelector(`.sq[data-r=\"${over.r}\"][data-c=\"${over.c}\"]`)?.classList.add(\"drag-over\");\n          this.drag.hoverSq = over;\n        }\n      }\n    },\n    onBoardPointerUp(e) {\n      if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;\n      const d = this.drag; this.drag.active = false;\n      const g = document.getElementById(\"dragGhost\"); g.classList.add(\"hidden\"); g.innerHTML = \"\";\n      document.querySelectorAll(\".sq.drag-over\").forEach((el) => el.classList.remove(\"drag-over\"));\n      document.querySelectorAll(\".piece.dragging-src\").forEach((el) => el.classList.remove(\"dragging-src\"));\n      try { document.getElementById(\"board\").releasePointerCapture(e.pointerId); } catch {}\n      if (d.moved) {\n        const dropSq = this.squareFromPoint(e.clientX, e.clientY);\n        if (dropSq && (dropSq.r !== d.fromR || dropSq.c !== d.fromC)) { if (!this.tryUserMove(d.fromR, d.fromC, dropSq.r, dropSq.c, true)) UI.renderBoard(); }\n        else UI.renderBoard();\n      } else if (d.wasSame) { this.selectedSq = null; this.legalForSelected = []; UI.renderBoard(); }\n    }\n  };\n\n  const UI = {\n    toastTimer: null,\n    resizeBoard() {\n      const frame = document.getElementById(\"boardFrame\"); if (!frame) return;\n      const isMob = window.innerWidth <= 820;\n      const dock = document.getElementById(\"fantasyDock\");\n      const dockVis = Boolean(Fantasy.enabled && dock && !dock.classList.contains(\"hidden\"));\n      let size;\n      if (isMob) {\n        const mobTop = document.querySelector(\".mobile-top\")?.offsetHeight || 90;\n        const mobBot = document.querySelector(\".mobile-bottom\")?.offsetHeight || 52;\n        const pBars = (document.getElementById(\"topPlayerBar\")?.offsetHeight || 32) + (document.getElementById(\"bottomPlayerBar\")?.offsetHeight || 32);\n        const dockH = dockVis ? Math.min(115, Math.max(60, dock.offsetHeight || 66)) + 6 : 0;\n        const availH = window.innerHeight - mobTop - mobBot - pBars - dockH - 18;\n        size = Math.floor(Math.max(220, Math.min(window.innerWidth, availH)));\n      } else {\n        const dockH = dockVis ? Math.min(110, Math.max(64, dock.offsetHeight || 70)) + 10 : 0;\n        size = Math.floor(Math.max(300, Math.min(window.innerWidth - 375, 660, window.innerHeight - 116 - dockH)));\n      }\n      frame.style.width = `${size}px`; frame.style.height = `${size}px`;\n      document.querySelectorAll(\".player-bar\").forEach((b) => { b.style.width = isMob ? \"100%\" : `${size}px`; });\n      if (dock) { dock.style.width = isMob ? \"100%\" : `${size}px`; }\n      const ev = document.querySelector(\".eval-bar-v\"); if (ev) ev.style.height = `${size}px`;\n    },\n    renderBoard({ hideSquares = [], settleSquare = null } = {}) {\n      const boardEl = document.getElementById(\"board\"); if (!boardEl) return;\n      const st = Game.getDisplayState();\n      const lastEntry = Game.viewIndex === -1 ? Game.history[Game.history.length-1] : (Game.viewIndex > 0 ? Game.history[Game.viewIndex-1] : null);\n      const kingInCheck = Chess.isInCheck(st, st.turn) ? Chess.findKing(st, st.turn) : null;\n      const winnerKing = (Game.over && Game.winnerColor && Game.viewIndex === -1) ? Chess.findKing(st, Game.winnerColor) : null;\n      const matedKing = (Game.over && Game.winnerColor && Game.viewIndex === -1 && Chess.isInCheck(st, st.turn)) ? Chess.findKing(st, st.turn) : null;\n      boardEl.classList.toggle(\"pieces-rotated\", Game.shouldRotatePieces());\n      const spellTargets = (Fantasy.enabled && Fantasy.casting && Game.viewIndex === -1)\n        ? Fantasy.getValidTargets(Fantasy.casting.spellId, Fantasy.casting.step, Fantasy.casting.firstSq, st, st.turn) : [];\n      const myCol = (Game.mode === \"bot\" || Game.mode === \"lan\") ? Game.playerColor : st.turn;\n      const frag = document.createDocumentFragment();\n      for (let vr=0;vr<8;vr++) for (let vc=0;vc<8;vc++) {\n        const r = Game.flipped ? 7-vr : vr, c = Game.flipped ? 7-vc : vc;\n        const sq = document.createElement(\"div\"); sq.className = \"sq \" + ((r+c)%2===0?\"light\":\"dark\"); sq.dataset.r = r; sq.dataset.c = c;\n        if (lastEntry && ((lastEntry.move.fromR===r&&lastEntry.move.fromC===c)||(lastEntry.move.toR===r&&lastEntry.move.toC===c))) sq.classList.add(\"last-move\");\n        if (Game.selectedSq && Game.selectedSq.r===r && Game.selectedSq.c===c) sq.classList.add(\"selected\");\n        if (matedKing && matedKing.r===r && matedKing.c===c) sq.classList.add(\"king-mated\");\n        else if (kingInCheck && kingInCheck.r===r && kingInCheck.c===c) sq.classList.add(\"in-check\");\n        if (winnerKing && winnerKing.r===r && winnerKing.c===c) sq.classList.add(\"king-winner\");\n        if (Game.viewIndex === -1 && Game.legalForSelected.some((m) => m.toR===r&&m.toC===c)) sq.classList.add(st.board[r][c] ? \"legal-capture\" : \"legal\");\n        if (vc === 0) { const rk = document.createElement(\"span\"); rk.className = \"coord-rank\"; rk.textContent = 8-r; sq.appendChild(rk); }\n        if (vr === 7) { const fl = document.createElement(\"span\"); fl.className = \"coord-file\"; fl.textContent = FILES[c]; sq.appendChild(fl); }\n        const p = st.board[r][c];\n        if (p) {\n          const pe = document.createElement(\"div\"); pe.className = \"piece\";\n          if (hideSquares.some((hs) => hs.r===r&&hs.c===c)) pe.classList.add(\"hidden-anim\");\n          if (settleSquare && settleSquare.r===r && settleSquare.c===c) pe.classList.add(\"just-dropped\");\n          pe.innerHTML = PIECE_SVG[p]; sq.appendChild(pe);\n        }\n        if (Fantasy.enabled && Game.viewIndex === -1) {\n          if (spellTargets.some((t) => t.r === r && t.c === c)) sq.classList.add(\"spell-target\");\n          if (Fantasy.hasFog(r, c)) { sq.classList.add(\"fx-fog\"); const fx = document.createElement(\"div\"); fx.className = \"sq-fx\"; fx.textContent = \"🌫️\"; sq.appendChild(fx); }\n          if (Fantasy.isWall(r, c)) { sq.classList.add(\"fx-wall\"); const fx = document.createElement(\"div\"); fx.className = \"sq-fx\"; fx.textContent = \"🪨\"; sq.appendChild(fx); }\n          if (Fantasy.isFrozen(r, c)) sq.classList.add(\"fx-freeze\");\n          if (Fantasy.isRooted(r, c)) { sq.classList.add(\"fx-root\"); const b = document.createElement(\"span\"); b.className = \"sq-fx-badge\"; b.textContent = \"🌿\"; sq.appendChild(b); }\n          if (Fantasy.hasShield(r, c)) { const b = document.createElement(\"span\"); b.className = \"sq-fx-badge\"; b.textContent = \"🛡️\"; sq.appendChild(b); }\n          if (Fantasy.wings && Fantasy.wings.r === r && Fantasy.wings.c === c) { const b = document.createElement(\"span\"); b.className = \"sq-fx-badge\"; b.textContent = \"🪽\"; sq.appendChild(b); }\n          if (Fantasy.blackholes.some((bh) => bh.r === r && bh.c === c)) { sq.classList.add(\"fx-blackhole\"); const fx = document.createElement(\"div\"); fx.className = \"sq-fx\"; fx.textContent = \"🕳️\"; sq.appendChild(fx); }\n          if (Fantasy.meteors.some((mt) => mt.r === r && mt.c === c)) { sq.classList.add(\"fx-meteor\"); const b = document.createElement(\"span\"); b.className = \"sq-fx-badge\"; b.textContent = \"☄️\"; sq.appendChild(b); }\n          if (Fantasy.portals.some((pt) => (pt.a.r === r && pt.a.c === c) || (pt.b.r === r && pt.b.c === c))) { sq.classList.add(\"fx-portal\"); const fx = document.createElement(\"div\"); fx.className = \"sq-fx\"; fx.textContent = \"🌀\"; sq.appendChild(fx); }\n          if (Fantasy.lavas.some((lv) => lv.r === r && lv.c === c && (lv.owner === myCol || Game.mode === \"local\"))) { sq.classList.add(\"fx-lava\"); const fx = document.createElement(\"div\"); fx.className = \"sq-fx\"; fx.textContent = \"🌋\"; sq.appendChild(fx); }\n        }\n        if (lastEntry && lastEntry.badge && lastEntry.move.toR===r && lastEntry.move.toC===c) { const bd = document.createElement(\"span\"); bd.className = `sq-badge badge-${lastEntry.badge.cls}`; bd.textContent = lastEntry.badge.symbol; sq.appendChild(bd); }\n        frag.appendChild(sq);\n      }\n      boardEl.innerHTML = \"\"; boardEl.appendChild(frag); this.updateCaptured(st);\n    },\n    spawnVfx(r, c, icon, color = \"#c084fc\") {\n      const layer = document.getElementById(\"vfxLayer\"), boardEl = document.getElementById(\"board\");\n      if (!layer || !boardEl) return;\n      const sz = boardEl.getBoundingClientRect().width / 8;\n      const vr = Game.flipped ? 7 - r : r, vc = Game.flipped ? 7 - c : c;\n      const el = document.createElement(\"div\");\n      el.className = \"vfx-burst\";\n      el.style.left = `${(vc + 0.5) * sz}px`;\n      el.style.top = `${(vr + 0.5) * sz}px`;\n      el.style.color = color;\n      el.textContent = icon;\n      layer.appendChild(el);\n      setTimeout(() => el.remove(), 860);\n    },\n    revealHiddenPieces() { document.querySelectorAll(\".piece.hidden-anim\").forEach((el) => el.classList.remove(\"hidden-anim\")); },\n    animateMove(move, onDone) {\n      const layer = document.getElementById(\"animLayer\"), boardEl = document.getElementById(\"board\");\n      if (!layer || !boardEl) { onDone(); return; }\n      const sqSize = boardEl.getBoundingClientRect().width / 8, rotDeg = Game.shouldRotatePieces() ? 180 : 0;\n      const tracks = [{ piece: move.promo ? (move.piece[0]+move.promo) : move.piece, fromR:move.fromR,fromC:move.fromC,toR:move.toR,toC:move.toC }];\n      if (move.castle === \"K\") tracks.push({ piece:move.piece[0]+\"R\", fromR:move.fromR,fromC:7,toR:move.fromR,toC:5 });\n      else if (move.castle === \"Q\") tracks.push({ piece:move.piece[0]+\"R\", fromR:move.fromR,fromC:0,toR:move.fromR,toC:3 });\n      layer.innerHTML = \"\"; let finished = 0;\n      const finishAll = () => { if (++finished >= tracks.length) { layer.innerHTML = \"\"; onDone(); } };\n      tracks.forEach((tr) => {\n        const vr1=Game.flipped?7-tr.fromR:tr.fromR, vc1=Game.flipped?7-tr.fromC:tr.fromC, vr2=Game.flipped?7-tr.toR:tr.toR, vc2=Game.flipped?7-tr.toC:tr.toC;\n        const x1=vc1*sqSize, y1=vr1*sqSize, x2=vc2*sqSize, y2=vr2*sqSize, mx=(x1+x2)/2, my=(y1+y2)/2-sqSize*0.09;\n        const el = document.createElement(\"div\"); el.className = \"anim-piece\"; el.style.width=`${sqSize}px`; el.style.height=`${sqSize}px`; el.innerHTML = PIECE_SVG[tr.piece] || \"\"; layer.appendChild(el);\n        if (typeof el.animate === \"function\") {\n          const anim = el.animate([{ transform:`translate(${x1}px,${y1}px) rotate(${rotDeg}deg) scale(1)` },{ transform:`translate(${mx}px,${my}px) rotate(${rotDeg}deg) scale(1.09)`, offset:0.45 },{ transform:`translate(${x2}px,${y2}px) rotate(${rotDeg}deg) scale(1)` }], { duration:195, easing:\"cubic-bezier(0.22,1,0.36,1)\", fill:\"forwards\" });\n          anim.onfinish = finishAll; anim.oncancel = finishAll;\n        } else setTimeout(finishAll, 10);\n      });\n    },\n    renderArrows(arrows) {\n      const svg = document.getElementById(\"arrowLayer\"); if (!svg) return;\n      if (!arrows || !arrows.length) { svg.innerHTML = \"\"; return; }\n      let html = \"\";\n      arrows.forEach((a, i) => {\n        const vr1=Game.flipped?7-a.fromR:a.fromR, vc1=Game.flipped?7-a.fromC:a.fromC, vr2=Game.flipped?7-a.toR:a.toR, vc2=Game.flipped?7-a.toC:a.toC;\n        const x1=vc1*100+50, y1=vr1*100+50, x2=vc2*100+50, y2=vr2*100+50, dx=x2-x1, dy=y2-y1, dist=Math.hypot(dx,dy)||1;\n        const ex=x2-(dx/dist)*24, ey=y2-(dy/dist)*24, col=a.color||\"#f0c15c\";\n        html += `<defs><marker id=\"ah${i}\" markerWidth=\"4\" markerHeight=\"4\" refX=\"2.2\" refY=\"2\" orient=\"auto\"><polygon points=\"0 0,4 2,0 4\" fill=\"${col}\"/></marker></defs><line x1=\"${x1}\" y1=\"${y1}\" x2=\"${ex}\" y2=\"${ey}\" stroke=\"${col}\" stroke-width=\"14\" stroke-linecap=\"round\" opacity=\"0.82\" marker-end=\"url(#ah${i})\"/>`;\n      });\n      svg.innerHTML = html;\n    },\n    renderMoves() {\n      const list = document.getElementById(\"moveList\"), ticker = document.getElementById(\"moveTicker\"); if (!list || !ticker) return;\n      list.innerHTML = \"\"; ticker.innerHTML = \"\";\n      const activeIdx = Game.viewIndex === -1 ? Game.history.length : Game.viewIndex;\n      const bFirst = Game.firstTurn === \"b\";\n      const slots = bFirst ? [null, ...Game.history] : Game.history.slice();\n      for (let i=0;i<slots.length;i+=2) {\n        const num = Math.floor(i/2)+1, row = document.createElement(\"div\"); row.className = \"move-row\";\n        const nEl = document.createElement(\"span\"); nEl.className = \"move-num\"; nEl.textContent = num+\".\"; row.appendChild(nEl);\n        [i, i+1].forEach((si) => {\n          const cell = document.createElement(\"div\"); cell.className = \"move-cell\"; const entry = slots[si];\n          const realIdx = bFirst ? si - 1 : si;\n          if (entry) {\n            if (activeIdx === realIdx+1) cell.classList.add(\"active\");\n            cell.textContent = entry.san;\n            if (entry.badge) { const t = document.createElement(\"span\"); t.className = `mini-tag badge-${entry.badge.cls}`; t.textContent = entry.badge.symbol; cell.appendChild(t); }\n            cell.addEventListener(\"click\", () => this.goToMove(realIdx+1));\n            const tk = document.createElement(\"span\"); tk.className = \"ticker-item\" + (activeIdx===realIdx+1?\" active\":\"\"); tk.textContent = (si%2===0?`${num}. `:(i===0&&bFirst?`${num}... `:\"\"))+entry.san;\n            tk.addEventListener(\"click\", () => this.goToMove(realIdx+1)); ticker.appendChild(tk);\n          } else if (i === 0 && si === 0 && bFirst && Game.history.length > 0) {\n            cell.textContent = \"…\"; cell.style.opacity = \"0.4\";\n          }\n          row.appendChild(cell);\n        });\n        list.appendChild(row);\n      }\n      const wrap = document.getElementById(\"moveListWrap\"); if (wrap) wrap.scrollTop = wrap.scrollHeight;\n      ticker.scrollLeft = ticker.scrollWidth;\n    },\n    goToMove(idx) {\n      if (idx >= Game.history.length) Game.viewIndex = -1; else if (idx < 0) Game.viewIndex = 0; else Game.viewIndex = idx;\n      this.renderBoard(); this.renderMoves(); this.renderArrows(Game.viewIndex === -1 ? Game.arrows : []);\n    },\n    updateEval(cp) {\n      const clamped = Math.max(-1000, Math.min(1000, cp)), pct = Math.round(50 + (clamped/1000)*48);\n      const label = Math.abs(cp) > 50000 ? (cp > 0 ? \"M\" : \"-M\") : ((cp >= 0 ? \"+\" : \"\") + (cp/100).toFixed(1));\n      const fv = document.getElementById(\"evalFillV\"), lv = document.getElementById(\"evalLabelV\"), fh = document.getElementById(\"evalFillH\"), lh = document.getElementById(\"evalLabelH\");\n      if (fv) fv.style.height = `${pct}%`; if (lv) { lv.textContent = label; lv.classList.toggle(\"dark-side\", pct < 45); }\n      if (fh) fh.style.width = `${pct}%`; if (lh) lh.textContent = label;\n    },\n    updatePlayerLabels() {\n      const topColor = Game.flipped ? \"w\" : \"b\", botColor = Game.flipped ? \"b\" : \"w\";\n      const nameFor = (col) => Game.mode===\"bot\" ? (col===Game.playerColor?`Anda (${col===\"w\"?\"Putih\":\"Hitam\"})`:`Bot Offline (${({1:\"800\",2:\"1300\",3:\"1700\",4:\"2000\",5:\"2400\"})[Game.botLevel]||\"1300\"})`) : (Game.mode===\"lan\" ? (col===Game.playerColor?`Anda (${col===\"w\"?\"Putih\":\"Hitam\"})`:`Lawan LAN (${col===\"w\"?\"Putih\":\"Hitam\"})`) : (col===\"w\"?`Pemain ${Game.localWhiteOwner} (Putih)`:`Pemain ${Game.localWhiteOwner===1?2:1} (Hitam)`));\n      const iconFor = (col) => (Game.mode===\"bot\"&&col!==Game.playerColor) ? \"🤖\" : (col===\"w\"?\"♔\":\"♚\");\n      const avg = (a) => a.length ? Math.round(a.reduce((x,y)=>x+y,0)/a.length)+\"%\" : \"\";\n      document.getElementById(\"topPlayerName\").textContent = nameFor(topColor); document.getElementById(\"bottomPlayerName\").textContent = nameFor(botColor);\n      document.getElementById(\"topPlayerIcon\").textContent = iconFor(topColor); document.getElementById(\"bottomPlayerIcon\").textContent = iconFor(botColor);\n      const ta = avg(topColor===\"w\"?Game.accW:Game.accB), ba = avg(botColor===\"w\"?Game.accW:Game.accB);\n      const tEl = document.getElementById(\"topAcc\"), bEl = document.getElementById(\"bottomAcc\");\n      tEl.textContent = ta; tEl.classList.toggle(\"show\", Boolean(ta)); bEl.textContent = ba; bEl.classList.toggle(\"show\", Boolean(ba));\n      this.updateClocks();\n    },\n    updateCaptured(st) {\n      const start = { P:8,N:2,B:2,R:2,Q:1 }, count = { w:{P:0,N:0,B:0,R:0,Q:0}, b:{P:0,N:0,B:0,R:0,Q:0} };\n      for (let r=0;r<8;r++) for (let c=0;c<8;c++) { const p = st.board[r][c]; if (p && p[1] !== \"K\") count[p[0]][p[1]]++; }\n      const mk = (lc) => { let s = \"\"; for (const t of [\"Q\",\"R\",\"B\",\"N\",\"P\"]) for (let i=0;i<start[t]-count[lc][t];i++) s += PIECE_SYMBOL[lc+t]; return s; };\n      const topColor = Game.flipped ? \"w\" : \"b\", botColor = Game.flipped ? \"b\" : \"w\";\n      document.getElementById(\"topCaptured\").textContent = mk(topColor===\"w\"?\"b\":\"w\");\n      document.getElementById(\"bottomCaptured\").textContent = mk(botColor===\"w\"?\"b\":\"w\");\n    },\n    formatClock(sec) { return Game.timeControl <= 0 ? \"∞\" : `${String(Math.floor(sec/60)).padStart(2,\"0\")}:${String(sec%60).padStart(2,\"0\")}`; },\n    updateClocks() {\n      const topColor = Game.flipped ? \"w\" : \"b\", botColor = Game.flipped ? \"b\" : \"w\";\n      const tc = document.getElementById(\"topClock\"), bc = document.getElementById(\"bottomClock\");\n      tc.textContent = this.formatClock(Game.clocks[topColor]); bc.textContent = this.formatClock(Game.clocks[botColor]);\n      tc.classList.toggle(\"active\", !Game.over && Game.state.turn === topColor); bc.classList.toggle(\"active\", !Game.over && Game.state.turn === botColor);\n      tc.classList.toggle(\"low\", Game.timeControl > 0 && Game.clocks[topColor] <= 15); bc.classList.toggle(\"low\", Game.timeControl > 0 && Game.clocks[botColor] <= 15);\n    },\n    renderCoachMessage(color, gender, badge, text, opening) {\n      const av = gender === \"female\" ? \"👩\" : \"👨\", cl = color === \"w\" ? \"Putih\" : \"Hitam\", cc = \"tag-color \" + (color === \"w\" ? \"tag-w\" : \"tag-b\");\n      [\"mobile\",\"desktop\"].forEach((p) => {\n        const e1=document.getElementById(`${p}CoachAvatar`),e2=document.getElementById(`${p}CoachColor`),e3=document.getElementById(`${p}CoachBadge`),e4=document.getElementById(`${p}CoachText`),e5=document.getElementById(`${p}Opening`);\n        if (e1) e1.textContent = av; if (e2) { e2.textContent = cl; e2.className = cc; } if (e3) e3.textContent = badge || \"AI Live\"; if (e4) e4.textContent = text; if (e5 && opening) e5.textContent = opening;\n      });\n    },\n    setSpeakingWave(active) { document.getElementById(\"mobileWave\")?.classList.toggle(\"active\", active); document.getElementById(\"desktopWave\")?.classList.toggle(\"active\", active); },\n    setNeuralProgress(pct, text) {\n      const wrap = document.getElementById(\"neuralProgressWrap\"), fill = document.getElementById(\"neuralProgressFill\"), txt = document.getElementById(\"neuralStatusText\");\n      if (txt) txt.textContent = text; if (wrap) wrap.classList.toggle(\"hidden\", pct <= 0 || pct >= 100); if (fill) fill.style.width = `${pct}%`;\n    },\n    setStatus(t) { const el = document.getElementById(\"statusLine\"); if (el) el.textContent = t; },\n    openModal(id) { document.getElementById(id)?.classList.remove(\"hidden\"); },\n    closeModal(id) { document.getElementById(id)?.classList.add(\"hidden\"); },\n    renderFantasyGuide(filter = \"all\") {\n      const list = document.getElementById(\"fgList\"); if (!list) return;\n      const items = filter === \"all\" ? SPELLS : SPELLS.filter((s) => s.tier === filter);\n      list.innerHTML = items.map((s) => {\n        const tm = TIER_META[s.tier] || TIER_META.common;\n        return `<div class=\"fg-item\">\n          <div class=\"fg-item-h\">\n            <span class=\"fg-item-name\">${s.icon} ${s.name}</span>\n            <span class=\"tier-tag ${tm.cls}\">${tm.name} · ${s.pct}%</span>\n          </div>\n          <div style=\"font-size:10px;color:#93C5FD;font-weight:700\">🔗 Fusi tergabung: ${s.merged}</div>\n          <div class=\"fg-item-how\">📌 Cara pakai: ${s.how}</div>\n          <div class=\"fg-item-desc\">✨ Fungsi: ${s.desc}</div>\n        </div>`;\n      }).join(\"\");\n    },\n    openFantasyGuide() {\n      document.querySelectorAll(\"#fgTabs .fg-tab\").forEach((b) => b.classList.toggle(\"active\", b.dataset.fg === \"all\"));\n      this.renderFantasyGuide(\"all\");\n      this.openModal(\"fantasyGuideModal\");\n    },\n    openPromoModal(color) {\n      const g = document.getElementById(\"promoGrid\"); g.innerHTML = \"\";\n      [\"Q\",\"R\",\"B\",\"N\"].forEach((t) => { const b = document.createElement(\"button\"); b.className = \"promo-choice\"; b.innerHTML = PIECE_SVG[color+t]; b.addEventListener(\"click\", () => Game.choosePromotion(t)); g.appendChild(b); });\n      this.openModal(\"promoModal\");\n    },\n    setLanStatus(t, c) { const el = document.getElementById(\"lanStatus\"); if (el) { el.textContent = t; el.classList.toggle(\"connected\", Boolean(c)); } },\n    populateVoiceSelects() {\n      const selF = document.getElementById(\"optVoiceFemale\"), selM = document.getElementById(\"optVoiceMale\"); if (!selF || !selM) return;\n      const sorted = [...VoiceCoach.voices].sort((a,b) => (b.localService?1:0)-(a.localService?1:0) || (/^id/i.test(a.lang)?0:1)-(/^id/i.test(b.lang)?0:1) || a.name.localeCompare(b.name));\n      const fill = (sel, cur) => {\n        sel.innerHTML = \"\";\n        if (!sorted.length) { const o = document.createElement(\"option\"); o.value = \"\"; o.textContent = \"Otomatis (Suara Bawaan Perangkat)\"; sel.appendChild(o); return; }\n        sorted.forEach((v) => { const o = document.createElement(\"option\"); o.value = v.voiceURI; o.textContent = `${v.localService?\"⚡ \":\"☁️ \"}${v.name} (${v.lang})`; if (v.voiceURI === cur) o.selected = true; sel.appendChild(o); });\n      };\n      fill(selF, VoiceCoach.settings.femaleVoiceURI); fill(selM, VoiceCoach.settings.maleVoiceURI);\n    },\n    buildSfxList() {\n      const wrap = document.getElementById(\"sfxList\"); if (!wrap) return; wrap.innerHTML = \"\";\n      Object.entries(SFX_LABELS).forEach(([k, l]) => {\n        const row = document.createElement(\"div\"); row.className = \"sfx-item\";\n        row.innerHTML = `<span>${l}</span><div class=\"sfx-actions\"><button class=\"mini-btn\" data-test=\"${k}\">▶ Tes</button><label class=\"mini-btn\" style=\"cursor:pointer\">Impor<input type=\"file\" accept=\"audio/*\" data-import=\"${k}\" style=\"display:none\"></label></div>`;\n        wrap.appendChild(row);\n      });\n      wrap.querySelectorAll(\"[data-test]\").forEach((b) => b.addEventListener(\"click\", () => b.dataset.test===\"gameEnd\" ? SoundEngine.playVictoryFanfare() : SoundEngine.play(b.dataset.test)));\n      wrap.querySelectorAll(\"[data-import]\").forEach((inp) => inp.addEventListener(\"change\", async (e) => { const f = e.target.files?.[0]; if (!f) return; const ok = await SoundEngine.importSound(inp.dataset.import, f); UI.toast(ok ? `Suara ${SFX_LABELS[inp.dataset.import]} diperbarui!` : \"Gagal memuat audio.\"); if (ok) SoundEngine.play(inp.dataset.import); }));\n    },\n    toast(msg) { const el = document.getElementById(\"toast\"); if (!el) return; el.textContent = msg; el.classList.remove(\"hidden\"); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => el.classList.add(\"hidden\"), 2500); },\n    bindEvents() {\n      const board = document.getElementById(\"board\");\n      board.addEventListener(\"pointerdown\", (e) => Game.onBoardPointerDown(e));\n      board.addEventListener(\"pointermove\", (e) => Game.onBoardPointerMove(e));\n      board.addEventListener(\"pointerup\", (e) => Game.onBoardPointerUp(e));\n      board.addEventListener(\"pointercancel\", (e) => Game.onBoardPointerUp(e));\n      const bc = (id, fn) => document.getElementById(id)?.addEventListener(\"click\", fn);\n      bc(\"btnNewDesktop\", () => this.openModal(\"newGameModal\")); bc(\"btnNewMob\", () => this.openModal(\"newGameModal\"));\n      bc(\"btnSettingsDesktop\", () => this.openModal(\"settingsModal\")); bc(\"btnSettingsMob\", () => this.openModal(\"settingsModal\"));\n      const doDraw = () => { if (Game.over) return; if (Game.mode===\"lan\") LanManager.send({type:\"draw\"}); Game.finishGame({type:\"draw\",winner:null,desc:\"Permainan berakhir Remis.\"}); };\n      const doResign = () => { if (Game.over) return; const loser = (Game.mode===\"bot\"||Game.mode===\"lan\")?Game.playerColor:Game.state.turn, winner = loser===\"w\"?\"b\":\"w\"; if (Game.mode===\"lan\") LanManager.send({type:\"resign\",color:loser}); Game.finishGame({type:\"resign\",winner,desc:`${loser===\"w\"?\"Putih\":\"Hitam\"} menyerah.`}); };\n      bc(\"btnDraw\", doDraw); bc(\"btnDrawMob\", doDraw); bc(\"btnResign\", doResign); bc(\"btnResignMob\", doResign);\n      bc(\"btnPgn\", () => Game.exportPGN()); bc(\"btnPgnMob\", () => Game.exportPGN());\n      bc(\"btnFirst\", () => this.goToMove(0)); bc(\"btnPrev\", () => this.goToMove((Game.viewIndex===-1?Game.history.length:Game.viewIndex)-1));\n      bc(\"btnNext\", () => this.goToMove((Game.viewIndex===-1?Game.history.length:Game.viewIndex)+1)); bc(\"btnLast\", () => this.goToMove(Game.history.length));\n      document.querySelectorAll(\"[data-close]\").forEach((b) => b.addEventListener(\"click\", () => this.closeModal(b.dataset.close)));\n      document.querySelectorAll(\".modal-backdrop\").forEach((bd) => bd.addEventListener(\"click\", (e) => { if (e.target === bd && bd.id !== \"promoModal\") this.closeModal(bd.id); }));\n\n      let selectedRule = \"classic\", selectedMode = \"bot\", selectedColor = \"random\";\n      document.querySelectorAll(\"#ruleSeg .seg-btn\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#ruleSeg .seg-btn\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        selectedRule = btn.dataset.rule;\n        const isFan = selectedRule === \"fantasy\";\n        document.getElementById(\"fantasyOptBox\").classList.toggle(\"hidden\", !isFan);\n        if (isFan) this.openFantasyGuide();\n      }));\n      document.querySelectorAll(\"#fgTabs .fg-tab\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#fgTabs .fg-tab\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        this.renderFantasyGuide(btn.dataset.fg);\n      }));\n      bc(\"btnDockGuide\", () => this.openFantasyGuide());\n      document.querySelectorAll(\"#modeSeg .seg-btn\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#modeSeg .seg-btn\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        selectedMode = btn.dataset.mode; const isLan = selectedMode === \"lan\";\n        if (!isLan) QRCodec.stopCamera();\n        document.getElementById(\"standardModePane\").classList.toggle(\"hidden\", isLan);\n        document.getElementById(\"lanModePane\").classList.toggle(\"hidden\", !isLan);\n        document.getElementById(\"botLevelGroup\").classList.toggle(\"hidden\", selectedMode !== \"bot\");\n        document.getElementById(\"playerColorGroup\").classList.toggle(\"hidden\", selectedMode !== \"bot\");\n        document.getElementById(\"rotatePiecesGroup\").classList.toggle(\"hidden\", selectedMode !== \"local\");\n      }));\n      document.querySelectorAll(\"#colorSeg .seg-btn\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#colorSeg .seg-btn\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        selectedColor = btn.dataset.color;\n      }));\n      bc(\"btnStartGame\", () => {\n        this.closeModal(\"newGameModal\");\n        Game.startNewGame({\n          mode: selectedMode,\n          botLevel: Number(document.getElementById(\"botLevelSelect\").value),\n          playerColor: selectedColor,\n          fantasy: selectedRule === \"fantasy\",\n          deckMode: document.getElementById(\"fantasyDeckSelect\").value,\n          timeSec: Number(document.getElementById(\"timeControlSelect\").value),\n          rotatePieces: document.getElementById(\"rotatePiecesCheck\").checked\n        });\n      });\n      bc(\"btnRematch\", () => {\n        this.closeModal(\"gameOverModal\");\n        Game.startNewGame({\n          mode: Game.mode, botLevel: Game.botLevel,\n          playerColor: Game.rawColorChoice || \"random\",\n          fantasy: Fantasy.enabled, deckMode: Game.fantasyDeck,\n          timeSec: Game.timeControl, rotatePieces: Game.rotatePiecesOnTurn\n        });\n      });\n\n      document.querySelectorAll(\"#realmTabs .realm-btn[data-realm]\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#realmTabs .realm-btn[data-realm]\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        Fantasy.realmTab = btn.dataset.realm;\n        Fantasy.renderDock();\n      }));\n      bc(\"btnCancelSpell\", () => Fantasy.cancelCast());\n\n      const origClose = this.closeModal.bind(this);\n      this.closeModal = (id) => { if (id === \"newGameModal\") QRCodec.stopCamera(); origClose(id); };\n\n      const getLanOpts = () => ({\n        fantasy: selectedRule === \"fantasy\",\n        deckMode: document.getElementById(\"fantasyDeckSelect\").value\n      });\n      const copySafe = async (txt) => {\n        try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(txt); return true; } } catch {}\n        try { const ta = document.createElement(\"textarea\"); ta.value = txt; ta.style.position = \"fixed\"; ta.style.opacity = \"0\"; document.body.appendChild(ta); ta.select(); document.execCommand(\"copy\"); ta.remove(); return true; } catch { return false; }\n      };\n\n      document.querySelectorAll(\"#lanTypeSeg .seg-btn\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#lanTypeSeg .seg-btn\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        const isQ = btn.dataset.ltype === \"quick\";\n        if (isQ) QRCodec.stopCamera();\n        document.getElementById(\"lanQuickPane\").classList.toggle(\"hidden\", !isQ);\n        document.getElementById(\"lanQrPane\").classList.toggle(\"hidden\", isQ);\n      }));\n\n      bc(\"btnQuickHost\", async () => {\n        try {\n          const code = await LanManager.createQuickRoom(getLanOpts());\n          document.getElementById(\"quickCodeVal\").textContent = code;\n          document.getElementById(\"quickCodeBox\").classList.remove(\"hidden\");\n          await copySafe(code);\n          UI.toast(\"Ruang \" + code + \" siap & disalin!\");\n        } catch (e) { UI.setLanStatus(\"Gagal: \" + (e.message || \"cek koneksi\"), false); UI.toast(e.message || \"Gagal buat ruang.\"); }\n      });\n      bc(\"btnCopyQuick\", async () => { const c = document.getElementById(\"quickCodeVal\").textContent; if (c && await copySafe(c)) UI.toast(\"Kode \" + c + \" disalin!\"); });\n      bc(\"btnShareQuick\", () => { const c = document.getElementById(\"quickCodeVal\").textContent; if (c && c !== \"----\") window.open(\"https://wa.me/?text=\" + encodeURIComponent(\"Ayo tanding Catur 1v1! Masukkan kode ruang: \" + c), \"_blank\", \"noopener\"); });\n      const doJoinQuick = async () => {\n        try { await LanManager.joinQuickRoom(document.getElementById(\"quickCodeIn\").value); }\n        catch (e) { UI.setLanStatus(\"Gagal: \" + (e.message || \"kode tidak ditemukan\"), false); UI.toast(e.message || \"Gagal gabung ruang.\"); }\n      };\n      bc(\"btnQuickJoin\", doJoinQuick);\n      document.getElementById(\"quickCodeIn\")?.addEventListener(\"keydown\", (e) => { if (e.key === \"Enter\") doJoinQuick(); });\n\n      document.querySelectorAll(\"#qrRoleSeg .seg-btn\").forEach((btn) => btn.addEventListener(\"click\", () => {\n        document.querySelectorAll(\"#qrRoleSeg .seg-btn\").forEach((b) => b.classList.remove(\"active\")); btn.classList.add(\"active\");\n        const isHost = btn.dataset.qrole === \"host\";\n        if (isHost) QRCodec.stopCamera();\n        document.getElementById(\"qrHostPane\").classList.toggle(\"hidden\", !isHost);\n        document.getElementById(\"qrScanPane\").classList.toggle(\"hidden\", isHost);\n      }));\n\n      bc(\"btnQrCreateRoom\", async () => {\n        try {\n          UI.setLanStatus(\"Membuat Room & QR Code...\", false);\n          const res = await LanManager.createQrRoom(getLanOpts());\n          QRCodec.renderToCanvas(document.getElementById(\"qrCanvas\"), res.qrData, 220);\n          document.getElementById(\"qrShowBox\").classList.remove(\"hidden\");\n          document.getElementById(\"lanManualOut\").value = res.qrData;\n          const cap = document.getElementById(\"qrCaption\"), repBtn = document.getElementById(\"btnQrScanReply\");\n          if (res.kind === \"quick\") {\n            cap.textContent = `✅ Room ${res.code} siap! Teman cukup 1× Scan QR ini — langsung join tanpa balas QR!`;\n            repBtn.classList.add(\"hidden\");\n          } else {\n            cap.textContent = \"📡 Mode 0% Sinyal: Setelah teman scan QR ini, klik tombol di bawah untuk scan QR balasan teman.\";\n            repBtn.classList.remove(\"hidden\");\n          }\n          UI.toast(\"QR Room siap di-scan!\");\n        } catch (e) { UI.setLanStatus(\"Gagal: \" + (e.message || \"error\"), false); UI.toast(\"Gagal membuat QR Room.\"); }\n      });\n\n      const processQrData = async (raw) => {\n        try {\n          const res = await LanManager.handleScannedQr(raw);\n          if (res.kind === \"quickJoined\") {\n            UI.toast(\"Berhasil scan! Langsung masuk room \" + res.code + \"!\");\n          } else if (res.kind === \"offlineAnswer\") {\n            QRCodec.renderToCanvas(document.getElementById(\"qrReplyCanvas\"), res.qrData, 220);\n            document.getElementById(\"qrGuestReplyBox\").classList.remove(\"hidden\");\n            document.getElementById(\"lanManualOut\").value = res.qrData;\n            UI.toast(\"QR Balasan siap! Tunjukkan ke HP 1.\");\n          } else if (res.kind === \"offlineAccepted\") {\n            UI.toast(\"QR Balasan diterima! Menghubungkan...\");\n          }\n        } catch (e) {\n          UI.setLanStatus(\"Gagal: \" + (e.message || \"QR tidak valid\"), false);\n          UI.toast(e.message || \"QR tidak valid.\");\n        }\n      };\n\n      const startCamFlow = async () => {\n        const v = document.getElementById(\"qrVideo\");\n        document.getElementById(\"qrCamWrap\")?.classList.remove(\"hidden\");\n        document.getElementById(\"qrCamActions\")?.classList.remove(\"hidden\");\n        UI.setLanStatus(\"Membuka kamera & memindai QR teman...\", false);\n        try {\n          await QRCodec.startCamera(v, (val) => processQrData(val));\n          UI.setLanStatus(\"Arahkan kamera ke QR Code teman (otomatis join)...\", false);\n        } catch (e) {\n          QRCodec.stopCamera();\n          UI.setLanStatus(\"Kamera: \" + (e.message || \"izin ditolak\"), false);\n          UI.toast(e.message || \"Gagal membuka kamera.\");\n        }\n      };\n      bc(\"btnStartQrCam\", startCamFlow);\n      bc(\"btnFlipQrCam\", async () => {\n        try { await QRCodec.flipCamera(); UI.toast(\"Kamera diganti!\"); }\n        catch (e) { UI.toast(e.message || \"Hanya 1 kamera tersedia.\"); }\n      });\n      bc(\"btnStopQrCam\", () => { QRCodec.stopCamera(); UI.setLanStatus(\"Kamera ditutup.\", false); });\n      bc(\"btnQrScanReply\", () => {\n        document.querySelectorAll(\"#qrRoleSeg .seg-btn\").forEach((b) => b.classList.toggle(\"active\", b.dataset.qrole === \"scan\"));\n        document.getElementById(\"qrHostPane\").classList.add(\"hidden\");\n        document.getElementById(\"qrScanPane\").classList.remove(\"hidden\");\n        startCamFlow();\n      });\n      document.getElementById(\"qrFileIn\")?.addEventListener(\"change\", async (e) => {\n        const f = e.target.files?.[0]; if (!f) return;\n        const val = await QRCodec.decodeImageFile(f);\n        e.target.value = \"\";\n        if (!val) { UI.toast(\"QR Code tidak terdeteksi di gambar itu.\"); return; }\n        processQrData(val);\n      });\n      bc(\"btnManualProcess\", () => processQrData(document.getElementById(\"lanManualIn\").value));\n\n      document.getElementById(\"optVoiceEnabled\").addEventListener(\"change\", (e) => { VoiceCoach.settings.voiceEnabled = e.target.checked; if (!e.target.checked) VoiceCoach.clearQueue(); this.toast(e.target.checked ? \"Suara AI Live aktif\" : \"Suara AI Live dimatikan\"); });\n      document.getElementById(\"optTtsEngine\").addEventListener(\"change\", (e) => {\n        const eng = e.target.value; VoiceCoach.settings.engine = eng;\n        document.getElementById(\"neuralBox\").classList.toggle(\"hidden\", eng === \"browser\");\n        document.getElementById(\"browserVoicePickers\").classList.toggle(\"hidden\", eng !== \"browser\");\n        if (eng === \"piper\") UI.setNeuralProgress(VoiceCoach.piperReady?100:0, VoiceCoach.piperReady?\"✅ Piper TTS siap offline.\":\"Piper TTS Bahasa Indonesia (~60 MB).\");\n        else if (eng === \"kokoro\") UI.setNeuralProgress(VoiceCoach.kokoroReady?100:0, VoiceCoach.kokoroReady?\"✅ Kokoro-82M siap offline.\":\"Kokoro-82M Neural (~80 MB).\");\n      });\n      bc(\"btnLoadNeural\", () => {\n        const eng = VoiceCoach.settings.engine;\n        if (eng !== \"piper\" && eng !== \"kokoro\") return;\n        const mb = eng === \"kokoro\" ? \"~80 MB\" : \"~60 MB\";\n        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;\n        const warn = Boolean((conn && (conn.saveData || conn.type === \"cellular\")) || true);\n        if (warn && !window.confirm(`Unduh model suara Neural (${mb})? Disarankan memakai Wi-Fi agar hemat kuota data.`)) return;\n        VoiceCoach.loadNeuralModel(eng);\n      });\n      document.getElementById(\"optVoiceRate\").addEventListener(\"input\", (e) => { VoiceCoach.settings.rate = Number(e.target.value); document.getElementById(\"rateVal\").textContent = `${VoiceCoach.settings.rate.toFixed(2)}x`; });\n      document.getElementById(\"optWhiteGender\").addEventListener(\"change\", (e) => { VoiceCoach.settings.whiteGender = e.target.value; });\n      document.getElementById(\"optBlackGender\").addEventListener(\"change\", (e) => { VoiceCoach.settings.blackGender = e.target.value; });\n      bc(\"btnSwapVoices\", () => { const t = VoiceCoach.settings.whiteGender; VoiceCoach.settings.whiteGender = VoiceCoach.settings.blackGender; VoiceCoach.settings.blackGender = t; document.getElementById(\"optWhiteGender\").value = VoiceCoach.settings.whiteGender; document.getElementById(\"optBlackGender\").value = VoiceCoach.settings.blackGender; this.toast(\"Suara ditukar!\"); });\n      bc(\"btnTestWhite\", () => VoiceCoach.enqueue({ color:\"w\", badge:\"Tes Suara Putih\", text:\"Putih, kamu bisa skakmat saat Kuda B1 ke C3!\", textEn:\"White, checkmate with Knight B1 to C3!\" }));\n      bc(\"btnTestBlack\", () => VoiceCoach.enqueue({ color:\"b\", badge:\"Tes Suara Hitam\", text:\"Hitam, langkah solid! Benteng A8 ke D8.\", textEn:\"Black, solid move! Rook A8 to D8.\" }));\n      document.getElementById(\"optVoiceFemale\").addEventListener(\"change\", (e) => { VoiceCoach.settings.femaleVoiceURI = e.target.value; });\n      document.getElementById(\"optVoiceMale\").addEventListener(\"change\", (e) => { VoiceCoach.settings.maleVoiceURI = e.target.value; });\n      document.getElementById(\"optSfxEnabled\").addEventListener(\"change\", (e) => { SoundEngine.enabled = e.target.checked; });\n      document.getElementById(\"optShowArrows\").addEventListener(\"change\", (e) => { Game.showArrows = e.target.checked; if (!e.target.checked) this.renderArrows([]); });\n      document.getElementById(\"optTheme\").addEventListener(\"change\", (e) => { document.body.classList.remove(\"theme-wood\",\"theme-blue\",\"theme-green\"); if (e.target.value===\"wood\") document.body.classList.add(\"theme-wood\"); if (e.target.value===\"green\") document.body.classList.add(\"theme-green\"); });\n      window.addEventListener(\"resize\", () => this.resizeBoard());\n      window.addEventListener(\"orientationchange\", () => setTimeout(() => this.resizeBoard(), 150));\n    }\n  };\n\n  window.__stopChessAudio = () => { try { VoiceCoach.clearQueue(); Confetti.stop(); StockfishEngine.terminate(); QRCodec.stopCamera(); } catch {} };\n\n  document.addEventListener(\"DOMContentLoaded\", () => {\n    try { UI.resizeBoard(); UI.bindEvents(); Game.init(); UI.buildSfxList(); VoiceCoach.init(); StockfishEngine.init(); SoundEngine.loadSavedCustomSounds().catch(() => {}); }\n    catch (err) { console.error(\"Chess startup error:\", err); }\n  });\n})();\n</script></body></html>";
(()=>{
const q=id=>document.getElementById(id);
const sheet=(id,inner)=>{const d=document.createElement('div');d.id=id;d.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center';d.style.background='rgba(5,15,20,.65)';d.innerHTML=`<div class="card aip sheet-card flex flex-col w-full sm:max-w-md p-5">${inner}</div>`;document.body.appendChild(d)};

window.openGames=()=>{
  if(q('gh'))return;
  const st=PF.gStats||{};
  const readyPk=!isView()?S.pk.filter(p=>pocketBonusInfo(p).canClaim).length:0;
  const rewBar=!isView()&&S.pk.length
    ?`<div class="gh-rew"><div class="min-w-0"><p class="text-xs font-extrabold" style="color:var(--pri2)">🎁 Bonus Bunga Permainan</p><p class="text-[11px] mu">${readyPk>0?`${readyPk} kantong siap klaim +0%–1% hari ini`:'Semua kantong sudah klaim hari ini (maks 20×/bln)'}</p></div><span class="pill" style="background:rgba(59,130,246,.2);color:#93C5FD">Fee +0,25%</span></div>`
    :'';
  const badgeOf=(k,lbl)=>st[k]&&st[k].played?`<span class="pill num" style="background:var(--card);color:var(--mu)">${st[k].wins} ${lbl}</span>`:'';
  const g=(emoji,bg,col,t,s,meta,f)=>`<button type="button" class="gh-card" onclick="${f}"><span class="gh-ic" style="background:${bg};color:${col}">${emoji}</span><span class="min-w-0 flex-1"><span class="flex items-center justify-between gap-2"><b class="text-sm truncate">${t}</b>${meta}</span><span class="text-[11px] mu block mt-0.5">${s}</span></span></button>`;
  const d=document.createElement('div');
  d.id='gh';d.className='gm-overlay';
  d.innerHTML=`<div class="gm-bar">
    <div class="flex items-center gap-2 min-w-0">
      <span style="color:var(--pri2);flex:none">${ic('game',18)}</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Pusat Permainan · Layar Penuh</span>
    </div>
    <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeGames()" aria-label="Tutup">${ic('x',16)}</button>
  </div>
  <div class="gm-body"><div class="gm-inner narrow my-auto">
    ${rewBar}
    <div class="grid gap-2.5">
      ${g('♞','rgba(59,130,246,.2)','#60A5FA','Catur Pro · Stockfish AI','Klasik &amp; Fantasy Kosmos (16 Kekuatan Tanpa Mana), 1v1 Scan QR',badgeOf('chess','menang'),"closeGames();openChess()")}
      ${g('🁣','rgba(14,165,233,.2)','#38BDF8','Domino (Gaple) Pro','Meja penuh tanpa swipe · AI 3 level &amp; Mabar 2–4 Pemain',badgeOf('domino','menang'),"closeGames();openDomino()")}
      ${g('🃏','rgba(239,68,68,.18)','#F87171','UNO Pro · AI &amp; Mabar','Kartu otentik · AI 3 level &amp; Mabar 2–10 Pemain',badgeOf('uno','menang'),"closeGames();openUno()")}
      ${g('🧱','rgba(168,85,247,.2)','#C084FC','Neon Stack · Tetris Pro','Arcade susun balok neon · Hold, Ghost, Combo &amp; Rekor',PF.tetBest?`<span class="pill num" style="background:var(--card);color:var(--am)">Rekor ${PF.tetBest}</span>`:'',"closeGames();openTetris()")}
      ${g('⚡','rgba(251,191,36,.18)','#FBBF24','Game Matematika','Hitung cepat 3 tingkat · Sistem combo',badgeOf('math','lulus'),"closeGames();openMath()")}
      ${g('🪙','rgba(52,211,153,.18)','#34D399','Edukasi Finansial','Misi belanja hemat, bunga majemuk &amp; cerdas uang',badgeOf('fin','lulus'),"closeGames();openFinGame()")}
    </div>
  </div></div>`;
  document.body.appendChild(d);
};
window.closeGames=()=>{const d=q('gh');if(d)d.remove()};

window.openChess=()=>{
  if(q('cg'))return;
  if('speechSynthesis' in window){try{window.speechSynthesis.resume()}catch(e){}}
  const d=document.createElement('div');
  d.id='cg';
  d.className='cg-overlay';
  d.innerHTML=`<div class="cg-bar">
    <div class="flex items-center gap-2 min-w-0">
      <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeChess();openGames()" aria-label="Kembali ke Permainan">${ic('back',16)}</button>
      <span style="color:var(--pri);flex:none">${ic('chess',18)}</span>
      <span class="font-extrabold text-xs sm:text-sm truncate">Catur Offline Pro · AI Live</span>
    </div>
    <button type="button" class="btn ib" style="padding:.32rem .5rem" onclick="closeChess()" aria-label="Tutup Catur">${ic('x',16)}</button>
  </div>
  <iframe id="cgFrame" class="cg-frame" title="Catur Offline Pro AI Live" allow="autoplay; camera"></iframe>`;
  document.body.appendChild(d);
  const fr=q('cgFrame');
  if(fr){
    if(ui.chessUrl){try{URL.revokeObjectURL(ui.chessUrl)}catch(e){}ui.chessUrl=null}
    try{
      ui.chessUrl=URL.createObjectURL(new Blob([CHESS_PRO_HTML],{type:'text/html;charset=utf-8'}));
      fr.src=ui.chessUrl;
    }catch(e){fr.srcdoc=CHESS_PRO_HTML}
  }
};
window.closeChess=()=>{
  const fr=q('cgFrame');
  try{if(fr&&fr.contentWindow&&typeof fr.contentWindow.__stopChessAudio==='function')fr.contentWindow.__stopChessAudio()}catch(e){}
  if('speechSynthesis' in window){try{window.speechSynthesis.cancel()}catch(e){}}
  const d=q('cg');if(d)d.remove();
  if(ui.chessUrl){try{URL.revokeObjectURL(ui.chessUrl)}catch(e){}ui.chessUrl=null}
};
})();
