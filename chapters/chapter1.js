// ============================================================================
// CHAPTER 1: PROBABILITY (Slides 15–48 / 462 • PDF Pages 1–34)
// ============================================================================

window.CHAPTER_1 = {
  id: "ch1",
  badge: "Ch 1",
  title: "Chapter 1: Probability",
  subtitle: "Slides 15–48 • Sample Spaces, Counting, Bayes' Rule & Independence",
  pdfFile: "SlidesCourse2026-2027Chapter1.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 1.1: Sample Spaces & Events (3 Intersections Example A)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m1",
      num: "1.1",
      title: "Sample Spaces (Ω) & Events (3 Intersections)",
      slides: "Slides 16–19 / 462",
      section: "1.1–1.2 Sample Spaces",
      theoryTitle: "Sample Space Ω, Elements ω & Events",
      theoryLead:
        "Although we do not know the outcome of an experiment in advance, we define the set of all possible outcomes as the sample space Ω. Any subset A ⊂ Ω is called an event.",
      formulaLabel: "Example A: Three Traffic Intersections (Slides 17 & 19)",
      formulaTex:
        "\\Omega = \\{ccc, ccs, css, csc, sss, ssc, scc, scs\\}, \\quad A = \\text{Stop at 1st} = \\{sss, ssc, scc, scs\\}",
      keyPoints: [
        "Finite Sample Spaces: Coin Ω = {H, T}, Die Ω = {1,2,3,4,5,6}, Three intersections Ω = {c, s}³ (8 outcomes).",
        "Countably Infinite Sample Space (Example B): Print queue length Ω = {0, 1, 2, 3, ...} = ℕ.",
        "Continuous Sample Space (Example C): Student height Ω = ]1 m; 2.20 m[ or Time between earthquakes Ω = {t | t ≥ 0}."
      ],
      exampleTitle: "Interactive 3-Intersection Commuter Simulator",
      exampleText:
        "Filter events on the 8 traffic outcomes (c = continue/green, s = stop/red) or click any outcome ω ∈ Ω to inspect its light sequence.",
      labTitle: "Sample Space Ω & Event Subset Explorer",
      labSubtitle: "Slides 17–19: Commuter Stopping or Continuing at 3 Intersections",
      liveCalc(container) {
        const btn = container.querySelector("[data-ev].active");
        const card = container.querySelector("#ch1m1-card");
        if (!btn || !card) return [];
        const mt = card.textContent.match(/(\d+)\s*\/\s*8/);
        if (!mt) return [];
        const k = parseInt(mt[1], 10);
        const E = { all: "\\Omega", A: "A", B: "B", C: "C", atleast2: "D" }[btn.dataset.ev] || "E";
        return [
          { label: "Size of the sample space (2 choices at each of 3 lights)", tex: "|\\Omega| = 2 \\cdot 2 \\cdot 2 = 2^3 = 8" },
          { label: "Equiprobable outcomes: P(E) = |E| / |Ω|", tex: "P(" + E + ") = \\frac{|" + E + "|}{|\\Omega|} = \\frac{" + k + "}{8} = " + (k / 8).toFixed(3) + " = " + ((k / 8) * 100).toFixed(1) + "\\%" }
        ];
      },
      renderLab(container) {
        const omega = ["ccc", "ccs", "css", "csc", "sss", "ssc", "scc", "scs"];
        const eventFilters = {
          all: { label: "Full Sample Space Ω", fn: () => true, desc: "All 8 possible 3-light sequences" },
          A: { label: "Event A: Stop at 1st light", fn: (w) => w[0] === "s", desc: "A = {sss, ssc, scc, scs} (Slide 19)" },
          B: { label: "Event B: Stop at 3rd light", fn: (w) => w[2] === "s", desc: "B = {sss, scs, ccs, css} (Slide 20)" },
          C: { label: "Event C: No stops at all", fn: (w) => w === "ccc", desc: "C = {ccc} — green wave!" },
          atleast2: {
            label: "Event D: At least 2 stops",
            fn: (w) => w.split("").filter((x) => x === "s").length >= 2,
            desc: "{css, csc, sss, ssc, scs} (5 outcomes)"
          }
        };

        container.innerHTML = `
          <div class="btn-row" id="ch1m1-btns">
            ${Object.entries(eventFilters)
              .map(
                ([k, v], idx) =>
                  `<button class="btn-action ${idx === 1 ? "active" : ""}" data-ev="${k}">${v.label}</button>`
              )
              .join("")}
          </div>

          <div class="lab-canvas-card">
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;" id="ch1m1-grid"></div>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Selected Subset</span>
                <span class="m-val" id="ch1m1-set" style="font-size:15px;">{sss, ssc, scc, scs}</span>
                <span class="m-sub" id="ch1m1-desc">A = {sss, ssc, scc, scs} (Slide 19)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Cardinality |Event| / |Ω|</span>
                <span class="m-val" id="ch1m1-card" style="color:var(--accent-emerald)">4 / 8</span>
                <span class="m-sub">Equiprobable P = 0.500</span>
              </div>
            </div>
          </div>
        `;

        let currentKey = "A";
        const grid = container.querySelector("#ch1m1-grid");

        function render() {
          const filter = eventFilters[currentKey];
          const matched = omega.filter(filter.fn);

          grid.innerHTML = omega
            .map((w) => {
              const active = filter.fn(w);
              const lights = w
                .split("")
                .map(
                  (ch, i) => `
                  <span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-weight:800;font-size:12px;background:${
                    ch === "c" ? "rgba(52,211,153,0.22)" : "rgba(251,113,133,0.25)"
                  };color:${ch === "c" ? "#34d399" : "#fb7185"};border:1.5px solid ${
                    ch === "c" ? "#34d399" : "#fb7185"
                  }" title="Light ${i + 1}: ${ch === "c" ? "Continue" : "Stop"}">${ch}</span>
                `
                )
                .join("");

              return `
                <div class="match-card" style="opacity:${active ? "1" : "0.25"};border-color:${
                active ? "var(--accent-cyan)" : "var(--border-subtle)"
              };background:${active ? "rgba(56,189,248,0.12)" : "rgba(15,23,42,0.5)"}">
                  <div style="font-family:var(--font-mono);font-size:15px;font-weight:800;margin-bottom:8px;color:var(--text-main)">ω = ${w}</div>
                  <div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px;">${lights}</div>
                  <div style="font-size:10px;font-family:var(--font-mono);color:${
                    active ? "var(--accent-cyan)" : "var(--text-muted)"
                  }">${active ? "∈ Event" : "∉ Event"}</div>
                </div>
              `;
            })
            .join("");

          container.querySelector("#ch1m1-set").textContent = `{${matched.join(", ")}}`;
          container.querySelector("#ch1m1-desc").textContent = filter.desc;
          container.querySelector("#ch1m1-card").textContent = `${matched.length} / 8 (${((matched.length / 8) * 100).toFixed(1)}%)`;
        }

        container.querySelectorAll("[data-ev]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-ev]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentKey = btn.dataset.ev;
            render();
          });
        });

        render();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.2: Set Theory Operations & Venn Diagrams (Slides 20–23)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m2",
      num: "1.2",
      title: "Set Algebra: Union, Intersection, Complement & Laws",
      slides: "Slides 20–23 / 462",
      section: "1.2 Sample Spaces & Set Algebra",
      theoryTitle: "Creating New Events via Set Operations",
      theoryLead:
        "Set algebra lets us combine events using Union (A ∪ B), Intersection (A ∩ B), and Complement (Aᶜ = Ω \\ A), governed by Commutative, Associative, and Distributive laws.",
      formulaLabel: "Set Operations on Example A (Slides 20–22)",
      formulaTex:
        "A \\cup B = \\{sss,ssc,scc,scs,ccs,css\\}, \\quad A \\cap B = \\{sss,scs\\}, \\quad A^c = \\{ccc,ccs,css,csc\\}",
      keyPoints: [
        "Union C = A ∪ B: Elements in A, or B, or both.",
        "Intersection C = A ∩ B: Elements in BOTH A and B. Two events with A ∩ C = ∅ are called disjoint (mutually exclusive).",
        "Complement Aᶜ = Ω \\ A: All elements in Ω that are NOT in A.",
        "Distributive Laws (Slide 23): (A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C) and (A ∩ B) ∪ C = (A ∪ C) ∩ (B ∪ C)."
      ],
      exampleTitle: "Interactive Venn Diagram & Commuter Set Calculator",
      exampleText:
        "Click any set operation below to watch the Venn Diagram regions light up with the exact elements ω ∈ Ω from Example A placed inside their true regions!",
      labTitle: "Interactive Venn Set Algebra Visualizer",
      labSubtitle: "Slides 20–23: Union, Intersection, Complement & Disjoint Events",
      liveCalc(container) {
        const btn = container.querySelector("[data-op].active");
        if (!btn) return [];
        const op = btn.dataset.op;
        const p = (n) => "\\frac{" + n + "}{8} = " + (n / 8).toFixed(3);
        const rows = {
          union: [
            { label: "Inclusion–exclusion for sizes", tex: "|A \\cup B| = |A| + |B| - |A \\cap B| = 4 + 4 - 2 = 6" },
            { label: "Probability (equiprobable)", tex: "P(A \\cup B) = " + p(6) }
          ],
          inter: [
            { label: "Common outcomes {sss, scs}", tex: "|A \\cap B| = 2" },
            { label: "Probability (equiprobable)", tex: "P(A \\cap B) = " + p(2) }
          ],
          compA: [
            { label: "Complement size", tex: "|A^c| = |\\Omega| - |A| = 8 - 4 = 4" },
            { label: "Property A: P(Aᶜ) = 1 − P(A)", tex: "P(A^c) = 1 - P(A) = 1 - \\frac{4}{8} = " + (0.5).toFixed(3) }
          ],
          onlyA: [
            { label: "Difference size", tex: "|A \\setminus B| = |A| - |A \\cap B| = 4 - 2 = 2" },
            { label: "Probability (equiprobable)", tex: "P(A \\setminus B) = " + p(2) }
          ],
          disjoint: [
            { label: "No common outcome", tex: "A \\cap C = \\emptyset \\;\\Rightarrow\\; P(A \\cap C) = 0" },
            { label: "Disjoint ⇒ addition without correction", tex: "P(A \\cup C) = P(A) + P(C) = \\frac{4}{8} + \\frac{1}{8} = " + (5 / 8).toFixed(3) }
          ]
        };
        return rows[op] || [];
      },
      renderLab(container) {
        // A = stop at 1st = {sss, ssc, scc, scs}
        // B = stop at 3rd = {sss, scs, ccs, css}
        // Only A: {ssc, scc}, Both A&B: {sss, scs}, Only B: {ccs, css}, Neither: {ccc, csc}
        const ops = {
          union: {
            label: "A ∪ B (Union)",
            regions: { onlyA: true, both: true, onlyB: true, out: false },
            result: "{sss, ssc, scc, scs, ccs, css}",
            explain: "Stops at 1st light OR 3rd light (or both) — 6 of 8 outcomes"
          },
          inter: {
            label: "A ∩ B (Intersection)",
            regions: { onlyA: false, both: true, onlyB: false, out: false },
            result: "{sss, scs}",
            explain: "Stops at BOTH 1st light AND 3rd light — 2 of 8 outcomes"
          },
          compA: {
            label: "Aᶜ = Ω \\ A (Complement)",
            regions: { onlyA: false, both: false, onlyB: true, out: true },
            result: "{ccc, ccs, css, csc}",
            explain: "Does NOT stop at 1st light (continues at 1st light) — 4 outcomes"
          },
          onlyA: {
            label: "A \\ B (A but not B)",
            regions: { onlyA: true, both: false, onlyB: false, out: false },
            result: "{ssc, scc}",
            explain: "Stops at 1st light, continues at 3rd light — 2 outcomes"
          },
          disjoint: {
            label: "A ∩ C = ∅ (Disjoint with C={ccc})",
            regions: { onlyA: false, both: false, onlyB: false, out: false },
            result: "∅ (Empty Set — 0 outcomes)",
            explain: "A = {sss,ssc,scc,scs} and C = {ccc} share no common outcomes!"
          }
        };

        container.innerHTML = `
          <div class="btn-row">
            ${Object.entries(ops)
              .map(
                ([k, v], i) =>
                  `<button class="btn-action ${i === 0 ? "active" : ""}" data-op="${k}">${v.label}</button>`
              )
              .join("")}
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch1m2-svg" viewBox="0 0 700 265"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Resulting Event Set</span>
                <span class="m-val" id="ch1m2-res" style="font-size:15px;">{sss, ssc, scc, scs, ccs, css}</span>
                <span class="m-sub" id="ch1m2-exp">Stops at 1st light OR 3rd light (or both)</span>
              </div>
            </div>
          </div>
        `;

        const svg = container.querySelector("#ch1m2-svg");

        function render(opKey) {
          const op = ops[opKey];
          const r = op.regions;

          svg.innerHTML = `
            <defs>
              <clipPath id="clipA"><circle cx="275" cy="135" r="88"/></clipPath>
              <clipPath id="clipB"><circle cx="415" cy="135" r="88"/></clipPath>
            </defs>

            <!-- Universe Box Omega -->
            <rect x="35" y="18" width="630" height="228" rx="14"
              fill="${r.out ? "rgba(56,189,248,0.22)" : "rgba(15,23,42,0.85)"}"
              stroke="rgba(148,163,184,0.35)" stroke-width="2"/>
            <text x="55" y="44" fill="#94a3b8" font-family="JetBrains Mono" font-size="13" font-weight="700">Sample Space Ω</text>

            <!-- Base Circles -->
            <circle cx="275" cy="135" r="88"
              fill="${r.onlyA ? "rgba(56,189,248,0.32)" : "rgba(15,23,42,0.9)"}"
              stroke="#38bdf8" stroke-width="2.5"/>
            <circle cx="415" cy="135" r="88"
              fill="${r.onlyB ? "rgba(129,140,248,0.32)" : "rgba(15,23,42,0.9)"}"
              stroke="#818cf8" stroke-width="2.5"/>

            <!-- Intersection Lens -->
            <circle cx="415" cy="135" r="88" clip-path="url(#clipA)"
              fill="${r.both ? "rgba(52,211,153,0.48)" : "rgba(7,11,20,0.92)"}"/>

            <!-- Re-stroke outlines -->
            <circle cx="275" cy="135" r="88" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <circle cx="415" cy="135" r="88" fill="none" stroke="#818cf8" stroke-width="2.5"/>

            <!-- Labels & Elements -->
            <text x="220" y="68" fill="#38bdf8" font-size="13" font-weight="700">Event A (1st Stop)</text>
            <text x="470" y="68" fill="#818cf8" font-size="13" font-weight="700" text-anchor="end">Event B (3rd Stop)</text>

            <!-- Only A elements -->
            <text x="225" y="128" fill="#f8fafc" font-family="JetBrains Mono" font-size="14" font-weight="700" text-anchor="middle">ssc</text>
            <text x="225" y="154" fill="#f8fafc" font-family="JetBrains Mono" font-size="14" font-weight="700" text-anchor="middle">scc</text>

            <!-- Intersection A cap B elements -->
            <text x="345" y="128" fill="#34d399" font-family="JetBrains Mono" font-size="14" font-weight="800" text-anchor="middle">sss</text>
            <text x="345" y="154" fill="#34d399" font-family="JetBrains Mono" font-size="14" font-weight="800" text-anchor="middle">scs</text>

            <!-- Only B elements -->
            <text x="465" y="128" fill="#f8fafc" font-family="JetBrains Mono" font-size="14" font-weight="700" text-anchor="middle">ccs</text>
            <text x="465" y="154" fill="#f8fafc" font-family="JetBrains Mono" font-size="14" font-weight="700" text-anchor="middle">css</text>

            <!-- Outside (A union B)^c elements -->
            <rect x="555" y="175" width="90" height="52" rx="8" fill="rgba(255,255,255,0.05)" stroke="${
              opKey === "disjoint" ? "#fbbf24" : "rgba(148,163,184,0.25)"
            }"/>
            <text x="600" y="197" fill="#fbbf24" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">ccc (C)</text>
            <text x="600" y="217" fill="#cbd5e1" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">csc</text>
          `;

          container.querySelector("#ch1m2-res").textContent = op.result;
          container.querySelector("#ch1m2-exp").textContent = op.explain;
        }

        container.querySelectorAll("[data-op]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-op]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            render(btn.dataset.op);
          });
        });

        render("union");
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.3: Probability Measures, Axioms & Addition Law (Slides 24–26)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m3",
      num: "1.3",
      title: "Probability Axioms & The Addition Law",
      slides: "Slides 24–26 / 462",
      section: "1.3 Probability Measures",
      theoryTitle: "Axioms of Probability & Property D (Addition Law)",
      theoryLead:
        "A probability measure P assigns a real number to each event A ⊂ Ω satisfying P(Ω)=1, P(A)≥0, and countable additivity for disjoint events.",
      formulaLabel: "Properties A–D & Addition Law (Slides 25–26)",
      formulaTex:
        "P(A^c) = 1 - P(A), \\qquad P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
      keyPoints: [
        "Property A: P(Aᶜ) = 1 − P(A). Property B: P(∅) = 0. Property C: If A ⊂ B then P(A) ≤ P(B).",
        "Property D (Addition Law): P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Why subtract P(A ∩ B)? Because the overlap is counted twice in P(A) + P(B)!",
        "Slide 26 Two-Coin Example: Ω = {hh, ht, th, tt}. Let A = Head on 1st (0.5), B = Head on 2nd (0.5), A ∩ B = {hh} (0.25) ⇒ P(A ∪ B) = 0.5 + 0.5 − 0.25 = 0.75."
      ],
      exampleTitle: "Interactive Addition Law & Overlap Slider",
      exampleText:
        "Adjust P(A), P(B), and their overlap P(A ∩ B) — or load the Slide 26 Two-Coin preset — to see why subtracting P(A ∩ B) prevents double-counting.",
      labTitle: "Addition Law P(A ∪ B) = P(A) + P(B) − P(A ∩ B) Explorer",
      labSubtitle: "Slides 24–26: Kolmogorov Axioms & Two-Coin Addition Law",
      liveCalc(container) {
        const a = container.querySelector("#ch1m3-pa");
        const b = container.querySelector("#ch1m3-pb");
        const ab = container.querySelector("#ch1m3-pab");
        if (!a || !b || !ab) return [];
        const pa = parseFloat(a.value), pb = parseFloat(b.value), pab = parseFloat(ab.value);
        if (isNaN(pa) || isNaN(pb) || isNaN(pab)) return [];
        const union = pa + pb - pab;
        const comp = Math.max(0, 1 - union);
        const f = (x) => x.toFixed(2);
        return [
          { label: "Naive sum (double-counts the overlap)", tex: "P(A) + P(B) = " + f(pa) + " + " + f(pb) + " = " + f(pa + pb) },
          { label: "Addition Law (Property D)", tex: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)" },
          { label: "Substituted values", tex: "P(A \\cup B) = " + f(pa) + " + " + f(pb) + " - " + f(pab) + " = " + f(union) },
          { label: "Complement (Property A)", tex: "P((A \\cup B)^c) = 1 - P(A \\cup B) = 1 - " + f(union) + " = " + f(comp) }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>P(A)</span>
                <span class="control-val" id="ch1m3-pa-val">0.50</span>
              </div>
              <input type="range" id="ch1m3-pa" min="0.1" max="0.8" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>P(B)</span>
                <span class="control-val" id="ch1m3-pb-val">0.50</span>
              </div>
              <input type="range" id="ch1m3-pb" min="0.1" max="0.8" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Overlap P(A ∩ B)</span>
                <span class="control-val" id="ch1m3-pab-val">0.25</span>
              </div>
              <input type="range" id="ch1m3-pab" min="0" max="0.5" step="0.05" value="0.25">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch1m3-coins">🪙 Load Slide 26: Tossing Two Coins (0.5 + 0.5 − 0.25 = 0.75)</button>
              <button class="btn-action" id="ch1m3-disj">⚡ Make Disjoint P(A ∩ B) = 0</button>
            </div>
            <svg class="svg-stage" id="ch1m3-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Naive Sum P(A)+P(B)</span>
                <span class="m-val" id="ch1m3-naive">1.00</span>
                <span class="m-sub">Double-counts A ∩ B!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Union P(A ∪ B)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch1m3-union">0.75</span>
                <span class="m-sub">P(A) + P(B) − P(A ∩ B)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Complement P((A ∪ B)ᶜ)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch1m3-comp">0.25</span>
                <span class="m-sub">1 − P(A ∪ B) (Property A)</span>
              </div>
            </div>
          </div>
        `;

        const sPa = container.querySelector("#ch1m3-pa");
        const sPb = container.querySelector("#ch1m3-pb");
        const sPab = container.querySelector("#ch1m3-pab");
        const svg = container.querySelector("#ch1m3-svg");

        function update() {
          let pa = parseFloat(sPa.value);
          let pb = parseFloat(sPb.value);
          const maxInter = Math.min(pa, pb);
          const minInter = Math.max(0, pa + pb - 1);
          sPab.max = maxInter.toFixed(2);
          sPab.min = minInter.toFixed(2);

          let pab = parseFloat(sPab.value);
          if (pab > maxInter) pab = maxInter;
          if (pab < minInter) pab = minInter;
          sPab.value = pab;

          const union = pa + pb - pab;
          const comp = Math.max(0, 1 - union);

          container.querySelector("#ch1m3-pa-val").textContent = pa.toFixed(2);
          container.querySelector("#ch1m3-pb-val").textContent = pb.toFixed(2);
          container.querySelector("#ch1m3-pab-val").textContent = pab.toFixed(2);
          container.querySelector("#ch1m3-naive").textContent = (pa + pb).toFixed(2);
          container.querySelector("#ch1m3-union").textContent = union.toFixed(2);
          container.querySelector("#ch1m3-comp").textContent = comp.toFixed(2);

          // Visual Probability Bar & Venn Overlap
          const rA = 45 + pa * 55;
          const rB = 45 + pb * 55;
          const dist = pab === 0 ? rA + rB + 20 : (rA + rB) * (1 - (pab / Math.max(0.01, maxInter)) * 0.65);
          const cxA = 350 - dist / 2;
          const cxB = 350 + dist / 2;

          svg.innerHTML = `
            <rect x="25" y="15" width="650" height="215" rx="12" fill="rgba(15,23,42,0.75)" stroke="rgba(148,163,184,0.2)"/>
            <circle cx="${cxA}" cy="110" r="${rA}" fill="rgba(56,189,248,0.32)" stroke="#38bdf8" stroke-width="2.5"/>
            <circle cx="${cxB}" cy="110" r="${rB}" fill="rgba(192,132,252,0.32)" stroke="#c084fc" stroke-width="2.5"/>
            <text x="${cxA - 20}" y="114" fill="#f8fafc" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">P(A)=${pa.toFixed(2)}</text>
            <text x="${cxB + 20}" y="114" fill="#f8fafc" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">P(B)=${pb.toFixed(2)}</text>
            <text x="350" y="38" fill="#34d399" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">
              P(A ∪ B) = ${pa.toFixed(2)} + ${pb.toFixed(2)} − ${pab.toFixed(2)} = ${union.toFixed(2)}
            </text>
            <!-- Probability Ruler [0, 1] at bottom -->
            <rect x="80" y="195" width="540" height="16" rx="8" fill="rgba(255,255,255,0.08)"/>
            <rect x="80" y="195" width="${union * 540}" height="16" rx="8" fill="url(#descGrad)" style="fill:#34d399"/>
            <text x="350" y="207" fill="#070b14" font-family="JetBrains Mono" font-size="10" font-weight="800" text-anchor="middle">
              Union Share of Ω: ${(union * 100).toFixed(0)}% | Outside: ${(comp * 100).toFixed(0)}%
            </text>
          `;
        }

        [sPa, sPb, sPab].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch1m3-coins").addEventListener("click", () => {
          sPa.value = 0.5;
          sPb.value = 0.5;
          sPab.value = 0.25;
          update();
        });
        container.querySelector("#ch1m3-disj").addEventListener("click", () => {
          sPa.value = 0.4;
          sPb.value = 0.35;
          sPab.value = 0;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.4: Counting Methods (Multiplication, Permutations, Combinations, Partitions)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m4",
      num: "1.4",
      title: "Counting Methods: Permutations, Combinations & Partitions",
      slides: "Slides 27–31 / 462",
      section: "1.4 Counting Methods",
      theoryTitle: "Combinatorial Counting for Equiprobable Spaces",
      theoryLead:
        "When all outcomes in a finite sample space Ω are equally likely, P(A) = |A| / |Ω|. Combinatorics gives us 4 fundamental tools to count large sets without listing every element:",
      formulaLabel: "The 4 Counting Formulas (Slides 28–31)",
      formulaTex:
        "n_1 n_2 \\dots n_k \\quad\\Big|\\quad {}_N P_n = \\frac{N!}{(N-n)!} \\quad\\Big|\\quad \\binom{N}{n} = \\frac{N!}{n!(N-n)!} \\quad\\Big|\\quad \\binom{N}{n_1 n_2 \\dots n_k} = \\frac{N!}{n_1! n_2! \\dots n_k!}",
      keyPoints: [
        "1.4.1 Multiplication Principle (Slide 28): 7 males × 4 females = 28 ballroom dance couples.",
        "1.4.2 Permutations ₙPₙ (Slide 29 — Order Matters): Assigning 5 astronauts from 100 to 5 distinct flights: ₁₀₀P₅ = 100×99×98×97×96 = 9,034,502,400.",
        "Combinations C(N,n) (Slide 30 — Order Doesn't Matter): Hiring 5 salesmen from 100 applicants: C(100,5) = 75,287,520.",
        "Partitions (Slide 31): Assigning 12 system analysts to Job 1 (3), Job 2 (4), Job 3 (5): 12! / (3! 4! 5!) = 27,720."
      ],
      exampleTitle: "Interactive Combinatorics Calculator & Slide Examples",
      exampleText:
        "Switch between the 4 Slide Examples (Ballroom Couples, 100 Astronauts, 100 Salesmen, 12 System Analysts) or adjust N and n interactively!",
      labTitle: "Combinatorics & Partitions Workbench",
      labSubtitle: "Slides 28–31: Multiplication, Permutations, Combinations & Partitions",
      liveCalc(container) {
        const btn = container.querySelector("[data-comb].active");
        if (!btn) return [];
        const mode = btn.dataset.comb;
        const fact = (x) => { let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; };
        const fmt = (x) => x.toLocaleString().replace(/,/g, "{,}");
        const val = (id) => { const el = container.querySelector(id); return el ? parseInt(el.value, 10) : NaN; };
        if (mode === "mult") {
          const n1 = val("#s1"), n2 = val("#s2");
          if (isNaN(n1) || isNaN(n2)) return [];
          return [
            { label: "Multiplication Principle", tex: "n_1 \\, n_2 = \\text{(males)} \\times \\text{(females)}" },
            { label: "Substituted values", tex: n1 + " \\times " + n2 + " = " + fmt(n1 * n2) + " \\text{ couples}" }
          ];
        }
        if (mode === "perm" || mode === "choose") {
          const N = val("#sN");
          const n0 = val("#sn");
          if (isNaN(N) || isNaN(n0)) return [];
          const n = Math.min(N, n0);
          let perm = 1;
          const factors = [];
          for (let i = 0; i < n; i++) { perm *= N - i; factors.push(N - i); }
          const nFact = fact(n);
          const comb = Math.round(perm / nFact);
          return [
            { label: "Permutations (order matters)", tex: "{}_{" + N + "}P_{" + n + "} = \\frac{N!}{(N-n)!} = " + factors.join(" \\times ") + " = " + fmt(perm) },
            { label: "Reordering factor", tex: n + "! = " + fmt(nFact) },
            { label: "Combinations (order ignored)", tex: "\\binom{" + N + "}{" + n + "} = \\frac{{}_{" + N + "}P_{" + n + "}}{" + n + "!} = \\frac{" + fmt(perm) + "}{" + fmt(nFact) + "} = " + fmt(comb) }
          ];
        }
        const n1 = val("#sn1"), n2 = val("#sn2"), n3 = val("#sn3");
        if (isNaN(n1) || isNaN(n2) || isNaN(n3)) return [];
        const N = n1 + n2 + n3;
        const ways = Math.round(fact(N) / (fact(n1) * fact(n2) * fact(n3)));
        return [
          { label: "Total number of elements", tex: "N = n_1 + n_2 + n_3 = " + n1 + " + " + n2 + " + " + n3 + " = " + N },
          { label: "Partition formula", tex: "\\binom{N}{n_1 n_2 n_3} = \\frac{N!}{n_1!\\,n_2!\\,n_3!} = \\frac{" + N + "!}{" + n1 + "!\\," + n2 + "!\\," + n3 + "!}" },
          { label: "Numerical values", tex: "= \\frac{" + fmt(fact(N)) + "}{" + fact(n1) + " \\cdot " + fact(n2) + " \\cdot " + fact(n3) + "} = " + fmt(ways) }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" data-comb="mult">1. Ballroom (7×4 = 28)</button>
            <button class="btn-action" data-comb="perm">2. Astronauts (₁₀₀P₅)</button>
            <button class="btn-action" data-comb="choose">3. Salesmen C(100, 5)</button>
            <button class="btn-action" data-comb="part">4. Analysts Partition (12! / 3!4!5!)</button>
          </div>

          <div class="controls-grid" id="ch1m4-controls"></div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch1m4-svg" viewBox="0 0 700 230"></svg>
            <div class="metric-strip" id="ch1m4-metrics"></div>
          </div>
        `;

        let mode = "mult";
        const ctrlBox = container.querySelector("#ch1m4-controls");
        const svg = container.querySelector("#ch1m4-svg");
        const metrics = container.querySelector("#ch1m4-metrics");

        function fact(x) {
          let r = 1;
          for (let i = 2; i <= x; i++) r *= i;
          return r;
        }

        function renderMode() {
          if (mode === "mult") {
            ctrlBox.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>Males (n₁)</span><span class="control-val" id="v1">7</span></div>
                <input type="range" id="s1" min="1" max="12" value="7">
              </div>
              <div class="control-group">
                <div class="control-label"><span>Females (n₂)</span><span class="control-val" id="v2">4</span></div>
                <input type="range" id="s2" min="1" max="8" value="4">
              </div>
            `;
            const s1 = ctrlBox.querySelector("#s1");
            const s2 = ctrlBox.querySelector("#s2");
            const draw = () => {
              const n1 = parseInt(s1.value, 10);
              const n2 = parseInt(s2.value, 10);
              ctrlBox.querySelector("#v1").textContent = n1;
              ctrlBox.querySelector("#v2").textContent = n2;
              let pairs = "";
              for (let i = 0; i < n1; i++) {
                for (let j = 0; j < n2; j++) {
                  const mx = 75 + i * 48;
                  const my = 55;
                  const fx = 115 + j * 70;
                  const fy = 185;
                  pairs += `<line x1="${mx}" y1="${my}" x2="${fx}" y2="${fy}" stroke="rgba(56,189,248,0.28)" stroke-width="1.5"/>`;
                }
              }
              for (let i = 0; i < n1; i++) {
                pairs += `<circle cx="${75 + i * 48}" cy="55" r="14" fill="#38bdf8"/><text x="${75 + i * 48}" y="59" fill="#070b14" font-size="10" font-weight="800" text-anchor="middle">M${i + 1}</text>`;
              }
              for (let j = 0; j < n2; j++) {
                pairs += `<circle cx="${115 + j * 70}" cy="185" r="14" fill="#c084fc"/><text x="${115 + j * 70}" y="189" fill="#070b14" font-size="10" font-weight="800" text-anchor="middle">F${j + 1}</text>`;
              }
              svg.innerHTML = pairs;
              metrics.innerHTML = `
                <div class="metric-box"><span class="m-label">Set 1 × Set 2</span><span class="m-val">${n1} × ${n2}</span><span class="m-sub">Slide 28 Ballroom Dance</span></div>
                <div class="metric-box"><span class="m-label">Total Couples</span><span class="m-val" style="color:var(--accent-emerald)">${n1 * n2}</span><span class="m-sub">Every M paired with every F</span></div>
              `;
            };
            s1.addEventListener("input", draw);
            s2.addEventListener("input", draw);
            draw();
          } else if (mode === "perm" || mode === "choose") {
            ctrlBox.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>Pool Size (N)</span><span class="control-val" id="vN">100</span></div>
                <input type="range" id="sN" min="5" max="100" value="100">
              </div>
              <div class="control-group">
                <div class="control-label"><span>Selected (n)</span><span class="control-val" id="vn">5</span></div>
                <input type="range" id="sn" min="1" max="8" value="5">
              </div>
            `;
            const sN = ctrlBox.querySelector("#sN");
            const sn = ctrlBox.querySelector("#sn");
            const draw = () => {
              const N = parseInt(sN.value, 10);
              const n = Math.min(N, parseInt(sn.value, 10));
              ctrlBox.querySelector("#vN").textContent = N;
              ctrlBox.querySelector("#vn").textContent = n;

              let perm = 1;
              const factors = [];
              for (let i = 0; i < n; i++) {
                perm *= N - i;
                factors.push(N - i);
              }
              const nFact = fact(n);
              const comb = Math.round(perm / nFact);

              let slots = "";
              for (let i = 0; i < n; i++) {
                const sx = 65 + i * 76;
                slots += `
                  <rect x="${sx}" y="65" width="64" height="80" rx="10" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2"/>
                  <text x="${sx + 32}" y="92" fill="#94a3b8" font-size="10" font-family="JetBrains Mono" text-anchor="middle">${
                    mode === "perm" ? `Flight ${i + 1}` : `Slot ${i + 1}`
                  }</text>
                  <text x="${sx + 32}" y="122" fill="#38bdf8" font-size="16" font-weight="800" font-family="JetBrains Mono" text-anchor="middle">${
                    N - i
                  }</text>
                `;
              }

              svg.innerHTML = `
                <text x="65" y="42" fill="#f8fafc" font-size="13" font-weight="700">${
                  mode === "perm"
                    ? `Permutations (Order Matters): ${factors.join(" × ")} = ${perm.toLocaleString()}`
                    : `Combinations (Order Ignored): (${factors.join(" × ")}) / ${n}! = ${comb.toLocaleString()}`
                }</text>
                ${slots}
                <text x="65" y="185" fill="#cbd5e1" font-size="12" font-family="JetBrains Mono">
                  Permutations are ${n}! = ${nFact.toLocaleString()}× larger than Combinations because order of selection is ${
                    mode === "perm" ? "distinguished." : "ignored."
                  }
                </text>
              `;

              metrics.innerHTML = `
                <div class="metric-box">
                  <span class="m-label">Permutations ₙPₙ</span>
                  <span class="m-val" style="color:${mode === "perm" ? "var(--accent-emerald)" : "var(--text-secondary)"}">${perm.toLocaleString()}</span>
                  <span class="m-sub">Order matters (Astronaut flights)</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Combinations C(N, n)</span>
                  <span class="m-val" style="color:${mode === "choose" ? "var(--accent-emerald)" : "var(--text-secondary)"}">${comb.toLocaleString()}</span>
                  <span class="m-sub">Order ignored (Salesmen hired)</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Ratio ₙPₙ / C(N,n)</span>
                  <span class="m-val" style="color:var(--accent-amber)">${n}! = ${nFact.toLocaleString()}</span>
                  <span class="m-sub">Ways to reorder n items</span>
                </div>
              `;
            };
            sN.addEventListener("input", draw);
            sn.addEventListener("input", draw);
            draw();
          } else {
            // Partitions (Slide 31: 12 analysts -> 3, 4, 5)
            ctrlBox.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>Job 1 (n₁)</span><span class="control-val" id="vn1">3</span></div>
                <input type="range" id="sn1" min="1" max="6" value="3">
              </div>
              <div class="control-group">
                <div class="control-label"><span>Job 2 (n₂)</span><span class="control-val" id="vn2">4</span></div>
                <input type="range" id="sn2" min="1" max="6" value="4">
              </div>
              <div class="control-group">
                <div class="control-label"><span>Job 3 (n₃)</span><span class="control-val" id="vn3">5</span></div>
                <input type="range" id="sn3" min="1" max="6" value="5">
              </div>
            `;
            const sn1 = ctrlBox.querySelector("#sn1");
            const sn2 = ctrlBox.querySelector("#sn2");
            const sn3 = ctrlBox.querySelector("#sn3");
            const draw = () => {
              const n1 = parseInt(sn1.value, 10);
              const n2 = parseInt(sn2.value, 10);
              const n3 = parseInt(sn3.value, 10);
              const N = n1 + n2 + n3;
              ctrlBox.querySelector("#vn1").textContent = n1;
              ctrlBox.querySelector("#vn2").textContent = n2;
              ctrlBox.querySelector("#vn3").textContent = n3;

              const totalWays = Math.round(fact(N) / (fact(n1) * fact(n2) * fact(n3)));

              svg.innerHTML = `
                <text x="350" y="38" fill="#f8fafc" font-size="14" font-weight="700" text-anchor="middle">
                  Partitioning N = ${N} System Analysts into 3 Jobs (${n1} + ${n2} + ${n3} = ${N})
                </text>
                <rect x="65" y="65" width="165" height="110" rx="12" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="2"/>
                <text x="147" y="95" fill="#38bdf8" font-size="13" font-weight="700" text-anchor="middle">Job 1 (n₁ = ${n1})</text>
                <text x="147" y="135" fill="#f8fafc" font-family="JetBrains Mono" font-size="18" font-weight="800" text-anchor="middle">${n1}! = ${fact(n1)}</text>

                <rect x="265" y="65" width="165" height="110" rx="12" fill="rgba(129,140,248,0.15)" stroke="#818cf8" stroke-width="2"/>
                <text x="347" y="95" fill="#818cf8" font-size="13" font-weight="700" text-anchor="middle">Job 2 (n₂ = ${n2})</text>
                <text x="347" y="135" fill="#f8fafc" font-family="JetBrains Mono" font-size="18" font-weight="800" text-anchor="middle">${n2}! = ${fact(n2)}</text>

                <rect x="465" y="65" width="165" height="110" rx="12" fill="rgba(52,211,153,0.15)" stroke="#34d399" stroke-width="2"/>
                <text x="547" y="95" fill="#34d399" font-size="13" font-weight="700" text-anchor="middle">Job 3 (n₃ = ${n3})</text>
                <text x="547" y="135" fill="#f8fafc" font-family="JetBrains Mono" font-size="18" font-weight="800" text-anchor="middle">${n3}! = ${fact(n3)}</text>
              `;

              metrics.innerHTML = `
                <div class="metric-box">
                  <span class="m-label">Total Elements N</span>
                  <span class="m-val">${N} Analysts</span>
                  <span class="m-sub">${N}! = ${fact(N).toLocaleString()}</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Distinct Partitions</span>
                  <span class="m-val" style="color:var(--accent-emerald)">${totalWays.toLocaleString()}</span>
                  <span class="m-sub">${N}! / (${n1}! · ${n2}! · ${n3}!)</span>
                </div>
              `;
            };
            [sn1, sn2, sn3].forEach((s) => s.addEventListener("input", draw));
            draw();
          }
        }

        container.querySelectorAll("[data-comb]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-comb]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            mode = btn.dataset.comb;
            renderMode();
          });
        });

        renderMode();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.5: Conditional Probability & 36 Dice Combinations (Slides 32–34)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m5",
      num: "1.5",
      title: "Conditional Probability: The 36 Yellow & Blue Dice Grid",
      slides: "Slides 32–34 / 462",
      section: "1.5 Conditional Probability",
      theoryTitle: "Reducing the Sample Space via Conditioning",
      theoryLead:
        "When we know that an event B has occurred, our sample space shrinks from Ω (36 dice pairs) down to B. The conditional probability P(A | B) measures the fraction of B that also satisfies A.",
      formulaLabel: "Definition & Multiplication Law (Slides 32–34)",
      formulaTex:
        "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} \\implies P(\\text{Sum}=7 \\mid \\text{Blue} \\in \\{5,6\\}) = \\frac{2/36}{12/36} = \\frac{2}{12} = \\frac{1}{6}",
      keyPoints: [
        "Unconditional (Slide 32): Tossing a yellow and a blue die gives 36 pairs. Six pairs (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) sum to 7 ⇒ P(Sum=7) = 6/36 = 1/6.",
        "Conditioned on Blue ∈ {5,6} (Slide 33): Knowing Blue is 5 or 6 reduces the 36 combinations to 12 combinations, of which (1,6) and (2,5) sum to 7 ⇒ P(Sum=7 | Blue=5,6) = 2/12 = 1/6.",
        "Multiplication Law (Slide 34): P(A ∩ B) = P(A | B) P(B)."
      ],
      exampleTitle: "Interactive 6×6 Yellow & Blue Dice Matrix",
      exampleText:
        "Switch between the conditioning events B and target sums A to watch the 36-cell sample space shrink in real time!",
      labTitle: "Interactive 36-Outcome Conditional Probability Grid",
      labSubtitle: "Slides 32–34: Yellow & Blue Dice Conditioning",
      liveCalc(container) {
        const bEl = container.querySelector("#ch1m5-b");
        const abEl = container.querySelector("#ch1m5-ab");
        const sum = container.querySelector("#ch1m5-sum");
        if (!bEl || !abEl || !sum) return [];
        const mb = bEl.textContent.match(/(\d+)\s*\/\s*36/);
        const mab = abEl.textContent.match(/(\d+)\s*\/\s*36/);
        if (!mb || !mab) return [];
        const B = parseInt(mb[1], 10), AB = parseInt(mab[1], 10);
        const s = parseInt(sum.value, 10);
        const pB = B / 36, pAB = AB / 36;
        const cond = B > 0 ? (pAB / pB).toFixed(4) : "0";
        return [
          { label: "Condition event B (reduced sample space)", tex: "P(B) = \\frac{|B|}{36} = \\frac{" + B + "}{36} = " + pB.toFixed(4) },
          { label: "Intersection with A = {Sum = " + s + "}", tex: "P(A \\cap B) = \\frac{|A \\cap B|}{36} = \\frac{" + AB + "}{36} = " + pAB.toFixed(4) },
          { label: "Conditional probability definition", tex: "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}" },
          { label: "Substituted values", tex: "P(A \\mid B) = " + (B > 0 ? "\\frac{" + pAB.toFixed(4) + "}{" + pB.toFixed(4) + "} = \\frac{" + AB + "}{" + B + "} = " + cond : "\\text{undefined } (P(B) = 0) \\to 0") }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Condition Event B (Given Knowledge)</span>
              </div>
              <div class="btn-row">
                <button class="btn-action" data-cond="all">Full Ω (36)</button>
                <button class="btn-action active" data-cond="blue56">Blue ∈ {5, 6} (Slide 33)</button>
                <button class="btn-action" data-cond="blue6">Blue = 6</button>
                <button class="btn-action" data-cond="yellowEven">Yellow is Even</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Target Event A (Sum of Eyes)</span>
                <span class="control-val" id="ch1m5-sum-val">Sum = 7</span>
              </div>
              <input type="range" id="ch1m5-sum" min="2" max="12" step="1" value="7">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="dice-grid-36" id="ch1m5-grid"></div>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Condition Space |B|</span>
                <span class="m-val" id="ch1m5-b">12 / 36</span>
                <span class="m-sub">P(B) denominator</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Intersection |A ∩ B|</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch1m5-ab">2 / 36</span>
                <span class="m-sub">Green highlighted pairs</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Conditional P(A | B)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch1m5-pab">2/12 = 0.1667</span>
                <span class="m-sub">P(A ∩ B) / P(B)</span>
              </div>
            </div>
          </div>
        `;

        let condMode = "blue56";
        const sumSlider = container.querySelector("#ch1m5-sum");
        const grid = container.querySelector("#ch1m5-grid");

        function checkCond(y, b) {
          if (condMode === "all") return true;
          if (condMode === "blue56") return b === 5 || b === 6;
          if (condMode === "blue6") return b === 6;
          if (condMode === "yellowEven") return y % 2 === 0;
          return true;
        }

        function render() {
          const targetSum = parseInt(sumSlider.value, 10);
          container.querySelector("#ch1m5-sum-val").textContent = `Sum = ${targetSum}`;

          let countB = 0;
          let countAB = 0;
          let html = "";

          for (let y = 1; y <= 6; y++) {
            for (let b = 1; b <= 6; b++) {
              const inB = checkCond(y, b);
              const inA = y + b === targetSum;
              if (inB) countB++;
              if (inB && inA) countAB++;

              let cls = "die-cell";
              if (!inB) cls += " dimmed";
              else if (inA) cls += " target-hit";
              else cls += " cond-active";

              html += `
                <div class="${cls}" title="Yellow=${y}, Blue=${b} (Sum=${y + b})">
                  <div>(${y},${b})</div>
                  <div style="font-size:9px;opacity:0.75">Σ=${y + b}</div>
                </div>
              `;
            }
          }

          grid.innerHTML = html;
          container.querySelector("#ch1m5-b").textContent = `${countB} / 36`;
          container.querySelector("#ch1m5-ab").textContent = `${countAB} / 36`;
          const prob = countB > 0 ? (countAB / countB).toFixed(4) : "0";
          container.querySelector("#ch1m5-pab").textContent = `${countAB}/${countB} = ${prob}`;
        }

        sumSlider.addEventListener("input", render);
        container.querySelectorAll("[data-cond]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-cond]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            condMode = btn.dataset.cond;
            render();
          });
        });

        render();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.6: Law of Total Probability & Bayes' Rule (Company Bills — Slides 35–38)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m6",
      num: "1.6",
      title: "Law of Total Probability & Bayes' Rule (Purchase Bills)",
      slides: "Slides 35–38 / 462",
      section: "1.5 Conditional Probability",
      theoryTitle: "Total Probability & Bayes' Rule in Action",
      theoryLead:
        "When sample space Ω is partitioned into disjoint sources B₁, ..., Bₙ, the Law of Total Probability computes the overall event rate P(F), and Bayes' Rule inverts the conditioning to find which source caused F!",
      formulaLabel: "Slide 37–38 Company Purchase Bills Calculation",
      formulaTex:
        "P(F) = \\sum_{i} P(F \\mid B_i)P(B_i) = 3\\%, \\qquad P(A \\mid F) = \\frac{0.01 \\times 0.40}{0.03} = \\frac{2}{15} \\approx 13.33\\%",
      keyPoints: [
        "Prior Shares P(Bᵢ): Person A makes 40% of bills, B makes 30%, C makes 20%, D makes 10%.",
        "Conditional Fault Rates P(F | Bᵢ): A has 1% mistakes, B has 2%, C has 5%, D has 10%.",
        "Total Probability P(F): 0.01(0.4) + 0.02(0.3) + 0.05(0.2) + 0.10(0.1) = 0.004 + 0.006 + 0.010 + 0.010 = 0.03 (3%).",
        "Bayes Posterior P(A | F): Even though Person A processes 40% of all bills, they only account for 2/15 (13.33%) of faulty bills!"
      ],
      exampleTitle: "Interactive 4-Employee Bayesian Fault Inspector",
      exampleText:
        "Adjust the error rates of Persons A, B, C, and D below (or reset to Slide 37's exact numbers) to see how each person contributes to P(F) and the Bayesian posterior P(Person | Fault).",
      labTitle: "Bayesian Bill Fault Attribution Lab",
      labSubtitle: "Slides 35–38: Total Probability (3%) & Bayes' Rule (2/15 = 13.33%)",
      liveCalc(container) {
        const sl = ["fa-s", "fb-s", "fc-s", "fd-s"].map((id) => container.querySelector("#" + id));
        if (sl.some((s) => !s)) return [];
        const shares = [0.4, 0.3, 0.2, 0.1];
        const nm = ["A", "B", "C", "D"];
        const rates = sl.map((s) => parseFloat(s.value) / 100);
        if (rates.some(isNaN)) return [];
        const contribs = shares.map((sh, i) => sh * rates[i]);
        const totalF = contribs.reduce((a, b) => a + b, 0);
        const terms = shares.map((sh, i) => sh.toFixed(2) + " \\cdot " + rates[i].toFixed(3)).join(" + ");
        const out = [
          { label: "Law of Total Probability", tex: "P(F) = \\sum_i P(F \\mid B_i)\\,P(B_i) = " + terms },
          { label: "Total fault rate", tex: "P(F) = " + contribs.map((c) => c.toFixed(4)).join(" + ") + " = " + totalF.toFixed(4) + " = " + (totalF * 100).toFixed(2) + "\\%" }
        ];
        nm.forEach((n, i) => {
          const post = totalF > 0 ? contribs[i] / totalF : 0;
          out.push({
            label: "Bayes' Rule for Person " + n,
            tex: "P(" + n + " \\mid F) = \\frac{P(F \\mid " + n + ")\\,P(" + n + ")}{P(F)} = \\frac{" + rates[i].toFixed(3) + " \\cdot " + shares[i].toFixed(2) + "}{" + totalF.toFixed(4) + "} = " + (post * 100).toFixed(2) + "\\%"
          });
        });
        return out;
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>A (40% share) Fault Rate</span><span class="control-val" id="fa-v">1.0%</span></div>
              <input type="range" id="fa-s" min="0.5" max="15" step="0.5" value="1">
            </div>
            <div class="control-group">
              <div class="control-label"><span>B (30% share) Fault Rate</span><span class="control-val" id="fb-v">2.0%</span></div>
              <input type="range" id="fb-s" min="0.5" max="15" step="0.5" value="2">
            </div>
            <div class="control-group">
              <div class="control-label"><span>C (20% share) Fault Rate</span><span class="control-val" id="fc-v">5.0%</span></div>
              <input type="range" id="fc-s" min="0.5" max="15" step="0.5" value="5">
            </div>
            <div class="control-group">
              <div class="control-label"><span>D (10% share) Fault Rate</span><span class="control-val" id="fd-v">10.0%</span></div>
              <input type="range" id="fd-s" min="0.5" max="15" step="0.5" value="10">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch1m6-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Total Fault P(F)</span>
                <span class="m-val" id="ch1m6-pf">3.00%</span>
                <span class="m-sub">Law of Total Probability</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Bayes P(A | Fault)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch1m6-paf">13.33%</span>
                <span class="m-sub">Slide 38: 2/15 = 0.1333</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Bayes P(D | Fault)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch1m6-pdf">33.33%</span>
                <span class="m-sub">10% volume, 33.3% of faults!</span>
              </div>
            </div>
          </div>
        `;

        const shares = [0.4, 0.3, 0.2, 0.1];
        const names = ["Person A (40%)", "Person B (30%)", "Person C (20%)", "Person D (10%)"];
        const cols = ["#38bdf8", "#818cf8", "#fbbf24", "#fb7185"];
        const sliders = ["fa-s", "fb-s", "fc-s", "fd-s"].map((id) => container.querySelector(`#${id}`));
        const vals = ["fa-v", "fb-v", "fc-v", "fd-v"].map((id) => container.querySelector(`#${id}`));
        const svg = container.querySelector("#ch1m6-svg");

        function update() {
          const rates = sliders.map((s, idx) => {
            const v = parseFloat(s.value);
            vals[idx].textContent = `${v.toFixed(1)}%`;
            return v / 100;
          });

          const contribs = shares.map((sh, i) => sh * rates[i]);
          const totalF = contribs.reduce((a, b) => a + b, 0);
          const posteriors = contribs.map((c) => (totalF > 0 ? c / totalF : 0));

          container.querySelector("#ch1m6-pf").textContent = `${(totalF * 100).toFixed(2)}%`;
          container.querySelector("#ch1m6-paf").textContent = `${(posteriors[0] * 100).toFixed(2)}%`;
          container.querySelector("#ch1m6-pdf").textContent = `${(posteriors[3] * 100).toFixed(2)}%`;

          let html = `
            <text x="40" y="30" fill="#cbd5e1" font-size="12" font-weight="700">Prior Bill Volume Share P(Person) vs. Posterior Fault Responsibility P(Person | Fault)</text>
          `;

          for (let i = 0; i < 4; i++) {
            const y = 52 + i * 48;
            const priorW = shares[i] * 240;
            const postW = posteriors[i] * 240;

            html += `
              <text x="40" y="${y + 18}" fill="${cols[i]}" font-size="12" font-weight="700" font-family="JetBrains Mono">${names[i]}</text>
              <!-- Prior bar -->
              <rect x="175" y="${y}" width="${priorW}" height="14" rx="4" fill="${cols[i]}" opacity="0.4"/>
              <text x="${182 + priorW}" y="${y + 11}" fill="#94a3b8" font-size="10" font-family="JetBrains Mono">Prior: ${(shares[i] * 100).toFixed(0)}%</text>
              <!-- Posterior bar -->
              <rect x="175" y="${y + 17}" width="${postW}" height="15" rx="4" fill="${cols[i]}"/>
              <text x="${182 + postW}" y="${y + 29}" fill="#f8fafc" font-size="11" font-weight="700" font-family="JetBrains Mono">
                Posterior P(${["A", "B", "C", "D"][i]}|F) = ${(posteriors[i] * 100).toFixed(1)}%
              </text>
            `;
          }

          svg.innerHTML = html;
        }

        sliders.forEach((s) => s.addEventListener("input", update));
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.7: Medical Diagnosis & Rare Cancer Paradox (Slides 39–43)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m7",
      num: "1.7",
      title: "Medical Application: Oncology Test & Base-Rate Paradox",
      slides: "Slides 39–43 / 462",
      section: "1.5 Medical Bayes Application",
      theoryTitle: "Sensitivity, Specificity & Positive Predictive Value",
      theoryLead:
        "Even a test with 99% Sensitivity and 98% Specificity yields only a 20% Positive Predictive Value when screening for a rare cancer (prevalence P(D⁺) = 0.005)!",
      formulaLabel: "Slide 41–43 Predictive Positive Value Formula",
      formulaTex:
        "P(D^+ \\mid T^+) = \\frac{\\text{Sens} \\times P(D^+)}{\\text{Sens} \\times P(D^+) + (1-\\text{Spec}) \\times (1-P(D^+))} = \\frac{0.99 \\times 0.005}{0.99(0.005) + 0.02(0.995)} = 20\\%",
      keyPoints: [
        "Sensitivity = P(T⁺ | D⁺): Probability an ill person tests positive (Slide 43: 99%). False negative = P(T⁻ | D⁺) = 1%.",
        "Specificity = P(T⁻ | D⁻): Probability a healthy person tests negative (Slide 43: 98%). False positive = P(T⁺ | D⁻) = 2%.",
        "Why is P(D⁺ | T⁺) only 20%? Out of 1,000 people, 5 have cancer (≈5 true positives), while 995 are healthy and 2% of 995 gives ≈20 false positives! So 5 / (5 + 20) = 20%."
      ],
      exampleTitle: "Interactive Oncology Screening Simulator",
      exampleText:
        "Scrub the Prevalence P(D⁺), Sensitivity, and Specificity sliders below to see how False Positives overwhelm True Positives when a disease is rare.",
      labTitle: "Medical Screening & Base-Rate Paradox Lab",
      labSubtitle: "Slides 39–43: Sensitivity (99%), Specificity (98%), Prevalence (0.005) ⇒ PPV = 20%",
      liveCalc(container) {
        const a = container.querySelector("#sens-s");
        const b = container.querySelector("#spec-s");
        const c = container.querySelector("#prev-s");
        if (!a || !b || !c) return [];
        const sens = parseFloat(a.value) / 100, spec = parseFloat(b.value) / 100, prev = parseFloat(c.value) / 100;
        if (isNaN(sens) || isNaN(spec) || isNaN(prev)) return [];
        const tp = sens * prev, fp = (1 - spec) * (1 - prev), fn = (1 - sens) * prev, tn = spec * (1 - prev);
        const ppv = tp + fp > 0 ? tp / (tp + fp) : 0;
        const npv = tn + fn > 0 ? tn / (tn + fn) : 0;
        const f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4);
        return [
          { label: "Positive Predictive Value (Bayes' Rule)", tex: "P(D^+ \\mid T^+) = \\frac{\\text{Sens}\\,P(D^+)}{\\text{Sens}\\,P(D^+) + (1-\\text{Spec})(1-P(D^+))}" },
          { label: "Substituted values", tex: "= \\frac{" + f3(sens) + " \\cdot " + f3(prev) + "}{" + f3(sens) + " \\cdot " + f3(prev) + " + " + f3(1 - spec) + " \\cdot " + f3(1 - prev) + "} = \\frac{" + f4(tp) + "}{" + f4(tp + fp) + "} = " + (ppv * 100).toFixed(1) + "\\%" },
          { label: "Negative Predictive Value", tex: "P(D^- \\mid T^-) = \\frac{" + f3(spec) + " \\cdot " + f3(1 - prev) + "}{" + f3(spec) + " \\cdot " + f3(1 - prev) + " + " + f3(1 - sens) + " \\cdot " + f3(prev) + "} = \\frac{" + f4(tn) + "}{" + f4(tn + fn) + "} = " + (npv * 100).toFixed(3) + "\\%" },
          { label: "Expected counts per 1,000 patients", tex: "TP = 1000 \\cdot " + f3(sens) + " \\cdot " + f3(prev) + " = " + (tp * 1000).toFixed(1) + ", \\quad FP = 1000 \\cdot " + f3(1 - spec) + " \\cdot " + f3(1 - prev) + " = " + (fp * 1000).toFixed(1) }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Sensitivity P(T⁺ | D⁺)</span><span class="control-val" id="sens-v">99.0%</span></div>
              <input type="range" id="sens-s" min="70" max="99.9" step="0.5" value="99">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Specificity P(T⁻ | D⁻)</span><span class="control-val" id="spec-v">98.0%</span></div>
              <input type="range" id="spec-s" min="70" max="99.9" step="0.5" value="98">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Prevalence P(D⁺)</span><span class="control-val" id="prev-v">0.5% (0.005)</span></div>
              <input type="range" id="prev-s" min="0.5" max="25" step="0.5" value="0.5">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch1m7-reset">🔬 Load Slide 43 Oncology Example (99%, 98%, 0.005 → 20.0%)</button>
            </div>
            <svg class="svg-stage" id="ch1m7-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Positive Predictive P(D⁺|T⁺)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch1m7-ppv">19.92% (≈20%)</span>
                <span class="m-sub">Chance positive patient is truly ill</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Negative Predictive P(D⁻|T⁻)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch1m7-npv">99.99%</span>
                <span class="m-sub">Chance negative patient is healthy</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Per 1,000 Patients Screened</span>
                <span class="m-val" style="color:var(--accent-amber);font-size:15px;" id="ch1m7-counts">5 TP vs 20 FP</span>
                <span class="m-sub">False Positives vs True Positives</span>
              </div>
            </div>
          </div>
        `;

        const sSens = container.querySelector("#sens-s");
        const sSpec = container.querySelector("#spec-s");
        const sPrev = container.querySelector("#prev-s");
        const svg = container.querySelector("#ch1m7-svg");

        function update() {
          const sens = parseFloat(sSens.value) / 100;
          const spec = parseFloat(sSpec.value) / 100;
          const prev = parseFloat(sPrev.value) / 100;

          container.querySelector("#sens-v").textContent = `${(sens * 100).toFixed(1)}%`;
          container.querySelector("#spec-v").textContent = `${(spec * 100).toFixed(1)}%`;
          container.querySelector("#prev-v").textContent = `${(prev * 100).toFixed(1)}% (${prev.toFixed(3)})`;

          const tpRate = sens * prev;
          const fpRate = (1 - spec) * (1 - prev);
          const fnRate = (1 - sens) * prev;
          const tnRate = spec * (1 - prev);

          const ppv = tpRate / (tpRate + fpRate);
          const npv = tnRate / (tnRate + fnRate);

          container.querySelector("#ch1m7-ppv").textContent = `${(ppv * 100).toFixed(1)}%`;
          container.querySelector("#ch1m7-npv").textContent = `${(npv * 100).toFixed(3)}%`;

          const tp1000 = (tpRate * 1000).toFixed(1);
          const fp1000 = (fpRate * 1000).toFixed(1);
          container.querySelector("#ch1m7-counts").textContent = `${tp1000} True+ vs ${fp1000} False+`;

          const totalPosW = 540;
          const tpW = ppv * totalPosW;
          const fpW = (1 - ppv) * totalPosW;

          svg.innerHTML = `
            <text x="80" y="42" fill="#f8fafc" font-size="13" font-weight="700">
              Breakdown of All Positive Test Results (T⁺): Why P(D⁺ | T⁺) = ${(ppv * 100).toFixed(1)}%
            </text>

            <!-- Stacked Bar of Positive Tests -->
            <rect x="80" y="65" width="${tpW}" height="54" rx="6" fill="#34d399"/>
            <rect x="${80 + tpW}" y="65" width="${fpW}" height="54" rx="6" fill="#fb7185"/>

            <text x="${80 + Math.max(30, tpW / 2)}" y="97" fill="#070b14" font-family="JetBrains Mono" font-size="12" font-weight="800" text-anchor="middle">
              TP: ${(ppv * 100).toFixed(1)}%
            </text>
            <text x="${80 + tpW + fpW / 2}" y="97" fill="#070b14" font-family="JetBrains Mono" font-size="12" font-weight="800" text-anchor="middle">
              False Positives (Healthy T⁺): ${((1 - ppv) * 100).toFixed(1)}%
            </text>

            <!-- 1000 Patient Tree Summary -->
            <g transform="translate(80, 145)">
              <rect x="0" y="0" width="255" height="72" rx="10" fill="rgba(52,211,153,0.12)" stroke="rgba(52,211,153,0.4)"/>
              <text x="16" y="26" fill="#34d399" font-size="12" font-weight="700">Ill Patients (D⁺): ${(prev * 1000).toFixed(1)} per 1,000</text>
              <text x="16" y="50" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11">True Positives (T⁺): ${tp1000}</text>

              <rect x="285" y="0" width="255" height="72" rx="10" fill="rgba(251,113,133,0.12)" stroke="rgba(251,113,133,0.4)"/>
              <text x="301" y="26" fill="#fb7185" font-size="12" font-weight="700">Healthy (D⁻): ${((1 - prev) * 1000).toFixed(1)} per 1,000</text>
              <text x="301" y="50" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11">False Positives (T⁺): ${fp1000}</text>
            </g>
          `;
        }

        [sSens, sSpec, sPrev].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch1m7-reset").addEventListener("click", () => {
          sSens.value = 99;
          sSpec.value = 98;
          sPrev.value = 0.5;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 1.8: Independence & Pairwise vs Mutual Counterexample (Slides 44–48)
    // ------------------------------------------------------------------------
    {
      id: "ch1-m8",
      num: "1.8",
      title: "Independence vs. Pairwise Independence Counterexample",
      slides: "Slides 44–48 / 462",
      section: "1.6 Independence",
      theoryTitle: "Statistical Independence & The Classic Counterexample",
      theoryLead:
        "Events A and B are independent iff P(A ∩ B) = P(A)P(B), or equivalently P(A | B) = P(A). For 3 or more events, pairwise independence does NOT guarantee mutual independence!",
      formulaLabel: "Slide 47–48 Counterexample (White & Black Dice)",
      formulaTex:
        "P(A_i \\cap A_j) = \\frac{1}{4} = P(A_i)P(A_j) \\;(\\text{pairwise}), \\quad \\text{but } P(A_1 \\cap A_2 \\cap A_3) = 0 \\neq \\frac{1}{8}",
      keyPoints: [
        "Slide 44 Colored Die: 1,4 are Red; 2,3,5 are Blue; 6 is Yellow. A = {1,3,5} (odd, P(A)=1/2), B = {2,3,5} (blue, P(B)=1/2). Then P(A | B) = 2/3 ≠ 1/2 ⇒ Dependent!",
        "Slide 47–48 Counterexample: A₁ = white die odd (1/2), A₂ = black die odd (1/2), A₃ = sum is odd (1/2).",
        "Any two of {A₁, A₂, A₃} have intersection probability 9/36 = 1/4 = (1/2)(1/2) (pairwise independent). Yet if both dice are odd, their sum is EVEN! Thus P(A₁ ∩ A₂ ∩ A₃) = 0 ≠ 1/8!"
      ],
      exampleTitle: "Interactive Pairwise vs. Mutual Independence Proof",
      exampleText:
        "Inspect the 36 (White, Black) die outcomes below and click the pairwise intersections vs. the triple intersection A₁ ∩ A₂ ∩ A₃ to see why it is empty!",
      labTitle: "Pairwise vs. Mutual Independence Explorer",
      labSubtitle: "Slides 44–48: Colored Die & The 3-Event Counterexample",
      liveCalc(container) {
        const btn = container.querySelector("[data-ind].active");
        if (!btn) return [];
        const mode = btn.dataset.ind;
        let hits = 0;
        for (let w = 1; w <= 6; w++) {
          for (let b = 1; b <= 6; b++) {
            const a1 = w % 2 === 1, a2 = b % 2 === 1, a3 = (w + b) % 2 === 1;
            const m = mode === "a1a2" ? a1 && a2 : mode === "a1a3" ? a1 && a3 : mode === "a2a3" ? a2 && a3 : a1 && a2 && a3;
            if (m) hits++;
          }
        }
        if (mode === "triple") {
          return [
            { label: "Observed triple intersection (count / 36)", tex: "P(A_1 \\cap A_2 \\cap A_3) = \\frac{" + hits + "}{36} = " + (hits / 36) },
            { label: "Product of marginals", tex: "P(A_1)P(A_2)P(A_3) = \\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8} = 0.125" },
            { label: "Mutual independence check", tex: (hits / 36 === 0.125 ? "\\text{equal} \\Rightarrow \\text{mutually independent}" : hits + "/36 \\neq 1/8 \\Rightarrow \\text{NOT mutually independent}") }
          ];
        }
        const nm = { a1a2: ["A_1", "A_2"], a1a3: ["A_1", "A_3"], a2a3: ["A_2", "A_3"] }[mode] || ["A_i", "A_j"];
        return [
          { label: "Observed pairwise intersection (count / 36)", tex: "P(" + nm[0] + " \\cap " + nm[1] + ") = \\frac{" + hits + "}{36} = " + (hits / 36).toFixed(4) },
          { label: "Product of marginals", tex: "P(" + nm[0] + ")P(" + nm[1] + ") = \\frac{1}{2} \\cdot \\frac{1}{2} = \\frac{1}{4} = 0.2500" },
          { label: "Independence check", tex: (hits / 36 === 0.25 ? "\\frac{1}{4} = \\frac{1}{4} \\Rightarrow \\text{pairwise independent}" : "\\text{not equal} \\Rightarrow \\text{dependent}") }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action" data-ind="a1a2">Pair A₁ ∩ A₂ (White Odd & Black Odd)</button>
            <button class="btn-action" data-ind="a1a3">Pair A₁ ∩ A₃ (White Odd & Sum Odd)</button>
            <button class="btn-action" data-ind="a2a3">Pair A₂ ∩ A₃ (Black Odd & Sum Odd)</button>
            <button class="btn-action active" data-ind="triple">Triple A₁ ∩ A₂ ∩ A₃ (Counterexample!)</button>
          </div>

          <div class="lab-canvas-card">
            <div class="dice-grid-36" id="ch1m8-grid"></div>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Observed Intersection</span>
                <span class="m-val" id="ch1m8-obs" style="color:var(--accent-rose)">0 / 36 = 0</span>
                <span class="m-sub" id="ch1m8-sub">Odd + Odd is NEVER Odd!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Product of Marginals</span>
                <span class="m-val" id="ch1m8-prod">1/8 = 0.125</span>
                <span class="m-sub">P(A₁)P(A₂)P(A₃)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Independence Status</span>
                <span class="m-val" id="ch1m8-verdict" style="color:var(--accent-rose);font-size:15px;">NOT Mutually Independent</span>
                <span class="m-sub">Pairwise ✓, Mutual ✗</span>
              </div>
            </div>
          </div>
        `;

        let mode = "triple";
        const grid = container.querySelector("#ch1m8-grid");

        function render() {
          let hits = 0;
          let html = "";

          for (let w = 1; w <= 6; w++) {
            for (let b = 1; b <= 6; b++) {
              const a1 = w % 2 === 1;
              const a2 = b % 2 === 1;
              const a3 = (w + b) % 2 === 1;

              let match = false;
              if (mode === "a1a2") match = a1 && a2;
              else if (mode === "a1a3") match = a1 && a3;
              else if (mode === "a2a3") match = a2 && a3;
              else if (mode === "triple") match = a1 && a2 && a3;

              if (match) hits++;

              html += `
                <div class="die-cell ${match ? "target-hit" : "dimmed"}">
                  <div>(${w},${b})</div>
                  <div style="font-size:9px;">Σ=${w + b}</div>
                </div>
              `;
            }
          }

          grid.innerHTML = html;

          if (mode === "triple") {
            container.querySelector("#ch1m8-obs").textContent = "0 / 36 = 0";
            container.querySelector("#ch1m8-obs").style.color = "var(--accent-rose)";
            container.querySelector("#ch1m8-sub").textContent = "Odd + Odd = Even (Impossible for A₃!)";
            container.querySelector("#ch1m8-prod").textContent = "(1/2)³ = 1/8";
            container.querySelector("#ch1m8-verdict").textContent = "0 ≠ 1/8 (Fails Mutual)";
            container.querySelector("#ch1m8-verdict").style.color = "var(--accent-rose)";
          } else {
            container.querySelector("#ch1m8-obs").textContent = `${hits} / 36 = 1/4`;
            container.querySelector("#ch1m8-obs").style.color = "var(--accent-emerald)";
            container.querySelector("#ch1m8-sub").textContent = "9 of 36 outcomes match";
            container.querySelector("#ch1m8-prod").textContent = "(1/2)² = 1/4";
            container.querySelector("#ch1m8-verdict").textContent = "1/4 = 1/4 (Pairwise Independent!)";
            container.querySelector("#ch1m8-verdict").style.color = "var(--accent-emerald)";
          }
        }

        container.querySelectorAll("[data-ind]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-ind]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            mode = btn.dataset.ind;
            render();
          });
        });

        render();
      }
    }
  ]
};
