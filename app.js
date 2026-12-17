const MON=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const BR=['Lamborghini','Ferrari','McLaren','Porsche','Rolls-Royce','Bentley','Mercedes-Benz','BMW','Audi','Land Rover','Lexus','Toyota'];
const SEC=[
['Data Mobil',[['model','Model / tipe'],['varian','Varian'],['warna','Warna'],['plat','No. polisi'],['rangka','No. rangka'],['mesin','No. mesin'],['km','Odometer (km)','number'],['tahun','Tahun pembuatan','number'],['trans','Transmisi','select',['AT','MT','CVT']],['bbm','Bahan bakar','select',['Bensin','Diesel','Hybrid','Listrik']]]],
['Finance',[['beli','Harga beli (Rp)','number'],['servis','Biaya reparasi (Rp)','number'],['jual','Harga jual (Rp)','number'],['bayar','Pembayaran','select',['Cash','Kredit','Tukar tambah']],['dp','DP (Rp)','number'],['cicil','Cicilan per bulan (Rp)','number'],['tenor','Tenor (bulan)','number'],['leasing','Leasing / bank']]],
['Pajak dan dokumen',[['pajak','Jatuh tempo pajak tahunan','date'],['npajak','Nominal pajak (Rp)','number'],['stnk','Jatuh tempo STNK 5 tahunan','date'],['pstatus','Status pajak','select',['Hidup','Mati']],['bpkb','Status BPKB','select',['Di showroom','Di leasing','Di pembeli']]]],
['Video kreator',[['kreator','Nama kreator'],['video','Link video','url']]],
['Owner sebelumnya',[['owner','Nama owner sebelumnya'],['ownerhp','No. HP owner sebelumnya'],['owneralamat','Alamat owner sebelumnya','textarea']]],
['Penjual unit ke GEMA MOTORCARS (check-in)',[['cin','Tanggal masuk','date'],['cfrom','Nama penjual unit'],['cphone','No. HP penjual'],['calamat','Alamat penjual','textarea']]],
['Pembeli di GEMA MOTORCARS (check-out)',[['cout','Tanggal keluar','date'],['buyer','Nama pembeli'],['phone','No. HP pembeli'],['alamat','Alamat pembeli','textarea']]]
];
const KEY='rg_cars_v1';
let cars=[],nav={y:null,m:null,b:null};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rp=n=>n?'Rp '+Number(n).toLocaleString('id-ID'):'-';
const sold=c=>!!(c.cout||c.buyer);
function load(){try{const r=localStorage.getItem(KEY);if(r)cars=JSON.parse(r)}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cars))}catch(e){toast('Penyimpanan browser tidak tersedia. Gunakan Ekspor.')}}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2200)}
function count(f){return cars.filter(f).length}
function crumb(){const p=[['Beranda',()=>nav={y:null,m:null,b:null}]];
 if(nav.y)p.push([nav.y,()=>nav={y:nav.y,m:null,b:null}]);
 if(nav.m)p.push([MON[nav.m-1],()=>nav={y:nav.y,m:nav.m,b:null}]);
 if(nav.b)p.push([nav.b,()=>{}]);
 window._c=p.map(x=>x[1]);
 return '<div class="crumb">'+p.map((x,i)=>(i?'<span>/</span>':'')+`<button data-c="${i}">${esc(x[0])}</button>`).join('')+'</div>'}
