// ============================================================================
// MAIN APPLICATION CONTROLLER: CHAPTER SEPARATION & TIMELINE SCRUBBER
// ============================================================================

(function () {
  const CHAPTERS = [
    window.CHAPTER_0,
    window.CHAPTER_1,
    window.CHAPTER_2,
    window.CHAPTER_3,
    window.CHAPTER_4,
    window.CHAPTER_5,
    window.CHAPTER_6,
    window.CHAPTER_7,
    window.CHAPTER_8
  ].filter(Boolean);

  let currentChapterIdx = 0;
  let currentMomentIdx = 0;
  let playInterval = null;

  // DOM Elements
  const chapterTabsEl = document.getElementById("chapter-tabs");
  const pdfLinkEl = document.getElementById("chapter-pdf-link");
  const sidebarKickerEl = document.getElementById("sidebar-kicker");
  const sidebarTitleEl = document.getElementById("sidebar-title");
  const momentListEl = document.getElementById("moment-list");

  const slideRefEl = document.getElementById("slide-ref-badge");
  const sectionTagEl = document.getElementById("section-tag");
  const theoryTitleEl = document.getElementById("theory-title");
  const theoryLeadEl = document.getElementById("theory-lead");
  const formulaLabelEl = document.getElementById("formula-label");
  const formulaContentEl = document.getElementById("formula-content");
  const exampleTitleEl = document.getElementById("example-title");
  const exampleTextEl = document.getElementById("example-text");

  const labTitleEl = document.getElementById("lab-title");
  const labSubtitleEl = document.getElementById("lab-subtitle");
  const labMountEl = document.getElementById("lab-mount");

  const btnPrev = document.getElementById("btn-prev");
  const btnPlay = document.getElementById("btn-play");
  const btnNext = document.getElementById("btn-next");
  const scrubberLabelEl = document.getElementById("scrubber-moment-label");
  const scrubberProgressEl = document.getElementById("scrubber-progress-text");
  const scrubberFillEl = document.getElementById("scrubber-line-fill");
  const scrubberNodesEl = document.getElementById("scrubber-nodes");

  function renderMath(tex, targetEl) {
    if (window.katex) {
      try {
        window.katex.render(tex, targetEl, {
          displayMode: true,
          throwOnError: false
        });
        return;
      } catch (e) {
        // fallback to readable text
      }
    }
    targetEl.innerHTML = `<code style="color:var(--accent-cyan);font-family:var(--font-mono);font-size:13px;">${tex}</code>`;
  }

  /* ------------------------------------------------------------------------
     RICH MATH FORMATTING: Makes symbols, sets, and formulas bold white
     ------------------------------------------------------------------------ */
  function formatRichMath(text) {
    if (!text) return "";
    let out = String(text).replace(/`([^`]+)`/g, `<span class="math-bold">$1</span>`);

    // Set definitions with Ω or capital letters, e.g. Ω = {H, T}, Ω = {0, 1, 2, ...} = ℕ
    out = out.replace(/(?:^|[\s(,;])([A-Za-zΩ]\s*=\s*(?:\{[^}]+\}|\][^\]]+\[)[²³]?(?:\s*=\s*[ℕℝ])?)/g, (full, m) => {
      return full.replace(m, `<span class="math-bold">${m.trim()}</span>`);
    });

    // Set notations like {c, s}³, {H, T}, {sss, ssc, ...}
    out = out.replace(/(\{[a-zA-Z0-9_,.\s|≥≤≠+-\\^]+\}[²³]?)/g, (m) => {
      if (m.includes("<span") || m.includes("class=")) return m;
      return `<span class="math-bold">${m}</span>`;
    });

    // Probability & statistical equations e.g. P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
    out = out.replace(/(\b(?:P|E|Var|Cov|SD)\s*(?:\[[^\]]+\]|\([^)]+\))(?:\s*[=≤≥≠≈]\s*[-+0-9.a-zA-Z\\/%]+)?)/g, (full) => {
      if (full.includes("<span")) return full;
      return `<span class="math-bold">${full.trim()}</span>`;
    });

    // Greek set relations like ω ∈ Ω or x ∈ {0, 1}
    out = out.replace(/(?:^|[\s(,;])([ωΩxX]\s*[∈∉⊂]\s*[-+0-9.a-zA-Z\\/%Ω{}]+)/g, (full, m) => {
      if (m.includes("<span")) return full;
      return full.replace(m, `<span class="math-bold">${m.trim()}</span>`);
    });

    // Variables with distribution tilde, e.g. X ~ B(n, p), X ~ N(μ, σ²), U ~ U(0, 1)
    out = out.replace(/(?:^|[\s(,;])([A-Za-z0-9_]\s*~\s*[A-Za-z0-9_]+\([^)]+\))/g, (full, m) => {
      if (m.includes("<span")) return full;
      return full.replace(m, `<span class="math-bold">${m.trim()}</span>`);
    });

    // Cleanup nested spans
    for (let i = 0; i < 2; i++) {
      out = out.replace(/<span class="math-bold">([^<]*)<span class="math-bold">([^<]+)<\/span>([^<]*)<\/span>/g, `<span class="math-bold">$1$2$3</span>`);
    }
    return out;
  }

  function renderChapterTabs() {
    chapterTabsEl.innerHTML = CHAPTERS.map((ch, idx) => {
      const shortName = ch.title
        .replace(/^Chapter \d+:\s*/, "")
        .replace("Introduction to Probability & Statistics", "Intro")
        .replace("Random Variables & Distributions", "Random Vars")
        .replace("Jointly Distributed Random Variables", "Joint RVs")
        .replace("Distributions Derived from the Normal Distribution", "χ², t & F")
        .replace("Descriptive Data Analysis & Confidence Intervals", "Data & CIs")
        .replace("Testing of Hypotheses", "Hypotheses");
      return `
      <button class="chapter-tab ${idx === currentChapterIdx ? "active" : ""}" data-ch-idx="${idx}" title="${ch.title}">
        <span class="chapter-badge">${ch.badge}</span>
        <span>${shortName}</span>
      </button>
    `;
    }).join("");

    chapterTabsEl.querySelectorAll(".chapter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.chIdx, 10);
        if (idx !== currentChapterIdx) {
          stopAutoPlay();
          currentChapterIdx = idx;
          currentMomentIdx = 0;
          renderAll();
        }
      });
    });
  }

  function renderSidebar() {
    const ch = CHAPTERS[currentChapterIdx];
    sidebarKickerEl.textContent = `${ch.badge} • ${ch.moments.length} Key Moments`;
    sidebarTitleEl.textContent = ch.title;
    pdfLinkEl.href = ch.pdfFile;
    pdfLinkEl.innerHTML = `📄 Open <strong>${ch.badge} PDF</strong>`;

    momentListEl.innerHTML = ch.moments
      .map(
        (m, idx) => `
        <button class="moment-item ${idx === currentMomentIdx ? "active" : ""}" data-m-idx="${idx}">
          <div class="moment-num">${m.num}</div>
          <div class="moment-info">
            <div class="moment-title">${m.title}</div>
            <div class="moment-slides">${m.slides}</div>
          </div>
        </button>
      `
      )
      .join("");

    momentListEl.querySelectorAll(".moment-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoPlay();
        currentMomentIdx = parseInt(btn.dataset.mIdx, 10);
        renderMoment();
        updateActiveStates();
      });
    });
  }

  function renderScrubberNodes() {
    const ch = CHAPTERS[currentChapterIdx];
    const total = ch.moments.length;

    // Keep background & fill lines, rebuild nodes
    const existingNodes = scrubberNodesEl.querySelectorAll(".scrub-node");
    existingNodes.forEach((n) => n.remove());

    ch.moments.forEach((m, idx) => {
      const node = document.createElement("button");
      node.className = "scrub-node";
      node.title = `${m.num}: ${m.title} (${m.slides})`;
      node.addEventListener("click", () => {
        stopAutoPlay();
        currentMomentIdx = idx;
        renderMoment();
        updateActiveStates();
      });
      scrubberNodesEl.appendChild(node);
    });

    updateScrubberProgress(total);
  }

  function updateScrubberProgress(total) {
    const pct = total <= 1 ? 100 : (currentMomentIdx / (total - 1)) * 100;
    scrubberFillEl.style.width = `${pct}%`;

    const nodes = scrubberNodesEl.querySelectorAll(".scrub-node");
    nodes.forEach((node, idx) => {
      node.classList.remove("passed", "current");
      if (idx < currentMomentIdx) node.classList.add("passed");
      else if (idx === currentMomentIdx) node.classList.add("current");
    });
  }

  function updateActiveStates() {
    const ch = CHAPTERS[currentChapterIdx];
    const m = ch.moments[currentMomentIdx];

    momentListEl.querySelectorAll(".moment-item").forEach((item, idx) => {
      item.classList.toggle("active", idx === currentMomentIdx);
      if (idx === currentMomentIdx) {
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });

    scrubberLabelEl.textContent = `${m.num} — ${m.title}`;
    scrubberProgressEl.textContent = `Moment ${currentMomentIdx + 1} of ${ch.moments.length} • ${m.slides}`;
    updateScrubberProgress(ch.moments.length);
  }

  function renderMoment() {
    const ch = CHAPTERS[currentChapterIdx];
    const m = ch.moments[currentMomentIdx];

    slideRefEl.textContent = m.slides;
    sectionTagEl.textContent = m.section;
    theoryTitleEl.textContent = m.theoryTitle;
    theoryLeadEl.innerHTML = formatRichMath(m.theoryLead);
    formulaLabelEl.textContent = m.formulaLabel;
    renderMath(m.formulaTex, formulaContentEl);

    exampleTitleEl.textContent = m.exampleTitle;
    exampleTextEl.innerHTML = formatRichMath(m.exampleText);

    labTitleEl.textContent = m.labTitle;
    labSubtitleEl.textContent = m.labSubtitle;

    labMountEl.innerHTML = "";
    m.renderLab(labMountEl);
    setupLiveCalc(m);
    setupTheoryInsights(m);
  }

  /* ------------------------------------------------------------------------
     LIVE CALCULATION PANEL
     A moment may define  liveCalc(labEl)  returning an array of
     { label, tex } (or plain TeX strings). It is re-evaluated whenever the
     lab's sliders/buttons/selects change or its DOM updates, so every number
     in the formulas follows the chart. liveCalc reads values from labEl.
     ------------------------------------------------------------------------ */
  let liveObserver = null;
  function setupLiveCalc(m) {
    const mount = document.getElementById("live-calc-mount");
    if (liveObserver) { liveObserver.disconnect(); liveObserver = null; }
    mount.innerHTML = "";
    if (typeof m.liveCalc !== "function") return;

    mount.innerHTML = `<div class="live-calc"><div class="live-calc-head"><span class="live-dot"></span>Live Calculation <small>updates with the sliders &amp; filters</small></div><div class="live-calc-body"></div></div>`;
    const body = mount.querySelector(".live-calc-body");
    let lastKey = "";

    function update() {
      let out;
      try {
        out = m.liveCalc(labMountEl);
      } catch (e) {
        console.warn("liveCalc error", m.id, e);
        return;
      }
      if (!out || (Array.isArray(out) && out.length === 0)) {
        mount.style.display = "none";
        return;
      }
      mount.style.display = "";
      if (!Array.isArray(out)) out = [out];
      const items = out.map((o) => (typeof o === "string" ? { label: "", tex: o } : o));
      const key = JSON.stringify(items);
      if (key === lastKey) return;
      lastKey = key;
      body.innerHTML = "";
      items.forEach((it) => {
        const row = document.createElement("div");
        row.className = "live-row";
        if (it.label) {
          const l = document.createElement("div");
          l.className = "live-row-label";
          l.textContent = it.label;
          row.appendChild(l);
        }
        const f = document.createElement("div");
        f.className = "live-row-formula";
        renderMath(it.tex, f);
        row.appendChild(f);
        body.appendChild(row);
      });
    }

    let pending = false;
    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; update(); });
    }
    ["input", "change", "click"].forEach((ev) => labMountEl.addEventListener(ev, () => setTimeout(update, 0)));
    liveObserver = new MutationObserver(schedule);
    liveObserver.observe(labMountEl, { childList: true, subtree: true, characterData: true, attributes: true });
    update();
  }

  /* ------------------------------------------------------------------------
     THEORY INSIGHTS PANEL: Problem Setup Context & Analytical Conclusions
     Placed directly under the Interactive Guide in the theory pane
     ------------------------------------------------------------------------ */
  function setupTheoryInsights(m) {
    const mount = document.getElementById("theory-insights-mount");
    if (!mount) return;

    let problemHtml = "";
    if (m.problemSetup) {
      problemHtml = `<p>${formatRichMath(m.problemSetup)}</p>`;
    } else {
      problemHtml = `
        <p><strong>Analytical Context:</strong> ${formatRichMath(m.theoryLead)}</p>
        <p><strong>Simulation Focus:</strong> Adjust the interactive controls in the right-hand lab to test edge cases, observe real-time parameter changes, and verify the step-by-step formula substitutions.</p>
      `;
    }

    let conclusionHtml = "";
    if (m.conclusions) {
      if (Array.isArray(m.conclusions)) {
        conclusionHtml = `<ul>${m.conclusions.map((c) => `<li>${formatRichMath(c)}</li>`).join("")}</ul>`;
      } else {
        conclusionHtml = `<p>${formatRichMath(m.conclusions)}</p>`;
      }
    } else if (m.keyPoints && m.keyPoints.length > 0) {
      conclusionHtml = `<ul>${m.keyPoints.map((kp) => `<li>${formatRichMath(kp)}</li>`).join("")}</ul>`;
    }

    mount.innerHTML = `
      <div class="theory-insights-container">
        <div class="theory-insight-card problem-card">
          <div class="insight-badge problem-badge">
            <span class="insight-dot problem-dot"></span>
            Problem Setup &amp; Simulation Guide
          </div>
          <div class="insight-content">${problemHtml}</div>
        </div>
        <div class="theory-insight-card conclusion-card">
          <div class="insight-badge conclusion-badge">
            <span class="insight-dot conclusion-dot"></span>
            Key Analytical Conclusions &amp; Exam Insights
          </div>
          <div class="insight-content">${conclusionHtml}</div>
        </div>
      </div>
    `;
  }

  function renderAll() {
    renderChapterTabs();
    renderSidebar();
    renderScrubberNodes();
    renderMoment();
    updateActiveStates();
  }

  function stepMoment(delta) {
    const ch = CHAPTERS[currentChapterIdx];
    const nextIdx = currentMomentIdx + delta;
    if (nextIdx >= 0 && nextIdx < ch.moments.length) {
      currentMomentIdx = nextIdx;
      renderMoment();
      updateActiveStates();
      return true;
    }
    return false;
  }

  function toggleAutoPlay() {
    if (playInterval) {
      stopAutoPlay();
    } else {
      btnPlay.textContent = "⏸";
      playInterval = setInterval(() => {
        const advanced = stepMoment(1);
        if (!advanced) {
          stopAutoPlay();
        }
      }, 4500);
    }
  }

  function stopAutoPlay() {
    if (playInterval) {
      clearInterval(playInterval);
      playInterval = null;
      btnPlay.textContent = "▶";
    }
  }

  btnPrev.addEventListener("click", () => {
    stopAutoPlay();
    stepMoment(-1);
  });

  btnNext.addEventListener("click", () => {
    stopAutoPlay();
    stepMoment(1);
  });

  btnPlay.addEventListener("click", toggleAutoPlay);

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stopAutoPlay();
      stepMoment(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopAutoPlay();
      stepMoment(-1);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleAutoPlay();
    }
  });

  // Initialize
  window.addEventListener("DOMContentLoaded", renderAll);
  if (document.readyState === "complete" || document.readyState === "interactive") {
    renderAll();
  }
})();


/* Resizable theory pane: drag the splitter so wide formulas fit fully */
(function initPaneSplitter() {
  const splitter = document.getElementById('pane-splitter');
  const stage = document.querySelector('.stage-container');
  if (!splitter || !stage) return;
  const DEFAULT_W = 430;
  const saved = parseInt(localStorage.getItem('theoryPaneWidth'), 10);
  if (saved) stage.style.setProperty('--theory-w', saved + 'px');
  let dragging = false;
  splitter.addEventListener('pointerdown', (e) => {
    dragging = true;
    splitter.setPointerCapture(e.pointerId);
    splitter.classList.add('dragging');
    document.body.classList.add('resizing-panes');
  });
  splitter.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(280, Math.min(e.clientX - rect.left, rect.width - 250));
    stage.style.setProperty('--theory-w', w + 'px');
    localStorage.setItem('theoryPaneWidth', Math.round(w));
  });
  const stop = () => {
    dragging = false;
    splitter.classList.remove('dragging');
    document.body.classList.remove('resizing-panes');
  };
  splitter.addEventListener('pointerup', stop);
  splitter.addEventListener('pointercancel', stop);
  splitter.addEventListener('dblclick', () => {
    stage.style.setProperty('--theory-w', DEFAULT_W + 'px');
    localStorage.removeItem('theoryPaneWidth');
  });
})();
