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
else if(hal!=='index.html'){
  const d=document.createElement('div');d.textContent='Halaman ini masih menampilkan DATA CONTOH dari desain.';
  d.style.cssText='position:fixed;bottom:80px;right:12px;z-index:99;background:#FEF9C3;color:#854D0E;padding:8px 12px;border-radius:8px;font-size:13px';document.body.append(d);
}
function pegawai(){
  const tb=$('#employeeTableBody'),contoh=tb.rows[0].cloneNode(true),kol=['nip','nama','status_asn','golongan','status_ptkp','nik_npwp'];
  const label=['NIP (18 digit)','Nama','Status (PNS/PPPK)','Golongan','PTKP','NIK/NPWP'];
  const gambar=data=>tb.replaceChildren(...data.map(p=>{
    const tr=contoh.cloneNode(true);tr.dataset.asn=p.status_asn;tr.dataset.status=p.aktif==='tidak'?'Nonaktif':'Aktif';
    kol.forEach((k,i)=>tr.cells[i].textContent=k==='nik_npwp'&&p[k]?p[k].slice(0,4)+'••••••••'+p[k].slice(-4):p[k]);
    const s=tr.cells[6].querySelector('span span:last-child');if(s)s.textContent=tr.dataset.status;
    const b=tr.cells[7].querySelector('button');b.onclick=()=>form(p);return tr;}));
  const muat=async()=>{const d=await api('pegawai');S.pegawai=JSON.stringify(d);gambar(d);};
  gambar(S.pegawai?JSON.parse(S.pegawai):[]);muat().catch(x=>alert(x.message));
  function form(p={}){
    const d=document.createElement('dialog');d.style.cssText='border-radius:12px;padding:20px;width:min(360px,92vw)';
    d.innerHTML='<form>'+kol.map((k,i)=>`<label>${label[i]}<input name="${k}" style="width:100%;margin-bottom:8px;border-radius:8px"></label>`).join('')+'<button type="submit" style="background:#8A1538;color:#fff;padding:8px 16px;border-radius:8px">Simpan</button> <button type="button">Batal</button></form>';
    document.body.append(d);const f=d.firstChild;kol.forEach(k=>f.elements[k].value=p[k]||'');
    f.lastElementChild.onclick=()=>d.remove();d.addEventListener('cancel',()=>d.remove());
    kirim(f,async()=>{await api('simpanPegawai',{data:{...p,...Object.fromEntries(new FormData(f)),aktif:p.aktif||'ya'}});d.remove();await muat();});d.showModal();
  }
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/tambah/.test(teks(b))&&!b.closest('dialog')&&S.peran==='admin'){e.preventDefault();e.stopImmediatePropagation();form();}},true);
}
})();
