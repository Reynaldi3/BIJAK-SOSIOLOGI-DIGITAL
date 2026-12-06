/**
 * teacher.js — Modul Halaman Guru "Bijak" (Sosiologi SMA)
 * ---------------------------------------------------------------------------
 * Menyediakan antarmuka terpisah khusus Guru:
 * 1. Dashboard Ringkasan Guru
 * 2. Kelola Sub-bab (Tambah, Edit, dan Hapus Sub-bab per Kelas X, XI, XII)
 * 3. Tugas PDF Masuk (Lihat/Unduh PDF siswa & beri nilai/komentar)
 * 4. Kelola Video Pembelajaran (Tambah, Edit, Hapus Video)
 * 5. Kelola Refleksi Pembelajaran (Tambah, Edit, Hapus Topik & baca tanggapan siswa)
 * 6. Data Siswa (Tampilkan progres, skor kuis, tugas PDF, dan tambah siswa)
 */

(function () {
  "use strict";

  const S = window.BIJAK_STORAGE;

  const teacherState = {
    editingSub: null, // { classId, sub } atau null
    showSubForm: false,
    subClassFilter: "Semua",
    submissionFilterClass: "Semua",
    quizTab: "bank", // 'bank' | 'results'
    quizClassId: null,
    quizSubId: null,
    showQuizForm: false,
    editingQuizIndex: -1,
    quizFormType: "mc", // 'mc' | 'essay'
    quizAttemptFilterClass: "Semua",
    editingVideo: null,
    showVideoForm: false,
    editingReflection: null,
    showReflectionForm: false,
    studentFilterGrade: "Semua",
    showAddStudentForm: false,
    notice: null // { type: 'success'|'error', text: string }
  };

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return iso;
    }
  }

  function setNotice(type, text) {
    teacherState.notice = { type, text };
  }

  function renderNotice() {
    if (!teacherState.notice) return "";
    const cls = teacherState.notice.type === "error" ? "is-error" : "is-success";
    const html = `<div class="alert-inline ${cls}" role="status">${escapeHtml(teacherState.notice.text)}</div>`;
    teacherState.notice = null;
    return html;
  }

  function openAuthorGuideModal(openModal) {
    openModal(
      "✍️ Instruksi Penulis Konten Bijak (Sosiologi SMA)",
      `
        <div class="writer-guide-box is-teacher" style="margin-top: 0;">
          <div class="writer-guide-head">
            <h3 class="writer-guide-title">Panduan Standar Penulisan Materi, Tugas, Video &amp; Refleksi</h3>
            <span class="badge badge-grade">Untuk Guru &amp; Penulis Konten</span>
          </div>
          <p style="margin: 0; font-size: 0.9rem; color: var(--text-body);">
            Gunakan standar ini saat menambah atau menyunting konten melalui <strong>Portal Guru</strong> maupun saat memperbarui data bawaan di <code>data.js</code>.
          </p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px; font-size: 0.92rem; color: var(--text-body);">
          <div class="card-panel" style="padding: 16px;">
            <h4 style="margin: 0 0 8px; color: var(--navy);">1. Struktur Penulisan Sub-bab &amp; Materi</h4>
            <ul class="writer-checklist" style="margin-top: 0;">
              <li><strong>Kode &amp; Judul:</strong> Gunakan pola konsisten seperti <code>Sub-bab 1.3</code> dan judul singkat yang menggambarkan inti topik.</li>
              <li><strong>Gaya Bahasa:</strong> Komunikatif, jelas, bebas istilah berbelit; jelaskan istilah sosiologi dengan analogi kehidupan siswa SMA.</li>
              <li><strong>Langkah Materi:</strong> Bagi menjadi 2–3 langkah pendek (masing-masing 2 paragraf inti + poin ringkas + 1 kotak <em>Contoh Sehari-hari</em>).</li>
              <li><strong>Ringkasan:</strong> Tulis 3 poin padat di bagian akhir agar mudah diulang sebelum kuis.</li>
            </ul>
          </div>

          <div class="card-panel" style="padding: 16px;">
            <h4 style="margin: 0 0 8px; color: var(--navy);">2. Instruksi Tugas PDF untuk Siswa</h4>
            <ul class="writer-checklist" style="margin-top: 0;">
              <li>Cantumkan <strong>objek pengamatan/studi kasus</strong> yang spesifik (lingkungan sekolah, keluarga, atau media sosial).</li>
              <li>Sebutkan <strong>konsep sosiologi</strong> yang harus digunakan siswa dalam analisisnya.</li>
              <li>Tetapkan batas panjang wajar (1–2 halaman, format PDF, maksimal 5 MB).</li>
            </ul>
          </div>

          <div class="card-panel" style="padding: 16px;">
            <h4 style="margin: 0 0 8px; color: var(--navy);">3. Kuis, Video &amp; Topik Refleksi</h4>
            <ul class="writer-checklist" style="margin-top: 0;">
              <li><strong>Kuis:</strong> Gunakan studi kasus singkat (4 pilihan jawaban A–D) dan wajib sertakan penjelasan alasan jawaban benar.</li>
              <li><strong>Video:</strong> Isi tautan YouTube / file MP4, deskripsi 1–2 kalimat, dan 3 poin kunci video.</li>
              <li><strong>Refleksi:</strong> Ajukan pertanyaan terbuka yang menghubungkan konsep dengan pengalaman nyata dan komitmen tindakan bijak siswa.</li>
            </ul>
          </div>

          <div class="alert-inline is-success" style="margin-top: 0;">
            💡 Dokumentasi teknis lengkap untuk penulis &amp; pengelola proyek juga tersedia pada file <code>INSTRUKSI_PENULIS.md</code> di folder proyek.
          </div>
        </div>
      `
    );
  }

  // =========================================================================
  // 1. Dashboard Guru
  // =========================================================================
  function renderTeacherDashboard(container, navigateTeacher, openModal) {
    const classes = S.getClasses();
    const allSubs = S.getAllSubChapters();
    const submissions = S.getSubmissions();
    const pendingGrading = submissions.filter((sub) => sub.status !== "Sudah Dinilai").length;
    const students = S.getMergedStudents();
    const videos = S.getVideos();
    const reflections = S.getReflections();
    const reflectionAnswers = S.getReflectionAnswers();

    const sess = S.getSession();
    const teacherName = sess ? sess.name : "Renaldi";
    const teacherEmail = sess ? sess.email : "Renaldi@gmail.com";

    container.innerHTML = `
      <section class="hero-banner teacher-hero" aria-label="Portal Guru Bijak">
        <div>
          <span class="hero-tag">👩‍🏫 Portal Guru • ${escapeHtml(teacherName)} (${escapeHtml(teacherEmail)})</span>
          <h1>Kelola Materi, Tugas PDF &amp; <span>Progres Siswa</span></h1>
          <p class="hero-desc">
            Tambah atau edit sub-bab per kelas (X, XI, XII), periksa tugas PDF yang dikumpulkan siswa, kelola video &amp; refleksi pembelajaran, serta pantau data siswa secara langsung.
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-accent" id="tDashSubBtn">✏️ Kelola Sub-bab</button>
            <button type="button" class="btn btn-secondary" id="tDashQuizBtn">📝 Kelola Kuis &amp; Essay</button>
            <button type="button" class="btn btn-secondary" id="tDashPdfBtn">📄 Tugas PDF Masuk (${submissions.length})</button>
            <button type="button" class="btn btn-secondary" id="tDashGuideBtn">✍️ Instruksi Penulis</button>
          </div>
        </div>
        <div class="hero-ring-card">
          <div style="font-size: 2rem; font-weight: 800; line-height: 1.1;">${students.length}</div>
          <div class="hero-ring-label">Siswa Terdata</div>
          <div style="margin-top: 8px; font-size: 0.82rem; color: #fde68a; font-weight: 700;">
            ${pendingGrading} tugas perlu dinilai
          </div>
        </div>
      </section>

      <section class="stats-grid" aria-label="Ringkasan Data Guru">
        <div class="stat-card">
          <div class="stat-label">Total Sub-bab Aktif</div>
          <div class="stat-value">${allSubs.length}</div>
          <div class="stat-sub">Tersebar di ${classes.length} jenjang kelas (X, XI, XII)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Tugas PDF Dikumpulkan</div>
          <div class="stat-value">${submissions.length}</div>
          <div class="stat-sub">${pendingGrading} menunggu penilaian guru</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Video &amp; Refleksi</div>
          <div class="stat-value">${videos.length} Video • ${reflections.length} Refleksi</div>
          <div class="stat-sub">${reflectionAnswers.length} tanggapan refleksi siswa masuk</div>
        </div>
      </section>

      <section class="progress-table-card">
        <div class="section-header">
          <h2>Akses Cepat Menu Guru</h2>
        </div>
        <div class="chapters-grid">
          <article class="chapter-card">
            <h3 class="chapter-title">📚 Edit &amp; Tambah Sub-bab</h3>
            <p class="chapter-desc">Atur materi, langkah belajar, dan instruksi tugas PDF untuk Kelas X, XI, dan XII.</p>
            <button type="button" class="btn btn-primary" data-t-nav="t-subchapters">Buka Kelola Sub-bab</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">📝 Kelola Kuis (PG &amp; Essay)</h3>
            <p class="chapter-desc">Tambah soal Pilihan Ganda atau Essay yang langsung terhubung ke siswa, dan nilai jawaban essay siswa.</p>
            <button type="button" class="btn btn-primary" data-t-nav="t-quiz">Buka Kelola Kuis</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">📥 Tugas PDF Siswa</h3>
            <p class="chapter-desc">Lihat atau unduh file PDF yang dikirim siswa pada tiap sub-bab, lalu berikan nilai.</p>
            <button type="button" class="btn btn-primary" data-t-nav="t-submissions">Periksa Tugas PDF</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">👩‍🎓 Data Siswa</h3>
            <p class="chapter-desc">Pantau ketuntasan sub-bab, rata-rata nilai kuis, pengumpulan tugas, dan refleksi siswa.</p>
            <button type="button" class="btn btn-primary" data-t-nav="t-students">Lihat Data Siswa</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">🎬 Tambah &amp; Kelola Video</h3>
            <p class="chapter-desc">Tambahkan video pembelajaran baru atau tautan YouTube untuk setiap sub-bab.</p>
            <button type="button" class="btn btn-secondary" data-t-nav="t-videos">Kelola Video</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">💭 Tambah &amp; Kelola Refleksi</h3>
            <p class="chapter-desc">Buat topik refleksi pembelajaran dan baca tanggapan siswa.</p>
            <button type="button" class="btn btn-secondary" data-t-nav="t-reflections">Kelola Refleksi</button>
          </article>
          <article class="chapter-card">
            <h3 class="chapter-title">✍️ Instruksi Penulis Konten</h3>
            <p class="chapter-desc">Panduan standar penulisan materi, contoh nyata, tugas PDF, kuis, video, dan refleksi.</p>
            <button type="button" class="btn btn-accent" id="tCardGuideBtn">Baca Instruksi Penulis</button>
          </article>
        </div>
      </section>
    `;

    document.getElementById("tDashSubBtn")?.addEventListener("click", () => navigateTeacher("t-subchapters"));
    document.getElementById("tDashQuizBtn")?.addEventListener("click", () => navigateTeacher("t-quiz"));
    document.getElementById("tDashPdfBtn")?.addEventListener("click", () => navigateTeacher("t-submissions"));
    document.getElementById("tDashGuideBtn")?.addEventListener("click", () => openAuthorGuideModal(openModal));
    document.getElementById("tCardGuideBtn")?.addEventListener("click", () => openAuthorGuideModal(openModal));
    container.querySelectorAll("[data-t-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTeacher(btn.dataset.tNav));
    });
  }

  // =========================================================================
  // 2. Kelola Sub-bab (Tambah & Edit Sub-bab per Kelas X, XI, XII)
  // =========================================================================
  function renderTeacherSubchapters(container, rerender) {
    const classes = S.getClasses();
    const editing = teacherState.editingSub;

    // Nilai awal formulir tambah/edit sub-bab
    const formClassId = editing ? editing.classId : classes[0].id;
    const formSub = editing ? editing.sub : null;
    const step1 = formSub && formSub.steps[0] ? formSub.steps[0] : null;
    const step2 = formSub && formSub.steps[1] ? formSub.steps[1] : null;

    const visibleClasses =
      teacherState.subClassFilter === "Semua"
        ? classes
        : classes.filter((c) => c.id === teacherState.subClassFilter);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Kelola Sub-bab (Kelas X, XI, XII)</h1>
          <p style="margin: 0; color: var(--text-body);">Tambahkan sub-bab baru atau edit materi dan instruksi tugas PDF pada sub-bab yang sudah ada.</p>
        </div>
        <button type="button" class="btn btn-accent" id="toggleAddSubBtn">
          ${teacherState.showSubForm ? "✕ Tutup Formulir" : "+ Tambah Sub-bab Baru"}
        </button>
      </div>

      ${renderNotice()}

      ${
        teacherState.showSubForm
          ? `
        <section class="card-panel" style="margin-bottom: 22px;" aria-label="Formulir Tambah atau Edit Sub-bab">
          <h2 style="margin: 0 0 14px; color: var(--navy);">
            ${formSub ? `Edit ${escapeHtml(formSub.code)}: ${escapeHtml(formSub.title)}` : "Tambah Sub-bab Baru"}
          </h2>

          <div class="writer-guide-box is-teacher" style="margin-top: 0;">
            <div class="writer-guide-head">
              <h3 class="writer-guide-title">✍️ Instruksi Penulis Sub-bab</h3>
              <span class="badge badge-grade">Standar Konten</span>
            </div>
            <ul class="writer-checklist" style="margin-top: 0;">
              <li><strong>Bahasa &amp; Contoh:</strong> Gunakan kalimat aktif yang mudah dipahami siswa SMA dan sertakan contoh situasi nyata di sekolah/masyarakat.</li>
              <li><strong>Ringkasan:</strong> Pisahkan setiap poin ringkasan dengan baris baru (ideal 2–4 poin inti).</li>
              <li><strong>Instruksi Tugas PDF:</strong> Jelaskan topik tugas, konsep yang harus dianalisis, dan format PDF (1–2 halaman).</li>
            </ul>
          </div>

          <form id="subChapterForm" class="form-grid">
            <div class="form-field">
              <label for="subClassSelect">Jenjang Kelas</label>
              <select id="subClassSelect" class="form-select" ${formSub ? "disabled" : ""}>
                ${classes
                  .map(
                    (c) => `<option value="${c.id}" ${c.id === formClassId ? "selected" : ""}>${escapeHtml(c.grade)} — ${escapeHtml(c.title)}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <div class="form-field">
              <label for="subCodeInput">Kode Sub-bab</label>
              <input id="subCodeInput" class="form-input" required value="${escapeHtml(formSub ? formSub.code : "")}" placeholder="Contoh: Sub-bab 1.3" />
            </div>

            <div class="form-field">
              <label for="subTitleInput">Judul Sub-bab</label>
              <input id="subTitleInput" class="form-input" required value="${escapeHtml(formSub ? formSub.title : "")}" placeholder="Contoh: Sosialisasi dan Kepribadian" />
            </div>

            <div class="form-field">
              <label for="subTimeInput">Estimasi Waktu Belajar</label>
              <input id="subTimeInput" class="form-input" required value="${escapeHtml(formSub ? formSub.estimatedTime : "15 menit")}" placeholder="15 menit" />
            </div>

            <div class="form-field is-full">
              <label for="subDescInput">Deskripsi Singkat</label>
              <input id="subDescInput" class="form-input" required value="${escapeHtml(formSub ? formSub.shortDesc : "")}" placeholder="Ringkasan singkat materi sub-bab ini..." />
            </div>

            <div class="form-field">
              <label for="subStep1Title">Judul Langkah 1</label>
              <input id="subStep1Title" class="form-input" required value="${escapeHtml(step1 ? step1.title : "")}" placeholder="Pengertian & Konsep Dasar" />
            </div>

            <div class="form-field">
              <label for="subStep2Title">Judul Langkah 2 (Opsional)</label>
              <input id="subStep2Title" class="form-input" value="${escapeHtml(step2 ? step2.title : "")}" placeholder="Contoh Penerapan" />
            </div>

            <div class="form-field is-full">
              <label for="subStep1Body">Penjelasan Materi Langkah 1</label>
              <textarea id="subStep1Body" class="form-textarea" required placeholder="Tuliskan penjelasan sederhana dan ramah pelajar...">${escapeHtml(step1 ? step1.paragraphs.join("\n\n") : "")}</textarea>
            </div>

            <div class="form-field is-full">
              <label for="subStep1Example">Contoh Sehari-hari Langkah 1</label>
              <input id="subStep1Example" class="form-input" value="${escapeHtml(step1 && step1.example ? step1.example.text : "")}" placeholder="Contoh nyata yang dekat dengan siswa SMA..." />
            </div>

            <div class="form-field is-full">
              <label for="subStep2Body">Penjelasan Materi Langkah 2 (Opsional)</label>
              <textarea id="subStep2Body" class="form-textarea" placeholder="Tambahkan penjelasan lanjutan jika ada langkah 2...">${escapeHtml(step2 ? step2.paragraphs.join("\n\n") : "")}</textarea>
            </div>

            <div class="form-field is-full">
              <label for="subSummaryInput">Ringkasan Sub-bab (pisahkan tiap poin dengan baris baru)</label>
              <textarea id="subSummaryInput" class="form-textarea" placeholder="Poin ringkasan 1&#10;Poin ringkasan 2">${escapeHtml(formSub ? formSub.summary.join("\n") : "")}</textarea>
            </div>

            <div class="form-field">
              <label for="subTaskTitle">Judul Tugas PDF Sub-bab</label>
              <input id="subTaskTitle" class="form-input" required value="${escapeHtml(formSub ? formSub.taskTitle || "" : "")}" placeholder="Contoh: Laporan Observasi Mini" />
            </div>

            <div class="form-field">
              <label for="subTaskPrompt">Instruksi Tugas PDF untuk Siswa</label>
              <input id="subTaskPrompt" class="form-input" required value="${escapeHtml(formSub ? formSub.taskPrompt || "" : "")}" placeholder="Jelaskan tugas yang harus dikirim siswa dalam format PDF..." />
            </div>

            <div class="form-field is-full" style="display: flex; flex-direction: row; gap: 10px; flex-wrap: wrap;">
              <button type="submit" class="btn btn-primary">💾 Simpan Sub-bab</button>
              <button type="button" class="btn btn-secondary" id="cancelSubFormBtn">Batal</button>
            </div>
          </form>
        </section>`
          : ""
      }

      <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Kelas">
        <button type="button" class="filter-btn ${teacherState.subClassFilter === "Semua" ? "is-active" : ""}" data-t-sub-filter="Semua">Semua Kelas</button>
        ${classes
          .map(
            (c) =>
              `<button type="button" class="filter-btn ${teacherState.subClassFilter === c.id ? "is-active" : ""}" data-t-sub-filter="${c.id}">${escapeHtml(c.grade)}</button>`
          )
          .join("")}
      </div>

      ${visibleClasses
        .map(
          (cls) => `
        <section class="class-progress-section">
          <div class="class-progress-head">
            <div>
              <span class="badge badge-grade">${cls.icon} ${escapeHtml(cls.grade)}</span>
              <h2 style="margin: 6px 0 0; color: var(--navy); font-size: 1.15rem;">${escapeHtml(cls.title)} (${cls.subChapters.length} Sub-bab)</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm add-in-class-btn" data-add-class="${cls.id}">
              + Tambah ke ${escapeHtml(cls.grade)}
            </button>
          </div>

          <div>
            ${cls.subChapters
              .map(
                (sub) => `
              <div class="progress-row">
                <div>
                  <span class="badge badge-grade">${escapeHtml(sub.code)}</span>
                  <strong style="display: block; margin-top: 4px; color: var(--navy);">${escapeHtml(sub.title)}</strong>
                  <div style="font-size: 0.84rem; color: var(--text-body);">${escapeHtml(sub.shortDesc)}</div>
                </div>
                <div>
                  <div class="stat-label">Materi &amp; Kuis</div>
                  <div style="font-weight: 700;">${sub.steps.length} Langkah • ${sub.quiz.length} Soal</div>
                </div>
                <div>
                  <div class="stat-label">Tugas PDF</div>
                  <div style="font-size: 0.84rem; font-weight: 600; color: var(--navy);">${escapeHtml(sub.taskTitle || "Tugas Sub-bab")}</div>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  <button type="button" class="btn btn-primary btn-sm edit-sub-btn" data-class="${cls.id}" data-sub="${sub.id}">✏️ Edit</button>
                  ${
                    cls.subChapters.length > 1
                      ? `<button type="button" class="btn btn-ghost-danger btn-sm del-sub-btn" data-class="${cls.id}" data-sub="${sub.id}">Hapus</button>`
                      : ""
                  }
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>`
        )
        .join("")}
    `;

    document.getElementById("toggleAddSubBtn")?.addEventListener("click", () => {
      teacherState.editingSub = null;
      teacherState.showSubForm = !teacherState.showSubForm;
      rerender();
    });

    document.getElementById("cancelSubFormBtn")?.addEventListener("click", () => {
      teacherState.editingSub = null;
      teacherState.showSubForm = false;
      rerender();
    });

    container.querySelectorAll("[data-t-sub-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.subClassFilter = btn.dataset.tSubFilter;
        rerender();
      });
    });

    container.querySelectorAll(".add-in-class-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.editingSub = { classId: btn.dataset.addClass, sub: null };
        teacherState.showSubForm = true;
        rerender();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    container.querySelectorAll(".edit-sub-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cls = classes.find((c) => c.id === btn.dataset.class);
        const sub = cls ? cls.subChapters.find((s) => s.id === btn.dataset.sub) : null;
        if (!sub) return;
        teacherState.editingSub = { classId: cls.id, sub };
        teacherState.showSubForm = true;
        rerender();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    container.querySelectorAll(".del-sub-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        S.deleteSubChapter(btn.dataset.class, btn.dataset.sub);
        setNotice("success", "Sub-bab berhasil dihapus.");
        rerender();
      });
    });

    document.getElementById("subChapterForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const targetClassId = document.getElementById("subClassSelect").value;
      const code = document.getElementById("subCodeInput").value.trim();
      const title = document.getElementById("subTitleInput").value.trim();
      const estimatedTime = document.getElementById("subTimeInput").value.trim() || "15 menit";
      const shortDesc = document.getElementById("subDescInput").value.trim();
      const step1Title = document.getElementById("subStep1Title").value.trim();
      const step1Body = document.getElementById("subStep1Body").value.trim();
      const step1Example = document.getElementById("subStep1Example").value.trim();
      const step2Title = document.getElementById("subStep2Title").value.trim();
      const step2Body = document.getElementById("subStep2Body").value.trim();
      const summaryLines = document
        .getElementById("subSummaryInput")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const taskTitle = document.getElementById("subTaskTitle").value.trim();
      const taskPrompt = document.getElementById("subTaskPrompt").value.trim();

      const prevSub = formSub;
      const newSteps = prevSub ? JSON.parse(JSON.stringify(prevSub.steps)) : [];

      const builtStep1 = {
        ...(newSteps[0] || { id: `st-${Date.now()}-1`, bullets: [] }),
        title: step1Title,
        paragraphs: step1Body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
        example: step1Example ? { label: "Contoh Sehari-hari", text: step1Example } : newSteps[0]?.example
      };
      newSteps[0] = builtStep1;

      if (step2Title || step2Body) {
        newSteps[1] = {
          ...(newSteps[1] || { id: `st-${Date.now()}-2`, bullets: [] }),
          title: step2Title || "Penerapan & Analisis",
          paragraphs: (step2Body || step1Body).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
        };
      }

      const defaultQuiz = [
        {
          question: `Apa inti pembahasan utama pada ${code}: ${title}?`,
          options: [
            shortDesc || title,
            "Hanya membahas perhitungan matematika ekonomi",
            "Tidak berkaitan dengan kehidupan masyarakat",
            "Membahas struktur geologi bumi"
          ],
          correctIndex: 0,
          explanation: `Pembahasan ${title} berfokus pada ${shortDesc || "hubungan sosial masyarakat"}.`
        },
        {
          question: "Sikap pelajar yang tepat setelah mempelajari sub-bab ini adalah...",
          options: [
            "Mengabaikan kondisi lingkungan sekitar",
            "Menerapkan pemahaman sosial secara kritis, empatik, dan bijak",
            "Menolak berdiskusi dengan teman yang berbeda pendapat",
            "Menghafal tanpa memahami contoh nyatanya"
          ],
          correctIndex: 1,
          explanation: "Pembelajaran sosiologi mendorong kepekaan sosial dan sikap bijak dalam bermasyarakat."
        }
      ];

      const subPayload = {
        id: prevSub ? prevSub.id : `sub-${Date.now()}`,
        code,
        title,
        shortDesc,
        estimatedTime,
        taskTitle,
        taskPrompt,
        steps: newSteps,
        summary: summaryLines.length > 0 ? summaryLines : [shortDesc || title],
        quiz: prevSub && Array.isArray(prevSub.quiz) && prevSub.quiz.length > 0 ? prevSub.quiz : defaultQuiz
      };

      S.upsertSubChapter(targetClassId, subPayload);
      teacherState.editingSub = null;
      teacherState.showSubForm = false;
      setNotice("success", prevSub ? `Sub-bab "${title}" berhasil diperbarui.` : `Sub-bab baru "${title}" berhasil ditambahkan ke ${targetClassId.toUpperCase()}!`);
      rerender();
    });
  }

  // =========================================================================
  // 2B. Kelola Kuis (Bank Soal Pilihan Ganda & Essay + Hasil Kuis Siswa)
  // =========================================================================
  function renderTeacherQuizzes(container, rerender) {
    const classes = S.getClasses();
    const activeCls = classes.find((c) => c.id === teacherState.quizClassId) || classes[0];
    teacherState.quizClassId = activeCls.id;

    const activeSub =
      activeCls.subChapters.find((s) => s.id === teacherState.quizSubId) || activeCls.subChapters[0];
    teacherState.quizSubId = activeSub ? activeSub.id : null;

    const questions = activeSub && Array.isArray(activeSub.quiz) ? activeSub.quiz : [];
    const attempts = S.getQuizAttempts();
    const pendingEssayCount = attempts.filter((a) => a.status === "Menunggu Nilai Essay").length;

    const editIdx = teacherState.editingQuizIndex;
    const editingQuestion =
      editIdx >= 0 && editIdx < questions.length ? questions[editIdx] : null;
    const activeFormType = teacherState.quizFormType;
    const letters = ["A", "B", "C", "D"];

    const filteredAttempts =
      teacherState.quizAttemptFilterClass === "Semua"
        ? attempts
        : attempts.filter((a) => a.classId === teacherState.quizAttemptFilterClass);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Kelola Kuis (Terhubung ke Siswa)</h1>
          <p style="margin: 0; color: var(--text-body);">
            Tambah atau edit soal <strong>Pilihan Ganda</strong> maupun <strong>Essay</strong> per sub-bab, serta periksa hasil kuis &amp; jawaban essay siswa.
          </p>
        </div>
        ${
          teacherState.quizTab === "bank"
            ? `<button type="button" class="btn btn-accent" id="toggleQuizFormBtn">
                ${teacherState.showQuizForm ? "✕ Tutup Formulir" : "+ Tambah Soal (PG / Essay)"}
              </button>`
            : ""
        }
      </div>

      ${renderNotice()}

      <div class="filter-pills" style="margin-bottom: 18px;" role="tablist" aria-label="Mode Kelola Kuis">
        <button type="button" class="filter-btn ${teacherState.quizTab === "bank" ? "is-active" : ""}" data-quiz-tab="bank">
          📋 Bank Soal Sub-bab (${questions.length})
        </button>
        <button type="button" class="filter-btn ${teacherState.quizTab === "results" ? "is-active" : ""}" data-quiz-tab="results">
          📊 Hasil Kuis &amp; Nilai Essay (${attempts.length})${pendingEssayCount > 0 ? ` • ${pendingEssayCount} perlu nilai` : ""}
        </button>
      </div>

      ${
        teacherState.quizTab === "bank"
          ? `
        <div class="selector-group" aria-label="Pilih Kelas dan Sub-bab">
          <div class="selector-row">
            <span class="selector-label">Kelas</span>
            ${classes
              .map(
                (cls) => `
              <button type="button" class="filter-btn ${cls.id === activeCls.id ? "is-active" : ""}" data-tq-class="${cls.id}">
                ${escapeHtml(cls.grade)}
              </button>`
              )
              .join("")}
          </div>
          <div class="selector-row">
            <span class="selector-label">Sub-bab</span>
            ${activeCls.subChapters
              .map(
                (sub) => `
              <button type="button" class="filter-btn ${activeSub && sub.id === activeSub.id ? "is-active" : ""}" data-tq-sub="${sub.id}">
                ${escapeHtml(sub.code)}: ${escapeHtml(sub.title)} (${(sub.quiz || []).length} soal)
              </button>`
              )
              .join("")}
          </div>
        </div>

        ${
          teacherState.showQuizForm && activeSub
            ? `
          <section class="card-panel" style="margin-bottom: 22px;" aria-label="Formulir Tambah Soal Kuis">
            <h2 style="margin: 0 0 12px; color: var(--navy);">
              ${editingQuestion ? `Edit Soal #${editIdx + 1}` : `Tambah Soal Baru ke ${escapeHtml(activeCls.grade)} • ${escapeHtml(activeSub.code)}`}
            </h2>

            <div class="filter-pills" style="margin-bottom: 16px;" role="group" aria-label="Pilih Jenis Soal">
              <button type="button" class="filter-btn ${activeFormType === "mc" ? "is-active" : ""}" data-qtype-switch="mc">
                🔘 Pilihan Ganda (A–D)
              </button>
              <button type="button" class="filter-btn ${activeFormType === "essay" ? "is-active" : ""}" data-qtype-switch="essay">
                ✍️ Soal Essay (Uraian)
              </button>
            </div>

            <form id="teacherQuizQuestionForm" class="form-grid">
              <div class="form-field is-full">
                <label for="tqQuestionInput">Pertanyaan ${activeFormType === "essay" ? "Essay" : "Pilihan Ganda"}</label>
                <textarea id="tqQuestionInput" class="form-textarea" required placeholder="${
                  activeFormType === "essay"
                    ? "Tuliskan soal uraian/studi kasus essay yang harus dijawab siswa..."
                    : "Tuliskan pertanyaan pilihan ganda..."
                }">${escapeHtml(editingQuestion ? editingQuestion.question : "")}</textarea>
              </div>

              ${
                activeFormType === "mc"
                  ? `
                <div class="form-field">
                  <label for="tqOpt0">Pilihan A</label>
                  <input id="tqOpt0" class="form-input" required value="${escapeHtml(editingQuestion && editingQuestion.options ? editingQuestion.options[0] || "" : "")}" placeholder="Opsi A" />
                </div>
                <div class="form-field">
                  <label for="tqOpt1">Pilihan B</label>
                  <input id="tqOpt1" class="form-input" required value="${escapeHtml(editingQuestion && editingQuestion.options ? editingQuestion.options[1] || "" : "")}" placeholder="Opsi B" />
                </div>
                <div class="form-field">
                  <label for="tqOpt2">Pilihan C</label>
                  <input id="tqOpt2" class="form-input" required value="${escapeHtml(editingQuestion && editingQuestion.options ? editingQuestion.options[2] || "" : "")}" placeholder="Opsi C" />
                </div>
                <div class="form-field">
                  <label for="tqOpt3">Pilihan D</label>
                  <input id="tqOpt3" class="form-input" required value="${escapeHtml(editingQuestion && editingQuestion.options ? editingQuestion.options[3] || "" : "")}" placeholder="Opsi D" />
                </div>
                <div class="form-field">
                  <label for="tqCorrectSelect">Kunci Jawaban Benar</label>
                  <select id="tqCorrectSelect" class="form-select">
                    ${letters
                      .map(
                        (l, idx) => `<option value="${idx}" ${editingQuestion && editingQuestion.correctIndex === idx ? "selected" : ""}>Pilihan ${l}</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div class="form-field">
                  <label for="tqExplanationInput">Penjelasan / Pembahasan</label>
                  <input id="tqExplanationInput" class="form-input" required value="${escapeHtml(editingQuestion ? editingQuestion.explanation || "" : "")}" placeholder="Alasan singkat mengapa jawaban tersebut benar..." />
                </div>`
                  : `
                <div class="form-field is-full">
                  <label for="tqEssayGuideInput">Petunjuk Menjawab untuk Siswa (Opsional)</label>
                  <input id="tqEssayGuideInput" class="form-input" value="${escapeHtml(editingQuestion ? editingQuestion.guide || "" : "")}" placeholder="Contoh: Jelaskan minimal 2 contoh nyata di lingkungan sekolah (3–5 kalimat)." />
                </div>
                <div class="form-field is-full">
                  <label for="tqEssayRubricInput">Kunci Jawaban / Rubrik Penilaian Guru</label>
                  <textarea id="tqEssayRubricInput" class="form-textarea" placeholder="Tuliskan poin-poin jawaban yang diharapkan agar mudah saat menilai jawaban siswa...">${escapeHtml(editingQuestion ? editingQuestion.rubric || "" : "")}</textarea>
                </div>`
              }

              <div class="form-field is-full" style="display: flex; flex-direction: row; gap: 10px; flex-wrap: wrap;">
                <button type="submit" class="btn btn-primary">💾 ${editingQuestion ? "Simpan Perubahan Soal" : "Simpan Soal ke Siswa"}</button>
                <button type="button" class="btn btn-secondary" id="cancelQuizFormBtn">Batal</button>
              </div>
            </form>
          </section>`
            : ""
        }

        <section class="progress-table-card">
          <div class="section-header" style="margin-bottom: 12px;">
            <div>
              <h2 style="margin: 0;">Daftar Soal: ${escapeHtml(activeCls.grade)} — ${escapeHtml(activeSub ? `${activeSub.code}: ${activeSub.title}` : "")}</h2>
              <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--text-muted);">
                Semua soal di bawah otomatis tampil saat siswa mengerjakan kuis pada sub-bab ini.
              </p>
            </div>
          </div>

          ${
            questions.length === 0
              ? `<div class="empty-state"><p>Belum ada soal pada sub-bab ini. Klik <strong>+ Tambah Soal</strong> untuk membuat soal Pilihan Ganda atau Essay.</p></div>`
              : questions
                  .map((q, idx) => {
                    const isEssay = q.type === "essay";
                    return `
                    <div class="progress-row" style="grid-template-columns: 1fr auto; align-items: start;">
                      <div>
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
                          <span class="badge badge-grade">Soal ${idx + 1}</span>
                          <span class="badge ${isEssay ? "badge-in-progress" : "badge-completed"}">
                            ${isEssay ? "✍️ Essay" : "🔘 Pilihan Ganda"}
                          </span>
                        </div>
                        <strong style="display: block; color: var(--navy); margin-bottom: 6px;">${escapeHtml(q.question)}</strong>
                        ${
                          isEssay
                            ? `
                              ${q.guide ? `<div style="font-size: 0.84rem; color: var(--text-body);">Petunjuk siswa: ${escapeHtml(q.guide)}</div>` : ""}
                              ${q.rubric ? `<div style="font-size: 0.84rem; color: var(--success); margin-top: 2px;"><strong>Rubrik Guru:</strong> ${escapeHtml(q.rubric)}</div>` : ""}
                            `
                            : `
                              <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; font-size: 0.84rem; color: var(--text-body); margin-bottom: 4px;">
                                ${(q.options || [])
                                  .map(
                                    (opt, oIdx) =>
                                      `<div style="${oIdx === q.correctIndex ? "color: var(--success); font-weight: 800;" : ""}">${letters[oIdx]}. ${escapeHtml(opt)} ${oIdx === q.correctIndex ? "✓" : ""}</div>`
                                  )
                                  .join("")}
                              </div>
                              ${q.explanation ? `<div style="font-size: 0.82rem; color: var(--text-muted);">Pembahasan: ${escapeHtml(q.explanation)}</div>` : ""}
                            `
                        }
                      </div>
                      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        <button type="button" class="btn btn-primary btn-sm edit-tq-btn" data-qidx="${idx}">✏️ Edit</button>
                        <button type="button" class="btn btn-ghost-danger btn-sm del-tq-btn" data-qidx="${idx}">Hapus</button>
                      </div>
                    </div>`;
                  })
                  .join("")
          }
        </section>`
          : `
        <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Hasil Kuis per Kelas">
          <button type="button" class="filter-btn ${teacherState.quizAttemptFilterClass === "Semua" ? "is-active" : ""}" data-tqa-filter="Semua">
            Semua (${attempts.length})
          </button>
          ${classes
            .map((c) => {
              const cnt = attempts.filter((a) => a.classId === c.id).length;
              return `<button type="button" class="filter-btn ${teacherState.quizAttemptFilterClass === c.id ? "is-active" : ""}" data-tqa-filter="${c.id}">${escapeHtml(c.grade)} (${cnt})</button>`;
            })
            .join("")}
        </div>

        ${
          filteredAttempts.length === 0
            ? `<div class="empty-state">
                <p><strong>Belum ada siswa yang mengumpulkan kuis</strong> pada filter ini.</p>
                <p style="font-size: 0.9rem;">Saat siswa mengerjakan kuis (Pilihan Ganda maupun Essay), hasil dan jawabannya otomatis masuk ke sini.</p>
              </div>`
            : `<div class="reflection-grid">
                ${filteredAttempts
                  .map((att) => {
                    const isGraded = att.status === "Sudah Dinilai";
                    return `
                    <article class="reflection-card">
                      <div class="chapter-card-top" style="flex-wrap: wrap;">
                        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                          <span class="badge badge-grade">${escapeHtml(att.grade)} • ${escapeHtml(att.subCode || "")}</span>
                          <strong style="color: var(--navy);">${escapeHtml(att.studentName)} (${escapeHtml(att.studentClassroom || "-")})</strong>
                        </div>
                        <span class="badge ${isGraded ? "badge-completed" : "badge-in-progress"}">${escapeHtml(att.status)}</span>
                      </div>

                      <div style="margin: 8px 0; font-size: 0.9rem; color: var(--text-body);">
                        <strong>${escapeHtml(att.subTitle)}</strong> • Dikirim ${formatDate(att.submittedAt)}
                        ${
                          att.mcTotal > 0
                            ? ` • Pilihan Ganda: <strong>${att.mcCorrect}/${att.mcTotal} benar (Skor PG: ${att.autoMcScore})</strong>`
                            : ""
                        }
                        ${
                          att.finalScore !== null && att.finalScore !== undefined
                            ? ` • <strong style="color: var(--success);">Nilai Akhir: ${att.finalScore}/100</strong>`
                            : ""
                        }
                      </div>

                      ${
                        att.essayAnswers && att.essayAnswers.length > 0
                          ? `<div style="display: flex; flex-direction: column; gap: 10px; margin: 12px 0;">
                              ${att.essayAnswers
                                .map(
                                  (ea, idx) => `
                                <div class="reflection-prompt-box" style="margin: 0;">
                                  <div style="font-size: 0.82rem; font-weight: 800; color: #9a3412;">Soal Essay #${idx + 1}: ${escapeHtml(ea.question)}</div>
                                  <p style="margin: 6px 0 0; color: var(--text-main); background: rgba(255,255,255,0.75); padding: 10px 12px; border-radius: 10px;">
                                    ${escapeHtml(ea.answerText || "(Tidak diisi)")}
                                  </p>
                                  ${ea.rubric ? `<div style="font-size: 0.8rem; color: var(--success); margin-top: 6px;"><strong>Rubrik Guru:</strong> ${escapeHtml(ea.rubric)}</div>` : ""}
                                </div>`
                                )
                                .join("")}
                            </div>`
                          : ""
                      }

                      <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 10px;">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          class="form-input tqa-score-input"
                          data-id="${att.id}"
                          value="${att.finalScore ?? (att.autoMcScore ?? "")}"
                          placeholder="Nilai Akhir (0-100)"
                          style="width: 145px;"
                          aria-label="Nilai akhir kuis ${escapeHtml(att.studentName)}"
                        />
                        <input
                          type="text"
                          class="form-input tqa-note-input"
                          data-id="${att.id}"
                          value="${escapeHtml(att.teacherNote || "")}"
                          placeholder="Catatan guru untuk siswa..."
                          style="flex: 1; min-width: 200px;"
                          aria-label="Catatan guru untuk ${escapeHtml(att.studentName)}"
                        />
                        <button type="button" class="btn btn-primary btn-sm save-tqa-grade-btn" data-id="${att.id}">
                          💾 Simpan Nilai ke Siswa
                        </button>
                      </div>
                    </article>`;
                  })
                  .join("")}
              </div>`
        }
      `
      }
    `;

    container.querySelectorAll("[data-quiz-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.quizTab = btn.dataset.quizTab;
        rerender();
      });
    });

    container.querySelectorAll("[data-tq-class]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.quizClassId = btn.dataset.tqClass;
        const chosenCls = classes.find((c) => c.id === teacherState.quizClassId);
        teacherState.quizSubId = chosenCls && chosenCls.subChapters[0] ? chosenCls.subChapters[0].id : null;
        teacherState.showQuizForm = false;
        teacherState.editingQuizIndex = -1;
        rerender();
      });
    });

    container.querySelectorAll("[data-tq-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.quizSubId = btn.dataset.tqSub;
        teacherState.showQuizForm = false;
        teacherState.editingQuizIndex = -1;
        rerender();
      });
    });

    document.getElementById("toggleQuizFormBtn")?.addEventListener("click", () => {
      teacherState.editingQuizIndex = -1;
      teacherState.quizFormType = "mc";
      teacherState.showQuizForm = !teacherState.showQuizForm;
      rerender();
    });

    document.getElementById("cancelQuizFormBtn")?.addEventListener("click", () => {
      teacherState.editingQuizIndex = -1;
      teacherState.showQuizForm = false;
      rerender();
    });

    container.querySelectorAll("[data-qtype-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.quizFormType = btn.dataset.qtypeSwitch;
        rerender();
      });
    });

    container.querySelectorAll(".edit-tq-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.qidx);
        const target = questions[idx];
        if (!target) return;
        teacherState.editingQuizIndex = idx;
        teacherState.quizFormType = target.type === "essay" ? "essay" : "mc";
        teacherState.showQuizForm = true;
        rerender();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    container.querySelectorAll(".del-tq-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!activeSub) return;
        S.deleteQuizQuestion(activeCls.id, activeSub.id, Number(btn.dataset.qidx));
        setNotice("success", "Soal kuis berhasil dihapus dan langsung tersinkron ke Portal Siswa.");
        rerender();
      });
    });

    document.getElementById("teacherQuizQuestionForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!activeSub) return;
      const questionText = document.getElementById("tqQuestionInput").value.trim();
      if (!questionText) return;

      let payload;
      if (teacherState.quizFormType === "essay") {
        const guide = document.getElementById("tqEssayGuideInput")?.value.trim() || "";
        const rubric = document.getElementById("tqEssayRubricInput")?.value.trim() || "";
        payload = {
          id: editingQuestion?.id || `q-${Date.now()}`,
          type: "essay",
          question: questionText,
          guide,
          rubric
        };
      } else {
        const options = [0, 1, 2, 3].map((i) => document.getElementById(`tqOpt${i}`).value.trim());
        const correctIndex = Number(document.getElementById("tqCorrectSelect").value);
        const explanation = document.getElementById("tqExplanationInput").value.trim();
        payload = {
          id: editingQuestion?.id || `q-${Date.now()}`,
          type: "mc",
          question: questionText,
          options,
          correctIndex,
          explanation
        };
      }

      S.upsertQuizQuestion(activeCls.id, activeSub.id, payload, teacherState.editingQuizIndex);
      const isEdit = teacherState.editingQuizIndex >= 0;
      teacherState.editingQuizIndex = -1;
      teacherState.showQuizForm = false;
      setNotice(
        "success",
        isEdit
          ? "Soal kuis berhasil diperbarui untuk siswa."
          : `Soal ${payload.type === "essay" ? "Essay" : "Pilihan Ganda"} berhasil ditambahkan dan langsung tampil di kuis siswa!`
      );
      rerender();
    });

    container.querySelectorAll("[data-tqa-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.quizAttemptFilterClass = btn.dataset.tqaFilter;
        rerender();
      });
    });

    container.querySelectorAll(".save-tqa-grade-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const scoreRaw = container.querySelector(`.tqa-score-input[data-id="${id}"]`)?.value;
        const note = container.querySelector(`.tqa-note-input[data-id="${id}"]`)?.value.trim() || "";
        const num = scoreRaw === "" ? NaN : Math.max(0, Math.min(100, Number(scoreRaw)));
        if (Number.isNaN(num)) {
          setNotice("error", "Masukkan angka nilai akhir 0–100 terlebih dahulu.");
          rerender();
          return;
        }
        S.gradeQuizAttempt(id, num, note);
        setNotice("success", `Nilai kuis (${num}/100) berhasil disimpan dan langsung tersinkron ke akun siswa!`);
        rerender();
      });
    });
  }

  // =========================================================================
  // 3. Tugas PDF Masuk (Lihat/Unduh PDF & Penilaian Guru)
  // =========================================================================
  function renderTeacherSubmissions(container, rerender, openModal) {
    const classes = S.getClasses();
    const allSubs = S.getAllSubChapters();
    const submissions = S.getSubmissions();

    const filtered =
      teacherState.submissionFilterClass === "Semua"
        ? submissions
        : submissions.filter((item) => item.classId === teacherState.submissionFilterClass);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Tugas PDF Masuk</h1>
          <p style="margin: 0; color: var(--text-body);">Semua file tugas PDF yang dikirim siswa dari setiap sub-bab muncul di sini untuk diperiksa dan dinilai.</p>
        </div>
      </div>

      ${renderNotice()}

      <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Tugas per Kelas">
        <button type="button" class="filter-btn ${teacherState.submissionFilterClass === "Semua" ? "is-active" : ""}" data-subm-filter="Semua">
          Semua (${submissions.length})
        </button>
        ${classes
          .map((c) => {
            const count = submissions.filter((s) => s.classId === c.id).length;
            return `<button type="button" class="filter-btn ${teacherState.submissionFilterClass === c.id ? "is-active" : ""}" data-subm-filter="${c.id}">${escapeHtml(c.grade)} (${count})</button>`;
          })
          .join("")}
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state">
              <p><strong>Belum ada tugas PDF yang dikumpulkan</strong> pada filter ini.</p>
              <p style="font-size: 0.9rem;">Tugas PDF yang dikirim siswa di Halaman Materi Sub-bab akan otomatis muncul di halaman ini.</p>
            </div>`
          : `<div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Siswa</th>
                    <th>Kelas &amp; Sub-bab</th>
                    <th>File PDF</th>
                    <th>Waktu Kirim</th>
                    <th>Penilaian Guru</th>
                    <th>Aksi PDF</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered
                    .map((item) => {
                      const subInfo = allSubs.find((s) => s.id === item.subId);
                      const isGraded = item.status === "Sudah Dinilai";
                      return `
                      <tr>
                        <td>
                          <strong>${escapeHtml(item.studentName)}</strong>
                          <div style="font-size: 0.82rem; color: var(--text-muted);">${escapeHtml(item.studentClassroom || "-")}</div>
                          ${item.note ? `<div style="font-size: 0.8rem; color: var(--text-body); margin-top: 4px;">"${escapeHtml(item.note)}"</div>` : ""}
                        </td>
                        <td>
                          <span class="badge badge-grade">${escapeHtml(item.grade)}</span>
                          <div style="font-weight: 700; margin-top: 4px; color: var(--navy);">
                            ${escapeHtml(subInfo ? `${subInfo.code}: ${subInfo.title}` : item.subTitle)}
                          </div>
                        </td>
                        <td>
                          <strong style="color: var(--danger);">📄 ${escapeHtml(item.fileName)}</strong>
                          <div style="font-size: 0.8rem; color: var(--text-muted);">${formatBytes(item.fileSize)}</div>
                        </td>
                        <td style="font-size: 0.84rem; color: var(--text-body);">${formatDate(item.submittedAt)}</td>
                        <td>
                          <span class="badge ${isGraded ? "badge-completed" : "badge-in-progress"}">${escapeHtml(item.status || "Menunggu Nilai")}</span>
                          <div style="display: flex; gap: 6px; margin-top: 8px; align-items: center; flex-wrap: wrap;">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              class="form-input grade-score-input"
                              data-id="${item.id}"
                              value="${item.score ?? ""}"
                              placeholder="Nilai"
                              style="width: 76px; padding: 6px 8px;"
                              aria-label="Nilai tugas ${escapeHtml(item.studentName)}"
                            />
                            <input
                              type="text"
                              class="form-input grade-feedback-input"
                              data-id="${item.id}"
                              value="${escapeHtml(item.teacherFeedback || "")}"
                              placeholder="Catatan guru..."
                              style="min-width: 140px; flex: 1; padding: 6px 8px;"
                              aria-label="Catatan guru untuk ${escapeHtml(item.studentName)}"
                            />
                            <button type="button" class="btn btn-primary btn-sm save-grade-btn" data-id="${item.id}">Simpan</button>
                          </div>
                        </td>
                        <td>
                          <div style="display: flex; flex-direction: column; gap: 6px;">
                            <button type="button" class="btn btn-secondary btn-sm view-pdf-btn" data-file-id="${item.fileId}" data-file-name="${escapeHtml(item.fileName)}">
                              👁️ Lihat PDF
                            </button>
                            <button type="button" class="btn btn-accent btn-sm download-pdf-btn" data-file-id="${item.fileId}" data-file-name="${escapeHtml(item.fileName)}">
                              ⬇️ Unduh
                            </button>
                          </div>
                        </td>
                      </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>`
      }
    `;

    container.querySelectorAll("[data-subm-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.submissionFilterClass = btn.dataset.submFilter;
        rerender();
      });
    });

    container.querySelectorAll(".save-grade-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const scoreVal = container.querySelector(`.grade-score-input[data-id="${id}"]`)?.value;
        const fbVal = container.querySelector(`.grade-feedback-input[data-id="${id}"]`)?.value.trim() || "";
        const numericScore = scoreVal === "" ? null : Math.max(0, Math.min(100, Number(scoreVal)));
        if (numericScore === null || Number.isNaN(numericScore)) {
          setNotice("error", "Masukkan angka nilai 0–100 terlebih dahulu.");
          rerender();
          return;
        }
        S.gradeSubmission(id, numericScore, fbVal, "Sudah Dinilai");
        setNotice("success", `Nilai (${numericScore}) dan catatan berhasil disimpan.`);
        rerender();
      });
    });

    container.querySelectorAll(".view-pdf-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const record = await S.getMediaFile(btn.dataset.fileId);
        if (!record || !record.blob) {
          setNotice("error", "File PDF tidak ditemukan di penyimpanan browser.");
          rerender();
          return;
        }
        const blobUrl = URL.createObjectURL(record.blob);
        openModal(
          `Pratinjau PDF: ${btn.dataset.fileName}`,
          `
            <p style="margin: 0 0 12px; color: var(--text-body);">
              Dokumen PDF dikirim oleh siswa dan tersimpan di browser (${formatBytes(record.size)}).
            </p>
            <iframe class="pdf-preview-frame" src="${blobUrl}" title="Pratinjau Dokumen PDF"></iframe>
            <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
              <a class="btn btn-primary" href="${blobUrl}" download="${escapeHtml(btn.dataset.fileName)}">⬇️ Unduh PDF</a>
            </div>
          `
        );
      });
    });

    container.querySelectorAll(".download-pdf-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const record = await S.getMediaFile(btn.dataset.fileId);
        if (!record || !record.blob) {
          setNotice("error", "File PDF tidak ditemukan di penyimpanan browser.");
          rerender();
          return;
        }
        const blobUrl = URL.createObjectURL(record.blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = btn.dataset.fileName || "tugas-siswa.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      });
    });
  }

  // =========================================================================
  // 4. Kelola Video Pembelajaran (Tambah, Edit, Hapus)
  // =========================================================================
  function renderTeacherVideos(container, rerender) {
    const classes = S.getClasses();
    const videos = S.getVideos();
    const editing = teacherState.editingVideo;
    const defaultClassId = editing ? editing.classId : classes[0].id;
    const activeCls = classes.find((c) => c.id === defaultClassId) || classes[0];

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Kelola Video Pembelajaran</h1>
          <p style="margin: 0; color: var(--text-body);">Tambahkan video baru (tautan YouTube, URL video, atau file video lokal) agar muncul di menu Video siswa.</p>
        </div>
        <button type="button" class="btn btn-accent" id="toggleVideoFormBtn">
          ${teacherState.showVideoForm ? "✕ Tutup Formulir" : "+ Tambah Video Baru"}
        </button>
      </div>

      ${renderNotice()}

      ${
        teacherState.showVideoForm
          ? `
        <section class="card-panel" style="margin-bottom: 22px;">
          <h2 style="margin: 0 0 14px; color: var(--navy);">${editing ? "Edit Video Pembelajaran" : "Tambah Video Pembelajaran Baru"}</h2>
          <form id="teacherVideoForm" class="form-grid">
            <div class="form-field">
              <label for="vidClassSelect">Jenjang Kelas</label>
              <select id="vidClassSelect" class="form-select">
                ${classes.map((c) => `<option value="${c.id}" ${c.id === defaultClassId ? "selected" : ""}>${escapeHtml(c.grade)}</option>`).join("")}
              </select>
            </div>
            <div class="form-field">
              <label for="vidSubSelect">Sub-bab Terkait</label>
              <select id="vidSubSelect" class="form-select">
                ${activeCls.subChapters
                  .map((s) => `<option value="${s.id}" ${editing && editing.subId === s.id ? "selected" : ""}>${escapeHtml(s.code)}: ${escapeHtml(s.title)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="form-field">
              <label for="vidTitleInput">Judul Video</label>
              <input id="vidTitleInput" class="form-input" required value="${escapeHtml(editing ? editing.title : "")}" placeholder="Contoh: Memahami Interaksi Sosial di Sekolah" />
            </div>
            <div class="form-field">
              <label for="vidDurationInput">Durasi</label>
              <input id="vidDurationInput" class="form-input" required value="${escapeHtml(editing ? editing.duration : "05:00")}" placeholder="05:00" />
            </div>
            <div class="form-field is-full">
              <label for="vidUrlInput">Link YouTube atau URL Video .mp4 (Opsional)</label>
              <input id="vidUrlInput" class="form-input" value="${escapeHtml(editing ? editing.url || "" : "")}" placeholder="https://www.youtube.com/watch?v=... atau biarkan kosong untuk mode ringkasan video interaktif" />
            </div>
            <div class="form-field is-full">
              <label for="vidFileInput">Atau Unggah File Video Lokal (.mp4 / .webm, Opsional)</label>
              <input id="vidFileInput" type="file" accept="video/mp4,video/webm,video/*" class="form-input" />
            </div>
            <div class="form-field is-full">
              <label for="vidDescInput">Deskripsi Singkat Video</label>
              <textarea id="vidDescInput" class="form-textarea" required placeholder="Jelaskan apa yang akan dipelajari siswa dari video ini...">${escapeHtml(editing ? editing.description : "")}</textarea>
            </div>
            <div class="form-field is-full">
              <label for="vidPointsInput">Poin Penting Video (1 poin per baris)</label>
              <textarea id="vidPointsInput" class="form-textarea" placeholder="Poin 1&#10;Poin 2">${escapeHtml(editing && editing.keyPoints ? editing.keyPoints.join("\n") : "")}</textarea>
            </div>
            <div class="form-field is-full" style="display: flex; flex-direction: row; gap: 10px;">
              <button type="submit" class="btn btn-primary">💾 Simpan Video</button>
              <button type="button" class="btn btn-secondary" id="cancelVideoFormBtn">Batal</button>
            </div>
          </form>
        </section>`
          : ""
      }

      <div class="video-grid">
        ${videos
          .map((vid) => {
            const cls = classes.find((c) => c.id === vid.classId);
            const sub = cls ? cls.subChapters.find((s) => s.id === vid.subId) : null;
            return `
            <article class="video-card">
              <div class="chapter-card-top">
                <span class="badge badge-grade">${escapeHtml(cls ? cls.grade : vid.classId)} • ${escapeHtml(sub ? sub.code : "")}</span>
                <span class="badge badge-in-progress">⏱️ ${escapeHtml(vid.duration)}</span>
              </div>
              <h3 class="chapter-title">${escapeHtml(vid.title)}</h3>
              <p class="chapter-desc">${escapeHtml(vid.description)}</p>
              <div style="font-size: 0.82rem; color: var(--text-muted);">
                Sumber: <strong>${vid.fileId ? "File Video Lokal" : vid.url ? "Tautan Video / YouTube" : "Kartu Presentasi Video Interaktif"}</strong>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button type="button" class="btn btn-primary btn-sm edit-vid-btn" data-id="${vid.id}">✏️ Edit</button>
                <button type="button" class="btn btn-ghost-danger btn-sm del-vid-btn" data-id="${vid.id}">Hapus</button>
              </div>
            </article>`;
          })
          .join("")}
      </div>
    `;

    document.getElementById("toggleVideoFormBtn")?.addEventListener("click", () => {
      teacherState.editingVideo = null;
      teacherState.showVideoForm = !teacherState.showVideoForm;
      rerender();
    });
    document.getElementById("cancelVideoFormBtn")?.addEventListener("click", () => {
      teacherState.editingVideo = null;
      teacherState.showVideoForm = false;
      rerender();
    });

    // Update dropdown sub-bab saat guru mengganti pilihan kelas di formulir video
    document.getElementById("vidClassSelect")?.addEventListener("change", (e) => {
      const chosen = classes.find((c) => c.id === e.target.value);
      const subSelect = document.getElementById("vidSubSelect");
      if (chosen && subSelect) {
        subSelect.innerHTML = chosen.subChapters
          .map((s) => `<option value="${s.id}">${escapeHtml(s.code)}: ${escapeHtml(s.title)}</option>`)
          .join("");
      }
    });

    container.querySelectorAll(".edit-vid-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.editingVideo = videos.find((v) => v.id === btn.dataset.id) || null;
        teacherState.showVideoForm = true;
        rerender();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    container.querySelectorAll(".del-vid-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const target = videos.find((v) => v.id === btn.dataset.id);
        if (target && target.fileId) await S.deleteMediaFile(target.fileId);
        S.deleteVideo(btn.dataset.id);
        setNotice("success", "Video pembelajaran berhasil dihapus.");
        rerender();
      });
    });

    document.getElementById("teacherVideoForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const classId = document.getElementById("vidClassSelect").value;
      const subId = document.getElementById("vidSubSelect").value;
      const title = document.getElementById("vidTitleInput").value.trim();
      const duration = document.getElementById("vidDurationInput").value.trim() || "05:00";
      const url = document.getElementById("vidUrlInput").value.trim();
      const description = document.getElementById("vidDescInput").value.trim();
      const keyPoints = document
        .getElementById("vidPointsInput")
        .value.split("\n")
        .map((p) => p.trim())
        .filter(Boolean);
      const fileInput = document.getElementById("vidFileInput");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;

      let fileId = editing ? editing.fileId || null : null;
      let sourceType = url ? "url" : fileId ? "file" : "presentation";

      if (file) {
        fileId = `vidfile-${Date.now()}`;
        await S.saveMediaFile(fileId, file, { name: file.name, type: file.type });
        sourceType = "file";
      }

      S.upsertVideo({
        id: editing ? editing.id : `vid-${Date.now()}`,
        classId,
        subId,
        title,
        duration,
        url,
        fileId,
        sourceType,
        description,
        keyPoints
      });

      teacherState.editingVideo = null;
      teacherState.showVideoForm = false;
      setNotice("success", `Video "${title}" berhasil disimpan dan langsung tersedia di menu Video siswa.`);
      rerender();
    });
  }

  // =========================================================================
  // 5. Kelola Refleksi Pembelajaran (Tambah, Edit, Hapus & Baca Tanggapan Siswa)
  // =========================================================================
  function renderTeacherReflections(container, rerender) {
    const classes = S.getClasses();
    const reflections = S.getReflections();
    const answers = S.getReflectionAnswers();
    const editing = teacherState.editingReflection;
    const defaultClassId = editing ? editing.classId : classes[0].id;
    const activeCls = classes.find((c) => c.id === defaultClassId) || classes[0];

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Kelola Refleksi Pembelajaran</h1>
          <p style="margin: 0; color: var(--text-body);">Tambahkan topik refleksi baru dan baca tanggapan refleksi yang dikirim siswa.</p>
        </div>
        <button type="button" class="btn btn-accent" id="toggleReflectionFormBtn">
          ${teacherState.showReflectionForm ? "✕ Tutup Formulir" : "+ Tambah Refleksi Baru"}
        </button>
      </div>

      ${renderNotice()}

      ${
        teacherState.showReflectionForm
          ? `
        <section class="card-panel" style="margin-bottom: 22px;">
          <h2 style="margin: 0 0 14px; color: var(--navy);">${editing ? "Edit Topik Refleksi" : "Tambah Topik Refleksi Baru"}</h2>
          <form id="teacherReflectionForm" class="form-grid">
            <div class="form-field">
              <label for="refClassSelect">Jenjang Kelas</label>
              <select id="refClassSelect" class="form-select">
                ${classes.map((c) => `<option value="${c.id}" ${c.id === defaultClassId ? "selected" : ""}>${escapeHtml(c.grade)}</option>`).join("")}
              </select>
            </div>
            <div class="form-field">
              <label for="refSubSelect">Sub-bab Terkait</label>
              <select id="refSubSelect" class="form-select">
                ${activeCls.subChapters
                  .map((s) => `<option value="${s.id}" ${editing && editing.subId === s.id ? "selected" : ""}>${escapeHtml(s.code)}: ${escapeHtml(s.title)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="form-field is-full">
              <label for="refTitleInput">Judul Refleksi</label>
              <input id="refTitleInput" class="form-input" required value="${escapeHtml(editing ? editing.title : "")}" placeholder="Contoh: Refleksi Empati Sosial di Lingkungan Sekolah" />
            </div>
            <div class="form-field is-full">
              <label for="refPromptInput">Pertanyaan Pemantik untuk Siswa</label>
              <textarea id="refPromptInput" class="form-textarea" required placeholder="Tuliskan pertanyaan refleksi yang mengajak siswa berpikir tentang pengalamannya...">${escapeHtml(editing ? editing.prompt : "")}</textarea>
            </div>
            <div class="form-field is-full">
              <label for="refGuideInput">Panduan Menjawab</label>
              <input id="refGuideInput" class="form-input" value="${escapeHtml(editing ? editing.guide : "Tuliskan pengalaman dan komitmen pribadimu dalam 2–4 kalimat.")}" />
            </div>
            <div class="form-field is-full" style="display: flex; flex-direction: row; gap: 10px;">
              <button type="submit" class="btn btn-primary">💾 Simpan Refleksi</button>
              <button type="button" class="btn btn-secondary" id="cancelReflectionFormBtn">Batal</button>
            </div>
          </form>
        </section>`
          : ""
      }

      <section class="reflection-grid" style="margin-bottom: 24px;">
        ${reflections
          .map((ref) => {
            const cls = classes.find((c) => c.id === ref.classId);
            const sub = cls ? cls.subChapters.find((s) => s.id === ref.subId) : null;
            const respCount = answers.filter((a) => a.reflectionId === ref.id).length;
            return `
            <article class="reflection-card">
              <div class="chapter-card-top">
                <span class="badge badge-grade">${escapeHtml(cls ? cls.grade : "")} • ${escapeHtml(sub ? sub.code : "")}</span>
                <span class="badge badge-completed">${respCount} Tanggapan Siswa</span>
              </div>
              <h3 class="chapter-title" style="margin-top: 10px;">${escapeHtml(ref.title)}</h3>
              <div class="reflection-prompt-box">
                <p style="margin: 0; font-weight: 600; color: #7c2d12;">${escapeHtml(ref.prompt)}</p>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button type="button" class="btn btn-primary btn-sm edit-ref-btn" data-id="${ref.id}">✏️ Edit</button>
                <button type="button" class="btn btn-ghost-danger btn-sm del-ref-btn" data-id="${ref.id}">Hapus</button>
              </div>
            </article>`;
          })
          .join("")}
      </section>

      <section class="progress-table-card">
        <h2 style="margin: 0 0 12px; color: var(--navy);">Tanggapan Refleksi Masuk dari Siswa</h2>
        ${
          answers.length === 0
            ? `<p style="margin: 0; color: var(--text-muted);">Belum ada tanggapan refleksi dari siswa.</p>`
            : answers
                .map((ans) => {
                  const ref = reflections.find((r) => r.id === ans.reflectionId);
                  return `
                  <div style="padding: 14px 0; border-bottom: 1px solid var(--border);">
                    <div style="display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                      <strong>${escapeHtml(ans.studentName)} (${escapeHtml(ans.studentClassroom)})</strong>
                      <span style="font-size: 0.82rem; color: var(--text-muted);">${formatDate(ans.submittedAt)}</span>
                    </div>
                    <div style="font-size: 0.84rem; color: var(--blue); font-weight: 700; margin: 4px 0;">
                      Topik: ${escapeHtml(ref ? ref.title : ans.reflectionTitle)}
                    </div>
                    <p style="margin: 6px 0; color: var(--text-body);">${escapeHtml(ans.text)}</p>
                    <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 8px;">
                      <input type="text" class="form-input ref-note-input" data-id="${ans.id}" value="${escapeHtml(ans.teacherNote || "")}" placeholder="Beri apresiasi/catatan guru..." style="max-width: 380px; padding: 6px 10px;" />
                      <button type="button" class="btn btn-secondary btn-sm save-ref-note-btn" data-id="${ans.id}">Kirim Catatan</button>
                    </div>
                  </div>`;
                })
                .join("")
        }
      </section>
    `;

    document.getElementById("toggleReflectionFormBtn")?.addEventListener("click", () => {
      teacherState.editingReflection = null;
      teacherState.showReflectionForm = !teacherState.showReflectionForm;
      rerender();
    });
    document.getElementById("cancelReflectionFormBtn")?.addEventListener("click", () => {
      teacherState.editingReflection = null;
      teacherState.showReflectionForm = false;
      rerender();
    });

    document.getElementById("refClassSelect")?.addEventListener("change", (e) => {
      const chosen = classes.find((c) => c.id === e.target.value);
      const subSelect = document.getElementById("refSubSelect");
      if (chosen && subSelect) {
        subSelect.innerHTML = chosen.subChapters
          .map((s) => `<option value="${s.id}">${escapeHtml(s.code)}: ${escapeHtml(s.title)}</option>`)
          .join("");
      }
    });

    container.querySelectorAll(".edit-ref-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.editingReflection = reflections.find((r) => r.id === btn.dataset.id) || null;
        teacherState.showReflectionForm = true;
        rerender();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    container.querySelectorAll(".del-ref-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        S.deleteReflection(btn.dataset.id);
        setNotice("success", "Topik refleksi berhasil dihapus.");
        rerender();
      });
    });

    container.querySelectorAll(".save-ref-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const note = container.querySelector(`.ref-note-input[data-id="${id}"]`)?.value.trim() || "";
        S.updateReflectionTeacherNote(id, note);
        setNotice("success", "Catatan apresiasi guru pada refleksi siswa tersimpan.");
        rerender();
      });
    });

    document.getElementById("teacherReflectionForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const classId = document.getElementById("refClassSelect").value;
      const subId = document.getElementById("refSubSelect").value;
      const title = document.getElementById("refTitleInput").value.trim();
      const prompt = document.getElementById("refPromptInput").value.trim();
      const guide = document.getElementById("refGuideInput").value.trim();

      S.upsertReflection({
        id: editing ? editing.id : `ref-${Date.now()}`,
        classId,
        subId,
        title,
        prompt,
        guide
      });

      teacherState.editingReflection = null;
      teacherState.showReflectionForm = false;
      setNotice("success", `Refleksi "${title}" berhasil disimpan dan tampil di menu Refleksi siswa.`);
      rerender();
    });
  }

  // =========================================================================
  // 6. Data Siswa (Untuk Halaman Guru)
  // =========================================================================
  function renderTeacherStudents(container, rerender) {
    const allSubs = S.getAllSubChapters();
    const students = S.getMergedStudents();
    const filtered =
      teacherState.studentFilterGrade === "Semua"
        ? students
        : students.filter((st) => st.grade === teacherState.studentFilterGrade);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Data Siswa SMA</h1>
          <p style="margin: 0; color: var(--text-body);">Pantau ketuntasan sub-bab, nilai kuis, jumlah tugas PDF, dan refleksi siswa di Kelas X, XI, dan XII.</p>
        </div>
        <button type="button" class="btn btn-accent" id="toggleAddStudentBtn">
          ${teacherState.showAddStudentForm ? "✕ Tutup Formulir" : "+ Tambah Data Siswa"}
        </button>
      </div>

      ${renderNotice()}

      ${
        teacherState.showAddStudentForm
          ? `
        <section class="card-panel" style="margin-bottom: 22px;">
          <h2 style="margin: 0 0 14px; color: var(--navy);">Tambah Data Siswa Baru</h2>
          <form id="addStudentForm" class="form-grid">
            <div class="form-field">
              <label for="stdNameInput">Nama Lengkap Siswa</label>
              <input id="stdNameInput" class="form-input" required placeholder="Contoh: Dimas Saputra" />
            </div>
            <div class="form-field">
              <label for="stdEmailInput">Email Login Siswa</label>
              <input id="stdEmailInput" type="email" class="form-input" required placeholder="Contoh: Dimas@gmail.com" />
            </div>
            <div class="form-field">
              <label for="stdNisInput">NIS</label>
              <input id="stdNisInput" class="form-input" required placeholder="20261099" />
            </div>
            <div class="form-field">
              <label for="stdGradeSelect">Jenjang Kelas</label>
              <select id="stdGradeSelect" class="form-select">
                <option value="Kelas X">Kelas X</option>
                <option value="Kelas XI">Kelas XI</option>
                <option value="Kelas XII">Kelas XII</option>
              </select>
            </div>
            <div class="form-field is-full">
              <label for="stdClassroomInput">Rombel / Kelas</label>
              <input id="stdClassroomInput" class="form-input" required placeholder="Contoh: Kelas X" />
            </div>
            <div class="form-field is-full" style="display: flex; flex-direction: row; gap: 10px;">
              <button type="submit" class="btn btn-primary">💾 Simpan Siswa</button>
              <button type="button" class="btn btn-secondary" id="cancelAddStudentBtn">Batal</button>
            </div>
          </form>
        </section>`
          : ""
      }

      <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Siswa per Jenjang">
        ${["Semua", "Kelas X", "Kelas XI", "Kelas XII"]
          .map(
            (g) =>
              `<button type="button" class="filter-btn ${teacherState.studentFilterGrade === g ? "is-active" : ""}" data-std-filter="${g}">${g}</button>`
          )
          .join("")}
      </div>

      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nama &amp; NIS</th>
              <th>Jenjang / Rombel</th>
              <th>Sub-bab Tuntas</th>
              <th>Rata-Rata Kuis</th>
              <th>Tugas PDF</th>
              <th>Refleksi</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (st) => `
              <tr>
                <td>
                  <strong>${escapeHtml(st.name)}</strong>
                  ${st.isActiveUser ? `<span class="badge badge-completed" style="margin-left: 6px;">Sedang Login</span>` : ""}
                  <div style="font-size: 0.82rem; color: var(--blue); font-weight: 600;">${escapeHtml(st.email || "-")}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">NIS: ${escapeHtml(st.nis)}</div>
                </td>
                <td>
                  <span class="badge badge-grade">${escapeHtml(st.grade)}</span>
                  <div style="font-size: 0.84rem; margin-top: 4px; font-weight: 600;">${escapeHtml(st.classroom)}</div>
                </td>
                <td><strong>${st.completedSubs}</strong> / ${allSubs.length}</td>
                <td><strong>${st.avgQuizScore > 0 ? st.avgQuizScore : "-"}</strong></td>
                <td><strong>${st.submittedTasks}</strong> PDF</td>
                <td><strong>${st.reflectionsCount}</strong> Refleksi</td>
                <td><span class="badge badge-completed">${escapeHtml(st.status)}</span></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("toggleAddStudentBtn")?.addEventListener("click", () => {
      teacherState.showAddStudentForm = !teacherState.showAddStudentForm;
      rerender();
    });
    document.getElementById("cancelAddStudentBtn")?.addEventListener("click", () => {
      teacherState.showAddStudentForm = false;
      rerender();
    });

    container.querySelectorAll("[data-std-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        teacherState.studentFilterGrade = btn.dataset.stdFilter;
        rerender();
      });
    });

    document.getElementById("addStudentForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("stdNameInput").value.trim();
      const email = document.getElementById("stdEmailInput").value.trim();
      const nis = document.getElementById("stdNisInput").value.trim();
      const grade = document.getElementById("stdGradeSelect").value;
      const classroom = document.getElementById("stdClassroomInput").value.trim();

      S.addStudentRecord({
        id: `std-${Date.now()}`,
        name,
        email,
        password: "password123",
        nis,
        grade,
        classroom,
        status: "Terdaftar"
      });
      teacherState.showAddStudentForm = false;
      setNotice("success", `Data siswa "${name}" (${email}) berhasil ditambahkan dengan kata sandi default: password123.`);
      rerender();
    });
  }

  window.BIJAK_TEACHER = {
    renderView(view, container, { navigateTeacher, rerender, openModal }) {
      if (view === "t-dashboard") {
        renderTeacherDashboard(container, navigateTeacher, openModal);
      } else if (view === "t-subchapters") {
        renderTeacherSubchapters(container, rerender);
      } else if (view === "t-quiz") {
        renderTeacherQuizzes(container, rerender);
      } else if (view === "t-submissions") {
        renderTeacherSubmissions(container, rerender, openModal);
      } else if (view === "t-videos") {
        renderTeacherVideos(container, rerender);
      } else if (view === "t-reflections") {
        renderTeacherReflections(container, rerender);
      } else if (view === "t-students") {
        renderTeacherStudents(container, rerender);
      }
    }
  };
})();
