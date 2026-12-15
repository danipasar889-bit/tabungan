const K='tabungan_bunga_v1';
let S,ui={v:1,fp:'all',tp:'all',r2:'w',n2:{m:'m',c:0},chSel:null,mgrUnlocked:false,pinFail:0,pinLockUntil:0,badgeQ:[],badgeT:null,toastUntil:0,viewOnly:false,viewGen:0,viewCode:'',viewTrunc:false,viewGistId:'',viewEtag:'',viewRawBase:'',viewCheckedAt:0,viewOffline:false,viewLoading:false,viewIsPreview:false,gistSyncing:false,gistRequeue:false,gistErr:'',gistTimer:null,viewPollTimer:null,repPid:null,repDef:false,repSelKey:'',repLastKey:'',repCycleKey:'',printPids:[],printYm:'',printSplit:true,lastRepPid:null,txIO:null,txMoreIO:null,txScrollFn:null,txQueue:[],txQueueT:null,txRows:[],txRendered:0,txRevealed:false,txStarted:false,debtTab:'all',debtView:'list',debtType:'hutang',debtEditId:null,daQ:[],daIdx:0,daCurId:null,daTimer:null,daEndAt:0,daCanceled:false,debtLastDay:'',realS:null,mg:null};
const isView=()=>!!ui.viewOnly;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let PF={};try{PF=JSON.parse(localStorage.getItem('tabungan_pref'))||{}}catch(e){}

