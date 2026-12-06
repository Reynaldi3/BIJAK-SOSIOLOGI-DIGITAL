# Instruksi Penulis — Website Pembelajaran Bijak (Sosiologi SMA)

Dokumen ini menjadi panduan resmi bagi **penulis materi, guru pengampu, maupun siswa penulis tugas/refleksi** agar seluruh konten di platform **Bijak** seragam, komunikatif, menarik, dan sesuai kurikulum Sosiologi SMA (Kelas X, XI, dan XII).

---

## Bagian A: Instruksi Penulis Konten (Untuk Guru & Penulis Materi)

### 1. Gaya Bahasa & Nada Penulisan
- Gunakan **Bahasa Indonesia yang komunikatif, hangat, dan mudah dipahami pelajar SMA**.
- Hindari paragraf yang terlalu panjang; maksimal **3–4 kalimat per paragraf**.
- Setiap memperkenalkan istilah sosiologi baru (misalnya *non-etis*, *akulturasi*, *glokal*, *arbitrasi*), langsung sertakan penjelasan sederhana dan contoh dekat kehidupan siswa.

### 2. Struktur Penulisan Sub-bab (`SubChapters`)
Setiap sub-bab idealnya memuat:
1. **Kode & Judul Sub-bab**: Konsisten per jenjang kelas:
   - Kelas X: `Sub-bab 1.1`, `Sub-bab 1.2`, dst.
   - Kelas XI: `Sub-bab 2.1`, `Sub-bab 2.2`, dst.
   - Kelas XII: `Sub-bab 3.1`, `Sub-bab 3.2`, dst.
2. **Deskripsi Singkat (`shortDesc`)**: 1 kalimat (12–20 kata) yang merangkum apa yang akan dipelajari.
3. **Langkah Materi (`steps`)**: 2–3 langkah bertahap. Tiap langkah berisi:
   - `title`: Judul langkah yang jelas.
   - `paragraphs`: 1–2 paragraf inti.
   - `bullets`: 2–4 poin penting dengan kata kunci bercetak tebal (`<strong>...</strong>`).
   - `example`: Kotak *Contoh Sehari-hari* yang relevan dengan aktivitas siswa di sekolah, rumah, atau media sosial.
   - `diagramSvg` *(opsional)*: Ilustrasi visual SVG untuk memperjelas konsep.
4. **Ringkasan (`summary`)**: 3 poin padat sebagai pengingat sebelum mengerjakan kuis.
5. **Instruksi Tugas PDF (`taskTitle` & `taskPrompt`)**: Tugas observasi atau analisis mini yang dikumpulkan siswa dalam format `.pdf` (1–2 halaman).

### 3. Standar Penulisan Soal Kuis (`quiz`)
- Sajikan **5 soal pilihan ganda** (4 opsi A–D) per sub-bab.
- Utamakan soal berbasis **studi kasus nyata** daripada sekadar hafalan definisi.
- Pastikan hanya ada **1 jawaban benar (`correctIndex`)** dan pengecohnya masuk akal.
- Wajib isi **`explanation`** (1–2 kalimat) yang menjelaskan alasan mengapa jawaban tersebut benar agar siswa belajar dari umpan balik langsung.

### 4. Standar Penulisan Video & Refleksi
- **Video Pembelajaran (`videos`)**: Cantumkan judul yang menarik, durasi (`MM:SS`), tautan YouTube / file video lokal (`.mp4` / `.webm`), deskripsi singkat, dan 3 poin kunci (`keyPoints`).
- **Refleksi Pembelajaran (`reflections`)**: Ajukan pertanyaan pemantik (`prompt`) yang mengaitkan materi dengan pengalaman pribadi siswa, disertai panduan jawaban (`guide`) 2–4 kalimat.

### 5. Dua Cara Menambahkan / Mengedit Konten
1. **Langsung melalui Portal Guru (Tanpa Koding)**:
   - Masuk ke **👩‍🏫 Login Guru (Khusus)** (`Renaldi@gmail.com` / `password123`).
   - Gunakan menu **Kelola Sub-bab**, **Kelola Video**, atau **Kelola Refleksi**. Perubahan tersimpan otomatis di browser (`localStorage` & `IndexedDB`).
2. **Secara Permanen di Kode Sumber**:
   - Sunting data bawaan di `data.js` (`BIJAK_DATA.classes`, `BIJAK_DATA.videos`, `BIJAK_DATA.reflections`).
   - Jika menggunakan versi satu file (`index.html`), gabungkan kembali `index.modular.html`, `styles.css`, `data.js`, `storage.js`, `teacher.js`, dan `app.js` ke dalam `index.html`.

---

## Bagian B: Instruksi Penulis untuk Siswa (Tugas PDF & Refleksi)

### 1. Aturan Penulisan Tugas PDF
1. **Identitas & Judul**: Tulis Nama Lengkap, Kelas/Rombel, Sub-bab, dan judul pengamatan di bagian atas halaman pertama.
2. **Isi & Analisis**: Jelaskan fenomena/kasus yang diamati dengan bahasa sendiri, lalu hubungkan secara jelas dengan konsep sosiologi pada sub-bab terkait.
3. **Kesimpulan & Format File**:
   - Tutup dengan 2–3 kalimat kesimpulan/solusi.
   - Panjang ideal **1–2 halaman**.
   - Simpan/ekspor ke format **`.pdf`** (ukuran maksimal **5 MB**), misalnya `Afif_KelasX_x-1.pdf`.

### 2. Aturan Penulisan Refleksi Pembelajaran
Gunakan alur **3 langkah singkat (2–4 kalimat)**:
1. **Ceritakan Situasi Nyata**: Pengalaman pribadi di sekolah, rumah, atau media sosial.
2. **Hubungkan Konsep**: Nilai, norma, atau teori sosiologi apa yang terlihat pada situasi tersebut.
3. **Komitmen Tindakan**: Satu kebiasaan positif atau langkah bijak yang akan diterapkan ke depan.
