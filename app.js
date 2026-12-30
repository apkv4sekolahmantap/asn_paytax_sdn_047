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
  <h2 style="font-weight:700;font-size:18px;color:#DC2626;margin-top:16px">Hapus Semua Data</h2><p>Menghapus data pegawai, komponen, gaji, dan bukti potong. Akun dan logo tetap ada. Cadangan dibuat otomatis.</p>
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
else if(hal!=='index.html'){
  const d=document.createElement('div');d.textContent='Halaman ini masih menampilkan DATA CONTOH dari desain.';
  d.style.cssText='position:fixed;bottom:80px;right:12px;z-index:99;background:#FEF9C3;color:#854D0E;padding:8px 12px;border-radius:8px;font-size:13px';document.body.append(d);
}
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
  id('openDrawerBtn').addEventListener('click',()=>isi({}));
  id('saveDrawerBtn').addEventListener('click',async e=>{
    e.preventDefault();e.stopImmediatePropagation();const b=e.currentTarget;b.disabled=true;
    const data={...kini};for(const key in isian)data[key]=id(isian[key]).value.trim();
    data.nip=data.nip.replace(/\D/g,'');const s=id('statusSelect');data.aktif=/non|tidak/i.test(s.options[s.selectedIndex].text)?'tidak':'ya';
    try{await api('simpanPegawai',{data});closeDrawer();await muat();alert('Data pegawai tersimpan.');}catch(x){alert('Gagal menyimpan: '+x.message);}
    b.disabled=false;},true);
}
})();