// Format mata uang & pembulatan (internal tetap presisi penuh agar bunga kecil tidak hangus)
const isRound=()=>S&&S.set?S.set.round!==false:true;
function fmt(n,d=2,forceDec=false){
  const rd=isRound()&&!forceDec,dec=rd?0:d;
  let v=rd?Math.round(n):n;
  if(Object.is(v,-0)||Math.abs(v)<(rd?0.5:Math.pow(10,-dec)/2))v=0;
  return 'Rp'+(v<0?'-':'')+Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:dec,maximumFractionDigits:dec});
}
const rp=(n,d=2,forceDec=false)=>PF.hide?'Rp ••••••••':fmt(n,d,forceDec);
function rpSm(n,d=4){
  if(PF.hide)return 'Rp ••••••••';
  if(isRound()&&Math.abs(n)>1e-9&&Math.abs(n)<0.5)return (n<0?'-':'')+'< Rp1';
  return fmt(n,d);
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

const def=()=>({set:{rate:0,tax:10,h:1,m:0,round:true},sec:{mgrHash:null,mgrHint:'',salt:'',wdPinAll:false},pk:[],mgr:0,mgrV:0,mgrArchTot:0,mgrArchOut:0,mgrW:[],hist:[],debts:[],ndid:1,last:null,off:0,nid:1,game:{v:2,pk:{}}});
const hasValidGame=d=>!!(d&&d.game&&typeof d.game==='object'&&!Array.isArray(d.game)&&d.game.pk&&typeof d.game.pk==='object'&&!Array.isArray(d.game.pk));

function migrateAll(doBackfill=false){
  S.set=Object.assign({rate:0,tax:10,h:1,m:0,round:true},S.set||{});
  S.sec=Object.assign({mgrHash:null,mgrHint:'',salt:'',wdPinAll:false},S.sec||{});
  S.mgrW=Array.isArray(S.mgrW)?S.mgrW:[];
  if(typeof migrateDebts==='function')migrateDebts();
  S.pk.forEach(p=>{if(!p.pinMode)p.pinMode='global';if(p.pinHash===undefined)p.pinHash=null});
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
const rateOf=p=>p.rate!=null?p.rate:S.set.rate;
function calc(p){const g=p.bal*rateOf(p)/100/365,t=g*S.set.tax/100;return{g,t,n:g-t}}
function payout(ts){
  S.pk.forEach(p=>{if(p.bal<=0)return;const c=calc(p);if(c.g<=0)return;p.bal+=c.n;p.int+=c.n;p.mgrTot=(p.mgrTot||0)+c.t;
    S.hist.push({ts,type:'bunga',pid:p.id,name:p.name,amt:c.n,g:c.g,t:c.t,n:c.n})});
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
    const c=calc(p),r=rateOf(p),dr=r/100/365*(1-S.set.tax/100),y=p.bal*(Math.pow(1+dr,365)-1),pinM=!vw&&withdrawPinMode(p),g=pocketGameSummary(p.id);
    const bStyle=badgeStyleVars(g.cur);
    return `<div class="pk-card" style="border-top:3.5px solid ${p.color||'#0f9d8a'}">
      <div class="flex justify-between items-start gap-2">
        <div class="min-w-0 flex-1">
          <div class="pk-head">
            <p class="font-extrabold text-sm sm:text-base truncate">${p.icon||'🌱'} ${esc(p.name)}</p>
            <button type="button" class="pk-badge" style="${bStyle}" onclick="openBadgeGallery(${p.id})" title="${g.count}/${g.total} lencana · Ketuk untuk lihat galeri" aria-label="Lencana ${esc(g.level)} ${g.count} dari ${g.total}">${ic(g.cur.icon||'shield',12)}<span>${esc(g.level)}</span><span class="pk-badge-cnt num">${g.count}/${g.total}</span></button>
          </div>
          <p class="text-[11px] mu mt-0.5">Imbal hasil ${String(r).replace('.',',')}% / tahun${p.rate!=null?' · khusus':''}</p>
        </div>
        ${vw?'':`<button class="btn ib flex-none" style="padding:.3rem .45rem" onclick="editPocket(${p.id})" aria-label="Ubah">${ic('edit',15)}</button>`}
      </div>
      <p class="num text-2xl font-extrabold mt-2.5">${rp(p.bal)}</p>${goalHtml(p)}${flowHtml(p)}
      <div class="text-xs mt-2.5 pt-2 border-t space-y-1${r>0?'':' off-rate'}" style="border-color:var(--ln)">
        <p class="flex justify-between gap-2"><span class="mu">Imbal cair besok</span><b class="num" style="color:var(--ok)">+${rpSm(c.n,2)}</b></p>
        <p class="flex justify-between gap-2"><span class="mu">Total imbal didapat</span><b class="num">${rpSm(p.int,2)}</b></p>
        <p class="flex justify-between gap-2"><span class="mu">Estimasi 1 tahun</span><b class="num">${rpSm(y,2)}</b></p>
      </div>
      ${r>0?'':'<p class="text-[11px] mu mt-1.5">Imbal hasil 0% — aktifkan di Pengaturan bila ingin simulasi</p>'}
      ${vw?'':`<div class="flex gap-2 mt-3">
        <button class="btn ok flex-1 text-xs sm:text-sm" onclick="money(${p.id},1)">Setor</button>
        <button class="btn flex-1 text-xs sm:text-sm flex items-center justify-center gap-1.5" onclick="money(${p.id},-1)">${pinM?ic('lock',13):''}<span>Tarik</span></button>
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
  const lab=h.type==='bunga'?'Imbal harian (bersih)':h.type==='setor'?'Setoran':h.type==='tarik'?'Penarikan':hLab(h),outF=hOut(h),tr=h.type==='transfer';
  const title=isAll?`${lab} · ${esc(h.name)}`:lab;
  return `<div class="row tx-item p-3 flex justify-between items-center gap-3" style="cursor:pointer" onclick="receipt(${S.hist.indexOf(h)})"><div class="min-w-0"><p class="font-bold text-sm truncate">${title}</p><p class="text-xs mu">${timeStr(h.ts)}</p>${h.note?`<p class="text-xs mu truncate">“${esc(h.note)}”</p>`:''}</div><b class="num text-sm whitespace-nowrap" style="color:${tr?'var(--pri)':outF?'var(--bad)':'var(--ok)'}">${outF?'-':'+'}${h.type==='bunga'?rpSm(h.amt,2):rp(h.amt)}</b></div>`;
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
            ui.txIO.unobserve(en.target);
            queueTxShow(en.target);
          }
        });
      },{rootMargin:'0px 0px -35px 0px',threshold:0.05});
      nodes.forEach(n=>ui.txIO.observe(n));
      ui.txMoreIO=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting))appendTxChunk();
      },{rootMargin:'120px 0px'});
      const sent=$('txSent');if(sent)ui.txMoreIO.observe(sent);
    }else{
      nodes.forEach(n=>queueTxShow(n));
    }
  };
  const checkScroll=()=>{
    if(ui.v!==2)return;
    const rect=sec.getBoundingClientRect();
    const scrolled=window.scrollY>24;
    const inArea=rect.top<window.innerHeight-70;
    if(scrolled&&inArea){
      if(ui.txScrollFn){window.removeEventListener('scroll',ui.txScrollFn);ui.txScrollFn=null}
      startObserving();
    }else if(ui.txStarted){
      const sent=$('txSent');
      if(sent&&sent.getBoundingClientRect().top<window.innerHeight+100)appendTxChunk();
    }
  };
  // Jika halaman sangat pendek (tidak bisa digulir), izinkan muncul otomatis setelah jeda singkat atau sentuhan gulir
  const canScroll=document.documentElement.scrollHeight>window.innerHeight+40;
  if(!canScroll){
    // Tetap tunggu gerakan scroll/wheel/touch, atau langsung aktif jika benar-benar tidak ada scroll
    const onTouch=()=>{
      window.removeEventListener('wheel',onTouch);
      window.removeEventListener('touchmove',onTouch);
      startObserving();
    };
    window.addEventListener('wheel',onTouch,{passive:true});
    window.addEventListener('touchmove',onTouch,{passive:true});
    // Juga aktif bila user menyentuh cue bar
    const cue=$('txCue');
    if(cue){cue.style.cursor='pointer';cue.onclick=()=>startObserving()}
  }
  ui.txScrollFn=checkScroll;
  window.addEventListener('scroll',checkScroll,{passive:true});
  checkScroll();
}
function renderTx(){
  cleanupTxReveal();
  ui.txRows=[];ui.txRendered=0;ui.txLastDay='';ui.txRevealed=false;ui.txStarted=false;
  if(ui.tp!=='all'&&!S.pk.some(p=>p.id===ui.tp))ui.tp='all';
  $('tSel').innerHTML=S.pk.length?'<option value="all">Semua penabung</option>'+S.pk.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join(''):'<option value="all">Belum ada</option>';
  $('tSel').value=S.pk.length?String(ui.tp):'all';
  const isAll=ui.tp==='all';
  const rows=isAll?S.hist:S.hist.filter(h=>h.pid===ui.tp);
  $('nf').innerHTML=navHtml('n2',true);
  const shown=rows.filter(h=>navIn(ui.n2,h.ts)).sort((a,b)=>b.ts-a.ts).slice(0,400);
  const listEl=$('fList'),cue=$('txCue'),sub=$('txSub');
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
function renderHealth(rows,isAll,inn,out){
  const el=$('fh');if(!el)return;
  const scopePks=isAll?S.pk:S.pk.filter(p=>p.id===ui.fp);
  const scopeName=isAll?'Semua penabung':(scopePks[0]?scopePks[0].name:'');
  const hasActivity=rows.some(h=>h.type==='setor'||h.type==='tarik'||h.type==='bunga');
  if(!scopePks.length||!hasActivity){
    el.innerHTML=`<div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2"><span style="color:var(--pri)">${ic('heart',17)}</span><b class="text-sm">Kesehatan finansial</b></div>
      <span class="pill" style="background:var(--in);color:var(--mu)">Belum ada data</span>
    </div>
    <p class="text-xs mu mt-2">Penilaian otomatis akan muncul setelah ada transaksi setoran, bunga, atau penarikan${scopeName?' pada '+esc(scopeName):''}.</p>`;
    return;
  }
  const saveRatio=inn>1e-9?Math.max(0,Math.min(1,(inn-out)/inn)):0;
  const sRatio=saveRatio*40;
  const st=isAll?streakDays():pocketStreakDays(ui.fp,rows);
  const sStreak=Math.min(1,st/30)*25;
  const now=new Date(vnow()),mSet=new Set();
  for(let i=0;i<3;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);mSet.add(d.getFullYear()+'-'+p2(d.getMonth()+1))}
  const hitM=new Set();
  rows.forEach(h=>{if(h.type==='setor'){const k=dayKey(h.ts).slice(0,7);if(mSet.has(k))hitM.add(k)}});
  const actM=hitM.size,sCons=(actM/3)*20;
  const withGoal=scopePks.filter(p=>p.goal>0);
  const totBal=scopePks.reduce((a,p)=>a+(p.bal||0),0);
  let sGoal=0,goalLabel='',goalVal='';
  if(withGoal.length){
    const avgG=withGoal.reduce((a,p)=>a+Math.min(1,(p.bal||0)/p.goal),0)/withGoal.length;
    sGoal=avgG*15;goalLabel='Rata-rata target';goalVal=Math.round(avgG*100)+'%';
  }else{
    sGoal=totBal>0?(6+Math.min(1,totBal/300000)*9):0;
    goalLabel='Target saldo';goalVal='Belum diatur';
  }
  const score=Math.max(0,Math.min(100,Math.round(sRatio+sStreak+sCons+sGoal)));
  const stInfo=score>=85?['Sangat Sehat','var(--ok)','rgba(11,122,85,.14)']
    :score>=70?['Sehat','var(--ok)','rgba(11,122,85,.14)']
    :score>=50?['Cukup Sehat','var(--am)','rgba(180,83,9,.14)']
    :score>=30?['Perlu Perhatian','var(--am)','rgba(180,83,9,.14)']
    :['Kurang Sehat','var(--bad)','rgba(192,57,43,.14)'];
  const parts=[
    {p:sRatio/40,tip:'Pengeluaran masih tinggi dibanding pemasukan. Kurangi penarikan agar saldo terus bertumbuh.'},
    {p:sStreak/25,tip:'Baru saja ada penarikan. Tahan penarikan minimal 30 hari untuk menaikkan skor kedisiplinan.'},
    {p:sCons/20,tip:'Usahakan menyetor secara rutin setiap bulan dalam 3 bulan terakhir.'},
    {p:withGoal.length?sGoal/15:0.4,tip:withGoal.length?'Terus tambah setoran agar target saldo lebih cepat tercapai.':'Atur target saldo di kantong tabungan supaya progres lebih terukur.'}
  ].sort((a,b)=>a.p-b.p);
  const advice=score>=85?'Pola menabung sangat baik! Rasio simpanan, konsistensi, dan disiplin sudah terjaga.':parts[0].tip;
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
      <div class="tile" style="padding:.55rem .65rem"><p class="text-[11px] mu">Rasio menabung</p><p class="num text-sm mt-0.5">${Math.round(saveRatio*100)}%</p></div>
      <div class="tile" style="padding:.55rem .65rem"><p class="text-[11px] mu">Tanpa penarikan</p><p class="num text-sm mt-0.5">${st} hari</p></div>
      <div class="tile" style="padding:.55rem .65rem"><p class="text-[11px] mu">Aktif setor (3 bln)</p><p class="num text-sm mt-0.5">${actM}/3 bln</p></div>
      <div class="tile" style="padding:.55rem .65rem"><p class="text-[11px] mu">${goalLabel}</p><p class="num text-sm mt-0.5">${goalVal}</p></div>
    </div>`;
}
function renderFin(){
  if(ui.fp!=='all'&&!S.pk.some(p=>p.id===ui.fp))ui.fp='all';
  $('fSel').innerHTML=S.pk.length?'<option value="all">Semua penabung</option>'+S.pk.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join(''):'<option value="all">Belum ada</option>';
  $('fSel').value=S.pk.length?String(ui.fp):'all';
  const isAll=ui.fp==='all';
  const rows=isAll?S.hist:S.hist.filter(h=>h.pid===ui.fp);
  const sum=k=>rows.filter(h=>h.type===k).reduce((a,h)=>a+h.amt,0),sS=sum('setor'),sB=sum('bunga'),out=sum('tarik'),inn=sS+sB;
  $('fIn').textContent=rp(inn);$('fOut').textContent=rp(out);$('fNet').textContent=rp(inn-out);
  renderHealth(rows,isAll,inn,out);
  chart(rows);
  rekap('rk2',rows.map(h=>({ts:h.ts,k:h.type,a:h.amt})),[['setor','Setoran'],['bunga','Bunga bersih'],['tarik','Penarikan']],'Bersih',v=>(v.setor||0)+(v.bunga||0)-(v.tarik||0),ui.r2,'setR2');
}

const hLab=h=>h.type==='bunga'?'Bunga cair harian':h.type==='setor'?'Setor':h.type==='tarik'?'Tarik':(h.dir==='out'?'Transfer ke ':'Transfer dari ')+esc(h.other||'');
const hOut=h=>h.type==='tarik'||(h.type==='transfer'&&h.dir==='out');
const goalHtml=p=>{if(!p.goal)return'';const pc=Math.min(100,p.bal/p.goal*100);return `<div class="mt-2"><div class="pg"><i style="width:${pc}%;background:${p.color||'#0f9d8a'}"></i></div><p class="text-xs mu mt-1">${pc.toFixed(0)}% dari ${rp(p.goal,0)}${p.bal>=p.goal?' · tercapai 🎉':''}</p></div>`};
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
  return fld('fName','Nama tabungan',p?p.name:'','placeholder="mis. Tabungan Adik A"')+
    fld('fGoal','Target saldo Rp (opsional)',p&&p.goal?dots(String(Math.round(p.goal))):'','inputmode="numeric" placeholder="mis. 1.000.000" oninput="this.value=dots(this.value.replace(/\\D/g,\'\'))"')+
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
  return{n,g:g>0?g:null,i:pv('pIc')||ICONS[0],c:pv('pCo')||COLS[0],pm,newPin};
}

function shortRp(n){
  if(PF.hide)return '•••';
  const v=Math.abs(n),sg=n<0?'-':'';
  const f1=x=>x.toFixed(1).replace('.',',').replace(/,0$/,'');
  if(v>=1e9)return sg+f1(v/1e9)+'M';
  if(v>=1e6)return sg+f1(v/1e6)+'jt';
  if(v>=1e3)return sg+f1(v/1e3)+'rb';
  return sg+Math.round(v).toLocaleString('id-ID');
}
function pickTrend(i){ui.chSel=ui.chSel===i?null:i;renderFin()}
function chart(rows){
  const n=new Date(vnow()),d=[];
  for(let i=5;i>=0;i--){const m=new Date(n.getFullYear(),n.getMonth()-i,1);let a=0,b=0;
    rows.forEach(h=>{const x=new Date(h.ts);if(x.getFullYear()===m.getFullYear()&&x.getMonth()===m.getMonth()){if(h.type==='tarik')b+=h.amt;else if(h.type!=='transfer')a+=h.amt}});
    d.push({l:m.toLocaleDateString('id-ID',{month:'short'}),fl:MN(m),a,b})}
  const vals=d.flatMap(x=>[x.a,x.b]);
  const rawMax=Math.max(...vals),rawMin=Math.min(...vals);
  const hi=rawMax>0?rawMax:0;
  const lo=rawMax>0&&rawMin<rawMax?rawMin:0;
  const mid=(lo+hi)/2;
  const span=hi-lo;
  const W=360,padL=60,padR=16,topY=18,botY=118,midY=(topY+botY)/2,plotW=W-padL-padR;
  const xAt=i=>padL+(i*plotW/(d.length-1));
  const yAt=v=>span>0?(botY-(v-lo)/span*(botY-topY)):botY;
  const guides=[
    {y:topY,lbl:'Tertinggi',val:hi},
    {y:midY,lbl:'Sedang',val:mid},
    {y:botY,lbl:'Terendah',val:lo}
  ];
  const gHtml=guides.map(g=>`<line x1="${padL}" y1="${g.y}" x2="${W-padR}" y2="${g.y}" style="stroke:var(--ln)" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="${padL-6}" y="${g.y-1}" text-anchor="end" font-size="7.5" font-weight="700" style="fill:var(--mu)">${g.lbl}</text>
    <text x="${padL-6}" y="${g.y+7.5}" text-anchor="end" font-size="7.5" style="fill:var(--mu)">${hi>0?shortRp(g.val):'-'}</text>`).join('');
  const ptsA=d.map((x,i)=>`${xAt(i).toFixed(1)},${yAt(x.a).toFixed(1)}`).join(' ');
  const ptsB=d.map((x,i)=>`${xAt(i).toFixed(1)},${yAt(x.b).toFixed(1)}`).join(' ');
  const areaA=`${xAt(0).toFixed(1)},${botY} ${ptsA} ${xAt(d.length-1).toFixed(1)},${botY}`;
  const selI=typeof ui.chSel==='number'&&ui.chSel>=0&&ui.chSel<d.length?ui.chSel:null;
  const selLine=selI!=null?`<line x1="${xAt(selI).toFixed(1)}" y1="${topY}" x2="${xAt(selI).toFixed(1)}" y2="${botY}" style="stroke:var(--pri)" stroke-width="1" opacity=".45"/>`:'';
  const dotsA=d.map((x,i)=>`<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(x.a).toFixed(1)}" r="${selI===i?4.5:3.2}" style="fill:var(--ok);stroke:var(--card)" stroke-width="1.4"><title>${x.fl} · Pemasukan ${rp(x.a)}</title></circle>`).join('');
  const dotsB=d.map((x,i)=>`<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(x.b).toFixed(1)}" r="${selI===i?4.5:3.2}" style="fill:var(--bad);stroke:var(--card)" stroke-width="1.4"><title>${x.fl} · Pengeluaran ${rp(x.b)}</title></circle>`).join('');
  const xLbls=d.map((x,i)=>`<text x="${xAt(i).toFixed(1)}" y="139" text-anchor="middle" font-size="9.5" font-weight="${selI===i?800:600}" style="fill:${selI===i?'var(--tx)':'var(--mu)'}">${x.l}</text>`).join('');
  const step=plotW/(d.length-1);
  const hits=d.map((x,i)=>`<rect x="${(xAt(i)-step/2).toFixed(1)}" y="${topY-8}" width="${step.toFixed(1)}" height="${botY-topY+32}" fill="transparent" style="cursor:pointer" onclick="pickTrend(${i})"><title>${x.fl} · Masuk ${rp(x.a)} | Keluar ${rp(x.b)}</title></rect>`).join('');
  const lvlOf=v=>span<=0?'':(v>=lo+span*2/3?'Tinggi':v>=lo+span/3?'Sedang':'Rendah');
  const foot=selI!=null
    ?`<div class="mt-2 pt-2 border-t flex flex-wrap justify-between gap-2 text-[11px]" style="border-color:var(--ln)"><b>${esc(d[selI].fl)}</b><span class="num"><span style="color:var(--ok)">Masuk ${rp(d[selI].a)}${lvlOf(d[selI].a)?' ('+lvlOf(d[selI].a)+')':''}</span> · <span style="color:var(--bad)">Keluar ${rp(d[selI].b)}${lvlOf(d[selI].b)?' ('+lvlOf(d[selI].b)+')':''}</span></span></div>`
    :`<p class="text-[11px] mu mt-2">Ketuk bulan pada grafik untuk melihat rincian · Garis bantu: terendah, sedang, tertinggi.</p>`;
  $('ch').innerHTML=`<div class="flex justify-between items-center gap-2 mb-2"><b class="text-sm">Grafik Tren</b><span class="text-xs mu whitespace-nowrap"><span style="color:var(--ok)">━</span> Masuk <span style="color:var(--bad)" class="ml-1.5">━</span> Keluar</span></div>
    <svg viewBox="0 0 ${W} 148" class="w-full" role="img" aria-label="Grafik Tren pemasukan dan pengeluaran 6 bulan terakhir">${gHtml}${selLine}<polygon points="${areaA}" style="fill:var(--ok)" opacity=".08"/><polyline points="${ptsA}" fill="none" style="stroke:var(--ok)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${ptsB}" fill="none" style="stroke:var(--bad)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${dotsA}${dotsB}${xLbls}${hits}</svg>${foot}`;
}
function dl(name,txt,type){try{const url=URL.createObjectURL(new Blob([txt],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('File diunduh')}catch(e){toast('Unduhan tidak didukung di sini')}}
function dlJson(){dl('backup-tabungan-'+dayKey(vnow())+'.json',JSON.stringify(S),'application/json')}
function dlCsv(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',L=['Tanggal,Jam,Tabungan,Jenis,Jumlah,Bunga kotor,Pajak,Catatan'];
  S.hist.slice().sort((a,b)=>a.ts-b.ts).forEach(h=>L.push([dayKey(h.ts),timeStr(h.ts),h.name,h.type==='transfer'?'transfer '+(h.dir==='out'?'keluar':'masuk'):h.type,isRound()?Math.round(h.amt):h.amt,h.g!=null?(isRound()?Math.round(h.g):h.g):'',h.t!=null?(isRound()?Math.round(h.t):h.t):'',h.note||''].map(q).join(',')));
  dl('riwayat-tabungan-'+dayKey(vnow())+'.csv','\ufeff'+L.join('\n'),'text/csv')}
function upJson(el){if(isView()){el.value='';return}const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!d.set||!Array.isArray(d.pk)||!Array.isArray(d.hist))throw 0;const hadGame=hasValidGame(d);clearBadgeToast();S=Object.assign(def(),d);if(S.last==null)S.last=prevB(vnow());migrateAll(!hadGame);ui.mgrUnlocked=false;catchUp();evalAllBadges({silent:true,backfill:false});save();closeM();if(ui.v===4)enterTab(1);render();toast('Backup dipulihkan')}catch(e){toast('File backup tidak valid')}el.value=''};r.readAsText(f)}

