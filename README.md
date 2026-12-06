# Bijak — Website Pembelajaran Sosiologi SMA Interaktif

**Bijak** adalah website pembelajaran interaktif untuk mata pelajaran **Sosiologi** tingkat **SMA (Kelas X, XI, dan XII)** yang dibangun menggunakan **HTML, CSS, dan JavaScript murni** tanpa framework tambahan.

Aplikasi memiliki **dua tampilan terpisah**: **Portal Siswa** dan **Portal Guru**.

## Fitur Utama

### 1. Portal Siswa (Login per Email)
Siswa masuk melalui tab **🎓 Login Siswa** menggunakan email masing-masing (kata sandi sementara: `password123`) atau tombol **Login Cepat Siswa Kelas X** (21 akun: `Afif@gmail.com`, `Agrifa@gmail.com`, `Alira@gmail.com`, `Arif@gmail.com`, `Axel@gmail.com`, `Bunga@gmail.com`, `Fauzan@gmail.com`, `Fikri@gmail.com`, `Jumadil@gmail.com`, `Krisna@gmail.com`, `Meiri@gmail.com`, `Alfais@gmail.com`, `Iqbal@gmail.com`, `Nadia@gmail.com`, `Putri@gmail.com`, `Ragil@gmail.com`, `Sachiko@gmail.com`, `Tampan@gmail.com`, `Windi@gmail.com`, `Zaky@gmail.com`, `April@gmail.com`).
- **Beranda Terpisah per Kelas (X, XI, XII)**: Menampilkan 3 kartu jenjang kelas terpisah; memilih salah satu kelas membuka daftar **Sub-bab** di dalamnya.
- **Materi Bertahap & Tugas PDF per Sub-bab**: Penjelasan bertahap (*Sebelumnya* / *Berikutnya*), contoh nyata, diagram SVG, ringkasan, dan formulir **pengiriman tugas dalam bentuk PDF**.
- **Kuis Interaktif**: 5 soal pilihan ganda per sub-bab dengan umpan balik langsung, penjelasan jawaban, skor akhir, dan tombol **Ulangi Kuis**.
- **Menu Video Pembelajaran**: Daftar video per kelas dan sub-bab (mendukung tautan YouTube, file video, maupun ringkasan visual).
- **Menu Refleksi Pembelajaran**: Daftar pertanyaan refleksi per kelas dan sub-bab tempat siswa menulis serta mengirim tanggapan refleksinya.
- **Progres Saya**: Persentase penyelesaian total, rata-rata skor kuis, status tugas PDF, dan rincian terpisah per kelas.

### 2. Portal Guru (Login Khusus)
Dapat diakses melalui tab **👩‍🏫 Login Guru (Khusus)** di halaman masuk:
- **Email Khusus Guru**: `Renaldi@gmail.com`
- **Kata Sandi Sementara**: `password123` (tersedia tombol **Login Cepat Guru**)
- **Dashboard Guru**: Ringkasan jumlah sub-bab, tugas PDF masuk, video, refleksi, dan siswa terdata.
- **Kelola Sub-bab (Tambah & Edit)**: Guru dapat **menambah sub-bab baru** maupun **mengedit/menghapus sub-bab** pada Kelas X, XI, dan XII lengkap dengan materi dan instruksi tugas PDF.
- **Tugas PDF Masuk**: Menampilkan seluruh file tugas PDF yang dikirim siswa dari setiap sub-bab; guru dapat **melihat pratinjau PDF**, **mengunduh**, serta **memberi nilai & catatan**.
- **Kelola Video**: Fitur **menambah, mengedit, dan menghapus video pembelajaran** (tautan YouTube, URL video, atau file video lokal).
- **Kelola Refleksi**: Fitur **menambah, mengedit, dan menghapus topik refleksi**, serta membaca dan memberi catatan pada tanggapan refleksi siswa.
- **Data Siswa**: Menampilkan data seluruh siswa (nama, NIS, rombel, ketuntasan sub-bab, rata-rata kuis, jumlah tugas PDF, dan refleksi) beserta fitur tambah siswa.

## Struktur File
- `index.html` — Kerangka aplikasi (mendukung pergantian Portal Siswa & Portal Guru serta modal pratinjau PDF).
- `styles.css` — Gaya visual cerah biru–oranye untuk siswa, tema hijau–teal untuk guru, dan tata letak responsif HP & laptop.
- `data.js` — Data awal kelas (X, XI, XII), sub-bab, video, refleksi, dan data siswa contoh.
- `storage.js` — Penyimpanan persisten di `localStorage` dan `IndexedDB` (untuk menyimpan file PDF tugas & video lokal).
- `teacher.js` — Seluruh tampilan dan logika Portal Guru.
- `app.js` — Pengontrol utama, pemisah peran Siswa/Guru, dan seluruh tampilan Portal Siswa.
- `README.md` — Panduan menjalankan dan menambah konten.

## Cara Menjalankan Website
1. Buka file `index.html` langsung di browser, **atau** jalankan server lokal di folder proyek:
   ```bash
   python -m http.server 8085
   ```
   lalu akses `http://localhost:8085/`.
2. Untuk mengedit/menambah sub-bab, video, refleksi, atau memeriksa tugas PDF siswa secara langsung melalui antarmuka web, klik tombol **👩‍🏫 Halaman Guru** di pojok kanan atas.
3. Untuk menambah konten bawaan secara statis di kode, sunting array `subChapters`, `videos`, atau `reflections` di `data.js`.
