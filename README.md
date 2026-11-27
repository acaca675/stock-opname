# Stock Opname Gudang (PWA)

Alur: **VS Code → GitHub → Netlify**. Netlify otomatis memasang ulang setiap ada push.

## 1. Sekali saja
1. Pasang Git, VS Code, dan (opsional, untuk tes) Node.js.
2. Ekstrak ZIP, lalu VS Code → File → Open Folder → `stock-opname`.
3. Panel Source Control → **Publish to GitHub** → pilih private atau public.
4. Netlify → Add new project → Import an existing project → GitHub → pilih repo.
   Pengaturan terbaca dari `netlify.toml` (publish: `public`, tanpa build command).
5. Buka link `https://nama-anda.netlify.app`, cetak QR code-nya.

## 2. Setiap ada perubahan
1. Ubah file (daftar material: `public/data.js`).
2. Naikkan `VERSI` di `public/sw.js` (`opname-v1` → `opname-v2`). Wajib, agar HP mengambil versi baru.
3. Tes: `node --test tes/*.test.js`
4. Commit → Sync. Di HP: buka saat online, tutup, buka lagi.

Gabungkan beberapa perubahan dalam satu push: tiap deploy produksi memakai kredit Netlify.

## Cara cepat tanpa GitHub
Seret folder `public` ke https://app.netlify.com/drop (masuk akun agar situs permanen).

## APK (opsional, setelah link aktif)
1. https://www.pwabuilder.com → masukkan link → Package for stores → Android.
2. Simpan file kunci (signing key) dengan aman. Jangan diunggah ke GitHub.
3. Taruh `assetlinks.json` dari paket di `public/.well-known/`, lalu push. Tanpa ini bar alamat browser tetap muncul.
4. Di Indonesia berlaku verifikasi developer Android sejak 30 September 2026. Cek ketentuannya sebelum membagikan APK:
   https://developer.android.com/developer-verification

## Batasan
- Data tiap HP terpisah, tidak tersinkron. Kirim laporan/CSV ke admin.
- Material tambahan hanya ada di HP pembuatnya. Untuk semua orang, tambahkan ke `public/data.js`.
- Data dari file HTML lama tidak pindah otomatis. Export CSV dulu dari aplikasi lama.
- Link bersifat publik: daftar kode material bisa dilihat siapa pun yang punya link, walau repo private.
