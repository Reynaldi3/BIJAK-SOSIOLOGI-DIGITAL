/**
 * app.js — Pengontrol Utama "Bijak" (Portal Siswa & Portal Guru)
 * ---------------------------------------------------------------------------
 * Memisahkan tampilan Portal Siswa dan Portal Guru secara tegas:
 * - Portal Siswa: Beranda (Kelas X, XI, XII -> Sub-bab), Materi + Upload Tugas PDF,
 *   Kuis, Menu Video Pembelajaran, Menu Refleksi Pembelajaran, dan Progres.
 * - Portal Guru (didelegasikan ke window.BIJAK_TEACHER): Dashboard Guru,
 *   Kelola Sub-bab (Tambah/Edit), Tugas PDF Masuk, Kelola Video, Kelola Refleksi, Data Siswa.
 */

(function () {
  "use strict";

  const DATA = window.BIJAK_DATA;
  const S = window.BIJAK_STORAGE;
  const TEACHER = window.BIJAK_TEACHER;

  if (!DATA || !S || !TEACHER) {
    console.error("Modul Bijak (data.js / storage.js / teacher.js) belum dimuat lengkap.");
    return;
  }

  const STUDENT_NAV = [
    { view: "home", icon: "🏠", label: "Beranda", mobileLabel: "Beranda" },
    { view: "material", icon: "📘", label: "Materi", mobileLabel: "Materi" },
    { view: "quiz", icon: "📝", label: "Kuis", mobileLabel: "Kuis" },
    { view: "videos", icon: "🎬", label: "Video", mobileLabel: "Video" },
    { view: "reflections", icon: "💭", label: "Refleksi", mobileLabel: "Refleksi" },
    { view: "progress", icon: "📊", label: "Progres", mobileLabel: "Progres" }
  ];

  const TEACHER_NAV = [
    { view: "t-dashboard", icon: "🏫", label: "Dashboard Guru", mobileLabel: "Dashboard" },
    { view: "t-subchapters", icon: "📚", label: "Kelola Sub-bab", mobileLabel: "Sub-bab" },
    { view: "t-quiz", icon: "📝", label: "Kelola Kuis", mobileLabel: "Kuis" },
    { view: "t-submissions", icon: "📄", label: "Tugas PDF Masuk", mobileLabel: "Tugas PDF" },
    { view: "t-videos", icon: "🎬", label: "Kelola Video", mobileLabel: "Video" },
    { view: "t-reflections", icon: "💭", label: "Kelola Refleksi", mobileLabel: "Refleksi" },
    { view: "t-students", icon: "👩‍🎓", label: "Data Siswa", mobileLabel: "Siswa" }
  ];

  const initialClasses = S.getClasses();
  const initialFirstSub = initialClasses[0]?.subChapters[0] || { id: "x-1" };
  const initialSession = S.getSession();

  const state = {
    session: initialSession, // null jika belum login; { role: 'student'|'teacher', id, name, email, ... }
    authTab: "student", // 'student' | 'teacher'
    authError: null,
    role: initialSession ? initialSession.role : "student",
    view: initialSession ? (initialSession.role === "teacher" ? "t-dashboard" : "home") : "login",
    selectedHomeClassId: null,
    activeClassId: initialClasses[0]?.id || "kelas-x",
    activeSubId: initialFirstSub.id,
    activeStepIndex: 0,
    searchQuery: "",
    videoFilterClass: "Semua",
    reflectionFilterClass: "Semua",
    confirmReset: false,
    editingProfile: false,
    pdfNotice: null, // { type: 'success'|'error', text: string }
    reflectionNoticeId: null,
    quizSession: {
      subId: initialFirstSub.id,
      currentIndex: 0,
      selectedOption: null,
      answers: []
    }
  };

  let progressStore = initialSession && initialSession.role === "student"
    ? S.getProgressStore(initialSession.id)
    : S.getProgressStore();

  // Elemen DOM utama
  const appContent = document.getElementById("appContent");
  const sidebarNav = document.getElementById("sidebarNav");
  const mobileNav = document.getElementById("mobileNav");
  const searchInput = document.getElementById("searchInput");
  const searchBoxWrapper = document.getElementById("searchBoxWrapper");
  const roleSubtitle = document.getElementById("roleSubtitle");
  const topbarMobileRole = document.getElementById("topbarMobileRole");
  const roleSwitchBtn = document.getElementById("roleSwitchBtn");
  const sidebarFooterCard = document.getElementById("sidebarFooterCard");
  const topbarProgressText = document.getElementById("topbarProgressText");
  const topbarProgressBtn = document.getElementById("topbarProgressBtn");
  const appModal = document.getElementById("appModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  // =========================================================================
  // Pembantu Data Kurikulum Dinamis & Progres
  // =========================================================================
  function getClasses() {
    return S.getClasses();
  }

  function getAllSubChapters() {
    return S.getAllSubChapters();
  }

  function getClassById(classId) {
    const classes = getClasses();
    return classes.find((c) => c.id === classId) || classes[0];
  }

  function getSubById(subId) {
    const all = getAllSubChapters();
    return all.find((s) => s.id === subId) || all[0];
  }

  function getSubProgress(subId) {
    if (!progressStore.subChapters[subId]) {
      progressStore.subChapters[subId] = {
        visitedSteps: [],
        materialCompleted: false,
        quizCompleted: false,
        quizLastScore: null,
        quizBestScore: null,
        quizLastCorrect: null
      };
    }
    return progressStore.subChapters[subId];
  }

  function saveProgress() {
    const sid = state.session && state.session.role === "student" ? state.session.id : undefined;
    S.saveProgressStore(progressStore, sid);
    updateRoleChrome();
  }

  function getSubStatus(sub) {
    const sp = getSubProgress(sub.id);
    if (sp.materialCompleted && sp.quizCompleted) {
      return { key: "completed", label: "Selesai", badgeClass: "badge-completed" };
    }
    if (sp.visitedSteps.length > 0 || sp.materialCompleted || sp.quizCompleted) {
      return { key: "in_progress", label: "Sedang Dipelajari", badgeClass: "badge-in-progress" };
    }
    return { key: "not_started", label: "Belum Mulai", badgeClass: "badge-not-started" };
  }

  function getClassStats(cls) {
    const totalSubs = cls.subChapters.length;
    const totalMilestones = totalSubs * 2;
    let achieved = 0;
    let completedSubs = 0;
    let startedSubs = 0;

    cls.subChapters.forEach((sub) => {
      const sp = getSubProgress(sub.id);
      if (sp.materialCompleted) achieved += 1;
      if (sp.quizCompleted) achieved += 1;
      if (sp.materialCompleted && sp.quizCompleted) completedSubs += 1;
      if (sp.visitedSteps.length > 0 || sp.materialCompleted || sp.quizCompleted) startedSubs += 1;
    });

    const percent = totalMilestones > 0 ? Math.round((achieved / totalMilestones) * 100) : 0;
    let status = { key: "not_started", label: "Belum Mulai", badgeClass: "badge-not-started" };
    if (completedSubs === totalSubs && totalSubs > 0) {
      status = { key: "completed", label: "Selesai", badgeClass: "badge-completed" };
    } else if (startedSubs > 0) {
      status = { key: "in_progress", label: "Sedang Dipelajari", badgeClass: "badge-in-progress" };
    }

    return { totalSubs, completedSubs, percent, status };
  }

  function computeOverallStats() {
    const allSubs = getAllSubChapters();
    const totalSubs = allSubs.length;
    const totalMilestones = totalSubs * 2;
    let achieved = 0;
    let completedSubs = 0;
    const scores = [];

    allSubs.forEach((sub) => {
      const sp = getSubProgress(sub.id);
      if (sp.materialCompleted) achieved += 1;
      if (sp.quizCompleted) achieved += 1;
      if (sp.materialCompleted && sp.quizCompleted) completedSubs += 1;
      if (typeof sp.quizBestScore === "number") scores.push(sp.quizBestScore);
    });

    const percent = totalMilestones > 0 ? Math.round((achieved / totalMilestones) * 100) : 0;
    const avgScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    return { totalSubs, completedSubs, quizzesDone: scores.length, percent, avgScore };
  }

  // =========================================================================
  // Sinkronisasi Chrome UI (Sidebar, Mobile Nav, Topbar Mode Guru vs Siswa)
  // =========================================================================
  function updateRoleChrome() {
    if (!state.session) {
      document.body.classList.add("is-logged-out");
      document.body.classList.remove("is-teacher-mode");
      return;
    }
    document.body.classList.remove("is-logged-out");

    const isTeacher = state.session.role === "teacher";
    state.role = state.session.role;
    document.body.classList.toggle("is-teacher-mode", isTeacher);

    roleSubtitle.textContent = isTeacher
      ? `Portal Guru • ${state.session.name}`
      : `Portal Siswa • ${state.session.name}`;
    topbarMobileRole.textContent = isTeacher ? "Portal Guru" : "Portal Siswa";
    roleSwitchBtn.textContent = "🚪 Keluar";
    searchBoxWrapper.style.display = isTeacher ? "none" : "flex";

    const navItems = isTeacher ? TEACHER_NAV : STUDENT_NAV;

    sidebarNav.innerHTML = navItems
      .map(
        (item) => `
        <button type="button" class="nav-btn ${state.view === item.view ? "is-active" : ""}" data-view="${item.view}" ${
          state.view === item.view ? 'aria-current="page"' : ""
        }>
          <span class="nav-icon" aria-hidden="true">${item.icon}</span>
          <span>${item.label}</span>
        </button>`
      )
      .join("");

    mobileNav.innerHTML = navItems
      .map(
        (item) => `
        <button type="button" class="mobile-nav-btn ${state.view === item.view ? "is-active" : ""}" data-view="${item.view}">
          <span aria-hidden="true">${item.icon}</span>
          <span>${item.mobileLabel}</span>
        </button>`
      )
      .join("");

    document.querySelectorAll("#sidebarNav .nav-btn, #mobileNav .mobile-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.view;
        if (isTeacher) {
          navigateTeacher(target);
        } else if (target === "home") {
          navigateTo("home", { homeClassId: null });
        } else if (target === "quiz") {
          navigateTo("quiz", { subId: state.activeSubId, resetQuiz: false });
        } else {
          navigateTo(target);
        }
      });
    });

    if (isTeacher) {
      const submissions = S.getSubmissions();
      const pending = submissions.filter((x) => x.status !== "Sudah Dinilai").length;
      topbarProgressText.textContent = `Tugas Masuk: ${submissions.length}`;
      sidebarFooterCard.innerHTML = `
        <div class="sidebar-progress-head">
          <span>Tugas PDF Masuk</span>
          <strong>${submissions.length}</strong>
        </div>
        <p class="sidebar-progress-note" style="margin-top: 4px;">
          ${pending} menunggu penilaian guru
        </p>
      `;
    } else {
      const stats = computeOverallStats();
      topbarProgressText.textContent = `Progres: ${stats.percent}%`;
      sidebarFooterCard.innerHTML = `
        <div class="sidebar-progress-head">
          <span>Penyelesaian</span>
          <strong id="sidebarPercent">${stats.percent}%</strong>
        </div>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" id="sidebarProgressBar" style="width: ${stats.percent}%"></div>
        </div>
        <p class="sidebar-progress-note" id="sidebarProgressNote">${stats.completedSubs} dari ${stats.totalSubs} sub-bab tuntas</p>
      `;
    }
  }

  function completeLogin(session) {
    state.session = session;
    state.role = session.role;
    state.authError = null;
    state.selectedHomeClassId = null;
    if (session.role === "teacher") {
      state.view = "t-dashboard";
    } else {
      progressStore = S.getProgressStore(session.id);
      state.view = "home";
      resetQuizSession(getAllSubChapters()[0].id);
    }
    updateRoleChrome();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function logoutSession() {
    S.logout();
    state.session = null;
    state.authError = null;
    state.view = "login";
    updateRoleChrome();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateTeacher(view) {
    if (!state.session || state.session.role !== "teacher") return;
    state.role = "teacher";
    state.view = view;
    updateRoleChrome();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateTo(view, options = {}) {
    if (!state.session || state.session.role !== "student") return;
    state.role = "student";
    state.view = view;
    state.confirmReset = false;
    state.pdfNotice = null;

    if (options.homeClassId !== undefined) {
      state.selectedHomeClassId = options.homeClassId;
    }

    if (options.subId) {
      const sub = getSubById(options.subId);
      state.activeSubId = sub.id;
      state.activeClassId = sub.classId;
      progressStore.lastActiveSubId = sub.id;
    } else if (options.classId) {
      const cls = getClassById(options.classId);
      state.activeClassId = cls.id;
      if (cls.subChapters[0]) {
        state.activeSubId = cls.subChapters[0].id;
      }
    }

    if (view === "material") {
      const sub = getSubById(state.activeSubId);
      const stepIdx = typeof options.stepIndex === "number" ? options.stepIndex : 0;
      state.activeStepIndex = Math.max(0, Math.min(stepIdx, sub.steps.length - 1));
      markStepVisited(sub.id, state.activeStepIndex);
    }

    if (view === "quiz") {
      const targetSubId = options.subId || state.activeSubId;
      if (options.resetQuiz || state.quizSession.subId !== targetSubId) {
        resetQuizSession(targetSubId);
      }
    }

    updateRoleChrome();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markStepVisited(subId, stepIndex) {
    const sub = getSubById(subId);
    const sp = getSubProgress(subId);
    if (!sp.visitedSteps.includes(stepIndex)) {
      sp.visitedSteps.push(stepIndex);
    }
    if (sp.visitedSteps.length >= sub.steps.length && stepIndex === sub.steps.length - 1) {
      sp.materialCompleted = true;
    }
    saveProgress();
  }

  function resetQuizSession(subId) {
    const sub = getSubById(subId);
    state.activeSubId = sub.id;
    state.activeClassId = sub.classId;
    state.quizSession = {
      subId: sub.id,
      currentIndex: 0,
      selectedOption: null,
      answers: []
    };
  }

  // =========================================================================
  // Modal Pratinjau PDF
  // =========================================================================
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    appModal.hidden = false;
  }

  function closeModal() {
    appModal.hidden = true;
    modalBody.innerHTML = "";
  }

  modalCloseBtn.addEventListener("click", closeModal);
  appModal.addEventListener("click", (e) => {
    if (e.target === appModal) closeModal();
  });

  // =========================================================================
  // Pembantu HTML Siswa
  // =========================================================================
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

  function renderStudentIdentityBar() {
    const profile = S.getStudentProfile();
    if (state.editingProfile) {
      return `
        <form class="profile-pill-bar" id="studentProfileForm">
          <div style="display: flex; gap: 10px; flex-wrap: wrap; flex: 1;">
            <input id="profNameInput" class="form-input" style="max-width: 210px;" required value="${escapeHtml(profile.name)}" placeholder="Nama Siswa" aria-label="Nama Siswa" />
            <input id="profNisInput" class="form-input" style="max-width: 130px;" required value="${escapeHtml(profile.nis)}" placeholder="NIS" aria-label="NIS" />
            <input id="profClassInput" class="form-input" style="max-width: 130px;" required value="${escapeHtml(profile.classroom)}" placeholder="X IPA 2" aria-label="Rombel Kelas" />
            <select id="profGradeSelect" class="form-select" style="max-width: 130px;" aria-label="Jenjang">
              <option value="Kelas X" ${profile.grade === "Kelas X" ? "selected" : ""}>Kelas X</option>
              <option value="Kelas XI" ${profile.grade === "Kelas XI" ? "selected" : ""}>Kelas XI</option>
              <option value="Kelas XII" ${profile.grade === "Kelas XII" ? "selected" : ""}>Kelas XII</option>
            </select>
          </div>
          <div style="display: flex; gap: 8px;">
            <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cancelProfileBtn">Batal</button>
          </div>
        </form>`;
    }

    return `
      <div class="profile-pill-bar">
        <div>
          <span class="badge badge-grade">🎓 Siswa Login</span>
          <strong style="margin-left: 8px; color: var(--navy);">${escapeHtml(profile.name)}</strong>
          <span style="color: var(--blue); font-size: 0.86rem; font-weight: 600; margin-left: 6px;">
            ${escapeHtml(profile.email || "")}
          </span>
          <span style="color: var(--text-muted); font-size: 0.85rem; margin-left: 6px;">
            • ${escapeHtml(profile.classroom)} (NIS ${escapeHtml(profile.nis)})
          </span>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="editProfileBtn">✏️ Ubah Rombel</button>
          <button type="button" class="btn btn-ghost-danger btn-sm" id="studentQuickLogoutBtn">🚪 Ganti Akun</button>
        </div>
      </div>`;
  }

  function bindProfileBarEvents() {
    document.getElementById("editProfileBtn")?.addEventListener("click", () => {
      state.editingProfile = true;
      render();
    });
    document.getElementById("studentQuickLogoutBtn")?.addEventListener("click", logoutSession);
    document.getElementById("cancelProfileBtn")?.addEventListener("click", () => {
      state.editingProfile = false;
      render();
    });
    document.getElementById("studentProfileForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const prev = S.getStudentProfile();
      S.saveStudentProfile({
        ...prev,
        name: document.getElementById("profNameInput").value.trim() || prev.name,
        nis: document.getElementById("profNisInput").value.trim() || prev.nis,
        classroom: document.getElementById("profClassInput").value.trim() || prev.classroom,
        grade: document.getElementById("profGradeSelect").value
      });
      state.editingProfile = false;
      render();
    });
  }

  function renderSubChapterCard(sub, cls) {
    const status = getSubStatus(sub);
    const sp = getSubProgress(sub.id);
    const profile = S.getStudentProfile();
    const mySubmission = S.getSubmissions().find(
      (x) => x.subId === sub.id && x.studentId === profile.id
    );
    const myAttempt = S.getQuizAttempts().find(
      (a) => a.subId === sub.id && a.studentId === profile.id
    );
    let quizLabel = `${(sub.quiz || []).length} Soal`;
    if (myAttempt && myAttempt.status === "Menunggu Nilai Essay") {
      quizLabel = "⏳ Essay Menunggu Nilai";
    } else if (typeof sp.quizBestScore === "number") {
      quizLabel = `Skor Kuis: ${sp.quizBestScore}`;
    }

    return `
      <article class="chapter-card">
        <div class="chapter-card-top">
          <span class="badge badge-grade">${escapeHtml(cls.grade)} • ${escapeHtml(sub.code)}</span>
          <span class="badge ${status.badgeClass}">${status.label}</span>
        </div>

        <div class="chapter-visual" style="background: ${cls.gradient}">
          <div>
            <div class="chapter-visual-num">${escapeHtml(sub.code)}</div>
            <div>${escapeHtml(sub.estimatedTime)}</div>
          </div>
          <div class="chapter-visual-icon" aria-hidden="true">${cls.icon}</div>
        </div>

        <h3 class="chapter-title">${escapeHtml(sub.title)}</h3>
        <p class="chapter-desc">${escapeHtml(sub.shortDesc)}</p>

        <div class="chapter-meta">
          <span>📖 ${sp.visitedSteps.length}/${sub.steps.length} Langkah</span>
          <span>📝 ${quizLabel}</span>
          <span>${mySubmission ? "📄 PDF Terkirim" : "📄 Ada Tugas PDF"}</span>
        </div>

        <div class="chapter-card-actions">
          <button type="button" class="btn btn-primary open-material-btn" data-sub="${sub.id}">
            ${status.key === "not_started" ? "Pelajari & Tugas" : "Buka Sub-bab"}
          </button>
          <button type="button" class="btn btn-secondary open-quiz-btn" data-sub="${sub.id}" title="Kerjakan kuis sub-bab ini">
            Kuis
          </button>
        </div>
      </article>
    `;
  }

  function renderTwoLevelSelector(mode) {
    const classes = getClasses();
    const activeCls = getClassById(state.activeClassId);
    const activeSubId = mode === "quiz" ? state.quizSession.subId : state.activeSubId;

    return `
      <div class="selector-group" aria-label="Pilih Kelas dan Sub-bab">
        <div class="selector-row" role="tablist" aria-label="Pilih Jenjang Kelas">
          <span class="selector-label">Kelas</span>
          ${classes
            .map(
              (cls) => `
            <button type="button" class="filter-btn ${cls.id === activeCls.id ? "is-active" : ""}" data-select-class="${cls.id}">
              ${escapeHtml(cls.grade)}
            </button>`
            )
            .join("")}
        </div>

        <div class="selector-row" role="tablist" aria-label="Pilih Sub-bab">
          <span class="selector-label">Sub-bab</span>
          ${activeCls.subChapters
            .map(
              (sub) => `
            <button type="button" class="filter-btn ${sub.id === activeSubId ? "is-active" : ""}" data-select-sub="${sub.id}">
              ${escapeHtml(sub.code)}: ${escapeHtml(sub.title)}
            </button>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // Halaman Siswa 1: Beranda (Kelas X, XI, XII Terpisah -> Sub-bab)
  // =========================================================================
  function renderHome() {
    const classes = getClasses();
    const stats = computeOverallStats();
    const lastSub = getSubById(progressStore.lastActiveSubId || initialFirstSub.id);
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset = circumference - (stats.percent / 100) * circumference;
    const q = state.searchQuery.trim().toLowerCase();

    if (q) {
      const groupedMatches = classes
        .map((cls) => ({
          cls,
          subs: cls.subChapters.filter(
            (sub) =>
              sub.title.toLowerCase().includes(q) ||
              sub.shortDesc.toLowerCase().includes(q) ||
              sub.code.toLowerCase().includes(q) ||
              cls.grade.toLowerCase().includes(q)
          )
        }))
        .filter((g) => g.subs.length > 0);

      appContent.innerHTML = `
        ${renderStudentIdentityBar()}
        <div class="section-header">
          <div>
            <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.4rem;">Hasil Pencarian: "${escapeHtml(state.searchQuery)}"</h1>
          </div>
          <button type="button" class="btn btn-secondary" id="clearSearchBtn">Bersihkan Pencarian</button>
        </div>

        ${
          groupedMatches.length === 0
            ? `<div class="empty-state">
                <p><strong>Sub-bab tidak ditemukan</strong> untuk "${escapeHtml(state.searchQuery)}".</p>
                <button type="button" class="btn btn-primary" id="clearSearchEmptyBtn">Kembali ke Daftar Kelas</button>
              </div>`
            : groupedMatches
                .map(
                  (g) => `
                  <section style="margin-bottom: 24px;">
                    <h2 style="color: var(--navy); margin-bottom: 12px;">${escapeHtml(g.cls.grade)} — ${escapeHtml(g.cls.title)}</h2>
                    <div class="subchapters-grid">
                      ${g.subs.map((sub) => renderSubChapterCard(sub, g.cls)).join("")}
                    </div>
                  </section>`
                )
                .join("")
        }
      `;
      bindProfileBarEvents();
      document.getElementById("clearSearchBtn")?.addEventListener("click", clearSearch);
      document.getElementById("clearSearchEmptyBtn")?.addEventListener("click", clearSearch);
      bindSubCardActions();
      return;
    }

    if (state.selectedHomeClassId) {
      const cls = getClassById(state.selectedHomeClassId);
      const clsStats = getClassStats(cls);

      appContent.innerHTML = `
        ${renderStudentIdentityBar()}
        <nav class="breadcrumb" aria-label="Jejak halaman">
          <button type="button" id="backAllClassesCrumb">Beranda (Daftar Kelas)</button>
          <span aria-hidden="true">›</span>
          <span>${escapeHtml(cls.grade)}</span>
        </nav>

        <div class="section-header" style="margin-bottom: 14px;">
          <button type="button" class="btn btn-secondary" id="backAllClassesBtn">← Kembali ke Semua Kelas</button>
          <div class="filter-pills">
            ${classes
              .map(
                (item) =>
                  `<button type="button" class="filter-btn ${item.id === cls.id ? "is-active" : ""}" data-open-class="${item.id}">${escapeHtml(item.grade)}</button>`
              )
              .join("")}
          </div>
        </div>

        <section class="class-header-banner" style="background: ${cls.gradient}">
          <div>
            <span class="badge" style="background: rgba(255,255,255,0.22); color: #fff;">
              ${cls.icon} ${escapeHtml(cls.grade)} • ${clsStats.totalSubs} Sub-bab
            </span>
            <h1>${escapeHtml(cls.grade)}: ${escapeHtml(cls.title)}</h1>
            <p>${escapeHtml(cls.shortDesc)}</p>
          </div>
          <div class="hero-ring-card" style="min-width: 185px;">
            <div style="font-size: 1.7rem; font-weight: 800; line-height: 1.1;">${clsStats.percent}%</div>
            <div class="hero-ring-label">${clsStats.completedSubs} dari ${clsStats.totalSubs} Sub-bab Tuntas</div>
          </div>
        </section>

        <section>
          <div class="section-header">
            <h2>Daftar Sub-bab di ${escapeHtml(cls.grade)}</h2>
            <span class="badge ${clsStats.status.badgeClass}">${clsStats.status.label}</span>
          </div>
          <div class="subchapters-grid">
            ${cls.subChapters.map((sub) => renderSubChapterCard(sub, cls)).join("")}
          </div>
        </section>
      `;

      bindProfileBarEvents();
      document.getElementById("backAllClassesCrumb")?.addEventListener("click", () => {
        state.selectedHomeClassId = null;
        renderHome();
      });
      document.getElementById("backAllClassesBtn")?.addEventListener("click", () => {
        state.selectedHomeClassId = null;
        renderHome();
      });
      document.querySelectorAll("[data-open-class]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedHomeClassId = btn.dataset.openClass;
          renderHome();
        });
      });
      bindSubCardActions();
      return;
    }

    appContent.innerHTML = `
      ${renderStudentIdentityBar()}

      <section class="hero-banner" aria-label="Pengantar Bijak Sosiologi">
        <div>
          <span class="hero-tag">✨ Portal Siswa • ${escapeHtml(DATA.subject)} SMA</span>
          <h1>Belajar Sosiologi Lebih <span>Dekat &amp; Seru</span> di Bijak</h1>
          <p class="hero-desc">
            Pilih jenjang kelasmu (<strong>Kelas X</strong>, <strong>Kelas XI</strong>, atau <strong>Kelas XII</strong>) untuk mempelajari sub-bab, mengirim tugas PDF, menonton video, dan menulis refleksi.
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-accent" id="heroStartBtn">
              ${stats.percent > 0 ? `Lanjutkan ${escapeHtml(lastSub.grade)} (${escapeHtml(lastSub.code)})` : "Mulai dari Kelas X"} →
            </button>
            <button type="button" class="btn btn-secondary" id="heroVideoBtn">🎬 Tonton Video</button>
            <button type="button" class="btn btn-secondary" id="heroRefBtn">💭 Isi Refleksi</button>
          </div>
        </div>

        <div class="hero-ring-card">
          <div class="progress-ring-wrap" aria-hidden="true">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="${radius}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="9" />
              <circle
                cx="48" cy="48" r="${radius}"
                fill="none"
                stroke="#facc15"
                stroke-width="9"
                stroke-linecap="round"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${strokeOffset.toFixed(1)}"
                transform="rotate(-90 48 48)"
              />
            </svg>
            <div class="progress-ring-value">${stats.percent}%</div>
          </div>
          <div>
            <div class="hero-ring-label">${stats.completedSubs}/${stats.totalSubs} Sub-bab Tuntas</div>
          </div>
        </div>
      </section>

      <section aria-label="Daftar Kelas Sosiologi">
        <div class="section-header">
          <div>
            <h2>Pilih Jenjang Kelas (X, XI, XII)</h2>
            <p style="margin: 2px 0 0; font-size: 0.9rem; color: var(--text-muted);">
              Klik salah satu kelas untuk melihat sub-bab, mengerjakan kuis, dan mengirim tugas PDF.
            </p>
          </div>
        </div>

        <div class="chapters-grid">
          ${classes
            .map((cls) => {
              const clsStats = getClassStats(cls);
              return `
              <article class="chapter-card">
                <div class="chapter-card-top">
                  <span class="badge badge-grade">${clsStats.totalSubs} Sub-bab</span>
                  <span class="badge ${clsStats.status.badgeClass}">${clsStats.status.label}</span>
                </div>

                <div class="chapter-visual" style="background: ${cls.gradient}">
                  <div>
                    <div class="chapter-visual-num">Tingkat SMA</div>
                    <div style="font-size: 1.35rem;">${escapeHtml(cls.grade)}</div>
                  </div>
                  <div class="chapter-visual-icon" aria-hidden="true">${cls.icon}</div>
                </div>

                <h3 class="chapter-title">${escapeHtml(cls.title)}</h3>
                <p class="chapter-desc">${escapeHtml(cls.shortDesc)}</p>

                <div class="subbab-preview-list">
                  ${cls.subChapters
                    .map((sub) => {
                      const subStatus = getSubStatus(sub);
                      const icon = subStatus.key === "completed" ? "✅" : subStatus.key === "in_progress" ? "🟡" : "▫️";
                      return `<div class="subbab-preview-item"><span>${icon} ${escapeHtml(sub.code)}: ${escapeHtml(sub.title)}</span></div>`;
                    })
                    .join("")}
                </div>

                <div>
                  <div class="sidebar-progress-head" style="color: var(--text-muted); margin-bottom: 6px;">
                    <span>Progres ${escapeHtml(cls.grade)}</span>
                    <strong style="color: var(--navy);">${clsStats.percent}%</strong>
                  </div>
                  <div class="progress-track is-light" aria-hidden="true">
                    <div class="progress-fill is-blue" style="width: ${clsStats.percent}%"></div>
                  </div>
                </div>

                <button type="button" class="btn btn-primary open-class-btn" data-open-class="${cls.id}" style="width: 100%;">
                  Buka ${escapeHtml(cls.grade)} (${clsStats.totalSubs} Sub-bab) →
                </button>
              </article>`;
            })
            .join("")}
        </div>
      </section>
    `;

    bindProfileBarEvents();
    document.getElementById("heroStartBtn")?.addEventListener("click", () => {
      navigateTo("material", { subId: lastSub.id, stepIndex: 0 });
    });
    document.getElementById("heroVideoBtn")?.addEventListener("click", () => navigateTo("videos"));
    document.getElementById("heroRefBtn")?.addEventListener("click", () => navigateTo("reflections"));

    document.querySelectorAll(".open-class-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedHomeClassId = btn.dataset.openClass;
        state.activeClassId = btn.dataset.openClass;
        renderHome();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function clearSearch() {
    state.searchQuery = "";
    searchInput.value = "";
    renderHome();
  }

  function bindSubCardActions() {
    document.querySelectorAll(".open-material-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("material", { subId: btn.dataset.sub, stepIndex: 0 });
      });
    });
    document.querySelectorAll(".open-quiz-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("quiz", { subId: btn.dataset.sub, resetQuiz: true });
      });
    });
  }

  // =========================================================================
  // Halaman Siswa 2: Materi per Sub-bab + Pengiriman Tugas PDF
  // =========================================================================
  function renderMaterial() {
    const sub = getSubById(state.activeSubId);
    const cls = getClassById(sub.classId);
    const sp = getSubProgress(sub.id);
    const profile = S.getStudentProfile();
    const mySubmission = S.getSubmissions().find(
      (x) => x.subId === sub.id && x.studentId === profile.id
    );

    const totalSteps = sub.steps.length;
    const step = sub.steps[state.activeStepIndex] || sub.steps[0];
    const isFirst = state.activeStepIndex === 0;
    const isLast = state.activeStepIndex === totalSteps - 1;

    appContent.innerHTML = `
      <nav class="breadcrumb" aria-label="Jejak halaman">
        <button type="button" id="crumbHomeBtn">Beranda</button>
        <span aria-hidden="true">›</span>
        <button type="button" id="crumbClassBtn">${escapeHtml(cls.grade)}</button>
        <span aria-hidden="true">›</span>
        <span>${escapeHtml(sub.code)}: ${escapeHtml(sub.title)}</span>
      </nav>

      ${renderTwoLevelSelector("material")}

      <div class="material-layout">
        <div>
          <article class="card-panel">
            <div class="material-header">
              <div class="material-header-top">
                <span class="badge badge-grade">${escapeHtml(cls.grade)} • ${escapeHtml(sub.code)}</span>
                <span class="step-indicator">Langkah ${state.activeStepIndex + 1} dari ${totalSteps}</span>
              </div>
              <h1>${escapeHtml(sub.title)}</h1>
            </div>

            <section class="step-body">
              <h2 class="step-title">${escapeHtml(step.title)}</h2>
              ${step.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}

              ${
                step.bullets && step.bullets.length > 0
                  ? `<ul class="step-bullets">${step.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
                  : ""
              }

              ${
                step.example
                  ? `<div class="example-box">
                      <span class="example-label">💡 ${escapeHtml(step.example.label || "Contoh Sehari-hari")}</span>
                      <p>${escapeHtml(step.example.text)}</p>
                    </div>`
                  : ""
              }

              ${
                step.diagramSvg
                  ? `<div class="diagram-card">
                      <h3>📊 ${escapeHtml(step.diagramTitle || "Ilustrasi Konsep")}</h3>
                      ${step.diagramSvg}
                      ${step.diagramCaption ? `<p class="diagram-caption">${escapeHtml(step.diagramCaption)}</p>` : ""}
                    </div>`
                  : ""
              }

              ${
                isLast
                  ? `<div class="summary-box">
                      <h3>📌 Ringkasan ${escapeHtml(sub.code)} (${escapeHtml(cls.grade)})</h3>
                      <ul>
                        ${sub.summary.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}
                      </ul>
                    </div>`
                  : ""
              }
            </section>

            <div class="step-footer-nav">
              <button type="button" class="btn btn-secondary" id="prevStepBtn" ${isFirst ? "disabled" : ""}>
                ← Sebelumnya
              </button>

              ${
                isLast
                  ? `<button type="button" class="btn btn-accent" id="finishMaterialQuizBtn">
                      Selesaikan Materi &amp; Mulai Kuis →
                    </button>`
                  : `<button type="button" class="btn btn-primary" id="nextStepBtn">
                      Berikutnya →
                    </button>`
              }
            </div>
          </article>

          <!-- Pengiriman Tugas dalam Bentuk PDF untuk Sub-bab Ini -->
          <section class="pdf-upload-card" id="pdfTaskSection" aria-label="Pengiriman Tugas PDF Sub-bab">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="badge badge-grade">📄 Tugas Sub-bab (Format PDF)</span>
              ${
                mySubmission
                  ? `<span class="badge ${mySubmission.status === "Sudah Dinilai" ? "badge-completed" : "badge-in-progress"}">${escapeHtml(mySubmission.status)}</span>`
                  : `<span class="badge badge-not-started">Belum Dikumpulkan</span>`
              }
            </div>

            <h3 style="margin-top: 10px;">${escapeHtml(sub.taskTitle || `Tugas ${sub.code}`)}</h3>
            <p style="margin: 0 0 12px; color: var(--text-body);">
              ${escapeHtml(sub.taskPrompt || "Unggah hasil tugasmu untuk sub-bab ini dalam format PDF agar dapat diperiksa oleh guru.")}
            </p>

            <div class="writer-guide-box" aria-label="Instruksi Penulis Tugas PDF">
              <div class="writer-guide-head">
                <h4 class="writer-guide-title">✍️ Instruksi Penulis Tugas PDF</h4>
                <span class="badge badge-in-progress">1–2 Halaman • Maks. 5 MB</span>
              </div>
              <div class="writer-guide-grid">
                <div class="writer-guide-step">
                  <strong>1. Identitas &amp; Judul</strong>
                  Cantumkan Nama, Kelas, Sub-bab, dan judul singkat pengamatan di bagian atas dokumen.
                </div>
                <div class="writer-guide-step">
                  <strong>2. Isi &amp; Analisis</strong>
                  Uraikan temuan/contoh nyata di sekitar, lalu hubungkan dengan konsep sosiologi pada sub-bab ini.
                </div>
                <div class="writer-guide-step">
                  <strong>3. Kesimpulan &amp; File</strong>
                  Tutup dengan 2–3 kalimat refleksi/solusi, lalu ekspor ke PDF (<code>Nama_Kelas_${escapeHtml(sub.id)}.pdf</code>).
                </div>
              </div>
            </div>

            ${
              state.pdfNotice
                ? `<div class="alert-inline ${state.pdfNotice.type === "error" ? "is-error" : "is-success"}" role="status">
                    ${escapeHtml(state.pdfNotice.text)}
                  </div>`
                : ""
            }

            ${
              mySubmission
                ? `<div class="pdf-submitted-box">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
                      <div>
                        <strong>✅ File Terkumpul: ${escapeHtml(mySubmission.fileName)}</strong>
                        <div style="font-size: 0.84rem; color: var(--text-body);">
                          Pengirim: ${escapeHtml(mySubmission.studentName)} (${escapeHtml(mySubmission.studentClassroom)}) • ${formatBytes(mySubmission.fileSize)}
                        </div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" id="previewMyPdfBtn" data-file-id="${mySubmission.fileId}">
                        👁️ Lihat PDF Saya
                      </button>
                    </div>
                    ${
                      mySubmission.status === "Sudah Dinilai"
                        ? `<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--success-border);">
                            <strong>Nilai Guru: ${mySubmission.score}/100</strong>
                            ${mySubmission.teacherFeedback ? `<div style="font-size: 0.88rem; margin-top: 2px;">Catatan Guru: "${escapeHtml(mySubmission.teacherFeedback)}"</div>` : ""}
                          </div>`
                        : ""
                    }
                  </div>`
                : ""
            }

            <form id="pdfUploadForm" style="margin-top: 14px;">
              <div class="form-grid">
                <div class="form-field">
                  <label for="pdfStudentName">Nama Siswa</label>
                  <input id="pdfStudentName" class="form-input" required value="${escapeHtml(profile.name)}" />
                </div>
                <div class="form-field">
                  <label for="pdfStudentClass">Rombel / Kelas</label>
                  <input id="pdfStudentClass" class="form-input" required value="${escapeHtml(profile.classroom)}" />
                </div>
                <div class="form-field is-full">
                  <label for="pdfNoteInput">Catatan Pengumpulan (Opsional)</label>
                  <input id="pdfNoteInput" class="form-input" placeholder="Contoh: Tugas observasi kantin sekolah..." />
                </div>
              </div>

              <div class="pdf-dropzone">
                <label for="pdfFileInput" style="font-weight: 700; color: var(--navy);">
                  Pilih File Tugas (.pdf, maksimal 5 MB)
                </label>
                <input id="pdfFileInput" type="file" accept=".pdf,application/pdf" required class="form-input" />
              </div>

              <button type="submit" class="btn btn-primary">
                📤 ${mySubmission ? "Kirim Ulang Tugas PDF" : "Kirim Tugas PDF ke Guru"}
              </button>
            </form>
          </section>
        </div>

        <aside class="step-sidebar-card" aria-label="Daftar Langkah Materi">
          <h3>Alur Belajar ${escapeHtml(sub.code)}</h3>
          <div class="step-list">
            ${sub.steps
              .map((s, idx) => {
                const isCurrent = idx === state.activeStepIndex;
                const isVisited = sp.visitedSteps.includes(idx);
                return `
                <button
                  type="button"
                  class="step-item-btn ${isCurrent ? "is-current" : ""} ${isVisited ? "is-visited" : ""}"
                  data-step-idx="${idx}"
                >
                  <span class="step-num-dot">${isVisited && !isCurrent ? "✓" : idx + 1}</span>
                  <span>${escapeHtml(s.title)}</span>
                </button>`;
              })
              .join("")}
          </div>

          <div class="progress-track is-light" aria-hidden="true">
            <div class="progress-fill is-blue" style="width: ${Math.round((sp.visitedSteps.length / totalSteps) * 100)}%"></div>
          </div>
          <p class="stat-sub">
            Status materi: <strong>${sp.materialCompleted ? "Selesai dibaca" : `${sp.visitedSteps.length}/${totalSteps} langkah dibuka`}</strong>
          </p>
          <button type="button" class="btn btn-secondary" style="width: 100%; margin-top: 10px;" id="sideQuizBtn">
            📝 Kuis ${escapeHtml(sub.code)}
          </button>
          <a href="#pdfTaskSection" class="btn btn-accent" style="width: 100%; margin-top: 8px;">
            📄 Kumpulkan Tugas PDF
          </a>
        </aside>
      </div>
    `;

    document.getElementById("crumbHomeBtn")?.addEventListener("click", () => {
      navigateTo("home", { homeClassId: null });
    });
    document.getElementById("crumbClassBtn")?.addEventListener("click", () => {
      navigateTo("home", { homeClassId: cls.id });
    });

    document.querySelectorAll("[data-select-class]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("material", { classId: btn.dataset.selectClass, stepIndex: 0 });
      });
    });

    document.querySelectorAll("[data-select-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("material", { subId: btn.dataset.selectSub, stepIndex: 0 });
      });
    });

    document.querySelectorAll("[data-step-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("material", { subId: sub.id, stepIndex: Number(btn.dataset.stepIdx) });
      });
    });

    document.getElementById("prevStepBtn")?.addEventListener("click", () => {
      if (state.activeStepIndex > 0) {
        navigateTo("material", { subId: sub.id, stepIndex: state.activeStepIndex - 1 });
      }
    });

    document.getElementById("nextStepBtn")?.addEventListener("click", () => {
      if (state.activeStepIndex < totalSteps - 1) {
        navigateTo("material", { subId: sub.id, stepIndex: state.activeStepIndex + 1 });
      }
    });

    document.getElementById("finishMaterialQuizBtn")?.addEventListener("click", () => {
      const subProgress = getSubProgress(sub.id);
      subProgress.materialCompleted = true;
      saveProgress();
      navigateTo("quiz", { subId: sub.id, resetQuiz: true });
    });

    document.getElementById("sideQuizBtn")?.addEventListener("click", () => {
      navigateTo("quiz", { subId: sub.id, resetQuiz: true });
    });

    document.getElementById("previewMyPdfBtn")?.addEventListener("click", async (e) => {
      const record = await S.getMediaFile(e.currentTarget.dataset.fileId);
      if (!record || !record.blob) {
        state.pdfNotice = { type: "error", text: "File PDF tidak ditemukan di penyimpanan." };
        renderMaterial();
        return;
      }
      const blobUrl = URL.createObjectURL(record.blob);
      openModal(
        `Tugas PDF Saya: ${record.name}`,
        `<iframe class="pdf-preview-frame" src="${blobUrl}" title="Pratinjau PDF"></iframe>`
      );
    });

    document.getElementById("pdfUploadForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById("pdfFileInput");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      const studentName = document.getElementById("pdfStudentName").value.trim();
      const studentClassroom = document.getElementById("pdfStudentClass").value.trim();
      const note = document.getElementById("pdfNoteInput").value.trim();

      if (!file) {
        state.pdfNotice = { type: "error", text: "Silakan pilih file PDF terlebih dahulu." };
        renderMaterial();
        return;
      }

      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        state.pdfNotice = { type: "error", text: "Format file harus PDF (.pdf)." };
        renderMaterial();
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        state.pdfNotice = { type: "error", text: "Ukuran file maksimal 5 MB." };
        renderMaterial();
        return;
      }

      // Perbarui profil siswa aktif sesuai isian
      const updatedProfile = { ...profile, name: studentName || profile.name, classroom: studentClassroom || profile.classroom };
      S.saveStudentProfile(updatedProfile);

      const fileId = `pdf-${sub.id}-${updatedProfile.id}`;
      await S.saveMediaFile(fileId, file, { name: file.name, type: "application/pdf" });

      S.upsertSubmission({
        id: `subm-${sub.id}-${updatedProfile.id}`,
        subId: sub.id,
        subTitle: sub.title,
        classId: cls.id,
        grade: cls.grade,
        studentId: updatedProfile.id,
        studentName: updatedProfile.name,
        studentClassroom: updatedProfile.classroom,
        note,
        fileId,
        fileName: file.name,
        fileSize: file.size,
        submittedAt: new Date().toISOString(),
        status: "Menunggu Nilai",
        score: null,
        teacherFeedback: ""
      });

      state.pdfNotice = {
        type: "success",
        text: `Tugas PDF "${file.name}" berhasil dikirim dan sudah muncul di Halaman Guru!`
      };
      renderMaterial();
    });
  }

  // =========================================================================
  // Halaman Siswa 3: Kuis per Kelas -> Sub-bab
  // =========================================================================
  function finishStudentQuizAttempt(sub, cls) {
    const profile = S.getStudentProfile();
    const quizList = sub.quiz || [];
    const answers = state.quizSession.answers;

    let mcTotal = 0;
    let mcCorrect = 0;
    const essayAnswers = [];

    quizList.forEach((q, idx) => {
      const ans = answers[idx];
      if (q.type === "essay") {
        essayAnswers.push({
          questionIndex: idx,
          question: q.question,
          rubric: q.rubric || "",
          answerText: ans ? ans.essayText || "" : ""
        });
      } else {
        mcTotal += 1;
        if (ans && ans.isCorrect) mcCorrect += 1;
      }
    });

    const autoMcScore = mcTotal > 0 ? Math.round((mcCorrect / mcTotal) * 100) : null;
    const hasEssay = essayAnswers.length > 0;
    const initialFinalScore = !hasEssay ? autoMcScore : null;

    S.upsertQuizAttempt({
      id: `qa-${sub.id}-${profile.id}`,
      subId: sub.id,
      subCode: sub.code,
      subTitle: sub.title,
      classId: cls.id,
      grade: cls.grade,
      studentId: profile.id,
      studentName: profile.name,
      studentClassroom: profile.classroom,
      submittedAt: new Date().toISOString(),
      mcCorrect,
      mcTotal,
      autoMcScore,
      essayCount: essayAnswers.length,
      essayAnswers,
      status: hasEssay ? "Menunggu Nilai Essay" : "Sudah Dinilai",
      finalScore: initialFinalScore,
      teacherNote: ""
    });

    const sp = getSubProgress(sub.id);
    sp.quizCompleted = true;
    sp.quizLastCorrect = mcCorrect;
    if (!hasEssay && autoMcScore !== null) {
      sp.quizLastScore = autoMcScore;
      sp.quizBestScore =
        typeof sp.quizBestScore === "number" ? Math.max(sp.quizBestScore, autoMcScore) : autoMcScore;
    } else if (autoMcScore !== null && typeof sp.quizBestScore !== "number") {
      sp.quizLastScore = autoMcScore;
    }
    saveProgress();
  }

  function renderQuiz() {
    const sub = getSubById(state.quizSession.subId);
    const cls = getClassById(sub.classId);
    const quizList = Array.isArray(sub.quiz) ? sub.quiz : [];
    const totalQ = quizList.length;
    const selectorHtml = renderTwoLevelSelector("quiz");
    const allSubs = getAllSubChapters();
    const profile = S.getStudentProfile();
    const myAttempt = S.getQuizAttempts().find(
      (a) => a.subId === sub.id && a.studentId === profile.id
    );

    if (totalQ === 0) {
      appContent.innerHTML = `
        <nav class="breadcrumb" aria-label="Jejak halaman">
          <button type="button" id="quizCrumbHomeBtn">Beranda</button>
          <span aria-hidden="true">›</span>
          <button type="button" id="quizCrumbClassBtn">${escapeHtml(cls.grade)}</button>
          <span aria-hidden="true">›</span>
          <span>Kuis ${escapeHtml(sub.code)}</span>
        </nav>
        ${selectorHtml}
        <div class="empty-state">
          <p><strong>Belum ada soal pada sub-bab ini.</strong> Guru dapat menambahkan soal Pilihan Ganda atau Essay melalui Portal Guru.</p>
          <button type="button" class="btn btn-primary" id="backToMaterialBtn">← Kembali ke Materi</button>
        </div>
      `;
      bindQuizCommonEvents(cls.id);
      document.getElementById("backToMaterialBtn")?.addEventListener("click", () => {
        navigateTo("material", { subId: sub.id, stepIndex: 0 });
      });
      return;
    }

    const isFinished =
      state.quizSession.answers.length >= totalQ && state.quizSession.currentIndex >= totalQ;

    if (isFinished) {
      const mcItems = quizList
        .map((q, idx) => ({ q, idx, ans: state.quizSession.answers[idx] }))
        .filter((x) => x.q.type !== "essay");
      const essayItems = quizList
        .map((q, idx) => ({ q, idx, ans: state.quizSession.answers[idx] }))
        .filter((x) => x.q.type === "essay");

      const correctCount = mcItems.filter((x) => x.ans && x.ans.isCorrect).length;
      const mcTotal = mcItems.length;
      const mcScore = mcTotal > 0 ? Math.round((correctCount / mcTotal) * 100) : null;
      const hasEssay = essayItems.length > 0;
      const gradedByTeacher = myAttempt && myAttempt.status === "Sudah Dinilai" && myAttempt.finalScore !== null;
      const displayScore = gradedByTeacher ? myAttempt.finalScore : mcScore;

      const nextSubIndex = allSubs.findIndex((s) => s.id === sub.id) + 1;
      const nextSub = nextSubIndex < allSubs.length ? allSubs[nextSubIndex] : null;

      let message = "Terus semangat! Yuk baca ulang ringkasan materi supaya makin paham.";
      if (hasEssay && !gradedByTeacher) {
        message = "Jawabanmu (termasuk Essay) sudah terkirim ke Portal Guru dan menunggu penilaian guru.";
      } else if (typeof displayScore === "number") {
        if (displayScore >= 80) {
          message = "Keren sekali! Pemahaman sosiologimu pada sub-bab ini sudah sangat mantap.";
        } else if (displayScore >= 60) {
          message = "Bagus! Kamu sudah memahami sebagian besar konsep, tinggal perkuat sedikit lagi.";
        }
      }

      appContent.innerHTML = `
        <nav class="breadcrumb" aria-label="Jejak halaman">
          <button type="button" id="quizCrumbHomeBtn">Beranda</button>
          <span aria-hidden="true">›</span>
          <button type="button" id="quizCrumbClassBtn">${escapeHtml(cls.grade)}</button>
          <span aria-hidden="true">›</span>
          <span>Hasil Kuis ${escapeHtml(sub.code)}</span>
        </nav>

        ${selectorHtml}

        <section class="quiz-card" style="text-align: center;">
          <span class="badge ${hasEssay && !gradedByTeacher ? "badge-in-progress" : "badge-completed"}">
            ${hasEssay && !gradedByTeacher ? "⏳ Menunggu Nilai Essay Guru" : `Kuis ${escapeHtml(sub.code)} Selesai`}
          </span>
          <h1 style="margin: 12px 0 4px; color: var(--navy);">${escapeHtml(sub.title)}</h1>
          <p style="margin: 0 0 18px; color: var(--text-body);">${message}</p>

          <div class="quiz-result-score">
            <strong>${typeof displayScore === "number" ? displayScore : "⏳"}</strong>
            <span>
              ${
                gradedByTeacher
                  ? "Nilai Akhir Guru"
                  : mcTotal > 0
                  ? `${correctCount} dari ${mcTotal} PG benar`
                  : `${essayItems.length} Essay Terkirim`
              }
            </span>
          </div>

          ${
            myAttempt && myAttempt.teacherNote
              ? `<div class="alert-inline is-success" style="text-align: left; margin-bottom: 14px;">
                  💬 <strong>Catatan Guru:</strong> ${escapeHtml(myAttempt.teacherNote)}
                </div>`
              : ""
          }

          <div class="quiz-review-list">
            ${quizList
              .map((q, idx) => {
                const ans = state.quizSession.answers[idx];
                if (q.type === "essay") {
                  return `
                  <div class="quiz-review-item">
                    <strong>Soal ${idx + 1} (Essay): ✍️ Terkirim ke Guru</strong>
                    <div style="color: var(--navy); font-weight: 600; margin-top: 4px;">${escapeHtml(q.question)}</div>
                    <div style="color: var(--text-body); margin-top: 4px; background: rgba(255,255,255,0.75); padding: 8px 10px; border-radius: 8px;">
                      <strong>Jawabanmu:</strong> ${escapeHtml(ans ? ans.essayText : "-")}
                    </div>
                  </div>`;
                }
                const correctLabel = ["A", "B", "C", "D"][q.correctIndex];
                return `
                <div class="quiz-review-item">
                  <strong>Soal ${idx + 1} (Pilihan Ganda): ${ans && ans.isCorrect ? "✅ Benar" : "❌ Kurang Tepat"}</strong>
                  <div style="color: var(--text-body); margin-top: 4px;">
                    Jawaban benar: <strong>${correctLabel}. ${escapeHtml(q.options[q.correctIndex])}</strong>
                  </div>
                </div>`;
              })
              .join("")}
          </div>

          <div class="hero-actions" style="justify-content: center;">
            <button type="button" class="btn btn-accent" id="retryQuizBtn">🔄 Ulangi Kuis</button>
            <button type="button" class="btn btn-secondary" id="reviewMaterialBtn">📘 Pelajari Materi</button>
            ${
              nextSub
                ? `<button type="button" class="btn btn-primary" id="nextSubBtn">
                    Lanjut ${escapeHtml(nextSub.grade)} (${escapeHtml(nextSub.code)}) →
                  </button>`
                : `<button type="button" class="btn btn-primary" id="viewProgressAfterQuizBtn">📊 Lihat Semua Progres</button>`
            }
          </div>
        </section>
      `;

      bindQuizCommonEvents(cls.id);
      document.getElementById("retryQuizBtn")?.addEventListener("click", () => {
        resetQuizSession(sub.id);
        renderQuiz();
      });
      document.getElementById("reviewMaterialBtn")?.addEventListener("click", () => {
        navigateTo("material", { subId: sub.id, stepIndex: 0 });
      });
      document.getElementById("nextSubBtn")?.addEventListener("click", () => {
        if (nextSub) navigateTo("material", { subId: nextSub.id, stepIndex: 0 });
      });
      document.getElementById("viewProgressAfterQuizBtn")?.addEventListener("click", () => {
        navigateTo("progress");
      });
      return;
    }

    const qIndex = state.quizSession.currentIndex;
    const question = quizList[qIndex];
    const isEssay = question.type === "essay";
    const selected = state.quizSession.selectedOption;
    const hasAnswered = !isEssay && selected !== null;
    const isCorrect = hasAnswered && selected === question.correctIndex;
    const letters = ["A", "B", "C", "D"];

    appContent.innerHTML = `
      <nav class="breadcrumb" aria-label="Jejak halaman">
        <button type="button" id="quizCrumbHomeBtn">Beranda</button>
        <span aria-hidden="true">›</span>
        <button type="button" id="quizCrumbClassBtn">${escapeHtml(cls.grade)}</button>
        <span aria-hidden="true">›</span>
        <span>Kuis ${escapeHtml(sub.code)}: ${escapeHtml(sub.title)}</span>
      </nav>

      ${selectorHtml}

      ${
        myAttempt && myAttempt.status === "Sudah Dinilai" && myAttempt.essayCount > 0
          ? `<div class="alert-inline is-success" style="margin-bottom: 14px;">
              ✅ Kuis sebelumnya sudah dinilai guru: <strong>${myAttempt.finalScore}/100</strong>
              ${myAttempt.teacherNote ? `• Catatan: "${escapeHtml(myAttempt.teacherNote)}"` : ""}
            </div>`
          : ""
      }

      <section class="quiz-card">
        <div class="quiz-top-meta">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <span class="badge badge-grade">${escapeHtml(cls.grade)} • ${escapeHtml(sub.code)}</span>
            <span class="badge ${isEssay ? "badge-in-progress" : "badge-completed"}">
              ${isEssay ? "✍️ Soal Essay" : "🔘 Pilihan Ganda"}
            </span>
          </div>
          <span class="step-indicator">Soal ${qIndex + 1} dari ${totalQ}</span>
        </div>

        <div class="progress-track is-light" aria-hidden="true">
          <div class="progress-fill is-blue" style="width: ${Math.round(((qIndex + (hasAnswered ? 1 : 0)) / totalQ) * 100)}%"></div>
        </div>

        <h1 class="quiz-question">${escapeHtml(question.question)}</h1>

        ${
          isEssay
            ? `
            ${
              question.guide
                ? `<div class="writer-guide-box" style="margin-top: 0;">
                    <strong style="color: var(--navy); font-size: 0.86rem;">💡 Petunjuk Menjawab:</strong>
                    <div style="font-size: 0.88rem; color: var(--text-body); margin-top: 2px;">${escapeHtml(question.guide)}</div>
                  </div>`
                : ""
            }
            <form id="essayQuizForm">
              <div class="form-field">
                <label for="essayAnswerInput">Jawaban Essay Kamu</label>
                <textarea
                  id="essayAnswerInput"
                  class="form-textarea"
                  style="min-height: 140px;"
                  required
                  placeholder="Tuliskan penjelasan dan analisismu dengan lengkap di sini..."
                ></textarea>
              </div>
              <div class="step-footer-nav">
                <button type="button" class="btn btn-secondary" id="backToMaterialBtn">← Kembali ke Materi</button>
                <button type="submit" class="btn btn-primary">
                  ${qIndex === totalQ - 1 ? "📤 Kirim Jawaban & Selesaikan Kuis →" : "Simpan Jawaban & Soal Berikutnya →"}
                </button>
              </div>
            </form>`
            : `
            <div class="options-list" role="group" aria-label="Pilihan jawaban">
              ${question.options
                .map((opt, idx) => {
                  let optionClass = "option-btn";
                  if (hasAnswered) {
                    if (idx === question.correctIndex) optionClass += " is-correct";
                    else if (idx === selected) optionClass += " is-wrong";
                  }
                  return `
                  <button type="button" class="${optionClass}" data-option-idx="${idx}" ${hasAnswered ? "disabled" : ""}>
                    <span class="option-letter">${letters[idx]}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>`;
                })
                .join("")}
            </div>

            ${
              hasAnswered
                ? `<div class="feedback-box ${isCorrect ? "is-correct" : "is-wrong"}" aria-live="polite">
                    <div class="feedback-title">
                      ${isCorrect ? "✅ Benar! Jawabanmu tepat." : `❌ Kurang tepat. Jawaban yang benar adalah ${letters[question.correctIndex]}.`}
                    </div>
                    <p style="margin: 0;">${escapeHtml(question.explanation)}</p>
                  </div>`
                : ""
            }

            <div class="step-footer-nav">
              <button type="button" class="btn btn-secondary" id="backToMaterialBtn">← Kembali ke Materi</button>
              ${
                hasAnswered
                  ? `<button type="button" class="btn btn-primary" id="nextQuestionBtn">
                      ${qIndex === totalQ - 1 ? "Lihat Skor Akhir →" : "Soal Berikutnya →"}
                    </button>`
                  : `<span style="font-size: 0.86rem; color: var(--text-muted);">Pilih salah satu jawaban di atas</span>`
              }
            </div>`
        }
      </section>
    `;

    bindQuizCommonEvents(cls.id);

    document.querySelectorAll("[data-option-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizSession.selectedOption !== null) return;
        const chosenIdx = Number(btn.dataset.optionIdx);
        state.quizSession.selectedOption = chosenIdx;
        state.quizSession.answers.push({
          questionIndex: qIndex,
          type: "mc",
          selectedOption: chosenIdx,
          isCorrect: chosenIdx === question.correctIndex
        });
        renderQuiz();
      });
    });

    document.getElementById("essayQuizForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const essayText = document.getElementById("essayAnswerInput").value.trim();
      if (!essayText) return;
      state.quizSession.answers.push({
        questionIndex: qIndex,
        type: "essay",
        essayText,
        isCorrect: null
      });
      if (qIndex === totalQ - 1) {
        finishStudentQuizAttempt(sub, cls);
      }
      state.quizSession.currentIndex += 1;
      state.quizSession.selectedOption = null;
      renderQuiz();
    });

    document.getElementById("nextQuestionBtn")?.addEventListener("click", () => {
      if (qIndex === totalQ - 1) {
        finishStudentQuizAttempt(sub, cls);
      }
      state.quizSession.currentIndex += 1;
      state.quizSession.selectedOption = null;
      renderQuiz();
    });

    document.getElementById("backToMaterialBtn")?.addEventListener("click", () => {
      navigateTo("material", { subId: sub.id, stepIndex: 0 });
    });
  }

  function bindQuizCommonEvents(classId) {
    document.getElementById("quizCrumbHomeBtn")?.addEventListener("click", () => {
      navigateTo("home", { homeClassId: null });
    });
    document.getElementById("quizCrumbClassBtn")?.addEventListener("click", () => {
      navigateTo("home", { homeClassId: classId });
    });
    document.querySelectorAll("[data-select-class]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("quiz", { classId: btn.dataset.selectClass, resetQuiz: true });
      });
    });
    document.querySelectorAll("[data-select-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("quiz", { subId: btn.dataset.selectSub, resetQuiz: true });
      });
    });
  }

  // =========================================================================
  // Halaman Siswa 4: Menu Video Pembelajaran
  // =========================================================================
  function toYouTubeEmbed(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtube.com")) {
        const id = u.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
    } catch {
      return null;
    }
    return null;
  }

  function renderVideos() {
    const classes = getClasses();
    const videos = S.getVideos();
    const filtered =
      state.videoFilterClass === "Semua"
        ? videos
        : videos.filter((v) => v.classId === state.videoFilterClass);

    appContent.innerHTML = `
      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">🎬 Video Pembelajaran Sosiologi</h1>
          <p style="margin: 0; color: var(--text-body);">Tonton video penjelasan materi atau buka langsung sub-bab terkait.</p>
        </div>
      </div>

      <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Video per Kelas">
        <button type="button" class="filter-btn ${state.videoFilterClass === "Semua" ? "is-active" : ""}" data-vid-filter="Semua">Semua Kelas</button>
        ${classes
          .map(
            (c) =>
              `<button type="button" class="filter-btn ${state.videoFilterClass === c.id ? "is-active" : ""}" data-vid-filter="${c.id}">${escapeHtml(c.grade)}</button>`
          )
          .join("")}
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state"><p>Belum ada video pembelajaran untuk filter kelas ini.</p></div>`
          : `<div class="video-grid">
              ${filtered
                .map((vid) => {
                  const cls = getClassById(vid.classId);
                  const sub = getSubById(vid.subId);
                  const ytEmbed = toYouTubeEmbed(vid.url);

                  let playerHtml = "";
                  if (vid.fileId) {
                    playerHtml = `<video controls data-local-video="${vid.fileId}" preload="metadata"></video>`;
                  } else if (ytEmbed) {
                    playerHtml = `<iframe src="${ytEmbed}" title="${escapeHtml(vid.title)}" allowfullscreen></iframe>`;
                  } else if (vid.url) {
                    playerHtml = `<video controls src="${escapeHtml(vid.url)}"></video>`;
                  } else {
                    playerHtml = `
                      <div class="interactive-video-cover">
                        <span class="badge" style="background: rgba(255,255,255,0.2); color: #fff;">⏱️ ${escapeHtml(vid.duration)}</span>
                        <div style="font-size: 1.1rem; font-weight: 800; max-width: 90%;">${escapeHtml(vid.title)}</div>
                        <button type="button" class="btn btn-accent btn-sm play-summary-video-btn" data-vid-id="${vid.id}">
                          ▶ Putar Ringkasan Visual
                        </button>
                      </div>`;
                  }

                  return `
                  <article class="video-card">
                    <div class="chapter-card-top">
                      <span class="badge badge-grade">${escapeHtml(cls.grade)} • ${escapeHtml(sub.code)}</span>
                      <span class="badge badge-in-progress">⏱️ ${escapeHtml(vid.duration)}</span>
                    </div>

                    <div class="video-stage">${playerHtml}</div>

                    <h2 class="chapter-title">${escapeHtml(vid.title)}</h2>
                    <p class="chapter-desc">${escapeHtml(vid.description)}</p>

                    ${
                      vid.keyPoints && vid.keyPoints.length > 0
                        ? `<ul class="step-bullets" style="margin: 0; font-size: 0.88rem;">
                            ${vid.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join("")}
                          </ul>`
                        : ""
                    }

                    <button type="button" class="btn btn-secondary btn-sm open-sub-from-video-btn" data-sub="${sub.id}">
                      📘 Buka Materi ${escapeHtml(sub.code)}
                    </button>
                  </article>`;
                })
                .join("")}
            </div>`
      }
    `;

    // Muat video lokal dari IndexedDB jika ada
    appContent.querySelectorAll("[data-local-video]").forEach(async (videoEl) => {
      const record = await S.getMediaFile(videoEl.dataset.localVideo);
      if (record && record.blob) {
        videoEl.src = URL.createObjectURL(record.blob);
      }
    });

    appContent.querySelectorAll("[data-vid-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.videoFilterClass = btn.dataset.vidFilter;
        renderVideos();
      });
    });

    appContent.querySelectorAll(".open-sub-from-video-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("material", { subId: btn.dataset.sub, stepIndex: 0 });
      });
    });

    appContent.querySelectorAll(".play-summary-video-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const vid = videos.find((v) => v.id === btn.dataset.vidId);
        if (!vid) return;
        openModal(
          `🎬 ${vid.title}`,
          `
            <div style="background: linear-gradient(135deg, #0f2952 0%, #1d63ed 100%); color: #fff; padding: 24px; border-radius: 14px; margin-bottom: 16px;">
              <div style="font-size: 0.85rem; color: #fde68a; font-weight: 700;">Durasi ${escapeHtml(vid.duration)}</div>
              <h3 style="margin: 6px 0 8px;">${escapeHtml(vid.title)}</h3>
              <p style="margin: 0; color: #e2e8f0;">${escapeHtml(vid.description)}</p>
            </div>
            <h4 style="margin: 0 0 8px; color: var(--navy);">Poin Pembahasan Video:</h4>
            <ul class="step-bullets">
              ${(vid.keyPoints || []).map((kp) => `<li>${escapeHtml(kp)}</li>`).join("")}
            </ul>
          `
        );
      });
    });
  }

  // =========================================================================
  // Halaman Siswa 5: Menu Refleksi Pembelajaran
  // =========================================================================
  function renderReflections() {
    const classes = getClasses();
    const reflections = S.getReflections();
    const profile = S.getStudentProfile();
    const allAnswers = S.getReflectionAnswers();

    const filtered =
      state.reflectionFilterClass === "Semua"
        ? reflections
        : reflections.filter((r) => r.classId === state.reflectionFilterClass);

    appContent.innerHTML = `
      ${renderStudentIdentityBar()}

      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">💭 Refleksi Pembelajaran</h1>
          <p style="margin: 0; color: var(--text-body);">Tuliskan pemaknaan, pengalaman, dan sikap bijakmu setelah mempelajari materi sosiologi.</p>
        </div>
      </div>

      <div class="writer-guide-box" aria-label="Instruksi Penulis Refleksi">
        <div class="writer-guide-head">
          <h2 class="writer-guide-title">✍️ Instruksi Penulis Refleksi</h2>
          <span class="badge badge-in-progress">2–4 Kalimat Bermakna</span>
        </div>
        <div class="writer-guide-grid">
          <div class="writer-guide-step">
            <strong>1. Ceritakan Situasi Nyata</strong>
            Pilih satu kejadian di sekolah, keluarga, atau media sosial yang relevan dengan topik.
          </div>
          <div class="writer-guide-step">
            <strong>2. Hubungkan Konsep</strong>
            Jelaskan nilai, norma, atau konsep sosiologi yang berperan dalam kejadian tersebut.
          </div>
          <div class="writer-guide-step">
            <strong>3. Komitmen Tindakan</strong>
            Tuliskan satu langkah nyata yang akan kamu lakukan agar interaksi sosial lebih bijak.
          </div>
        </div>
      </div>

      <div class="filter-pills" style="margin-bottom: 18px;" role="group" aria-label="Filter Refleksi per Kelas">
        <button type="button" class="filter-btn ${state.reflectionFilterClass === "Semua" ? "is-active" : ""}" data-ref-filter="Semua">Semua Kelas</button>
        ${classes
          .map(
            (c) =>
              `<button type="button" class="filter-btn ${state.reflectionFilterClass === c.id ? "is-active" : ""}" data-ref-filter="${c.id}">${escapeHtml(c.grade)}</button>`
          )
          .join("")}
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state"><p>Belum ada topik refleksi untuk filter kelas ini.</p></div>`
          : `<div class="reflection-grid">
              ${filtered
                .map((ref) => {
                  const cls = getClassById(ref.classId);
                  const sub = getSubById(ref.subId);
                  const myAns = allAnswers.find(
                    (a) => a.reflectionId === ref.id && a.studentId === profile.id
                  );

                  return `
                  <article class="reflection-card">
                    <div class="chapter-card-top">
                      <span class="badge badge-grade">${escapeHtml(cls.grade)} • ${escapeHtml(sub.code)}</span>
                      <span class="badge ${myAns ? "badge-completed" : "badge-not-started"}">
                        ${myAns ? "✅ Sudah Mengisi" : "Belum Diisi"}
                      </span>
                    </div>

                    <h2 class="chapter-title" style="margin-top: 10px;">${escapeHtml(ref.title)}</h2>
                    <div class="reflection-prompt-box">
                      <p style="margin: 0 0 6px; font-weight: 700; color: #7c2d12;">${escapeHtml(ref.prompt)}</p>
                      ${ref.guide ? `<div style="font-size: 0.85rem; color: #9a3412;">Panduan: ${escapeHtml(ref.guide)}</div>` : ""}
                    </div>

                    ${
                      state.reflectionNoticeId === ref.id
                        ? `<div class="alert-inline is-success" role="status">Refleksi berhasil disimpan dan terkirim ke Halaman Guru!</div>`
                        : ""
                    }

                    ${
                      myAns && myAns.teacherNote
                        ? `<div class="alert-inline is-success" style="margin-bottom: 10px;">
                            💬 <strong>Catatan Guru:</strong> ${escapeHtml(myAns.teacherNote)}
                          </div>`
                        : ""
                    }

                    <form class="reflection-answer-form" data-ref-id="${ref.id}">
                      <div class="form-field">
                        <label for="refInput-${ref.id}">Jawaban Refleksimu (${escapeHtml(profile.name)})</label>
                        <textarea
                          id="refInput-${ref.id}"
                          class="form-textarea"
                          required
                          placeholder="Tuliskan refleksi dan rencanamu di sini..."
                        >${escapeHtml(myAns ? myAns.text : "")}</textarea>
                      </div>
                      <div style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap;">
                        <button type="submit" class="btn btn-primary btn-sm">
                          ${myAns ? "💾 Perbarui Refleksi" : "📤 Kirim Refleksi"}
                        </button>
                      </div>
                    </form>
                  </article>`;
                })
                .join("")}
            </div>`
      }
    `;

    state.reflectionNoticeId = null;
    bindProfileBarEvents();

    appContent.querySelectorAll("[data-ref-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.reflectionFilterClass = btn.dataset.refFilter;
        renderReflections();
      });
    });

    appContent.querySelectorAll(".reflection-answer-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const refId = form.dataset.refId;
        const refObj = reflections.find((r) => r.id === refId);
        const text = form.querySelector("textarea").value.trim();
        if (!text) return;

        S.addReflectionAnswer({
          id: `rans-${refId}-${profile.id}`,
          reflectionId: refId,
          reflectionTitle: refObj ? refObj.title : "Refleksi",
          studentId: profile.id,
          studentName: profile.name,
          studentClassroom: profile.classroom,
          text,
          submittedAt: new Date().toISOString(),
          teacherNote: ""
        });
        state.reflectionNoticeId = refId;
        renderReflections();
      });
    });
  }

  // =========================================================================
  // Halaman Siswa 6: Progres Belajar (Dipisah per Kelas X, XI, XII)
  // =========================================================================
  function renderProgress() {
    const classes = getClasses();
    const stats = computeOverallStats();
    const profile = S.getStudentProfile();
    const mySubmissions = S.getSubmissions().filter((x) => x.studentId === profile.id);
    const myAttempts = S.getQuizAttempts().filter((x) => x.studentId === profile.id);

    appContent.innerHTML = `
      ${renderStudentIdentityBar()}

      <div class="section-header">
        <div>
          <h1 style="margin: 0 0 4px; color: var(--navy); font-size: 1.55rem;">Progres Belajar Saya</h1>
          <p style="margin: 0; color: var(--text-body);">Ringkasan penyelesaian per kelas (X, XI, XII), skor kuis, dan status tugas PDF.</p>
        </div>
        <div>
          ${
            state.confirmReset
              ? `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span style="font-size: 0.88rem; font-weight: 700; color: var(--danger);">Reset progres belajar?</span>
                  <button type="button" class="btn btn-ghost-danger btn-sm" id="confirmResetBtn">Ya, Reset</button>
                  <button type="button" class="btn btn-secondary btn-sm" id="cancelResetBtn">Batal</button>
                </div>`
              : `<button type="button" class="btn btn-ghost-danger btn-sm" id="askResetBtn">Reset Progres</button>`
          }
        </div>
      </div>

      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Persentase Penyelesaian Total</div>
          <div class="stat-value">${stats.percent}%</div>
          <div class="progress-track is-light" style="margin-top: 10px;" aria-hidden="true">
            <div class="progress-fill is-blue" style="width: ${stats.percent}%"></div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Sub-bab Tuntas &amp; Tugas PDF</div>
          <div class="stat-value">${stats.completedSubs} / ${stats.totalSubs}</div>
          <div class="stat-sub">${mySubmissions.length} tugas PDF sudah dikumpulkan</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Rata-Rata Skor Kuis Terbaik</div>
          <div class="stat-value">${stats.quizzesDone > 0 ? stats.avgScore : "-"}</div>
          <div class="stat-sub">${stats.quizzesDone} dari ${stats.totalSubs} kuis dikerjakan</div>
        </div>
      </section>

      ${classes
        .map((cls) => {
          const clsStats = getClassStats(cls);
          return `
          <section class="class-progress-section">
            <div class="class-progress-head">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
                  <span class="badge badge-grade">${cls.icon} ${escapeHtml(cls.grade)}</span>
                  <span class="badge ${clsStats.status.badgeClass}">${clsStats.status.label}</span>
                </div>
                <h2 style="margin: 0; font-size: 1.15rem; color: var(--navy);">${escapeHtml(cls.title)}</h2>
              </div>
              <div style="min-width: 170px;">
                <div style="display: flex; justify-content: space-between; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                  <span style="color: var(--text-muted);">${clsStats.completedSubs}/${clsStats.totalSubs} sub-bab</span>
                  <span style="color: var(--navy);">${clsStats.percent}%</span>
                </div>
                <div class="progress-track is-light" aria-hidden="true">
                  <div class="progress-fill is-blue" style="width: ${clsStats.percent}%"></div>
                </div>
              </div>
            </div>

            <div>
              ${cls.subChapters
                .map((sub) => {
                  const status = getSubStatus(sub);
                  const sp = getSubProgress(sub.id);
                  const subSubmission = mySubmissions.find((s) => s.subId === sub.id);
                  const subAttempt = myAttempts.find((a) => a.subId === sub.id);
                  let scoreText = "Kuis: -";
                  if (subAttempt && subAttempt.status === "Menunggu Nilai Essay") {
                    scoreText = "Kuis: ⏳ Menunggu Nilai Essay";
                  } else if (typeof sp.quizBestScore === "number") {
                    scoreText = `Kuis: ${sp.quizBestScore}`;
                  }

                  return `
                  <div class="progress-row">
                    <div>
                      <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 4px; flex-wrap: wrap;">
                        <span class="badge badge-grade">${escapeHtml(sub.code)}</span>
                        <span class="badge ${status.badgeClass}">${status.label}</span>
                      </div>
                      <strong style="color: var(--navy); font-size: 0.98rem;">${escapeHtml(sub.title)}</strong>
                    </div>
                    <div>
                      <div class="stat-label">Materi &amp; Kuis</div>
                      <div style="font-weight: 700;">${sp.materialCompleted ? "✅ Materi" : `${sp.visitedSteps.length}/${sub.steps.length} langkah`} • ${scoreText}</div>
                    </div>
                    <div>
                      <div class="stat-label">Tugas PDF</div>
                      <div style="font-weight: 700;">
                        ${
                          subSubmission
                            ? subSubmission.status === "Sudah Dinilai"
                              ? `✅ Nilai: ${subSubmission.score}`
                              : "📄 Terkumpul"
                            : "Belum kirim"
                        }
                      </div>
                    </div>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                      <button type="button" class="btn btn-secondary btn-sm prog-material-btn" data-sub="${sub.id}">Materi &amp; PDF</button>
                      <button type="button" class="btn btn-primary btn-sm prog-quiz-btn" data-sub="${sub.id}">
                        ${sp.quizCompleted ? "Ulangi Kuis" : "Kuis"}
                      </button>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>
          </section>`;
        })
        .join("")}
    `;

    bindProfileBarEvents();
    document.querySelectorAll(".prog-material-btn").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("material", { subId: btn.dataset.sub, stepIndex: 0 }));
    });
    document.querySelectorAll(".prog-quiz-btn").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("quiz", { subId: btn.dataset.sub, resetQuiz: true }));
    });
    document.getElementById("askResetBtn")?.addEventListener("click", () => {
      state.confirmReset = true;
      renderProgress();
    });
    document.getElementById("cancelResetBtn")?.addEventListener("click", () => {
      state.confirmReset = false;
      renderProgress();
    });
    document.getElementById("confirmResetBtn")?.addEventListener("click", () => {
      const sid = state.session ? state.session.id : undefined;
      S.resetStudentProgress(sid);
      progressStore = S.getProgressStore(sid);
      state.confirmReset = false;
      resetQuizSession(getAllSubChapters()[0].id);
      updateRoleChrome();
      renderProgress();
    });
  }

  // =========================================================================
  // Halaman Login Khusus Guru & Siswa + Login Cepat
  // =========================================================================
  function renderAuthScreen() {
    const isTeacherTab = state.authTab === "teacher";
    const students = S.getStoredStudents();
    const teacher = DATA.teacherAccount;

    appContent.innerHTML = `
      <section class="auth-screen" aria-label="Halaman Masuk Bijak">
        <div class="auth-brand-panel ${isTeacherTab ? "is-teacher-tab" : ""}">
          <div>
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 22px;">
              <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
                🎓
              </div>
              <div>
                <div style="font-size: 1.4rem; font-weight: 800; line-height: 1.1;">Bijak</div>
                <div style="font-size: 0.85rem; opacity: 0.9;">Sosiologi SMA • Kelas X, XI, XII</div>
              </div>
            </div>

            <h1 style="margin: 0 0 12px; font-size: 1.7rem; line-height: 1.25;">
              ${isTeacherTab ? "Portal Khusus Guru Sosiologi" : "Selamat Datang di Portal Belajar Siswa"}
            </h1>
            <p style="margin: 0; color: rgba(255,255,255,0.92); font-size: 0.96rem;">
              ${
                isTeacherTab
                  ? "Masuk sebagai guru untuk mengelola sub-bab per kelas, memeriksa & menilai tugas PDF siswa, menambah video/refleksi, dan melihat data siswa."
                  : "Masuk menggunakan email masing-masing untuk membaca materi sub-bab, mengerjakan kuis, menonton video, menulis refleksi, dan mengirim tugas PDF."
              }
            </p>
            <div class="auth-feature-pills" aria-hidden="true">
              <span class="auth-feature-pill">📘 Materi Bertahap</span>
              <span class="auth-feature-pill">📝 Kuis Interaktif</span>
              <span class="auth-feature-pill">📄 Tugas PDF</span>
              <span class="auth-feature-pill">💭 Refleksi</span>
            </div>
          </div>

          <div style="margin-top: 24px; padding: 14px 16px; border-radius: 14px; background: rgba(255,255,255,0.14); font-size: 0.86rem;">
            <strong>Info Login Sementara:</strong>
            <div>• Kata sandi semua akun: <code>password123</code></div>
            <div>• Akun khusus Guru: <code>${escapeHtml(teacher.email)}</code></div>
          </div>
        </div>

        <div class="auth-card">
          <div class="auth-tabs" role="tablist" aria-label="Pilih Jenis Login">
            <button type="button" class="auth-tab-btn ${!isTeacherTab ? "is-active" : ""}" id="tabStudentBtn" role="tab" aria-selected="${!isTeacherTab}">
              🎓 Login Siswa
            </button>
            <button type="button" class="auth-tab-btn ${isTeacherTab ? "is-active" : ""}" id="tabTeacherBtn" role="tab" aria-selected="${isTeacherTab}">
              👩‍🏫 Login Guru (Khusus)
            </button>
          </div>

          ${
            state.authError
              ? `<div class="alert-inline is-error" role="alert" style="margin-bottom: 14px;">${escapeHtml(state.authError)}</div>`
              : ""
          }

          ${
            isTeacherTab
              ? `
            <form id="teacherLoginForm" class="form-grid" style="grid-template-columns: 1fr;">
              <div class="form-field">
                <label for="teacherEmailInput">Email Khusus Guru</label>
                <input id="teacherEmailInput" type="email" class="form-input" required placeholder="Renaldi@gmail.com" />
              </div>
              <div class="form-field">
                <label for="teacherPassInput">Kata Sandi</label>
                <input id="teacherPassInput" type="password" class="form-input" required placeholder="password123" />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%; background: #0d9488; border-color: #0d9488;">
                👩‍🏫 Masuk ke Halaman Guru
              </button>
            </form>

            <div class="quick-login-box is-teacher">
              <strong style="font-size: 0.88rem; color: #0f3d3e;">⚡ Login Cepat Khusus Guru</strong>
              <p style="margin: 4px 0 10px; font-size: 0.82rem; color: #115e59;">
                Langsung masuk sebagai <strong>${escapeHtml(teacher.name)}</strong> (${escapeHtml(teacher.email)}).
              </p>
              <button type="button" class="btn btn-accent btn-sm" id="quickTeacherLoginBtn" style="width: 100%;">
                ⚡ Masuk Cepat Guru (${escapeHtml(teacher.email)})
              </button>
            </div>`
              : `
            <form id="studentLoginForm" class="form-grid" style="grid-template-columns: 1fr;">
              <div class="form-field">
                <label for="studentEmailInput">Email Siswa</label>
                <input id="studentEmailInput" type="email" class="form-input" required placeholder="Contoh: Afif@gmail.com" />
              </div>
              <div class="form-field">
                <label for="studentPassInput">Kata Sandi</label>
                <input id="studentPassInput" type="password" class="form-input" required placeholder="password123" />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%;">
                🎓 Masuk ke Halaman Siswa
              </button>
            </form>

            <div class="quick-login-box">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <strong style="font-size: 0.88rem; color: var(--navy);">⚡ Login Cepat Siswa Kelas X (${students.length} Akun)</strong>
                <span style="font-size: 0.78rem; color: var(--text-muted);">Klik nama untuk masuk</span>
              </div>

              <div class="quick-student-grid" aria-label="Daftar Login Cepat Siswa Kelas X">
                ${students
                  .map(
                    (st) => `
                  <button
                    type="button"
                    class="quick-student-chip"
                    data-quick-email="${escapeHtml(st.email)}"
                    title="${escapeHtml(st.email)}"
                  >
                    ${escapeHtml(st.name)}
                  </button>`
                  )
                  .join("")}
              </div>
            </div>`
          }
        </div>
      </section>
    `;

    document.getElementById("tabStudentBtn")?.addEventListener("click", () => {
      state.authTab = "student";
      state.authError = null;
      renderAuthScreen();
    });

    document.getElementById("tabTeacherBtn")?.addEventListener("click", () => {
      state.authTab = "teacher";
      state.authError = null;
      renderAuthScreen();
    });

    document.getElementById("studentLoginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("studentEmailInput").value;
      const pass = document.getElementById("studentPassInput").value;
      const res = S.authenticateStudent(email, pass);
      if (!res.ok) {
        state.authError = res.error;
        renderAuthScreen();
        return;
      }
      completeLogin(res.session);
    });

    document.querySelectorAll("[data-quick-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = S.authenticateStudent(btn.dataset.quickEmail, "password123");
        if (res.ok) completeLogin(res.session);
      });
    });

    document.getElementById("teacherLoginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("teacherEmailInput").value;
      const pass = document.getElementById("teacherPassInput").value;
      const res = S.authenticateTeacher(email, pass);
      if (!res.ok) {
        state.authError = res.error;
        renderAuthScreen();
        return;
      }
      completeLogin(res.session);
    });

    document.getElementById("quickTeacherLoginBtn")?.addEventListener("click", () => {
      const res = S.authenticateTeacher(teacher.email, teacher.password);
      if (res.ok) completeLogin(res.session);
    });
  }

  // =========================================================================
  // Render Utama & Event Global
  // =========================================================================
  function render() {
    if (!state.session) {
      updateRoleChrome();
      renderAuthScreen();
      return;
    }

    if (state.session.role === "teacher") {
      TEACHER.renderView(state.view, appContent, {
        navigateTeacher,
        rerender: () => {
          updateRoleChrome();
          render();
        },
        openModal
      });
      updateRoleChrome();
      return;
    }

    if (state.view === "home") renderHome();
    else if (state.view === "material") renderMaterial();
    else if (state.view === "quiz") renderQuiz();
    else if (state.view === "videos") renderVideos();
    else if (state.view === "reflections") renderReflections();
    else if (state.view === "progress") renderProgress();

    updateRoleChrome();
  }

  roleSwitchBtn.addEventListener("click", logoutSession);

  topbarProgressBtn.addEventListener("click", () => {
    if (!state.session) return;
    if (state.session.role === "teacher") {
      navigateTeacher("t-submissions");
    } else {
      navigateTo("progress");
    }
  });

  searchInput.addEventListener("input", (event) => {
    if (!state.session || state.session.role !== "student") return;
    state.searchQuery = event.target.value;
    if (state.view !== "home") {
      state.view = "home";
      updateRoleChrome();
    }
    renderHome();
  });

  updateRoleChrome();
  render();
})();
