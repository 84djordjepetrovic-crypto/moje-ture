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
async function put(store,item){const tx=db.transaction(store,'readwrite');const req=tx.objectStore(store).put(item);const key=await new Promise((res,rej)=>{req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)});await txDone(tx);return key}
async function del(store,id){const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(Number(id));await txDone(tx)}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){if(!s)return '';const [y,m,d]=s.split('-');return `${d}.${m}.${y}.`}
function daysBetween(a,b){if(!a||!b)return 0;const x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return y<x?0:Math.round((y-x)/86400000)+1}
function payType(){return 'krug'}
let pricingSource='amount';
function tripData(){return {orderNo:$('orderNo').value.trim(),payType:payType(),startDate:$('startDate').value,startTime:$('startTime').value||'00:00',endDate:$('endDate').value,endTime:$('endTime').value||'00:00',amount:n('amount'),dailyRate:n('dailyRate'),route:$('route').value.trim(),note:$('note').value.trim()}}
function tripGross(t){return Number(t.amount||0)}
function syncTripAmounts(source){const days=daysBetween($('startDate').value,$('endDate').value);if(days>0){if(source==='amount'){const amount=Number($('amount').value||0);$('dailyRate').value=amount>0?(amount/days).toFixed(2):'';pricingSource='amount'}else if(source==='dailyRate'){const rate=Number($('dailyRate').value||0);$('amount').value=rate>0?(rate*days).toFixed(2):'';pricingSource='dailyRate'}else if(pricingSource==='dailyRate'){const rate=Number($('dailyRate').value||0);$('amount').value=rate>0?(rate*days).toFixed(2):''}else{const amount=Number($('amount').value||0);$('dailyRate').value=amount>0?(amount/days).toFixed(2):''}}updateTripPreview()}
function updateTripPreview(){const d=tripData(),days=daysBetween(d.startDate,d.endDate);$('days').textContent=days||'—';$('gross').textContent=days&&Number(d.amount)>0?money(d.amount):'—'}
function updateType(){updateTripPreview()}
['startDate','endDate'].forEach(id=>$(id).addEventListener('change',()=>syncTripAmounts('dates')));
$('amount').addEventListener('input',()=>syncTripAmounts('amount'));
$('dailyRate').addEventListener('input',()=>syncTripAmounts('dailyRate'));
function activateView(id){const target=$(id);if(!target)return;document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));window.scrollTo({top:0,behavior:'smooth'});currentView=id}
let currentView='homeView';
let viewStack=['homeView'];
if(!history.state?.appView){history.replaceState({appView:true,view:'homeView',step:'main'},'','#homeView')}
function showView(id,opts={}){
  if(!$(id))return;
  if(id!==currentView){viewStack.push(id)}
  activateView(id);
  if(!opts.fromPop){history.pushState({appView:true,view:id,step:'main'},'',`#${id}`)}
}
function navigateBack(){
  if(viewStack.length>1){
    viewStack.pop();
    const previous=viewStack[viewStack.length-1]||'homeView';
    activateView(previous);
    history.replaceState({appView:true,view:previous,step:'main'},'',`#${previous}`);
    return;
  }
  if(currentView!=='homeView'){activateView('homeView');viewStack=['homeView'];history.replaceState({appView:true,view:'homeView',step:'main'},'','#homeView')}
}
function goHome(){resetTrip();resetSettlement();resetSalary();viewStack=['homeView'];activateView('homeView');history.replaceState({appView:true,view:'homeView',step:'main'},'','#homeView')}
window.addEventListener('popstate',e=>{
  const state=e.state;
  if(state?.appView&&$(state.view)){
    const idx=viewStack.lastIndexOf(state.view);
    viewStack=idx>=0?viewStack.slice(0,idx+1):[state.view];
    if(viewStack.length===0)viewStack=['homeView'];
    activateView(state.view);
    if(state.view==='tripView'&&state.step!=='settlement'){
      $('tripSettlementStep').classList.add('hidden');
      $('continueToSettlement').classList.remove('hidden');
    }
    return;
  }
  if(currentView!=='homeView'){
    viewStack=['homeView'];activateView('homeView');history.replaceState({appView:true,view:'homeView',step:'main'},'','#homeView');
  }
});
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',navigateBack));
document.querySelectorAll('[data-finance-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.finance-tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.finance-panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.financeTab));}));

function validateTrip(){const d=tripData(),days=daysBetween(d.startDate,d.endDate),gross=tripGross(d);if(!days||!gross||gross<0){toast('Proveri datume i iznos ture.');return false}return true}
$('continueToSettlement').onclick=()=>{if(!validateTrip())return;$('tripSettlementStep').classList.remove('hidden');$('continueToSettlement').classList.add('hidden');history.pushState({appView:true,view:'tripView',step:'settlement'},'','#trip-settlement');$('tripSettlementStep').scrollIntoView({behavior:'smooth',block:'start'})};
$('backToTrip').onclick=()=>{if(history.state?.step==='settlement'){history.back();return;}$('tripSettlementStep').classList.add('hidden');$('continueToSettlement').classList.remove('hidden');$('tripView').scrollIntoView({behavior:'smooth'})};
function tripSettlementValues(){const rate=Number($('tripSettlementRate').value||0),eur=Number($('tripReceivedEUR').value||0)-Number($('tripSpentEUR').value||0),rsd=Number($('tripReceivedRSD').value||0)-Number($('tripSpentRSD').value||0),net=eur+(rate>0?rsd/rate:0);$('tripRemainderEUR').textContent=money(eur);$('tripRemainderRSD').textContent=din(rsd);$('tripRemainderTotal').textContent=money(net);return {eur,rsd,net,rate}}
['tripReceivedEUR','tripReceivedRSD','tripSpentEUR','tripSpentRSD','tripSettlementRate'].forEach(id=>$(id).addEventListener('input',tripSettlementValues));
$('saveCompleteTrip').onclick=async()=>{if(!validateTrip())return;const d=tripData(),days=daysBetween(d.startDate,d.endDate),gross=tripGross(d),oldId=$('editId').value?Number($('editId').value):undefined,sv=tripSettlementValues(),hasSettlement=Number($('tripReceivedEUR').value||0)+Number($('tripReceivedRSD').value||0)+Number($('tripSpentEUR').value||0)+Number($('tripSpentRSD').value||0)>0;if(hasSettlement&&sv.rate<=0){toast('Unesi kurs za obračun zaduženja.');return}const tripId=await put(TRIPS,{...(oldId?{id:oldId}:{}),...d,days,gross});const prior=ledger.find(x=>x.entryType==='obracun'&&Number(x.tripId)===Number(tripId));if(hasSettlement){await put(LEDGER,{...(prior?{id:prior.id}:{}),entryType:'obracun',tripId,orderNo:d.orderNo,entryDate:$('tripSettlementDate').value||d.endDate,receivedEUR:Number($('tripReceivedEUR').value||0),receivedRSD:Number($('tripReceivedRSD').value||0),spentEUR:Number($('tripSpentEUR').value||0),spentRSD:Number($('tripSpentRSD').value||0),rate:sv.rate,note:$('tripSettlementNote').value.trim()||('Putni nalog '+(d.orderNo||'')),remainderEUR:sv.eur,remainderRSD:sv.rsd,netEUR:sv.net})}else if(prior){await del(LEDGER,prior.id)}await refresh();resetTrip();showView('historyView');toast(oldId?'Tura i zaduženje izmenjeni.':'Tura i zaduženje sačuvani.')};
function resetTrip(){$('tripForm').reset();$('editId').value='';$('startTime').value='00:00';$('endTime').value='00:00';$('formTitle').textContent='Nova tura';$('cancelEdit').classList.add('hidden');$('tripSettlementStep').classList.add('hidden');$('continueToSettlement').classList.remove('hidden');pricingSource='amount';updateType();tripSettlementValues()}
$('cancelEdit').onclick=resetTrip;
function resetTripSettlementFields(){['tripSettlementDate','tripReceivedEUR','tripReceivedRSD','tripSpentEUR','tripSpentRSD','tripSettlementRate','tripSettlementNote'].forEach(id=>$(id).value='');tripSettlementValues()}
function editTrip(id){const t=trips.find(x=>x.id===Number(id));if(!t)return;$('editId').value=t.id;$('orderNo').value=t.orderNo||'';['startDate','startTime','endDate','endTime','amount','dailyRate','route','note'].forEach(k=>$(k).value=t[k]??'');pricingSource=(t.payType==='dnevnica'?'dailyRate':'amount');$('formTitle').textContent='Izmena ture';$('cancelEdit').classList.remove('hidden');const linked=ledger.find(x=>x.entryType==='obracun'&&Number(x.tripId)===Number(t.id));if(linked){$('tripSettlementDate').value=linked.entryDate||'';$('tripReceivedEUR').value=linked.receivedEUR||'';$('tripReceivedRSD').value=linked.receivedRSD||'';$('tripSpentEUR').value=linked.spentEUR||'';$('tripSpentRSD').value=linked.spentRSD||'';$('tripSettlementRate').value=linked.rate||'';$('tripSettlementNote').value=linked.note||'';$('tripSettlementStep').classList.remove('hidden');$('continueToSettlement').classList.add('hidden');tripSettlementValues()}else{resetTripSettlementFields()}updateType();syncTripAmounts('dates');showView('tripView')}
async function deleteTrip(id){if(!confirm('Obrisati ovu turu i njen povezani obračun zaduženja/razduženja?'))return;const linked=ledger.filter(x=>x.entryType==='obracun'&&Number(x.tripId)===Number(id));for(const item of linked)await del(LEDGER,item.id);await del(TRIPS,id);await refresh();toast('Tura i povezani obračun obrisani.')}
function salaryData(){return {salaryType:$('salaryType').value,entryDate:$('salaryDate').value,currency:$('salaryCurrency').value,amount:n('salaryAmount'),note:$('salaryNote').value.trim(),rate:n('salaryRate')}}
$('salaryForm').addEventListener('submit',async e=>{e.preventDefault();const d=salaryData();if(!d.entryDate||d.amount<=0){toast('Unesi datum i iznos uplate.');return}if(d.currency==='RSD'&&d.rate<=0){toast('Za dinarsku uplatu unesi kurs RSD za 1 €.');return}const id=$('salaryId').value?Number($('salaryId').value):undefined;await put(LEDGER,{...(id?{id}:{}),entryType:'uplata',...d});await refresh();resetSalary();toast(id?'Uplata izmenjena.':'Uplata sačuvana.')});
$('salaryCurrency').onchange=()=>{$('salaryRate').required=$('salaryCurrency').value==='RSD'};
function resetSalary(){$('salaryForm').reset();$('salaryId').value='';$('salaryCurrency').value='RSD';$('salaryRate').required=true;$('saveSalaryBtn').textContent='Sačuvaj uplatu';$('cancelSalaryEdit').classList.add('hidden')}
$('cancelSalaryEdit').onclick=resetSalary;
async function deleteLedger(id){const item=ledger.find(x=>x.id===Number(id));if(!item||item.entryType!=='uplata')return;if(!confirm('Obrisati ovu evidentiranu uplatu plate?'))return;await del(LEDGER,id);await refresh();if(Number($('salaryId').value)===Number(id))resetSalary();toast('Uplata obrisana.')}
function editSalary(id){const t=ledger.find(x=>x.id===Number(id));if(!t)return;$('salaryId').value=t.id;$('salaryType').value=t.salaryType||'ostalo';$('salaryDate').value=t.entryDate||'';$('salaryCurrency').value=t.currency||'EUR';$('salaryAmount').value=t.amount||'';$('salaryNote').value=t.note||'';$('salaryRate').value=t.rate||'';$('salaryRate').required=t.currency==='RSD';$('saveSalaryBtn').textContent='Sačuvaj izmene';$('cancelSalaryEdit').classList.remove('hidden');document.querySelector('[data-finance-tab="salaryPanel"]').click();$('salaryForm').scrollIntoView({behavior:'smooth'})}
function convert(item){return item.currency==='RSD'?Number(item.amount)/Number(item.rate):Number(item.amount)}
function deductionTotal(items){return items.reduce((s,x)=>s+convert(x),0)}
function render(){
 const earned=trips.reduce((s,t)=>s+Number(t.gross??tripGross(t)),0), salaries=ledger.filter(x=>x.entryType==='uplata');
 const paid=salaries.reduce((s,x)=>s+(x.currency==='RSD'?Number(x.amount)/Number(x.rate):Number(x.amount)),0);
 const settlements=ledger.filter(x=>x.entryType==='obracun');
 const settlementNet=settlements.reduce((s,x)=>s+Number(x.netEUR??((Number(x.receivedEUR||0)-Number(x.spentEUR||0))+(Number(x.receivedRSD||0)-Number(x.spentRSD||0))/Number(x.rate||1))),0);
 const old=ledger.filter(x=>['zaduzenje','trosak','razduzenje'].includes(x.entryType));
 const oldNet=old.reduce((s,x)=>s+(x.currency==='RSD'?Number(x.amount||0)/Number(x.rate||1):Number(x.amount||0))*(x.entryType==='razduzenje'?-1:1),0);
 const balance=earned-paid-settlementNet-oldNet;$('balance').textContent=money(balance);
 $('saldoDetails').innerHTML=[['Zarada od završenih tura',money(earned)],['Primljena plata',`− ${money(paid)}`],['Ostatak od zaduženja',`− ${money(settlementNet)}`],...(old.length?[['Ranije evidentirane stavke',`− ${money(oldNet)}`]]:[]),['Preostalo za uplatu',money(balance)]].map((r,i)=>`<div class="detail-row ${i===(old.length?4:3)?'total':''}"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');
 $('salaryCount').textContent=salaries.length;$('tripCount').textContent=trips.length;
 const q=$('search').value.toLocaleLowerCase('sr'), shown=trips.filter(t=>(`${t.orderNo||''} ${t.route||''} ${t.note||''}`).toLocaleLowerCase('sr').includes(q));
 $('history').innerHTML=shown.length?shown.map(t=>`<article class="trip"><div class="triptop"><div><strong>${safe(t.route||'Tura')} · ${t.payType==='dnevnica'?'Dnevnica':'Krug'}</strong><p>${fmtDate(t.startDate)} ${safe(t.startTime||'')} – ${fmtDate(t.endDate)} ${safe(t.endTime||'')} · ${daysBetween(t.startDate,t.endDate)} dana · ${money(t.dailyRate||0)}/dan · Nalog: ${safe(t.orderNo||'—')}</p><p>${ledger.some(x=>x.entryType==='obracun'&&Number(x.tripId)===Number(t.id))?'✓ Obračun zaduženja evidentiran':'Bez zaduženja'}</p></div><div class="amount">${money(t.gross??tripGross(t))}</div></div>${t.note?`<p>${safe(t.note)}</p>`:''}<div class="tripActions"><button class="edit" onclick="editTrip(${t.id})">Izmeni</button><button class="delete" onclick="deleteTrip(${t.id})">Obriši</button></div></article>`).join(''):'<div class="empty">Još nema sačuvanih tura.</div>';
 $('settlementHistory').innerHTML=settlements.slice().sort((a,b)=>b.entryDate.localeCompare(a.entryDate)).map(x=>{const re=Number(x.receivedEUR||0)-Number(x.spentEUR||0),rr=Number(x.receivedRSD||0)-Number(x.spentRSD||0),net=Number(x.netEUR??(re+rr/Number(x.rate||1)));return `<article class="trip"><div class="triptop"><div><strong>Razduženje · nalog ${safe(x.orderNo||'—')} · ${fmtDate(x.entryDate)}</strong><p>${safe(x.note||'Bez napomene')} · Kurs ${Number(x.rate).toLocaleString('sr-RS')}</p></div><div class="amount">${money(net)}</div></div><p>Primljeno: ${money(x.receivedEUR)} + ${din(x.receivedRSD)}</p><p>Potrošeno: ${money(x.spentEUR)} + ${din(x.spentRSD)}</p><p><strong>Ostatak od zaduženja:</strong> ${money(re)} + ${din(rr)}</p></article>`}).join('')||'<div class="empty">Još nema sačuvanih razduženja.</div>';
 $('salarySummary').innerHTML=[['Ukupno isplaćeno',money(paid)],['Uplate u RSD',din(salaries.filter(x=>x.currency==='RSD').reduce((s,x)=>s+Number(x.amount),0))],['Uplate u EUR',money(salaries.filter(x=>x.currency==='EUR').reduce((s,x)=>s+Number(x.amount),0))]].map(r=>`<div class="detail-row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');
 $('salaryHistory').innerHTML=salaries.slice().sort((a,b)=>b.entryDate.localeCompare(a.entryDate)).map(x=>`<article class="trip"><div class="triptop"><div><strong>${x.salaryType==='minimalac'?'Plata / minimalac':x.salaryType==='devizna'?'Devizna uplata':'Ostala uplata'}</strong><p>${fmtDate(x.entryDate)}${x.note?' · '+safe(x.note):''}</p></div><div class="amount">${x.currency==='EUR'?money(x.amount):din(x.amount)}</div></div>${x.currency==='RSD'?`<p>Kurs: ${Number(x.rate).toLocaleString('sr-RS')} RSD/€ · Protivvrednost: ${money(Number(x.amount)/Number(x.rate))}</p>`:''}<div class="tripActions"><button class="edit" onclick="editSalary(${x.id})">Izmeni</button><button class="delete" onclick="deleteLedger(${x.id})">Obriši</button></div></article>`).join('')||'<div class="empty">Još nema evidentiranih uplata plate.</div>';
 const totalDays=trips.reduce((s,t)=>s+daysBetween(t.startDate,t.endDate),0),average=totalDays?earned/totalDays:0;
 $('statBalance').textContent=money(balance);$('statEarned').textContent=money(earned);$('statPaid').textContent=money(paid);$('statDays').textContent=String(totalDays);$('statAverage').textContent=money(average);$('statTrips').textContent=String(trips.length);
 $('statsDetails').innerHTML=[['Ukupno obračunatih dnevnica',money(earned)],['Prosečna zarada po danu putovanja',money(average)],['Ukupan broj dana na putu',String(totalDays)],['Broj evidentiranih isplata',String(salaries.length)],['Ukupno zadržano od zaduženja',money(settlementNet)]].map(r=>`<div class="detail-row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');
}
async function refresh(){trips=(await getAll(TRIPS)).sort((a,b)=>(b.startDate||'').localeCompare(a.startDate||''));ledger=await getAll(LEDGER);render()}
$('search').addEventListener('input',render);
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
$('backup').onclick=async()=>{const data={trips,ledger};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});download(blob,'moje-ture-backup.json')};
$('exportCsv').onclick=()=>{const rows=[['Putni nalog','Vrsta','Polazak','Povratak','Relacija','Broj dana','Zarada EUR'],...trips.map(t=>[t.orderNo,t.payType,t.startDate,t.endDate,t.route,daysBetween(t.startDate,t.endDate),t.gross??tripGross(t)])];const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'moje-ture.csv')};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());const oldArray=Array.isArray(d)?d:d.trips;if(!Array.isArray(oldArray))throw Error();if(!confirm('Uvoz rezervne kopije će zameniti postojeće ture i evidenciju uplata. Nastaviti?'))return;let tx=db.transaction([TRIPS,LEDGER],'readwrite');const ts=tx.objectStore(TRIPS),ls=tx.objectStore(LEDGER);ts.clear();ls.clear();oldArray.forEach(x=>{const c={...x};delete c.id;ts.add(c)});(d.ledger||[]).forEach(x=>{const c={...x};delete c.id;ls.add(c)});await txDone(tx);await refresh();toast('Rezervna kopija uvezena.')}catch(err){toast('Neispravna rezervna kopija.')}finally{e.target.value=''}};
(async()=>{try{db=await openDB();$('salaryCurrency').value='RSD';$('salaryRate').required=true;await refresh();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}catch(e){toast('Baza podataka nije dostupna.');console.error(e)}})();
