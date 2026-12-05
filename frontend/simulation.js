/** Static team profile metadata & offline simulation fixtures for Vercel / Pratinjau role. */

export const TEAM_MEMBERS = [
  {
    name: 'Mochammad Kresna Satriawansyah',
    nim: '103012430030',
    initials: 'MK',
    role: 'administrator',
    roleLabel: 'Administrator',
    email: 'admin@transitin.id',
    responsibility: 'Mengelola seluruh fitur operasional TransitIn termasuk ringkasan, statistik pengguna, kepadatan CCTV, peta stasiun, dan jadwal kereta.',
  },
  {
    name: 'Rizky Febriyanto',
    nim: '103012400173',
    initials: 'RF',
    role: 'analis_pengguna',
    roleLabel: 'Analis Pengguna',
    email: 'rizky@transitin.id',
    responsibility: 'Memantau statistik penggunaan aplikasi, grafik pengguna aktif per jam, serta melakukan analisis berdasarkan filter periode.',
  },
  {
    name: 'Muhammad Husni Naufal Kurniawan',
    nim: '103012400034',
    initials: 'MH',
    role: 'operator_stasiun',
    roleLabel: 'Operator Pemantauan Stasiun',
    email: 'husni@transitin.id',
    responsibility: 'Memantau tingkat kepadatan per kamera, status koneksi CCTV, detail kamera, dan peta kepadatan stasiun.',
  },
  {
    name: 'Dafa Izul Haq',
    nim: '103012400316',
    initials: 'DI',
    role: 'operator_jadwal',
    roleLabel: 'Operator Jadwal Kereta',
    email: 'dafa@transitin.id',
    responsibility: 'Memantau jadwal KRL, MRT, dan LRT serta melakukan pencarian, filter stasiun atau moda, dan pengurutan keberangkatan.',
  },
];

export const ROLES = {
  administrator: {
    label: 'Administrator',
    default_section: 'overview',
    title: 'Ringkasan operasional',
    subtitle: 'Penggunaan aplikasi dan kondisi stasiun dalam satu tampilan.',
    permissions: ['overview', 'activity', 'cameras', 'map', 'schedules'],
  },
  analis_pengguna: {
    label: 'Analis Pengguna',
    default_section: 'activity',
    title: 'Statistik pengguna',
    subtitle: 'Analisis penggunaan aplikasi penumpang dan grafik pengguna aktif.',
    permissions: ['activity'],
  },
  operator_stasiun: {
    label: 'Operator Pemantauan Stasiun',
    default_section: 'cameras',
    title: 'Pemantauan stasiun',
    subtitle: 'Kepadatan per kamera, status CCTV, dan peta kepadatan stasiun.',
    permissions: ['cameras', 'map'],
  },
  operator_jadwal: {
    label: 'Operator Jadwal Kereta',
    default_section: 'schedules',
    title: 'Jadwal kereta',
    subtitle: 'Pemantauan keberangkatan KRL, MRT, dan LRT lintas stasiun.',
    permissions: ['schedules'],
  },
};