function colorOf(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return `hsl(${h} 55% 38%)`}
function render(){
 const a=$('#app');let h=crumb();
 if(!nav.y){
  const tot=cars.length,st=count(c=>!sold(c)),sd=tot-st;
  const soon=count(c=>!sold(c)&&c.pajak&&(new Date(c.pajak)-Date.now())/864e5<=30);
  h+=`<div class="hero"><h1>Data mobil<br>${esc(SET.nama||'GEMA MOTORCARS')}</h1><p class="sub">Pilih tahun untuk melihat atau mengisi data unit.</p></div>
  <div class="stats"><div><b>${tot}</b><span>Total unit</span></div><div><b>${st}</b><span>Di showroom</span></div><div><b>${sd}</b><span>Terjual</span></div><div><b>${soon}</b><span>Pajak jatuh tempo 30 hari</span></div></div>
  ${taxBox()}<input class="search" id="q" placeholder="Cari model, nomor polisi, atau nama pembeli" autocomplete="off"><div id="res"></div>
  <div class="grid g-year" id="years">`;
  for(let y=2026;y<=2030;y++){const n=count(c=>c.y===y);h+=`<button class="tile ${n?'has':''}" data-y="${y}"><span class="n">${y}</span><span class="c">${n?n+' unit':'Kosong'}</span></button>`}
  h+='</div>';
 }else if(!nav.m){
  h+=`<h1>${nav.y}</h1><p class="sub">Pilih bulan.</p><div class="grid g-mon">`;
  MON.forEach((M,i)=>{const n=count(c=>c.y===nav.y&&c.m===i+1);h+=`<button class="tile ${n?'has':''}" data-m="${i+1}"><span class="n" style="font-size:19px">${M}</span><span class="c">${n?n+' unit':'Kosong'}</span></button>`});
  h+='</div>';
 }else if(!nav.b){
  h+=`<h1>${MON[nav.m-1]} ${nav.y}</h1><p class="sub">Pilih merek mobil.</p><input class="search" id="bq" placeholder="Cari merek"><div class="grid g-brand" id="bg"></div>`;
 }else{
  const L=cars.filter(c=>c.y===nav.y&&c.m===nav.m&&c.b===nav.b);
  h+=`<div class="top"><div><h1>${esc(nav.b)}</h1><p class="sub" style="margin:0">${MON[nav.m-1]} ${nav.y} · ${L.length} unit</p></div><button class="btn pri" id="add">+ Tambah mobil</button></div>`;
  h+=L.length?'<div class="grid">'+L.map(carCard).join('')+'</div>':'<div class="empty">Belum ada data. Tekan Tambah mobil untuk mengisi unit pertama.</div>';
 }
 a.innerHTML=h;
 if(nav.m&&!nav.b)brands('');
 fx();
}
function carCard(c){
 const w=!sold(c)&&c.pajak&&(new Date(c.pajak)-Date.now())/864e5<=30;
 return `<button class="car" data-id="${c.id}"><h3>${c.fotos&&c.fotos[0]?`<img class="cth" src="${esc(c.fotos[0])}" alt="">`:''}${esc(c.b)} ${esc(c.model)} <small>${esc(c.varian||'')}</small></h3><span class="badge ${sold(c)?'s':''}">${sold(c)?'Terjual':'Di showroom'}</span><small>${esc(c.plat||'Tanpa plat')} · ${esc(c.warna||'-')} · ${c.km?Number(c.km).toLocaleString('id-ID')+' km':'-'}</small><small style="justify-self:end">${rp(c.jual)}</small>${sold(c)?`<small class="grid-span" style="grid-column:1/-1">Pembeli: ${esc(c.buyer||'-')}</small>`:''}${w?`<span class="warn">Pajak jatuh tempo ${esc(c.pajak)}</span>`:''}</button>`}
function brands(q){
 const g=$('#bg');if(!g)return;
 const AB=[...new Set([...BR,...cars.map(c=>c.b).filter(Boolean)])];g.innerHTML=AB.filter(b=>b.toLowerCase().includes(q.toLowerCase())).map((b,i)=>{const n=count(c=>c.y===nav.y&&c.m===nav.m&&c.b===b);return `<button style="--i:${i}" class="tile brand ${n?'has':''}" data-b="${esc(b)}"><i style="background:${colorOf(b)}">${esc(b[0])}</i><span><span class="n">${esc(b)}</span><br><span class="c">${n?n+' unit':'Kosong'}</span></span></button>`}).join('')+'<button class="tile brand" data-nb="1"><i style="background:var(--ac)">+</i><span><span class="n">Tambah merek</span><br><span class="c">Merek lain</span></span></button>'}
