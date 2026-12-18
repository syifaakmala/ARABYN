# Petualangan Piko dan 6 Kristal Ajaib

Game Bahasa Arab untuk kelas 1 MI. Bahasa antarmuka Indonesia. Ada dua pilihan pemakaian. **Demo** bisa dijalankan segera. **Kelas daring** memakai Supabase agar guru dan murid pada perangkat berbeda melihat data yang sama.

## 1. Unggah ke GitHub dan Vercel

1. Ekstrak ZIP. Buka folder yang memperlihatkan `package.json`, `vercel.json`, `public`, `api`, `tools` dan `database.sql`.
2. Buat repositori GitHub. Untuk buku dan data sekolah, disarankan memilih **Private**. Pilih **Add file → Upload files**. Seret seluruh isi folder hasil ekstrak, termasuk folder di dalamnya. Jangan unggah ZIP sebagai satu berkas. Klik **Commit changes**.
3. Cek halaman depan repositori. File `package.json` dan `vercel.json` harus terlihat sejajar dengan folder `api` dan `public`.
4. Masuk ke [Vercel](https://vercel.com/new), impor repositori GitHub tadi. Pilih **Other** jika diminta framework. Root Directory berada di tempat `package.json` tersimpan. Konfigurasi sudah memuat **Build Command** `npm run build` dan **Output Directory** `dist`. Gunakan Node.js 22.x atau 24.x. Biarkan pengaturan instalasi standar.
5. Pilih **Deploy**. Tanpa variabel server game akan tampil dalam mode demo. Untuk kelas sungguhan, ikuti bagian 3. Bila isi repositori berada dalam satu subfolder, pilih subfolder itu sebagai Root Directory.

Aplikasi membutuhkan fungsi server. Membuka langsung `public/index.html` atau mengaktifkan GitHub Pages saja tidak menyediakan fungsi tersebut.

## 2. Uji cepat dalam satu browser

- Tekan **Ayo Berpetualang! → Coba demo guru & murid → Coba sebagai guru**.
- Pilih 1A → Tugas → Beri tugas. Masukkan judul dan pilih Kotak Suara. Simpan tugas.
- Keluar, tekan tombol mulai, lalu pilih **Coba demo guru & murid → Coba sebagai murid**. Pilih avatar, buka **Tugas**, kerjakan hingga menekan **Lihat hasil**.
- Keluar dan buka demo guru lagi. Di **Hasil belajar** pilih **Lihat**. Periksa letak kesalahan, beri catatan, simpan nilai dan coba unduh Excel.
- **Coba sebagai tamu** dapat menjelajah tanpa menyimpan hasil ke kelas.

Demo menggunakan penyimpanan browser setempat. Gunakan identitas rekaan. Data dapat dilihat oleh pengguna lain pada profil browser yang sama dan hilang jika data situs dibersihkan. Mode demo tidak berpindah otomatis ke database ketika kelas daring diaktifkan.

## 3. Aktifkan kelas daring

1. Buat satu proyek di [Supabase](https://supabase.com/dashboard). Buka **SQL Editor → New query**. Salin seluruh isi `database.sql` ke editor dan pilih **Run**. Gunakan proyek khusus aplikasi ini. Skrip membuat tabel dan fungsi pembatas percobaan. Tidak perlu menonaktifkan keamanan tabel.
2. Pastikan Data API aktif dan skema `public` tersedia. Salin Project URL melalui menu **Connect** atau pengaturan API. Buat secret key server pada **Settings → API Keys**. Gunakan kunci server yang diawali `sb_secret_` atau kunci lama `service_role`.
3. Di Vercel buka proyek → **Settings → Environment Variables**. Tambahkan ketiga variabel berikut pada lingkungan Production. Untuk pengujian Preview gunakan proyek terpisah atau biarkan ketiganya kosong agar hanya menjalankan demo.

| Nama | Isi |
| --- | --- |
| `SUPABASE_URL` | URL proyek seperti https://contoh.supabase.co tanpa /rest/v1 |
| `SUPABASE_SECRET_KEY` | Secret key server Supabase, bukan anon atau publishable key |
| `PIKO_SECRET` | String rahasia acak minimal 32 karakter. Gunakan 64 karakter acak |

Buat PIKO_SECRET di terminal lokal menggunakan Node.js bila tersedia.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Simpan kunci di pengelola sandi. Jangan masukkan kunci ke GitHub, folder `public`, URL atau percakapan. Jangan ganti PIKO_SECRET sembarangan karena kunci tersebut juga melindungi PIN dan kata sandi.
5. Pilih **Deployments → Redeploy**. Buka hasil deploy. Tombol demo seharusnya hilang. Jika hanya sebagian variabel diisi, aplikasi menampilkan pemberitahuan agar konfigurasi diselesaikan.
6. Uji dengan akun rekaan pada dua perangkat sebelum mengundang murid. Buat guru dan bagikan tautannya, daftarkan murid dari perangkat kedua, selesaikan satu tugas, lalu klik **Perbarui** di akun guru.

Variabel opsional `PIKO_GURU_DEFAULT` dapat diisi ID guru dari bagian setelah `?guru=` pada tautan undangan. Gunakan hanya bila satu situs dikhususkan untuk seorang guru dan pilihan kelas ingin langsung ditampilkan kepada pengunjung. Deploy ulang setelah mengubahnya.

## 4. Pemakaian guru dan murid

**Guru** membuka tab Guru → Daftar sebagai guru. Isi nama lengkap, email, dan kata sandi minimal 8 karakter. Guru langsung masuk tanpa OTP, konfirmasi email maupun kolom sekolah. Email berfungsi sebagai nama akun, kepemilikannya belum diverifikasi. **Simpan kode pemulihan** saat pertama mendaftar. Lupa kata sandi memakai kode tersebut dan menghasilkan kode pengganti. Tidak ada pengiriman email otomatis.

**Kelas** dimulai dengan 1A, 1B, dan 1C. Guru bisa menambah kelas, mengganti nama dan menghapus dari daftar aktif. Kelas yang dihapus tetap berada di Arsip bersama hasil belajarnya dan bisa dipulihkan. Untuk membedakan kelas dengan nama sama milik guru lain, gunakan **Salin tautan murid**. Bagikan hanya kepada keluarga yang dituju. Pemilik tautan bisa bergabung. Daftar kelas pada halaman Gabung diperbarui berkala, kira-kira setiap 6 detik saat halaman aktif.

**Murid baru** membuka tautan guru, memilih kelas, mengisi nama lengkap, nama pengguna unik, dan mengetuk 4 angka bergambar. Untuk login selanjutnya cukup nama pengguna dan PIN. Jika lupa PIN, minta guru memilih Murid → Atur PIN. Guru juga bisa memindahkan murid ke kelas lain. Riwayat tugas lama tetap terkait kelas asal. Untuk perangkat bersama, pilih Keluar setelah selesai.

**Tugas** dapat memakai salah satu dari 48 misi atau dua evaluasi. Batas waktu bersifat opsional, diinput menurut zona waktu perangkat guru dan ditampilkan dalam WIB. Batas berlaku saat hasil dikirim. Selesaikan level sampai layar hasil. Latihan dari peta dicatat sebagai latihan mandiri. Tugas yang diberikan harus dibuka lewat **Tugas**. Guru bisa menutup tugas dan mengunci dunia tertentu. PAS dan PAT terpisah dari kunci dunia.

**Nilai awal** = jumlah butir benar pada percobaan pertama dibagi jumlah butir × 100, dibulatkan ke bilangan bulat terdekat. Dua jawaban salah pada satu soal menghasilkan satu soal salah dan dua kesalahan. Pada permainan kartu, kesalahan dicatat untuk kartu pertama dari pasangan yang tidak sesuai. Pada Jejak Huruf, butirnya adalah satu huruf dan hasil otomatis sekadar mengukur bagian contoh yang tertutup goresan. Guru bisa meninjau dan mengganti nilai akhir serta memberi catatan.

**Unduh Excel** menghasilkan XLSX dengan satu baris per soal, termasuk waktu, nilai, jawaban keliru dan catatan. Pilih filter murid dan tugas sebelum mengekspor. Untuk PDF, klik **Cetak / PDF → Simpan sebagai PDF**. Akses rincian satu pengerjaan lewat tombol **Lihat**. Hasil yang disimpan dapat dilihat murid di **Prestasiku**. Klik Perbarui atau buka kembali menu untuk mengambil nilai terbaru.

## 5. Isi permainan dan suara

- Gerbang Sahabat, Album Keluarga, Taman Hobi, Kampung Angka, Kebun Buah, Studio Pelangi. Ada 63 entri kamus termasuk bilangan, 48 level tematik dan dua evaluasi latihan, dengan 286 butir atau aktivitas bila seluruh misi dimainkan sekali. Sebagian kosakata muncul berulang untuk latihan. Level dapat dipilih selama dunia terbuka.
- Kartu suara, latihan baca, memori, balon kata, percakapan, misi tematik, menebalkan huruf lewat sentuhan atau mouse, susun huruf dari kanan dan misi kristal. Kumpulkan enam kristal melalui Misi Kristal di masing-masing dunia untuk mencetak sertifikat dari Prestasiku.
- Musik orisinal disintesis di browser setelah interaksi pertama. Tersedia enam pola musik dan efek. Pengaturan awal narasi serta bahasa Arab 100%, efek 85%, musik 65%. Musik merendah saat narasi dimainkan. Gunakan ikon musik untuk menguji dan mengubah volume.
- Suara Piko memakai sintesis suara perangkat dengan tinggi nada serta tempo yang diatur. Kualitas dan ketersediaan bahasa Indonesia dan Arab bergantung pada browser dan sistem operasi. Pasang suara kedua bahasa pada perangkat jika diperlukan. Belum ada paket sulih suara anak asli di dalam ZIP. Periksa pelafalan dengan guru bahasa Arab sebelum digunakan di kelas.
- Untuk hasil lebih natural, buka **Atur suara → Studio suara untuk guru**. Pilih baris naskah, rekam dan dengarkan. Rekaman tersimpan sementara pada tab tersebut. Unduh paket ZIP sebelum keluar. Ekstrak isinya ke `public/suara/` di repositori, commit dan deploy ulang. Gunakan satu file per ID. MP3, M4A, WAV, WebM dan OGG didukung sesuai kemampuan browser. Disarankan MP3 untuk perangkat beragam. Contoh nama `halo.mp3` dan `kata0_0.mp3`. Acuan semua nama dan naskah ada di `Naskah-suara.csv`. File audio yang dipasang di situs dapat diakses publik. Gunakan hanya suara yang punya izin untuk dipublikasikan. Studio tidak mengirim rekaman ke server.
- Latihan bicara murid di menu Kamus memakai mikrofon hanya setelah diminta. Rekaman untuk diputar sendiri dan tidak diunggah. Tidak ada penilaian otomatis makhraj.

## 6. Menjalankan lokal

Gunakan Node.js 22 atau 24. Tidak ada paket npm eksternal yang wajib dipasang.

```sh
npm run dev
npm test
npm run build
```

Buka http://localhost:3000. Untuk uji database lokal saja, buat `.env` yang diabaikan Git sesuai contoh `.env.example`, lalu jalankan `node --env-file=.env tools/dev.mjs`. Build membuat ulang folder `dist` dan daftar rekaman. Vercel menjalankan fungsi `api/piko.js` terpisah. Folder dist saja tidak memuat fungsi akun. File pengujian memakai data rekaan di memori.

## 7. Batas penggunaan dan sumber

- Versi ini dirancang untuk pendamping belajar dan latihan kelas. Pencatatan aktivitas berasal dari browser dan nilai awal dihitung kembali oleh layanan akun. Jangan gunakan sebagai satu-satunya bukti ujian resmi. Guru perlu meninjau hasil. Hindari data sensitif dan batasi akses laporan. Pendaftaran guru bersifat terbuka dan akun guru hanya dapat mengelola kelas miliknya.
- Riwayat tiap murid disimpan dalam satu rekaman dan ringkasan kelas dimuat bersama riwayat. Untuk penggunaan besar, pisahkan tabel pengerjaan dan gunakan paginasi sebelum memperluas cakupan. Belum dilakukan uji beban produksi.
- Materi dan ilustrasi diadaptasi dari buku yang diberikan pengguna, *Arabic Learning Adventure*, Bahasa Arab Kelas 1 MI. Rujukan utama halaman 5–109 serta kamus halaman 116–118. PAS dan PAT adalah adaptasi latihan, bukan salinan semua soal cetak. Periksa izin ilustrasi sebelum publikasi terbuka. Karakter dan latar menggunakan mockup proyek. Font Nunito dan Noto Naskh Arabic menyertakan lisensi di `public/fonts`.
- Dokumentasi [fungsi Node.js Vercel](https://vercel.com/docs/functions/runtimes/node-js), [konfigurasi Vercel](https://vercel.com/docs/project-configuration/vercel-json), dan [API keys Supabase](https://supabase.com/docs/guides/getting-started/api-keys).
