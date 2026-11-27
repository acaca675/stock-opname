const { hitung, angka, fmt, desimal, perluIsiRoll } = Hitung;
const $ = id => document.getElementById(id);
const K_ITEM = 'so_item_v2', K_REKAP = 'so_rekap_v2';
const muat = k => { try { const a = JSON.parse(localStorage.getItem(k)); return Array.isArray(a) ? a : []; } catch { return []; } };
let custom = muat(K_ITEM), rekap = muat(K_REKAP), item = null, hasil = null;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const semua = () => [...MASTER, ...custom];
const LABEL = { MATCH: 'Sesuai', WARNING: 'Periksa', CRITICAL: 'Hitung ulang' };
const INPUT = ['utuh', 'isi', 'kotor', 'tare', 'sisa', 'beratRoll', 'sistem'];
let tToast;
function toast(t) { $('toast').textContent = t; $('toast').style.display = 'block'; clearTimeout(tToast); tToast = setTimeout(() => $('toast').style.display = 'none', 3500); }
function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast('Gagal menyimpan di perangkat ini. Segera salin laporan.'); return false; } }

function isiPilihan() {
  const q = $('cari').value.trim().toLowerCase(), lama = item?.code;
  const cocok = semua().filter(i => !q || (i.code + ' ' + i.name).toLowerCase().includes(q));
  $('pilih').innerHTML = cocok.length ? cocok.map(i => `<option value="${esc(i.code)}">${esc(i.name)} · ${esc(i.code)}</option>`).join('') : '<option value="">Material tidak ditemukan</option>';
  if (cocok.some(i => i.code === lama)) $('pilih').value = lama;
  if ($('pilih').value !== lama) gantiItem(); else hitungUlang();
}
function gantiItem() {
  item = semua().find(i => i.code === $('pilih').value) || null;
  kosongkan();
}
function kosongkan() {
  INPUT.forEach(i => $(i).value = '');
  if (item) {
    $('tare').value = String(item.tare || 0).replace('.', ',');
    $('uom').textContent = item.uom;
    $('l-utuh').firstChild.textContent = item.type === 'pack' ? `${item.unit} utuh/segel` : 'Kemasan utuh';
    $('l-isi').hidden = item.type === 'pack'; $('l-isi').firstChild.textContent = `Isi per kemasan (${item.uom})`;
    $('l-sisa').hidden = $('l-roll').hidden = !perluIsiRoll(item);
    $('l-sisa').firstChild.textContent = `Sisa roll diukur (${item.uom})`;
    $('l-res').hidden = item.type !== 'weight';
    const kembar = item.type === 'weight' ? semua().filter(i => i.unitKg === item.unitKg && i.name === item.name).length : 0;
    $('spek').textContent = `${item.code}\n` + (item.type === 'weight' ? `1 pcs = ${fmt(item.unitKg * 1000, 4)} gram` : `1 ${item.unit} = ${fmt(item.conv)} ${item.uom}`)
      + (item.tare ? `\nTare acuan ${fmt(item.tare)} kg, timbang wadah asli bila berbeda.` : '')
      + (item.unitKg < 0.001 ? '\n⚠ Ultra-ringan: pakai timbangan presisi.' : '')
      + (kembar > 1 ? `\n⚠ ${kembar} kode ${item.name} beratnya sama. Cek kode di label.` : '');
  } else $('spek').textContent = 'Ubah kata pencarian.';
  hitungUlang();
}
function hitungUlang() {
  const g = angka($('res').value);
  $('infoRes').textContent = item?.type === 'weight' && g > 0 ? `Satu angka terkecil timbangan (${fmt(g, 3)} g) setara ${fmt(g / (item.unitKg * 1000), 2)} pcs.` : '';
  if (!item) { hasil = null; } else hasil = hitung(item, Object.fromEntries(INPUT.map(i => [i, $(i).value])));
  const ok = hasil && !hasil.errors.length;
  $('oFisik').textContent = ok ? fmt(hasil.fisik, desimal(item.uom)) : '–';
  $('oUom').textContent = item?.uom || '';
  $('oRumus').textContent = ok ? hasil.rumus : '';
  $('oNet').textContent = ok ? fmt(hasil.net, 5) : '–';
  const s = $('oStatus'); s.className = 'status ' + (hasil?.status || '');
  s.textContent = hasil?.status ? `${LABEL[hasil.status]} · selisih ${tanda(hasil.selisih)} ${item.uom} (${persen(hasil.persen)})` : 'Isi hasil hitung dan stok sistem';
  const kosong = !INPUT.some(i => i !== 'tare' && $(i).value);
  $('oPesan').innerHTML = hasil && !kosong ? hasil.errors.map(t => `<li class="e">${esc(t)}</li>`).join('') + hasil.warnings.map(t => `<li>${esc(t)}</li>`).join('') : '';
  $('simpan').disabled = !(ok && hasil.status);
}
const tanda = n => (n > 0 ? '+' : '') + fmt(n);
const persen = p => p === null ? 'sistem 0' : fmt(p, 2) + '%';