function openForm(c){
 const isNew=!c.id,snap0={...c};
 let h=`<h2>${isNew?'Tambah mobil':'Data mobil'}</h2><p class="sub" style="margin:0">${esc(nav.b)} · ${MON[nav.m-1]} ${nav.y}</p>${c.by?`<p class="sub" style="margin:4px 0 0;font-size:13px">Terakhir diubah oleh ${esc(c.by)}, ${new Date(c.at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</p>`:''}<div id="f">`;
 SEC.forEach(([t,fs],si)=>{h+=`<fieldset style="--i:${si}"><legend>${t}${FIN.includes(t)&&!canFin()?' (hanya Finance yang bisa mengubah)':''}</legend>`;fs.forEach(([k,l,ty,op])=>{const v=c[k]??'',dz=FIN.includes(t)&&!canFin()?' disabled':'';
  h+=`<label>${l}`+(ty==='select'?`<select name="${k}"${dz}><option value="">-</option>${op.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:ty==='textarea'?`<textarea name="${k}"${dz} rows="2">${esc(v)}</textarea>`:`<input name="${k}"${dz} type="${ty||'text'}" value="${esc(v)}" ${ty==='number'?'inputmode="numeric"':''}>`)+'</label>'});h+='</fieldset>'});
 h+=`<fieldset style="--i:8"><legend>Foto unit (maks 4)</legend><div class="ph" id="ph"></div></fieldset><fieldset style="--i:9"><legend>Dokumen: STNK, BPKB (maks 2)</legend><div class="ph" id="pd"></div></fieldset></div><div class="act">${isNew||!ADMIN?'':'<button class="btn del" id="del">Hapus</button>'}<span class="sp"></span><button class="btn" id="cancel">Batal</button><button class="btn pri" id="save">Simpan</button></div>`;
 $('#sheet').innerHTML=h;$('#modal').classList.add('on');
 $('#cancel').onclick=closeM;phInit(c);
 $('#save').onclick=()=>{const o=isNew?{id:'c'+Date.now()+Math.random().toString(36).slice(2,6),y:nav.y,m:nav.m,b:nav.b}:c;
  $('#f').querySelectorAll('[name]:not(:disabled)').forEach(e=>{o[e.name]=e.type==='number'&&e.value!==''?Number(e.value):e.value});
  if(!o.model){toast('Isi model mobil dulu');return}
  if(o.plat&&cars.some(x=>x.id!==o.id&&(x.plat||'').replace(/\s/g,'').toLowerCase()===o.plat.replace(/\s/g,'').toLowerCase())){toast('Nomor polisi sudah dipakai unit lain');return}o.fotos=W.fotos;o.dokumen=W.dokumen;if(JSON.stringify(o).length>245000){toast('Foto terlalu besar. Kurangi jumlah foto.');return}o.by=ME?ME.u:'';o.at=Date.now();const ch=Object.keys(o).filter(k=>!['by','at','id','y','m','b'].includes(k)&&String(snap0[k]??'')!==String(o[k]??'')).map(k=>LB[k]||k);log((isNew?'Menambah ':'Mengubah ')+o.b+' '+o.model+(isNew?'':' ('+(ch.join(', ')||'tanpa perubahan')+')'));if(isNew)cars.push(o);persist(o);closeM();render();toast('Tersimpan')};
 if(!isNew&&ADMIN)$('#del').onclick=()=>{if($('#del').dataset.s){log('Menghapus '+c.b+' '+c.model);cars=cars.filter(x=>x.id!==c.id);unpersist(c.id);closeM();render();toast('Terhapus')}else{$('#del').dataset.s=1;$('#del').textContent='Tekan lagi untuk menghapus'}};
 if(!isNew&&c.video)$('#sheet').querySelector('[name=video]').insertAdjacentHTML('afterend',`<a href="${esc(c.video)}" target="_blank" rel="noopener" style="color:var(--ac);font-size:13px">Buka video</a>`);
}
let dir='f',busy=0;
function pick(t,f){if(busy)return;busy=1;t.classList.add('sel');t.parentNode.querySelectorAll('.tile').forEach(e=>{if(e!==t)e.classList.add('out')});setTimeout(()=>{dir='f';f();busy=0;render()},300)}
function fx(){const a=$('#app');a.classList.remove('vf','vb','still');void a.offsetWidth;if(dir==='n'){a.classList.add('still');dir='f'}else a.classList.add(dir==='b'?'vb':'vf');
 a.querySelectorAll('.tile:not(.brand),.car,.stats div,.empty,.search').forEach((e,i)=>e.style.setProperty('--i',i));
 a.querySelectorAll('.stats b').forEach(b=>{const n=+b.textContent;if(!n||a.classList.contains('still'))return;const t0=performance.now();(function s(t){const p=Math.min((t-t0)/800,1);b.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(s)})(t0)})}
function closeM(){$('#modal').classList.remove('on')} function addBrand(){if(!ADMIN)return toast('Hanya Admin yang bisa menambah merek');let n=(prompt('Nama merek baru:')||'').trim();if(!n)return;n=n[0].toUpperCase()+n.slice(1);if(BR.some(b=>b.toLowerCase()===n.toLowerCase()))return toast('Merek sudah ada');SET={...SET,brands:[...(SET.brands||[]),n]};saveSet();applySet();log('Menambah merek '+n);toast('Merek '+n+' ditambahkan')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeM()});
$('#app').addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.c!==undefined){dir='b';window._c[+t.dataset.c]();render();return}
 if(t.dataset.y){pick(t,()=>{nav.y=+t.dataset.y})}
 else if(t.dataset.m){pick(t,()=>{nav.m=+t.dataset.m})}
 else if(t.dataset.b){pick(t,()=>{nav.b=t.dataset.b})}
 else if(t.dataset.nb)addBrand(); else if(t.id==='add')openForm({});
 else if(t.dataset.id){const c=cars.find(x=>x.id===t.dataset.id);if(!c)return;if(!nav.b){nav={y:c.y,m:c.m,b:c.b}}openForm(c)}
});
$('#app').addEventListener('input',e=>{
 if(e.target.id==='bq')brands(e.target.value);
 if(e.target.id==='q'){const q=e.target.value.toLowerCase().trim(),r=$('#res');
  if(!q){r.innerHTML='';return}
  const L=cars.filter(c=>[c.model,c.plat,c.buyer,c.b,c.varian].join(' ').toLowerCase().includes(q));
  r.innerHTML=(L.length?'<div class="grid" style="margin-bottom:20px">'+L.map(carCard).join('')+'</div>':'<div class="empty" style="margin-bottom:20px">Tidak ada hasil.</div>')}
});
$('#enter').onclick=()=>$('#splash').classList.add('off');
$('#exp').onclick=()=>{const b=new Blob([JSON.stringify(cars,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gema-motorcars-data.json';a.click()};
$('#imp').onclick=()=>$('#file').click();
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;cars=d;if(DB)d.forEach(x=>x&&x.id&&DB.doc(x.id).set(x));else save();render();toast('Data diimpor')}catch(x){toast('File tidak valid')}};r.readAsText(f)};
$('#home').onclick=()=>{closeM();dir='b';nav={y:null,m:null,b:null};render();const s=$('#splash');s.querySelectorAll('img,p,.go').forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation=''});s.classList.remove('off')};
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tile,.car,.btn,.go');if(!t)return;const r=t.getBoundingClientRect(),s=document.createElement('span');s.className='rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';t.appendChild(s);setTimeout(()=>s.remove(),650)});
let ALLOW=null,AL=[],DB=null,C=null,ADMIN=true,SET={},ME=null,USERS=null,LOGS=null,USR=[],LG=[];const BR0=BR.slice();
const OWNER='fajrinalfarel@gmail.com',RL={baru:'Menunggu akses',dev:'Developer',admin:'Admin',finance:'Finance',staf:'Staf'},LB={fotos:'Foto',dokumen:'Dokumen'},FIN=['Finance','Pajak dan dokumen'],canFin=()=>!!ME&&ME.role==='finance';SEC.forEach(s=>s[1].forEach(f=>LB[f[0]]=f[1]));
const ukey=u=>String(u).toLowerCase().replace(/[^a-z0-9_.-]/g,''),rnd=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join(''),gm=t=>{$('#gm').textContent=t};
async function H(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function av(m,s){const st=`width:${s}px;height:${s}px;font-size:${s*.42}px`;return m&&typeof m.foto==='string'&&/^(data:image\/|https:\/\/)/.test(m.foto)?`<img class="av" style="${st}" src="${esc(m.foto)}" alt="" referrerpolicy="no-referrer">`:`<span class="av" style="${st};background:${colorOf(m?(m.name||m.u||'?'):'?')}">${esc(((m&&(m.name||m.u))||'?')[0].toUpperCase())}</span>`}
let W={fotos:[],dokumen:[]};
function shrink(f,mx,q){return new Promise(r=>{const im=new Image();im.onload=()=>{const k=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',q))};im.src=URL.createObjectURL(f)})}
function phInit(c){W={fotos:[...(c.fotos||[])],dokumen:[...(c.dokumen||[])]};phDraw()}
function phDraw(){[['fotos','#ph',4,560,.65],['dokumen','#pd',2,720,.6]].forEach(([k,sel,mx,px,q])=>{const e=$(sel);if(!e)return;
 e.innerHTML=W[k].map((s,i)=>`<div class="th"><img src="${esc(s)}" data-lb="1" alt=""><button data-rm="${i}" aria-label="Hapus">&times;</button></div>`).join('')+(W[k].length<mx?`<label class="th add">+<input type="file" accept="image/*" hidden data-up="1"></label>`:'');
 e.querySelectorAll('[data-up]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(f){W[k].push(await shrink(f,px,q));phDraw()}});
 e.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{W[k].splice(+b.dataset.rm,1);phDraw()});
 e.querySelectorAll('[data-lb]').forEach(m=>m.onclick=()=>{$('#lb').innerHTML=`<img src="${esc(m.src)}" alt="">`;$('#lb').classList.add('on')})})}
function taxBox(){const L=cars.filter(c=>!sold(c)&&c.pajak).map(c=>({c,d:Math.ceil((new Date(c.pajak)-Date.now())/864e5)})).filter(x=>x.d<=60).sort((a,b)=>a.d-b.d).slice(0,6);if(!L.length)return '';return `<div class="tax"><b>Pajak segera jatuh tempo</b>${L.map(x=>`<button data-id="${x.c.id}"><span>${esc(x.c.b)} ${esc(x.c.model)} ${esc(x.c.plat||'')}</span><em class="${x.d<0?'late':''}">${x.d<0?'Telat '+(-x.d)+' hari':x.d+' hari lagi'}</em></button>`).join('')}</div>`}
function openReport(){const ys=[...new Set(cars.map(c=>c.y))].sort((a,b)=>b-a);let yr=ys[0]||new Date().getFullYear();
 const draw=()=>{const L=cars.filter(c=>c.y===yr),S=L.filter(sold),n=v=>Number(v)||0,om=S.reduce((a,c)=>a+n(c.jual),0),md=S.reduce((a,c)=>a+n(c.beli)+n(c.servis),0),lb=om-md,st=L.filter(c=>!sold(c)),nl=st.reduce((a,c)=>a+n(c.beli)+n(c.servis),0),
  mo=MON.map((M,i)=>{const s=S.filter(c=>c.m===i+1);return{M,u:s.length,l:s.reduce((a,c)=>a+n(c.jual)-n(c.beli)-n(c.servis),0)}}),mx=Math.max(1,...mo.map(x=>Math.abs(x.l)));
  $('#sheet').innerHTML=`<h2>Laporan keuntungan</h2><label style="max-width:160px;margin:10px 0">Tahun<select id="ry">${(ys.length?ys:[yr]).map(y=>`<option ${y===yr?'selected':''}>${y}</option>`).join('')}</select></label><div class="stats"><div><b>${L.length}</b><span>Unit masuk</span></div><div><b>${S.length}</b><span>Terjual</span></div><div><b style="font-size:17px">${om?rp(om):'Rp 0'}</b><span>Omzet</span></div><div><b style="font-size:17px;color:${lb<0?'var(--er)':'var(--ok)'}">${lb?rp(lb):'Rp 0'}</b><span>Laba${om?' ('+(lb/om*100).toFixed(1)+'%)':''}</span></div></div><p class="sub" style="margin:0 0 12px">Modal stok belum terjual: <b>${nl?rp(nl):'Rp 0'}</b> (${st.length} unit)</p>${mo.map(x=>`<div class="bar"><span>${x.M.slice(0,3)}</span><i style="width:${Math.abs(x.l)/mx*100}%;background:${x.l<0?'var(--er)':'var(--ac)'}"></i><em>${x.u?(x.l?rp(x.l):'Rp 0')+' · '+x.u+' unit':'-'}</em></div>`).join('')}<div class="act"><button class="btn" id="sc">Tutup</button></div>`;
  $('#sc').onclick=closeM;$('#ry').onchange=e=>{yr=+e.target.value;draw()}};
 draw();$('#modal').classList.add('on')}
function log(a){if(LOGS&&ME)LOGS.doc().set({t:Date.now(),u:ME.name||ME.u,uid:ME.uid,a}).catch(()=>{})}
function setME(m){ME=m;ADMIN=m.role==='dev'||m.role==='admin';$('#rp').hidden=!(ADMIN||canFin());$('#gate').classList.add('off');$('#me').innerHTML=av(m,26)+'<span>'+esc((m.name||m.u).split(' ')[0])+'</span>'}
function gate(mode,em){$('#gate').classList.remove('off');$('#gimg').src=LOGO;gm('');
 if(mode==='deny'){$('#gt').textContent='Belum terdaftar';$('#gf').innerHTML=`<p style="margin:0;text-align:center;color:var(--mu);line-height:1.6">Email <b style="color:var(--tx)">${esc(em||'')}</b> belum didaftarkan. Kirim email ini ke Admin GEMA MOTORCARS supaya dimasukkan ke daftar. Setelah itu tekan Coba lagi.</p><button class="btn" id="ce">Salin email</button><button class="btn pri" id="rt">Coba lagi</button><button class="btn" id="go2">Ganti akun</button>`;$('#ce').onclick=()=>{try{navigator.clipboard.writeText(em).then(()=>toast('Email disalin'))}catch(e){prompt('Salin email ini:',em)}};$('#rt').onclick=()=>location.reload();$('#go2').onclick=()=>auth.signOut();return}
 if(mode==='wait'){$('#gt').textContent='Menunggu akses';$('#gf').innerHTML=`<p style="margin:0;text-align:center;color:var(--mu);line-height:1.6">Halo <b style="color:var(--tx)">${esc(ME&&ME.name||'')}</b>, akun kamu (${esc(ME&&ME.u||'')}) sudah terdaftar. Minta Admin membuka akses di Pengaturan &rarr; Karyawan. Halaman ini otomatis terbuka setelah akses diberikan.</p><button class="btn" id="go2">Keluar</button>`;$('#go2').onclick=()=>auth.signOut();return}
 $('#gt').textContent='Masuk';$('#gf').innerHTML=`<p style="margin:0;text-align:center;color:var(--mu)">Masuk pakai akun Google kamu.</p>${INAPP?'<p style="margin:0;text-align:center;color:var(--wr);font-size:13px">Kamu membuka lewat aplikasi lain. Kalau login gagal, tekan Salin link lalu buka di Chrome/Safari.</p><button class="btn" id="cpl">Salin link</button>':''}<button class="btn pri" id="gb" style="padding:13px;display:flex;align-items:center;justify-content:center;gap:10px"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#fff" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>Masuk dengan Google</button>`;
 if($('#cpl'))$('#cpl').onclick=()=>{try{navigator.clipboard.writeText(location.href).then(()=>toast('Link disalin'))}catch(e){prompt('Salin link ini:',location.href)}};
 $('#gb').onclick=()=>{gm('');const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});auth.signInWithPopup(p).catch(e=>{const c=e&&e.code;if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request')return;gm(INAPP?'Browser aplikasi ini tidak mendukung login Google. Salin link lalu buka di Chrome/Safari.':'Gagal masuk ('+(c||'error')+'). Coba lagi atau buka di Chrome/Safari.')})}}
function openProfile(){if(!ME)return;const P={...ME};
 let h=`<h2>Profil saya</h2><div style="display:flex;align-items:center;gap:16px;margin:14px 0"><span id="pav">${av(P,84)}</span><div><b style="font-size:18px">${esc(P.name)}</b><br><small style="color:var(--mu)">${esc(P.u)} · ${RL[P.role]||'Staf'}${P.tgl?' · bergabung '+new Date(P.tgl).toLocaleDateString('id-ID',{dateStyle:'medium'}):''}</small><br><button class="btn" id="pf" style="margin-top:8px">Ganti foto</button><input type="file" id="pfi" accept="image/*" hidden></div></div><fieldset style="--i:0"><legend>Data karyawan</legend>`+[['name','Nama lengkap'],['jabatan','Jabatan'],['hp','No. HP'],['alamat','Alamat']].map(([k,l])=>`<label>${l}<input name="${k}" value="${esc(P[k]||'')}"></label>`).join('')+`</fieldset><div class="act"><button class="btn del" id="lo">Keluar</button><span class="sp"></span><button class="btn" id="sc">Tutup</button><button class="btn pri" id="sv">Simpan</button></div>`;
 $('#sheet').innerHTML=h;$('#modal').classList.add('on');$('#sc').onclick=closeM;$('#pf').onclick=()=>$('#pfi').click();
 $('#pfi').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),s=200,m=Math.min(im.width,im.height);c.width=c.height=s;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,s,s);P.foto=c.toDataURL('image/jpeg',.8);$('#pav').innerHTML=av(P,84);toast('Foto siap. Tekan Simpan')};im.src=URL.createObjectURL(f)};
 $('#sv').onclick=()=>{$('#sheet').querySelectorAll('input[name]').forEach(i=>P[i.name]=i.value.trim());if(!P.name)return toast('Nama tidak boleh kosong');
  USERS.doc(ME.uid).update({name:P.name,jabatan:P.jabatan||'',hp:P.hp||'',alamat:P.alamat||'',foto:P.foto||''}).then(()=>{log('Memperbarui profil');closeM();toast('Profil tersimpan')}).catch(()=>toast('Gagal menyimpan profil'))};
 $('#lo').onclick=()=>{log('Keluar dari aplikasi');closeM();auth.signOut()}}
function empRows(){return USR.map(x=>{const k=x.uid||'',own=ME&&ME.uid===k,lock=(x.role==='dev'&&ME.role!=='dev')||own;return `<div class="emp">${av(x,38)}<div><b>${esc(x.name)}</b><small>${esc(x.u)}${x.jabatan?' · '+esc(x.jabatan):''}${x.hp?' · '+esc(x.hp):''}</small></div><select data-u="${esc(k)}" ${lock?'disabled style="display:none"':''}>${['baru','staf','finance','admin','dev'].filter(r=>r!=='dev'||ME.role==='dev'||x.role==='dev').map(r=>`<option value="${r}" ${r===x.role?'selected':''}>${RL[r]}</option>`).join('')}</select>${lock?`<b style="font-size:14px;white-space:nowrap">🔒 ${RL[x.role]||''}</b>`:`<button class="btn del" data-du="${esc(k)}">Hapus</button>`}</div>`}).join('')||'<div class="lg">Belum ada karyawan.</div>'}
function logRows(){return LG.map(l=>`<div class="lg"><b>${esc(l.u)}</b> ${esc(l.a)}<br>${new Date(l.t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</div>`).join('')||'<div class="lg">Belum ada riwayat.</div>'}
function alRows(){return AL.map(a=>{const x=USR.find(z=>(z.u||'').toLowerCase()===a.id);return `<div class="emp"><span class="av" style="width:38px;height:38px;font-size:16px;background:${colorOf(a.id)}">${esc(a.id[0].toUpperCase())}</span><div><b>${esc(a.name||a.id)}</b><small>${a.name?esc(a.id)+' · ':''}${RL[a.role]||'Staf'} · ${x?'sudah masuk':'belum pernah masuk'}</small></div><span></span><button class="btn del" data-ad="${esc(a.id)}">Hapus</button></div>`}).join('')||'<div class="lg">Belum ada email terdaftar. Tambahkan email karyawan di atas.</div>'}
function alDraw(){const e=$('#al');if(e){e.innerHTML=alRows();alBind(true)}}
function alBind(only){if(!ALLOW)return;if(!only&&$('#aa'))$('#aa').onclick=()=>{const e=$('#ae').value.trim().toLowerCase(),r=$('#ar').value,nm=$('#an').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return toast('Email tidak valid');if(e===OWNER)return toast('Itu email Developer');ALLOW.doc(e).set({name:nm,role:r,t:Date.now(),by:ME?ME.u:''}).then(()=>{log('Mendaftarkan email '+e+' sebagai '+RL[r]);$('#ae').value='';$('#an').value='';toast('Email didaftarkan')}).catch(()=>toast('Gagal mendaftarkan email'))};
 $('#sheet').querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent='Yakin?';return}const e=b.dataset.ad,x=USR.find(z=>(z.u||'').toLowerCase()===e);ALLOW.doc(e).delete().then(()=>{log('Mencabut akses '+e);if(x&&x.uid&&x.role!=='dev'&&x.uid!==ME.uid)USERS.doc(x.uid).delete().catch(()=>{});toast('Akses dicabut')}).catch(()=>toast('Gagal menghapus'))})}
function empBind(){if(!USERS)return;$('#sheet').querySelectorAll('select[data-u]').forEach(s=>s.onchange=()=>{USERS.doc(s.dataset.u).update({role:s.value}).then(()=>{const x=USR.find(z=>z.uid===s.dataset.u);log('Mengubah peran '+(x?x.name:'')+' menjadi '+RL[s.value]);toast('Peran diperbarui')}).catch(()=>toast('Gagal mengubah peran'))});
 $('#sheet').querySelectorAll('[data-du]').forEach(b=>b.onclick=()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent='Yakin?';return}USERS.doc(b.dataset.du).delete().then(()=>{const x=USR.find(z=>z.uid===b.dataset.du);log('Menghapus akun '+(x?x.name:''));b.closest('.emp').remove()}).catch(()=>toast('Gagal menghapus'))})}
