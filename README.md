# Stock Opname Gudang

Aplikasi web (PWA) untuk menghitung stok fisik dari hasil timbang atau ukur, membandingkannya dengan stok sistem, dan membuat laporan selisih. Dirancang untuk dipakai operator di depan rak melalui HP, termasuk saat offline.

![HTML](https://img.shields.io/badge/HTML-CSS-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-tanpa%20library-yellow) ![PWA](https://img.shields.io/badge/PWA-offline-blue)

**Demo web:** _belum tersedia, akan diisi setelah deploy ke Netlify_

---

## Daftar Isi
[Ringkasan](#ringkasan) · [Tampilan](#tampilan-aplikasi) · [Fitur](#fitur) · [Cara Pakai](#cara-pakai) · [Perhitungan](#metode-perhitungan) · [Hasil](#hasil-dan-pengujian) · [Instalasi](#instalasi-dan-deploy) · [Struktur](#struktur-proyek) · [Batasan](#batasan-dan-pengembangan)

## Ringkasan

| Aspek | Keterangan |
|---|---|
| **Masalah** | Salah hitung konversi berat ke jumlah, wadah (tare) ikut terhitung, salah salin rekap kertas, dan barang kecil sering selisih |
| **Solusi** | Rumus terkunci per material, validasi input, status selisih otomatis, rekap digital |
| **Pengguna** | Operator gudang dan admin inventory |
| **Data master** | 27 material: fasteners, komponen kecil, tinta, grease, tape, membrane, packing belt |
| **Teknologi** | HTML, CSS, JavaScript murni, Service Worker, Web App Manifest, localStorage |
| **Ukuran aplikasi** | Sekitar 35 KB (folder `public`) |

## Tampilan Aplikasi

> Angka pada screenshot adalah data contoh.

### Desktop
![Halaman hitung di desktop](docs/screenshots/desktop-hitung.png)

### HP
| Hasil hitung | Rekap |
|:---:|:---:|
| <img src="docs/screenshots/hp-hasil.png" width="300" alt="Hasil hitung"> | <img src="docs/screenshots/hp-rekap.png" width="300" alt="Rekap opname"> |
| **Tambah material** | **Panduan** |
| <img src="docs/screenshots/hp-material.png" width="300" alt="Tambah material"> | <img src="docs/screenshots/hp-panduan.png" width="300" alt="Panduan"> |

## Fitur
- **Konversi otomatis** dari berat, kemasan utuh, atau panjang sisa roll.
- **Validasi input:** berat kotor di bawah tare, data kosong, dan format angka salah akan ditolak.
- **Audit selisih** dengan tiga status: Sesuai, Periksa, Hitung ulang.
- **Rekap** dengan waktu, lokasi/operator, dan filter status.
- **Laporan** ke WhatsApp, salin teks, atau CSV untuk Excel (pemisah `;`, desimal koma).
- **Tambah material** dengan kalibrasi sampel (berat sampel ÷ jumlah).
- **Cadangkan dan pulihkan** data dalam file JSON.
- **Offline** setelah dibuka sekali; dapat dipasang di layar utama HP.

## Cara Pakai

| No | Langkah | Hasil |
|:--:|---|---|
| 1 | Cari lalu pilih material, cocokkan kode dengan label rak | Spesifikasi material tampil |
| 2 | Isi kemasan utuh, berat kotor, dan tare (atau sisa roll) | Stok fisik terhitung |
| 3 | Isi stok sistem | Selisih dan status muncul |
| 4 | Tekan **Simpan ke rekap** | Masuk daftar rekap |
| 5 | Buka **Rekap**, kirim laporan atau unduh CSV | Laporan diterima admin |

Angka boleh memakai koma atau titik sebagai desimal. Jangan memakai pemisah ribuan pada kolom berat.

**Pasang di HP:** Android (Chrome): menu ⋮ → *Instal aplikasi* / *Tambahkan ke layar utama*. iPhone (Safari): *Bagikan* → *Tambah ke Layar Utama*.

## Metode Perhitungan

| Jenis material | Rumus stok fisik |
|---|---|
| Barang satuan (pcs) | `(kemasan utuh × isi) + (berat kotor − tare) ÷ berat per pcs`, dibulatkan |
| Tinta, grease, packing belt (kg) | `(kemasan utuh × isi kg) + (berat kotor − tare)` |
| Tape, membrane (diukur) | `(roll utuh × isi) + panjang atau luas sisa` |
| Tape, membrane (ditimbang) | `(roll utuh × isi) + berat bersih sisa ÷ berat bersih 1 roll utuh × isi` (perkiraan) |

```
Selisih = Fisik − Sistem
Persen  = |Selisih| ÷ Sistem × 100
```

| Status | Batas | Tindakan |
|---|---|---|
| 🟢 Sesuai | < 1% | Simpan |
| 🟡 Periksa | 1% sampai 3% | Cek tare dan transaksi yang belum diinput |
| 🔴 Hitung ulang | > 3%, atau sistem 0 tetapi barang ada | Timbang ulang, cek kode dan lokasi lain |

## Hasil dan Pengujian

### Contoh perhitungan

| Material | Input | Fisik | Sistem | Selisih | Status |
|---|---|---|---|---|---|
| Bolt (5 g/pcs) | kotor 1,35 kg, tare 0,35 kg | 200 pcs | 204 | −4 (1,96%) | 🟡 Periksa |
| All Printing Ink | 3 can, kotor 0,75 kg, tare 0,15 kg | 3,6 kg | 3,6 | 0 (0%) | 🟢 Sesuai |
| Tape RoHS (41 m/roll) | 1 roll, sisa 10,5 m | 51,5 m | 60 | −8,5 (14,17%) | 🔴 Hitung ulang |

### Tes otomatis: 15 dari 15 lulus

```bash
node --test tes/*.test.js
```

Cakupan: konversi tiap jenis material, semua material timbang, validasi input, batas status, stok sistem 0, dan format angka.

### Perbaikan dari versi sebelumnya

| Sebelum | Sesudah |
|---|---|
| Sisa roll dalam kg dijumlahkan ke meter | Diukur, atau dikonversi dengan berat 1 roll utuh |
| 3 box baut dihitung 3 pcs | Memakai isi per kemasan |
| Berat kotor < tare dianggap 0 | Ditolak dengan pesan |
| Angka lama terbawa saat ganti material | Direset otomatis |
| Bergantung pada pustaka dari internet | Tanpa pustaka luar |

**Belum diuji:** HP fisik, Safari/iPhone, hosting Netlify, dan paket APK.

## Instalasi dan Deploy

### A. Jalankan di komputer (Mac)
```bash
python3 -m http.server 8000 -d public
```
Buka `http://localhost:8000`. Hentikan dengan `Control + C`.

### B. Unggah ke GitHub
Di VS Code: **Source Control** (`Control + Shift + G`) → **Publish to GitHub**.

### C. Deploy ke Netlify
1. Masuk ke https://app.netlify.com dengan akun GitHub.
2. **Add new project → Import an existing project → GitHub**, pilih repo `stock-opname`.
3. Biarkan pengaturan dari `netlify.toml` (publish `public`, tanpa build command), lalu **Deploy**.
4. Salin link ke bagian **Demo web** di atas, lalu buat QR code untuk tim.

### D. Memperbarui aplikasi
1. Ubah file. Daftar material ada di `public/data.js`.
2. Jika isi folder `public` berubah, naikkan `VERSI` di `public/sw.js` (contoh `opname-v1` → `opname-v2`).
3. Jalankan tes, lalu **Commit → Sync**.
4. Di HP: buka saat online, tutup, buka lagi.

### E. APK (opsional)
Setelah link aktif, buat paket di https://www.pwabuilder.com. Taruh `assetlinks.json` di `public/.well-known/`, simpan signing key di tempat aman (jangan diunggah), dan periksa [verifikasi developer Android](https://developer.android.com/developer-verification) yang berlaku di Indonesia.

## Struktur Proyek
```
stock-opname/
├── public/                  # Aplikasi yang di-deploy
│   ├── index.html           # Struktur halaman
│   ├── gaya.css             # Tampilan
│   ├── app.js               # Interaksi, rekap, ekspor
│   ├── hitung.js            # Logika perhitungan
│   ├── data.js              # Master material
│   ├── sw.js                # Mode offline
│   ├── manifest.webmanifest # Pengaturan pemasangan
│   └── icon-*.png           # Ikon
├── tes/                     # Tes otomatis
├── docs/screenshots/        # Gambar README
├── netlify.toml             # Pengaturan Netlify
└── README.md
```

## Batasan dan Pengembangan

| Batasan saat ini | Rencana pengembangan |
|---|---|
| Data tersimpan per perangkat, tidak tersinkron | Database online dan dashboard admin |
| Tanpa login | Akun operator dan admin |
| Material tambahan hanya ada di HP pembuatnya | Master data terpusat |
| Stok beberapa rak dijumlahkan manual | Rekap total per kode item |
| Input kode manual | Pemindaian barcode/QR |

> ⚠️ Verifikasi berat per pcs, isi kemasan, dan tare dengan timbangan asli sebelum dipakai operasional. Link hasil deploy dapat dibuka siapa pun yang memilikinya.

## Pembuat
**Husni Zakariya** · GitHub: [@acaca675](https://github.com/acaca675)