function simpan() {
  hitungUlang(); if ($('simpan').disabled) return;
  if (rekap.some(r => r.code === item.code) && !confirm('Kode ini sudah ada di rekap. Bila beda rak, stok sistem harus dibandingkan dengan TOTAL semua rak. Tetap simpan?')) return;
  const { errors, warnings, rumus, ...h } = hasil;
  rekap.unshift({ ...h, id: Date.now(), waktu: new Date().toLocaleString('id-ID'), catatan: $('catatan').value.trim(), code: item.code, name: item.name, uom: item.uom });
  if (tulis(K_REKAP, rekap)) toast('Tersimpan.');
  kosongkan(); gambar();
}
function gambar() {
  $('jml').textContent = rekap.length;
  const n = s => rekap.filter(r => r.status === s).length;
  $('kpi').innerHTML = `<div>Total baris<b>${rekap.length}</b></div>` + Object.keys(LABEL).map(s => `<div class="${s}">${LABEL[s]}<b>${n(s)}</b></div>`).join('');
  const f = $('saring').value, list = rekap.filter(r => !f || r.status === f);
  $('daftar').innerHTML = list.map(r => `<div class="card"><div class="baris"><div><b>${esc(r.name)}</b><br><span class="kecil">${esc(r.code)}<br>${esc(r.waktu)} ${esc(r.catatan)}</span></div><button class="sekunder" data-id="${Number(r.id)}">Hapus</button></div><p>Fisik <b>${fmt(r.fisik)}</b> · Sistem ${fmt(r.sistem)} ${esc(r.uom)}</p><div class="status ${LABEL[r.status] ? r.status : ''}">${LABEL[r.status]} · ${tanda(r.selisih)} ${esc(r.uom)} (${persen(r.persen)})</div></div>`).join('') || '<div class="card">Belum ada data.</div>';
}
function laporan() {
  const n = s => rekap.filter(r => r.status === s).length;
  return `*LAPORAN STOCK OPNAME*\n${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}\n${rekap.length} baris | Sesuai ${n('MATCH')} | Periksa ${n('WARNING')} | Hitung ulang ${n('CRITICAL')}\n\n`
    + rekap.map((r, i) => `${i + 1}. *${r.name}* (${r.code}) ${r.catatan}\nFisik ${fmt(r.fisik)} | Sistem ${fmt(r.sistem)} | Selisih ${tanda(r.selisih)} ${r.uom} (${persen(r.persen)}) ${LABEL[r.status]}`).join('\n');
}
function unduh(nama, isi, tipe) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
const hari = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
function buatCSV() {
  const teks = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const num = v => v === null ? '' : String(v).replace('.', ',');
  const head = ['Waktu', 'Lokasi/Operator', 'Kode', 'Material', 'UoM', 'Kemasan Utuh', 'Berat Kotor (kg)', 'Tare (kg)', 'Berat Bersih (kg)', 'Fisik', 'Sistem', 'Selisih', 'Persen', 'Status'];
  return '﻿' + [head.join(';'), ...rekap.map(r => [teks(r.waktu), teks(r.catatan), teks(r.code), teks(r.name), teks(r.uom), ...[r.utuh, r.kotor, r.tare, r.net, r.fisik, r.sistem, r.selisih, r.persen === null ? null : Hitung.bulat(r.persen, 2)].map(num), teks(LABEL[r.status])].join(';'))].join('\r\n');
}
function gambarCustom() {
  $('custom').innerHTML = custom.map(i => `<div class="card baris"><div><b>${esc(i.name)}</b><br><span class="kecil">${esc(i.code)} · ${fmt(i.unitKg, 6)} kg/pcs</span></div><button class="sekunder" data-code="${esc(i.code)}">Hapus</button></div>`).join('');
}