function saveSet(){if(C&&ME)C.doc('settings/app').set(JSON.parse(JSON.stringify(SET))).catch(()=>toast('Gagal menyimpan pengaturan. Hanya admin yang boleh.'));else try{localStorage.setItem('rg_set',JSON.stringify(SET))}catch(e){}}
function applySet(){BR.length=0;BR.push(...BR0,...(SET.brands||[]));const b=document.querySelector('header b');if(b)b.textContent=(SET.nama||'GEMA MOTORCARS').toUpperCase();if(nav.m&&!nav.b)brands('')}
function openSettings(){const s=SET||{};
 let h=`<h2>Pengaturan</h2><p class="sub" style="margin:0">Masuk sebagai <b>${esc(ME?ME.name:'')}</b> (${RL[ME&&ME.role]||'Admin'})</p>
 <fieldset style="--i:0"><legend>Akses</legend><div style="grid-column:1/-1;color:var(--mu);font-size:14px;line-height:1.6">Admin utama: <b style="color:var(--tx)">0895395282824</b><br>Hanya email yang terdaftar di <b style="color:var(--tx)">Email yang boleh masuk</b> yang bisa membuka aplikasi. Daftarkan email karyawan, lalu kirim link di bawah ke mereka. Mereka masuk pakai akun Google dengan email itu. Developer dan Admin bisa mengubah pengaturan, menghapus mobil, dan mengelola karyawan. Staf hanya bisa menambah dan mengubah data mobil. Kolom Finance dan Pajak hanya bisa diubah oleh peran Finance.</div><div style="grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap"><input id="lk" readonly value="${esc(location.origin+location.pathname)}" style="flex:1;min-width:200px;background:var(--bg);border:1px solid var(--ln);border-radius:9px;padding:10px 12px;color:var(--tx)"><button class="btn pri" id="cp">Salin link</button></div></fieldset>`;
 let sd='';if(ADMIN)sd=`<fieldset style="--i:1"><legend>Showroom</legend><label>Nama showroom<input id="sn" value="${esc(s.nama||'GEMA MOTORCARS')}"></label><label>Tambah merek baru<input id="sb" placeholder="Contoh: Hongqi"></label></fieldset><fieldset style="--i:2"><legend>Data</legend><button class="btn" id="se">Ekspor data (cadangan)</button><button class="btn" id="si">Impor data</button></fieldset>`;
 if(ADMIN&&ALLOW)h+=`<fieldset style="--i:3"><legend>Tambah karyawan</legend><label>Nama karyawan<input id="an" placeholder="Contoh: Budi"></label><label>Email Gmail karyawan<input id="ae" type="email" placeholder="budi@gmail.com" autocomplete="off" autocapitalize="off"></label><label>Peran<select id="ar"><option value="staf">Staf</option><option value="finance">Finance</option><option value="admin">Admin</option></select></label><button class="btn pri" id="aa" style="grid-column:1/-1;padding:13px">+ Tambahkan karyawan</button><div style="grid-column:1/-1;color:var(--mu);font-size:13px;margin-top:6px">Karyawan yang boleh masuk:</div><div id="al" style="grid-column:1/-1">${alRows()}</div></fieldset>`;h+=sd;
 if(ADMIN&&USERS)h+=`<fieldset style="--i:3"><legend>Karyawan</legend>${empRows()}</fieldset><fieldset style="--i:4"><legend>Riwayat perubahan</legend><div class="lgbox">${logRows()}</div></fieldset>`;
 h+=`<div class="act"><button class="btn" id="sc">Tutup</button>${ADMIN?'<button class="btn pri" id="ss">Simpan pengaturan</button>':''}</div>`;
 $('#sheet').innerHTML=h;$('#modal').classList.add('on');$('#sc').onclick=closeM;$('#cp').onclick=()=>{const i=$('#lk');i.select();const ok=()=>toast('Link disalin');try{navigator.clipboard.writeText(i.value).then(ok,()=>{document.execCommand('copy');ok()})}catch(e){try{document.execCommand('copy');ok()}catch(x){toast('Tekan lama pada link lalu salin')}}};
 if(ADMIN){empBind();alBind();$('#se').onclick=()=>$('#exp').click();$('#si').onclick=()=>$('#imp').click();
  $('#ss').onclick=()=>{const nama=$('#sn').value.trim()||'GEMA MOTORCARS',nb=$('#sb').value.trim(),brands=(SET.brands||[]).slice();if(nb&&!BR.includes(nb))brands.push(nb);SET={nama,brands};saveSet();applySet();closeM();toast('Pengaturan tersimpan')}}}
