(()=>{
const hal=location.pathname.split('/').pop()||'index.html',S=sessionStorage,$=s=>document.querySelector(s);
const go=p=>location.href=p,teks=e=>e.textContent.toLowerCase();
async function api(aksi,x={}){
  const r=await (await fetch(GAS_URL,{method:'POST',body:JSON.stringify({aksi,token:S.token,...x})})).json();
  if(!r.ok){if(r.pesan==='SESI'){S.clear();go('login.html');}throw Error(r.pesan);}return r.data;
}
const masuk=d=>{S.token=d.token;S.peran=d.peran;S.wajib=d.wajib?'1':'';go(d.wajib?'ganti.html':d.peran==='pegawai'?'saya.html':'dashboard.html');};
if(!['index.html','login.html'].includes(hal)){
  if(!S.token)return go('login.html');
  if(S.wajib&&hal!=='ganti.html')return go('ganti.html');
  if(S.peran==='pegawai'&&!['saya.html','ganti.html'].includes(hal))return go('saya.html');
}
const pasang=g=>g&&document.querySelectorAll('aside img, header img').forEach(i=>{i.src=g;i.style.objectFit='contain';});
if(S.token&&!S.wajib){pasang(localStorage.logo);api('logo').then(g=>{if(g){localStorage.logo=g;pasang(g);}}).catch(()=>{});}
if(hal==='pengaturan.html'&&S.peran==='admin')tambahan();
function tambahan(){
  const d=document.createElement('section');d.style.cssText='margin:24px 0;padding:20px;background:#fff;border:1px solid #E8DDD3;border-radius:12px';
  const t='border-radius:8px;padding:8px 16px;';
  d.innerHTML=`<h2 style="font-weight:700;font-size:18px">Logo Sekolah / Foto</h2><input type="file" accept="image/*" style="margin:12px 0">
  <h2 style="font-weight:700;font-size:18px;color:#DC2626;margin-top:16px">Hapus Semua Data</h2><p>Menghapus data pegawai, gaji, dan bukti potong. Akun dan logo tetap ada. Cadangan dibuat otomatis.</p>
  <button type="button" style="${t}border:1px solid #DC2626;color:#DC2626;margin-top:8px">Hapus semua data</button>`;
  document.querySelector('main').append(d);
  d.querySelector('input').onchange=e=>{
    const f=e.target.files[0];if(!f)return;const im=new Image();
    im.onload=async()=>{const s=Math.min(1,160/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);let g=c.toDataURL('image/png');if(g.length>45000)g=c.toDataURL('image/jpeg',.8);
      try{await api('simpanLogo',{data:g});localStorage.logo=g;pasang(g);alert('Logo tersimpan.');}catch(x){alert(x.message);}};
    im.src=URL.createObjectURL(f);};
  d.querySelector('button').onclick=async()=>{
    const konfirmasi=prompt('Ketik HAPUS untuk melanjutkan:');if(konfirmasi!=='HAPUS')return;
    const password=prompt('Masukkan password admin (akan terlihat di layar):');if(!password)return;
    try{await api('hapusSemua',{konfirmasi,password});delete S.pegawai;alert('Semua data sudah dihapus.');}catch(x){alert(x.message);}};
}
const peta=[[/das[h]?bo|dasbor|beranda/,'dashboard.html'],[/pegawai/,'pegawai.html'],[/komponen/,'komponen.html'],[/input|impor/,'input.html'],[/rekonsiliasi|pencocokan/,'cocok.html'],[/rekap saya/,'saya.html'],[/rekap/,'rekap.html'],[/pengaturan/,'pengaturan.html']];
document.addEventListener('click',e=>{
  const a=e.target.closest('a,button');if(!a||a.closest('form,dialog'))return;const t=teks(a);
  if(/keluar|logout/.test(t)){e.preventDefault();S.clear();go('login.html');return;}
  if(hal==='index.html'&&/masuk/.test(t)){e.preventDefault();go('login.html');return;}
  if(a.closest('aside,nav')&&hal!=='index.html'){const m=peta.find(p=>p[0].test(t));if(m){e.preventDefault();go(m[1]);}}
});
peta.forEach(p=>{const l=document.createElement('link');l.rel='prefetch';l.href=p[1];document.head.append(l);});
const kirim=(form,fn)=>form.addEventListener('submit',async e=>{
  e.preventDefault();e.stopImmediatePropagation();const b=form.querySelector('[type=submit]');b.disabled=true;
  try{await fn();}catch(x){alert(x.message);}b.disabled=false;},true);
if(hal==='login.html')kirim($('#login-form'),async()=>masuk(await api('login',{username:$('#username').value.trim(),password:$('#password').value})));
else if(hal==='ganti.html'){
  $('#newPassword').value=$('#confirmPassword').value='';
  kirim($('#changePasswordForm'),async()=>{const p=$('#newPassword').value;if(p!==$('#confirmPassword').value)throw Error('Konfirmasi tidak sama.');masuk(await api('gantiPassword',{password:p}));});
}else if(hal==='pegawai.html')pegawai();
else if(['dashboard.html','rekap.html','cocok.html','komponen.html','saya.html'].includes(hal))data();
else if(hal==='input.html')go('rekap.html');
if(hal==='pengaturan.html'&&S.peran==='admin')akun();
function pegawai(){
  const tb=$('#employeeTableBody'),contoh=tb.rows[0].cloneNode(true),kol=['nip','nama','status_asn','golongan','status_ptkp','nik_npwp'];
  const label=['NIP (18 digit)','Nama','Status (PNS/PPPK)','Golongan','PTKP','NIK/NPWP'];
  let form;const gambar=data=>{tb.replaceChildren(...data.map(p=>{
    const tr=contoh.cloneNode(true);tr.dataset.asn=p.status_asn;tr.dataset.status=p.aktif==='tidak'?'Nonaktif':'Aktif';
    kol.forEach((k,i)=>tr.cells[i].textContent=k==='nik_npwp'&&p[k]?p[k].slice(0,4)+'••••••••'+p[k].slice(-4):p[k]);
    const s=tr.cells[6].querySelector('span span:last-child');if(s)s.textContent=tr.dataset.status;
    const b=tr.cells[7].querySelector('button');b.onclick=()=>form(p);return tr;}));filterTable();};
  const muat=async()=>{const d=await api('pegawai');S.pegawai=JSON.stringify(d);gambar(d);};
  gambar(S.pegawai?JSON.parse(S.pegawai):[]);muat().catch(x=>alert(x.message));
  const id=x=>document.getElementById(x),isian={nip:'nipInput',nama:'namaInput',status_asn:'asnSelect',golongan:'golonganInput',status_ptkp:'ptkpSelect',nik_npwp:'nikInput'};
  let kini={};
  function isi(p){kini=p;for(const key in isian)id(isian[key]).value=p[key]||'';const s=id('statusSelect');s.selectedIndex=[...s.options].findIndex(o=>/non|tidak/i.test(o.text)===(p.aktif==='tidak'));}
  form=p=>{isi(p);openDrawer();};
  if(S.peran==='admin'){const w=document.createElement('div');tb.closest('table').parentElement.before(w);tombolImpor(w,'pegawai',muat);}
  id('openDrawerBtn').addEventListener('click',()=>isi({}));
  id('saveDrawerBtn').addEventListener('click',async e=>{
    e.preventDefault();e.stopImmediatePropagation();const b=e.currentTarget;b.disabled=true;
    const data={...kini};for(const key in isian)data[key]=id(isian[key]).value.trim();
    data.nip=data.nip.replace(/\D/g,'');const s=id('statusSelect');data.aktif=/non|tidak/i.test(s.options[s.selectedIndex].text)?'tidak':'ya';
    try{await api('simpanPegawai',{data});closeDrawer();await muat();alert('Data pegawai tersimpan.');}catch(x){alert('Gagal menyimpan: '+x.message);}
    b.disabled=false;},true);
}

function xlsx(){return window.XLSX?Promise.resolve():new Promise((ok,gagal)=>{const s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>gagal(Error('Pustaka Excel gagal dimuat. Periksa internet.'));document.head.append(s);});}
function tombolImpor(tempat,jenis,selesai){
  const d=document.createElement('div');d.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';
  const g='border:1px solid #8A1538;color:#8A1538;background:#fff;border-radius:8px;padding:8px 14px';
  d.innerHTML=`<button type="button" style="${g}">Unduh Template ${jenis}</button><button type="button" style="${g}">Unggah Excel ${jenis}</button><input type="file" accept=".xlsx,.xls" hidden>`;
  tempat.append(d);const [unduh,unggah,file]=d.children;
  unduh.onclick=async e=>{e.stopPropagation();try{
    await xlsx();let head=['NIP','Nama','Status ASN','Golongan','PTKP','NIK/NPWP'],isi=[];
    if(jenis==='gaji'){const D=await api('data'),th=+S.tahun||new Date().getFullYear(),bl=+S.bulan||1;
      head=['NIP','Nama','Tahun','Bulan',...D.komponen.map(k=>k.nama)];isi=D.pegawai.map(p=>[p.nip,p.nama,th,bl]);}
    const ws=XLSX.utils.aoa_to_sheet([head,...isi]);
    if(jenis==='pegawai'){for(let r=1;r<=200;r++)[0,5].forEach(c=>ws[XLSX.utils.encode_cell({r,c})]={t:'s',v:'',z:'@'});ws['!ref']='A1:F201';}
    ws['!cols']=head.map(()=>({wch:22}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Data');XLSX.writeFile(wb,`template-${jenis}.xlsx`);
  }catch(x){alert(x.message);}};
  unggah.onclick=e=>{e.stopPropagation();file.click();};
  file.onchange=async()=>{const f=file.files[0];if(!f)return;try{
    await xlsx();const wb=XLSX.read(await f.arrayBuffer());
    const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''}).filter(r=>String(r.NIP).trim());
    if(confirm(`Impor ${rows.length} baris data ${jenis}? Data yang sama akan diperbarui.`)){const n=await api('simpanImpor',{jenis,rows});await selesai();alert(n+' baris berhasil diimpor.');}
  }catch(x){alert(x.message);}file.value='';};
}
function formulir(judul,isian,simpan){
  const d=document.createElement('dialog');d.style.cssText='border-radius:12px;padding:20px;width:min(380px,92vw)';
  d.innerHTML=`<form><h2 style="font-weight:700">${judul}</h2>`+isian.map(([n,l,t])=>`<label style="display:block;margin-top:8px">${l}<input name="${n}" type="${t||'text'}" style="width:100%;border-radius:8px"></label>`).join('')+'<button type="submit" style="background:#8A1538;color:#fff;padding:8px 16px;border-radius:8px;margin-top:12px">Simpan</button> <button type="button">Batal</button></form>';
  document.body.append(d);const f=d.firstChild;f.lastElementChild.onclick=()=>d.remove();
  kirim(f,async()=>{await simpan(Object.fromEntries(new FormData(f)));d.remove();});d.showModal();
}
function akun(){
  const tb=[...document.querySelectorAll('table tbody')].find(t=>/reset sandi/i.test(t.textContent)),contoh=tb.rows[0].cloneNode(true);tb.replaceChildren();
  const jalan=async(aksi,x)=>{try{await api(aksi,x);await muat();}catch(e){alert(e.message);}};
  const muat=async()=>tb.replaceChildren(...(await api('akun')).map(u=>{
    const tr=contoh.cloneNode(true),c=tr.cells;c[0].textContent=u.nama||u.username;c[1].textContent=u.username;
    [[2,u.peran],[3,u.wajib==='ya'?'Wajib ganti sandi':'Aktif']].forEach(([n,t])=>(c[n].querySelector('span')||c[n]).textContent=t);
    const [reset,hapus]=c[4].querySelectorAll('button');[reset,hapus].forEach(b=>b.removeAttribute('onclick'));
    reset.onclick=()=>formulir('Reset sandi '+u.username,[['password','Password baru (min. 8)','password']],async d=>{await api('simpanAkun',{data:{id:u.id,...d}});await muat();});
    hapus.onclick=()=>confirm('Hapus akun '+u.username+'?')&&jalan('hapusAkun',{id:u.id});return tr;}));
  const t=[...document.querySelectorAll('button')].find(b=>/tambah akun/i.test(b.textContent));t.removeAttribute('onclick');
  t.onclick=()=>formulir('Tambah Akun',[['nama','Nama'],['username','Username (pegawai: NIP)'],['peran','Peran: admin / bendahara / pegawai'],['password','Password awal (min. 8)','password']],async d=>{await api('simpanAkun',{data:d});await muat();});
  muat().catch(e=>alert(e.message));
}
async function data(){
  const main=document.querySelector('main'),B=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const rp=n=>n.toLocaleString('id-ID'),esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
  const gaya='border:1px solid #E8DDD3;border-radius:8px;padding:8px 12px;background:#fff';
  const kotak=h=>`<div style="background:#fff;border:1px solid #E8DDD3;border-radius:12px;overflow-x:auto;margin-top:16px"><table style="width:100%;font-size:14px;white-space:nowrap">${h}</table></div>`;
  const baris=(sel,tag='td')=>'<tr>'+sel.map((s,i)=>`<${tag} style="padding:10px;border-bottom:1px solid #E8DDD3;text-align:${i?'right':'left'}">${s}</${tag}>`).join('')+'</tr>';
  let D,tahun=+S.tahun||new Date().getFullYear(),pid=S.pid;
  const trx=(p,b)=>D.transaksi.filter(t=>t.id_pegawai===p&&+t.tahun_bayar===tahun&&(!b||+t.bulan_bayar===b));
  const kom=id=>D.komponen.find(k=>k.id===id)||{};
  const bruto=(p,b,jenis='penghasilan')=>trx(p,b).filter(t=>kom(t.id_komponen).jenis===jenis).reduce((s,t)=>s+Number(t.nominal),0);
  const muat=async()=>{D=await api('data');gambar();};
  function gambar(){
    if(!D.pegawai.some(p=>p.id===pid))pid=D.pegawai[0]?.id;
    const judul={'dashboard.html':'Dasbor','rekap.html':'Rekap Gaji Tahunan','cocok.html':'Rekonsiliasi Pajak','komponen.html':'Komponen Gaji','saya.html':'Rekap Saya'}[hal];
    let h=`<div style="padding:24px"><h1 style="font-size:32px;font-weight:700">${judul}</h1><p>Tahun <input id="th" type="number" value="${tahun}" style="${gaya};width:100px"></p>`;
    if(!D.pegawai.length)h+='<p>Belum ada pegawai. Tambahkan di menu Data Pegawai.</p>';
    if(hal==='dashboard.html')h+=`<p style="margin-top:12px">Jumlah pegawai: <b>${D.pegawai.length}</b> · Total penghasilan: <b>Rp ${rp(D.pegawai.reduce((s,p)=>s+bruto(p.id),0))}</b></p>`+kotak(baris(['Pegawai',...B],'th')+D.pegawai.map(p=>baris([esc(p.nama),...B.map((_,i)=>trx(p.id,i+1).length?'✔':'–')])).join(''));
    else if(hal==='komponen.html')h+=(S.peran==='admin'?`<button id="tk" style="${gaya}">+ Tambah Komponen</button>`:'')+kotak(baris(['Komponen','Jenis','Perlakuan Pajak'],'th')+D.komponen.map(k=>baris([esc(k.nama),k.jenis,k.perlakuan_pajak])).join(''));
    else if(hal==='cocok.html')h+=kotak(baris(['Pegawai','Rekap (tidak final)','Bruto BPA1/BPA2','Selisih',''],'th')+D.pegawai.map(p=>{
      const r=trx(p.id).filter(t=>{const k=kom(t.id_komponen);return k.jenis==='penghasilan'&&k.perlakuan_pajak!=='Final';}).reduce((s,t)=>s+Number(t.nominal),0),b=D.bukti.find(x=>x.id_pegawai===p.id&&+x.tahun===tahun);
      return baris([esc(p.nama),rp(r),b?rp(+b.penghasilan_bruto):'–',b?rp(r-b.penghasilan_bruto):'–',`<button data-bpa="${p.id}" style="${gaya}">Isi BPA</button>`]);}).join(''));
    else if(pid){
      h+=`<p style="margin-top:12px"><select id="pg" style="${gaya}">${D.pegawai.map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.nama)}</option>`).join('')}</select> <button id="csv" style="${gaya}">Unduh Excel (CSV)</button> <button id="ctk" style="${gaya}">Cetak/PDF</button> <a href="komponen.html">Komponen</a></p>`;
      const total=(nama,f)=>{const v=B.map((_,i)=>f(i+1));return baris([`<b>${nama}</b>`,...v.map(rp),rp(v.reduce((s,n)=>s+n,0))]);};
      const per=fin=>b=>trx(pid,b).filter(t=>{const k=kom(t.id_komponen);return k.jenis==='penghasilan'&&(k.perlakuan_pajak==='Final')===fin;}).reduce((s,t)=>s+Number(t.nominal),0);
      h+=kotak(baris(['Komponen',...B,'Total'],'th')+D.komponen.map(k=>total(esc(k.nama),b=>trx(pid,b).filter(t=>t.id_komponen===k.id).reduce((s,t)=>s+Number(t.nominal),0))).join('')+total('Penghasilan tidak final',per(false))+total('Penghasilan final',per(true))+total('Potongan',b=>bruto(pid,b,'potongan')));
      if(S.peran!=='pegawai')h+=`<form id="gj" style="${gaya};margin-top:16px;padding:20px"><h2 style="font-weight:700">Input Gaji Bulanan</h2><select name="bulan" style="${gaya}">${B.map((n,i)=>`<option value="${i+1}">${n}</option>`)}</select><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:12px 0">${D.komponen.map(k=>`<label>${esc(k.nama)}<input name="${k.id}" type="number" min="0" style="${gaya};width:100%"></label>`).join('')}</div><button type="submit" style="background:#8A1538;color:#fff;padding:10px 20px;border-radius:8px">Simpan Gaji</button></form>`;
    }
    main.innerHTML=h+'</div>';
    const q=x=>main.querySelector(x);
    q('#th').onchange=e=>{tahun=+e.target.value;S.tahun=tahun;gambar();};
    if(q('#pg'))q('#pg').onchange=e=>{pid=S.pid=e.target.value;gambar();};
    if(q('#tk'))q('#tk').onclick=()=>formulir('Tambah Komponen',[['nama','Nama'],['jenis','Jenis: penghasilan / potongan'],['perlakuan','Pajak: tidak final / final']],async d=>{await api('simpanKomponen',{data:d});await muat();});
    main.querySelectorAll('[data-bpa]').forEach(b=>b.onclick=()=>formulir('Bruto pada bukti potong',[['bruto','Penghasilan bruto','number']],async d=>{await api('simpanBukti',{id_pegawai:b.dataset.bpa,tahun,...d});await muat();}));
    if(hal==='rekap.html'&&S.peran!=='pegawai')tombolImpor(q('h1').parentElement,'gaji',muat);
    if(q('#ctk'))q('#ctk').onclick=()=>print();
    if(q('#csv'))q('#csv').onclick=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff'+[...main.querySelector('table').rows].map(r=>[...r.cells].map((c,i)=>'"'+(i?c.textContent.replace(/\./g,''):c.textContent.replace(/^[=+\-@]/,"'$&")).replace(/"/g,'""')+'"').join(';')).join('\n')]));l.download=`rekap-${tahun}.csv`;l.click();};
    const f=q('#gj');if(f){
      const prefill=()=>D.komponen.forEach(k=>f.elements[k.id].value=trx(pid,+f.elements.bulan.value).find(t=>t.id_komponen===k.id)?.nominal||'');
      f.elements.bulan.value=S.bulan||1;f.elements.bulan.onchange=()=>{S.bulan=f.elements.bulan.value;prefill();};prefill();
      kirim(f,async()=>{const {bulan,...nilai}=Object.fromEntries(new FormData(f));await api('simpanGaji',{id_pegawai:pid,tahun,bulan,nilai});await muat();alert('Gaji tersimpan.');});
    }
  }
  muat().catch(e=>{main.textContent=e.message;});
}
})();