$('cari').oninput = isiPilihan; $('pilih').onchange = gantiItem;
[...INPUT, 'res'].forEach(i => $(i).oninput = hitungUlang);
$('reset').onclick = kosongkan; $('simpan').onclick = simpan; $('saring').onchange = gambar;
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('nav button').forEach(x => x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== 'v-' + b.dataset.v); scrollTo(0, 0); };
$('daftar').onclick = e => { const id = Number(e.target.dataset.id); if (id && confirm('Hapus baris ini?')) { rekap = rekap.filter(r => r.id !== id); tulis(K_REKAP, rekap); gambar(); } };
const perluData = () => rekap.length || (toast('Rekap masih kosong.'), false);
$('wa').onclick = () => perluData() && (rekap.length > 25 ? toast('Rekap panjang: gunakan Salin laporan atau CSV.') : open('https://wa.me/?text=' + encodeURIComponent(laporan()), '_blank'));
$('salin').onclick = async () => { if (!perluData()) return; try { await navigator.clipboard.writeText(laporan()); toast('Laporan disalin.'); } catch { toast('Gagal menyalin. Gunakan Unduh CSV.'); } };
$('csv').onclick = () => perluData() && unduh(`stock-opname-${hari()}.csv`, buatCSV(), 'text/csv;charset=utf-8');
$('hapus').onclick = () => { if (perluData() && confirm('Hapus SEMUA rekap? Tidak bisa dibatalkan.')) { rekap = []; tulis(K_REKAP, rekap); gambar(); } };
$('backup').onclick = () => unduh(`cadangan-opname-${hari()}.json`, JSON.stringify({ custom, rekap }), 'application/json');
$('pulih').onchange = async e => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    const itemOk = i => i && typeof i.code === 'string' && typeof i.name === 'string' && i.unitKg > 0;
    const barisOk = r => r && Number.isFinite(r.id) && Number.isFinite(r.fisik) && Number.isFinite(r.sistem) && LABEL[r.status] && typeof r.code === 'string';
    if (!d.custom.every(itemOk) || !d.rekap.every(barisOk)) throw 0;
    d.custom.forEach(i => { if (!semua().some(x => x.code === i.code)) custom.push({ code: i.code, name: i.name, unitKg: Number(i.unitKg), tare: Number(i.tare) || 0, type: 'weight', uom: 'pcs' }); });
    d.rekap.forEach(r => { if (!rekap.some(x => x.id === r.id)) rekap.push(r); });
    rekap.sort((a, b) => b.id - a.id); tulis(K_ITEM, custom); tulis(K_REKAP, rekap); gambar(); gambarCustom(); isiPilihan(); toast('Data dipulihkan.');
  } catch { toast('File cadangan tidak valid.'); }
  e.target.value = '';
};
$('sQty').oninput = $('sKg').oninput = () => { const q = angka($('sQty').value, true), w = angka($('sKg').value); if (q > 0 && w > 0) $('unitKg').value = String(Number((w / q).toPrecision(8))).replace('.', ','); };
$('form').onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), code = f.code.trim(), name = f.name.trim(), unitKg = angka(f.unitKg), tare = angka(f.tare) ?? 0;
  if (!code || !name || !(unitKg > 0) || !(tare >= 0)) return toast('Periksa kembali isian.');
  if (semua().some(i => i.code.toLowerCase() === code.toLowerCase())) return toast('Kode item sudah terdaftar.');
  custom.push({ code, name, unitKg, tare, type: 'weight', uom: 'pcs' }); tulis(K_ITEM, custom);
  e.target.reset(); gambarCustom(); $('cari').value = ''; isiPilihan(); $('pilih').value = code; gantiItem(); toast('Material ditambahkan.');
};
$('custom').onclick = e => { const c = e.target.dataset.code; if (c && confirm('Hapus material ini?')) { custom = custom.filter(i => i.code !== c); tulis(K_ITEM, custom); gambarCustom(); isiPilihan(); } };
$('res').value = '';
isiPilihan(); gambar(); gambarCustom();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => $('net').textContent = 'Siap offline · data tersimpan di perangkat ini');
navigator.storage?.persist?.();