const BASE_POINTS = [340, 405, 535, 780, 1140, 1250, 960, 450, 390, 740, 1120, 1200, 1150, 980, 770, 650, 480, 350];
const ANALYTICS = {
  today: { period: 'today', total_accounts: 12480, active_users: 1284, online_users: 186 },
  yesterday: { period: 'yesterday', total_accounts: 12452, active_users: 1183, online_users: 186 },
  '7d': { period: '7d', total_accounts: 12480, active_users: 5840, online_users: 186 },
  '30d': { period: '30d', total_accounts: 12480, active_users: 10260, online_users: 186 },
};
const STATIONS = [
  { id: 'dukuh', name: 'Dukuh Atas', service: 'MRT / LRT', map_x: 390, map_y: 205, camera_id: 'CAM-01', density: 'Sedang', scope: 'Area kamera contoh; bukan total stasiun' },
  { id: 'manggarai', name: 'Manggarai', service: 'KRL', map_x: 570, map_y: 205, camera_id: 'CAM-04', density: 'Padat', scope: 'Area kamera contoh; bukan total stasiun' },
  { id: 'sudirman', name: 'Sudirman', service: 'KRL', map_x: 335, map_y: 247, camera_id: 'CAM-02', density: 'Rendah', scope: 'Area kamera contoh; bukan total stasiun' },
  { id: 'tanah', name: 'Tanah Abang', service: 'KRL', map_x: 185, map_y: 305, camera_id: 'CAM-08', density: 'Tidak tersedia', scope: 'Area kamera contoh; bukan total stasiun' },
  { id: 'hi', name: 'Bundaran HI', service: 'MRT', map_x: 300, map_y: 90, camera_id: null, density: 'Tidak tersedia', scope: 'Area kamera contoh; bukan total stasiun' },
  { id: 'juanda', name: 'Juanda', service: 'KRL', map_x: 430, map_y: 70, camera_id: null, density: 'Tidak tersedia', scope: 'Area kamera contoh; bukan total stasiun' },
];
const CAMERAS = [
  { id: 'CAM-01', station_id: 'dukuh', station: 'Dukuh Atas', area: 'Peron 1 (arah Lebak Bulus)', people: 42, online: true, age_seconds: 60, density: 'Sedang', image: 'station-simulation.png', updated_at: new Date().toISOString() },
  { id: 'CAM-04', station_id: 'manggarai', station: 'Manggarai', area: 'Peron 3 (lintas Bogor)', people: 96, online: true, age_seconds: 30, density: 'Padat', image: 'station-simulation.png', updated_at: new Date().toISOString() },
  { id: 'CAM-02', station_id: 'sudirman', station: 'Sudirman', area: 'Hall barat (tap gate)', people: 18, online: true, age_seconds: 120, density: 'Rendah', image: 'station-simulation.png', updated_at: new Date().toISOString() },
  { id: 'CAM-08', station_id: 'tanah', station: 'Tanah Abang', area: 'Peron 5', people: null, online: false, age_seconds: 2700, density: 'Tidak tersedia', image: '', updated_at: new Date().toISOString() },
];
const SCHEDULES = [
  { id: 1, service: 'KRL', station_id: 'manggarai', station: 'Manggarai', destination: 'Bogor', departure: '14:40', status: 'Terjadwal' },
  { id: 2, service: 'KRL', station_id: 'sudirman', station: 'Sudirman', destination: 'Tanah Abang', departure: '14:45', status: 'Terjadwal' },
  { id: 3, service: 'MRT', station_id: 'dukuh', station: 'Dukuh Atas', destination: 'Lebak Bulus', departure: '14:50', status: 'Terjadwal' },
  { id: 4, service: 'KRL', station_id: 'juanda', station: 'Juanda', destination: 'Jakarta Kota', departure: '14:55', status: 'Terjadwal' },
  { id: 5, service: 'LRT', station_id: 'dukuh', station: 'Dukuh Atas', destination: 'Harjamukti', departure: '15:02', status: 'Terjadwal' },
  { id: 6, service: 'MRT', station_id: 'hi', station: 'Bundaran HI', destination: 'Lebak Bulus', departure: '15:10', status: 'Terjadwal' },
  { id: 7, service: 'KRL', station_id: 'tanah', station: 'Tanah Abang', destination: 'Rangkasbitung', departure: '15:15', status: 'Terjadwal' },
];

export function previewUser(roleKey) {
  const member = TEAM_MEMBERS.find(m => m.role === roleKey) || TEAM_MEMBERS[0];
  const meta = ROLES[member.role];
  return {
    id: 0,
    name: member.name,
    email: member.email,
    nim: member.nim,
    role: member.role,
    role_label: meta.label,
    default_section: meta.default_section,
    permissions: [...meta.permissions],
    refresh_seconds: 0,
  };
}

export function previewApi(path, permissions) {
  const [pathname, qs = ''] = path.split('?');
  const params = new URLSearchParams(qs);
  if (pathname === '/dashboard') {
    const period = params.get('period') || 'today';
    const data = { metrics: ANALYTICS[period] || ANALYTICS.today, sample: true, updated_at: new Date().toISOString() };
    if (permissions.includes('cameras')) data.cctv = { total: 4, online: 3 };
    return data;
  }
  if (pathname === '/activity') {
    const period = params.get('period') || 'today';
    const scale = { today: 1, yesterday: 0.92, '7d': 3.5, '30d': 6.5 }[period] || 1;
    return {
      period,
      sample: true,
      items: BASE_POINTS.map((p, i) => ({ hour: `${String(i + 4).padStart(2, '0')}:00`, users: Math.floor(p * scale) })),
    };
  }
  if (pathname === '/cameras') return { items: CAMERAS, sample: true };
  if (pathname.startsWith('/cameras/')) {
    const id = pathname.split('/').pop();
    const camera = CAMERAS.find(c => c.id === id) || CAMERAS[0];
    const history = [30, 20, 10, 0].map((m, idx) => ({
      minutes_ago: m,
      people: camera.online ? Math.max(0, camera.people + [-10, -4, 3, 0][idx]) : null,
    }));
    return { camera, history, sample: true };
  }
  if (pathname === '/stations') return { items: STATIONS, sample: true };
  if (pathname === '/schedules') {
    const service = params.get('service') || '';
    const station = params.get('station') || '';
    const q = (params.get('q') || '').toLowerCase().trim();
    const order = params.get('order') === 'desc' ? 'desc' : 'asc';
    const items = SCHEDULES.filter(s =>
      (!service || s.service === service) &&
      (!station || s.station_id === station) &&
      (!q || s.station.toLowerCase().includes(q) || s.destination.toLowerCase().includes(q))
    ).sort((a, b) => order === 'desc' ? b.departure.localeCompare(a.departure) : a.departure.localeCompare(b.departure));
    return { items, stations: STATIONS.map(({ id, name }) => ({ id, name })), sample: true };
  }
  return {};
}