function persist(o){if(DB)DB.doc(o.id).set(JSON.parse(JSON.stringify(o))).catch(()=>toast('Gagal menyimpan. Cek izin akses kamu.'));else save()}
function unpersist(id){if(DB)DB.doc(id).delete().catch(()=>toast('Gagal menghapus. Cek izin akses kamu.'));else save()}
const FB_CONFIG={apiKey:"AIzaSyAK6UkIoBzVWZIC9ZtBeleTD48rLPeEz_A",authDomain:"gema-motorcars.firebaseapp.com",projectId:"gema-motorcars",storageBucket:"gema-motorcars.firebasestorage.app",messagingSenderId:"498753340937",appId:"1:498753340937:web:cc4b8992b13176ec3bdad8"}
;
let auth=null,unsub=[];const INAPP=/FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)|GSA\/|Claude/i.test(navigator.userAgent);
function stopLive(){unsub.forEach(f=>{try{f()}catch(e){}});unsub=[]}
function startLive(){if(unsub.length)return;$('#st').textContent='● Data bersama';
 unsub.push(DB.onSnapshot(s=>{cars=s.docs.map(d=>({...d.data()}));const a=document.activeElement;if(a&&(a.id==='q'||a.id==='bq'))return;dir='n';render()},()=>{$('#st').textContent='Data tidak terjangkau'}));
 unsub.push(C.doc('settings/app').onSnapshot(s=>{if(s.exists){SET={...s.data()};applySet()}},()=>{}));
 if(ADMIN){unsub.push(USERS.onSnapshot(s=>{USR=s.docs.map(d=>({...d.data()}));alDraw()},()=>{}));unsub.push(ALLOW.onSnapshot(s=>{AL=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.id<b.id?-1:1);alDraw()},()=>{}));unsub.push(LOGS.orderBy('t','desc').limit(80).onSnapshot(s=>{LG=s.docs.map(d=>({...d.data()}))},()=>{}))}}
