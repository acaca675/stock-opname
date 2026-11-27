/* Logika hitung murni (dipakai aplikasi dan tes) */
(function (g) {
  const bulat = (n, d) => Number(Math.round(Number(n + 'e' + d)) + 'e-' + d) || 0;
  const rapikan = n => Number(n.toPrecision(12));

  // Koma atau titik = desimal. bulatSaja: "1.250" dibaca 1250 (ribuan).
  function angka(teks, bulatSaja) {
    let s = String(teks ?? '').trim().replace(/\s/g, '');
    if (s === '') return null;
    if (bulatSaja) {
      if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
      return /^\d+$/.test(s) ? Number(s) : NaN;
    }
    return /^(\d+([.,]\d*)?|[.,]\d+)$/.test(s) ? Number(s.replace(',', '.')) : NaN;
  }

  const desimal = uom => uom === 'pcs' ? 0 : 3;
  const perluIsiRoll = it => it.type === 'pack' && it.uom !== 'kg';

  /* in: utuh, isi, kotor, tare, sisa, beratRoll (string), sistem (string) */
  function hitung(item, v) {
    const e = [], w = [];
    const baca = (key, label, int) => {
      const n = angka(v[key], int);
      if (Number.isNaN(n)) e.push(label + (int ? ' harus bilangan bulat.' : ' tidak valid. Tulis tanpa pemisah ribuan, contoh 12,5.'));
      return Number.isNaN(n) ? null : n;
    };
    const utuh = baca('utuh', 'Jumlah kemasan utuh', true);
    const isi = item.type === 'pack' ? item.conv : baca('isi', 'Isi per kemasan', item.uom === 'pcs');
    const kotor = baca('kotor', 'Berat kotor');
    const tare = baca('tare', 'Berat wadah (tare)') ?? 0;
    const sisa = perluIsiRoll(item) ? baca('sisa', 'Panjang/luas sisa') : null;
    const beratRoll = perluIsiRoll(item) ? baca('beratRoll', 'Berat bersih 1 roll utuh') : null;
    const sistem = baca('sistem', 'Stok sistem', item.uom === 'pcs');

    if (utuh === null && kotor === null && sisa === null) e.push('Isi hasil hitung fisik (ketik 0 bila barang memang kosong).');
    if (utuh > 0 && item.type !== 'pack' && !(isi > 0)) e.push('Isi per kemasan wajib diisi bila ada kemasan utuh.');
    let net = 0;
    if (kotor > 0) {
      if (kotor < tare) e.push('Berat kotor lebih kecil dari berat wadah. Periksa timbangan atau tare.');
      else net = rapikan(kotor - tare);
      if (tare === 0) w.push('Tare 0 kg: pastikan wadah/plastik sudah dinolkan di timbangan.');
    }
    const dariUtuh = (utuh || 0) * (item.type === 'pack' ? item.conv : (isi || 0));
    let parsial = 0, rumusParsial = '';
    if (item.type === 'weight') {
      parsial = rapikan(net / item.unitKg);
      rumusParsial = `${fmt(net, 5)} kg ÷ ${fmt(item.unitKg, 6)} kg`;
    } else if (item.uom === 'kg') {
      parsial = net; rumusParsial = `${fmt(net, 5)} kg bersih`;
      if (net > item.conv) w.push(`Sisa timbang melebihi isi 1 ${item.unit} (${fmt(item.conv, 3)} kg). Periksa tare.`);
    } else {
      if (sisa !== null && kotor > 0) e.push('Pilih satu cara untuk sisa roll: ukur panjang ATAU timbang.');
      if (sisa !== null) { parsial = sisa; rumusParsial = `${fmt(sisa, 3)} ${item.uom} diukur`; }
      else if (kotor > 0) {
        if (!(beratRoll > 0)) e.push(`Sisa roll tidak bisa dihitung dari kg tanpa "berat bersih 1 roll utuh". Isi kolom itu atau ukur sisanya dalam ${item.uom}.`);
        else { parsial = rapikan(net / beratRoll * item.conv); rumusParsial = `${fmt(net, 5)} ÷ ${fmt(beratRoll, 5)} kg × ${fmt(item.conv, 3)} ${item.uom}`; }
      }
      if (parsial > item.conv) w.push(`Sisa melebihi isi 1 ${item.unit} utuh. Periksa kembali.`);
    }
    const d = desimal(item.uom);
    const mentah = rapikan(dariUtuh + parsial);
    const fisik = bulat(mentah, d);
    let selisih = null, persen = null, status = null;
    if (sistem !== null && !e.length) {
      selisih = bulat(fisik - sistem, d);
      persen = sistem === 0 ? (fisik === 0 ? 0 : null) : rapikan(Math.abs(selisih) / sistem * 100);
      status = persen === null || persen > 3 ? 'CRITICAL' : persen < 1 ? 'MATCH' : 'WARNING';
    }
    const rumus = (utuh > 0 ? `${utuh} utuh × ${fmt(item.type === 'pack' ? item.conv : isi, 3)} = ${fmt(dariUtuh, 3)}  +  ` : '')
      + (rumusParsial || '0') + ` = ${fmt(mentah, 3)} ${item.uom}` + (mentah !== fisik ? ` → dibulatkan ${fmt(fisik, d)}` : '');
    return { errors: e, warnings: w, utuh: utuh || 0, isi, kotor: kotor || 0, tare, net, mentah, fisik, sistem, selisih, persen, status, rumus };
  }
  function fmt(n, d = 3) { return Number(n).toLocaleString('id-ID', { maximumFractionDigits: d }); }

  g.Hitung = { angka, hitung, fmt, bulat, desimal, perluIsiRoll };
  if (typeof module !== 'undefined') module.exports = g.Hitung;
})(typeof window !== 'undefined' ? window : globalThis);
