/* Engine Permainan Laskar Kata — Bahasa Indonesia Kelas 5 MI */
(function () {
  const { STAGES, DETECTIVE_QUESTIONS, SCRAMBLE_ITEMS, VOCAB_PAIRS, BADGES, RANKS } = window.LASKAR_DATA;
  const AudioFX = window.LaskarAudio;
  const STORAGE_KEY = "laskar_kata_mi5_v1";

  const AVATAR_SVGS = {
    zaki: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar Zaki">
      <circle cx="60" cy="60" r="56" fill="#e0f2fe"/>
      <path d="M24 106c4-22 18-32 36-32s32 10 36 32" fill="#0d9488"/>
      <path d="M48 74l12 14 12-14" fill="#ffffff"/>
      <rect x="52" y="62" width="16" height="16" rx="6" fill="#f3c59b"/>
      <circle cx="60" cy="48" r="24" fill="#f8d2ae"/>
      <!-- Peci rapi -->
      <path d="M35 42c0-15 11-23 25-23s25 8 25 23l-2 4H37z" fill="#1e293b"/>
      <rect x="36" y="40" width="48" height="4" rx="2" fill="#fbbf24"/>
      <!-- Wajah ceria -->
      <circle cx="51" cy="50" r="3.2" fill="#1e293b"/>
      <circle cx="69" cy="50" r="3.2" fill="#1e293b"/>
      <circle cx="52" cy="49" r="1" fill="#fff"/>
      <circle cx="70" cy="49" r="1" fill="#fff"/>
      <circle cx="44" cy="56" r="4" fill="#fda4af" opacity="0.45"/>
      <circle cx="76" cy="56" r="4" fill="#fda4af" opacity="0.45"/>
      <path d="M51 58c3 4.5 15 4.5 18 0" fill="none" stroke="#92400e" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Buku kecil -->
      <rect x="74" y="84" width="24" height="18" rx="3" fill="#fbbf24" stroke="#b45309" stroke-width="2" transform="rotate(-10 86 93)"/>
      <line x1="86" y1="84" x2="86" y2="101" stroke="#b45309" stroke-width="1.5" transform="rotate(-10 86 93)"/>
    </svg>`,
    zahra: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar Zahra">
      <circle cx="60" cy="60" r="56" fill="#fef3c7"/>
      <!-- Jilbab rapi ceria -->
      <path d="M23 106c2-24 12-40 37-40s35 16 37 40" fill="#0d9488"/>
      <path d="M30 50c0-20 13-32 30-32s30 12 30 32c0 22-8 40-30 40S30 72 30 50z" fill="#14b8a6"/>
      <path d="M38 48c0-13 9.5-22 22-22s22 9 22 22c0 13-9.5 23-22 23S38 61 38 48z" fill="#f8d2ae"/>
      <!-- Aksen pita emas kecil -->
      <circle cx="80" cy="34" r="5" fill="#fbbf24"/>
      <circle cx="80" cy="34" r="2.2" fill="#f59e0b"/>
      <!-- Wajah ceria -->
      <circle cx="51" cy="49" r="3.2" fill="#1e293b"/>
      <circle cx="69" cy="49" r="3.2" fill="#1e293b"/>
      <circle cx="52" cy="48" r="1" fill="#fff"/>
      <circle cx="70" cy="48" r="1" fill="#fff"/>
      <circle cx="44" cy="56" r="4" fill="#fb7185" opacity="0.4"/>
      <circle cx="76" cy="56" r="4" fill="#fb7185" opacity="0.4"/>
      <path d="M51 58c3 4.5 15 4.5 18 0" fill="none" stroke="#92400e" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Pin bintang di jilbab -->
      <path d="M46 82l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#fbbf24"/>
    </svg>`,
  };

  function defaultState() {
    return {
      name: "",
      avatar: "zaki",
      xp: 0,
      sound: true,
      stageStars: {}, // { 'pos-1': 0..3 }
      highScores: { scramble: 0, arcade: 0, detective: 0, exam: 0 },
      badges: [],
      leaderboard: [], // [{ name, score, correct, total, date }]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        stageStars: parsed.stageStars || {},
        highScores: { ...defaultState().highScores, ...(parsed.highScores || {}) },
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika penyimpanan browser penuh / diblokir
    }
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getTotalStars() {
    return Object.values(state.stageStars).reduce((sum, n) => sum + (Number(n) || 0), 0);
  }

  function getRank(xp) {
    let current = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const pct = next
      ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    return { current, next, pct };
  }

  function unlockBadge(id) {
    if (!state.badges.includes(id)) {
      state.badges.push(id);
      saveState();
      return true;
    }
    return false;
  }

  function formatDateID(d) {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(d || new Date());
    } catch {
      return new Date().toLocaleDateString();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  /* ==================== Navigasi View ==================== */
  let activeTimer = null;
  let activeTimeout = null;
  function stopTimers() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if (activeTimeout) {
      clearTimeout(activeTimeout);
      activeTimeout = null;
    }
  }

  function showView(viewId) {
    stopTimers();
    document.querySelectorAll(".view").forEach((el) => {
      el.classList.toggle("active", el.id === viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewId === "view-home") renderHome();
    if (viewId === "view-map") renderMap();
  }

  /* ==================== Render Header & Beranda ==================== */
  function renderHUD() {
    document.getElementById("hud-xp").textContent = `${state.xp} XP`;
    document.getElementById("hud-stars").textContent = `${getTotalStars()}/${STAGES.length * 3}`;
    const btnSound = document.getElementById("btn-sound");
    btnSound.setAttribute("aria-pressed", String(state.sound));
    btnSound.title = state.sound ? "Suara Efek: Nyala" : "Suara Efek: Mati";
    document.getElementById("icon-sound-on").hidden = !state.sound;
    document.getElementById("icon-sound-off").hidden = state.sound;
    AudioFX.setEnabled(state.sound);
  }

  function renderHome() {
    renderHUD();
    document.getElementById("avatar-preview-zaki").innerHTML = AVATAR_SVGS.zaki;
    document.getElementById("avatar-preview-zahra").innerHTML = AVATAR_SVGS.zahra;
    document.getElementById("hero-active-avatar").innerHTML = AVATAR_SVGS[state.avatar] || AVATAR_SVGS.zaki;

    document.querySelectorAll(".avatar-option").forEach((btn) => {
      const selected = btn.dataset.avatar === state.avatar;
      btn.classList.toggle("selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    });

    const nameInput = document.getElementById("player-name");
    if (document.activeElement !== nameInput) {
      nameInput.value = state.name;
    }

    const { current, pct } = getRank(state.xp);
    document.getElementById("player-rank").textContent = `${current.title} • Lv. ${current.level}`;
    document.getElementById("home-xp-bar").style.width = `${pct}%`;

    document.getElementById("meta-adventure").textContent = `Progres: ${getTotalStars()}/${STAGES.length * 3} bintang`;
    document.getElementById("meta-scramble").textContent = `Skor terbaik: ${state.highScores.scramble}`;
    document.getElementById("meta-arcade").textContent = `Skor terbaik: ${state.highScores.arcade}`;
    document.getElementById("meta-detective").textContent = `Skor terbaik: ${state.highScores.detective}`;

    document.getElementById("badges-count").textContent = `${state.badges.length}/${BADGES.length}`;
    document.getElementById("home-badges").innerHTML = BADGES.map((b) => {
      const unlocked = state.badges.includes(b.id);
      return `<div class="badge-item ${unlocked ? "unlocked" : ""}" title="${escapeHtml(b.name)}">
        <span class="badge-emoji">${b.emoji}</span>
        <span>${escapeHtml(b.name)}</span>
      </div>`;
    }).join("");

    const lbEl = document.getElementById("home-leaderboard");
    if (state.leaderboard.length === 0) {
      lbEl.innerHTML = `<p class="lb-empty">Belum ada skor Tantangan 10 Soal. Yuk coba main dan catat namamu di sini!</p>`;
    } else {
      lbEl.innerHTML = state.leaderboard.slice(0, 5).map((row, idx) => {
        const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
        return `<div class="lb-row">
          <span class="lb-rank">${medal}</span>
          <span>${escapeHtml(row.name || "Sahabat Literasi")}</span>
          <span class="lb-score">${row.score} / 100</span>
          <span class="lb-date">${escapeHtml(row.date)}</span>
        </div>`;
      }).join("");
    }
  }

  function renderMap() {
    renderHUD();
    const grid = document.getElementById("stage-grid");
    grid.innerHTML = STAGES.map((st) => {
      const earned = state.stageStars[st.id] || 0;
      const starText = "⭐".repeat(earned) + "☆".repeat(3 - earned);
      return `<button type="button" class="stage-card" data-stage-id="${st.id}" style="--stage-color:${st.color};--stage-dark:${st.dark};--stage-soft:${st.soft};">
        <div class="stage-top">
          <span class="stage-num">${st.emoji} Pos ${st.number}</span>
          <span class="stage-stars" aria-label="${earned} dari 3 bintang">${starText}</span>
        </div>
        <h3>${escapeHtml(st.title)}</h3>
        <p>${escapeHtml(st.description)}</p>
        <div class="stage-topics">
          ${st.topics.map((t) => `<span class="stage-chip">${escapeHtml(t)}</span>`).join("")}
        </div>
        <span class="stage-cta">${earned > 0 ? "Mainkan Ulang →" : "Mulai Pos →"}</span>
      </button>`;
    }).join("");

    grid.querySelectorAll(".stage-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.click();
        startStage(btn.dataset.stageId);
      });
    });
  }

  /* ==================== Mode Kuis (Petualangan / Detektif / Ujian) ==================== */
  let quizSession = null;

  function buildAllQuestionsPool() {
    const all = [];
    STAGES.forEach((st) => st.questions.forEach((q) => all.push(q)));
    DETECTIVE_QUESTIONS.forEach((q) => all.push(q));
    return all;
  }

  function prepareQuizItem(q) {
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
    const shuffledOpts = shuffle(indexed);
    return {
      ...q,
      options: shuffledOpts.map((o) => o.text),
      correctIndex: shuffledOpts.findIndex((o) => o.isCorrect),
    };
  }

  function startStage(stageId) {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) return;
    quizSession = {
      type: "stage",
      stageId: stage.id,
      title: `Pos ${stage.number}: ${stage.title}`,
      items: stage.questions.map(prepareQuizItem),
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      answered: false,
      history: [],
      secondsLeft: null,
    };
    beginQuizView();
  }

  function startDetective() {
    const picked = shuffle(DETECTIVE_QUESTIONS).slice(0, 8).map(prepareQuizItem);
    quizSession = {
      type: "detective",
      stageId: null,
      title: "Detektif Majas & EYD",
      items: picked,
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      answered: false,
      history: [],
      secondsLeft: null,
    };
    beginQuizView();
  }

  function startExam() {
    const pool = shuffle(buildAllQuestionsPool()).slice(0, 10).map(prepareQuizItem);
    quizSession = {
      type: "exam",
      stageId: null,
      title: "Tantangan 10 Soal Campuran",
      items: pool,
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      answered: false,
      history: [],
      secondsLeft: 300, // 5 menit
    };
    beginQuizView();
  }

  function beginQuizView() {
    showView("view-quiz");
    document.getElementById("quiz-mode-label").textContent = quizSession.title;
    const timerEl = document.getElementById("quiz-timer");
    if (quizSession.secondsLeft !== null) {
      timerEl.hidden = false;
      updateExamTimerUI();
      activeTimer = setInterval(() => {
        if (!quizSession) return;
        quizSession.secondsLeft--;
        updateExamTimerUI();
        if (quizSession.secondsLeft <= 0) {
          stopTimers();
          finishQuiz();
        }
      }, 1000);
    } else {
      timerEl.hidden = true;
    }
    renderQuizQuestion();
  }

  function updateExamTimerUI() {
    const s = Math.max(0, quizSession.secondsLeft || 0);
    const m = Math.floor(s / 60);
    const sec = String(s % 60).padStart(2, "0");
    document.getElementById("quiz-timer").textContent = `${String(m).padStart(2, "0")}:${sec}`;
  }

  function renderQuizQuestion() {
    const q = quizSession.items[quizSession.index];
    quizSession.answered = false;

    const total = quizSession.items.length;
    document.getElementById("quiz-counter").textContent = `${quizSession.index + 1} / ${total}`;
    document.getElementById("quiz-score").textContent = `${quizSession.score} Poin`;
    document.getElementById("quiz-progress-fill").style.width = `${Math.round((quizSession.index / total) * 100)}%`;

    document.getElementById("q-topic").textContent = q.topic;
    const streakEl = document.getElementById("q-streak");
    if (quizSession.streak >= 2) {
      streakEl.hidden = false;
      streakEl.textContent = `🔥 Beruntun x${quizSession.streak}`;
    } else {
      streakEl.hidden = true;
    }

    const passageEl = document.getElementById("q-passage");
    if (q.passage) {
      passageEl.hidden = false;
      passageEl.textContent = q.passage;
    } else {
      passageEl.hidden = true;
    }

    document.getElementById("q-prompt").textContent = q.prompt;

    const letters = ["A", "B", "C", "D"];
    const optsEl = document.getElementById("q-options");
    optsEl.innerHTML = q.options.map((opt, idx) => `
      <button type="button" class="option-btn" data-opt="${idx}">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${escapeHtml(opt)}</span>
      </button>
    `).join("");

    optsEl.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleQuizAnswer(Number(btn.dataset.opt)));
    });

    const fb = document.getElementById("q-feedback");
    fb.hidden = true;
    fb.className = "feedback-box";
  }

  function handleQuizAnswer(chosenIdx) {
    if (quizSession.answered) return;
    quizSession.answered = true;

    const q = quizSession.items[quizSession.index];
    const isCorrect = chosenIdx === q.correctIndex;
    const buttons = document.querySelectorAll("#q-options .option-btn");
    buttons.forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.correctIndex) b.classList.add("correct");
      if (idx === chosenIdx && !isCorrect) b.classList.add("wrong");
    });

    if (isCorrect) {
      AudioFX.correct();
      quizSession.correct++;
      quizSession.streak++;
      if (quizSession.type === "exam") {
        quizSession.score += 10;
      } else {
        quizSession.score += 20 + Math.min(quizSession.streak - 1, 3) * 5;
      }
    } else {
      AudioFX.wrong();
      quizSession.streak = 0;
    }

    quizSession.history.push({
      prompt: q.prompt,
      topic: q.topic,
      chosen: q.options[chosenIdx],
      correct: q.options[q.correctIndex],
      explanation: q.explanation,
      isCorrect,
    });

    document.getElementById("quiz-score").textContent = `${quizSession.score} Poin`;

    const fb = document.getElementById("q-feedback");
    fb.hidden = false;
    fb.className = `feedback-box ${isCorrect ? "is-correct" : "is-wrong"}`;
    document.getElementById("fb-icon").textContent = isCorrect ? "🌟" : "💡";
    document.getElementById("fb-title").textContent = isCorrect
      ? (quizSession.streak >= 3 ? "MasyaAllah, Keren Beruntun!" : "Alhamdulillah, Jawaban Benar!")
      : "Belum Tepat, Yuk Belajar Lagi!";
    document.getElementById("fb-text").textContent = `${q.explanation}`;

    const isLast = quizSession.index >= quizSession.items.length - 1;
    document.getElementById("btn-quiz-next").textContent = isLast ? "Lihat Hasil →" : "Soal Berikutnya →";
  }

  function finishQuiz() {
    stopTimers();
    const s = quizSession;
    const total = s.items.length;
    const ratio = total > 0 ? s.correct / total : 0;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : ratio >= 0.35 ? 1 : 0;
    const xpGain = s.correct * 15 + (stars === 3 ? 25 : 0);
    state.xp += xpGain;
    unlockBadge("first_win");

    let nextStageId = null;
    let isExam = false;

    if (s.type === "stage") {
      const prev = state.stageStars[s.stageId] || 0;
      if (stars > prev) state.stageStars[s.stageId] = stars;
      if (stars === 3) unlockBadge("perfect_stage");
      const allCleared = STAGES.every((st) => (state.stageStars[st.id] || 0) >= 1);
      if (allCleared) unlockBadge("all_stages");

      const currentIdx = STAGES.findIndex((st) => st.id === s.stageId);
      if (currentIdx >= 0 && currentIdx < STAGES.length - 1) {
        nextStageId = STAGES[currentIdx + 1].id;
      }
    } else if (s.type === "detective") {
      if (s.score > state.highScores.detective) state.highScores.detective = s.score;
    } else if (s.type === "exam") {
      isExam = true;
      const finalScore100 = Math.round((s.correct / total) * 100);
      s.score = finalScore100;
      if (finalScore100 > state.highScores.exam) state.highScores.exam = finalScore100;
      if (finalScore100 >= 80) unlockBadge("exam_master");
      state.leaderboard.push({
        name: state.name.trim() || "Sahabat Literasi",
        score: finalScore100,
        correct: s.correct,
        total,
        date: formatDateID(new Date()),
      });
      state.leaderboard.sort((a, b) => b.score - a.score);
      state.leaderboard = state.leaderboard.slice(0, 10);
    }

    saveState();

    showResult({
      stars,
      title: stars === 3 ? "MasyaAllah, Sempurna!" : stars === 2 ? "Bagus Sekali, Terus Semangat!" : stars === 1 ? "Cukup Baik, Ayo Latihan Lagi!" : "Jangan Menyerah, Coba Lagi Ya!",
      subtitle: `Kamu telah menyelesaikan ${s.title}.`,
      scoreText: isExam ? `${s.score}/100` : `${s.score}`,
      correctText: `${s.correct}/${total}`,
      xpGain,
      history: s.history,
      replayFn: () => {
        if (s.type === "stage") startStage(s.stageId);
        else if (s.type === "detective") startDetective();
        else startExam();
      },
      nextStageId,
      examScore: isExam ? s.score : null,
    });
  }

  /* ==================== Mode Susun Kalimat & Pantun ==================== */
  let scrambleSession = null;

  function startScramble() {
    const wordItems = shuffle(SCRAMBLE_ITEMS.filter((i) => i.mode === "words")).slice(0, 4);
    const lineItems = shuffle(SCRAMBLE_ITEMS.filter((i) => i.mode === "lines"));
    const items = shuffle([...wordItems, ...lineItems]).map((item) => {
      let shuffled = shuffle(item.items.map((text, idx) => ({ id: idx, text })));
      if (shuffled.every((x, i) => x.id === i) && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      return { ...item, bank: shuffled, chosenIds: [] };
    });

    scrambleSession = {
      items,
      index: 0,
      score: 0,
      correct: 0,
      checked: false,
      history: [],
    };
    showView("view-scramble");
    renderScrambleItem();
  }

  function renderScrambleItem() {
    const item = scrambleSession.items[scrambleSession.index];
    scrambleSession.checked = false;
    const total = scrambleSession.items.length;

    document.getElementById("scramble-counter").textContent = `${scrambleSession.index + 1} / ${total}`;
    document.getElementById("scramble-score").textContent = `${scrambleSession.score} Poin`;
    document.getElementById("scramble-progress-fill").style.width = `${Math.round((scrambleSession.index / total) * 100)}%`;
    document.getElementById("scramble-topic").textContent = item.topic;
    document.getElementById("scramble-prompt").textContent = item.prompt;

    const hintEl = document.getElementById("scramble-hint");
    hintEl.hidden = true;
    hintEl.textContent = `💡 Petunjuk: ${item.hint}`;

    document.getElementById("scramble-feedback").hidden = true;
    document.getElementById("btn-scramble-clear").disabled = false;
    renderScrambleTiles();
  }

  function renderScrambleTiles() {
    const item = scrambleSession.items[scrambleSession.index];
    const tray = document.getElementById("scramble-tray");
    const bank = document.getElementById("scramble-bank");

    if (item.mode === "lines") {
      tray.classList.add("is-lines");
      bank.classList.add("is-lines");
    } else {
      tray.classList.remove("is-lines");
      bank.classList.remove("is-lines");
    }

    if (item.chosenIds.length === 0) {
      tray.innerHTML = `<span class="tray-placeholder">Ketuk kepingan di bawah untuk menyusun di sini...</span>`;
    } else {
      tray.innerHTML = item.chosenIds.map((id) => {
        const piece = item.bank.find((p) => p.id === id);
        return `<button type="button" class="word-tile in-tray" data-remove="${id}" ${scrambleSession.checked ? "disabled" : ""}>${escapeHtml(piece.text)}</button>`;
      }).join("");
      tray.querySelectorAll("[data-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (scrambleSession.checked) return;
          AudioFX.click();
          const id = Number(btn.dataset.remove);
          item.chosenIds = item.chosenIds.filter((x) => x !== id);
          renderScrambleTiles();
        });
      });
    }

    bank.innerHTML = item.bank.map((piece) => {
      const used = item.chosenIds.includes(piece.id);
      return `<button type="button" class="word-tile ${used ? "used" : ""}" data-add="${piece.id}" ${used || scrambleSession.checked ? "disabled" : ""}>${escapeHtml(piece.text)}</button>`;
    }).join("");
    bank.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (scrambleSession.checked) return;
        AudioFX.click();
        item.chosenIds.push(Number(btn.dataset.add));
        renderScrambleTiles();
      });
    });

    document.getElementById("btn-scramble-check").disabled =
      scrambleSession.checked || item.chosenIds.length !== item.items.length;
  }

  function checkScramble() {
    const item = scrambleSession.items[scrambleSession.index];
    if (scrambleSession.checked || item.chosenIds.length !== item.items.length) return;
    scrambleSession.checked = true;

    const chosenText = item.chosenIds.map((id) => item.bank.find((p) => p.id === id).text);
    const sep = item.mode === "lines" ? " / " : " ";
    const userStr = chosenText.join(sep);
    const targetStr = item.items.join(sep);
    const isCorrect = userStr === targetStr;

    if (isCorrect) {
      AudioFX.correct();
      scrambleSession.correct++;
      scrambleSession.score += item.mode === "lines" ? 35 : 25;
    } else {
      AudioFX.wrong();
    }

    scrambleSession.history.push({
      prompt: item.prompt,
      topic: item.topic,
      chosen: userStr,
      correct: targetStr,
      explanation: item.explanation,
      isCorrect,
    });

    document.getElementById("scramble-score").textContent = `${scrambleSession.score} Poin`;
    document.getElementById("btn-scramble-clear").disabled = true;
    renderScrambleTiles();

    const fb = document.getElementById("scramble-feedback");
    fb.hidden = false;
    fb.className = `feedback-box ${isCorrect ? "is-correct" : "is-wrong"}`;
    document.getElementById("sfb-icon").textContent = isCorrect ? "🧩" : "💡";
    document.getElementById("sfb-title").textContent = isCorrect ? "Tepat Sekali!" : "Hampir Tepat!";
    document.getElementById("sfb-text").textContent = isCorrect
      ? item.explanation
      : `Susunan yang tepat: "${targetStr}". ${item.explanation}`;

    const isLast = scrambleSession.index >= scrambleSession.items.length - 1;
    document.getElementById("btn-scramble-next").textContent = isLast ? "Lihat Hasil →" : "Susunan Berikutnya →";
  }

  function finishScramble() {
    const s = scrambleSession;
    const total = s.items.length;
    const ratio = s.correct / total;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : ratio >= 0.35 ? 1 : 0;
    const xpGain = s.correct * 20;
    state.xp += xpGain;
    if (s.score > state.highScores.scramble) state.highScores.scramble = s.score;
    unlockBadge("first_win");
    if (s.correct >= 4) unlockBadge("scramble_pro");
    saveState();

    showResult({
      stars,
      title: stars >= 2 ? "Hebat, Jago Merangkai Kata!" : "Bagus, Terus Berlatih Menyusun Kalimat!",
      subtitle: "Kamu telah menyelesaikan tantangan Susun Kalimat & Pantun.",
      scoreText: `${s.score}`,
      correctText: `${s.correct}/${total}`,
      xpGain,
      history: s.history,
      replayFn: startScramble,
    });
  }

  /* ==================== Mode Kilat Sinonim & Antonim ==================== */
  let arcadeSession = null;

  function startArcade() {
    arcadeSession = {
      deck: shuffle(VOCAB_PAIRS),
      deckIdx: 0,
      timeLeft: 60,
      score: 0,
      correct: 0,
      lives: 3,
      streak: 0,
      locked: false,
      current: null,
    };
    showView("view-arcade");
    updateArcadeHUD();
    nextArcadeRound();

    activeTimer = setInterval(() => {
      if (!arcadeSession) return;
      arcadeSession.timeLeft--;
      updateArcadeHUD();
      if (arcadeSession.timeLeft <= 0) {
        finishArcade();
      }
    }, 1000);
  }

  function updateArcadeHUD() {
    const s = arcadeSession;
    document.getElementById("arcade-timer").textContent = `${Math.max(0, s.timeLeft)}s`;
    document.getElementById("arcade-time-fill").style.width = `${Math.max(0, (s.timeLeft / 60) * 100)}%`;
    document.getElementById("arcade-score").textContent = `${s.score} Poin`;
    document.getElementById("arcade-lives").textContent = "❤️".repeat(Math.max(0, s.lives)) + "🤍".repeat(Math.max(0, 3 - s.lives));
    document.getElementById("arcade-correct-count").textContent = `Benar: ${s.correct}`;
    const streakEl = document.getElementById("arcade-streak");
    if (s.streak >= 2) {
      streakEl.hidden = false;
      streakEl.textContent = `🔥 Kombo x${s.streak}`;
    } else {
      streakEl.hidden = true;
    }
  }

  function nextArcadeRound() {
    const s = arcadeSession;
    if (s.deckIdx >= s.deck.length) {
      s.deck = shuffle(VOCAB_PAIRS);
      s.deckIdx = 0;
    }
    const pair = s.deck[s.deckIdx++];
    s.current = pair;
    s.locked = false;

    const targetCard = document.getElementById("arcade-target-card");
    const isSyn = pair.type === "sinonim";
    targetCard.classList.toggle("is-synonym", isSyn);
    document.getElementById("arcade-type").textContent = isSyn ? "SINONIM" : "ANTONIM";
    document.getElementById("arcade-instruction").textContent = isSyn
      ? "Pilih PERSAMAAN kata dari:"
      : "Pilih LAWAN kata dari:";
    document.getElementById("arcade-word").textContent = pair.word;

    const flash = document.getElementById("arcade-flash");
    flash.hidden = true;

    const choices = shuffle([pair.answer, ...pair.distractors]);
    const grid = document.getElementById("arcade-grid");
    grid.innerHTML = choices.map((w) => `<button type="button" class="arcade-choice" data-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join("");
    grid.querySelectorAll(".arcade-choice").forEach((btn) => {
      btn.addEventListener("click", () => handleArcadeChoice(btn, btn.dataset.word));
    });
  }

  function handleArcadeChoice(btn, word) {
    const s = arcadeSession;
    if (!s || s.locked) return;
    s.locked = true;

    const isCorrect = word === s.current.answer;
    const allBtns = document.querySelectorAll(".arcade-choice");
    allBtns.forEach((b) => {
      b.disabled = true;
      if (b.dataset.word === s.current.answer) b.classList.add("flash-ok");
    });

    const flash = document.getElementById("arcade-flash");
    flash.hidden = false;

    if (isCorrect) {
      AudioFX.correct();
      s.correct++;
      s.streak++;
      const gain = 10 + Math.min(s.streak - 1, 4) * 3;
      s.score += gain;
      flash.className = "arcade-flash ok";
      flash.textContent = `Benar! +${gain} poin (${s.current.word} → ${s.current.answer})`;
    } else {
      AudioFX.wrong();
      btn.classList.add("flash-err");
      s.streak = 0;
      s.lives--;
      flash.className = "arcade-flash err";
      flash.textContent = `Kurang tepat! Jawaban: "${s.current.answer}"`;
    }

    updateArcadeHUD();

    activeTimeout = setTimeout(() => {
      activeTimeout = null;
      if (!arcadeSession || !document.getElementById("view-arcade").classList.contains("active")) return;
      if (s.lives <= 0 || s.timeLeft <= 0) finishArcade();
      else nextArcadeRound();
    }, 650);
  }

  function finishArcade() {
    stopTimers();
    const s = arcadeSession;
    const stars = s.correct >= 12 ? 3 : s.correct >= 7 ? 2 : s.correct >= 3 ? 1 : 0;
    const xpGain = s.correct * 8;
    state.xp += xpGain;
    if (s.score > state.highScores.arcade) state.highScores.arcade = s.score;
    unlockBadge("first_win");
    if (s.correct >= 10) unlockBadge("arcade_fast");
    saveState();

    showResult({
      stars,
      title: stars === 3 ? "Secepat Kilat, Luar Biasa!" : stars >= 1 ? "Mantap, Kosakatamu Makin Kaya!" : "Ayo Coba Lagi Biar Makin Cepat!",
      subtitle: `Kamu berhasil menjawab ${s.correct} kata dengan tepat dalam Kilat Sinonim & Antonim.`,
      scoreText: `${s.score}`,
      correctText: `${s.correct} kata`,
      xpGain,
      history: [],
      replayFn: startArcade,
    });
  }

  /* ==================== Layar Hasil & Sertifikat ==================== */
  let currentReplayFn = null;
  let currentNextStageId = null;

  function showResult(opts) {
    showView("view-result");
    renderHUD();

    if (opts.stars >= 2) {
      AudioFX.win();
      window.fireConfetti(2600);
    } else {
      AudioFX.finish();
    }

    document.getElementById("result-ribbon").textContent =
      opts.stars >= 2 ? "Alhamdulillah, Selesai!" : "Tetap Semangat Belajar!";
    document.getElementById("result-stars").textContent =
      "⭐".repeat(opts.stars) + "☆".repeat(3 - opts.stars);
    document.getElementById("result-title").textContent = opts.title;
    document.getElementById("result-subtitle").textContent = opts.subtitle;
    document.getElementById("res-score").textContent = opts.scoreText;
    document.getElementById("res-correct").textContent = opts.correctText;
    document.getElementById("res-xp").textContent = `+${opts.xpGain} XP`;

    const certBox = document.getElementById("certificate-box");
    const printBtn = document.getElementById("btn-result-print");
    if (opts.examScore !== null && opts.examScore !== undefined) {
      certBox.hidden = false;
      printBtn.hidden = false;
      const grade = opts.examScore >= 90 ? "A" : opts.examScore >= 75 ? "B" : opts.examScore >= 60 ? "C" : "D";
      document.getElementById("cert-name").textContent = state.name.trim() || "Sahabat Literasi";
      document.getElementById("cert-grade").textContent = grade;
      document.getElementById("cert-score-num").textContent = `${opts.examScore} / 100`;
      document.getElementById("cert-date").textContent = `Diterbitkan pada ${formatDateID(new Date())}`;
    } else {
      certBox.hidden = true;
      printBtn.hidden = true;
    }

    currentReplayFn = opts.replayFn || null;
    currentNextStageId = opts.nextStageId || null;

    const nextStageBtn = document.getElementById("btn-result-next-stage");
    nextStageBtn.hidden = !currentNextStageId;

    const reviewWrap = document.getElementById("result-review-wrap");
    const reviewList = document.getElementById("result-review-list");
    if (opts.history && opts.history.length > 0) {
      reviewWrap.hidden = false;
      reviewList.innerHTML = opts.history.map((h, i) => `
        <div class="review-item ${h.isCorrect ? "ok" : "bad"}">
          <strong>${i + 1}. [${escapeHtml(h.topic)}] ${h.isCorrect ? "✅ Benar" : "❌ Perlu Diperbaiki"}</strong>
          <div>${escapeHtml(h.prompt)}</div>
          <div class="review-meta">
            Jawabanmu: <em>${escapeHtml(h.chosen)}</em><br/>
            ${h.isCorrect ? "" : `Jawaban tepat: <b>${escapeHtml(h.correct)}</b><br/>`}
            Pembahasan: ${escapeHtml(h.explanation)}
          </div>
        </div>
      `).join("");
    } else {
      reviewWrap.hidden = true;
    }
  }

  /* ==================== Event Binding ==================== */
  function bindEvents() {
    document.getElementById("btn-home").addEventListener("click", () => {
      AudioFX.click();
      showView("view-home");
    });

    document.getElementById("btn-sound").addEventListener("click", () => {
      state.sound = !state.sound;
      saveState();
      renderHUD();
      if (state.sound) AudioFX.click();
    });

    const guideModal = document.getElementById("guide-modal");
    document.getElementById("btn-guide").addEventListener("click", () => {
      AudioFX.click();
      guideModal.hidden = false;
    });
    document.getElementById("btn-close-guide").addEventListener("click", () => {
      AudioFX.click();
      guideModal.hidden = true;
    });
    guideModal.addEventListener("click", (e) => {
      if (e.target === guideModal) guideModal.hidden = true;
    });

    document.querySelectorAll(".avatar-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.click();
        state.avatar = btn.dataset.avatar;
        saveState();
        renderHome();
      });
    });

    document.getElementById("player-name").addEventListener("input", (e) => {
      state.name = e.target.value;
      saveState();
    });

    document.querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.click();
        showView(btn.dataset.open);
      });
    });

    document.querySelectorAll("[data-start]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.click();
        const mode = btn.dataset.start;
        if (mode === "scramble") startScramble();
        else if (mode === "arcade") startArcade();
        else if (mode === "detective") startDetective();
        else if (mode === "exam") startExam();
      });
    });

    document.getElementById("btn-quiz-exit").addEventListener("click", () => {
      AudioFX.click();
      if (quizSession && quizSession.type === "stage") showView("view-map");
      else showView("view-home");
    });

    document.getElementById("btn-quiz-next").addEventListener("click", () => {
      AudioFX.click();
      if (!quizSession) return;
      if (quizSession.index < quizSession.items.length - 1) {
        quizSession.index++;
        renderQuizQuestion();
      } else {
        finishQuiz();
      }
    });

    document.getElementById("btn-scramble-exit").addEventListener("click", () => {
      AudioFX.click();
      showView("view-home");
    });
    document.getElementById("btn-scramble-hint").addEventListener("click", () => {
      AudioFX.click();
      const hintEl = document.getElementById("scramble-hint");
      hintEl.hidden = !hintEl.hidden;
    });
    document.getElementById("btn-scramble-clear").addEventListener("click", () => {
      AudioFX.click();
      if (!scrambleSession || scrambleSession.checked) return;
      scrambleSession.items[scrambleSession.index].chosenIds = [];
      renderScrambleTiles();
    });
    document.getElementById("btn-scramble-check").addEventListener("click", checkScramble);
    document.getElementById("btn-scramble-next").addEventListener("click", () => {
      AudioFX.click();
      if (!scrambleSession) return;
      if (scrambleSession.index < scrambleSession.items.length - 1) {
        scrambleSession.index++;
        renderScrambleItem();
      } else {
        finishScramble();
      }
    });

    document.getElementById("btn-arcade-exit").addEventListener("click", () => {
      AudioFX.click();
      arcadeSession = null;
      showView("view-home");
    });

    document.getElementById("btn-result-replay").addEventListener("click", () => {
      AudioFX.click();
      if (currentReplayFn) currentReplayFn();
    });
    document.getElementById("btn-result-next-stage").addEventListener("click", () => {
      AudioFX.click();
      if (currentNextStageId) startStage(currentNextStageId);
    });
    document.getElementById("btn-result-print").addEventListener("click", () => {
      AudioFX.click();
      window.print();
    });
    document.getElementById("btn-result-home").addEventListener("click", () => {
      AudioFX.click();
      showView("view-home");
    });

    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      const ok = window.confirm("Atur ulang semua bintang, XP, lencana, dan papan skor di perangkat ini?");
      if (!ok) return;
      state = defaultState();
      saveState();
      renderHome();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !guideModal.hidden) {
        guideModal.hidden = true;
      }
    });
  }

  /* ==================== Inisialisasi ==================== */
  bindEvents();
  renderHome();
})();