function initDB(){firebase.initializeApp(FB_CONFIG);auth=firebase.auth();C=firebase.firestore();DB=C.collection('cars');USERS=C.collection('users');LOGS=C.collection('logs');ALLOW=C.collection('allow');
 let meUnsub=null,first=true;
 auth.onAuthStateChanged(async u=>{if(meUnsub){meUnsub();meUnsub=null}stopLive();
  if(!u){ME=null;ADMIN=false;cars=[];first=true;render();$('#st').textContent='';gate('login');return}
  const ref=USERS.doc(u.uid);
  const em=(u.email||'').toLowerCase();try{const d=await ref.get();if(!d.exists){let r=null,nm0='';if(em===OWNER)r='dev';else{const a=await ALLOW.doc(em).get().catch(()=>null);if(a&&a.exists){r=a.data().role;nm0=a.data().name||''}}if(!r){gate('deny',em);return}await ref.set({uid:u.uid,u:u.email||'',name:nm0||u.displayName||u.email||'Karyawan',role:r,foto:u.photoURL||'',jabatan:'',hp:'',alamat:'',tgl:Date.now()})}}catch(e){gate('login');gm('Gagal terhubung ke database. Coba lagi.');return}
  meUnsub=ref.onSnapshot(d=>{if(!d.exists){auth.signOut();return}const m={...d.data()},was=ME&&ME.role;setME(m);
   if(m.role==='baru'||!RL[m.role]){stopLive();cars=[];render();gate('wait');return}
   if(was&&was!==m.role)stopLive();startLive();if(first){first=false;log('Masuk ke aplikasi');toast('Selamat datang, '+(m.name||'').split(' ')[0])}},()=>gm('Gagal membaca profil.'))})}
render();applySet();$('#set').onclick=openSettings;$('#rp').onclick=openReport;$('#me').onclick=openProfile;initDB();const VER='6';function chkV(){fetch('version.txt?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():VER).then(t=>{t=t.trim();if(t&&t!==VER){let o='';try{o=sessionStorage.getItem('rv')||''}catch(e){}if(o!==t){try{sessionStorage.setItem('rv',t)}catch(e){}location.replace(location.pathname+'?u='+t)}}}).catch(()=>{})}chkV();document.addEventListener('visibilitychange',()=>{if(!document.hidden)chkV()});
