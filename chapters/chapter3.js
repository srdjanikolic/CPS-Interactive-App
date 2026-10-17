// ============================================================================
// CHAPTER 3: JOINT DISTRIBUTIONS (Slides 99–148 / 462 • PDF Pages 1–50)
// ============================================================================

window.CHAPTER_3 = {
  id: "ch3",
  badge: "Ch 3",
  title: "Chapter 3: Joint Distributions",
  subtitle: "Slides 99–148 • Joint PMF/PDF, Marginals, Copulas, Conditionals & Order Statistics",
  pdfFile: "SlidesCourse2026-2027Chapter3.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 3.1: Discrete Joint PMF & Marginal Distributions (Slides 99–104, 113–114)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m1",
      num: "3.1",
      title: "Discrete Joint PMF p(x, y) & Marginal Distributions g(x), h(y)",
      slides: "Slides 99–104, 113–114 / 462",
      section: "3.1–3.2 Discrete Joint & Marginals",
      theoryTitle: "Joint Probability Mass Function & Summing Out Marginals",
      theoryLead:
        "When studying multiple random variables simultaneously (e.g., predator vs. prey counts, 3D wind velocity, blue and red dice), the joint PMF p(xᵢ, yⱼ) = P(X = xᵢ, Y = yⱼ) gives the probability of each pair, while summing across rows or columns yields the marginal distributions g(x) and h(y).",
      formulaLabel: "Joint PMF & Marginal Summations (Slides 103 & 113–114)",
      formulaTex:
        "p(x_i, y_j) = P(X=x_i, Y=y_j), \\quad g(x) = \\sum_y p(x,y), \\quad h(y) = \\sum_x p(x,y)",
      keyPoints: [
        "Axioms of Joint PMF (Slide 103): p(xᵢ, yⱼ) ≥ 0 for all (xᵢ, yⱼ) and ∑ᵢ ∑ⱼ p(xᵢ, yⱼ) = 1.",
        "Slide 103 Example: X ∈ {1, 2}, Y ∈ {0, 1} with p(1,0)=0.25, p(1,1)=0.05, p(2,0)=0.45, p(2,1)=0.25.",
        "Slide 114 Example: p(x, y) = e⁻⁵ 5ʸ⁻¹ / y! for x ∈ {1,2,3,4,5}, y ∈ {0,1,2,...}. Summing over y gives g(x) = 1/5 (Discrete Uniform), and summing over x = 1..5 gives h(y) = e⁻⁵ 5ʸ / y! (Poisson(5))."
      ],
      exampleTitle: "Interactive Joint Table & Marginal Projections",
      exampleText:
        "Switch between the Slide 103 2×2 Joint Table (adjust cell probabilities interactively!) and the Slide 114 Poisson-Uniform Joint Table to see how row and column sums form g(x) and h(y).",
      labTitle: "Discrete Joint PMF p(x,y) & Marginal Summation Lab",
      labSubtitle: "Slides 103 & 114: Row Sums g(x) and Column Sums h(y)",
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" data-jmode="s103">📊 Slide 103 Example: 2×2 Table (p(1,0)=0.25, ...)</button>
            <button class="btn-action" data-jmode="s114">🧮 Slide 114 Example: p(x,y) = e⁻⁵ 5ʸ⁻¹ / y!</button>
          </div>
          <div class="controls-grid" id="ch3m1-ctrl"></div>
          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip" id="ch3m1-metrics"></div>
          </div>
        `;

        let jmode = "s103";
        const ctrl = container.querySelector("#ch3m1-ctrl");
        const svg = container.querySelector("#ch3m1-svg");
        const metrics = container.querySelector("#ch3m1-metrics");

        function render() {
          if (jmode === "s103") {
            ctrl.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>p(1, 0)</span><span class="control-val" id="v10">0.25</span></div>
                <input type="range" id="s10" min="0.05" max="0.60" step="0.05" value="0.25">
              </div>
              <div class="control-group">
                <div class="control-label"><span>p(1, 1)</span><span class="control-val" id="v11">0.05</span></div>
                <input type="range" id="s11" min="0.05" max="0.60" step="0.05" value="0.05">
              </div>
              <div class="control-group">
                <div class="control-label"><span>p(2, 0)</span><span class="control-val" id="v20">0.45</span></div>
                <input type="range" id="s20" min="0.05" max="0.60" step="0.05" value="0.45">
              </div>
            `;

            const s10 = ctrl.querySelector("#s10");
            const s11 = ctrl.querySelector("#s11");
            const s20 = ctrl.querySelector("#s20");

            const draw103 = () => {
              let p10 = parseFloat(s10.value);
              let p11 = parseFloat(s11.value);
              let p20 = parseFloat(s20.value);
              const sum3 = p10 + p11 + p20;
              if (sum3 > 0.95) {
                const scale = 0.95 / sum3;
                p10 *= scale;
                p11 *= scale;
                p20 *= scale;
              }
              const p21 = Math.max(0, 1 - (p10 + p11 + p20));

              ctrl.querySelector("#v10").textContent = p10.toFixed(2);
              ctrl.querySelector("#v11").textContent = p11.toFixed(2);
              ctrl.querySelector("#v20").textContent = p20.toFixed(2);

              const g1 = p10 + p11;
              const g2 = p20 + p21;
              const h0 = p10 + p20;
              const h1 = p11 + p21;

              svg.innerHTML = `
                <text x="350" y="28" fill="#f8fafc" font-size="13" font-weight="700" text-anchor="middle">
                  Slide 103 Bivariate Table p(x, y) with Marginal Row Sums g(x) &amp; Column Sums h(y)
                </text>

                <!-- Column Headers -->
                <text x="245" y="62" fill="#38bdf8" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">Y = 0</text>
                <text x="385" y="62" fill="#38bdf8" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">Y = 1</text>
                <text x="535" y="62" fill="#34d399" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">Marginal g(x)</text>

                <!-- Row X = 1 -->
                <text x="125" y="108" fill="#c084fc" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">X = 1</text>
                <rect x="185" y="76" width="120" height="50" rx="8" fill="rgba(56,189,248,${0.12 + p10 * 0.65})" stroke="#38bdf8"/>
                <text x="245" y="107" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">${p10.toFixed(2)}</text>

                <rect x="325" y="76" width="120" height="50" rx="8" fill="rgba(56,189,248,${0.12 + p11 * 0.65})" stroke="#38bdf8"/>
                <text x="385" y="107" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">${p11.toFixed(2)}</text>

                <rect x="475" y="76" width="120" height="50" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/>
                <text x="535" y="107" fill="#34d399" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">g(1) = ${g1.toFixed(2)}</text>

                <!-- Row X = 2 -->
                <text x="125" y="170" fill="#c084fc" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">X = 2</text>
                <rect x="185" y="138" width="120" height="50" rx="8" fill="rgba(56,189,248,${0.12 + p20 * 0.65})" stroke="#38bdf8"/>
                <text x="245" y="169" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">${p20.toFixed(2)}</text>

                <rect x="325" y="138" width="120" height="50" rx="8" fill="rgba(56,189,248,${0.12 + p21 * 0.65})" stroke="#38bdf8"/>
                <text x="385" y="169" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">${p21.toFixed(2)}</text>

                <rect x="475" y="138" width="120" height="50" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/>
                <text x="535" y="169" fill="#34d399" font-family="JetBrains Mono" font-size="15" font-weight="800" text-anchor="middle">g(2) = ${g2.toFixed(2)}</text>

                <!-- Marginal h(y) Row -->
                <text x="125" y="226" fill="#fbbf24" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">Marginal h(y)</text>
                <rect x="185" y="200" width="120" height="40" rx="8" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="2"/>
                <text x="245" y="225" fill="#fbbf24" font-family="JetBrains Mono" font-size="14" font-weight="800" text-anchor="middle">h(0) = ${h0.toFixed(2)}</text>

                <rect x="325" y="200" width="120" height="40" rx="8" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="2"/>
                <text x="385" y="225" fill="#fbbf24" font-family="JetBrains Mono" font-size="14" font-weight="800" text-anchor="middle">h(1) = ${h1.toFixed(2)}</text>

                <rect x="475" y="200" width="120" height="40" rx="8" fill="rgba(255,255,255,0.08)" stroke="#94a3b8"/>
                <text x="535" y="225" fill="#f8fafc" font-family="JetBrains Mono" font-size="13" font-weight="800" text-anchor="middle">∑∑ = 1.00</text>
              `;

              const indep = Math.abs(p10 - g1 * h0) < 0.005;
              metrics.innerHTML = `
                <div class="metric-box">
                  <span class="m-label">Marginal of X: g(1), g(2)</span>
                  <span class="m-val" style="color:var(--accent-emerald)">${g1.toFixed(2)}, ${g2.toFixed(2)}</span>
                  <span class="m-sub">Row sums ∑_y p(x, y)</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Marginal of Y: h(0), h(1)</span>
                  <span class="m-val" style="color:var(--accent-amber)">${h0.toFixed(2)}, ${h1.toFixed(2)}</span>
                  <span class="m-sub">Column sums ∑_x p(x, y)</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Test p(1,0) vs g(1)h(0)</span>
                  <span class="m-val" style="font-size:15px;color:${indep ? "var(--accent-emerald)" : "var(--accent-rose)"}">${p10.toFixed(2)} vs ${(g1 * h0).toFixed(3)}</span>
                  <span class="m-sub">${indep ? "Independent!" : "Dependent (p ≠ g·h)"}</span>
                </div>
              `;
            };

            [s10, s11, s20].forEach((s) => s.addEventListener("input", draw103));
            draw103();
          } else {
            // Slide 114: p(x, y) = e^-5 * 5^(y-1) / y! for x = 1..5, y = 0,1,2...
            ctrl.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>Inspect Y = y value</span><span class="control-val" id="vy">y = 5</span></div>
                <input type="range" id="sy" min="0" max="12" step="1" value="5">
              </div>
            `;
            const sy = ctrl.querySelector("#sy");
            const fact = (n) => {
              let r = 1;
              for (let i = 2; i <= n; i++) r *= i;
              return r;
            };
            const draw114 = () => {
              const ySel = parseInt(sy.value, 10);
              ctrl.querySelector("#vy").textContent = `y = ${ySel}`;
              const hy = (Math.exp(-5) * Math.pow(5, ySel)) / fact(ySel);
              const pxy = hy / 5;

              let bars = `
                <text x="350" y="26" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
                  Slide 114: p(x, y) = e⁻⁵ 5ʸ⁻¹ / y! is Identical Across x ∈ {1,2,3,4,5} ⇒ g(x) = 1/5, h(y) = Po(5)
                </text>
                <line x1="55" y1="205" x2="650" y2="205" stroke="#475569" stroke-width="1.5"/>
              `;

              for (let y = 0; y <= 12; y++) {
                const hVal = (Math.exp(-5) * Math.pow(5, y)) / fact(y);
                const bx = 65 + y * 44;
                const totH = (hVal / 0.18) * 150;
                const sliceH = totH / 5;
                for (let x = 1; x <= 5; x++) {
                  const by = 205 - x * sliceH;
                  bars += `<rect x="${bx}" y="${by}" width="32" height="${sliceH - 1}" rx="2" fill="${
                    y === ySel ? "#34d399" : "rgba(56,189,248,0.65)"
                  }" stroke="#070b14" stroke-width="1"/>`;
                }
                bars += `<text x="${bx + 16}" y="224" fill="${
                  y === ySel ? "#34d399" : "#94a3b8"
                }" font-family="JetBrains Mono" font-size="10" text-anchor="middle">y=${y}</text>`;
              }

              svg.innerHTML = bars;
              metrics.innerHTML = `
                <div class="metric-box">
                  <span class="m-label">Joint Cell p(x, ${ySel})</span>
                  <span class="m-val">${pxy.toFixed(5)}</span>
                  <span class="m-sub">For each x ∈ {1, 2, 3, 4, 5}</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Marginal g(x) = ∑_y p(x,y)</span>
                  <span class="m-val" style="color:var(--accent-emerald)">1/5 = 0.200</span>
                  <span class="m-sub">Uniform on {1, 2, 3, 4, 5}</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Marginal h(${ySel}) = 5·p(x,${ySel})</span>
                  <span class="m-val" style="color:var(--accent-amber)">${hy.toFixed(5)}</span>
                  <span class="m-sub">Poisson(5) at y = ${ySel}</span>
                </div>
              `;
            };
            sy.addEventListener("input", draw114);
            draw114();
          }
        }

        container.querySelectorAll("[data-jmode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-jmode]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            jmode = btn.dataset.jmode;
            render();
          });
        });

        render();
      },
      liveCalc(container) {
        const f2 = (x) => x.toFixed(2);
        const s10 = container.querySelector("#s10");
        if (s10) {
          const s11 = container.querySelector("#s11");
          const s20 = container.querySelector("#s20");
          let p10 = parseFloat(s10.value);
          let p11 = parseFloat(s11.value);
          let p20 = parseFloat(s20.value);
          if ([p10, p11, p20].some(isNaN)) return [];
          const sum3 = p10 + p11 + p20;
          if (sum3 > 0.95) {
            const sc = 0.95 / sum3;
            p10 *= sc;
            p11 *= sc;
            p20 *= sc;
          }
          const p21 = Math.max(0, 1 - (p10 + p11 + p20));
          const g1 = p10 + p11;
          const g2 = p20 + p21;
          const h0 = p10 + p20;
          const h1 = p11 + p21;
          const gh = g1 * h0;
          return [
            { label: "Remaining cell (probabilities sum to 1)", tex: String.raw`p(2,1) = 1 - \left[p(1,0)+p(1,1)+p(2,0)\right] = 1 - (${f2(p10)}+${f2(p11)}+${f2(p20)}) = ${f2(p21)}` },
            { label: "Row sums: marginal g(x) = Σ_y p(x,y)", tex: String.raw`g(1) = ${f2(p10)}+${f2(p11)} = ${f2(g1)}, \qquad g(2) = ${f2(p20)}+${f2(p21)} = ${f2(g2)}` },
            { label: "Column sums: marginal h(y) = Σ_x p(x,y)", tex: String.raw`h(0) = ${f2(p10)}+${f2(p20)} = ${f2(h0)}, \qquad h(1) = ${f2(p11)}+${f2(p21)} = ${f2(h1)}` },
            { label: "Independence test p(1,0) vs g(1)·h(0)", tex: String.raw`g(1)\,h(0) = ${f2(g1)}\cdot ${f2(h0)} = ${gh.toFixed(3)} \;${Math.abs(p10 - gh) < 0.005 ? "=" : "\\neq"}\; p(1,0) = ${f2(p10)}` }
          ];
        }
        const sy = container.querySelector("#sy");
        if (!sy) return [];
        const y = parseInt(sy.value, 10);
        if (isNaN(y)) return [];
        let fy = 1;
        for (let i = 2; i <= y; i++) fy *= i;
        const hy = (Math.exp(-5) * Math.pow(5, y)) / fy;
        return [
          { label: "Marginal h(y) = Poisson(5) pmf", tex: String.raw`h(${y}) = \frac{e^{-5}\,5^{${y}}}{${y}!} = \frac{${Math.exp(-5).toFixed(5)}\cdot ${Math.pow(5, y)}}{${fy}} = ${hy.toFixed(5)}` },
          { label: "Joint cell p(x,y) = h(y)/5 for each x", tex: String.raw`p(x,${y}) = \frac{e^{-5}\,5^{${y}-1}}{${y}!} = \frac{h(${y})}{5} = \frac{${hy.toFixed(5)}}{5} = ${(hy / 5).toFixed(5)}` },
          { label: "Marginal g(x) = Σ_y p(x,y)", tex: String.raw`g(x) = \sum_{y\ge 0} \frac{e^{-5}5^{y-1}}{y!} = \frac{1}{5}\sum_{y\ge 0}\frac{e^{-5}5^{y}}{y!} = \frac{1}{5} = 0.200` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.2: Multinomial Distribution (Slides 115–117)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m2",
      num: "3.2",
      title: "Multinomial Distribution & Marginal Binomials",
      slides: "Slides 115–117 / 462",
      section: "3.2 Multinomial Distribution",
      theoryTitle: "Generalizing the Binomial to r Possible Outcomes",
      theoryLead:
        "In n independent trials where each trial has r possible outcomes with fixed probabilities p₁ + ... + pᵣ = 1, the joint count vector (N₁, ..., Nᵣ) follows a Multinomial distribution, and each individual marginal Nᵢ is Binomial B(n, pᵢ)!",
      formulaLabel: "Slide 116–117 Multinomial PMF & 3-Outcome Example",
      formulaTex:
        "p(n_1,\\dots,n_r) = \\frac{n!}{n_1!\\dots n_r!} p_1^{n_1}\\dots p_r^{n_r}, \\qquad p(2,6,2) = \\frac{10!}{2!6!2!}(0.2)^2(0.55)^6(0.25)^2 = 0.087194",
      keyPoints: [
        "Multinomial Experiment (Slide 115): n identical independent trials, r possible outcomes per trial, constant probabilities p₁ + ... + pᵣ = 1.",
        "Marginal Distribution (Slide 116): Summing over all other nⱼ collapses any single count Nᵢ into a Binomial distribution B(n, pᵢ)!",
        "Slide 117 Example: Three outcomes A, B, C with p_A = 0.20, p_B = 0.55, p_C = 0.25 across n = 10 trials. The probability of observing (N_A=2, N_B=6, N_C=2) is 1,260 × (0.2)²(0.55)⁶(0.25)² = 0.087194."
      ],
      exampleTitle: "Interactive Multinomial Calculator (Slide 117 Preset)",
      exampleText:
        "Adjust the counts n_A and n_B (with n_C = 10 − n_A − n_B) to see the partition coefficient 10!/(n_A!n_B!n_C!), the joint probability p(n_A, n_B, n_C), and the marginal Binomial distributions!",
      labTitle: "Multinomial p(n_A, n_B, n_C) & Marginal Binomial Lab",
      labSubtitle: "Slides 115–117: 3-Outcome Experiment with p_A=0.20, p_B=0.55, p_C=0.25",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Count N_A (p_A = 0.20)</span><span class="control-val" id="ma-v">2</span></div>
              <input type="range" id="ma-s" min="0" max="10" step="1" value="2">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Count N_B (p_B = 0.55)</span><span class="control-val" id="mb-v">6</span></div>
              <input type="range" id="mb-s" min="0" max="10" step="1" value="6">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch3m2-reset">🎯 Load Slide 117 Example: n=10, (N_A=2, N_B=6, N_C=2) → 0.087194</button>
            </div>
            <svg class="svg-stage" id="ch3m2-svg" viewBox="0 0 700 235"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Multinomial Coeff</span>
                <span class="m-val" id="ch3m2-coeff">1,260</span>
                <span class="m-sub" id="ch3m2-csub">10! / (2! 6! 2!)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Joint Prob p(n_A, n_B, n_C)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m2-prob">0.087194</span>
                <span class="m-sub">Exact multinomial mass</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Marginal P(N_B = n_B)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch3m2-marg">0.2384</span>
                <span class="m-sub">From N_B ~ B(10, 0.55)</span>
              </div>
            </div>
          </div>
        `;

        const sa = container.querySelector("#ma-s");
        const sb = container.querySelector("#mb-s");
        const svg = container.querySelector("#ch3m2-svg");

        function fact(x) {
          let r = 1;
          for (let i = 2; i <= x; i++) r *= i;
          return r;
        }

        function update() {
          const n = 10;
          let na = parseInt(sa.value, 10);
          let nb = parseInt(sb.value, 10);
          if (na + nb > n) {
            nb = n - na;
            sb.value = nb;
          }
          const nc = n - na - nb;

          container.querySelector("#ma-v").textContent = na;
          container.querySelector("#mb-v").textContent = `${nb} (so N_C = ${nc})`;

          const coeff = Math.round(fact(n) / (fact(na) * fact(nb) * fact(nc)));
          const pJoint = coeff * Math.pow(0.2, na) * Math.pow(0.55, nb) * Math.pow(0.25, nc);
          const pMargB = (fact(n) / (fact(nb) * fact(n - nb))) * Math.pow(0.55, nb) * Math.pow(0.45, n - nb);

          container.querySelector("#ch3m2-coeff").textContent = coeff.toLocaleString();
          container.querySelector("#ch3m2-csub").textContent = `10! / (${na}! ${nb}! ${nc}!)`;
          container.querySelector("#ch3m2-prob").textContent = pJoint.toFixed(6);
          container.querySelector("#ch3m2-marg").textContent = pMargB.toFixed(4);

          const items = [
            { name: "Outcome A", p: 0.2, cnt: na, exp: 2.0, col: "#38bdf8" },
            { name: "Outcome B", p: 0.55, cnt: nb, exp: 5.5, col: "#34d399" },
            { name: "Outcome C", p: 0.25, cnt: nc, exp: 2.5, col: "#c084fc" }
          ];

          svg.innerHTML = `
            <text x="350" y="30" fill="#f8fafc" font-size="13" font-weight="700" text-anchor="middle">
              Partition of n = 10 Trials into (N_A = ${na}, N_B = ${nb}, N_C = ${nc})
            </text>
            ${items
              .map(
                (it, idx) => `
              <g transform="translate(${75 + idx * 195}, 55)">
                <rect x="0" y="0" width="165" height="150" rx="12" fill="rgba(15,23,42,0.85)" stroke="${it.col}" stroke-width="2"/>
                <text x="82" y="28" fill="${it.col}" font-size="13" font-weight="700" text-anchor="middle">${it.name} (p=${it.p})</text>
                <text x="82" y="75" fill="#fff" font-family="JetBrains Mono" font-size="28" font-weight="800" text-anchor="middle">n = ${it.cnt}</text>
                <text x="82" y="105" fill="#94a3b8" font-family="JetBrains Mono" font-size="11" text-anchor="middle">Expected: ${it.exp}</text>
                <text x="82" y="130" fill="${it.col}" font-family="JetBrains Mono" font-size="11" text-anchor="middle">Marginal: B(10, ${it.p})</text>
              </g>
            `
              )
              .join("")}
          `;
        }

        [sa, sb].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch3m2-reset").addEventListener("click", () => {
          sa.value = 2;
          sb.value = 6;
          update();
        });

        update();
      },
      liveCalc(container) {
        const sa = container.querySelector("#ma-s");
        const sb = container.querySelector("#mb-s");
        if (!sa || !sb) return [];
        const n = 10;
        const na = parseInt(sa.value, 10);
        let nb = parseInt(sb.value, 10);
        if (isNaN(na) || isNaN(nb)) return [];
        if (na + nb > n) nb = n - na;
        const nc = n - na - nb;
        const fact = (x) => {
          let r = 1;
          for (let i = 2; i <= x; i++) r *= i;
          return r;
        };
        const coeff = Math.round(fact(n) / (fact(na) * fact(nb) * fact(nc)));
        const pJoint = coeff * Math.pow(0.2, na) * Math.pow(0.55, nb) * Math.pow(0.25, nc);
        const binom = fact(n) / (fact(nb) * fact(n - nb));
        const pMarg = binom * Math.pow(0.55, nb) * Math.pow(0.45, n - nb);
        return [
          { label: "Multinomial coefficient", tex: String.raw`\frac{n!}{n_A!\,n_B!\,n_C!} = \frac{10!}{${na}!\,${nb}!\,${nc}!} = ${coeff.toLocaleString()}` },
          { label: "Joint probability p(n_A, n_B, n_C)", tex: String.raw`p = ${coeff.toLocaleString()}\cdot 0.20^{${na}}\cdot 0.55^{${nb}}\cdot 0.25^{${nc}}` },
          { label: "Result", tex: String.raw`p(${na},${nb},${nc}) = ${pJoint.toFixed(6)}` },
          { label: "Marginal of N_B ~ Binomial(10, 0.55)", tex: String.raw`P(N_B=${nb}) = \binom{10}{${nb}}\,0.55^{${nb}}\,0.45^{${n - nb}} = ${binom}\cdot 0.55^{${nb}}\cdot 0.45^{${n - nb}} = ${pMarg.toFixed(4)}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.3: Continuous Joint Density & Triangular Support (Slides 105–112, 118–119)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m3",
      num: "3.3",
      title: "Continuous Joint Density f(x, y) = 2 on Triangle 0 ≤ x ≤ y ≤ 1",
      slides: "Slides 105–112, 118–119 / 462",
      section: "3.3 Continuous Joint & Marginals",
      theoryTitle: "Integrating Over 2D Regions & Slicing Marginal Densities",
      theoryLead:
        "For continuous (X, Y), probability is the double integral of f(x, y) ≥ 0 over a 2D region. When f(x, y) = 2 on the upper triangle 0 ≤ x ≤ y ≤ 1, the limits of integration depend on x and y!",
      formulaLabel: "Slide 106 & Slide 119 Triangular Joint Density & Marginals",
      formulaTex:
        "f(x,y) = 2 \\;(0 \\le x \\le y \\le 1) \\implies g(x) = \\int_x^1 2\\,dy = 2(1-x), \\quad h(y) = \\int_0^y 2\\,dx = 2y",
      keyPoints: [
        "Total Volume = 1 (Slide 106): The triangle 0 ≤ x ≤ y ≤ 1 has area 1/2, so constant height f(x,y) = 2 gives ∬ f(x,y)dxdy = 2 × (1/2) = 1.",
        "Joint CDF Derivative (Slide 109): f_{X₁,...,Xₘ} = ∂ᵐ F / (∂x₁ ... ∂xₘ).",
        "Marginal g(x) (Slide 119): Fixing x, y runs from x up to 1 ⇒ g(x) = ∫ₓ¹ 2 dy = 2(1 − x) for 0 ≤ x ≤ 1.",
        "Marginal h(y) (Slide 119): Fixing y, x runs from 0 up to y ⇒ h(y) = ∫₀ʸ 2 dx = 2y for 0 ≤ y ≤ 1."
      ],
      exampleTitle: "Interactive Triangle Support Slicer (Slides 106 & 119)",
      exampleText:
        "Scrub x₀ and y₀ across [0, 1] to watch the vertical integration chord [x₀, 1] determine g(x₀) = 2(1−x₀) and the horizontal chord [0, y₀] determine h(y₀) = 2y₀!",
      labTitle: "Triangular Domain 0 ≤ x ≤ y ≤ 1 & Marginal Integrals Lab",
      labSubtitle: "Slides 106 & 119: Why g(x) = 2(1−x) and h(y) = 2y",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Vertical Slice x₀</span><span class="control-val" id="tr-x-v">x₀ = 0.30</span></div>
              <input type="range" id="tr-x" min="0.05" max="0.95" step="0.05" value="0.30">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Horizontal Slice y₀</span><span class="control-val" id="tr-y-v">y₀ = 0.70</span></div>
              <input type="range" id="tr-y" min="0.05" max="0.95" step="0.05" value="0.70">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m3-svg" viewBox="0 0 700 255"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Marginal g(x₀) = ∫_{x₀}¹ 2 dy</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch3m3-gx">1.40</span>
                <span class="m-sub" id="ch3m3-gx-sub">2(1 − 0.30) = 1.40</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Marginal h(y₀) = ∫₀^{y₀} 2 dx</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m3-hy">1.40</span>
                <span class="m-sub" id="ch3m3-hy-sub">2(0.70) = 1.40</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Independence Check</span>
                <span class="m-val" style="color:var(--accent-rose);font-size:15px;">g(x)h(y) ≠ 2</span>
                <span class="m-sub">Slide 132: Dependent!</span>
              </div>
            </div>
          </div>
        `;

        const sx = container.querySelector("#tr-x");
        const sy = container.querySelector("#tr-y");
        const svg = container.querySelector("#ch3m3-svg");

        function update() {
          const x0 = parseFloat(sx.value);
          const y0 = parseFloat(sy.value);
          const gx = 2 * (1 - x0);
          const hy = 2 * y0;

          container.querySelector("#tr-x-v").textContent = `x₀ = ${x0.toFixed(2)}`;
          container.querySelector("#tr-y-v").textContent = `y₀ = ${y0.toFixed(2)}`;
          container.querySelector("#ch3m3-gx").textContent = gx.toFixed(2);
          container.querySelector("#ch3m3-gx-sub").textContent = `2(1 − ${x0.toFixed(2)}) = ${gx.toFixed(2)}`;
          container.querySelector("#ch3m3-hy").textContent = hy.toFixed(2);
          container.querySelector("#ch3m3-hy-sub").textContent = `2(${y0.toFixed(2)}) = ${hy.toFixed(2)}`;

          // Left: Unit Square [0,1]x[0,1] with shaded upper triangle 0 <= x <= y <= 1
          const ox = 65, oy = 215, sz = 175;
          const px = ox + x0 * sz;
          const pyDiagX = oy - x0 * sz;
          const pyTop = oy - sz;

          const py = oy - y0 * sz;
          const pxDiagY = ox + y0 * sz;

          // Right: Marginal plots g(x)=2(1-x) and h(y)=2y
          const rx = 340, rw = 140, rx2 = 525;

          svg.innerHTML = `
            <!-- Left: Support Triangle 0 <= x <= y <= 1 -->
            <text x="${ox + sz / 2}" y="24" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">Support 0 ≤ x ≤ y ≤ 1 (f=2)</text>
            <rect x="${ox}" y="${oy - sz}" width="${sz}" height="${sz}" fill="rgba(15,23,42,0.8)" stroke="#475569" stroke-width="1.5"/>
            <polygon points="${ox},${oy} ${ox},${oy - sz} ${ox + sz},${oy - sz}" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
            <text x="${ox + 45}" y="${oy - sz + 55}" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700">f(x,y) = 2</text>
            <text x="${ox + 115}" y="${oy - 35}" fill="#64748b" font-family="JetBrains Mono" font-size="11">f = 0</text>

            <!-- Vertical chord at x0 from y=x0 to y=1 -->
            <line x1="${px}" y1="${pyDiagX}" x2="${px}" y2="${pyTop}" stroke="#38bdf8" stroke-width="4"/>
            <circle cx="${px}" cy="${pyDiagX}" r="4.5" fill="#38bdf8"/>
            <circle cx="${px}" cy="${pyTop}" r="4.5" fill="#38bdf8"/>
            <text x="${px}" y="${oy + 18}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">x₀=${x0.toFixed(2)}</text>

            <!-- Horizontal chord at y0 from x=0 to x=y0 -->
            <line x1="${ox}" y1="${py}" x2="${pxDiagY}" y2="${py}" stroke="#34d399" stroke-width="4"/>
            <circle cx="${ox}" cy="${py}" r="4.5" fill="#34d399"/>
            <circle cx="${pxDiagY}" cy="${py}" r="4.5" fill="#34d399"/>
            <text x="${ox - 8}" y="${py + 4}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="end">y₀=${y0.toFixed(2)}</text>

            <!-- Middle: g(x) = 2(1-x) -->
            <text x="${rx + rw / 2}" y="24" fill="#38bdf8" font-size="12" font-weight="700" text-anchor="middle">g(x) = 2(1 − x)</text>
            <line x1="${rx}" y1="${oy}" x2="${rx + rw}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rx}" y1="${oy - sz}" x2="${rx}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <polygon points="${rx},${oy - sz} ${rx + rw},${oy} ${rx},${oy}" fill="rgba(56,189,248,0.15)"/>
            <line x1="${rx}" y1="${oy - sz}" x2="${rx + rw}" y2="${oy}" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="${rx + x0 * rw}" y1="${oy}" x2="${rx + x0 * rw}" y2="${oy - (1 - x0) * sz}" stroke="#38bdf8" stroke-width="3"/>
            <circle cx="${rx + x0 * rw}" cy="${oy - (1 - x0) * sz}" r="5.5" fill="#38bdf8"/>
            <text x="${rx + rw / 2}" y="${oy + 18}" fill="#cbd5e1" font-family="JetBrains Mono" font-size="10.5" text-anchor="middle">g(${x0.toFixed(2)}) = ${gx.toFixed(2)}</text>

            <!-- Right: h(y) = 2y -->
            <text x="${rx2 + rw / 2}" y="24" fill="#34d399" font-size="12" font-weight="700" text-anchor="middle">h(y) = 2y</text>
            <line x1="${rx2}" y1="${oy}" x2="${rx2 + rw}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rx2}" y1="${oy - sz}" x2="${rx2}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <polygon points="${rx2},${oy} ${rx2 + rw},${oy - sz} ${rx2 + rw},${oy}" fill="rgba(52,211,153,0.15)"/>
            <line x1="${rx2}" y1="${oy}" x2="${rx2 + rw}" y2="${oy - sz}" stroke="#34d399" stroke-width="2.5"/>
            <line x1="${rx2 + y0 * rw}" y1="${oy}" x2="${rx2 + y0 * rw}" y2="${oy - y0 * sz}" stroke="#34d399" stroke-width="3"/>
            <circle cx="${rx2 + y0 * rw}" cy="${oy - y0 * sz}" r="5.5" fill="#34d399"/>
            <text x="${rx2 + rw / 2}" y="${oy + 18}" fill="#cbd5e1" font-family="JetBrains Mono" font-size="10.5" text-anchor="middle">h(${y0.toFixed(2)}) = ${hy.toFixed(2)}</text>
          `;
        }

        [sx, sy].forEach((s) => s.addEventListener("input", update));
        update();
      },
      liveCalc(container) {
        const sx = container.querySelector("#tr-x");
        const sy = container.querySelector("#tr-y");
        if (!sx || !sy) return [];
        const x0 = parseFloat(sx.value);
        const y0 = parseFloat(sy.value);
        if (isNaN(x0) || isNaN(y0)) return [];
        const f2 = (x) => x.toFixed(2);
        const gx = 2 * (1 - x0);
        const hy = 2 * y0;
        return [
          { label: "Marginal g(x₀): integrate out y over [x₀, 1]", tex: String.raw`g(x_0) = \int_{x_0}^{1} 2\,dy = 2(1-x_0) = 2(1-${f2(x0)}) = ${f2(gx)}` },
          { label: "Marginal h(y₀): integrate out x over [0, y₀]", tex: String.raw`h(y_0) = \int_{0}^{y_0} 2\,dx = 2y_0 = 2(${f2(y0)}) = ${f2(hy)}` },
          { label: "Independence check (f = 2 on the triangle)", tex: String.raw`g(x_0)\,h(y_0) = ${f2(gx)}\cdot ${f2(hy)} = ${(gx * hy).toFixed(3)} \neq f(x_0,y_0) = 2` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.4: Bivariate Normal Density & Marginals (Slides 120–121)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m4",
      num: "3.4",
      title: "Bivariate Normal Density & Correlation Ellipses (ρ)",
      slides: "Slides 120–121 / 462",
      section: "3.3 Bivariate Normal Distribution",
      theoryTitle: "Example F: Bivariate Normal Density & Marginal Invariance",
      theoryLead:
        "The Bivariate Normal density links X and Y via correlation ρ ∈ (−1, 1). Remarkably (Slide 121), completing the square in the exponent proves that the marginal distributions are always X ~ N(μ_X, σ_X²) and Y ~ N(μ_Y, σ_Y²) regardless of ρ!",
      formulaLabel: "Slide 120–121 Bivariate Normal & Marginal Result",
      formulaTex:
        "f(x,y) = \\frac{1}{2\\pi\\sigma_X\\sigma_Y\\sqrt{1-\\rho^2}} \\exp\\!\\left(-\\frac{u^2 + v^2 - 2\\rho u v}{2(1-\\rho^2)}\\right) \\implies f_X(x) \\sim N(\\mu_X, \\sigma_X^2)",
      keyPoints: [
        "Standardized variables (Slide 121): u = (x − μ_X)/σ_X and v = (y − μ_Y)/σ_Y.",
        "Completing the square (Slide 121): u² + v² − 2ρuv = (v − ρu)² + u²(1 − ρ²), which integrates out v to leave the exact univariate Normal density for X!",
        "Geometric role of ρ: At ρ = 0 the iso-density contours are axis-aligned circles/ellipses; as ρ → ±1 the ellipse tilts along y = ±x and collapses onto a line."
      ],
      exampleTitle: "Interactive Bivariate Normal Contour & Marginal Lab",
      exampleText:
        "Scrub correlation ρ between −0.90 and +0.90 to watch the 2D iso-density ellipses tilt and narrow while the top and right marginal Normal curves remain completely unchanged!",
      labTitle: "Bivariate Normal Contours & Marginal Invariance Lab",
      labSubtitle: "Slides 120–121: Completing the Square (v − ρu)² + u²(1 − ρ²)",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Correlation (ρ)</span><span class="control-val" id="bvn-r-v">ρ = +0.65</span></div>
              <input type="range" id="bvn-r" min="-0.9" max="0.9" step="0.05" value="0.65">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Slide 120 Presets</span></div>
              <div class="btn-row">
                <button class="btn-action" data-rho="0">ρ = 0 (Independent)</button>
                <button class="btn-action" data-rho="0.3">ρ = 0.3</button>
                <button class="btn-action active" data-rho="0.65">ρ = 0.65</button>
                <button class="btn-action" data-rho="0.9">ρ = 0.9</button>
                <button class="btn-action" data-rho="-0.8">ρ = −0.8</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m4-svg" viewBox="0 0 700 255"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Peak Density f(μ_X, μ_Y)</span>
                <span class="m-val" id="ch3m4-peak">0.2094</span>
                <span class="m-sub">1 / (2π √(1 − ρ²))</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Marginal X Distribution</span>
                <span class="m-val" style="color:var(--accent-cyan)">N(0, 1)</span>
                <span class="m-sub">Invariant to ρ! (Slide 121)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Conditional Mean E[Y | X=u]</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m4-reg">y = 0.65 x</span>
                <span class="m-sub">From (v − ρu)² term</span>
              </div>
            </div>
          </div>
        `;

        const sr = container.querySelector("#bvn-r");
        const svg = container.querySelector("#ch3m4-svg");

        function update() {
          const rho = parseFloat(sr.value);
          container.querySelector("#bvn-r-v").textContent = `ρ = ${rho >= 0 ? "+" : ""}${rho.toFixed(2)}`;
          const peak = 1 / (2 * Math.PI * Math.sqrt(1 - rho * rho));
          container.querySelector("#ch3m4-peak").textContent = peak.toFixed(4);
          container.querySelector("#ch3m4-reg").textContent = `v = ${rho.toFixed(2)} u`;

          const cx = 230, cy = 140, scale = 42;
          // Eigenvalues of covariance matrix [[1, rho], [rho, 1]] are 1+rho (along 45 deg) and 1-rho (along -45 deg)
          const semiMajor = Math.sqrt(1 + rho) * scale;
          const semiMinor = Math.sqrt(1 - rho) * scale;

          let ellipses = "";
          [0.6, 1.15, 1.7, 2.25].forEach((c, idx) => {
            ellipses += `
              <ellipse cx="0" cy="0" rx="${(semiMajor * c).toFixed(1)}" ry="${(semiMinor * c).toFixed(1)}"
                transform="translate(${cx},${cy}) rotate(-45)"
                fill="rgba(56,189,248,${0.22 - idx * 0.045})"
                stroke="#38bdf8" stroke-width="${2.2 - idx * 0.3}"/>
            `;
          });

          // Regression line v = rho * u (note screen y is inverted)
          const lx1 = cx - 2.3 * scale, ly1 = cy + 2.3 * rho * scale;
          const lx2 = cx + 2.3 * scale, ly2 = cy - 2.3 * rho * scale;

          // Marginal curve on right
          let margX = "";
          for (let z = -2.8; z <= 2.8; z += 0.1) {
            const mx = 525 + z * 45;
            const my = 195 - Math.exp(-0.5 * z * z) * 125;
            margX += (z === -2.8 ? "M" : "L") + `${mx.toFixed(1)},${my.toFixed(1)} `;
          }

          svg.innerHTML = `
            <text x="${cx}" y="24" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">
              2D Joint Contours f(x, y) (ρ = ${rho.toFixed(2)})
            </text>
            <line x1="${cx - 110}" y1="${cy}" x2="${cx + 110}" y2="${cy}" stroke="rgba(148,163,184,0.28)"/>
            <line x1="${cx}" y1="${cy - 100}" x2="${cx}" y2="${cy + 100}" stroke="rgba(148,163,184,0.28)"/>
            ${ellipses}
            <line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" stroke="#34d399" stroke-width="2" stroke-dasharray="5 3"/>

            <!-- Right Panel: Invariant Marginal f_X(x) -->
            <text x="525" y="24" fill="#c084fc" font-size="12.5" font-weight="700" text-anchor="middle">
              Marginal f_X(x) = ∫ f(x,y)dy (Slide 121)
            </text>
            <line x1="400" y1="195" x2="655" y2="195" stroke="#475569" stroke-width="1.5"/>
            <path d="${margX}" fill="rgba(192,132,252,0.18)" stroke="#c084fc" stroke-width="3"/>
            <text x="525" y="222" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">
              Always N(μ_X, σ_X²) — ρ cancels out!
            </text>
          `;
        }

        sr.addEventListener("input", update);
        container.querySelectorAll("[data-rho]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-rho]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            sr.value = btn.dataset.rho;
            update();
          });
        });

        update();
      },
      liveCalc(container) {
        const sr = container.querySelector("#bvn-r");
        if (!sr) return [];
        const rho = parseFloat(sr.value);
        if (isNaN(rho) || Math.abs(rho) >= 1) return [];
        const f2 = (x) => x.toFixed(2);
        const peak = 1 / (2 * Math.PI * Math.sqrt(1 - rho * rho));
        return [
          { label: "Peak density f(μ_X, μ_Y)", tex: String.raw`f_{\max} = \frac{1}{2\pi\sqrt{1-\rho^2}} = \frac{1}{2\pi\sqrt{1-(${f2(rho)})^2}} = \frac{1}{2\pi\cdot ${Math.sqrt(1 - rho * rho).toFixed(4)}} = ${peak.toFixed(4)}` },
          { label: "Conditional mean (from the (v − ρu)² term)", tex: String.raw`E[Y\mid X=u] = \rho u = ${f2(rho)}\,u` },
          { label: "Contour semi-axes (eigenvalues 1 ± ρ), scale 1", tex: String.raw`a = \sqrt{1+\rho} = ${Math.sqrt(1 + rho).toFixed(3)}, \qquad b = \sqrt{1-\rho} = ${Math.sqrt(1 - rho).toFixed(3)}` },
          { label: "Marginal of X (independent of ρ)", tex: String.raw`f_X(x) = \int f(x,y)\,dy = \frac{1}{\sqrt{2\pi}}e^{-x^2/2}, \quad X\sim N(0,1)` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.5: Copula Functions, Fréchet-Hoeffding Bounds & Sklar's Theorem (Slides 122–127)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m5",
      num: "3.5",
      title: "Copula Functions, Fréchet-Hoeffding Bounds & Sklar's Theorem",
      slides: "Slides 122–127 / 462",
      section: "3.3 Copulas & Sklar's Theorem",
      theoryTitle: "Separating Marginals from Dependence Structure via C(u, v)",
      theoryLead:
        "A copula C : [0,1]² → [0,1] is a joint CDF on the unit square with Uniform[0,1] marginals (C(u,1)=u, C(1,v)=v). By Sklar's Theorem, ANY joint distribution H(x, y) decomposes uniquely into its marginals F(x), G(y) and a copula C(F(x), G(y))!",
      formulaLabel: "Fréchet-Hoeffding Bounds & Sklar's Theorem (Slides 124–127)",
      formulaTex:
        "W(u,v) = \\max(u+v-1, 0) \\le C(u,v) \\le \\min(u,v) = M(u,v), \\qquad H(x,y) = C(F(x), G(y))",
      keyPoints: [
        "Copula Axioms (Slide 122): Grounded C(u,0) = 0 = C(0,v), Uniform marginals C(u,1) = u and C(1,v) = v, and 2-increasing rectangle volume ≥ 0.",
        "Fréchet-Hoeffding Bounds (Slides 124 & 127): Every copula is trapped between W(u,v) = max(u+v−1, 0) (perfect decreasing dependence) and M(u,v) = min(u,v) (perfect increasing dependence).",
        "Independence Copula (Slide 127): X and Y are independent ⇔ C(u,v) = u·v = Π(u,v).",
        "Slide 126 Example: H(x,y) = (x+1)(eʸ−1)/(x+2eʸ−1) has marginals F(x)=(x+1)/2 and G(y)=1−e⁻ʸ, yielding C(u,v) = uv / (u + v − uv)!"
      ],
      exampleTitle: "Interactive Fréchet-Hoeffding & Sklar Copula Comparator",
      exampleText:
        "Scrub u and v in [0, 1] to compare the Lower Bound W(u,v), Independence Π(u,v), the Slide 126 Copula uv/(u+v−uv), and Upper Bound M(u,v)!",
      labTitle: "Copula Functions & Fréchet-Hoeffding Bounds Lab",
      labSubtitle: "Slides 122–127: W(u,v) ≤ Π(u,v) ≤ C_Slide126(u,v) ≤ M(u,v)",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Marginal Quantile u = F(x)</span><span class="control-val" id="cp-u-v">u = 0.60</span></div>
              <input type="range" id="cp-u" min="0.05" max="0.95" step="0.05" value="0.60">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Marginal Quantile v = G(y)</span><span class="control-val" id="cp-v-v">v = 0.70</span></div>
              <input type="range" id="cp-v" min="0.05" max="0.95" step="0.05" value="0.70">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m5-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Lower Bound W(u,v)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch3m5-w">0.300</span>
                <span class="m-sub">max(u + v − 1, 0)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Independence Π(u,v)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch3m5-pi">0.420</span>
                <span class="m-sub">u · v</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 126 C(u,v)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch3m5-s126">0.477</span>
                <span class="m-sub">uv / (u + v − uv)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Upper Bound M(u,v)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m5-m">0.600</span>
                <span class="m-sub">min(u, v)</span>
              </div>
            </div>
          </div>
        `;

        const su = container.querySelector("#cp-u");
        const sv = container.querySelector("#cp-v");
        const svg = container.querySelector("#ch3m5-svg");

        function update() {
          const u = parseFloat(su.value);
          const v = parseFloat(sv.value);
          container.querySelector("#cp-u-v").textContent = `u = ${u.toFixed(2)}`;
          container.querySelector("#cp-v-v").textContent = `v = ${v.toFixed(2)}`;

          const wVal = Math.max(u + v - 1, 0);
          const piVal = u * v;
          const s126Val = (u * v) / Math.max(0.0001, u + v - u * v);
          const mVal = Math.min(u, v);

          container.querySelector("#ch3m5-w").textContent = wVal.toFixed(3);
          container.querySelector("#ch3m5-pi").textContent = piVal.toFixed(3);
          container.querySelector("#ch3m5-s126").textContent = s126Val.toFixed(3);
          container.querySelector("#ch3m5-m").textContent = mVal.toFixed(3);

          // Plot cross-section curves of C(t, v) as a function of t in [0, 1] for fixed v
          const xMap = (t) => 75 + t * 550;
          const yMap = (c) => 205 - c * 155;

          let pW = "", pPi = "", p126 = "", pM = "";
          for (let t = 0; t <= 1.001; t += 0.025) {
            const cw = Math.max(t + v - 1, 0);
            const cpi = t * v;
            const c126 = t + v === 0 ? 0 : (t * v) / (t + v - t * v);
            const cm = Math.min(t, v);
            const cmd = t === 0 ? "M" : "L";
            pW += `${cmd}${xMap(t).toFixed(1)},${yMap(cw).toFixed(1)} `;
            pPi += `${cmd}${xMap(t).toFixed(1)},${yMap(cpi).toFixed(1)} `;
            p126 += `${cmd}${xMap(t).toFixed(1)},${yMap(c126).toFixed(1)} `;
            pM += `${cmd}${xMap(t).toFixed(1)},${yMap(cm).toFixed(1)} `;
          }

          const ux = xMap(u);
          svg.innerHTML = `
            <text x="350" y="24" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
              Cross-Section of Copulas u ↦ C(u, v=${v.toFixed(2)}) Inside Fréchet-Hoeffding Envelope [W, M]
            </text>
            <line x1="75" y1="205" x2="635" y2="205" stroke="#475569" stroke-width="1.5"/>
            <line x1="75" y1="45" x2="75" y2="205" stroke="#475569" stroke-width="1.5"/>

            <path d="${pW}" fill="none" stroke="#fb7185" stroke-width="2.5" stroke-dasharray="5 4"/>
            <path d="${pPi}" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
            <path d="${p126}" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <path d="${pM}" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="5 4"/>

            <line x1="${ux}" y1="45" x2="${ux}" y2="205" stroke="rgba(255,255,255,0.35)" stroke-dasharray="3 3"/>
            <circle cx="${ux}" cy="${yMap(wVal)}" r="5" fill="#fb7185"/>
            <circle cx="${ux}" cy="${yMap(piVal)}" r="5" fill="#fbbf24"/>
            <circle cx="${ux}" cy="${yMap(s126Val)}" r="6" fill="#38bdf8"/>
            <circle cx="${ux}" cy="${yMap(mVal)}" r="5" fill="#34d399"/>

            <text x="${ux}" y="226" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">u = ${u.toFixed(2)}</text>
          `;
        }

        [su, sv].forEach((s) => s.addEventListener("input", update));
        update();
      },
      liveCalc(container) {
        const su = container.querySelector("#cp-u");
        const sv = container.querySelector("#cp-v");
        if (!su || !sv) return [];
        const u = parseFloat(su.value);
        const v = parseFloat(sv.value);
        if (isNaN(u) || isNaN(v)) return [];
        const f2 = (x) => x.toFixed(2);
        const wVal = Math.max(u + v - 1, 0);
        const piVal = u * v;
        const den = Math.max(0.0001, u + v - u * v);
        const sVal = (u * v) / den;
        const mVal = Math.min(u, v);
        return [
          { label: "Lower bound W(u,v)", tex: String.raw`W = \max(u+v-1,\,0) = \max(${f2(u)}+${f2(v)}-1,\,0) = ${wVal.toFixed(3)}` },
          { label: "Independence copula Π(u,v)", tex: String.raw`\Pi = u\,v = ${f2(u)}\cdot ${f2(v)} = ${piVal.toFixed(3)}` },
          { label: "Slide 126 copula", tex: String.raw`C = \frac{uv}{u+v-uv} = \frac{${piVal.toFixed(4)}}{${f2(u)}+${f2(v)}-${piVal.toFixed(4)}} = \frac{${piVal.toFixed(4)}}{${den.toFixed(4)}} = ${sVal.toFixed(3)}` },
          { label: "Upper bound M(u,v)", tex: String.raw`M = \min(u,v) = \min(${f2(u)},${f2(v)}) = ${mVal.toFixed(3)}` },
          { label: "Fréchet–Hoeffding ordering", tex: String.raw`${wVal.toFixed(3)} \le ${piVal.toFixed(3)} \le ${sVal.toFixed(3)} \le ${mVal.toFixed(3)}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.6: Conditional Distributions p(x|y) & f(x|y) = 1/y (Slides 133–138)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m6",
      num: "3.6",
      title: "Conditional Distributions p(x|y) & Continuous Slice f(x|y) = 1/y",
      slides: "Slides 133–138 / 462",
      section: "3.4–3.5 Independence & Conditional Distributions",
      theoryTitle: "Renormalizing a Slice of the Joint Distribution",
      theoryLead:
        "Conditioning on Y = y slices the joint distribution along y and divides by the marginal h(y) so the slice integrates (or sums) to 1! When X and Y are independent, f(x|y) = g(x); when dependent, the slice shape changes with y!",
      formulaLabel: "Slide 137–138 Conditional Density on Triangle 0 ≤ x ≤ y ≤ 1",
      formulaTex:
        "f(x \\mid y) = \\frac{f(x,y)}{h(y)} = \\frac{2}{2y} = \\frac{1}{y} \\quad (0 \\le x \\le y \\le 1)",
      keyPoints: [
        "Discrete Conditional PMF (Slide 135): p(x | y) = p(x, y) / h(y) and p(y | x) = p(x, y) / g(x).",
        "Slide 136 Independent Example: For p(x,y) = e⁻⁵ 5ʸ⁻¹/y!, p(x | y) = (e⁻⁵ 5ʸ⁻¹/y!) / (e⁻⁵ 5ʸ/y!) = 1/5 = g(x) (does not depend on y!).",
        "Slide 138 Dependent Triangle Example: For f(x,y) = 2 on 0 ≤ x ≤ y ≤ 1, given Y = y, X is Uniformly distributed on [0, y] with height f(x | y) = 1/y!"
      ],
      exampleTitle: "Interactive Conditional Density f(x | y) = 1/y Explorer (Slide 138)",
      exampleText:
        "Scrub the observed value Y = y across (0, 1] to watch the conditional density f(x | y) = 1/y stretch vertically as the support interval [0, y] shrinks — always keeping total area = 1!",
      labTitle: "Conditional Density f(x | y) = 1/y & f(y | x) = 1/(1−x) Lab",
      labSubtitle: "Slide 138: Renormalizing Slices of f(x,y) = 2 on 0 ≤ x ≤ y ≤ 1",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Given Observation Y = y</span><span class="control-val" id="cd-y-v">y = 0.50</span></div>
              <input type="range" id="cd-y" min="0.20" max="1.00" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Given Observation X = x</span><span class="control-val" id="cd-x-v">x = 0.25</span></div>
              <input type="range" id="cd-x" min="0.00" max="0.80" step="0.05" value="0.25">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m6-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">f(x | Y = y) = 1 / y</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch3m6-fxy">2.00 on [0, 0.50]</span>
                <span class="m-sub">Uniform on [0, y], Area = y·(1/y) = 1</span>
              </div>
              <div class="metric-box">
                <span class="m-label">f(y | X = x) = 1 / (1 − x)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m6-fyx">1.33 on [0.25, 1]</span>
                <span class="m-sub">Uniform on [x, 1], Area = 1</span>
              </div>
            </div>
          </div>
        `;

        const sy = container.querySelector("#cd-y");
        const sx = container.querySelector("#cd-x");
        const svg = container.querySelector("#ch3m6-svg");

        function update() {
          const yVal = parseFloat(sy.value);
          const xVal = parseFloat(sx.value);
          const fxy = 1 / yVal;
          const fyx = 1 / (1 - xVal);

          container.querySelector("#cd-y-v").textContent = `y = ${yVal.toFixed(2)}`;
          container.querySelector("#cd-x-v").textContent = `x = ${xVal.toFixed(2)}`;
          container.querySelector("#ch3m6-fxy").textContent = `${fxy.toFixed(2)} on [0, ${yVal.toFixed(2)}]`;
          container.querySelector("#ch3m6-fyx").textContent = `${fyx.toFixed(2)} on [${xVal.toFixed(2)}, 1]`;

          const lx0 = 65, lw = 240, yBase = 205, maxH = 140;
          const rx0 = 395, rw = 240;

          const h1 = (fxy / 5.0) * maxH;
          const w1 = yVal * lw;

          const h2 = (fyx / 5.0) * maxH;
          const xStart2 = rx0 + xVal * rw;
          const w2 = (1 - xVal) * rw;

          svg.innerHTML = `
            <!-- Left: f(x | y) = 1/y on [0, y] -->
            <text x="${lx0 + lw / 2}" y="26" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">
              Conditional f(x | Y=${yVal.toFixed(2)}) = 1/y on [0, ${yVal.toFixed(2)}]
            </text>
            <line x1="${lx0}" y1="${yBase}" x2="${lx0 + lw + 15}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lx0}" y1="45" x2="${lx0}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <rect x="${lx0}" y="${yBase - h1}" width="${w1}" height="${h1}" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="${lx0 + w1 / 2}" y="${yBase - h1 - 8}" fill="#38bdf8" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">1/y = ${fxy.toFixed(2)}</text>
            <text x="${lx0}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">0</text>
            <text x="${lx0 + w1}" y="224" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">y=${yVal.toFixed(2)}</text>
            <text x="${lx0 + lw}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">1</text>

            <!-- Right: f(y | x) = 1/(1-x) on [x, 1] -->
            <text x="${rx0 + rw / 2}" y="26" fill="#34d399" font-size="12.5" font-weight="700" text-anchor="middle">
              Conditional f(y | X=${xVal.toFixed(2)}) = 1/(1−x) on [${xVal.toFixed(2)}, 1]
            </text>
            <line x1="${rx0}" y1="${yBase}" x2="${rx0 + rw + 15}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rx0}" y1="45" x2="${rx0}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <rect x="${xStart2}" y="${yBase - h2}" width="${w2}" height="${h2}" fill="rgba(52,211,153,0.28)" stroke="#34d399" stroke-width="2.5"/>
            <text x="${xStart2 + w2 / 2}" y="${yBase - h2 - 8}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">1/(1−x) = ${fyx.toFixed(2)}</text>
            <text x="${rx0}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">0</text>
            <text x="${xStart2}" y="224" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">x=${xVal.toFixed(2)}</text>
            <text x="${rx0 + rw}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">1</text>
          `;
        }

        [sy, sx].forEach((s) => s.addEventListener("input", update));
        update();
      },
      liveCalc(container) {
        const sy = container.querySelector("#cd-y");
        const sx = container.querySelector("#cd-x");
        if (!sy || !sx) return [];
        const y = parseFloat(sy.value);
        const x = parseFloat(sx.value);
        if (isNaN(y) || isNaN(x) || y <= 0 || x >= 1) return [];
        const f2 = (t) => t.toFixed(2);
        const fxy = 1 / y;
        const fyx = 1 / (1 - x);
        return [
          { label: "Marginal h(y) on the triangle", tex: String.raw`h(y) = \int_0^{y} 2\,dx = 2y = 2(${f2(y)}) = ${f2(2 * y)}` },
          { label: "Conditional f(x | Y = y)", tex: String.raw`f(x\mid y) = \frac{f(x,y)}{h(y)} = \frac{2}{2y} = \frac{1}{y} = \frac{1}{${f2(y)}} = ${f2(fxy)} \text{ on } [0,${f2(y)}]` },
          { label: "Marginal g(x) on the triangle", tex: String.raw`g(x) = \int_x^{1} 2\,dy = 2(1-x) = 2(1-${f2(x)}) = ${f2(2 * (1 - x))}` },
          { label: "Conditional f(y | X = x)", tex: String.raw`f(y\mid x) = \frac{2}{2(1-x)} = \frac{1}{1-x} = \frac{1}{1-${f2(x)}} = ${f2(fyx)} \text{ on } [${f2(x)},1]` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.7: Functions of Joint RVs: W = X + Y & Polar Jacobian (Slides 139–145)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m7",
      num: "3.7",
      title: "Functions of Joint RVs: Sum W = X + Y & Polar Jacobian J(x, y)",
      slides: "Slides 139–145 / 462",
      section: "3.6 Functions of Joint Random Variables",
      theoryTitle: "Sum of Two Uniforms (Tent Density) & Bivariate Jacobian Determinant",
      theoryLead:
        "When X, Y ~ U[0,1] independently on the unit square, the event {X + Y ≤ w} cuts a triangle (for 0 ≤ w ≤ 1) and a clipped square (for 1 ≤ w ≤ 2), producing a smooth S-curve CDF G(w) and a Triangular 'tent' density g(w)!",
      formulaLabel: "Slides 140–145: W = X + Y Density & Polar Jacobian",
      formulaTex:
        "g(w) = \\begin{cases} w & 0 \\le w \\le 1 \\\\ 2-w & 1 \\le w \\le 2 \\end{cases}, \\qquad f_{R\\Theta}(r,\\theta) = r f_{XY}(r\\cos\\theta, r\\sin\\theta) = \\frac{1}{2\\pi} r e^{-r^2/2}",
      keyPoints: [
        "Slide 140–141 Unit Square Sweep: For 0 ≤ w ≤ 1, shaded triangle area is G(w) = w²/2 ⇒ g(w) = w. For 1 ≤ w ≤ 2, unshaded upper-right corner has side (2−w), so G(w) = 1 − (2−w)²/2 ⇒ g(w) = 2 − w!",
        "Slide 143 Proposition A (2D Jacobian): f_{UV}(u,v) = f_{XY}(h₁(u,v), h₂(u,v)) |J⁻¹(h₁, h₂)|.",
        "Slide 144–145 Polar Coordinates: For independent X, Y ~ N(0,1), r = √(x²+y²) and θ = tan⁻¹(y/x) have Jacobian J(x,y) = 1/r ⇒ |J⁻¹| = r, giving f_{RΘ}(r,θ) = (1/2π) r e⁻ʳ²/² (Rayleigh R × Uniform Θ)!"
      ],
      exampleTitle: "Interactive Unit-Square Diagonal Sweep for W = X + Y (Slides 140–141)",
      exampleText:
        "Scrub w from 0.0 to 2.0 to watch the half-plane {x + y ≤ w} sweep across the unit square [0,1]² on the left and trace out the Triangular density g(w) on the right!",
      labTitle: "Sum of Two Uniforms W = X + Y Geometric Convolution Lab",
      labSubtitle: "Slides 140–141: Why Two Flat Uniforms Sum to a Triangle!",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Scrub Sum Threshold w = x + y</span><span class="control-val" id="sum-w-v">w = 0.75</span></div>
              <input type="range" id="sum-w" min="0.05" max="1.95" step="0.05" value="0.75">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Regime Presets (Slide 140)</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-sw="0.70">Regime 1: 0 ≤ w ≤ 1 (w=0.7)</button>
                <button class="btn-action" data-sw="1.00">Peak: w = 1.0</button>
                <button class="btn-action" data-sw="1.40">Regime 2: 1 ≤ w ≤ 2 (w=1.4)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch3m7-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Shaded Area G(w) = P(X+Y ≤ w)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch3m7-gw">0.2813</span>
                <span class="m-sub" id="ch3m7-gsub">w² / 2 (Triangle in unit square)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Triangular PDF g(w) = G'(w)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m7-pdf">0.750</span>
                <span class="m-sub" id="ch3m7-psub">Length of diagonal slice inside square</span>
              </div>
            </div>
          </div>
        `;

        const sw = container.querySelector("#sum-w");
        const svg = container.querySelector("#ch3m7-svg");

        function update() {
          const w = parseFloat(sw.value);
          container.querySelector("#sum-w-v").textContent = `w = ${w.toFixed(2)}`;

          const Gw = w <= 1 ? (w * w) / 2 : 1 - Math.pow(2 - w, 2) / 2;
          const gw = w <= 1 ? w : 2 - w;

          container.querySelector("#ch3m7-gw").textContent = Gw.toFixed(4);
          container.querySelector("#ch3m7-gsub").textContent =
            w <= 1 ? `w²/2 = (${w.toFixed(2)})²/2` : `1 − (2−w)²/2 = 1 − (${(2 - w).toFixed(2)})²/2`;
          container.querySelector("#ch3m7-pdf").textContent = gw.toFixed(2);
          container.querySelector("#ch3m7-psub").textContent =
            w <= 1 ? `g(w) = w = ${w.toFixed(2)}` : `g(w) = 2 − w = ${(2 - w).toFixed(2)}`;

          const ox = 75, oy = 205, sz = 160;
          let polyPts = "";
          let diagLine = "";

          if (w <= 1) {
            const px = ox + w * sz;
            const py = oy - w * sz;
            polyPts = `${ox},${oy} ${px},${oy} ${ox},${py}`;
            diagLine = `<line x1="${px}" y1="${oy}" x2="${ox}" y2="${py}" stroke="#34d399" stroke-width="3.5"/>`;
          } else {
            const rem = w - 1;
            const pxTop = ox + rem * sz;
            const pyRight = oy - rem * sz;
            polyPts = `${ox},${oy} ${ox + sz},${oy} ${ox + sz},${pyRight} ${pxTop},${oy - sz} ${ox},${oy - sz}`;
            diagLine = `<line x1="${ox + sz}" y1="${pyRight}" x2="${pxTop}" y2="${oy - sz}" stroke="#34d399" stroke-width="3.5"/>`;
          }

          // Right plot: Tent density g(w) on [0, 2]
          const rx = 345, rw = 290;
          const wx = rx + (w / 2) * rw;
          const wy = oy - gw * sz;

          svg.innerHTML = `
            <!-- Left: Unit Square [0,1]^2 with {x + y <= w} -->
            <text x="${ox + sz / 2}" y="26" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">
              Unit Square {x + y ≤ ${w.toFixed(2)}} (Slide 140)
            </text>
            <rect x="${ox}" y="${oy - sz}" width="${sz}" height="${sz}" fill="rgba(15,23,42,0.85)" stroke="#475569" stroke-width="2"/>
            <polygon points="${polyPts}" fill="rgba(56,189,248,0.32)"/>
            ${diagLine}
            <text x="${ox}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">0</text>
            <text x="${ox + sz}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">1</text>

            <!-- Right: Triangular Density g(w) on [0, 2] -->
            <text x="${rx + rw / 2}" y="26" fill="#34d399" font-size="12.5" font-weight="700" text-anchor="middle">
              Triangular Density g(w) on [0, 2] (Slide 141)
            </text>
            <line x1="${rx}" y1="${oy}" x2="${rx + rw + 15}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rx}" y1="35" x2="${rx}" y2="${oy}" stroke="#475569" stroke-width="1.5"/>
            <polygon points="${rx},${oy} ${rx + rw / 2},${oy - sz} ${rx + rw},${oy}" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="3"/>
            <line x1="${wx}" y1="${oy}" x2="${wx}" y2="${wy}" stroke="#fbbf24" stroke-width="3"/>
            <circle cx="${wx}" cy="${wy}" r="6.5" fill="#fbbf24" stroke="#070b14" stroke-width="2"/>
            <text x="${rx}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">0</text>
            <text x="${rx + rw / 2}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">1</text>
            <text x="${rx + rw}" y="224" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">2</text>
            <text x="${wx}" y="${wy - 10}" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">g(${w.toFixed(2)})=${gw.toFixed(2)}</text>
          `;
        }

        sw.addEventListener("input", update);
        container.querySelectorAll("[data-sw]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-sw]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            sw.value = btn.dataset.sw;
            update();
          });
        });

        update();
      },
      liveCalc(container) {
        const sw = container.querySelector("#sum-w");
        if (!sw) return [];
        const w = parseFloat(sw.value);
        if (isNaN(w)) return [];
        const f2 = (t) => t.toFixed(2);
        if (w <= 1) {
          return [
            { label: "Regime 1 (0 ≤ w ≤ 1): triangle area", tex: String.raw`G(w) = P(X+Y\le w) = \frac{w^2}{2} = \frac{(${f2(w)})^2}{2} = ${((w * w) / 2).toFixed(4)}` },
            { label: "Density g(w) = G'(w)", tex: String.raw`g(w) = \frac{d}{dw}\frac{w^2}{2} = w = ${f2(w)}` }
          ];
        }
        const r = 2 - w;
        return [
          { label: "Regime 2 (1 ≤ w ≤ 2): square minus corner", tex: String.raw`G(w) = 1 - \frac{(2-w)^2}{2} = 1 - \frac{(${f2(r)})^2}{2} = ${(1 - (r * r) / 2).toFixed(4)}` },
          { label: "Density g(w) = G'(w)", tex: String.raw`g(w) = \frac{d}{dw}\left[1 - \frac{(2-w)^2}{2}\right] = 2-w = ${f2(r)}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 3.8: Extrema (Max/Min), Series System & Order Statistics (Slides 146–148)
    // ------------------------------------------------------------------------
    {
      id: "ch3-m8",
      num: "3.8",
      title: "Extrema (Max/Min), Series System & k-th Order Statistics X₍ₖ₎",
      slides: "Slides 146–148 / 462",
      section: "3.7 Extrema & Order Statistics",
      theoryTitle: "Sorting Random Samples X₍₁₎ < X₍₂₎ < ... < X₍ₙ₎",
      theoryLead:
        "When X₁, ..., Xₙ are i.i.d. with CDF F(x) and PDF f(x), sorting them gives the order statistics X₍₁₎ (minimum V) up to X₍ₙ₎ (maximum U). Theorem A gives the exact density fₖ(x) for any k-th order statistic!",
      formulaLabel: "Slides 146–148 Extrema & Theorem A (k-th Order Statistic Density)",
      formulaTex:
        "f_k(x) = \\frac{n!}{(k-1)!(n-k)!} f(x) F^{k-1}(x)(1-F(x))^{n-k}, \\qquad V = \\min(T_i) \\sim \\text{Exp}(n\\lambda)",
      keyPoints: [
        "Maximum U = X₍ₙ₎ (Slide 146): F_U(u) = P(all Xᵢ ≤ u) = F(u)ⁿ ⇒ f_U(u) = n f(u) F(u)ⁿ⁻¹.",
        "Minimum V = X₍₁₎ (Slide 147): F_V(v) = 1 − P(all Xᵢ > v) = 1 − (1 − F(v))ⁿ ⇒ f_V(v) = n f(v)(1 − F(v))ⁿ⁻¹.",
        "Slide 147 Series System Example: n independent components in series with lifetimes Tᵢ ~ Exp(λ) fail as soon as the FIRST component fails: f_V(v) = nλ e⁻ⁿ^λv ~ Exp(nλ)!",
        "Theorem A (Slide 148): For X₍ₖ₎, exactly k−1 observations fall below x, 1 lands at dx, and n−k fall above x!"
      ],
      exampleTitle: "Interactive Order Statistics X₍ₖ₎ & Series Lifetime Explorer",
      exampleText:
        "Scrub sample size n and rank k ∈ {1, ..., n} (from Minimum k=1 to Median to Maximum k=n) to watch the order statistic density fₖ(x) march across the support!",
      labTitle: "Order Statistics fₖ(x) & Series System Lifetime Lab",
      labSubtitle: "Slides 146–148: Minimum (k=1), Median, Maximum (k=n) & Exp(nλ)",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Sample Size (n)</span><span class="control-val" id="os-n-v">n = 7</span></div>
              <input type="range" id="os-n" min="2" max="15" step="1" value="7">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Order Rank (k)</span><span class="control-val" id="os-k-v">k = 1 (Minimum V)</span></div>
              <input type="range" id="os-k" min="1" max="7" step="1" value="1">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action active" id="os-min">📉 k = 1: Minimum V = X₍₁₎</button>
              <button class="btn-action" id="os-med">⚖️ Sample Median</button>
              <button class="btn-action" id="os-max">📈 k = n: Maximum U = X₍ₙ₎</button>
            </div>
            <svg class="svg-stage" id="ch3m8-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Selected Statistic</span>
                <span class="m-val" id="ch3m8-stat">X₍₁₎ = min</span>
                <span class="m-sub" id="ch3m8-sub">0 below, 1 at x, 6 above</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Expected Value E[X₍ₖ₎]</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch3m8-mean">0.125</span>
                <span class="m-sub">k / (n + 1) on Uniform[0,1]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 147 Series System</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch3m8-series">Exp(7λ)</span>
                <span class="m-sub">Mean lifetime 1 / (nλ)</span>
              </div>
            </div>
          </div>
        `;

        const sn = container.querySelector("#os-n");
        const sk = container.querySelector("#os-k");
        const svg = container.querySelector("#ch3m8-svg");

        function fact(x) {
          let r = 1;
          for (let i = 2; i <= x; i++) r *= i;
          return r;
        }

        function update() {
          const n = parseInt(sn.value, 10);
          sk.max = n;
          let k = parseInt(sk.value, 10);
          if (k > n) {
            k = n;
            sk.value = k;
          }

          let role = "";
          if (k === 1) role = " (Minimum V)";
          else if (k === n) role = " (Maximum U)";
          else if (k === Math.ceil(n / 2)) role = " (Median)";

          container.querySelector("#os-n-v").textContent = `n = ${n}`;
          container.querySelector("#os-k-v").textContent = `k = ${k}${role}`;
          container.querySelector("#ch3m8-stat").textContent = `X₍${k}₎${role}`;
          container.querySelector("#ch3m8-sub").textContent = `${k - 1} below, 1 at x, ${n - k} above`;
          container.querySelector("#ch3m8-mean").textContent = (k / (n + 1)).toFixed(3);
          container.querySelector("#ch3m8-series").textContent = `Exp(${n}λ)`;

          const coeff = fact(n) / (fact(k - 1) * fact(n - k));

          // Plot all n order statistic curves faintly, and highlight k-th curve boldly
          let bgCurves = "";
          let activeCurve = "";
          let maxVal = 2.5;

          for (let r = 1; r <= n; r++) {
            const cR = fact(n) / (fact(r - 1) * fact(n - r));
            for (let x = 0.01; x <= 0.99; x += 0.02) {
              const v = cR * Math.pow(x, r - 1) * Math.pow(1 - x, n - r);
              if (v > maxVal) maxVal = v;
            }
          }

          for (let r = 1; r <= n; r++) {
            const cR = fact(n) / (fact(r - 1) * fact(n - r));
            let d = "";
            for (let x = 0; x <= 1.001; x += 0.02) {
              const v = cR * Math.pow(x, r - 1) * Math.pow(1 - x, n - r);
              const px = 65 + x * 570;
              const py = 200 - (v / maxVal) * 155;
              d += (x === 0 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
            }
            if (r === k) {
              activeCurve = `<path d="${d} L 635,200 L 65,200 Z" fill="rgba(52,211,153,0.22)"/><path d="${d}" fill="none" stroke="#34d399" stroke-width="3.5"/>`;
            } else {
              bgCurves += `<path d="${d}" fill="none" stroke="rgba(56,189,248,0.25)" stroke-width="1.5"/>`;
            }
          }

          const meanX = 65 + (k / (n + 1)) * 570;

          svg.innerHTML = `
            <text x="350" y="26" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
              Order Statistic Density f_${k}(x) = ${Math.round(coeff)} · x^${k - 1} (1 − x)^${n - k} (Theorem A, Slide 148)
            </text>
            <line x1="65" y1="200" x2="635" y2="200" stroke="#475569" stroke-width="1.5"/>
            ${bgCurves}
            ${activeCurve}
            <line x1="${meanX}" y1="45" x2="${meanX}" y2="200" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${meanX}" y="222" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">E[X₍${k}₎]=${(k / (n + 1)).toFixed(2)}</text>
          `;
        }

        [sn, sk].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#os-min").addEventListener("click", () => {
          sk.value = 1;
          update();
        });
        container.querySelector("#os-med").addEventListener("click", () => {
          sk.value = Math.ceil(parseInt(sn.value, 10) / 2);
          update();
        });
        container.querySelector("#os-max").addEventListener("click", () => {
          sk.value = sn.value;
          update();
        });

        update();
      },
      liveCalc(container) {
        const sn = container.querySelector("#os-n");
        const sk = container.querySelector("#os-k");
        if (!sn || !sk) return [];
        const n = parseInt(sn.value, 10);
        let k = parseInt(sk.value, 10);
        if (isNaN(n) || isNaN(k) || n < 1) return [];
        if (k > n) k = n;
        if (k < 1) k = 1;
        const fact = (x) => {
          let r = 1;
          for (let i = 2; i <= x; i++) r *= i;
          return r;
        };
        const coeff = Math.round(fact(n) / (fact(k - 1) * fact(n - k)));
        return [
          { label: "Theorem A coefficient", tex: String.raw`\frac{n!}{(k-1)!\,(n-k)!} = \frac{${n}!}{${k - 1}!\,${n - k}!} = ${coeff}` },
          { label: "Order statistic density (Uniform[0,1]: f=1, F=x)", tex: String.raw`f_{${k}}(x) = ${coeff}\cdot x^{${k - 1}}(1-x)^{${n - k}}` },
          { label: "Expected value on Uniform[0,1]", tex: String.raw`E[X_{(k)}] = \frac{k}{n+1} = \frac{${k}}{${n}+1} = ${(k / (n + 1)).toFixed(3)}` },
          { label: "Series system of n Exp(λ) components", tex: String.raw`V = \min(T_i)\sim \text{Exp}(${n}\lambda), \qquad E[V] = \frac{1}{n\lambda} = \frac{1}{${n}\lambda}` }
        ];
      }
    }
  ]
};
