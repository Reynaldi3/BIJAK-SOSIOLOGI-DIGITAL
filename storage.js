/**
 * storage.js — Lapisan Penyimpanan Data & Autentikasi Bijak
 * ---------------------------------------------------------------------------
 * Mengelola persistensi:
 * 1. Sesi Login Guru (Renaldi@gmail.com) & Siswa (21 akun Kelas X + tambahan guru)
 * 2. Progres Belajar Mandiri per ID Siswa
 * 3. Kurikulum Kelas & Sub-bab (termasuk Sub-bab hasil edit/tambah Guru)
 * 4. Tugas PDF (metadata localStorage + biner PDF di IndexedDB)
 * 5. Video Pembelajaran & Refleksi + Tanggapan Siswa
 */

(function () {
  "use strict";

  const KEYS = {
    SESSION: "bijak_sosiologi_session_v1",
    CURRICULUM: "bijak_sosiologi_curriculum_v1",
    PROGRESS_MAP: "bijak_sosiologi_progress_v3",
    SUBMISSIONS: "bijak_sosiologi_submissions_v1",
    QUIZ_ATTEMPTS: "bijak_sosiologi_quiz_attempts_v1",
    VIDEOS: "bijak_sosiologi_videos_v1",
    REFLECTIONS: "bijak_sosiologi_reflections_v1",
    REFLECTION_ANSWERS: "bijak_sosiologi_reflection_answers_v1",
    STUDENTS: "bijak_sosiologi_students_v2"
  };

  const IDB_NAME = "bijak_media_db";
  const IDB_STORE = "files";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return clone(fallback);
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : clone(fallback);
    } catch (err) {
      console.warn(`Gagal membaca ${key}:`, err);
      return clone(fallback);
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`Gagal menyimpan ${key}:`, err);
    }
  }

  // =========================================================================
  // IndexedDB untuk File Biner (PDF Tugas Siswa & Video Lokal Guru)
  // =========================================================================
  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB tidak didukung browser ini."));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveMediaFile(id, fileOrBlob, meta = {}) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put({
        id,
        blob: fileOrBlob,
        name: meta.name || "dokumen.pdf",
        type: meta.type || fileOrBlob.type || "application/pdf",
        size: fileOrBlob.size || 0,
        savedAt: new Date().toISOString()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMediaFile(id) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteMediaFile(id) {
    try {
      const db = await openMediaDb();
      return new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  }

  // =========================================================================
  // Autentikasi Guru (Khusus) & Siswa (Per Email)
  // =========================================================================
  function getSession() {
    return readJson(KEYS.SESSION, null);
  }

  function setSession(sessionObj) {
    if (!sessionObj) {
      localStorage.removeItem(KEYS.SESSION);
    } else {
      writeJson(KEYS.SESSION, sessionObj);
    }
  }

  function logout() {
    localStorage.removeItem(KEYS.SESSION);
  }

  function authenticateTeacher(email, password) {
    const t = window.BIJAK_DATA?.teacherAccount;
    if (!t) return { ok: false, error: "Data akun guru belum tersedia." };
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanEmail !== t.email.toLowerCase()) {
      return { ok: false, error: "Email guru tidak terdaftar. Gunakan Renaldi@gmail.com." };
    }
    if (String(password || "") !== t.password) {
      return { ok: false, error: "Kata sandi guru salah." };
    }
    const session = {
      role: "teacher",
      id: t.id,
      name: t.name,
      email: t.email,
      subject: t.subject
    };
    setSession(session);
    return { ok: true, session };
  }

  function authenticateStudent(email, password) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const students = getStoredStudents();
    const found = students.find((s) => String(s.email || "").toLowerCase() === cleanEmail);
    if (!found) {
      return { ok: false, error: "Email siswa tidak ditemukan dalam daftar kelas." };
    }
    const expectedPass = found.password || "password123";
    if (String(password || "") !== expectedPass) {
      return { ok: false, error: "Kata sandi salah. (Kata sandi sementara: password123)" };
    }
    const session = {
      role: "student",
      id: found.id,
      name: found.name,
      email: found.email,
      nis: found.nis,
      classroom: found.classroom,
      grade: found.grade
    };
    setSession(session);
    return { ok: true, session };
  }

  function getStudentProfile() {
    const sess = getSession();
    if (sess && sess.role === "student") return sess;
    const first = getStoredStudents()[0];
    return (
      first || {
        id: "std-x-afif",
        name: "Afif",
        email: "Afif@gmail.com",
        nis: "20261001",
        classroom: "Kelas X",
        grade: "Kelas X"
      }
    );
  }

  function saveStudentProfile(profile) {
    const sess = getSession();
    if (sess && sess.role === "student") {
      setSession({ ...sess, ...profile });
    }
    const list = getStoredStudents();
    const idx = list.findIndex((s) => s.id === profile.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...profile };
      saveStoredStudents(list);
    }
  }

  // =========================================================================
  // Kurikulum (Kelas X, XI, XII + Sub-bab yang Bisa Diedit & Ditambah)
  // =========================================================================
  function getClasses() {
    const base = window.BIJAK_DATA ? window.BIJAK_DATA.classes : [];
    const saved = readJson(KEYS.CURRICULUM, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return clone(base);
  }

  function saveClasses(classes) {
    writeJson(KEYS.CURRICULUM, classes);
  }

  function getAllSubChapters() {
    const list = [];
    getClasses().forEach((cls) => {
      cls.subChapters.forEach((sub) => {
        list.push({ ...sub, classId: cls.id, grade: cls.grade, classTitle: cls.title });
      });
    });
    return list;
  }

  function upsertSubChapter(classId, subData) {
    const classes = getClasses();
    const targetCls = classes.find((c) => c.id === classId);
    if (!targetCls) return null;
    const existingIdx = targetCls.subChapters.findIndex((s) => s.id === subData.id);
    if (existingIdx >= 0) {
      targetCls.subChapters[existingIdx] = { ...targetCls.subChapters[existingIdx], ...subData };
    } else {
      targetCls.subChapters.push(subData);
    }
    saveClasses(classes);
    return subData;
  }

  function deleteSubChapter(classId, subId) {
    const classes = getClasses();
    const targetCls = classes.find((c) => c.id === classId);
    if (!targetCls) return false;
    targetCls.subChapters = targetCls.subChapters.filter((s) => s.id !== subId);
    saveClasses(classes);
    return true;
  }

  // =========================================================================
  // Soal Kuis Sub-bab (Pilihan Ganda & Essay) & Hasil Kuis Siswa
  // =========================================================================
  function upsertQuizQuestion(classId, subId, questionData, questionIndex = -1) {
    const classes = getClasses();
    const targetCls = classes.find((c) => c.id === classId);
    if (!targetCls) return null;
    const targetSub = targetCls.subChapters.find((s) => s.id === subId);
    if (!targetSub) return null;
    if (!Array.isArray(targetSub.quiz)) targetSub.quiz = [];

    if (questionIndex >= 0 && questionIndex < targetSub.quiz.length) {
      targetSub.quiz[questionIndex] = { ...targetSub.quiz[questionIndex], ...questionData };
    } else {
      targetSub.quiz.push(questionData);
    }
    saveClasses(classes);
    return questionData;
  }

  function deleteQuizQuestion(classId, subId, questionIndex) {
    const classes = getClasses();
    const targetCls = classes.find((c) => c.id === classId);
    if (!targetCls) return false;
    const targetSub = targetCls.subChapters.find((s) => s.id === subId);
    if (!targetSub || !Array.isArray(targetSub.quiz)) return false;
    targetSub.quiz = targetSub.quiz.filter((_, idx) => idx !== questionIndex);
    saveClasses(classes);
    return true;
  }

  function getQuizAttempts() {
    return readJson(KEYS.QUIZ_ATTEMPTS, []);
  }

  function saveQuizAttempts(list) {
    writeJson(KEYS.QUIZ_ATTEMPTS, list);
  }

  function upsertQuizAttempt(attempt) {
    const list = getQuizAttempts();
    const idx = list.findIndex(
      (item) => item.subId === attempt.subId && item.studentId === attempt.studentId
    );
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...attempt };
    } else {
      list.unshift(attempt);
    }
    saveQuizAttempts(list);
    return attempt;
  }

  function gradeQuizAttempt(attemptId, finalScore, teacherNote) {
    const list = getQuizAttempts();
    const idx = list.findIndex((item) => item.id === attemptId);
    if (idx < 0) return false;
    const item = list[idx];
    item.finalScore = finalScore;
    item.teacherNote = teacherNote;
    item.status = "Sudah Dinilai";
    item.gradedAt = new Date().toISOString();
    saveQuizAttempts(list);

    // Sinkronkan nilai akhir kuis ke progres siswa agar langsung muncul di Portal Siswa
    const prog = getProgressStore(item.studentId);
    if (!prog.subChapters[item.subId]) {
      prog.subChapters[item.subId] = {
        visitedSteps: [],
        materialCompleted: false,
        quizCompleted: true,
        quizLastScore: finalScore,
        quizBestScore: finalScore,
        quizLastCorrect: item.mcCorrect
      };
    } else {
      const sp = prog.subChapters[item.subId];
      sp.quizCompleted = true;
      sp.quizLastScore = finalScore;
      sp.quizBestScore =
        typeof sp.quizBestScore === "number" ? Math.max(sp.quizBestScore, finalScore) : finalScore;
    }
    saveProgressStore(prog, item.studentId);
    return true;
  }

  // =========================================================================
  // Progres Belajar Mandiri Per Siswa
  // =========================================================================
  function getProgressStore(studentId) {
    const sid = studentId || getStudentProfile().id;
    const map = readJson(KEYS.PROGRESS_MAP, {});
    const firstSub = getAllSubChapters()[0];
    return (
      map[sid] || {
        subChapters: {},
        lastActiveSubId: firstSub ? firstSub.id : "x-1"
      }
    );
  }

  function saveProgressStore(store, studentId) {
    const sid = studentId || getStudentProfile().id;
    const map = readJson(KEYS.PROGRESS_MAP, {});
    map[sid] = store;
    writeJson(KEYS.PROGRESS_MAP, map);
  }

  function resetStudentProgress(studentId) {
    const sid = studentId || getStudentProfile().id;
    const map = readJson(KEYS.PROGRESS_MAP, {});
    delete map[sid];
    writeJson(KEYS.PROGRESS_MAP, map);
  }

  // =========================================================================
  // Pengiriman Tugas PDF (Siswa -> Halaman Guru)
  // =========================================================================
  function getSubmissions() {
    return readJson(KEYS.SUBMISSIONS, []);
  }

  function saveSubmissions(list) {
    writeJson(KEYS.SUBMISSIONS, list);
  }

  function upsertSubmission(entry) {
    const list = getSubmissions();
    const idx = list.findIndex(
      (item) => item.subId === entry.subId && item.studentId === entry.studentId
    );
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...entry };
    } else {
      list.unshift(entry);
    }
    saveSubmissions(list);
    return entry;
  }

  function gradeSubmission(submissionId, score, feedback, status) {
    const list = getSubmissions();
    const idx = list.findIndex((item) => item.id === submissionId);
    if (idx < 0) return false;
    list[idx].score = score;
    list[idx].teacherFeedback = feedback;
    list[idx].status = status;
    list[idx].gradedAt = new Date().toISOString();
    saveSubmissions(list);
    return true;
  }

  // =========================================================================
  // Video & Refleksi Pembelajaran
  // =========================================================================
  function getVideos() {
    const base = window.BIJAK_DATA ? window.BIJAK_DATA.videos : [];
    const saved = readJson(KEYS.VIDEOS, null);
    return Array.isArray(saved) ? saved : clone(base);
  }

  function saveVideos(list) {
    writeJson(KEYS.VIDEOS, list);
  }

  function upsertVideo(video) {
    const list = getVideos();
    const idx = list.findIndex((v) => v.id === video.id);
    if (idx >= 0) list[idx] = { ...list[idx], ...video };
    else list.unshift(video);
    saveVideos(list);
    return video;
  }

  function deleteVideo(videoId) {
    saveVideos(getVideos().filter((v) => v.id !== videoId));
  }

  function getReflections() {
    const base = window.BIJAK_DATA ? window.BIJAK_DATA.reflections : [];
    const saved = readJson(KEYS.REFLECTIONS, null);
    return Array.isArray(saved) ? saved : clone(base);
  }

  function saveReflections(list) {
    writeJson(KEYS.REFLECTIONS, list);
  }

  function upsertReflection(reflection) {
    const list = getReflections();
    const idx = list.findIndex((r) => r.id === reflection.id);
    if (idx >= 0) list[idx] = { ...list[idx], ...reflection };
    else list.unshift(reflection);
    saveReflections(list);
    return reflection;
  }

  function deleteReflection(reflectionId) {
    saveReflections(getReflections().filter((r) => r.id !== reflectionId));
  }

  function getReflectionAnswers() {
    return readJson(KEYS.REFLECTION_ANSWERS, []);
  }

  function saveReflectionAnswers(list) {
    writeJson(KEYS.REFLECTION_ANSWERS, list);
  }

  function addReflectionAnswer(answer) {
    const list = getReflectionAnswers();
    const idx = list.findIndex(
      (a) => a.reflectionId === answer.reflectionId && a.studentId === answer.studentId
    );
    if (idx >= 0) list[idx] = { ...list[idx], ...answer };
    else list.unshift(answer);
    saveReflectionAnswers(list);
    return answer;
  }

  function updateReflectionTeacherNote(answerId, note) {
    const list = getReflectionAnswers();
    const idx = list.findIndex((a) => a.id === answerId);
    if (idx < 0) return false;
    list[idx].teacherNote = note;
    list[idx].reviewed = true;
    saveReflectionAnswers(list);
    return true;
  }

  // =========================================================================
  // Data Siswa (21 Siswa Kelas X + Tambahan Guru + Progres Real-Time)
  // =========================================================================
  function getStoredStudents() {
    const base = window.BIJAK_DATA ? window.BIJAK_DATA.defaultStudents : [];
    const saved = readJson(KEYS.STUDENTS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : clone(base);
  }

  function saveStoredStudents(list) {
    writeJson(KEYS.STUDENTS, list);
  }

  function addStudentRecord(student) {
    const list = getStoredStudents();
    list.unshift(student);
    saveStoredStudents(list);
    return student;
  }

  function getMergedStudents() {
    const sess = getSession();
    const students = getStoredStudents();
    const allSubs = getAllSubChapters();
    const submissions = getSubmissions();
    const reflectionAnswers = getReflectionAnswers();
    const progressMap = readJson(KEYS.PROGRESS_MAP, {});

    return students.map((st) => {
      const prog = progressMap[st.id] || { subChapters: {} };
      let completedSubs = 0;
      const scores = [];
      let hasActivity = false;

      allSubs.forEach((sub) => {
        const sp = prog.subChapters[sub.id];
        if (sp) {
          if (sp.visitedSteps?.length > 0 || sp.materialCompleted || sp.quizCompleted) hasActivity = true;
          if (sp.materialCompleted && sp.quizCompleted) completedSubs += 1;
          if (typeof sp.quizBestScore === "number") scores.push(sp.quizBestScore);
        }
      });

      const avgQuizScore =
        scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const submittedTasks = submissions.filter((s) => s.studentId === st.id).length;
      const reflectionsCount = reflectionAnswers.filter((r) => r.studentId === st.id).length;
      const isCurrentSession = sess && sess.role === "student" && sess.id === st.id;

      let statusLabel = "Terdaftar";
      if (isCurrentSession) statusLabel = "Sedang Login";
      else if (hasActivity || submittedTasks > 0 || reflectionsCount > 0) statusLabel = "Aktif";

      return {
        ...st,
        completedSubs,
        avgQuizScore,
        submittedTasks,
        reflectionsCount,
        status: statusLabel,
        isActiveUser: isCurrentSession
      };
    });
  }

  window.BIJAK_STORAGE = {
    KEYS,
    getSession,
    setSession,
    logout,
    authenticateTeacher,
    authenticateStudent,
    getClasses,
    saveClasses,
    getAllSubChapters,
    upsertSubChapter,
    deleteSubChapter,
    upsertQuizQuestion,
    deleteQuizQuestion,
    getQuizAttempts,
    upsertQuizAttempt,
    gradeQuizAttempt,
    getStudentProfile,
    saveStudentProfile,
    getProgressStore,
    saveProgressStore,
    resetStudentProgress,
    getSubmissions,
    saveSubmissions,
    upsertSubmission,
    gradeSubmission,
    saveMediaFile,
    getMediaFile,
    deleteMediaFile,
    getVideos,
    upsertVideo,
    deleteVideo,
    getReflections,
    upsertReflection,
    deleteReflection,
    getReflectionAnswers,
    addReflectionAnswer,
    updateReflectionTeacherNote,
    getStoredStudents,
    addStudentRecord,
    getMergedStudents
  };
})();
