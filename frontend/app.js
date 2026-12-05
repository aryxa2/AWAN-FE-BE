import { api, post } from './api.js';
import { icon } from './icons.js';
import { ROLES, TEAM_MEMBERS, previewApi, previewUser } from './simulation.js';

const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => new Intl.NumberFormat('id-ID').format(n);
const brand = `<img src="/assets/logo.svg" alt="" width="30" height="28"><span>TransitIn</span><small>ADMIN</small>`;
const densityClass = density => ({Rendah:'green',Sedang:'amber',Padat:'red'}[density] || 'gray');
const badge = (text, cls = 'blue') => `<span class="badge ${cls}">${escape(text)}</span>`;
const state = { user:null, preview:false, period:'today', chartPeriod:'today', stations:[], cameras:[], order:'asc', service:'', zoom:1, timer:null, loadId:0, scheduleId:0 };
const dialog = $('#dialog');
let toastTimer, refreshBusy = false;

const hasPerm = perm => Boolean(state.user?.permissions?.includes(perm));
const fetchData = path => state.preview ? Promise.resolve(previewApi(path, state.user.permissions)) : api(path);

function toast(message) {
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4500);
}
function showDialog(title, content) {
  dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title">${escape(title)}</h2><button class="icon-btn" data-close aria-label="Tutup dialog">${icon('close')}</button></header><div class="dialog-body">${content}</div>`;
  $('[data-close]',dialog).onclick = () => dialog.close();
  dialog.showModal();
}
function infoDialog(kind) {
  const texts = {
    help:['Bantuan operasional','Prototipe Tugas 12. Jalankan python run.py untuk mode backend lokal (admin@transitin.id / sandi123, rizky@transitin.id, husni@transitin.id, dafa@transitin.id). Tanpa backend lokal, gunakan Pratinjau role atau buka /tim untuk melihat Profil Anggota.'],
    privacy:['Kebijakan privasi prototipe','Nama, email, role, hash kata sandi, dan sesi pengelola disimpan di SQLite lokal. Tidak ada data yang dikirim ke penyedia analytics. Tampilan CCTV memakai ilustrasi, tanpa feed atau identifikasi wajah.'],
    terms:['Ketentuan prototipe','Aplikasi ini dibuat untuk demonstrasi akademik. Akun demo dan kode undangan disediakan untuk pengujian lokal. Peta, jadwal, angka pengguna, dan kepadatan adalah contoh dan tidak digunakan sebagai panduan perjalanan nyata.'],
  };
  const [title,text] = texts[kind] || texts.help;
  showDialog(title,`<p>${escape(text)}</p><button class="primary" id="info-ok">Mengerti</button>`);
  $('#info-ok').onclick = () => dialog.close();
}

