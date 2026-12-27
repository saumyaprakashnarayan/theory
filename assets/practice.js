/* =========================================================
   CS & SDE Complete Study Book — Unified Practice Bank Engine
   Supports All 7 Subjects, Chapter/Phase & Topic Filters,
   Hidden-Until-Clicked Solutions, Bookmarks, Shuffle & Scoring.
   ========================================================= */

(function () {
  const { loadJSON, saveJSON, STORAGE_KEYS, SUBJECTS, getRootPrefix } = window.STUDY_STORAGE;
  const { escapeHtml, formatRichText, diffBadgeClass, renderMcqCard } = window.STUDY_UI;

  let state = {
    tab: "all",        // all | mcq | iq | bookmarked
    subject: "all",    // all | os | cn | dbms | oop | lld | hld | dsa
    phase: "all",      // all | <num>
    topic: "all",      // all | <topicId>
    diff: "all",       // all | Easy | Medium | Hard
    status: "all",     // all | unanswered | wrong
    query: "",
    revealed: {},
    order: null,
    renderLimit: 100
  };

  let mcqAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
  let iqMastered = loadJSON(STORAGE_KEYS.iqMastered, {});
  let bookmarks = loadJSON(STORAGE_KEYS.bookmarks, {});

  const ALL_MCQS = window.STUDY_MCQS || [];
  const ALL_IQS = window.STUDY_IQS || [];
  const ALL_ITEMS = [
    ...ALL_MCQS.map(q => ({ ...q, kind: "mcq" })),
    ...ALL_IQS.map(q => ({ ...q, kind: "iq" }))
  ];

  function populatePhaseDropdown() {
    const phaseSelect = document.getElementById("filter-phase");
    if (!phaseSelect) return;

    const seen = new Map();
    ALL_ITEMS.forEach(item => {
      if (state.subject !== "all" && item.subject !== state.subject) return;
      const key = `${item.subject}:${item.phaseNum}`;
      if (!seen.has(key)) {
        const sPrefix = state.subject === "all" ? `[${(item.subject || "").toUpperCase()}] ` : "";
        seen.set(key, {
          key,
          subj: item.subject || "",
          num: item.phaseNum || 0,
          label: `${sPrefix}${item.phase}`
        });
      }
    });

    const entries = Array.from(seen.values()).sort((a, b) => {
      if (a.subj !== b.subj) return a.subj.localeCompare(b.subj);
      return a.num - b.num;
    });

    const prev = state.phase;
    phaseSelect.innerHTML = `<option value="all">All Chapters (${entries.length})</option>` +
      entries.map(e => `<option value="${escapeHtml(e.key)}">${escapeHtml(e.label)}</option>`).join("");

    if (prev !== "all" && seen.has(prev)) {
      phaseSelect.value = prev;
    } else {
      state.phase = "all";
      phaseSelect.value = "all";
    }
  }

  function populateTopicDropdown() {
    const topicSelect = document.getElementById("filter-topic");
    if (!topicSelect) return;

    const seen = new Map();
    ALL_MCQS.forEach(q => {
      if (!q.topicId) return;
      if (state.subject !== "all" && q.subject !== state.subject) return;
      const phaseKey = `${q.subject}:${q.phaseNum}`;
      if (state.phase !== "all" && phaseKey !== state.phase) return;
      if (!seen.has(String(q.topicId))) {
        const sPrefix = state.subject === "all" ? `[${(q.subject || "").toUpperCase()}] ` : "";
        seen.set(String(q.topicId), {
          tid: String(q.topicId),
          subj: q.subject || "",
          num: q.phaseNum || 0,
          title: `${sPrefix}${q.topicTitle || ("Topic " + q.topicId)}`
        });
      }
    });

    const prev = state.topic;
    const sortedEntries = Array.from(seen.values()).sort((a, b) => {
      if (a.subj !== b.subj) return a.subj.localeCompare(b.subj);
      if (a.num !== b.num) return a.num - b.num;
      return a.tid.localeCompare(b.tid, undefined, { numeric: true });
    });

    topicSelect.innerHTML = `<option value="all">All Topics (${sortedEntries.length})</option>` +
      sortedEntries.map(t => `<option value="${escapeHtml(t.tid)}">${escapeHtml(t.title)}</option>`).join("");

    if (prev !== "all" && seen.has(prev)) {
      topicSelect.value = prev;
    } else {
      state.topic = "all";
      topicSelect.value = "all";
    }
  }

  function applyInitialUrlState() {
    const hash = window.location.hash;
    if (hash === "#mcqs-section" || hash === "#mcqs") {
      state.tab = "mcq";
    } else if (hash === "#interview-section" || hash === "#interview-questions") {
      state.tab = "iq";
    } else if (hash === "#bookmarked") {
      state.tab = "bookmarked";
    }
    const params = new URLSearchParams(window.location.search);
    const s = params.get("subject");
    if (s && SUBJECTS[s]) state.subject = s;
    const p = params.get("phase");
    if (p) {
      if (p.includes(":")) state.phase = p;
      else if (state.subject !== "all") state.phase = `${state.subject}:${p}`;
    }
    const t = params.get("topic");
    if (t) {
      state.topic = t;
      state.tab = "mcq";
    }
  }

  function updateSummaryStats() {
    const scopeMcqs = state.subject === "all" ? ALL_MCQS : ALL_MCQS.filter(q => q.subject === state.subject);
    const scopeIqs = state.subject === "all" ? ALL_IQS : ALL_IQS.filter(q => q.subject === state.subject);
    const answeredList = scopeMcqs.filter(q => !!mcqAnswers[q.id]);
    const answered = answeredList.length;
    const correct = answeredList.filter(q => mcqAnswers[q.id]?.correct).length;
    const acc = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const mastered = scopeIqs.filter(q => !!iqMastered[q.id]).length;
    const bCount = Object.values(bookmarks).filter(Boolean).length;

    const el = (id) => document.getElementById(id);
    if (el("pstat-answered")) el("pstat-answered").textContent = `${answered} / ${scopeMcqs.length}`;
    if (el("pstat-correct")) el("pstat-correct").textContent = `${correct} (${acc}%)`;
    if (el("pstat-iq")) el("pstat-iq").textContent = `${mastered} / ${scopeIqs.length}`;
    if (el("pstat-bookmarked")) el("pstat-bookmarked").textContent = `${bCount}`;
  }

  function getFilteredItems() {
    const baseList = state.order ? state.order : ALL_ITEMS;
    const q = state.query.trim().toLowerCase();

    return baseList.filter(item => {
      if (state.tab === "mcq" && item.kind !== "mcq") return false;
      if (state.tab === "iq" && item.kind !== "iq") return false;
      if (state.tab === "bookmarked" && !bookmarks[item.id]) return false;
      if (state.subject !== "all" && item.subject !== state.subject) return false;
      if (state.phase !== "all" && `${item.subject}:${item.phaseNum}` !== state.phase) return false;
      if (state.topic !== "all" && String(item.topicId || "") !== state.topic) return false;
      if (state.diff !== "all" && item.difficulty !== state.diff) return false;

      if (state.status === "unanswered") {
        if (item.kind === "mcq" && mcqAnswers[item.id]) return false;
        if (item.kind === "iq" && iqMastered[item.id]) return false;
      } else if (state.status === "wrong") {
        if (item.kind !== "mcq") return false;
        if (!mcqAnswers[item.id] || mcqAnswers[item.id].correct) return false;
      }

      if (q) {
        const hay = `${item.question} ${item.phase} ${item.subjectName || ""} ${item.topicTitle || ""} ${item.options ? item.options.join(" ") : ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function render() {
    updateSummaryStats();
    const listEl = document.getElementById("questions-list");
    const countEl = document.getElementById("showing-count");
    if (!listEl) return;

    const items = getFilteredItems();
    const visibleItems = items.slice(0, state.renderLimit);
    if (countEl) {
      countEl.textContent = items.length > state.renderLimit
        ? `Showing ${visibleItems.length} of ${items.length} matching questions (total bank: ${ALL_ITEMS.length})`
        : `Showing ${items.length} of ${ALL_ITEMS.length} questions`;
    }

    if (!items.length) {
      listEl.innerHTML = `<div class="q-card" style="text-align:center;padding:36px">
        <strong>No matching questions found.</strong>
        <p style="color:var(--text-muted);margin:8px 0 0">Try clearing filters or switching tabs.</p>
      </div>`;
      return;
    }

    const rootPrefix = getRootPrefix();
    listEl.innerHTML = visibleItems.map(item => {
      const isBookmarked = !!bookmarks[item.id];
      const isRevealed = !!state.revealed[item.id];
      const subjId = item.subject || "os";
      const phaseLink = item.chapterHref
        ? `${rootPrefix}${subjId}/${item.chapterHref}`
        : `${rootPrefix}${subjId}/index.html`;

      if (item.kind === "mcq") {
        return renderMcqCard(item, {
          ansState: mcqAnswers[item.id],
          isRevealed,
          isBookmarked,
          showPhaseTag: true
        });
      } else {
        const mastered = !!iqMastered[item.id];
        return `<article class="q-card" id="card-${item.id}">
          <div class="q-head">
            <div class="q-meta">
              <span class="q-id">${item.id}</span>
              <span class="badge badge-med">${escapeHtml(subjId.toUpperCase())} • Interview Q</span>
              <a class="q-phase-tag" href="${phaseLink}">${escapeHtml(item.phase)}</a>
              <span class="badge ${diffBadgeClass(item.difficulty)}">${item.difficulty}</span>
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="icon-btn ${mastered ? "active" : ""}" data-master-iq="${item.id}">
                ${mastered ? "✓ Mastered" : "○ Mark Mastered"}
              </button>
              <button type="button" class="icon-btn ${isBookmarked ? "active" : ""}" data-bookmark="${item.id}" title="Bookmark question">
                ${isBookmarked ? "★ Saved" : "☆ Save"}
              </button>
            </div>
          </div>
          <div class="q-prompt">${formatRichText(item.question)}</div>
          <div class="q-actions-row">
            <button type="button" class="reveal-btn" data-reveal="${item.id}" aria-expanded="${isRevealed}">
              ${isRevealed ? "▲ Hide Answer & Explanation" : "▼ Reveal Answer & Explanation"}
            </button>
          </div>
          <div class="solution-box ${isRevealed ? "revealed" : ""}" id="sol-${item.id}">
            <div class="solution-answer-line">Model Interview Answer</div>
            <div>${formatRichText(item.answer)}</div>
          </div>
        </article>`;
      }
    }).join("") + (items.length > state.renderLimit
      ? `<div class="q-card" style="text-align:center;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center">
          <span style="color:var(--text-muted);font-size:0.9rem">${items.length - state.renderLimit} more matching question(s) available</span>
          <button type="button" class="btn btn-primary" data-load-more="100">Show 100 More</button>
          <button type="button" class="btn" data-load-more="all">Show All Remaining (${items.length})</button>
        </div>`
      : "");
  }

  function bindEvents() {
    document.querySelectorAll("[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tab = btn.getAttribute("data-tab");
        state.renderLimit = 100;
        document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b === btn));
        render();
      });
    });

    document.getElementById("filter-subject")?.addEventListener("change", (e) => {
      state.subject = e.target.value;
      state.phase = "all";
      state.topic = "all";
      state.renderLimit = 100;
      populatePhaseDropdown();
      populateTopicDropdown();
      render();
    });
    document.getElementById("filter-phase")?.addEventListener("change", (e) => {
      state.phase = e.target.value;
      state.renderLimit = 100;
      populateTopicDropdown();
      render();
    });
    document.getElementById("filter-topic")?.addEventListener("change", (e) => {
      state.topic = e.target.value;
      state.renderLimit = 100;
      if (state.topic !== "all" && state.tab === "iq") {
        state.tab = "mcq";
        document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b.getAttribute("data-tab") === "mcq"));
      }
      render();
    });
    document.getElementById("filter-diff")?.addEventListener("change", (e) => {
      state.diff = e.target.value;
      state.renderLimit = 100;
      render();
    });
    document.getElementById("filter-status")?.addEventListener("change", (e) => {
      state.status = e.target.value;
      state.renderLimit = 100;
      render();
    });
    document.getElementById("filter-search")?.addEventListener("input", (e) => {
      state.query = e.target.value;
      state.renderLimit = 100;
      render();
    });

    document.getElementById("btn-shuffle")?.addEventListener("click", () => {
      const arr = [...ALL_ITEMS];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      state.order = arr;
      state.renderLimit = 100;
      render();
    });
    document.getElementById("btn-reveal-all")?.addEventListener("click", () => {
      getFilteredItems().slice(0, state.renderLimit).forEach(it => { state.revealed[it.id] = true; });
      render();
    });
    document.addEventListener("sde-progress-updated", () => {
      mcqAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
      iqMastered = loadJSON(STORAGE_KEYS.iqMastered, {});
      bookmarks = loadJSON(STORAGE_KEYS.bookmarks, {});
      render();
    });
    document.getElementById("btn-hide-all")?.addEventListener("click", () => {
      state.revealed = {};
      render();
    });
    document.getElementById("btn-reset-progress")?.addEventListener("click", () => {
      if (!confirm("Reset all saved MCQ attempts, mastered flags, and bookmarks?")) return;
      mcqAnswers = {};
      iqMastered = {};
      bookmarks = {};
      state.revealed = {};
      saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
      saveJSON(STORAGE_KEYS.iqMastered, iqMastered);
      saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
      render();
    });

    document.getElementById("questions-list")?.addEventListener("click", (e) => {
      const loadMoreBtn = e.target.closest("[data-load-more]");
      if (loadMoreBtn) {
        const mode = loadMoreBtn.getAttribute("data-load-more");
        state.renderLimit = mode === "all" ? ALL_ITEMS.length : state.renderLimit + parseInt(mode, 10);
        render();
        return;
      }
      const optBtn = e.target.closest("[data-choose-opt]");
      if (optBtn) {
        const [qid, idxStr] = optBtn.getAttribute("data-choose-opt").split(":");
        const choice = parseInt(idxStr, 10);
        const item = ALL_ITEMS.find(x => x.id === qid);
        if (item) {
          mcqAnswers[qid] = { choice, correct: choice === item.answer };
          saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
          render();
        }
        return;
      }
      const revBtn = e.target.closest("[data-reveal]");
      if (revBtn) {
        const qid = revBtn.getAttribute("data-reveal");
        state.revealed[qid] = !state.revealed[qid];
        render();
        return;
      }
      const clearBtn = e.target.closest("[data-clear-mcq]");
      if (clearBtn) {
        const qid = clearBtn.getAttribute("data-clear-mcq");
        delete mcqAnswers[qid];
        delete state.revealed[qid];
        saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
        render();
        return;
      }
      const masterBtn = e.target.closest("[data-master-iq]");
      if (masterBtn) {
        const qid = masterBtn.getAttribute("data-master-iq");
        iqMastered[qid] = !iqMastered[qid];
        saveJSON(STORAGE_KEYS.iqMastered, iqMastered);
        render();
        return;
      }
      const bmBtn = e.target.closest("[data-bookmark]");
      if (bmBtn) {
        const qid = bmBtn.getAttribute("data-bookmark");
        bookmarks[qid] = !bookmarks[qid];
        saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
        render();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyInitialUrlState();
    const subjSelect = document.getElementById("filter-subject");
    if (subjSelect) subjSelect.value = state.subject;
    populatePhaseDropdown();
    populateTopicDropdown();

    document.querySelectorAll("[data-tab]").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.tab);
    });
    const phaseSelect = document.getElementById("filter-phase");
    if (phaseSelect) phaseSelect.value = state.phase;
    const topicSelect = document.getElementById("filter-topic");
    if (topicSelect) topicSelect.value = state.topic;

    bindEvents();
    render();
  });
})();
