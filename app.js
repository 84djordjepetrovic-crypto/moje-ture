const $=id=>document.getElementById(id);
const DB_NAME='MojeTureDB', STORE='trips', DB_VERSION=1;
let db, trips=[];
const num=id=>Number($(id).value||0);
const money=n=>Number(n||0).toLocaleString('sr-RS',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const din=n=>Number(n||0).toLocaleString('sr-RS',{maximumFractionDigits:0})+' RSD';
function toast(s){const el=$('toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE)){const st=d.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});st.createIndex('startDate','startDate')}};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function txDone(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
async function allTrips(){const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).getAll();const result=await new Promise((res,rej)=>{req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)});return result.sort((a,b)=>(b.startDate+b.startTime).localeCompare(a.startDate+a.startTime))}
async function saveTrip(item){const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(item);await txDone(tx)}
async function deleteTrip(id){const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(Number(id));await txDone(tx)}
function daysBetween(a,b){if(!a||!b)return 0;const x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return y<x?0:Math.round((y-x)/86400000)+1}
function type(){return document.querySelector('input[name="payType"]:checked').value}
function calc(data){
 const days=daysBetween(data.startDate,data.endDate);
 const gross=data.payType==='dnevnica'?Number(data.dailyRate||0)*days:Number(data.amount||0);
 const fx=Number(data.fxRate||0);
 const paidEUR=Number(data.paidEUR||0), paidRSD=Number(data.paidRSD||0);
 const debtEUR=Number(data.debtEUR||0), debtRSD=Number(data.debtRSD||0);
 const costEUR=Number(data.costEUR||0), costRSD=Number(data.costRSD||0);
 const dinars=paidRSD+debtRSD+costRSD;
 const validRate=dinars===0||fx>0;
 const paid=paidEUR+(fx>0?paidRSD/fx:0);
 const deductions=debtEUR+costEUR+(fx>0?(debtRSD+costRSD)/fx:0);
 return {days,gross,paid,deductions,balance:gross-paid-deductions,validRate,fx};
}
function formData(){
 return {orderNo:$('orderNo').value.trim(),payType:type(),startDate:$('startDate').value,startTime:$('startTime').value||'00:00',endDate:$('endDate').value,endTime:$('endTime').value||'00:00',amount:num('amount'),dailyRate:num('dailyRate'),paidEUR:num('paidEUR'),paidRSD:num('paidRSD'),debtEUR:num('debtEUR'),debtRSD:num('debtRSD'),costEUR:num('costEUR'),costRSD:num('costRSD'),fxRate:num('fxRate'),route:$('route').value.trim(),note:$('note').value.trim()};
}
function currentForm(){
 const d=formData(),c=calc(d);
 $('days').textContent=c.days||'—';$('gross').textContent=c.days?money(c.gross):'—';
 $('balance').textContent=c.days&&c.validRate?money(c.balance):'Unesi kurs';
 const parts=[`Zarada: ${money(c.gross)}`,`Uplate: ${money(c.paidEUR)}${d.paidRSD?` + ${din(d.paidRSD)}${c.fx?` (${money(d.paidRSD/c.fx)})`:''}`:''}`,`Odbici: ${money(c.deductions)}`];
 $('liveBreakdown').textContent=parts.join('  ·  ')+(c.validRate?'': '  ·  Potreban je kurs za dinarske stavke.');
}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){if(!s)return '';const [y,m,d]=s.split('-');return `${d}.${m}.${y}.`}
function updateTypeUI(){const daily=type()==='dnevnica';$('dailyFields').classList.toggle('hidden',!daily);$('krugFields').classList.toggle('hidden',daily);currentForm()}
document.querySelectorAll('input[name="payType"]').forEach(x=>x.addEventListener('change',updateTypeUI));
['startDate','endDate','amount','dailyRate','paidEUR','paidRSD','debtEUR','debtRSD','costEUR','costRSD','fxRate'].forEach(id=>$(id).addEventListener('input',currentForm));
function resetForm(){
 $('tripForm').reset();$('editId').value='';['paidEUR','paidRSD','debtEUR','debtRSD','costEUR','costRSD'].forEach(id=>$(id).value='0');
 $('startTime').value='00:00';$('endTime').value='00:00';$('formTitle').textContent='Novi obračun';$('saveBtn').textContent='Sačuvaj obračun';$('cancelEdit').classList.add('hidden');
 document.querySelector('input[name="payType"][value="krug"]').checked=true;updateTypeUI();
}
$('tripForm').addEventListener('submit',async e=>{
 e.preventDefault();const d=formData(),c=calc(d);
 if(!c.days){toast('Proveri datume povratka.');return}
 if(!(c.gross>0)){toast('Unesi iznos kruga ili dnevnicu.');return}
 if(!c.validRate){toast('Unesi kurs RSD za 1 € zbog dinarskih stavki.');return}
 const amounts=['amount','dailyRate','paidEUR','paidRSD','debtEUR','debtRSD','costEUR','costRSD','fxRate'];
 if(amounts.some(id=>num(id)<0)){toast('Iznosi ne mogu biti negativni.');return}
 const id=$('editId').value?Number($('editId').value):undefined;
 const item={...(id?{id}:{}),...d,days:c.days,gross:c.gross,updatedAt:new Date().toISOString()};
 try{await saveTrip(item);await refresh();resetForm();toast(id?'Obračun je izmenjen.':'Obračun je sačuvan.')}catch(err){toast('Greška pri čuvanju.');console.error(err)}
});
$('cancelEdit').onclick=resetForm;
async function editTrip(id){
 const t=trips.find(x=>x.id===Number(id));if(!t)return;
 $('editId').value=t.id;$('orderNo').value=t.orderNo||'';
 document.querySelector(`input[name="payType"][value="${t.payType||'krug'}"]`).checked=true;
 $('startDate').value=t.startDate;$('startTime').value=t.startTime||'00:00';$('endDate').value=t.endDate;$('endTime').value=t.endTime||'00:00';
 $('amount').value=t.amount??t.gross??0;$('dailyRate').value=t.dailyRate||'';
 ['paidEUR','paidRSD','debtEUR','debtRSD','costEUR','costRSD','fxRate'].forEach(id=>$(id).value=t[id]??0);
 $('route').value=t.route||'';$('note').value=t.note||'';
 $('formTitle').textContent='Izmeni obračun';$('saveBtn').textContent='Sačuvaj izmene';$('cancelEdit').classList.remove('hidden');updateTypeUI();window.scrollTo({top:0,behavior:'smooth'});
}
async function removeTrip(id){if(!confirm('Obrisati ovaj obračun?'))return;await deleteTrip(id);await refresh();toast('Obračun je obrisan.')}
function legacyNormalize(t){
 // Starije ture ostaju vidljive i mogu da se uređuju bez gubitka iznosa.
 return {...t,payType:t.payType||'krug',gross:Number(t.gross??t.amount??0),paidEUR:Number(t.paidEUR||0),paidRSD:Number(t.paidRSD||0),debtEUR:Number(t.debtEUR||0),debtRSD:Number(t.debtRSD||0),costEUR:Number(t.costEUR??t.expenses??0),costRSD:Number(t.costRSD||0),fxRate:Number(t.fxRate||0)};
}
function render(){
 const normalized=trips.map(legacyNormalize);
 const totalDays=normalized.reduce((s,t)=>s+Number(t.days||daysBetween(t.startDate,t.endDate)),0);
 const totalPay=normalized.reduce((s,t)=>s+Number(t.gross||0),0);
 const totalBalance=normalized.reduce((s,t)=>{const c=calc({...t,startDate:t.startDate,endDate:t.endDate});return s+(c.validRate?c.balance:0)},0);
 $('count').textContent=normalized.length;$('tripCount').textContent=normalized.length;$('totalDays').textContent=totalDays;$('totalPay').textContent=money(totalPay);$('totalBalance').textContent=money(totalBalance);
 const q=$('search').value.toLocaleLowerCase('sr');
 const shown=normalized.filter(t=>(String(t.orderNo||'')+' '+String(t.route||'')+' '+String(t.note||'')).toLocaleLowerCase('sr').includes(q));
 $('history').innerHTML=shown.length?shown.map(t=>{
  const c=calc({...t,startDate:t.startDate,endDate:t.endDate});
  const typeLabel=t.payType==='dnevnica'?'Dnevnica':'Krug';
  const payLabel=t.payType==='dnevnica'?`${money(t.dailyRate||0)} po danu`:`${money(t.gross)}`;
  const order=t.orderNo?` · Nalog: ${safe(t.orderNo)}`:'';
  const balance=c.validRate?money(c.balance):'Nedostaje kurs';
  return `<article class="trip"><div class="triptop"><div><strong>${safe(t.route||'Tura')} · ${typeLabel}</strong><p>${fmtDate(t.startDate)} ${safe(t.startTime||'')} – ${fmtDate(t.endDate)} ${safe(t.endTime||'')} · ${c.days} dana${order}</p></div><div class="amount">${money(c.gross)}</div></div><p>${payLabel} · Uplaćeno: ${money(t.paidEUR||0)}${t.paidRSD?` + ${din(t.paidRSD)}`:''}</p><p>Zaduženja: ${money(t.debtEUR||0)}${t.debtRSD?` + ${din(t.debtRSD)}`:''} · Troškovi: ${money(t.costEUR||0)}${t.costRSD?` + ${din(t.costRSD)}`:''}</p><p class="balanceLine">Preostalo za isplatu: <b>${balance}</b></p>${t.note?`<p>${safe(t.note)}</p>`:''}<div class="tripActions"><button class="edit" onclick="editTrip(${t.id})">Izmeni</button><button class="delete" onclick="removeTrip(${t.id})">Obriši</button></div></article>`;
 }).join(''):'<div class="empty">Nema pronađenih obračuna.</div>';
}
async function refresh(){trips=await allTrips();render()}
$('search').addEventListener('input',render);
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
$('backup').onclick=()=>download(new Blob([JSON.stringify(trips,null,2)],{type:'application/json'}),'moje-ture-backup.json');
$('exportCsv').onclick=()=>{
 const headers=['Broj putnog naloga','Vrsta','Polazak datum','Polazak vreme','Povratak datum','Povratak vreme','Relacija','Zarada EUR','Dnevnica EUR','Uplata EUR','Uplata RSD','Zaduzenje EUR','Zaduzenje RSD','Troskovi EUR','Troskovi RSD','Kurs RSD za EUR','Preostalo EUR','Napomena'];
 const rows=[headers,...trips.map(raw=>{const t=legacyNormalize(raw),c=calc({...t,startDate:t.startDate,endDate:t.endDate});return [t.orderNo,t.payType,t.startDate,t.startTime,t.endDate,t.endTime,t.route,c.gross,t.dailyRate,t.paidEUR,t.paidRSD,t.debtEUR,t.debtRSD,t.costEUR,t.costRSD,t.fxRate,c.validRate?c.balance:'',t.note]})];
 const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'moje-ture-obracun.csv');
};
$('importFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const data=JSON.parse(await f.text());if(!Array.isArray(data)||!data.every(t=>t.startDate&&t.endDate&&(Number(t.amount)>0||Number(t.gross)>0||Number(t.dailyRate)>0)))throw Error('bad');
 if(!confirm('Uvoz će zameniti postojeću evidenciju. Nastaviti?'))return;
 const tx=db.transaction(STORE,'readwrite'),st=tx.objectStore(STORE);st.clear();for(const t of data){const copy={...t};delete copy.id;st.add(copy)}await txDone(tx);await refresh();toast('Rezervna kopija je uvezena.');
 }catch(err){toast('Fajl nije ispravna rezervna kopija.')}finally{e.target.value=''}
};
(async()=>{try{if(!('indexedDB'in window))throw Error('IndexedDB nije dostupan');db=await openDB();await refresh();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}catch(e){toast('Baza podataka nije dostupna u ovom pregledaču.');console.error(e)}})();