function bindCommon() {
  $$('[data-route]').forEach(a => a.onclick = e => {e.preventDefault(); navigate(a.dataset.route);});
  $$('[data-info]').forEach(a => a.onclick = () => infoDialog(a.dataset.info));
  $$('[data-toggle]').forEach(button => button.onclick = () => {
    const input = document.getElementById(button.dataset.toggle);
    const visible = input.type === 'password'; input.type = visible ? 'text' : 'password';
    button.setAttribute('aria-label',visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    button.setAttribute('aria-pressed',String(visible));
  });
}

function passwordField(id,label,placeholder) {
  return `<label for="${id}">${label}</label><div class="password-input"><input id="${id}" name="${id}" type="password" placeholder="${placeholder}" required maxlength="128" autocomplete="${id === 'login-password' ? 'current-password' : 'new-password'}"><button type="button" class="icon-btn" data-toggle="${id}" aria-label="Tampilkan kata sandi" aria-pressed="false">${icon('eye')}</button></div>`;
}

function teamPage() {
  clearInterval(state.timer);
  document.title = 'Profil Anggota · TransitIn';
  const backRoute = state.user ? '/dashboard' : '/login';
  const backLabel = state.user ? 'Kembali ke Dashboard' : 'Masuk ke Aplikasi';
  $('#app').innerHTML = `<div class="team-page">
    <header class="team-topbar">
      <a class="brand" href="${backRoute}" data-route="${backRoute}">${brand}</a>
      <div class="team-actions">
        <a class="secondary team-nav-btn" href="${backRoute}" data-route="${backRoute}">${escape(backLabel)}</a>
      </div>
    </header>
    <main id="main" class="team-main">
      <section class="team-header">
        <div>
          <div class="heading-line"><h1>Profil Anggota</h1>${badge('Tugas 12 · Tim TransitIn')}</div>
          <p class="muted">Daftar anggota pengembang dan pembagian hak akses operasional pada sistem TransitIn.</p>
        </div>
      </section>
      <section class="team-grid" aria-label="Daftar anggota tim">
        ${TEAM_MEMBERS.map(m => `<article class="panel member-card">
          <div class="member-head">
            <span class="member-avatar" aria-hidden="true">${escape(m.initials)}</span>
            <div class="member-identity">
              <h2>${escape(m.name)}</h2>
              <div class="member-meta">
                <span class="member-nim">NIM ${escape(m.nim)}</span>
                ${badge(m.roleLabel)}
              </div>
            </div>
          </div>
          <p class="member-desc">${escape(m.responsibility)}</p>
        </article>`).join('')}
      </section>
      <div class="note team-note">${icon('info')}<span>Halaman ini bersifat publik untuk verifikasi tim pengembang. Kartu anggota hanya menampilkan informasi profil dan tidak melakukan login otomatis.</span></div>
    </main>
    <footer class="auth-footer">© ${new Date().getFullYear()} TransitIn Operational System · Tugas 12 Komputasi Awan dan Terdistribusi.</footer>
  </div>`;
  bindCommon();
}

function startPreview(roleKey) {
  state.preview = true;
  state.user = previewUser(roleKey);
  navigate('/dashboard');
}

function authPage(register = false) {
  clearInterval(state.timer);
  document.title = `${register ? 'Buat akun' : 'Masuk'} · TransitIn`;
  $('#app').innerHTML = `<div class="auth-page"><header class="auth-brand brand">${brand}</header><main id="main" class="auth-main ${register?'register-main':''}"><section class="auth-card">
    ${register ? `<div class="invite-label">${icon('lock')} PENDAFTARAN KHUSUS UNDANGAN INTERNAL</div><h1>Buat akun pengelola</h1><p class="muted auth-subtitle">Aktifkan akses pengelolaan TransitIn.</p>
    <form id="register-form"><label for="name">Nama lengkap</label><input id="name" name="name" autocomplete="name" placeholder="Contoh: Arya Satriawansyah" minlength="2" maxlength="80" required>
    <label for="register-email">Email instansi/kantor</label><input id="register-email" name="email" type="email" autocomplete="email" placeholder="nama@instansi.id" maxlength="254" required>
    <div class="label-row"><label for="invitation">Kode undangan</label><button type="button" class="text-btn" id="fill-invite">Pakai kode uji</button></div><input id="invitation" name="invitation" placeholder="Masukkan kode undangan" maxlength="100" required><p class="field-help">Undangan diverifikasi oleh backend saat pendaftaran. Akun baru mendapat akses operator standar.</p>
    ${passwordField('password','Kata sandi','Minimal 8 karakter')}
    <div class="strength"><span id="strength">Kekuatan: belum diisi</span><span>Min. 8 karakter</span></div>
    ${passwordField('confirmation','Konfirmasi kata sandi','Ulangi kata sandi')}
    <label class="check-row terms"><input type="checkbox" id="terms" required><span>Saya menyetujui <button type="button" class="inline-link" data-info="terms">Ketentuan Layanan</button> dan <button type="button" class="inline-link" data-info="privacy">Kebijakan Privasi</button> pengelola TransitIn.</span></label>
    <p id="form-error" class="form-error" role="alert" hidden></p><button class="primary full" type="submit">Buat akun</button></form>
    <p class="auth-switch">Sudah punya akun? <a href="/login" data-route="/login">Masuk</a></p>
    <div class="note small">${icon('info')}<span>Prototipe lokal dengan validasi backend. Kode uji: <strong>TRANSITIN-ADM-2025</strong>.</span></div>` :
    `<div class="login-title"><h1>Masuk ke TransitIn</h1>${badge('● Sistem demo')}</div><p class="muted auth-subtitle">Masuk untuk mengelola dan memantau TransitIn.</p>
    <div class="demo-box"><div><span>↪ AKSES PROTOTIPE CEPAT</span><button id="fill-demo" class="text-btn" type="button">Pakai akun demo</button></div><code>admin@transitin.id · sandi123</code></div>
    <form id="login-form"><label for="email">Email operasional <span class="required">*</span></label><input id="email" name="email" type="email" placeholder="nama@transitin.id" autocomplete="username" required maxlength="254">
    ${passwordField('login-password','Kata sandi <span class="required">*</span>','Masukkan kata sandi')}
    <div class="login-options"><label class="check-row"><input id="remember" type="checkbox">Ingat saya</label><button type="button" class="text-btn" id="forgot">Lupa kata sandi?</button></div>
    <p id="form-error" class="form-error" role="alert" hidden></p><button class="primary full" type="submit">Masuk</button></form>
    <div class="auth-switch login-switch">Punya undangan pengelola? <a href="/register" data-route="/register">Aktifkan akun</a></div>
    <div class="auth-team-link"><a href="/tim" data-route="/tim">${icon('users')} Lihat Profil Anggota</a></div>`}
    </section>
    ${!register ? `<section class="auth-card preview-card" aria-label="Pratinjau role">
      <div class="login-title"><h2>Pratinjau role</h2>${badge('Data simulasi · Tanpa backend')}</div>
      <p class="muted auth-subtitle">Khusus demonstrasi frontend (mis. Vercel) saat backend lokal tidak berjalan. Terpisah dari sesi login akun sebenarnya.</p>
      <div class="preview-roles">
        ${Object.entries(ROLES).map(([key, meta]) => `<button type="button" class="secondary preview-role-btn" data-preview-role="${escape(key)}"><span>${escape(meta.label)}</span><small>Buka pratinjau</small></button>`).join('')}
      </div>
    </section>
    <div class="auth-links">© ${new Date().getFullYear()} TransitIn Indonesia <span>·</span><a href="/tim" data-route="/tim">Profil Anggota</a><span>·</span><button data-info="privacy">Kebijakan Privasi</button><button data-info="help">Bantuan Operasional</button></div>` : ''}
    </main>
    <footer class="auth-footer">© ${new Date().getFullYear()} TransitIn Operational System. Prototipe akademik.</footer></div>`;
  bindCommon();
  const form = register ? $('#register-form') : $('#login-form');
  if (register) {
    $('#fill-invite').onclick = () => { $('#invitation').value='TRANSITIN-ADM-2025'; $('#invitation').focus(); };
    $('#password').oninput = () => {
      const value = $('#password').value;
      $('#strength').textContent = `Kekuatan: ${!value?'belum diisi':value.length<8?'terlalu pendek':/[A-Z]/.test(value)&&/\d/.test(value)&&value.length>=12?'kuat':'cukup untuk demo'}`;
    };
  } else {
    $('#fill-demo').onclick = () => {$('#email').value='admin@transitin.id';$('#login-password').value='sandi123';};
    $('#forgot').onclick = forgotPassword;
    $$('[data-preview-role]').forEach(btn => btn.onclick = () => startPreview(btn.dataset.previewRole));
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const button = $('button[type=submit]',form), original = button.textContent;
    const error = $('#form-error'); error.hidden = true;
    button.disabled = true; button.textContent = 'Memproses…';
    try {
      if (register) {
        const result = await post('/register',{name:$('#name').value,email:$('#register-email').value,invitation:$('#invitation').value,password:$('#password').value,password_confirmation:$('#confirmation').value,accept_terms:$('#terms').checked});
        navigate('/login'); toast(result.message);
      } else {
        const result = await post('/login',{email:$('#email').value,password:$('#login-password').value,remember:$('#remember').checked});
        state.preview = false;
        state.user = result.user;
        navigate('/dashboard');
      }
    } catch (err) {error.textContent=err.message;error.hidden=false;}
    finally {button.disabled=false;button.textContent=original;}
  };
}

function forgotPassword() {
  showDialog('Lupa kata sandi?',`<p class="muted">Pengiriman email belum terhubung pada prototipe ini.</p><form id="reset-form"><label for="reset-email">Email akun</label><input id="reset-email" type="email" required placeholder="nama@instansi.id"><p class="form-error" id="reset-message" role="status" hidden></p><button class="primary full">Simulasikan permintaan reset</button></form>`);
  $('#reset-form').onsubmit=async e=>{e.preventDefault();const button=$('button',e.target);button.disabled=true;try{const r=await post('/forgot-password',{email:$('#reset-email').value});$('#reset-message').textContent=r.message;}catch(err){$('#reset-message').textContent=err.message;}finally{$('#reset-message').hidden=false;button.disabled=false;}};
}

const navItems = [
  ['grid','Ringkasan','overview'],
  ['users','Pengguna Aplikasi','activity'],
  ['camera','Kepadatan Stasiun','cameras'],
  ['pin','Peta Stasiun','map'],
  ['clock','Jadwal Kereta','schedules'],
];

function dashboardShell() {
  const roleMeta = ROLES[state.user.role] || ROLES.administrator;
  const allowedNav = navItems.filter(([, , id]) => hasPerm(id));
  const defaultSection = state.user.default_section || allowedNav[0]?.[2] || 'overview';
  document.title = `${roleMeta.title} · TransitIn`;

  $('#app').innerHTML = `<div class="dashboard"><aside class="sidebar" id="sidebar">
    <a class="brand" href="/dashboard" data-route="/dashboard">${brand}</a>
    <div class="nav-label">NAVIGASI OPERASIONAL</div>
    <nav>
      ${allowedNav.map(([i,t,id]) => `<button class="nav-item ${id===defaultSection?'active':''}" data-section="${id}">${icon(i)}${t}</button>`).join('')}
      <a class="nav-item" href="/tim" data-route="/tim">${icon('users')}Profil Anggota</a>
    </nav>
    <div class="sidebar-bottom">
      <div class="nav-label">PREFERENSI</div>
      <button class="nav-item" id="settings">${icon('settings')}Pengaturan</button>
      <button class="nav-item logout" id="logout">${icon('logout')}${state.preview ? 'Keluar Pratinjau' : 'Keluar'}</button>
    </div>
  </aside>
  <div class="workspace">
    <header class="topbar">
      <div class="breadcrumbs">
        <button id="mobile-menu" class="icon-btn mobile-only" aria-label="Buka navigasi" aria-expanded="false">${icon('menu')}</button>
        <span>Operasional</span><span class="muted">›</span><strong>${escape(roleMeta.title)}</strong>
      </div>
      <div class="topbar-actions">
        ${state.preview ? badge('● Pratinjau role · Simulasi', 'amber') : badge('● Simulasi aktif')}
        <button class="icon-btn notification-button" id="notifications" aria-label="Lihat notifikasi">${icon('bell')}<span class="notification-dot"></span></button>
        <button class="profile" id="profile">
          <span class="avatar">${escape(state.user.name.slice(0,1).toUpperCase())}</span>
          <span><strong id="profile-name">${escape(state.user.name)}</strong><small>${escape(state.user.role_label || 'Pengelola')}</small></span>
          ${icon('chevron')}
        </button>
      </div>
    </header>
    <main id="main" class="main-content">
      ${state.preview ? `<div class="preview-banner" role="region" aria-label="Mode Pratinjau role">
        <div><strong>Mode Pratinjau role (Data Simulasi)</strong><p class="muted">Terpisah dari sesi login akun sebenarnya. Ganti role untuk memeriksa hak akses tampilan:</p></div>
        <div class="preview-banner-tools">
          <select id="preview-switch" aria-label="Pilih pratinjau role">
            ${Object.entries(ROLES).map(([k,m]) => `<option value="${escape(k)}" ${k===state.user.role?'selected':''}>${escape(m.label)}</option>`).join('')}
          </select>
          <button type="button" class="secondary" id="exit-preview">Ke Halaman Login</button>
        </div>
      </div>` : ''}
      <section id="overview" class="page-heading">
        <div>
          <div class="heading-line"><h1>${escape(roleMeta.title)}</h1>${badge('● Data simulasi')}</div>
          <p class="muted">${escape(roleMeta.subtitle)}</p>
        </div>
        <div class="heading-tools">
          ${hasPerm('activity') ? `<div class="segments" id="period-filter"><button class="selected" data-period="today">Hari ini</button><button data-period="7d">7 hari terakhir</button><button data-period="30d">30 hari</button></div>` : ''}
          <button id="refresh" class="icon-btn refresh-btn" aria-label="Muat ulang data">${icon('refresh')}</button>
        </div>
      </section>
      <div class="error-banner" id="dashboard-error" role="alert" hidden></div>
      ${hasPerm('overview') ? `<section class="panel admin-hub" aria-label="Semua fitur dan halaman Administrator">
        <div class="section-head">
          <div>
            <h2>Semua Fitur &amp; Halaman ${badge('Akses Penuh Administrator')}</h2>
            <p class="muted">Navigasi cepat ke seluruh fitur operasional dan halaman aplikasi yang tersedia pada sistem TransitIn.</p>
          </div>
        </div>
        <div class="admin-hub-grid">
          <button type="button" class="hub-card" data-section="overview">${icon('grid')}<div><strong>Ringkasan Operasional</strong><small>Metrik utama &amp; filter periode</small></div></button>
          <button type="button" class="hub-card" data-section="activity">${icon('users')}<div><strong>Statistik Pengguna</strong><small>Grafik pengguna aktif per jam</small></div></button>
          <button type="button" class="hub-card" data-section="cameras">${icon('camera')}<div><strong>Kepadatan CCTV</strong><small>Status &amp; detail per kamera</small></div></button>
          <button type="button" class="hub-card" data-section="map">${icon('pin')}<div><strong>Peta Stasiun</strong><small>Peta skematik &amp; kepadatan</small></div></button>
          <button type="button" class="hub-card" data-section="schedules">${icon('clock')}<div><strong>Jadwal Kereta</strong><small>KRL, MRT, LRT &amp; pencarian</small></div></button>
          <a class="hub-card" href="/tim" data-route="/tim">${icon('users')}<div><strong>Profil Anggota (/tim)</strong><small>Daftar 4 anggota &amp; NIM</small></div></a>
          <button type="button" class="hub-card" id="hub-settings">${icon('settings')}<div><strong>Pengaturan Pengelola</strong><small>Nama &amp; interval muat ulang</small></div></button>
          <button type="button" class="hub-card" id="hub-notifications">${icon('bell')}<div><strong>Notifikasi Operasional</strong><small>Status kamera &amp; simulasi</small></div></button>
          <a class="hub-card" href="/register" data-route="/register">${icon('lock')}<div><strong>Halaman Pendaftaran</strong><small>Registrasi kode undangan</small></div></a>
          <a class="hub-card" href="/login" data-route="/login">${icon('shield')}<div><strong>Halaman Masuk</strong><small>Login &amp; Pratinjau role</small></div></a>
        </div>
      </section>` : ''}
      ${hasPerm('activity') ? `<section class="metrics panel" id="metrics" aria-label="Ringkasan metrik"><div class="loading">Memuat metrik…</div></section>
      <section id="activity" class="panel chart-panel"><div class="section-head"><div><h2>Pengguna aktif per jam ${badge('Akun unik')}</h2><p class="muted" id="chart-description">Aktivitas aplikasi penumpang sepanjang hari operasional.</p></div><div class="segments" id="chart-filter"><button class="selected" data-chart="today">Hari ini</button><button data-chart="yesterday">Kemarin</button></div></div><div id="chart" aria-live="polite"><div class="loading">Memuat grafik…</div></div><div class="note">${icon('info')}<span>Akun unik per jam tidak dijumlahkan langsung karena satu pengguna dapat aktif pada beberapa jam berbeda.</span></div></section>` : ''}
      ${hasPerm('cameras') ? `<section id="cameras"><div class="section-head"><div><h2>Pemantauan kepadatan CCTV stasiun ${badge('Simulasi')}</h2><p class="muted">Estimasi orang pada area kamera. Tanpa pengenalan wajah.</p></div><span class="badge" id="refresh-label">Pembaruan tampilan: 30 detik</span></div><div class="camera-grid" id="camera-grid"><div class="loading">Memuat kamera…</div></div><p class="caption">Angka kepadatan adalah data contoh per area kamera, bukan jumlah pengguna aplikasi atau total seluruh stasiun.</p></section>` : ''}
      ${hasPerm('map') ? `<section id="map" class="panel map-panel"><div class="section-head"><div><h2>Peta pemantauan stasiun ${badge('Peta skematik · Simulasi')}</h2><p class="muted">Klik stasiun untuk melihat area kamera dan jadwal terkait.</p></div><div class="map-tools"><label class="search-input">${icon('search')}<input id="map-search" type="search" aria-label="Cari stasiun pada peta" placeholder="Cari stasiun…"></label><div class="zoom-buttons"><button id="zoom-in" class="icon-btn" aria-label="Perbesar peta">${icon('plus')}</button><button id="zoom-out" class="icon-btn" aria-label="Perkecil peta">${icon('minus')}</button><button id="zoom-reset" class="icon-btn" aria-label="Reset peta">${icon('refresh')}</button></div></div></div><div id="map-canvas" class="map-canvas"></div><p class="caption" id="map-result" role="status"></p><div class="legend"><span><i class="dot green"></i>Rendah</span><span><i class="dot amber"></i>Sedang</span><span><i class="dot red"></i>Padat</span><span><i class="dot gray"></i>Tidak tersedia</span></div></section>` : ''}
      ${hasPerm('schedules') ? `<section id="schedules" class="panel schedule-panel"><div class="section-head"><div><h2>Jadwal integrasi kereta</h2><p class="muted">Contoh jadwal KRL, MRT, dan LRT. Waktu dalam WIB.</p></div><div class="schedule-filters"><div class="filter-row"><div class="segments" id="service-filter">${['Semua','KRL','MRT','LRT'].map((v,i)=>`<button data-service="${i?v:''}" class="${!i?'selected':''}">${v}</button>`).join('')}</div><select id="station-filter" aria-label="Filter stasiun"><option value="">Semua stasiun</option></select></div><label class="search-input">${icon('search')}<input type="search" id="schedule-search" placeholder="Cari stasiun atau tujuan…" aria-label="Cari jadwal"></label></div></div><div class="table-wrap"><table><thead><tr><th>Layanan</th><th>Stasiun keberangkatan</th><th>Tujuan akhir</th><th><button id="sort-time">Jadwal keberangkatan ${icon('arrow')}</button></th><th>Status jadwal</th></tr></thead><tbody id="schedule-rows"><tr><td colspan="5">Memuat jadwal…</td></tr></tbody></table></div><div class="table-footer"><span id="schedule-count"></span><span>Data simulasi · bukan jadwal resmi</span></div></section>` : ''}
      <footer class="dashboard-footer"><span>© ${new Date().getFullYear()} TransitIn · Tugas 12</span><button class="text-btn" id="http-info">${icon('code')} Lihat alur HTTP</button></footer>
    </main>
  </div></div>`;

  bindCommon();
  $$('[data-section]').forEach(b=>b.onclick=()=>{selectSection(b.dataset.section);});
  $('#mobile-menu').onclick=()=>{const open=$('#sidebar').classList.toggle('open');$('#mobile-menu').setAttribute('aria-expanded',String(open));};
  $('#logout').onclick=async()=>{
    if (state.preview) {
      state.preview = false; state.user = null; navigate('/login'); toast('Keluar dari Pratinjau role.'); return;
    }
    try{await post('/logout',{});state.user=null;navigate('/login');toast('Berhasil keluar.');}catch(err){handleError(err);}
  };
  if ($('#preview-switch')) $('#preview-switch').onchange = e => startPreview(e.target.value);
  if ($('#exit-preview')) $('#exit-preview').onclick = () => { state.preview=false; state.user=null; navigate('/login'); };

  $('#settings').onclick=settings; $('#profile').onclick=settings;
  if ($('#hub-settings')) $('#hub-settings').onclick = settings;
  const openNotifications = () => showDialog('Notifikasi operasional',`<div class="notification-item">${icon('offline')}<div><strong>CAM-08 tidak terhubung</strong><p class="muted">Tanah Abang · Peron 5. Data kepadatan belum tersedia.</p></div></div><div class="notification-item">${icon('info')}<div><strong>Mode simulasi</strong><p class="muted">Semua metrik penumpang dan CCTV berasal dari data contoh.</p></div></div>`);
  $('#notifications').onclick = openNotifications;
  if ($('#hub-notifications')) $('#hub-notifications').onclick = openNotifications;
  $('#refresh').onclick=()=>loadDashboard();

  if (hasPerm('activity')) {
    $$('[data-period]').forEach(b=>b.onclick=()=>{state.period=b.dataset.period;state.chartPeriod=state.period;$$('[data-period]').forEach(x=>x.classList.toggle('selected',x===b));$$('[data-chart]').forEach(x=>x.classList.toggle('selected',x.dataset.chart===state.chartPeriod));loadDashboard();});
    $$('[data-chart]').forEach(b=>b.onclick=async()=>{state.chartPeriod=b.dataset.chart;$$('[data-chart]').forEach(x=>x.classList.toggle('selected',x===b));try{const p=state.chartPeriod;const result=await fetchData('/activity?period='+p);if(p===state.chartPeriod&&$('#chart'))renderChart(result);}catch(err){handleError(err);}});
  }
  if (hasPerm('schedules')) {
    $$('[data-service]').forEach(b=>b.onclick=()=>{state.service=b.dataset.service;$$('[data-service]').forEach(x=>x.classList.toggle('selected',x===b));loadSchedules();});
    $('#station-filter').onchange=loadSchedules;
    let searchTimer;$('#schedule-search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(loadSchedules,200);};
    $('#sort-time').onclick=()=>{state.order=state.order==='asc'?'desc':'asc';$('#sort-time').setAttribute('aria-label',state.order==='asc'?'Urutan waktu naik':'Urutan waktu turun');loadSchedules();};
  }
  if (hasPerm('map')) {
    $('#map-search').oninput=renderMap;
    $('#zoom-in').onclick=()=>{state.zoom=Math.min(1.8,state.zoom+.2);renderMap();};
    $('#zoom-out').onclick=()=>{state.zoom=Math.max(.8,state.zoom-.2);renderMap();};
    $('#zoom-reset').onclick=()=>{state.zoom=1;$('#map-search').value='';renderMap();};
  }

  $('#http-info').onclick=()=>showDialog('Komunikasi HTTP frontend ↔ backend',`<p>Data halaman ini diambil menggunakan <code>fetch('/api/...')</code> sesuai hak akses role <strong>${escape(state.user.role_label)}</strong>.</p><ol><li>Browser mengirim GET/POST ke server frontend (port 5173).</li><li>Proxy meneruskan HTTP request ke backend (port 8000).</li><li>Backend memverifikasi sesi dan role di SQLite (HTTP 403 jika di luar izin).</li><li>Frontend menampilkan hasil JSON.</li></ol><p class="note">Pada mode Pratinjau role di Vercel, data berasal dari simulasi lokal tanpa sesi akun sebenarnya.</p>`);
  loadDashboard(); scheduleRefresh();
}

function selectSection(id) {
  document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  $$('[data-section]').forEach(x=>x.classList.toggle('active',x.dataset.section===id));
  $('#sidebar').classList.remove('open'); $('#mobile-menu').setAttribute('aria-expanded','false');
}
function scheduleRefresh() {
  clearInterval(state.timer);
  const interval=state.user.refresh_seconds;
  if ($('#refresh-label')) $('#refresh-label').textContent=interval?`Pembaruan tampilan: ${interval} detik`:'Pembaruan manual';
  if(interval && !state.preview)state.timer=setInterval(()=>{if(!document.hidden&&!refreshBusy)loadDashboard(true);},interval*1000);
}
function handleError(error) {
  if(error.status===401){state.user=null;state.preview=false;navigate('/login');toast('Sesi berakhir. Silakan masuk kembali.');}
  else if($('#dashboard-error')){$('#dashboard-error').hidden=false;$('#dashboard-error').textContent=error.message+' Tekan tombol muat ulang untuk mencoba kembali.';}
  else toast(error.message);
}
async function loadDashboard(silent=false) {
  const version=++state.loadId; refreshBusy=true;
  const refresh=$('#refresh');if(!refresh)return; refresh.disabled=true;
  if(!silent)$('#dashboard-error').hidden=true;
  try {
    const tasks = {};
    if (hasPerm('activity')) {
      tasks.summary = fetchData('/dashboard?period='+state.period);
      tasks.activity = fetchData('/activity?period='+state.chartPeriod);
    }
    if (hasPerm('cameras')) tasks.cameras = fetchData('/cameras');
    if (hasPerm('map')) tasks.stations = fetchData('/stations');

    const keys = Object.keys(tasks);
    const results = await Promise.all(Object.values(tasks));
    if (version !== state.loadId || !$('#main')) return;
    const data = Object.fromEntries(keys.map((k, i) => [k, results[i]]));

    if (data.summary && $('#metrics')) renderMetrics(data.summary);
    if (data.activity && $('#chart')) renderChart(data.activity);
    if (data.cameras && $('#camera-grid')) { state.cameras = data.cameras.items; renderCameras(); }
    if (data.stations && $('#map-canvas')) { state.stations = data.stations.items; renderMap(); }
    if (hasPerm('schedules')) await loadSchedules();
  }catch(error){if(version===state.loadId)handleError(error);}
  finally{refresh.disabled=false;refreshBusy=false;}
}

function renderMetrics(data) {
  const m=data.metrics,periodLabels={today:'Aktif hari ini',yesterday:'Aktif kemarin','7d':'Aktif 7 hari terakhir','30d':'Aktif 30 hari terakhir'};
  const values=[
    ['TOTAL AKUN TERDAFTAR',fmt(m.total_accounts),'Aplikasi penumpang','Jumlah akun penumpang dalam data simulasi.'],
    [periodLabels[state.period].toUpperCase(),fmt(m.active_users),`${(m.active_users/m.total_accounts*100).toFixed(1).replace('.',',')}% dari total basis pengguna`,'Akun unik selama periode; tidak dijumlahkan dari grafik per jam.'],
    ['SEDANG ONLINE',fmt(m.online_users),'Aktivitas dalam 5 menit terakhir','Metrik saat ini (simulasi), tidak mengikuti filter periode.'],
  ];
  if (data.cctv) {
    values.push(['CCTV TERHUBUNG',`${data.cctv.online} <small>/ ${data.cctv.total}</small>`,`${data.cctv.total-data.cctv.online} kamera offline`,'Jumlah kamera yang tersedia pada dataset contoh.']);
  }
  $('#metrics').classList.toggle('three-cols', values.length === 3);
  $('#metrics').innerHTML=values.map(([label,value,caption,tip])=>`<div class="metric"><div class="metric-label"><span>${label}</span><button class="icon-btn tiny" data-tip="${escape(tip)}" aria-label="Informasi ${escape(label)}">${icon('info')}</button></div><div class="metric-number">${value}</div><div class="metric-caption">${escape(caption)}</div></div>`).join('');
  $$('[data-tip]').forEach(b=>b.onclick=()=>showDialog('Definisi metrik',`<p>${escape(b.dataset.tip)}</p>`));
}

function renderChart(data) {
  const w=960,h=240,left=50,right=16,top=20,bottom=34;
  const values=data.items;if(!values.length){$('#chart').innerHTML='<p class="empty">Belum ada aktivitas.</p>';return;}
  const max=Math.ceil(Math.max(...values.map(d=>d.users))/400)*400;
  const x=i=>left+i*(w-left-right)/(values.length-1),y=n=>h-bottom-n/max*(h-top-bottom);
  const points=values.map((d,i)=>`${x(i)},${y(d.users)}`).join(' ');
  const area=`${left},${h-bottom} ${points} ${w-right},${h-bottom}`;
  $('#chart-description').textContent=({'7d':'Akun unik per jam pada periode 7 hari (simulasi).','30d':'Akun unik per jam pada periode 30 hari (simulasi).',yesterday:'Aktivitas akun unik pada hari sebelumnya (simulasi).',today:'Aktivitas akun unik sepanjang hari contoh (simulasi).'})[data.period];
  $('#chart').innerHTML=`<svg class="activity-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik aktivitas pengguna ${escape(data.period)}"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#164b91" stop-opacity=".22"/><stop offset="100%" stop-color="#164b91" stop-opacity=".015"/></linearGradient></defs>${[0,1,2,3,4].map(i=>`<line x1="${left}" y1="${y(max*i/4)}" x2="${w-right}" y2="${y(max*i/4)}" stroke="#e4eaf2" stroke-dasharray="3 5"/><text x="${left-12}" y="${y(max*i/4)+4}" text-anchor="end" class="axis">${fmt(max*i/4)}</text>`).join('')}<polygon points="${area}" fill="url(#chart-fill)"/><polyline points="${points}" fill="none" stroke="#164b91" stroke-width="2.5" stroke-linejoin="round"/>${values.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.users)}" r="6" fill="white" stroke="#164b91" stroke-width="2" class="chart-point" tabindex="0" aria-label="${d.hour}: ${d.users} akun"><title>${d.hour} WIB: ${fmt(d.users)} akun unik</title></circle>${i%2===0||i===values.length-1?`<text x="${x(i)}" y="${h-7}" text-anchor="middle" class="axis">${d.hour.replace(':','.')}</text>`:''}`).join('')}</svg>`;
}

function cameraVisual(c,large=false) {
  return `<div class="camera-visual ${c.online?'':'offline-visual'} ${large?'large':''}">${c.online?`<img src="/assets/${escape(c.image)}" alt="Ilustrasi area stasiun, bukan CCTV langsung"><span class="camera-id">${escape(c.id)} · ${escape(c.station)}</span><span class="camera-sim">Simulasi CCTV</span><div class="camera-overlay"><span><i class="dot ${densityClass(c.density)}"></i>EST: ${c.people===null?'—':fmt(c.people)} ORG</span><span>DATA CONTOH</span></div>`:`${icon('noCamera')}<strong>Feed tidak tersedia</strong><span>Kamera tidak terhubung</span><span class="camera-id">${escape(c.id)}</span>`}</div>`;
}
function age(c) {
  const seconds=c.age_seconds;
  return seconds<60?`${seconds} dtk sebelum snapshot`:`${Math.floor(seconds/60)} mnt sebelum snapshot`;
}
function renderCameras() {
  $('#camera-grid').innerHTML=state.cameras.map(c=>`<button class="camera-card" data-camera="${escape(c.id)}" aria-label="Lihat detail kamera ${escape(c.station)}">${cameraVisual(c)}<div class="camera-body"><div class="camera-heading"><h3>${escape(c.station)}</h3>${badge(c.density,densityClass(c.density))}</div><p class="muted">${escape(c.area)}</p><div class="camera-foot"><span class="${c.online?'online':'offline'}">${icon(c.online?'wifi':'offline')}${c.online?'Online':'Offline'}</span><span>${escape(age(c))}</span></div></div></button>`).join('');
  $$('[data-camera]').forEach(b=>b.onclick=()=>cameraDetail(b.dataset.camera));
}
async function cameraDetail(id) {
  showDialog('Detail kamera','<p class="muted">Mengambil data kamera…</p>');
  try {
    const data=await fetchData('/cameras/'+encodeURIComponent(id));if(!dialog.open)return;
    const c=data.camera;
    $('.dialog-body',dialog).innerHTML=`${cameraVisual(c,true)}<div class="detail-title"><h3>${escape(c.station)} · ${escape(c.id)}</h3>${badge(c.density,densityClass(c.density))}</div><p>${escape(c.area)}</p><dl class="detail-list"><div><dt>Estimasi orang</dt><dd>${c.people===null?'Tidak tersedia':fmt(c.people)}</dd></div><div><dt>Koneksi</dt><dd>${c.online?'Online (simulasi)':'Offline'}</dd></div><div><dt>Snapshot contoh</dt><dd>${new Date(c.updated_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB</dd></div></dl><h3>Riwayat sampel</h3><div class="history-strip">${data.history.map(h=>`<div><strong>${h.people===null?'—':h.people}</strong><small>${h.minutes_ago?'-'+h.minutes_ago+' menit':'Snapshot'}</small></div>`).join('')}</div><p class="note small">${icon('info')}Estimasi hanya untuk area kamera. Tampilan dan riwayat ini adalah simulasi.</p>`;
  } catch(err) {if(dialog.open)$('.dialog-body',dialog).textContent=err.message;}
}

function renderMap() {
  const search=($('#map-search')?.value||'').toLowerCase().trim();
  const matches=state.stations.filter(s=>s.name.toLowerCase().includes(search));
  const size=800/state.zoom,height=370/state.zoom,vx=(800-size)/2,vy=(370-height)/2;
  $('#map-canvas').innerHTML=`<svg viewBox="${vx} ${vy} ${size} ${height}" class="station-map" role="group" aria-label="Peta skematik stasiun, data simulasi"><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#d9e2ee"/></pattern></defs><rect x="-200" y="-200" width="1200" height="800" fill="url(#dots)"/><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M300 20V90L390 205V350" stroke="#186849"/><path d="M430 20V125L570 205V350" stroke="#b62828"/><path d="M70 305H245L390 205H730" stroke="#17498b"/></g><g class="map-route-label"><text x="70" y="289">KRL LINGKAR / LOOP</text><text x="402" y="330">MRT UTARA–SELATAN</text><text x="585" y="330">KRL LINTAS BOGOR</text></g>${state.stations.map(s=>{const selected=!search||matches.some(m=>m.id===s.id);return `<g class="station-marker ${selected?'':'dimmed'}" data-station="${escape(s.id)}" tabindex="0" role="button" aria-label="Stasiun ${escape(s.name)}, ${escape(s.density)}"><circle cx="${s.map_x}" cy="${s.map_y}" r="${s.id==='dukuh'||s.id==='manggarai'?16:11}" fill="white" stroke="#b3c4d8" stroke-width="2"/><circle cx="${s.map_x}" cy="${s.map_y}" r="${s.id==='dukuh'||s.id==='manggarai'?10:6}" class="marker-fill ${densityClass(s.density)}"/><text x="${s.map_x+(s.id==='hi'?-16:s.id==='dukuh'?0:18)}" y="${s.map_y+(s.id==='dukuh'?-25:3)}" text-anchor="${s.id==='hi'?'end':s.id==='dukuh'?'middle':'start'}" class="map-name">${escape(s.name)}</text><text x="${s.map_x+(s.id==='hi'?-16:s.id==='dukuh'?0:18)}" y="${s.map_y+(s.id==='dukuh'?-12:17)}" text-anchor="${s.id==='hi'?'end':s.id==='dukuh'?'middle':'start'}" class="map-caption">${escape(s.service)}</text></g>`;}).join('')}</svg>`;
  $('#map-result').textContent=search?`${matches.length} stasiun ditemukan.`:'Warna menunjukkan kondisi area kamera contoh; bukan hasil penghitungan seluruh stasiun.';
  $$('[data-station]').forEach(el=>{el.onclick=()=>stationDetail(el.dataset.station);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stationDetail(el.dataset.station);}};});
}
function stationDetail(id) {
  const s=state.stations.find(s=>s.id===id);if(!s)return;
  showDialog(s.name,`<p class="muted">Layanan ${escape(s.service)}</p>${badge(s.density,densityClass(s.density))}<p>${escape(s.scope)}</p><div class="dialog-actions">${s.camera_id&&hasPerm('cameras')?'<button class="secondary" id="station-camera">Lihat kamera</button>':'<span class="muted">Kamera tidak tersedia.</span>'}${hasPerm('schedules')?'<button class="primary" id="station-schedule">Lihat jadwal</button>':''}</div>`);
  if($('#station-camera'))$('#station-camera').onclick=()=>{dialog.close();cameraDetail(s.camera_id);};
  if($('#station-schedule'))$('#station-schedule').onclick=()=>{dialog.close();$('#station-filter').value=id;state.service='';$('#schedule-search').value='';$$('[data-service]').forEach(b=>b.classList.toggle('selected',b.dataset.service===''));loadSchedules();selectSection('schedules');};
}

