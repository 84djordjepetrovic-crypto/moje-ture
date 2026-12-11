const $=id=>document.getElementById(id);
const DB_NAME='MojeTureDB', DB_VERSION=2, TRIPS='trips', LEDGER='ledger';
let db, trips=[], ledger=[];
const n=id=>Number($(id).value||0);
const money=x=>Number(x||0).toLocaleString('sr-RS',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const din=x=>Number(x||0).toLocaleString('sr-RS',{maximumFractionDigits:2})+' RSD';
function toast(s){const e=$('toast');e.textContent=s;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2500)}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(TRIPS)){const st=d.createObjectStore(TRIPS,{keyPath:'id',autoIncrement:true});st.createIndex('startDate','startDate')}if(!d.objectStoreNames.contains(LEDGER)){const st=d.createObjectStore(LEDGER,{keyPath:'id',autoIncrement:true});st.createIndex('entryDate','entryDate')}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function txDone(tx){return new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
async function getAll(store){const tx=db.transaction(store,'readonly'),r=tx.objectStore(store).getAll();return await new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function put(store,item){const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(item);await txDone(tx)}
async function del(store,id){const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(Number(id));await txDone(tx)}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){if(!s)return '';const [y,m,d]=s.split('-');return `${d}.${m}.${y}.`}
function daysBetween(a,b){if(!a||!b)return 0;const x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return y<x?0:Math.round((y-x)/86400000)+1}
function payType(){return document.querySelector('input[name="payType"]:checked').value}
function tripData(){return {orderNo:$('orderNo').value.trim(),payType:payType(),startDate:$('startDate').value,startTime:$('startTime').value||'00:00',endDate:$('endDate').value,endTime:$('endTime').value||'00:00',amount:n('amount'),dailyRate:n('dailyRate'),route:$('route').value.trim(),note:$('note').value.trim()}}
function tripGross(t){return t.payType==='dnevnica'?Number(t.dailyRate||0)*daysBetween(t.startDate,t.endDate):Number(t.amount||0)}
function updateTripPreview(){const d=tripData(),days=daysBetween(d.startDate,d.endDate);$('days').textContent=days||'—';$('gross').textContent=days?money(tripGross(d)):'—'}
function updateType(){const daily=payType()==='dnevnica';$('dailyFields').classList.toggle('hidden',!daily);$('krugFields').classList.toggle('hidden',daily);updateTripPreview()}
document.querySelectorAll('input[name="payType"]').forEach(e=>e.addEventListener('change',updateType));
['startDate','endDate','amount','dailyRate'].forEach(id=>$(id).addEventListener('input',updateTripPreview));
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>{resetTrip();resetLedger();showView('homeView')}));
$('tripForm').addEventListener('submit',async e=>{e.preventDefault();const d=tripData(),days=daysBetween(d.startDate,d.endDate),gross=tripGross(d);if(!days||!gross||gross<0){toast('Proveri datume i iznos ture.');return}const id=$('editId').value?Number($('editId').value):undefined;await put(TRIPS,{...(id?{id}:{}),...d,days,gross});await refresh();resetTrip();showView('historyView');toast(id?'Tura izmenjena.':'Tura sačuvana.')});
function resetTrip(){$('tripForm').reset();$('editId').value='';$('startTime').value='00:00';$('endTime').value='00:00';$('saveBtn').textContent='Sačuvaj turu';$('formTitle').textContent='Nova tura';$('cancelEdit').classList.add('hidden');document.querySelector('input[name="payType"][value="krug"]').checked=true;updateType()}
$('cancelEdit').onclick=resetTrip;
function editTrip(id){const t=trips.find(x=>x.id===Number(id));if(!t)return;$('editId').value=t.id;$('orderNo').value=t.orderNo||'';document.querySelector(`input[name="payType"][value="${t.payType||'krug'}"]`).checked=true;['startDate','startTime','endDate','endTime','amount','dailyRate','route','note'].forEach(k=>$(k).value=t[k]??'');$('saveBtn').textContent='Sačuvaj izmene';$('formTitle').textContent='Izmena ture';$('cancelEdit').classList.remove('hidden');updateType();showView('tripView')}
async function deleteTrip(id){if(!confirm('Obrisati ovu turu?'))return;await del(TRIPS,id);await refresh();toast('Tura obrisana.')}
function ledgerData(){return {entryType:$('entryType').value,entryDate:$('entryDate').value,currency:$('currency').value,amount:n('entryAmount'),note:$('entryNote').value.trim(),rate:n('entryRate')}}
$('ledgerForm').addEventListener('submit',async e=>{e.preventDefault();const d=ledgerData();if(!d.entryDate||d.amount<=0){toast('Unesi datum i iznos stavke.');return}if(d.currency==='RSD'&&d.rate<=0){toast('Za dinarsku stavku unesi kurs RSD za 1 €.');return}const id=$('ledgerId').value?Number($('ledgerId').value):undefined;await put(LEDGER,{...(id?{id}:{}),...d});await refresh();resetLedger();toast(id?'Stavka izmenjena.':'Stavka sačuvana.')});
$('currency').onchange=()=>{$('entryRate').required=$('currency').value==='RSD';$('entryRate').placeholder=$('currency').value==='RSD'?'Obavezno za preračunavanje':'Nije potrebno za evre'};
function resetLedger(){$('ledgerForm').reset();$('ledgerId').value='';$('currency').value='EUR';$('entryRate').required=false;$('saveLedgerBtn').textContent='Sačuvaj stavku';$('cancelLedgerEdit').classList.add('hidden')}
$('cancelLedgerEdit').onclick=resetLedger;
function editLedger(id){const t=ledger.find(x=>x.id===Number(id));if(!t)return;$('ledgerId').value=t.id;['entryType','entryDate','currency','amount','note'].forEach(k=>$(k==='amount'?'entryAmount':k).value=t[k]??'');$('entryRate').value=t.rate||'';$('entryRate').required=t.currency==='RSD';$('saveLedgerBtn').textContent='Sačuvaj izmene';$('cancelLedgerEdit').classList.remove('hidden');showView('ledgerView');$('ledgerForm').scrollIntoView({behavior:'smooth'})}
async function deleteLedger(id){if(!confirm('Obrisati ovu uplatu/odbitak?'))return;await del(LEDGER,id);await refresh();toast('Stavka obrisana.')}
function convert(item){return item.currency==='RSD'?Number(item.amount)/Number(item.rate):Number(item.amount)}
function deductionTotal(items){return items.reduce((s,x)=>s+convert(x),0)}
function render(){
 const totalEarned=trips.reduce((s,t)=>s+Number(t.gross??tripGross(t)),0);
 const payments=ledger.filter(x=>x.entryType==='uplata'), deductions=ledger.filter(x=>x.entryType!=='uplata');
 const paidEuroEquivalent=payments.reduce((s,x)=>s+convert(x),0);
 const deductionEuro=deductionTotal(deductions);
 const balance=totalEarned-paidEuroEquivalent-deductionEuro;
 $('balance').textContent=money(balance);
 $('saldoDetails').innerHTML=[
  ['Zarada od završenih tura',money(totalEarned)],
  ['Primljene uplate',`− ${money(paidEuroEquivalent)}`],
  ['Zaduženja i troškovi',`− ${money(deductionEuro)}`],
  ['Preostalo za uplatu',money(balance)]
 ].map((r,i)=>`<div class="detail-row ${i===3?'total':''}"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');
 $('tripCount').textContent=trips.length;$('ledgerCount').textContent=ledger.length;
 const q=$('search').value.toLocaleLowerCase('sr');
 const shown=trips.filter(t=>(`${t.orderNo||''} ${t.route||''} ${t.note||''}`).toLocaleLowerCase('sr').includes(q));
 $('history').innerHTML=shown.length?shown.map(t=>`<article class="trip"><div class="triptop"><div><strong>${safe(t.route||'Tura')} · ${t.payType==='dnevnica'?'Dnevnica':'Krug'}</strong><p>${fmtDate(t.startDate)} ${safe(t.startTime||'')} – ${fmtDate(t.endDate)} ${safe(t.endTime||'')} · ${daysBetween(t.startDate,t.endDate)} dana · Nalog: ${safe(t.orderNo||'—')}</p></div><div class="amount">${money(t.gross??tripGross(t))}</div></div>${t.note?`<p>${safe(t.note)}</p>`:''}<div class="tripActions"><button class="edit" onclick="editTrip(${t.id})">Izmeni</button><button class="delete" onclick="deleteTrip(${t.id})">Obriši</button></div></article>`).join(''):'<div class="empty">Još nema sačuvanih tura.</div>';
 $('ledgerHistory').innerHTML=ledger.length?ledger.slice().sort((a,b)=>b.entryDate.localeCompare(a.entryDate)).map(x=>`<article class="trip"><div class="triptop"><div><strong>${x.entryType==='uplata'?'Uplata':x.entryType==='zaduzenje'?'Zaduženje / odbitak':'Trošak'}</strong><p>${fmtDate(x.entryDate)} · ${x.currency==='EUR'?'Evri':'Dinari'}${x.note?' · '+safe(x.note):''}</p></div><div class="amount">${x.currency==='EUR'?money(x.amount):din(x.amount)}</div></div>${x.currency==='RSD'?`<p>Kurs: ${Number(x.rate).toLocaleString('sr-RS')} RSD/€ · Protivvrednost: ${money(convert(x))}</p>`:''}<div class="tripActions"><button class="edit" onclick="editLedger(${x.id})">Izmeni</button><button class="delete" onclick="deleteLedger(${x.id})">Obriši</button></div></article>`).join(''):'<div class="empty">Još nema evidentiranih uplata ili odbitaka.</div>';
}
async function refresh(){trips=(await getAll(TRIPS)).sort((a,b)=>(b.startDate||'').localeCompare(a.startDate||''));ledger=await getAll(LEDGER);render()}
$('search').addEventListener('input',render);
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
$('backup').onclick=async()=>{const data={trips,ledger};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});download(blob,'moje-ture-backup.json')};
$('exportCsv').onclick=()=>{const rows=[['Putni nalog','Vrsta','Polazak','Povratak','Relacija','Broj dana','Zarada EUR'],...trips.map(t=>[t.orderNo,t.payType,t.startDate,t.endDate,t.route,daysBetween(t.startDate,t.endDate),t.gross??tripGross(t)])];const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'moje-ture.csv')};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());const oldArray=Array.isArray(d)?d:d.trips;if(!Array.isArray(oldArray))throw Error();if(!confirm('Uvoz rezervne kopije će zameniti postojeće ture i evidenciju uplata. Nastaviti?'))return;let tx=db.transaction([TRIPS,LEDGER],'readwrite');const ts=tx.objectStore(TRIPS),ls=tx.objectStore(LEDGER);ts.clear();ls.clear();oldArray.forEach(x=>{const c={...x};delete c.id;ts.add(c)});(d.ledger||[]).forEach(x=>{const c={...x};delete c.id;ls.add(c)});await txDone(tx);await refresh();toast('Rezervna kopija uvezena.')}catch(err){toast('Neispravna rezervna kopija.')}finally{e.target.value=''}};
(async()=>{try{db=await openDB();await refresh();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}catch(e){toast('Baza podataka nije dostupna.');console.error(e)}})();
