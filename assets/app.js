/* =========================================================
   CS & SDE Complete Study Book — Core Interactive Engine
   100% Offline (file://) Multi-Subject Study & Revision App
   ========================================================= */

(function () {
  const SUBJECTS = {
    os:   { id: "os",   code: "OS",   name: "Operating Systems",           totalChapters: 19 },
    cn:   { id: "cn",   code: "CN",   name: "Computer Networks",           totalChapters: 10 },
    dbms: { id: "dbms", code: "DBMS", name: "Database Management Systems", totalChapters: 12 },
    oop:  { id: "oop",  code: "OOP",  name: "Object-Oriented Programming", totalChapters: 9 },
    lld:  { id: "lld",  code: "LLD",  name: "Low-Level Design",            totalChapters: 10 },
    hld:  { id: "hld",  code: "HLD",  name: "High-Level System Design",    totalChapters: 11 },
    dsa:  { id: "dsa",  code: "DSA",  name: "Data Structures & Algorithms",totalChapters: 10 }
  };

  const STORAGE_KEYS = {
    theme: "sde_book_theme",
    fontSize: "sde_book_font_size",
    focus: "sde_book_focus_mode",
    completed: "sde_book_completed_chapters",
    mcqAnswers: "sde_book_mcq_answers",
    iqMastered: "sde_book_iq_mastered",
    bookmarks: "sde_book_bookmarks"
  };

  function getRootPrefix() {
    return document.body?.dataset?.rootPrefix || "./";
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  // ---- 10 Research-Backed Reading & Screen Color Modes ----
  const THEME_LIST = [
    { id: "light", group: "day", icon: "☀", label: "Crisp Light", screenTip: "Bright rooms & standard IPS monitors", swatches: ["#f8fafc", "#4f46e5", "#0f172a"], themeColor: "#ffffff" },
    { id: "warm-paper", group: "day", icon: "📄", label: "Warm Paper", screenTip: "Long study sessions • zero glare", swatches: ["#f4efe4", "#2e4f8f", "#262320"], themeColor: "#fbf8f1" },
    { id: "mint-sage", group: "day", icon: "🌿", label: "Soft Mint", screenTip: "Visual stress & eye fatigue relief", swatches: ["#ecf3ed", "#1e6346", "#1b2820"], themeColor: "#f5faf6" },
    { id: "sepia", group: "day", icon: "📖", label: "Classic Sepia", screenTip: "Book-like low-blue parchment", swatches: ["#f6efe2", "#9a3412", "#2e241b"], themeColor: "#fcf8ef" },
    { id: "daylight-tn", group: "day", icon: "🔆", label: "High-Clarity Matte", screenTip: "Matte LCD angles, E-Ink & daylight", swatches: ["#fafafa", "#1d4ed8", "#111111"], themeColor: "#ffffff" },
    { id: "dark-sepia", group: "night", icon: "☕", label: "Dark Sepia", screenTip: "Late-night low blue light", swatches: ["#18120d", "#e59252", "#ede0ce"], themeColor: "#221a13" },
    { id: "soft-charcoal", group: "night", icon: "🌑", label: "Soft Charcoal", screenTip: "Anti-halation matte dark", swatches: ["#1c1d1f", "#8bb8fc", "#dcdad5"], themeColor: "#242629" },
    { id: "nordic-slate", group: "night", icon: "🌲", label: "Nordic Dusk", screenTip: "Calm low-glare slate", swatches: ["#182026", "#6cc9ba", "#d7e1e8"], themeColor: "#202a32" },
    { id: "dark", group: "night", icon: "☾", label: "Dark Slate", screenTip: "Balanced deep navy dark mode", swatches: ["#0b1120", "#9aa4fb", "#e2e8f0"], themeColor: "#111827" },
    { id: "oled-night", group: "night", icon: "🌌", label: "OLED Night", screenTip: "OLED panels • warm cream ink", swatches: ["#060608", "#d99a52", "#d8cfbe"], themeColor: "#0e0f13" }
  ];
  const THEMES = THEME_LIST.map(t => t.id);
  const THEME_MAP = Object.fromEntries(THEME_LIST.map(t => [t.id, t]));
  let closeThemeMenu = () => {};
  let isThemeMenuOpen = () => false;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));
  }

  function syncThemeColorMeta(meta) {
    const tc = document.querySelector && document.querySelector('meta[name="theme-color"]');
    if (tc && meta && meta.themeColor) tc.setAttribute("content", meta.themeColor);
  }

  function updateThemePickerUI(activeId) {
    const btn = document.getElementById("theme-toggle");
    const meta = THEME_MAP[activeId] || THEME_LIST[0];
    if (btn) {
      btn.innerHTML = `<span class="btn-icon" aria-hidden="true">${meta.icon}</span><span class="theme-btn-text">${escapeHtml(meta.label)}</span><span class="btn-caret" aria-hidden="true">▾</span>`;
      btn.title = `Theme: ${meta.label} (${meta.screenTip}) — Click to choose or Shift+Click to cycle`;
      btn.setAttribute("aria-label", `Theme: ${meta.label}. Click to choose color mode`);
    }
    syncThemeColorMeta(meta);
    const menu = document.getElementById("theme-picker-menu");
    if (menu) {
      menu.querySelectorAll("[data-theme-choice]").forEach(opt => {
        const isActive = opt.getAttribute("data-theme-choice") === meta.id;
        opt.classList.toggle("active", isActive);
        opt.setAttribute("aria-checked", isActive ? "true" : "false");
        const chk = opt.querySelector(".theme-opt-check");
        if (chk) chk.textContent = isActive ? "✓" : "";
      });
    }
  }

  function applyTheme(theme) {
    if (!THEMES.includes(theme)) theme = "light";
    document.documentElement.setAttribute("data-theme", theme);
    saveJSON(STORAGE_KEYS.theme, theme);
    updateThemePickerUI(theme);
  }

  function cycleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    applyTheme(next);
  }

  function initThemePicker() {
    const btn = document.getElementById("theme-toggle");
    if (!btn || !btn.parentNode) return;

    const wrap = document.createElement("span");
    wrap.className = "theme-picker-wrap";
    btn.parentNode.insertBefore(wrap, btn);
    wrap.appendChild(btn);

    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");

    const renderGroup = (groupKey) => THEME_LIST
      .filter(t => t.group === groupKey)
      .map(t => {
        const [bg, acc, fg] = t.swatches;
        return `<button type="button" class="theme-opt-btn" role="menuitemradio" aria-checked="false" data-theme-choice="${t.id}">
          <span class="theme-swatches" style="background:${bg}">
            <span class="theme-swatch-dot" style="background:${fg}"></span>
            <span class="theme-swatch-dot" style="background:${acc}"></span>
          </span>
          <span class="theme-opt-info">
            <span class="theme-opt-name"><span>${t.icon} ${escapeHtml(t.label)}</span><span class="theme-opt-check"></span></span>
            <span class="theme-opt-tip">${escapeHtml(t.screenTip)}</span>
          </span>
        </button>`;
      }).join("");

    const menu = document.createElement("div");
    menu.id = "theme-picker-menu";
    menu.className = "theme-picker-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Reading and screen color modes");
    menu.innerHTML = `
      <div class="theme-picker-head">
        <div>
          <div class="theme-picker-title">Reading &amp; Screen Color Modes</div>
          <div class="theme-picker-sub">Tuned for display type, ambient light &amp; long study comfort</div>
        </div>
        <button type="button" class="icon-btn" data-theme-next title="Cycle to next color mode">↻ Next</button>
      </div>
      <div class="theme-picker-group-label">☀ Daylight &amp; Paper (Zero Halation)</div>
      <div class="theme-picker-grid">${renderGroup("day")}</div>
      <div class="theme-picker-group-label">🌙 Dim &amp; Night (Low Glare)</div>
      <div class="theme-picker-grid">${renderGroup("night")}</div>
      <div class="theme-picker-font-row">
        <span>Text Size</span>
        <div class="theme-picker-font-btns">
          <button type="button" class="icon-btn" data-font-step="-1" aria-label="Decrease font size">A-</button>
          <span id="theme-font-size-val">16.5px</span>
          <button type="button" class="icon-btn" data-font-step="1" aria-label="Increase font size">A+</button>
        </div>
      </div>
    `;
    wrap.appendChild(menu);

    function setMenuOpen(open) {
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("theme-menu-open", open);
    }

    isThemeMenuOpen = () => menu.classList.contains("open");
    closeThemeMenu = (restoreFocus) => {
      if (!menu.classList.contains("open")) return;
      const focusInside = menu.contains && menu.contains(document.activeElement);
      setMenuOpen(false);
      if (restoreFocus && focusInside && typeof btn.focus === "function") {
        btn.focus();
      }
    };

    function getMenuItems() {
      return Array.from(menu.querySelectorAll("[data-theme-choice]"));
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.shiftKey) {
        cycleTheme();
        return;
      }
      setMenuOpen(!menu.classList.contains("open"));
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setMenuOpen(true);
        const items = getMenuItems();
        const target = e.key === "ArrowUp" ? items[items.length - 1] : items[0];
        if (target && typeof target.focus === "function") target.focus();
      }
    });

    menu.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.closest("[data-theme-next]")) {
        cycleTheme();
        return;
      }
      const fontBtn = e.target.closest("[data-font-step]");
      if (fontBtn) {
        const delta = parseFloat(fontBtn.getAttribute("data-font-step")) || 0;
        applyFontSize(loadJSON(STORAGE_KEYS.fontSize, 16.5) + delta);
        return;
      }
      const choiceBtn = e.target.closest("[data-theme-choice]");
      if (choiceBtn) {
        applyTheme(choiceBtn.getAttribute("data-theme-choice"));
        setMenuOpen(false);
        if (typeof btn.focus === "function") btn.focus();
      }
    });

    menu.addEventListener("keydown", (e) => {
      const items = getMenuItems();
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = items[(idx + 1) % items.length];
        if (next && typeof next.focus === "function") next.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = items[(idx <= 0 ? items.length - 1 : idx - 1)];
        if (prev && typeof prev.focus === "function") prev.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        if (items[0] && typeof items[0].focus === "function") items[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        const last = items[items.length - 1];
        if (last && typeof last.focus === "function") last.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) closeThemeMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeThemeMenu(true);
    });
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEYS.theme) {
        const next = loadJSON(STORAGE_KEYS.theme, "light");
        const valid = THEMES.includes(next) ? next : "light";
        document.documentElement.setAttribute("data-theme", valid);
        updateThemePickerUI(valid);
      }
    });

    updateThemePickerUI(document.documentElement.getAttribute("data-theme") || "light");
  }

  // ---- Font Sizing & Focus Mode ----
  function applyFontSize(px) {
    px = Math.max(13, Math.min(22, px));
    document.documentElement.style.setProperty("--content-size", px + "px");
    saveJSON(STORAGE_KEYS.fontSize, px);
    const readout = document.getElementById("theme-font-size-val");
    if (readout) readout.textContent = `${px}px`;
  }

  function applyFocusMode(enabled) {
    document.body.classList.toggle("focus-mode", !!enabled);
    saveJSON(STORAGE_KEYS.focus, !!enabled);
    const btn = document.getElementById("focus-toggle");
    if (btn) {
      btn.classList.toggle("active", !!enabled);
      btn.textContent = enabled ? "Exit Focus (F)" : "Focus (F)";
    }
  }

  // ---- Reading Progress & Scroll Spy ----
  function initReadProgress() {
    const bar = document.getElementById("read-progress");
    if (!bar) return;
    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = pct + "%";
    }, { passive: true });
  }

  function initScrollSpy() {
    const tocLinks = Array.from(document.querySelectorAll(".toc-list a"));
    if (!tocLinks.length) return;
    const headings = tocLinks
      .map(a => document.getElementById(a.getAttribute("href").slice(1)))
      .filter(Boolean);

    window.addEventListener("scroll", () => {
      let current = headings[0];
      const offset = 110;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= offset) {
          current = h;
        }
      }
      tocLinks.forEach(a => {
        a.classList.toggle("active", current && a.getAttribute("href") === "#" + current.id);
      });
    }, { passive: true });
  }

  function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCodeCopy() {
    document.querySelectorAll(".copy-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const pre = btn.closest(".code-wrap")?.querySelector("pre");
        if (!pre) return;
        const orig = btn.textContent;
        copyTextWithFallback(pre.innerText).then(() => {
          btn.textContent = "Copied!";
          setTimeout(() => { btn.textContent = orig; }, 1200);
        }).catch(() => {
          btn.textContent = "Select & Copy";
          setTimeout(() => { btn.textContent = orig; }, 1400);
        });
      });
    });
  }

  function exportStudyProgress() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      theme: loadJSON(STORAGE_KEYS.theme, "light"),
      fontSize: loadJSON(STORAGE_KEYS.fontSize, 16.5),
      completed: loadJSON(STORAGE_KEYS.completed, {}),
      mcqAnswers: loadJSON(STORAGE_KEYS.mcqAnswers, {}),
      iqMastered: loadJSON(STORAGE_KEYS.iqMastered, {}),
      bookmarks: loadJSON(STORAGE_KEYS.bookmarks, {})
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sde-mastery-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function initProgressBackup() {
    const exportBtns = Array.from(document.querySelectorAll("[data-export-progress]"));
    const importBtns = Array.from(document.querySelectorAll("[data-import-progress]"));
    const fileInput = document.getElementById("import-progress-file");
    exportBtns.forEach(btn => btn.addEventListener("click", exportStudyProgress));
    if (importBtns.length && fileInput) {
      importBtns.forEach(btn => btn.addEventListener("click", () => {
        fileInput.value = "";
        fileInput.click();
      }));
      fileInput.addEventListener("change", () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result || "{}"));
            if (!data || typeof data !== "object") throw new Error("Invalid JSON backup");
            if (data.theme) applyTheme(data.theme);
            if (typeof data.fontSize === "number") applyFontSize(data.fontSize);
            if (data.completed && typeof data.completed === "object") saveJSON(STORAGE_KEYS.completed, data.completed);
            if (data.mcqAnswers && typeof data.mcqAnswers === "object") saveJSON(STORAGE_KEYS.mcqAnswers, data.mcqAnswers);
            if (data.iqMastered && typeof data.iqMastered === "object") saveJSON(STORAGE_KEYS.iqMastered, data.iqMastered);
            if (data.bookmarks && typeof data.bookmarks === "object") saveJSON(STORAGE_KEYS.bookmarks, data.bookmarks);
            document.dispatchEvent(new CustomEvent("sde-progress-updated"));
            alert("Progress backup restored cleanly!");
          } catch (err) {
            alert("Could not import backup file: " + (err && err.message ? err.message : "Invalid JSON"));
          }
        };
        reader.readAsText(file);
      });
    }
  }

  // ---- Multi-Subject Chapter Completion & KPI Stats ----
  function initPhaseCompletion() {
    const completed = loadJSON(STORAGE_KEYS.completed, {});
    const answers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
    const mastered = loadJSON(STORAGE_KEYS.iqMastered, {});

    function refreshAll() {
      const curCompleted = loadJSON(STORAGE_KEYS.completed, {});
      const curAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
      const curMastered = loadJSON(STORAGE_KEYS.iqMastered, {});

      document.querySelectorAll("[data-toggle-phase]").forEach(btn => {
        const id = btn.getAttribute("data-toggle-phase");
        const isDone = !!curCompleted[id];
        btn.classList.toggle("completed", isDone);
        btn.innerHTML = isDone ? "✓ Completed" : "○ Mark Completed";
      });
      document.querySelectorAll("[data-phase-dot]").forEach(dot => {
        const id = dot.getAttribute("data-phase-dot");
        dot.classList.toggle("completed", !!curCompleted[id]);
      });

      const totalChaptersAll = Object.values(SUBJECTS).reduce((acc, s) => acc + s.totalChapters, 0);
      const doneTotal = Object.entries(curCompleted).filter(([, v]) => !!v).length;

      const globalChapEl = document.getElementById("stat-chapters-done");
      if (globalChapEl) {
        const tot = parseInt(globalChapEl.dataset.total || String(totalChaptersAll), 10);
        globalChapEl.textContent = `${doneTotal} / ${tot}`;
      }
      const mcqStatEl = document.getElementById("stat-mcqs-done");
      if (mcqStatEl) {
        const answeredCount = Object.keys(curAnswers).length;
        const totalMcqs = parseInt(mcqStatEl.dataset.total || String((window.STUDY_MCQS || []).length), 10);
        mcqStatEl.textContent = `${answeredCount} / ${totalMcqs}`;
      }
      const iqStatEl = document.getElementById("stat-iq-done");
      if (iqStatEl) {
        const count = Object.values(curMastered).filter(Boolean).length;
        const totalIq = parseInt(iqStatEl.dataset.total || String((window.STUDY_IQS || []).length), 10);
        iqStatEl.textContent = `${count} / ${totalIq}`;
      }

      // Per-subject progress cards & bars
      Object.values(SUBJECTS).forEach(subj => {
        const prefix = subj.id + ":";
        const doneSubj = Object.entries(curCompleted).filter(([k, v]) => v && k.startsWith(prefix)).length;
        const pct = subj.totalChapters > 0 ? Math.round((doneSubj / subj.totalChapters) * 100) : 0;
        document.querySelectorAll(`[data-subject-progress="${subj.id}"]`).forEach(el => {
          el.textContent = `${doneSubj} / ${subj.totalChapters} Chapters (${pct}%)`;
        });
        document.querySelectorAll(`[data-subject-bar="${subj.id}"]`).forEach(el => {
          el.style.width = `${pct}%`;
        });
      });

      // Subject Index page KPIs
      const curSubj = document.body?.dataset?.subject;
      if (curSubj && SUBJECTS[curSubj]) {
        const prefix = curSubj + ":";
        const doneSubj = Object.entries(curCompleted).filter(([k, v]) => v && k.startsWith(prefix)).length;
        const subjChapEl = document.getElementById("subj-stat-chapters");
        if (subjChapEl) {
          subjChapEl.textContent = `${doneSubj} / ${SUBJECTS[curSubj].totalChapters}`;
        }
        const subjMcqEl = document.getElementById("subj-stat-mcqs");
        if (subjMcqEl && Array.isArray(window.STUDY_MCQS)) {
          const items = window.STUDY_MCQS.filter(q => q.subject === curSubj);
          const ans = items.filter(q => !!curAnswers[q.id]).length;
          subjMcqEl.textContent = `${ans} / ${items.length}`;
        }
        const subjIqEl = document.getElementById("subj-stat-iqs");
        if (subjIqEl && Array.isArray(window.STUDY_IQS)) {
          const items = window.STUDY_IQS.filter(q => q.subject === curSubj);
          const mas = items.filter(q => !!curMastered[q.id]).length;
          subjIqEl.textContent = `${mas} / ${items.length}`;
        }
      }
    }

    document.querySelectorAll("[data-toggle-phase]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cur = loadJSON(STORAGE_KEYS.completed, {});
        const id = btn.getAttribute("data-toggle-phase");
        cur[id] = !cur[id];
        saveJSON(STORAGE_KEYS.completed, cur);
        refreshAll();
      });
    });

    document.addEventListener("sde-progress-updated", refreshAll);
    refreshAll();
  }

  // ---- Global Quick Search Across ALL 7 Subjects (Ctrl+K or /) ----
  function initQuickSearch() {
    const modal = document.getElementById("search-modal-backdrop");
    const openBtn = document.getElementById("search-open-btn");
    const input = document.getElementById("search-modal-input");
    const resultsBox = document.getElementById("search-results");
    if (!modal || !input || !resultsBox) return;

    if (openBtn) {
      openBtn.setAttribute("aria-label", "Quick search across all 7 subjects");
      openBtn.innerHTML = `<span class="search-btn-icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line></svg></span><span class="search-btn-label">Search (/)</span>`;
    }

    const modalCard = modal.querySelector(".search-modal");
    if (modalCard && !modalCard.querySelector(".search-modal-foot")) {
      const foot = document.createElement("div");
      foot.className = "search-modal-foot";
      foot.innerHTML = `<span><kbd>↑</kbd> <kbd>↓</kbd> navigate &middot; <kbd>↵</kbd> open &middot; <kbd>Esc</kbd> close</span><span>All 7 CS &amp; SDE subjects</span>`;
      modalCard.appendChild(foot);
    }

    const rootPrefix = getRootPrefix();
    const items = window.STUDY_SEARCH_INDEX || [];

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const filtered = q
        ? items.filter(it =>
            it.title.toLowerCase().includes(q) ||
            (it.meta || "").toLowerCase().includes(q) ||
            (it.subjectName || "").toLowerCase().includes(q) ||
            (it.subject || "").toLowerCase().includes(q)
          ).slice(0, 40)
        : items.slice(0, 24);

      if (!filtered.length) {
        resultsBox.innerHTML = `<div style="padding:16px;color:var(--text-muted)">No matching topics found across the 7 subjects.</div>`;
        return;
      }

      resultsBox.innerHTML = filtered.map(it => {
        const href = rootPrefix + it.href;
        const badge = it.subject ? `<span class="badge badge-med">${escapeHtml(it.subject.toUpperCase())}</span>` : "";
        return `<a class="search-item" href="${href}">
          <div>
            <div class="search-item-title">${escapeHtml(it.title)}</div>
            <div class="search-item-meta">${escapeHtml(it.meta || it.subjectName || "")}</div>
          </div>
          ${badge}
        </a>`;
      }).join("");
    }

    let lastFocus = null;
    let activeIdx = -1;

    function updateActiveResult() {
      const links = Array.from(resultsBox.querySelectorAll(".search-item"));
      links.forEach((el, i) => {
        const isAct = i === activeIdx;
        el.classList.toggle("active", isAct);
        if (isAct && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
      });
    }

    function openSearch() {
      closeThemeMenu(false);
      lastFocus = document.activeElement;
      activeIdx = -1;
      modal.classList.add("open");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("role", "dialog");
      input.value = "";
      renderResults("");
      setTimeout(() => input.focus(), 30);
    }

    function closeSearch() {
      modal.classList.remove("open");
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    }

    openBtn?.addEventListener("click", openSearch);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSearch();
    });
    resultsBox.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeSearch();
    });
    input.addEventListener("input", () => {
      activeIdx = -1;
      renderResults(input.value);
    });
    input.addEventListener("keydown", (e) => {
      const links = Array.from(resultsBox.querySelectorAll(".search-item"));
      if (e.key === "ArrowDown" && links.length) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % links.length;
        updateActiveResult();
      } else if (e.key === "ArrowUp" && links.length) {
        e.preventDefault();
        activeIdx = activeIdx <= 0 ? links.length - 1 : activeIdx - 1;
        updateActiveResult();
      } else if (e.key === "Enter" && activeIdx >= 0 && links[activeIdx]) {
        e.preventDefault();
        links[activeIdx].click();
      }
    });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      } else if (!typing && e.key === "/") {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape") {
        if (modal.classList.contains("open")) closeSearch();
      } else if (!typing && e.key.toLowerCase() === "f" && !isThemeMenuOpen()) {
        e.preventDefault();
        applyFocusMode(!document.body.classList.contains("focus-mode"));
      }
    });
  }

  // ---- Rich Text Formatter ----
  function formatRichText(text) {
    const parts = [];
    const codeFenceRe = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
    let lastIdx = 0;
    let m;
    while ((m = codeFenceRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        parts.push({ type: "text", val: text.slice(lastIdx, m.index) });
      }
      parts.push({ type: "code", lang: m[1] || "code", val: m[2] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < text.length) {
      parts.push({ type: "text", val: text.slice(lastIdx) });
    }

    return parts.map(p => {
      if (p.type === "code") {
        return `<div class="code-wrap"><pre><code>${escapeHtml(p.val)}</code></pre></div>`;
      }
      let s = escapeHtml(p.val);
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/(^|[\s(])\*([^*]+)\*/g, "$1<em>$2</em>");
      return s.replace(/\n/g, "<br>");
    }).join("");
  }

  function diffBadgeClass(diff) {
    if (diff === "Hard") return "badge-vhigh";
    if (diff === "Medium") return "badge-high";
    return "badge-easy";
  }

  function renderMcqCard(item, opts) {
    const { ansState, isRevealed, isBookmarked, indexLabel, showPhaseTag } = opts;
    const letters = ["A", "B", "C", "D"];
    const rootPrefix = getRootPrefix();
    const subjId = item.subject || "os";
    const chapterLink = item.chapterHref
      ? `${rootPrefix}${subjId}/${item.chapterHref}`
      : `${rootPrefix}${subjId}/index.html`;

    const optionsHtml = item.options.map((opt, idx) => {
      let cls = "option-btn";
      if (ansState && idx === ansState.choice) {
        cls += ansState.correct ? " selected-correct" : " selected-wrong";
      } else if (isRevealed && idx === item.answer) {
        cls += " show-correct-hint";
      }
      return `<button type="button" class="${cls}" data-choose-opt="${item.id}:${idx}">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${formatRichText(opt)}</span>
      </button>`;
    }).join("");

    let feedbackTag = "";
    if (ansState) {
      feedbackTag = ansState.correct
        ? `<span class="badge badge-easy">✓ Correct</span>`
        : `<span class="badge badge-vhigh">✗ Incorrect</span>`;
    }

    return `<article class="q-card" id="card-${item.id}">
      <div class="q-head">
        <div class="q-meta">
          ${indexLabel ? `<span class="q-id">${escapeHtml(indexLabel)}</span>` : ""}
          <span class="q-id" style="opacity:${indexLabel ? 0.72 : 1};font-size:${indexLabel ? "0.74rem" : "inherit"}">${item.id}</span>
          ${showPhaseTag && item.subject ? `<span class="badge badge-med">${escapeHtml(item.subject.toUpperCase())}</span>` : ""}
          ${showPhaseTag ? `<a class="q-phase-tag" href="${chapterLink}">${escapeHtml(item.phase)}</a>` : ""}
          ${showPhaseTag && item.topicTitle ? `<span class="q-phase-tag">${escapeHtml(item.topicTitle)}</span>` : ""}
          <span class="badge ${diffBadgeClass(item.difficulty)}">${item.difficulty}</span>
          ${feedbackTag}
        </div>
        <button type="button" class="icon-btn ${isBookmarked ? "active" : ""}" data-bookmark="${item.id}" title="Bookmark question">
          ${isBookmarked ? "★ Saved" : "☆ Save"}
        </button>
      </div>
      <div class="q-prompt">${formatRichText(item.question)}</div>
      <div class="options-list">${optionsHtml}</div>
      <div class="q-actions-row">
        <button type="button" class="reveal-btn" data-reveal="${item.id}" aria-expanded="${isRevealed}">
          ${isRevealed ? "▲ Hide Answer & Explanation" : "▼ Reveal Answer & Explanation"}
        </button>
        ${ansState ? `<button type="button" class="icon-btn" data-clear-mcq="${item.id}">Reset Attempt</button>` : ""}
      </div>
      <div class="solution-box ${isRevealed ? "revealed" : ""}" id="sol-${item.id}">
        <div class="solution-answer-line">Correct Answer: Option ${letters[item.answer]}</div>
        <div>${formatRichText(item.explanation)}</div>
      </div>
    </article>`;
  }

  // ---- Inline Topic MCQs on Chapter Pages ----
  function initTopicMcqs() {
    const sections = Array.from(document.querySelectorAll("[data-mcq-topic]"));
    if (!sections.length || !Array.isArray(window.STUDY_MCQS)) return;

    const allMcqs = window.STUDY_MCQS;
    let mcqAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
    let bookmarks = loadJSON(STORAGE_KEYS.bookmarks, {});
    const sectionState = new Map();

    function getFiltered(items, st) {
      return items.filter(q => {
        if (st.filter === "Easy" || st.filter === "Medium" || st.filter === "Hard") {
          return q.difficulty === st.filter;
        }
        if (st.filter === "wrong") {
          return mcqAnswers[q.id] && !mcqAnswers[q.id].correct;
        }
        if (st.filter === "unanswered") {
          return !mcqAnswers[q.id];
        }
        return true;
      });
    }

    function renderSection(sec) {
      const topicId = sec.getAttribute("data-mcq-topic");
      const topicTitle = sec.getAttribute("data-mcq-title") || ("Topic " + topicId);
      const items = allMcqs.filter(q => String(q.topicId) === String(topicId));
      const st = sectionState.get(sec);

      const total = items.length;
      const answeredCount = items.filter(q => !!mcqAnswers[q.id]).length;
      const correctCount = items.filter(q => mcqAnswers[q.id]?.correct).length;
      const wrongCount = answeredCount - correctCount;
      const filtered = getFiltered(items, st);

      const filterBtns = [
        { key: "all", label: `All (${total})` },
        { key: "Easy", label: `Easy (${items.filter(q => q.difficulty === "Easy").length})` },
        { key: "Medium", label: `Medium (${items.filter(q => q.difficulty === "Medium").length})` },
        { key: "Hard", label: `Hard (${items.filter(q => q.difficulty === "Hard").length})` },
        { key: "unanswered", label: `Unanswered (${total - answeredCount})` },
        { key: "wrong", label: `Wrong (${wrongCount})` }
      ].map(f => `<button type="button" class="topic-filter-btn ${st.filter === f.key ? "active" : ""}" data-topic-filter="${f.key}">${f.label}</button>`).join("");

      const cardsHtml = filtered.length
        ? filtered.map((q) => {
            const qNum = items.indexOf(q) + 1;
            return renderMcqCard(q, {
              ansState: mcqAnswers[q.id],
              isRevealed: !!st.revealed[q.id],
              isBookmarked: !!bookmarks[q.id],
              indexLabel: `Q${qNum}`,
              showPhaseTag: false
            });
          }).join("")
        : `<div class="q-card" style="text-align:center;padding:24px;color:var(--text-muted)">No questions match this filter.</div>`;

      sec.classList.toggle("collapsed", !!st.collapsed);
      sec.innerHTML = `
        <div class="topic-mcq-head">
          <div class="topic-mcq-title-row">
            <h3 class="topic-mcq-title">📝 Topic Mastery Check (${total} MCQs) — ${escapeHtml(topicTitle)}</h3>
            <div class="topic-mcq-stats">
              <span class="topic-score-pill">${answeredCount} / ${total} Answered</span>
              <span class="topic-score-pill" style="color:var(--success)">✓ ${correctCount} Correct</span>
            </div>
          </div>
          <p class="topic-mcq-sub">${st.collapsed
            ? `Click below to reveal <strong>${total} practice MCQs</strong> for <strong>${escapeHtml(topicTitle)}</strong> (all answers &amp; explanations start hidden).`
            : `Test your mastery of <strong>${escapeHtml(topicTitle)}</strong> right after studying it. All answers &amp; explanations are <strong>hidden until clicked to reveal</strong>.`
          }</p>
          <div class="topic-mcq-reveal-bar">
            <button type="button" class="topic-reveal-mcqs-btn" data-topic-expand aria-expanded="false">▶ Click to Reveal ${total} MCQs</button>
          </div>
          <div class="topic-mcq-toolbar">
            <div class="topic-mcq-filters">${filterBtns}</div>
            <div class="topic-mcq-actions">
              <button type="button" class="icon-btn" data-topic-reveal-all>${filtered.length && filtered.every(q => st.revealed[q.id]) ? "▲ Hide All Answers" : "▼ Reveal All Answers"}</button>
              <button type="button" class="icon-btn" data-topic-hide-all>▲ Hide All</button>
              <button type="button" class="icon-btn" data-topic-reset>↺ Reset Topic</button>
              <button type="button" class="icon-btn" data-topic-collapse aria-expanded="true">▲ Hide MCQs</button>
            </div>
          </div>
        </div>
        <div class="topic-mcq-body">
          <div class="topic-mcq-list">${cardsHtml}</div>
        </div>
      `;
    }

    function openTargetSectionFromHash() {
      const hashId = window.location.hash ? window.location.hash.slice(1) : "";
      if (!hashId) return null;
      const targetSec = sections.find(s => s.id === hashId);
      if (targetSec) {
        const st = sectionState.get(targetSec);
        if (st && st.collapsed) {
          st.collapsed = false;
          renderSection(targetSec);
        }
        return targetSec;
      }
      return null;
    }

    sections.forEach(sec => {
      sectionState.set(sec, { filter: "all", revealed: {}, collapsed: true });
      renderSection(sec);

      sec.addEventListener("click", (e) => {
        const st = sectionState.get(sec);
        const topicId = sec.getAttribute("data-mcq-topic");
        const items = allMcqs.filter(q => String(q.topicId) === String(topicId));

        if (e.target.closest("[data-topic-expand]")) {
          st.collapsed = false;
          renderSection(sec);
          return;
        }
        const filterBtn = e.target.closest("[data-topic-filter]");
        if (filterBtn) {
          st.filter = filterBtn.getAttribute("data-topic-filter");
          st.collapsed = false;
          renderSection(sec);
          return;
        }
        if (e.target.closest("[data-topic-collapse]")) {
          st.collapsed = !st.collapsed;
          renderSection(sec);
          return;
        }
        if (e.target.closest("[data-topic-reveal-all]")) {
          const filtered = getFiltered(items, st);
          const allRevealed = filtered.length > 0 && filtered.every(q => st.revealed[q.id]);
          if (allRevealed) filtered.forEach(q => { delete st.revealed[q.id]; });
          else filtered.forEach(q => { st.revealed[q.id] = true; });
          st.collapsed = false;
          renderSection(sec);
          return;
        }
        if (e.target.closest("[data-topic-hide-all]")) {
          st.revealed = {};
          renderSection(sec);
          return;
        }
        if (e.target.closest("[data-topic-reset]")) {
          items.forEach(q => {
            delete mcqAnswers[q.id];
            delete st.revealed[q.id];
          });
          saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
          renderSection(sec);
          return;
        }
        const optBtn = e.target.closest("[data-choose-opt]");
        if (optBtn) {
          mcqAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
          const [qid, idxStr] = optBtn.getAttribute("data-choose-opt").split(":");
          const choice = parseInt(idxStr, 10);
          const item = items.find(x => x.id === qid);
          if (item) {
            mcqAnswers[qid] = { choice, correct: choice === item.answer };
            saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
            renderSection(sec);
          }
          return;
        }
        const revBtn = e.target.closest("[data-reveal]");
        if (revBtn) {
          const qid = revBtn.getAttribute("data-reveal");
          st.revealed[qid] = !st.revealed[qid];
          renderSection(sec);
          return;
        }
        const clearBtn = e.target.closest("[data-clear-mcq]");
        if (clearBtn) {
          mcqAnswers = loadJSON(STORAGE_KEYS.mcqAnswers, {});
          const qid = clearBtn.getAttribute("data-clear-mcq");
          delete mcqAnswers[qid];
          delete st.revealed[qid];
          saveJSON(STORAGE_KEYS.mcqAnswers, mcqAnswers);
          renderSection(sec);
          return;
        }
        const bmBtn = e.target.closest("[data-bookmark]");
        if (bmBtn) {
          bookmarks = loadJSON(STORAGE_KEYS.bookmarks, {});
          const qid = bmBtn.getAttribute("data-bookmark");
          bookmarks[qid] = !bookmarks[qid];
          saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
          renderSection(sec);
        }
      });
    });

    openTargetSectionFromHash();
    window.addEventListener("hashchange", () => {
      const opened = openTargetSectionFromHash();
      if (opened) {
        setTimeout(() => opened.scrollIntoView({ behavior: "auto", block: "start" }), 20);
      }
    });
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#mcqs-"]');
      if (!link) return;
      const targetSec = sections.find(s => "#" + s.id === link.getAttribute("href"));
      if (targetSec) {
        const st = sectionState.get(targetSec);
        if (st && st.collapsed) {
          st.collapsed = false;
          renderSection(targetSec);
        }
      }
    });
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "auto", block: "start" }), 20);
      }
    }
  }

  function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const sidebar = document.getElementById("sidebar");
    if (!toggle || !sidebar) return;

    let backdrop = document.querySelector(".sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "sidebar-backdrop";
      document.body.appendChild(backdrop);
    }

    function setDrawerOpen(open) {
      sidebar.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      document.body.classList.toggle("drawer-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.setAttribute("aria-controls", "sidebar");
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => setDrawerOpen(!sidebar.classList.contains("open")));
    backdrop.addEventListener("click", () => setDrawerOpen(false));
    sidebar.addEventListener("click", (e) => {
      if (e.target.closest("a")) setDrawerOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("open")) setDrawerOpen(false);
    });
  }

  function initDiagramLightbox() {
    const docImgs = Array.from(document.querySelectorAll(".doc-content .visual-figure img"));
    const galleryFigs = Array.from(document.querySelectorAll("#diagrams-gallery-grid .visual-figure"));
    if (!docImgs.length && !galleryFigs.length) return;

    const modal = document.createElement("div");
    modal.className = "img-lightbox";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Expanded diagram viewer");
    modal.innerHTML = `
      <div class="img-lightbox-bar">
        <span class="img-lightbox-caption" id="lightbox-caption"></span>
        <div class="img-lightbox-actions">
          <button type="button" class="icon-btn" id="lightbox-zoom-btn">Zoom 1.8×</button>
          <button type="button" class="icon-btn" id="lightbox-close-btn" aria-label="Close diagram viewer">✕ Close</button>
        </div>
      </div>
      <div class="img-lightbox-stage">
        <img id="lightbox-img" alt="">
      </div>
    `;
    document.body.appendChild(modal);

    const lbImg = modal.querySelector("#lightbox-img");
    const lbCap = modal.querySelector("#lightbox-caption");
    const zoomBtn = modal.querySelector("#lightbox-zoom-btn");
    const closeBtn = modal.querySelector("#lightbox-close-btn");

    function openLightbox(img) {
      if (!lbImg || !img) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "Diagram";
      if (lbCap) lbCap.textContent = img.alt || "Diagram";
      modal.classList.remove("zoomed");
      if (zoomBtn) zoomBtn.textContent = "Zoom 1.8×";
      modal.classList.add("open");
      document.body.classList.add("drawer-open");
    }

    function close() {
      modal.classList.remove("open", "zoomed");
      document.body.classList.remove("drawer-open");
      if (zoomBtn) zoomBtn.textContent = "Zoom 1.8×";
    }

    docImgs.forEach(img => {
      img.classList.add("zoomable-img");
      img.addEventListener("click", () => openLightbox(img));
    });

    galleryFigs.forEach(fig => {
      const img = fig.querySelector("img");
      const capRow = fig.querySelector("figcaption > div");
      if (!img || !capRow) return;
      const zbtn = document.createElement("button");
      zbtn.type = "button";
      zbtn.className = "diagram-zoom-btn";
      zbtn.textContent = "🔍 Zoom";
      zbtn.setAttribute("aria-label", `Zoom ${img.alt || "diagram"}`);
      zbtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openLightbox(img);
      });
      capRow.appendChild(zbtn);
    });

    zoomBtn?.addEventListener("click", () => {
      const z = modal.classList.toggle("zoomed");
      zoomBtn.textContent = z ? "Fit Screen" : "Zoom 1.8×";
    });
    closeBtn?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.classList.contains("img-lightbox-stage")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) close();
    });
  }

  function initBackToTop() {
    if (document.getElementById("back-to-top-btn")) return;
    const btn = document.createElement("button");
    btn.id = "back-to-top-btn";
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "Scroll back to top");
    btn.textContent = "↑ Top";
    document.body.appendChild(btn);

    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    window.addEventListener("scroll", () => {
      btn.classList.toggle("visible", window.scrollY > 520);
    }, { passive: true });
  }

  function initHashDetails() {
    function openTarget() {
      const id = window.location.hash ? window.location.hash.slice(1) : "";
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      const det = el.closest("details");
      if (det) det.open = true;
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
  }

  // ---- Diagrams Atlas Live Subject & Keyword Filter ----
  function initDiagramsFilter() {
    const grid = document.getElementById("diagrams-gallery-grid");
    const searchInput = document.getElementById("diagram-search");
    const pills = Array.from(document.querySelectorAll("[data-diagram-subj]"));
    const countEl = document.getElementById("diagrams-showing-count");
    if (!grid || !pills.length) return;

    let activeSubj = new URLSearchParams(window.location.search).get("subject") || "all";
    let query = "";

    function applyFilter() {
      const cards = Array.from(grid.querySelectorAll("[data-subj]"));
      const q = query.trim().toLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const s = card.getAttribute("data-subj");
        const txt = (card.textContent || "").toLowerCase();
        const okSubj = activeSubj === "all" || s === activeSubj;
        const okQ = !q || txt.includes(q);
        const vis = okSubj && okQ;
        card.style.display = vis ? "flex" : "none";
        if (vis) shown++;
      });
      pills.forEach(p => p.classList.toggle("active", p.getAttribute("data-diagram-subj") === activeSubj));
      if (countEl) countEl.textContent = `Showing ${shown} of ${cards.length} diagrams & illustrations`;
    }

    pills.forEach(p => p.addEventListener("click", () => {
      activeSubj = p.getAttribute("data-diagram-subj");
      applyFilter();
    }));
    searchInput?.addEventListener("input", (e) => {
      query = e.target.value;
      applyFilter();
    });
    applyFilter();
  }

  function initWideTables() {
    document.querySelectorAll(".table-wrap").forEach(wrap => {
      const ths = wrap.querySelectorAll("thead tr:first-child th");
      if (ths && ths.length >= 6) wrap.classList.add("table-wide");
    });
  }

  function initReadingTime() {
    const content = document.querySelector(".doc-content");
    const bar = document.querySelector(".doc-header-bar");
    if (!content || !bar || bar.querySelector(".read-time-pill")) return;
    const words = (content.textContent || "").trim().split(/\s+/).filter(Boolean).length;
    if (words < 120) return;
    const mins = Math.max(1, Math.round(words / 210));
    const pill = document.createElement("span");
    pill.className = "read-time-pill";
    pill.textContent = `~${mins} min read`;
    pill.title = `Estimated reading time (~${words.toLocaleString()} words at 210 wpm)`;
    const leftGroup = bar.firstElementChild;
    if (leftGroup && leftGroup.tagName === "DIV") {
      leftGroup.appendChild(pill);
    } else {
      bar.appendChild(pill);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(loadJSON(STORAGE_KEYS.theme, "light"));
    initThemePicker();
    applyFontSize(loadJSON(STORAGE_KEYS.fontSize, 16.5));
    applyFocusMode(loadJSON(STORAGE_KEYS.focus, false));
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => document.documentElement.classList.add("theme-ready"));
    } else {
      document.documentElement.classList.add("theme-ready");
    }

    document.getElementById("font-dec")?.addEventListener("click", () => {
      applyFontSize(loadJSON(STORAGE_KEYS.fontSize, 16.5) - 1);
    });
    document.getElementById("font-inc")?.addEventListener("click", () => {
      applyFontSize(loadJSON(STORAGE_KEYS.fontSize, 16.5) + 1);
    });
    document.getElementById("focus-toggle")?.addEventListener("click", () => {
      applyFocusMode(!document.body.classList.contains("focus-mode"));
    });

    initTopicMcqs();
    initReadProgress();
    initScrollSpy();
    initCodeCopy();
    initWideTables();
    initReadingTime();
    initProgressBackup();
    initPhaseCompletion();
    initQuickSearch();
    initMobileMenu();
    initDiagramLightbox();
    initBackToTop();
    initHashDetails();
    initDiagramsFilter();
  });

  window.STUDY_STORAGE = { loadJSON, saveJSON, STORAGE_KEYS, SUBJECTS, getRootPrefix };
  window.STUDY_UI = { escapeHtml, formatRichText, diffBadgeClass, renderMcqCard, applyTheme, cycleTheme, THEME_LIST };
})();