async function loadSchedules() {
  if(!$('#schedule-rows'))return;
  const version=++state.scheduleId;
  const params=new URLSearchParams({service:state.service,station:$('#station-filter').value,q:$('#schedule-search').value,order:state.order});
  try {
    const data=await fetchData('/schedules?'+params);
    if(version!==state.scheduleId||!$('#schedule-rows'))return;
    if(data.stations?.length) {
      const selected=$('#station-filter').value;
      $('#station-filter').innerHTML='<option value="">Semua stasiun</option>'+data.stations.map(s=>`<option value="${escape(s.id)}">${escape(s.name)}</option>`).join('');
      $('#station-filter').value=selected;
    }
    $('#schedule-rows').innerHTML=data.items.length?data.items.map(j=>`<tr><td>${badge(j.service,j.service==='KRL'?'red':j.service==='MRT'?'blue':'gray')}</td><td>${escape(j.station)}</td><td class="muted">${escape(j.destination)}</td><td class="departure">${escape(j.departure.replace(':','.'))}</td><td>${badge('● '+j.status)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">Tidak ada jadwal yang sesuai. Ubah pencarian atau filter stasiun.</td></tr>';
    $('#schedule-count').textContent=`${data.items.length} jadwal ditampilkan`;
  }catch(err){if(version===state.scheduleId&&$('#schedule-rows')){$('#schedule-rows').innerHTML='<tr><td colspan="5" class="empty">Jadwal gagal dimuat. Gunakan tombol muat ulang.</td></tr>';handleError(err);}}
}
function settings() {
  if (state.preview) {
    showDialog('Profil Pratinjau', `<p class="muted">Anda sedang berada di mode <strong>Pratinjau role</strong> (${escape(state.user.role_label)}). Pengaturan akun hanya aktif saat masuk menggunakan backend lokal.</p><button class="primary" id="preview-ok">Mengerti</button>`);
    $('#preview-ok').onclick = () => dialog.close();
    return;
  }
  showDialog('Pengaturan pengelola',`<form id="settings-form"><label for="settings-name">Nama pengelola</label><input id="settings-name" value="${escape(state.user.name)}" required minlength="2" maxlength="80"><label>Email</label><p class="muted">${escape(state.user.email)}</p><label>Role akses</label><p class="muted">${escape(state.user.role_label)}</p><label for="settings-interval">Interval pemuatan ulang data</label><select id="settings-interval">${[[0,'Manual'],[30,'30 detik'],[60,'60 detik']].map(([v,t])=>`<option value="${v}" ${state.user.refresh_seconds===v?'selected':''}>${t}</option>`).join('')}</select><p class="field-help">Memuat ulang data backend. Dataset simulasi tidak berubah menjadi data langsung.</p><p id="settings-error" role="alert" class="form-error" hidden></p><button class="primary full" type="submit">Simpan perubahan</button></form>`);
  $('#settings-form').onsubmit=async e=>{e.preventDefault();const b=$('button',e.target);b.disabled=true;try{const result=await post('/settings',{name:$('#settings-name').value,refresh_seconds:Number($('#settings-interval').value)});state.user=result.user;$('#profile-name').textContent=state.user.name;$('.avatar').textContent=state.user.name[0].toUpperCase();scheduleRefresh();dialog.close();toast(result.message);}catch(err){$('#settings-error').hidden=false;$('#settings-error').textContent=err.message;}finally{b.disabled=false;}};
}

function navigate(path, replace = false) {
  if(dialog.open)dialog.close();clearInterval(state.timer);
  state.loadId++;state.scheduleId++;
  (replace?history.replaceState:history.pushState).call(history,{},'',path);
  renderRoute();window.scrollTo(0,0);
}
function renderRoute() {
  if(location.pathname==='/tim')return teamPage();
  if(location.pathname==='/register')return authPage(true);
  if(location.pathname==='/dashboard'&&state.user){state.period='today';state.chartPeriod='today';state.service='';return dashboardShell();}
  if(location.pathname!=='/login')history.replaceState({},'','/login');
  authPage();
}
window.addEventListener('popstate',()=>{clearInterval(state.timer);state.loadId++;state.scheduleId++;renderRoute();});

try {
  const session=await api('/me');state.user=session.user;
  if(location.pathname==='/'||location.pathname==='/login')history.replaceState({},'','/dashboard');
}catch(err){if(err.status!==401&&err.status!==0&&location.pathname!=='/tim')toast(err.message);}
renderRoute();