const IC={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',chart:'<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.2-1"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',swap:'<path d="M17 4l4 4-4 4M21 8H7M7 20l-4-4 4-4M3 16h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',award:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',print:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',check:'<path d="M20 6 9 17l-5-5"/>',star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1-1.3-1.5-3-1.5s-3 .5-3 1.5 1.3 1.5 3 1.5 3 .5 3 1.5-1.3 1.5-3 1.5-3-.5-3-1.5"/>',back:'<path d="m15 18-6-6 6-6"/>',game:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M7 5.5v3M5.5 7h3M15.5 7h3M5.7 15.7l2.6 2.6M8.3 15.7l-2.6 2.6M15.5 16h3M15.5 18h3"/>',heart:'<path d="M3 12h4l2.5-7 5 14L17 12h4"/>',calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/><line x1="8" y1="19" x2="12" y2="19"/><line x1="16" y1="19" x2="16.01" y2="19"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',refresh:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',ledger:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',alert:'<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',bug:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'};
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

function spark(){const tot=S.pk.reduce((a,p)=>a+p.bal,0),n=14,v=[],dMap={};
  S.hist.forEach(h=>{const k=dayKey(h.ts);dMap[k]=(dMap[k]||0)+(h.type==='tarik'?-h.amt:(h.type==='setor'||h.type==='bunga')?h.amt:0)});
  let c=tot;const t=new Date(vnow());for(let i=0;i<n;i++){v.unshift(c);c-=dMap[dayKey(t.getTime())]||0;t.setDate(t.getDate()-1)}
  const mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1,pts=v.map((y,i)=>`${(i*200/(n-1)).toFixed(1)},${(34-(y-mn)/r*30).toFixed(1)}`).join(' ');
  $('sp').innerHTML=`<svg viewBox="0 0 200 38" class="w-full" style="height:44px" role="img" aria-label="Tren saldo 14 hari"><polyline points="${pts}" fill="none" style="stroke:var(--pri)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}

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
  modal('Menu',`<div class="grid gap-2">${dbBtn}${it('game','Permainan','openGames()','Game Matematika &amp; Catur')}${it('cloud',vwLbl,'openViewerModal()',vwSub)}${it('chat','Kak Saku AI','openAI()','Pendamping menabung offline')}${bugBtn}${it('info','Tentang aplikasi','about()')}</div>`)}

const QCH=['Evaluasi tabunganku','Kapan target tercapai?','Simulasi nabung 5rb/hari','Cek kebiasaanku','Apa itu bunga majemuk?'];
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
  if(/investasi|invest/.test(t))return '🌳 Investasi artinya menaruh uang supaya bertumbuh. Dasarnya: uang yang disimpan + waktu + hasil (seperti bunga). Mulai kecil, rutin, dan sabar. Di sini kamu belajar dasarnya lewat bunga majemuk.';
  return 'Hmm, aku belum paham maksudmu 🙈 Tapi aku bisa bantu:<br>• Evaluasi tabungan: <i>Evaluasi tabunganku</i><br>• Target: <i>Kapan target tercapai?</i><br>• Simulasi: <i>Kalau nabung 5000 tiap hari selama 1 tahun</i><br>• Kebiasaan: <i>Cek kebiasaanku</i><br>• Belajar: <i>Apa itu bunga majemuk?</i>'}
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
      S.pk.push({id,name:f.n,bal:0,int:0,mgrTot:0,mgrOut:0,rate:null,goal:f.g,icon:f.i,color:f.c,pinMode:f.pm,pinHash:f.pm==='custom'?hashPin(f.newPin,'pk:'+id):null});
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
      p.name=f.n;p.goal=f.g;p.icon=f.i;p.color=f.c;p.rate=r;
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
  const p=getP(id),setor=dir>0,mgrRem=!setor?slotMgrAv(p):0,needPin=!setor&&!!withdrawPinMode(p);
  const settleInfo=mgrRem>1e-9?`<p class="text-xs p-2.5 rounded-lg" style="background:var(--in)">Jika tarik semua, serahkan ke penabung <b class="num">${rp(p.bal)}</b>. Fee pengelola slot ini <b class="num" style="color:var(--am)">${rpSm(mgrRem,4)}</b> tetap terpisah dan siap dicairkan di menu Pengelola.</p>`:'';
  modal((setor?'Setor ke ':'Tarik dari ')+esc(p.name),`<p class="text-sm mu">Saldo saat ini ${rp(p.bal)}</p>${settleInfo}`+amtBlock('fAmt',setor?null:p.bal)+fld('fNote','Catatan (opsional)','','placeholder="mis. uang saku, jajan, bonus"'),()=>{
    const rawIn=numOf('fAmt'),a=setor?rawIn:snapAmt(rawIn,p.bal,isAllPicked('fAmt'));
    if(!(a>0))return'Masukkan jumlah lebih dari 0.';
    if(!setor&&a>p.bal+1e-9)return'Saldo tidak cukup.';
    const amt=setor?a:Math.min(a,p.bal),note=$('fNote').value.trim();
    const exec=()=>{
      p.bal+=setor?amt:-amt;if(p.bal<1e-9)p.bal=0;
      S.hist.push({ts:vnow(),type:setor?'setor':'tarik',pid:p.id,name:p.name,amt,note});
      save();render();
      toast(!setor&&p.bal===0&&mgrRem>1e-9?'Saldo kosong · fee pengelola '+rpSm(mgrRem,mgrRem<1?4:2)+' siap dicairkan':(setor?'Setoran berhasil':'Penarikan berhasil'));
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
  const mp=hasMgrPin(),wdOn=!!(S.sec.wdPinAll&&mp);
  modal('Pengaturan',
    fld('sRate','Bunga tahunan global (%)',String(S.set.rate).replace('.',','),'inputmode="decimal"')+
    fld('sTax','Pajak / fee pengelola (% dari bunga)',String(S.set.tax).replace('.',','),'inputmode="decimal"')+
    fld('sHour','Jam pencairan harian',hh(),'type="time"')+
    `<div class="pt-2 border-t space-y-2" style="border-color:var(--ln)">
      <p class="font-bold text-sm">Tampilan angka</p>
      <label class="sw-box">
        <div><p class="text-sm font-bold">Bulatkan mata uang</p><p class="text-xs mu">Tanpa koma desimal. Pecahan bunga harian di sistem tetap dihitung penuh agar akurat.</p></div>
        <input id="sRound" type="checkbox"${isRound()?' checked':''}>
      </label>
    </div>
    <div class="pt-2 border-t space-y-2" style="border-color:var(--ln)">
      <p class="font-bold text-sm">Keamanan &amp; PIN</p>
      <div class="sw-box" style="cursor:default">
        <div><p class="text-sm font-bold">PIN Pengelola <span class="pill ml-1" style="background:${mp?'rgba(11,122,85,.14)':'var(--card)'};color:${mp?'var(--ok)':'var(--mu)'}">${mp?'Aktif':'Belum diatur'}</span></p><p class="text-xs mu">Wajib untuk menu Pengelola &amp; setiap cairkan keuntungan.</p></div>
        <button type="button" class="btn text-xs whitespace-nowrap" onclick="manageMgrPin()">${mp?'Ubah PIN':'Buat PIN'}</button>
      </div>
      <label class="sw-box">
        <div><p class="text-sm font-bold">Wajib PIN saat tarik tabungan</p><p class="text-xs mu">Opsional. Bisa juga diatur khusus per kantong lewat ikon pensil.</p></div>
        <input id="sWdPin" type="checkbox"${wdOn?' checked':''}>
      </label>
    </div>
    <div class="pt-2 border-t" style="border-color:var(--ln)"><p class="font-bold text-sm mb-2">Cadangan data</p><div class="flex gap-2"><button class="btn flex-1" onclick="exportData()">Ekspor</button><button class="btn flex-1" onclick="importData()">Impor</button></div><div class="grid gap-2 mt-2"><button class="btn" onclick="dlJson()">Unduh backup (.json)</button><label class="btn text-center cursor-pointer">Unggah file backup<input type="file" accept=".json,application/json" class="hidden" onchange="upJson(this)"></label><button class="btn" onclick="dlCsv()">Ekspor riwayat (.csv)</button></div></div>`,
  ()=>{
    const r=parseFloat($('sRate').value.replace(',','.')),x=parseFloat($('sTax').value.replace(',','.'));
    if(isNaN(r)||r<0||r>100)return'Bunga harus 0–100.';
    if(isNaN(x)||x<0||x>100)return'Pajak harus 0–100.';
    const [h,m]=($('sHour').value||'01:00').split(':').map(Number);
    const round=$('sRound').checked,wantWd=$('sWdPin').checked;
    const commit=wdVal=>{
      S.set={rate:r,tax:x,h:h||0,m:m||0,round};
      S.sec.wdPinAll=wdVal;
      save();render();toast('Pengaturan disimpan');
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
function copyJ(){const t=$('xj');t.select();safeCopy(t.value);toast('Teks disalin');$('err').style.color='var(--ok)';$('err').textContent='Teks dipilih dan disalin. Bila belum, tahan lalu salin manual.'}
function importData(){if(isView())return;
  modal('Impor data',`<p class="text-sm mu">Tempel teks hasil ekspor. Data saat ini akan diganti.</p><textarea id="ij" class="inp" rows="7" placeholder='{"set":...}'></textarea>`,()=>{
    let d;try{d=JSON.parse($('ij').value)}catch(e){return'Teks bukan data yang valid.'}
    if(!d||!d.set||!Array.isArray(d.pk)||!Array.isArray(d.hist))return'Format data tidak dikenali.';
    const hadGame=hasValidGame(d);clearBadgeToast();S=Object.assign(def(),d);if(S.last==null)S.last=prevB(vnow());migrateAll(!hadGame);ui.mgrUnlocked=false;catchUp();evalAllBadges({silent:true,backfill:false});save();if(ui.v===4)enterTab(1);render();toast('Data diimpor');
  },'Impor');
}

// Sistem Pencapaian (berdasarkan total setoran) dan Rapor Penabung (tidak mengubah saldo, bunga, pajak, atau riwayat)
const TIERS=[
  {id:'tier_penabung',min:0,max:300000,tag:'< Rp300rb',name:'Penabung',icon:'coin',col:'#34D399',bg:'rgba(52,211,153,.15)',bd:'rgba(52,211,153,.42)',pCol:'#047857',pBg:'#ECFDF5',desc:'Total setoran kurang dari Rp300.000',check:c=>c.depSum>0},
  {id:'tier_nasabah',min:300000,max:1000000,tag:'Rp300rb',name:'Nasabah',icon:'shield',col:'#38BDF8',bg:'rgba(56,189,248,.16)',bd:'rgba(56,189,248,.45)',pCol:'#0369A1',pBg:'#F0F9FF',desc:'Total setoran Rp300.000 sampai kurang dari Rp1.000.000',check:c=>c.depSum+1e-9>=300000},
  {id:'tier_investor',min:1000000,max:5000000,tag:'Rp1jt',name:'Investor',icon:'star',col:'#60A5FA',bg:'rgba(96,165,250,.17)',bd:'rgba(96,165,250,.48)',pCol:'#1D4ED8',pBg:'#EFF6FF',desc:'Total setoran Rp1.000.000 sampai kurang dari Rp5.000.000',check:c=>c.depSum+1e-9>=1000000},
  {id:'tier_investor_1',min:5000000,max:10000000,tag:'Rp5jt',name:'Investor I',icon:'star',col:'#818CF8',bg:'rgba(129,140,248,.18)',bd:'rgba(129,140,248,.5)',pCol:'#4338CA',pBg:'#EEF2FF',desc:'Total setoran Rp5.000.000 sampai kurang dari Rp10.000.000',check:c=>c.depSum+1e-9>=5000000},
  {id:'tier_investor_2',min:10000000,max:25000000,tag:'Rp10jt',name:'Investor II',icon:'target',col:'#C084FC',bg:'rgba(192,132,252,.18)',bd:'rgba(192,132,252,.5)',pCol:'#7E22CE',pBg:'#FAF5FF',desc:'Total setoran Rp10.000.000 sampai kurang dari Rp25.000.000',check:c=>c.depSum+1e-9>=10000000},
  {id:'tier_investor_3',min:25000000,max:50000000,tag:'Rp25jt',name:'Investor III',icon:'target',col:'#FB7185',bg:'rgba(251,113,133,.18)',bd:'rgba(251,113,133,.5)',pCol:'#BE123C',pBg:'#FFF1F2',desc:'Total setoran Rp25.000.000 sampai kurang dari Rp50.000.000',check:c=>c.depSum+1e-9>=25000000},
  {id:'tier_investor_4',min:50000000,max:75000000,tag:'Rp50jt',name:'Investor IV',icon:'award',col:'#FBBF24',bg:'rgba(251,191,36,.18)',bd:'rgba(251,191,36,.52)',pCol:'#B45309',pBg:'#FFFBEB',desc:'Total setoran Rp50.000.000 sampai kurang dari Rp75.000.000',check:c=>c.depSum+1e-9>=50000000},
  {id:'tier_investor_5',min:75000000,max:100000000,tag:'Rp100jt',name:'Investor V',icon:'award',col:'#FDE047',bg:'rgba(253,224,71,.2)',bd:'rgba(253,224,71,.58)',pCol:'#A16207',pBg:'#FEFCE8',desc:'Total setoran Rp75.000.000 hingga Rp100.000.000 ke atas',check:c=>c.depSum+1e-9>=75000000}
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

function pocketStreakDays(pid,rows){
  const list=rows||S.hist.filter(h=>h.pid===pid);
  if(!list.length)return 0;
  let lastTarik=0,earliest=Infinity;
  for(let i=0;i<list.length;i++){
    const h=list[i];
    if(h.ts<earliest)earliest=h.ts;
    if(h.type==='tarik'&&h.ts>lastTarik)lastTarik=h.ts;
  }
  const base=lastTarik||earliest;
  return Math.max(0,Math.floor((vnow()-base)/86400000));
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
  const cur=g.cur||TIERS[0],st=badgeStyleVars(cur);
  return `<div class="tier-hero space-y-2.5" style="${st}">
    <div class="flex items-center justify-between gap-2.5">
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="tier-medal">${ic(cur.icon||'award',20)}</span>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <p class="font-extrabold text-sm truncate" style="color:var(--bc)">${esc(g.level)}</p>
            <span class="pill num" style="background:rgba(0,0,0,.3);color:var(--tx)">${g.count}/${g.total}</span>
          </div>
          <p class="text-[11px] mu num mt-0.5">Total setoran ${rp(g.depSum,0)}</p>
        </div>
      </div>
      ${actionHtml||''}
    </div>
    <div class="pg" style="background:rgba(0,0,0,.32);height:7px"><i style="width:${g.pct.toFixed(1)}%;background:linear-gradient(90deg,var(--bc),#fff)"></i></div>
    <div class="flex flex-wrap items-center justify-between gap-1 text-[11px] mu">
      <span>${g.progTxt}</span>
      <span class="whitespace-nowrap">${streak} hari tanpa penarikan</span>
    </div>
  </div>`;
}

function reportRows(r){
  const netCol=r.netChange>1e-9?'var(--ok)':r.netChange<-1e-9?'var(--bad)':'var(--tx)';
  return [
    ['Saldo awal bulan',rp(r.opening),''],
    ['Total setoran',rpIn(r.setor),r.setor>1e-9?'var(--ok)':''],
    ['Total penarikan',rpOut(r.tarik),r.tarik>1e-9?'var(--bad)':''],
    ['Imbal hasil kotor',rpSm(r.intGross,4),''],
    ['Fee pengelola',rpSm(r.intFee,4),r.intFee>1e-9?'var(--am)':''],
    ['Imbal hasil bersih',rpIn(r.intNet,true),r.intNet>1e-9?'var(--ok)':''],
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
  const rowsHtml=reportRows(r).map(x=>`<div class="flex justify-between items-center gap-3 py-1.5 text-sm${x[3]?' font-extrabold':''}" style="border-top:1px solid var(--ln)"><span class="${x[3]?'':'mu'}">${x[0]}</span><span class="num whitespace-nowrap text-right"${x[2]?` style="color:${x[2]}"`:''}>${x[1]}</span></div>`).join('');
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
    ?`<button type="button" class="btn w-full flex items-center justify-center gap-1.5 text-xs" onclick="openMultiPrintModal('${esc(r.key)}')">${ic('layers',14)}<span>Cetak / PDF Beberapa Penabung Sekaligus</span></button>`:'';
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
    <p class="text-[11px] mu text-center">Cetak / PDF diperbarui otomatis setiap hari pukul 23:59.</p>
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn flex items-center justify-center gap-1.5 text-sm" onclick="copyReport(${p.id},'${esc(r.key)}')">${ic('copy',15)}<span>Salin rapor</span></button>
      <button type="button" class="btn pri flex items-center justify-center gap-1.5 text-sm" onclick="printReport(${p.id},'${esc(r.key)}')">${ic('print',15)}<span>Cetak atau PDF</span></button>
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
    <button type="button" id="mpGoBtn" class="btn pri w-full flex items-center justify-center gap-1.5 text-sm" onclick="runMultiPrint()">${ic('print',15)}<span>Cetak / PDF (${S.pk.length} Penabung)</span></button>`;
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
  btn.innerHTML=`${ic('print',15)}<span>Cetak / PDF (${cnt} Penabung)</span>`;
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
    return `<div class="bdg-card ${on?'on':'off'}" style="${badgeStyleVars(b)}">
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
    ...reportRows(r).map(x=>pad(x[0],x[1]))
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
  // Hapus Saldo awal bulan & Saldo akhir bulan di sistem cetak/PDF, serta bebas 100% dari kata "bunga"
  const rowsHtml=reportRows(r)
    .filter(x=>x[0]!=='Saldo awal bulan'&&x[0]!=='Saldo akhir bulan')
    .map(x=>{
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
        return `<div class="pr-bdg-chip" style="border-left-color:${b.pCol};background:${b.pBg}">
          <div><b style="color:${b.pCol}">${esc(b.name)}</b><span class="pr-bdg-tag" style="background:#fff;color:${b.pCol};border:1px solid ${b.pCol}">${b.tag}</span>${isMonth?'<span class="pr-bdg-new">Baru</span>':''}</div>
          <div class="pr-mu" style="font-size:6.8pt;margin-top:1pt">${esc(dtTxt)}</div>
        </div>`;
      }).join('')}</div>`
    :`<p class="pr-mu" style="margin:0;font-size:8.4pt">Belum ada lencana per ${esc(shortDate(printedAt))} — mulai setoran pertama untuk membuka lencana Penabung.</p>`;
  let estLines=0;
  const dailyRowsHtml=r.daily.map(d=>{
    const multi=d.items.length>1;
    let txtLen=0;
    const parts=d.items.map(it=>{
      const nomTxt=it.isB?rpSm(it.val,2):rp(it.val);
      const timePart=it.time?`<span class="pr-tx-t">${esc(it.time)}</span> `:'';
      const amtRaw=multi?` (${PF.hide?rp(0):(it.out?'-':'+')+nomTxt})`:'';
      const amtPart=amtRaw?`<span class="pr-mu">${esc(amtRaw)}</span>`:'';
      const notePart=it.note?` <span class="pr-tx-n">“${esc(it.note)}”</span>`:'';
      txtLen+=(it.time?it.time.length+1:0)+it.lbl.length+amtRaw.length+(it.note?it.note.length+3:0);
      return `${timePart}${esc(it.lbl)}${amtPart}${notePart}`;
    });
    txtLen+=Math.max(0,d.items.length-1)*3;
    estLines+=Math.min(2.4,1+Math.max(0,txtLen-52)/56);
    const detailHtml=`<p class="pr-tx-line">${parts.join('<span class="pr-tx-sep">·</span>')}</p>`;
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
  const densCls=estLines>21?' pr-d3':estLines>12?' pr-d2':'';
  const hCls=densCls+(estLines>10?' pr-hpage':'')+(estLines>5?' pr-hland':'');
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
      <td style="text-align:right;padding-left:10pt"><div style="font-weight:800;font-size:10.5pt">${iconTxt}${esc(p.name)}<span class="pr-badge" style="color:${curTier.pCol};border-color:${curTier.pCol};background:${curTier.pBg}">${esc(g.level)} · ${g.count}/${g.total}</span></div><div class="pr-mu" style="font-size:8.2pt">Periode 1–${r.daysInMonth} ${esc(r.label)}</div><div class="pr-mu" style="font-size:7.4pt">Dicetak ${shortDate(printedAt)}, ${timeStr(printedAt)}</div></td>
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
  const spread=lv==='easy'?6:lv==='med'?12:22;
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
  d.id='mg';d.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center';
  d.style.background='rgba(5,15,20,.6)';
  d.innerHTML=`<div class="card aip sheet-card flex flex-col w-full sm:max-w-md p-5">
    <div class="flex items-center justify-between gap-2 pb-3 mb-3" style="border-bottom:1px solid var(--ln)">
      <div class="flex items-center gap-2"><span style="color:var(--pri)">${ic('game',20)}</span><div><p class="font-extrabold leading-tight">Game Matematika</p><p class="text-[11px] mu">Latihan hitung cepat</p></div></div>
      <button type="button" class="btn ib" onclick="closeMath()" aria-label="Tutup">${ic('x')}</button>
    </div>
    <div id="mgB" class="space-y-3"></div>
  </div>`;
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
  ui.mg={cfg,qs,i:0,score:0,wrong:0,timeout:0,log:[],locked:false,endAt:0,startedAt:Date.now(),iv:null,nt:null,showLog:false};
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
      <span class="mu">Benar: <b class="num" style="color:var(--ok)">${g.score}</b></span>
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
  if(ok)g.score++;else if(to)g.timeout++;else g.wrong++;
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
    if(g.isNew){PF.mathBest[c.id]=g.score;savePF()}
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
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn pri" onclick="startMath('${c.id}')">Main lagi</button>
      <button type="button" class="btn" onclick="renderMathMenu()">Pilih tingkat</button>
    </div>`;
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
    pk:srcS.pk.map(p=>({id:p.id,n:p.name,b:p.bal,i:p.int,d:pocketDepositTotal(p.id,null,srcS),r:p.rate!=null?p.rate:null,g:p.goal||null,ic:p.icon||'🌱',c:p.color||'#0f9d8a'})),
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
  const expect=sha256('tbv1|'+JSON.stringify(core)).slice(0,8).toUpperCase();
  if(obj.ch.toUpperCase()!==expect)
    throw new Error('Data pantau tidak valid atau rusak.');
  const pkMap={};
  const pk=obj.pk.map(p=>{
    const item={id:p.id,name:String(p.n||''),bal:+p.b||0,int:+p.i||0,mgrTot:0,mgrOut:0,rate:p.r!=null?+p.r:null,goal:p.g>0?+p.g:null,icon:p.ic||'🌱',color:p.c||'#0f9d8a',pinMode:'off',pinHash:null};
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
  ui.gistTimer=setTimeout(()=>{ui.gistTimer=null;syncToGist({force:false,quiet:true})},2500);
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
  },60000);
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
const WA_DUE_SEC=5;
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
      <p class="text-[11px] mu mt-1">Awalan 08 otomatis diubah ke 628. Saat jatuh tempo, pop-up akan otomatis membuka WhatsApp setelah hitung mundur 5 detik.</p>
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
    cBtn.textContent='Mulai Ulang 5d';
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
  _devRaf=requestAnimationFrame(()=>{_devRaf=0;syncDeviceMode()});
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
syncDeviceMode();load();document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ic(e.dataset.i,+e.dataset.s||18));applyTheme();catchUp();evalAllBadges({silent:true,backfill:false});save();render();enterTab(1);tick();checkViewerHash().then(v=>{if(!v)setTimeout(()=>checkDueAlerts(),350)});
setInterval(tick,1000);
window.addEventListener('resize',scheduleDeviceMode,{passive:true});
window.addEventListener('orientationchange',scheduleDeviceMode,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleDeviceMode,{passive:true});
window.addEventListener('hashchange',()=>{checkViewerHash()});
window.addEventListener('beforeprint',()=>{
  const a=$('printArea');
  if(ui.printPids&&ui.printPids.length&&(!a||!a.innerHTML.trim()))fillPrintArea(ui.printPids,ui.printYm,ui.printSplit);
});
window.addEventListener('online',()=>{
  if(isView()&&ui.viewGistId)refreshGistViewer(false);
  else if(GC&&GC.token&&GC.gistId&&(GC.pending||GC.auto))syncToGist({force:false,quiet:true});
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(ui.mgrUnlocked){ui.mgrUnlocked=false;if(ui.v===4)enterTab(1)}}
  else if(isView()&&ui.viewGistId){tick();if(Date.now()-(ui.viewCheckedAt||0)>15000)refreshGistViewer(false)}
  else{tick();if(evalAllBadges().length)render();if(GC&&GC.token&&GC.gistId&&GC.pending)syncToGist({force:false,quiet:true});checkDueAlerts()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('debtAlert'))dismissDebtAlert();else if($('debtM'))closeDebts();else if($('cg'))closeChess();else if($('gh'))closeGames();else if($('mg'))closeMath();else if($('ai'))closeAI();else if(!$('modal').classList.contains('hidden'))closeM()}});

/* ===== PERMAINAN: mesin catur (ruang nama CHE) ===== */
const CHE=(()=>{
const V={p:100,n:320,b:330,r:500,q:900,k:0};
const DIR=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const D={n:KN,k:DIR,q:DIR,b:DIR.filter(x=>x[0]&&x[1]),r:DIR.filter(x=>!x[0]||!x[1])};
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8,isW=p=>p==p.toUpperCase();
let dl=0,nodes=0;
function att(b,sq,byW){
 const r=sq>>3,c=sq&7,pr=byW?r+1:r-1;
 if(pr>=0&&pr<8)for(const dc of[-1,1])if(inb(pr,c+dc)&&b[pr*8+c+dc]==(byW?'P':'p'))return true;
 for(const[dr,dc]of KN)if(inb(r+dr,c+dc)&&b[(r+dr)*8+c+dc]==(byW?'N':'n'))return true;
 for(const[dr,dc]of DIR)if(inb(r+dr,c+dc)&&b[(r+dr)*8+c+dc]==(byW?'K':'k'))return true;
 for(const[dr,dc]of DIR){let rr=r+dr,cc=c+dc;
  while(inb(rr,cc)){const x=b[rr*8+cc];
   if(x){const l=x.toLowerCase();if(isW(x)==byW&&(l=='q'||(l=='r'&&(!dr||!dc))||(l=='b'&&dr&&dc)))return true;break}
   rr+=dr;cc+=dc}}
 return false}
function gen(s){
 const b=s.b,w=s.t=='w',out=[];
 for(let i=0;i<64;i++){
  const p=b[i];if(!p||isW(p)!=w)continue;
  const r=i>>3,c=i&7,t=p.toLowerCase(),add=(to,x)=>out.push({f:i,t:to,...x});
  if(t=='p'){
   const d=w?-1:1,last=w?0:7,pm=(to,x)=>add(to,(to>>3)==last?{pr:w?'Q':'q',...x}:x);
   if(inb(r+d,c)&&!b[(r+d)*8+c]){pm((r+d)*8+c);
    if(r==(w?6:1)&&!b[(r+2*d)*8+c])add((r+2*d)*8+c)}
   for(const dc of[-1,1]){if(!inb(r+d,c+dc))continue;const to=(r+d)*8+c+dc;
    if(b[to]&&isW(b[to])!=w)pm(to);else if(to==s.e)pm(to,{ep:1})}
   continue}
  for(const[dr,dc]of D[t]){let rr=r+dr,cc=c+dc;
   while(inb(rr,cc)){const to=rr*8+cc,x=b[to];
    if(!x)add(to);else{if(isW(x)!=w)add(to);break}
    if(t=='n'||t=='k')break;rr+=dr;cc+=dc}}
  if(t=='k'&&i==(w?60:4)&&!att(b,i,!w)){
   const B=w?56:0,R=w?'R':'r';
   if(s.c.includes(w?'K':'k')&&b[B+7]==R&&!b[B+5]&&!b[B+6]&&!att(b,B+5,!w)&&!att(b,B+6,!w))add(B+6,{cs:1});
   if(s.c.includes(w?'Q':'q')&&b[B]==R&&!b[B+1]&&!b[B+2]&&!b[B+3]&&!att(b,B+3,!w)&&!att(b,B+2,!w))add(B+2,{cs:1})}}
 return out}
function mk(s,m){
 const b=s.b.slice(),p=b[m.f],w=isW(p);
 b[m.t]=m.pr||p;b[m.f]=null;
 if(m.ep)b[m.t+(w?8:-8)]=null;
 if(m.cs){if(m.t>m.f){b[m.t-1]=b[m.t+1];b[m.t+1]=null}else{b[m.t+1]=b[m.t-2];b[m.t-2]=null}}
 let c=s.c;
 if(p=='K')c=c.replace(/[KQ]/g,'');if(p=='k')c=c.replace(/[kq]/g,'');
 const R={0:'q',7:'k',56:'Q',63:'K'};
 for(const x of[m.f,m.t])if(R[x])c=c.replace(R[x],'');
 const e=p.toLowerCase()=='p'&&Math.abs(m.t-m.f)==16?(m.f+m.t)/2:-1;
 return{b,t:w?'b':'w',c,e}}
const inChk=s=>att(s.b,s.b.indexOf(s.t=='w'?'K':'k'),s.t!='w');
const legal=s=>gen(s).filter(m=>{const n=mk(s,m);return !att(n.b,n.b.indexOf(s.t=='w'?'K':'k'),s.t!='w')});
function ev(s){
 let v=0;
 for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;
  const l=p.toLowerCase(),w=isW(p),r=i>>3,c=i&7,d=Math.abs(r-3.5)+Math.abs(c-3.5);
  let x=V[l];
  if(l=='n'||l=='b')x+=(7-d)*4;else if(l=='p')x+=(w?6-r:r-1)*8+(7-d)*2;
  v+=w?x:-x}
 return s.t=='w'?v:-v}
function nm(s,d,a,bt){
 if(++nodes%1500==0&&Date.now()>dl)throw 0;
 const ms=legal(s);
 if(!ms.length)return inChk(s)?-99999-d:0;
 if(!d)return ev(s);
 const sc=m=>(s.b[m.t]?V[s.b[m.t].toLowerCase()]*10-V[s.b[m.f].toLowerCase()]:0)+(m.pr?800:0);
 ms.sort((x,y)=>sc(y)-sc(x));
 for(const m of ms){const v=-nm(mk(s,m),d-1,-bt,-a);if(v>=bt)return bt;if(v>a)a=v}
 return a}
function pick(s,lv){
 const ms=legal(s);if(!ms.length)return null;
 if(lv=='mudah'){const cp=ms.filter(m=>s.b[m.t]);const L=cp.length&&Math.random()<.4?cp:ms;return L[Math.random()*L.length|0]}
 const dp={sedang:2,susah:3,tersulit:4}[lv],jit=lv=='sedang'?60:0;
 dl=Date.now()+(lv=='tersulit'?4500:3000);nodes=0;
 let best=ms[0];const list=ms.slice().sort(()=>Math.random()-.5);
 for(let d=1;d<=dp;d++){
  let bm=null,bv=-1e9;
  try{for(const m of list){
   const v=-nm(mk(s,m),d-1,-1e9,jit?1e9:-bv)+(jit?(Math.random()-.5)*jit:0);
   if(v>bv){bv=v;bm=m}}}catch(e){break}
  best=bm;list.splice(list.indexOf(bm),1);list.unshift(bm)}
 return best}
function start(){const b=[];for(const ch of'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')if(ch!='/'){if(/\d/.test(ch))for(let k=0;k<+ch;k++)b.push(null);else b.push(ch)}
 return{b,t:'w',c:'KQkq',e:-1}}
return{legal,mk,inChk,pick,start,isW}})();

/* ===== PERMAINAN: hub game + tampilan catur ===== */
IC.chess='<circle cx="12" cy="7" r="3"/><path d="M9.5 12h5M10 12c0 3-2 4-2 7h8c0-3-2-4-2-7M6.5 20h11"/>';
(()=>{
const q=id=>document.getElementById(id),GL={p:'♟︎',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
let C,S,hist,sel,mv,lastM,over,busy,gid=0;
const cfg=()=>Object.assign({mode:'bot',lvl:'sedang',side:'w'},PF.chess||{});
const vsBot=()=>C.mode=='bot',botSide=()=>C.side=='w'?'b':'w';
const opt=(arr,v)=>arr.map(([k,t])=>`<option value="${k}"${k==v?' selected':''}>${t}</option>`).join('');
const sheet=(id,inner)=>{const d=document.createElement('div');d.id=id;d.className='fixed inset-0 z-50 flex items-end sm:items-center justify-center';d.style.background='rgba(5,15,20,.6)';d.innerHTML=`<div class="card aip sheet-card flex flex-col w-full sm:max-w-md p-5">${inner}</div>`;document.body.appendChild(d)};

window.openGames=()=>{
 if(q('gh'))return;
 const g=(i,t,s,f)=>`<button type="button" class="card p-3.5 text-left w-full flex items-center gap-3 cursor-pointer" style="background:var(--in)" onclick="${f}"><span style="color:var(--pri);flex:none">${ic(i,22)}</span><span class="min-w-0 flex-1"><b class="text-sm block">${t}</b><span class="text-xs mu block">${s}</span></span></button>`;
 sheet('gh',`<div class="flex items-center justify-between gap-2 pb-3 mb-3" style="border-bottom:1px solid var(--ln)">
  <div class="flex items-center gap-2"><span style="color:var(--pri)">${ic('game',20)}</span><div><p class="font-extrabold leading-tight">Permainan</p><p class="text-[11px] mu">Pilih game yang mau dimainkan</p></div></div>
  <button type="button" class="btn ib" onclick="closeGames()" aria-label="Tutup">${ic('x')}</button></div>
  <div class="grid gap-2.5">${g('game','Game Matematika','Asah hitung cepat: Mudah, Sedang, Sulit',"closeGames();openMath()")}${g('chess','Catur','1 vs 1 atau lawan bot: Mudah, Sedang, Susah, Tersulit',"closeGames();openChess()")}</div>`)};
window.closeGames=()=>{const d=q('gh');if(d)d.remove()};

window.openChess=()=>{
 if(q('cg'))return;
 C=cfg();
 sheet('cg',`<div class="flex items-center justify-between gap-2 pb-3 mb-3" style="border-bottom:1px solid var(--ln)">
  <div class="flex items-center gap-2"><button type="button" class="btn ib" onclick="closeChess();openGames()" aria-label="Kembali ke Permainan">${ic('back')}</button><span style="color:var(--pri)">${ic('chess',20)}</span><div><p class="font-extrabold leading-tight">Catur</p><p class="text-[11px] mu">Ketuk bidak, lalu ketuk tujuan</p></div></div>
  <button type="button" class="btn ib" onclick="closeChess()" aria-label="Tutup">${ic('x')}</button></div>
  <div class="space-y-3">
  <div class="grid grid-cols-3 gap-2">
   <label class="text-[11px] mu">Mode<select id="cgM" class="inp text-xs mt-1">${opt([['bot','Lawan Bot'],['2','1 vs 1']],C.mode)}</select></label>
   <label class="text-[11px] mu">Level bot<select id="cgL" class="inp text-xs mt-1">${opt([['mudah','Mudah'],['sedang','Sedang'],['susah','Susah'],['tersulit','Tersulit']],C.lvl)}</select></label>
   <label class="text-[11px] mu">Kamu main<select id="cgS" class="inp text-xs mt-1">${opt([['w','Putih'],['b','Hitam']],C.side)}</select></label>
  </div>
  <p id="cgT" class="text-sm font-bold" style="min-height:2.6em" aria-live="polite"></p>
  <div id="cgBd"></div>
  <div class="grid grid-cols-2 gap-2"><button id="cgU" type="button" class="btn text-sm">Langkah balik</button><button id="cgN" type="button" class="btn pri text-sm">Game baru</button></div>
  <p class="text-[11px] mu">Pion yang sampai ujung otomatis jadi ratu. Rokade dan en passant didukung. Level Tersulit bisa berpikir beberapa detik.</p></div>`);
 q('cgM').onchange=q('cgS').onchange=()=>{save();init()};
 q('cgL').onchange=save;q('cgN').onclick=init;
 q('cgU').onclick=()=>{
  if(busy||!hist.length)return;
  S=hist.pop();if(vsBot()&&S.t==botSide()&&hist.length)S=hist.pop();
  sel=-1;mv=[];lastM=null;over=false;render();botMove()};
 init()};
window.closeChess=()=>{gid++;const d=q('cg');if(d)d.remove()};

function save(){C={mode:q('cgM').value,lvl:q('cgL').value,side:q('cgS').value};PF.chess=C;savePF();q('cgL').disabled=q('cgS').disabled=!vsBot()}
function init(){
 gid++;C={mode:q('cgM').value,lvl:q('cgL').value,side:q('cgS').value};
 S=CHE.start();hist=[];sel=-1;mv=[];lastM=null;over=false;busy=false;
 q('cgL').disabled=q('cgS').disabled=!vsBot();
 render();botMove()}
function status(){
 const ms=CHE.legal(S),n=S.t=='w'?'Putih':'Hitam';
 if(!ms.length){over=true;return CHE.inChk(S)?`<span style="color:var(--ok)">Skakmat! ${S.t=='w'?'Hitam':'Putih'} menang 🎉</span>`:'Remis: tidak ada langkah legal (stalemate) 🤝'}
 if(busy)return '<span class="mu">Bot sedang berpikir… 🤔</span>';
 const ck=CHE.inChk(S);
 return `Giliran ${n}`+(ck?' <span style="color:var(--bad)">— Skak!</span>':'')}
function render(){
 q('cgT').innerHTML=status();
 const flip=vsBot()&&C.side=='b',bd=q('cgBd'),kp=CHE.inChk(S)?S.b.indexOf(S.t=='w'?'K':'k'):-1;
 bd.innerHTML='';
 for(let k=0;k<64;k++){
  const i=flip?63-k:k,p=S.b[i],el=document.createElement('div'),t=mv.find(m=>m.t==i);
  el.className='cg-sq '+(((i>>3)+(i&7))%2?'cg-d':'cg-l')+(lastM&&(lastM.f==i||lastM.t==i)?' cg-last':'')+(i==sel?' cg-sel':'')+(i==kp?' cg-chk':'')+(t?(p||t.ep?' cg-dot cg-cap':' cg-dot'):'');
  if(p){const s=document.createElement('span');s.textContent=GL[p.toLowerCase()];s.className=CHE.isW(p)?'cg-w':'cg-b';el.appendChild(s)}
  el.onclick=()=>tap(i);bd.appendChild(el)}
 q('cgU').disabled=busy||!hist.length}
function tap(i){
 if(over||busy||(vsBot()&&S.t==botSide()))return;
 const m=sel>=0&&mv.find(x=>x.t==i);
 if(m){play(m);return}
 const p=S.b[i];
 if(p&&CHE.isW(p)==(S.t=='w')){sel=i;mv=CHE.legal(S).filter(x=>x.f==i)}else{sel=-1;mv=[]}
 render()}
function play(m){hist.push(S);S=CHE.mk(S,m);lastM=m;sel=-1;mv=[];render();botMove()}
function botMove(){
 if(over||!vsBot()||S.t!=botSide())return;
 busy=true;render();const g=gid;
 setTimeout(()=>{
  if(g!=gid||!q('cg'))return;
  const m=CHE.pick(S,q('cgL').value);busy=false;
  if(m)play(m);else render()},80)}
})();
