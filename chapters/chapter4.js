// ============================================================================
// CHAPTER 4: EXPECTED VALUES (Slides 149–187 / 462 • PDF Pages 1–39)
// ============================================================================

window.CHAPTER_4 = {
  id: "ch4",
  badge: "Ch 4",
  title: "Chapter 4: Expected Values",
  subtitle: "Slides 149–187 • Mean, Variance, Chebyshev, Covariance, Conditional E[Y|X], MGF & Delta Method",
  pdfFile: "SlidesCourse2026-2027Chapter4.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 4.1: Expected Value E(X) & Weekend Traffic Accidents (Slides 150–153)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m1",
      num: "4.1",
      title: "Expected Value E(X) & Weekend Traffic Accidents (μ = 2.26)",
      slides: "Slides 150–153 / 462",
      section: "4.1 Expected Value of a Random Variable",
      theoryTitle: "Center of Mass of a Probability Distribution",
      theoryLead:
        "The expected value μ = E(X) is the probability-weighted average of all possible values — physically, the balance fulcrum of the distribution! For discrete X, E(X) = ∑ xᵢ p(xᵢ); for continuous X, E(X) = ∫ x f(x) dx (provided absolute convergence holds).",
      formulaLabel: "Slide 150 Traffic Accidents & Slide 152–153 Classic Means",
      formulaTex:
        "\\mu = E(X) = \\sum_x x p(x) = 2.26, \\qquad \\text{Geom: } E(X) = \\frac{1}{p}, \\quad \\text{Pois: } E(X) = \\lambda, \\quad \\text{Norm: } E(X) = \\mu",
      keyPoints: [
        "Slide 150 Weekend Traffic Accidents: x ∈ {0,1,2,3,4,5,6} with p(x) = [0.15, 0.20, 0.22, 0.23, 0.10, 0.07, 0.03] ⇒ μ = 0(0.15) + 1(0.20) + 2(0.22) + 3(0.23) + 4(0.10) + 5(0.07) + 6(0.03) = 2.26.",
        "Slide 152 Example B (Geometric): Using derivative trick ∑ k qᵏ⁻¹ = d/dq (q/(1−q)) = 1/(1−q)² gives E(X) = p / p² = 1/p.",
        "Slide 152 Example C (Poisson): Factoring out λ e⁻^λ leaves the Taylor series for e^λ, giving E(X) = λ.",
        "Slide 153 Example F (Normal): Substituting z = x − μ splits the integral into an odd integrand (0) plus μ times a Normal density (1) ⇒ E(X) = μ."
      ],
      exampleTitle: "Interactive Center-of-Mass Fulcrum Lab (Slide 150)",
      exampleText:
        "Scrub the test fulcrum position c along the beam [0, 6]: the beam only balances horizontally when c = μ = E(X) = 2.26 where total torque ∑ (x − c)p(x) = 0!",
      labTitle: "Expected Value Center-of-Mass Fulcrum Lab",
      labSubtitle: "Slide 150: Weekend Traffic Accidents μ = E(X) = 2.26",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const f = (v, d) => (v < 0 ? "(" + v.toFixed(d) + ")" : v.toFixed(d));
        const c = num("#ful-c");
        if (!isFinite(c)) return [];
        const probs = [0.15, 0.20, 0.22, 0.23, 0.10, 0.07, 0.03];
        const mu = 2.26;
        const torque = mu - c;
        const terms = probs.map((p, x) => x + "(" + p.toFixed(2) + ")").join(" + ");
        const contrib = probs.map((p, x) => (x * p).toFixed(2)).join(" + ");
        return [
          { label: "Mean (fixed by the PMF)", tex: String.raw`\mu=\sum_x x\,p(x)=${terms} = ${contrib} = ${mu.toFixed(2)}` },
          { label: "Net torque about the fulcrum", tex: String.raw`\sum_x (x-c)\,p(x)=\mu-c` },
          { label: "Substitute c", tex: String.raw`\mu-c=${mu.toFixed(2)}-${f(c, 2)}=${(torque >= 0 ? "+" : "") + torque.toFixed(2)}` }
        ];
      },
      renderLab(container) {
        const probs = [0.15, 0.20, 0.22, 0.23, 0.10, 0.07, 0.03];
        const trueMean = 2.26;

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Fulcrum Position (c)</span><span class="control-val" id="ful-c-v">c = 2.26 (Balanced!)</span></div>
              <input type="range" id="ful-c" min="0.50" max="4.50" step="0.02" value="2.26">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Quick Presets</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="ful-bal">⚖️ Balance at μ = 2.26 (Slide 150)</button>
                <button class="btn-action" id="ful-3">Try c = 3.00 (Tilts Left)</button>
                <button class="btn-action" id="ful-15">Try c = 1.50 (Tilts Right)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">True Mean μ = ∑ x p(x)</span>
                <span class="m-val" style="color:var(--accent-emerald)">2.26 accidents</span>
                <span class="m-sub">Slide 150 exact result</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Net Torque ∑ (x − c)p(x)</span>
                <span class="m-val" id="ch4m1-torque">0.00</span>
                <span class="m-sub">Equals μ − c</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Contributions x·p(x)</span>
                <span class="m-val" style="font-size:13px;color:var(--accent-cyan)">0 + .20 + .44 + .69 + .40 + .35 + .18</span>
                <span class="m-sub">Sum = 2.26</span>
              </div>
            </div>
          </div>
        `;

        const sc = container.querySelector("#ful-c");
        const svg = container.querySelector("#ch4m1-svg");

        function update() {
          const c = parseFloat(sc.value);
          const torque = trueMean - c;
          const isBal = Math.abs(torque) < 0.03;

          container.querySelector("#ful-c-v").textContent = isBal
            ? `c = ${c.toFixed(2)} (Balanced!)`
            : `c = ${c.toFixed(2)}`;
          const tEl = container.querySelector("#ch4m1-torque");
          tEl.textContent = (torque >= 0 ? "+" : "") + torque.toFixed(2);
          tEl.style.color = isBal ? "var(--accent-emerald)" : "var(--accent-amber)";

          const xMap = (x) => 95 + x * 85;
          const pivotX = xMap(c);
          const pivotY = 185;
          const angle = Math.max(-10, Math.min(10, torque * 5.5));

          let bars = "";
          probs.forEach((p, x) => {
            const bx = xMap(x) - 18;
            const bh = (p / 0.25) * 115;
            const by = pivotY - 6 - bh;
            bars += `
              <rect x="${bx}" y="${by}" width="36" height="${bh}" rx="4" fill="rgba(56,189,248,0.75)" stroke="#38bdf8" stroke-width="1.5"/>
              <text x="${xMap(x)}" y="${by - 6}" fill="#f8fafc" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">${p.toFixed(2)}</text>
              <text x="${xMap(x)}" y="${pivotY + 16}" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">x=${x}</text>
              <text x="${xMap(x)}" y="${pivotY + 31}" fill="#fbbf24" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">xp=${(x * p).toFixed(2)}</text>
            `;
          });

          svg.innerHTML = `
            <text x="350" y="24" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
              Weekend Traffic Accidents PMF p(x) Balanced on Fulcrum c = ${c.toFixed(2)}
            </text>
            <g transform="rotate(${angle.toFixed(2)}, ${pivotX.toFixed(1)}, ${pivotY})">
              <rect x="65" y="${pivotY - 6}" width="570" height="6" rx="3" fill="${isBal ? "#34d399" : "#94a3b8"}"/>
              ${bars}
            </g>
            <!-- Fulcrum Triangle -->
            <polygon points="${pivotX},${pivotY} ${pivotX - 18},${pivotY + 34} ${pivotX + 18},${pivotY + 34}"
              fill="${isBal ? "#34d399" : "#fb7185"}" stroke="#fff" stroke-width="1.5"/>
            <text x="${pivotX}" y="${pivotY + 48}" fill="${isBal ? "#34d399" : "#fb7185"}" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">
              c = ${c.toFixed(2)}
            </text>
          `;
        }

        sc.addEventListener("input", update);
        container.querySelector("#ful-bal").addEventListener("click", () => {
          sc.value = 2.26;
          update();
        });
        container.querySelector("#ful-3").addEventListener("click", () => {
          sc.value = 3.0;
          update();
        });
        container.querySelector("#ful-15").addEventListener("click", () => {
          sc.value = 1.5;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.2: Markov's Inequality & Linearity of Expectation (Slides 154–159)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m2",
      num: "4.2",
      title: "Markov's Inequality P(X ≥ t) ≤ E(X)/t & Linearity of E",
      slides: "Slides 154–159 / 462",
      section: "4.1.1–4.1.2 Markov's Inequality & Linearity",
      theoryTitle: "Bounding Tails from the Mean Alone & Linearity of Expectation",
      theoryLead:
        "Theorem A (Markov's Inequality, Slide 154) bounds the upper tail of ANY non-negative random variable X ≥ 0 using only its mean E(X): P(X ≥ t) ≤ E(X)/t. Slides 155–159 establish E(g(X)) and the universal linearity of expectation!",
      formulaLabel: "Slide 154 Markov's Inequality & Slide 159 Linear Combination",
      formulaTex:
        "P(X \\ge t) \\le \\frac{E(X)}{t} \\quad (X \\ge 0), \\qquad E\\!\\left(\\sum_{i=1}^n a_i X_i\\right) = \\sum_{i=1}^n a_i E(X_i)",
      keyPoints: [
        "Proof of Theorem A (Slide 154): E(X) = ∑_{x<t} x p(x) + ∑_{x≥t} x p(x) ≥ ∑_{x≥t} t p(x) = t P(X ≥ t) ⇒ P(X ≥ t) ≤ E(X)/t.",
        "Law of the Unconscious Statistician (Slides 155–156): E(g(X)) = ∑ g(x)p(x) or ∫ g(x)f(x)dx without needing the PDF of Y = g(X) first!",
        "Product of Independent RVs (Slide 157): If X₁, ..., Xₙ are independent, E(g₁(X₁)...gₙ(Xₙ)) = E(g₁(X₁))...E(gₙ(Xₙ)).",
        "Linearity Always Holds (Slides 158–159): E(∑ aᵢ Xᵢ) = ∑ aᵢ E(Xᵢ) holds even when X₁, ..., Xₙ are dependent!"
      ],
      exampleTitle: "Interactive Markov Bound vs. True Tail P(X ≥ t) Explorer",
      exampleText:
        "Scrub threshold t > 0 on the Weekend Traffic Accidents distribution (μ = 2.26) to compare the Markov upper bound 2.26/t against the exact tail probability P(X ≥ t)!",
      labTitle: "Markov's Inequality P(X ≥ t) ≤ E(X)/t Visualizer",
      labSubtitle: "Slide 154: Why ∑_{x≥t} x p(x) ≥ t P(X ≥ t)",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const t = num("#mk-t");
        if (!isFinite(t) || t === 0) return [];
        const probs = [0.15, 0.20, 0.22, 0.23, 0.10, 0.07, 0.03];
        const mu = 2.26;
        let tail = 0, tsum = 0;
        const ps = [], xps = [];
        probs.forEach((p, x) => { if (x >= t) { tail += p; tsum += x * p; ps.push(p.toFixed(2)); xps.push(x + "(" + p.toFixed(2) + ")"); } });
        const pl = ps.length ? ps.join(" + ") : "0";
        const xl = xps.length ? xps.join(" + ") : "0";
        return [
          { label: "Markov bound", tex: String.raw`P(X\ge t)\le\frac{E(X)}{t}=\frac{${mu.toFixed(2)}}{${t.toFixed(2)}}=${(mu / t).toFixed(4)}` },
          { label: "Exact tail probability", tex: String.raw`P(X\ge ${t.toFixed(2)})=\sum_{x\ge t}p(x)=${pl}=${tail.toFixed(4)}` },
          { label: "Tail sum", tex: String.raw`\sum_{x\ge t}x\,p(x)=${xl}=${tsum.toFixed(2)}` },
          { label: "Proof step: tail sum ≥ t·P(X≥t)", tex: String.raw`${tsum.toFixed(2)}\ \ge\ t\,P(X\ge t)=${t.toFixed(2)}\cdot ${tail.toFixed(4)}=${(t * tail).toFixed(2)}` }
        ];
      },
      renderLab(container) {
        const probs = [0.15, 0.20, 0.22, 0.23, 0.10, 0.07, 0.03];
        const mu = 2.26;

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Threshold (t)</span><span class="control-val" id="mk-t-v">t = 4.0</span></div>
              <input type="range" id="mk-t" min="1.0" max="6.0" step="0.25" value="4.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m2-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Markov Bound E(X) / t</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch4m2-bound">0.5650</span>
                <span class="m-sub" id="ch4m2-bsub">2.26 / 4.00</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Exact Tail P(X ≥ t)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch4m2-exact">0.2000</span>
                <span class="m-sub">Always ≤ Markov Bound!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Tail Sum ∑_{x≥t} x p(x)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch4m2-tsum">0.93</span>
                <span class="m-sub" id="ch4m2-proof">≥ t·P(X≥t) = 0.80</span>
              </div>
            </div>
          </div>
        `;

        const st = container.querySelector("#mk-t");
        const svg = container.querySelector("#ch4m2-svg");

        function update() {
          const t = parseFloat(st.value);
          container.querySelector("#mk-t-v").textContent = `t = ${t.toFixed(2)}`;

          const bound = Math.min(1, mu / t);
          let exactTail = 0;
          let tailWeightedSum = 0;
          probs.forEach((p, x) => {
            if (x >= t) {
              exactTail += p;
              tailWeightedSum += x * p;
            }
          });

          container.querySelector("#ch4m2-bound").textContent = (mu / t).toFixed(4);
          container.querySelector("#ch4m2-bsub").textContent = `2.26 / ${t.toFixed(2)} (capped at 1)`;
          container.querySelector("#ch4m2-exact").textContent = exactTail.toFixed(4);
          container.querySelector("#ch4m2-tsum").textContent = tailWeightedSum.toFixed(2);
          container.querySelector("#ch4m2-proof").textContent = `≥ t·P(X≥t) = ${(t * exactTail).toFixed(2)}`;

          const xMap = (tv) => 70 + ((tv - 1) / 5) * 560;
          const yMap = (p) => 200 - Math.min(1, p) * 155;

          let mCurve = "";
          let eCurve = "";
          for (let tv = 1.0; tv <= 6.0; tv += 0.05) {
            const mb = Math.min(1, mu / tv);
            let et = 0;
            probs.forEach((p, x) => {
              if (x >= tv) et += p;
            });
            const cmd = tv === 1.0 ? "M" : "L";
            mCurve += `${cmd}${xMap(tv).toFixed(1)},${yMap(mb).toFixed(1)} `;
            eCurve += `${cmd}${xMap(tv).toFixed(1)},${yMap(et).toFixed(1)} `;
          }

          const tx = xMap(t);

          svg.innerHTML = `
            <text x="80" y="26" fill="#fbbf24" font-size="12" font-weight="700">─── Markov Upper Bound E(X)/t</text>
            <text x="340" y="26" fill="#34d399" font-size="12" font-weight="700">─── Exact Tail Probability P(X ≥ t)</text>
            <line x1="70" y1="200" x2="640" y2="200" stroke="#475569" stroke-width="1.5"/>
            <line x1="70" y1="40" x2="70" y2="200" stroke="#475569" stroke-width="1.5"/>

            <path d="${mCurve}" fill="none" stroke="#fbbf24" stroke-width="3"/>
            <path d="${eCurve}" fill="none" stroke="#34d399" stroke-width="3"/>

            <line x1="${tx}" y1="40" x2="${tx}" y2="200" stroke="rgba(255,255,255,0.4)" stroke-dasharray="4 3"/>
            <circle cx="${tx}" cy="${yMap(bound)}" r="6" fill="#fbbf24"/>
            <circle cx="${tx}" cy="${yMap(exactTail)}" r="6" fill="#34d399"/>

            <text x="${tx}" y="222" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">t = ${t.toFixed(2)}</text>
          `;
        }

        st.addEventListener("input", update);
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.3: Variance, Standard Deviation & Florida Evacuation (Slides 160–162)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m3",
      num: "4.3",
      title: "Variance σ² = E[X²] − E[X]² & Florida Evacuation Time",
      slides: "Slides 160–162 / 462",
      section: "4.2 Variance and Standard Deviation",
      theoryTitle: "Measuring Dispersion Around the Mean μ",
      theoryLead:
        "The population variance σ² = Var(X) = E[(X − μ)²] = E[X²] − μ² measures squared spread around μ, and the standard deviation σ = √Var(X) restores the original units (hours, cm, etc.).",
      formulaLabel: "Slide 160–162 Variance Formulas & Florida Gulf Coast Evacuation",
      formulaTex:
        "\\sigma^2 = E[(X-\\mu)^2] = E[X^2] - \\mu^2, \\quad \\text{Var}(a+bX) = b^2\\text{Var}(X), \\quad \\text{Florida: } \\mu = 15.14\\text{ h},\\; \\sigma = 1.11\\text{ h}",
      keyPoints: [
        "Theorem A (Slide 160): Shifting by a constant 'a' does not change spread, while scaling by 'b' multiplies variance by b²: Var(a + bX) = b² Var(X).",
        "Slide 161 Florida Gulf Coast Evacuation: Time Y ∈ {13,14,15,16,17,18} hours with p = [.04, .25, .40, .18, .10, .03] gives μ = 15.14 hours and σ² = 1.2404 ⇒ σ = √1.2404 = 1.11 hours.",
        "Slide 162 Continuous Example: For f(y) = (1/2)e⁻ʸ/² (y ≥ 0), integration by parts gives μ = E(Y) = 2 and E(Y²) = 8 ⇒ σ² = 8 − 2² = 4 ⇒ σ = 2."
      ],
      exampleTitle: "Interactive Variance & Linear Scaling Explorer (Slides 160–162)",
      exampleText:
        "Switch between the Slide 161 Florida Gulf Coast Evacuation distribution and Slide 162 Exponential(1/2) density, and test Theorem A by applying a linear transformation W = a + bY!",
      labTitle: "Variance σ² & Theorem A Linear Scaling Var(a + bY) = b²Var(Y) Lab",
      labSubtitle: "Slides 160–162: Florida Evacuation (σ²=1.2404) & Exponential (σ²=4)",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const f = (v, d) => (v < 0 ? "(" + v.toFixed(d) + ")" : v.toFixed(d));
        const a = num("#va-s"), b = num("#vb-s");
        if (!isFinite(a) || !isFinite(b)) return [];
        const act = container.querySelector("[data-vmode].active");
        const mode = act ? act.dataset.vmode : "florida";
        const mu = mode === "florida" ? 15.14 : 2.0;
        const v = mode === "florida" ? 1.2404 : 4.0;
        const nm = a + b * mu, nv = b * b * v, ns = Math.sqrt(nv);
        const rows = [];
        if (mode === "florida") {
          rows.push({ label: "Base distribution (Slide 161)", tex: String.raw`\mu=\sum y\,p(y)=15.14,\quad \sigma^2=\sum (y-\mu)^2p(y)=1.2404,\quad \sigma=${Math.sqrt(1.2404).toFixed(4)}` });
        } else {
          rows.push({ label: "Base distribution (Slide 162)", tex: String.raw`\mu=E(Y)=2,\quad \sigma^2=E(Y^2)-\mu^2=8-2^2=4,\quad \sigma=2` });
        }
        rows.push({ label: "Transformed mean", tex: String.raw`E[a+bY]=a+b\mu=${f(a, 0)}+${f(b, 1)}\cdot ${mu}=${nm.toFixed(2)}` });
        rows.push({ label: "Transformed variance", tex: String.raw`\mathrm{Var}(a+bY)=b^2\sigma^2=${f(b, 1)}^2\cdot ${v}=${nv.toFixed(4)}` });
        rows.push({ label: "Standard deviation", tex: String.raw`\sigma_W=|b|\,\sigma_Y=\sqrt{${nv.toFixed(4)}}=${ns.toFixed(3)}` });
        return rows;
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" data-vmode="florida">🌀 Slide 161: Florida Evacuation (μ=15.14h, σ=1.11h)</button>
            <button class="btn-action" data-vmode="exp">📈 Slide 162: Continuous f(y) = ½ e⁻ʸ/² (μ=2, σ=2)</button>
          </div>

          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Shift Constant (a) in W = a + bY</span><span class="control-val" id="va-v">a = 0</span></div>
              <input type="range" id="va-s" min="-10" max="10" step="1" value="0">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Scale Factor (b) in W = a + bY</span><span class="control-val" id="vb-v">b = 1.0</span></div>
              <input type="range" id="vb-s" min="0.5" max="3.0" step="0.5" value="1.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m3-svg" viewBox="0 0 700 235"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Transformed Mean E[a+bY]</span>
                <span class="m-val" id="ch4m3-mean">15.14</span>
                <span class="m-sub">a + b E[Y]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Variance Var(a+bY) = b²σ²</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch4m3-var">1.2404</span>
                <span class="m-sub">Shift 'a' has zero effect!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Std Dev σ_W = |b|σ_Y</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch4m3-sd">1.1137</span>
                <span class="m-sub">Square root of variance</span>
              </div>
            </div>
          </div>
        `;

        let vmode = "florida";
        const sa = container.querySelector("#va-s");
        const sb = container.querySelector("#vb-s");
        const svg = container.querySelector("#ch4m3-svg");

        const flTimes = [13, 14, 15, 16, 17, 18];
        const flProbs = [0.04, 0.25, 0.40, 0.18, 0.10, 0.03];

        function update() {
          const a = parseFloat(sa.value);
          const b = parseFloat(sb.value);
          container.querySelector("#va-v").textContent = `a = ${a >= 0 ? "+" : ""}${a}`;
          container.querySelector("#vb-v").textContent = `b = ${b.toFixed(1)}`;

          const baseMean = vmode === "florida" ? 15.14 : 2.0;
          const baseVar = vmode === "florida" ? 1.2404 : 4.0;
          const newMean = a + b * baseMean;
          const newVar = b * b * baseVar;
          const newSd = Math.sqrt(newVar);

          container.querySelector("#ch4m3-mean").textContent = newMean.toFixed(2);
          container.querySelector("#ch4m3-var").textContent = newVar.toFixed(4);
          container.querySelector("#ch4m3-sd").textContent = newSd.toFixed(3);

          if (vmode === "florida") {
            let html = `
              <text x="350" y="26" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
                Slide 161 Florida Gulf Coast Evacuation PMF &amp; Squared Deviation (y − 15.14)² Contributions
              </text>
              <line x1="65" y1="195" x2="645" y2="195" stroke="#475569" stroke-width="1.5"/>
            `;

            flTimes.forEach((t, i) => {
              const p = flProbs[i];
              const bx = 95 + i * 92;
              const bh = (p / 0.42) * 135;
              const by = 195 - bh;
              const sqDev = Math.pow(t - 15.14, 2) * p;
              html += `
                <rect x="${bx}" y="${by}" width="52" height="${bh}" rx="6" fill="rgba(56,189,248,0.72)" stroke="#38bdf8" stroke-width="1.5"/>
                <text x="${bx + 26}" y="${by - 7}" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">p=${p.toFixed(2)}</text>
                <text x="${bx + 26}" y="213" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">y=${t}h</text>
                <text x="${bx + 26}" y="228" fill="#34d399" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">Δ²p=${sqDev.toFixed(3)}</text>
              `;
            });

            // Mean & +-1 SD bracket
            const meanX = 95 + 26 + (15.14 - 13) * 92;
            const sdPx = 1.1137 * 92;
            html += `
              <line x1="${meanX}" y1="42" x2="${meanX}" y2="195" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="5 3"/>
              <line x1="${meanX - sdPx}" y1="55" x2="${meanX + sdPx}" y2="55" stroke="#34d399" stroke-width="3"/>
              <text x="${meanX}" y="48" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">μ ± σ = 15.14 ± 1.11h</text>
            `;
            svg.innerHTML = html;
          } else {
            let path = "M 65 195 ";
            for (let y = 0; y <= 10; y += 0.2) {
              const px = 65 + (y / 10) * 570;
              const py = 195 - 0.5 * Math.exp(-y / 2) * 280;
              path += `L ${px.toFixed(1)},${py.toFixed(1)} `;
            }
            const muX = 65 + (2 / 10) * 570;
            const sdX = 65 + (4 / 10) * 570;
            svg.innerHTML = `
              <text x="350" y="26" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
                Slide 162 Exponential Density f(y) = ½ e⁻ʸ/²: E(Y) = 2, E(Y²) = 8 ⇒ σ² = 8 − 2² = 4 (σ = 2)
              </text>
              <line x1="65" y1="195" x2="645" y2="195" stroke="#475569" stroke-width="1.5"/>
              <path d="${path} L 635 195 Z" fill="rgba(56,189,248,0.2)"/>
              <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="3"/>
              <line x1="${muX}" y1="45" x2="${muX}" y2="195" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 3"/>
              <line x1="${65}" y1="75" x2="${sdX}" y2="75" stroke="#34d399" stroke-width="3"/>
              <text x="${muX}" y="216" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">μ = 2</text>
              <text x="${sdX}" y="216" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">μ + σ = 4</text>
            `;
          }
        }

        [sa, sb].forEach((s) => s.addEventListener("input", update));
        container.querySelectorAll("[data-vmode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-vmode]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            vmode = btn.dataset.vmode;
            update();
          });
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.4: Chebyshev's Inequality (Slide 163)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m4",
      num: "4.4",
      title: "Chebyshev's Inequality P(|X − μ| > kσ) ≤ 1 / k²",
      slides: "Slide 163 / 462",
      section: "4.2 Chebyshev's Inequality",
      theoryTitle: "Universal Distribution-Free Bound on Tail Spread",
      theoryLead:
        "Theorem C (Chebyshev's Inequality, Slide 163) guarantees that for ANY random variable X with finite mean μ and variance σ², the probability of falling more than k standard deviations away from μ is at most 1/k²!",
      formulaLabel: "Slide 163 Theorem C & Corollary A",
      formulaTex:
        "P(|X - \\mu| > t) \\le \\frac{\\sigma^2}{t^2} \\iff P(|X - \\mu| > k\\sigma) \\le \\frac{1}{k^2}, \\qquad \\text{Var}(X)=0 \\implies P(X=\\mu)=1",
      keyPoints: [
        "At k = 2 standard deviations: P(|X − μ| > 2σ) ≤ 1/4 = 25% (so at least 75% of ANY distribution lies within μ ± 2σ!).",
        "At k = 3 standard deviations: P(|X − μ| > 3σ) ≤ 1/9 ≈ 11.11% (at least 88.89% within μ ± 3σ).",
        "Corollary A (Slide 163): If Var(X) = σ² = 0, then P(|X − μ| > t) = 0 for all t > 0, so P(X = μ) = 1 (degenerate RV)."
      ],
      exampleTitle: "Interactive Chebyshev Bound vs. Normal & Uniform Tails",
      exampleText:
        "Scrub k (number of standard deviations from μ) from 1.1 to 4.0 to compare Chebyshev's universal ceiling 1/k² against the exact Normal and Uniform tail probabilities!",
      labTitle: "Chebyshev's Inequality 1/k² vs. Exact Distributions Lab",
      labSubtitle: "Slide 163: Universal Guarantee Across All Distributions",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const k = num("#chb-k");
        if (!isFinite(k) || k === 0) return [];
        const cdf = (z) => {
          const t = 1 / (1 + 0.2316419 * Math.abs(z));
          const d = 0.3989422804 * Math.exp((-z * z) / 2);
          const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
          return z > 0 ? 1 - p : p;
        };
        const cheb = 1 / (k * k), inside = 1 - cheb;
        const phi = cdf(k), nt = 2 * (1 - phi);
        return [
          { label: "Chebyshev ceiling", tex: String.raw`P(|X-\mu|>k\sigma)\le\frac{1}{k^2}=\frac{1}{${k.toFixed(2)}^2}=${(cheb * 100).toFixed(2)}\%` },
          { label: "Guaranteed mass inside", tex: String.raw`P(|X-\mu|\le k\sigma)\ge 1-\frac{1}{k^2}=1-${cheb.toFixed(4)}=${(inside * 100).toFixed(2)}\%` },
          { label: "Exact normal two-sided tail", tex: String.raw`2\,(1-\Phi(k))=2\,(1-${phi.toFixed(4)})=${(nt * 100).toFixed(2)}\%` }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Standard Deviations (k)</span><span class="control-val" id="chb-k-v">k = 2.00 σ</span></div>
              <input type="range" id="chb-k" min="1.1" max="4.0" step="0.1" value="2.0">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Classic Milestones</span></div>
              <div class="btn-row">
                <button class="btn-action" data-k="1.5">k = 1.5 (≤ 44.4%)</button>
                <button class="btn-action active" data-k="2.0">k = 2.0 (≤ 25.0%)</button>
                <button class="btn-action" data-k="3.0">k = 3.0 (≤ 11.1%)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m4-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Chebyshev Ceiling 1 / k²</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch4m4-cheb">25.00%</span>
                <span class="m-sub">Worst-case P(|X−μ| > kσ)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Inside [μ − kσ, μ + kσ]</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch4m4-in">≥ 75.00%</span>
                <span class="m-sub">Guaranteed minimum mass</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Exact Normal Tail</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch4m4-norm">4.55%</span>
                <span class="m-sub">2(1 − Φ(k)) ≪ 1/k²</span>
              </div>
            </div>
          </div>
        `;

        const sk = container.querySelector("#chb-k");
        const svg = container.querySelector("#ch4m4-svg");

        function stdNormCDF(z) {
          const t = 1 / (1 + 0.2316419 * Math.abs(z));
          const d = 0.3989422804 * Math.exp((-z * z) / 2);
          const p =
            d *
            t *
            (0.31938153 +
              t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
          return z > 0 ? 1 - p : p;
        }

        function update() {
          const k = parseFloat(sk.value);
          container.querySelector("#chb-k-v").textContent = `k = ${k.toFixed(2)} σ`;

          const cheb = 1 / (k * k);
          const inside = 1 - cheb;
          const normTail = 2 * (1 - stdNormCDF(k));

          container.querySelector("#ch4m4-cheb").textContent = `${(cheb * 100).toFixed(2)}%`;
          container.querySelector("#ch4m4-in").textContent = `≥ ${(inside * 100).toFixed(2)}%`;
          container.querySelector("#ch4m4-norm").textContent = `${(normTail * 100).toFixed(2)}%`;

          const xMap = (kv) => 75 + ((kv - 1.0) / 3.0) * 555;
          const yMap = (p) => 200 - p * 155;

          let cPath = "";
          let nPath = "";
          for (let kv = 1.05; kv <= 4.0; kv += 0.05) {
            const cb = Math.min(1, 1 / (kv * kv));
            const nb = 2 * (1 - stdNormCDF(kv));
            const cmd = kv === 1.05 ? "M" : "L";
            cPath += `${cmd}${xMap(kv).toFixed(1)},${yMap(cb).toFixed(1)} `;
            nPath += `${cmd}${xMap(kv).toFixed(1)},${yMap(nb).toFixed(1)} `;
          }

          const kx = xMap(k);

          svg.innerHTML = `
            <text x="85" y="26" fill="#fb7185" font-size="12" font-weight="700">─── Chebyshev Upper Bound 1/k² (Slide 163)</text>
            <text x="415" y="26" fill="#38bdf8" font-size="12" font-weight="700">─── Normal Two-Sided Tail P(|Z| > k)</text>
            <line x1="75" y1="200" x2="640" y2="200" stroke="#475569" stroke-width="1.5"/>
            <line x1="75" y1="40" x2="75" y2="200" stroke="#475569" stroke-width="1.5"/>

            <path d="${cPath}" fill="none" stroke="#fb7185" stroke-width="3"/>
            <path d="${nPath}" fill="none" stroke="#38bdf8" stroke-width="3"/>

            <line x1="${kx}" y1="40" x2="${kx}" y2="200" stroke="rgba(255,255,255,0.4)" stroke-dasharray="4 3"/>
            <circle cx="${kx}" cy="${yMap(cheb)}" r="6" fill="#fb7185"/>
            <circle cx="${kx}" cy="${yMap(normTail)}" r="6" fill="#38bdf8"/>

            <text x="${kx}" y="222" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">k = ${k.toFixed(1)}σ</text>
          `;
        }

        sk.addEventListener("input", update);
        container.querySelectorAll("[data-k]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-k]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            sk.value = btn.dataset.k;
            update();
          });
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.5: Covariance, Correlation, Counterexample & Linear Combos (Slides 164–168)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m5",
      num: "4.5",
      title: "Covariance, Cov=0 Counterexample & Linear Combinations",
      slides: "Slides 164–168 / 462",
      section: "4.3 Covariance and Correlation",
      theoryTitle: "Cov(X,Y) = E(XY) − E(X)E(Y), Correlation ρ & Variance of Sums",
      theoryLead:
        "Covariance and correlation −1 ≤ ρ ≤ 1 measure linear association. If X and Y are independent, Cov(X,Y) = 0 — but the reverse does NOT hold (Slide 166)! Slides 167–168 give the exact mean and variance for any linear combination ∑ aᵢ Xᵢ.",
      formulaLabel: "Slide 166 Counterexample & Slide 168 Linear Combination (3X₁ + 2X₂ − 4X₃)",
      formulaTex:
        "\\text{Cov}(X,Y) = E(XY)-E(X)E(Y), \\qquad \\text{Var}\\!\\left(\\sum a_i X_i\\right) = \\sum a_i^2 \\text{Var}(X_i) + 2\\sum_{i<j} a_i a_j \\text{Cov}(X_i, X_j)",
      keyPoints: [
        "Slide 166 Counterexample: X₁ ∈ {−1, 0, 1} with prob 1/3 each, and X₂ = X₁² ∈ {0, 1}. Here E(X₁)=0 and E(X₁X₂) = E(X₁³) = 0 ⇒ Cov(X₁, X₂) = 0! Yet P(X₁=−1, X₂=0) = 0 ≠ (1/3)(1/3) = 1/9, so X₁ and X₂ are completely dependent!",
        "Slide 168 Example: Independent X₁ ~ N(2, 1), X₂ ~ B(10, 0.25), X₃ ~ Exp(2). For W = 3X₁ + 2X₂ − 4X₃:",
        "Mean: E[W] = 3(2) + 2(2.5) − 4(0.5) = 6 + 5 − 2 = 9.",
        "Variance: Var(W) = 3²(1) + 2²(1.875) + (−4)²(0.25) = 9 + 7.5 + 4 = 20.5 (note (−4)² = +16 is POSITIVE!)."
      ],
      exampleTitle: "Interactive Slide 168 Linear Combination & Slide 166 Counterexample Lab",
      exampleText:
        "Adjust the weights a₁, a₂, a₃ in a₁X₁ + a₂X₂ + a₃X₃ (pre-set to Slide 168: 3, 2, −4) to see why negative coefficients still ADD to total variance via aᵢ²!",
      labTitle: "Linear Combination Variance & Zero-Covariance Counterexample Lab",
      labSubtitle: "Slides 166–168: 3X₁ + 2X₂ − 4X₃ (E=9, Var=20.5) & X₂ = X₁² Parabolic Trap",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const f = (v, d) => (v < 0 ? "(" + v.toFixed(d) + ")" : v.toFixed(d));
        const act = container.querySelector("[data-cmode].active");
        const mode = act ? act.dataset.cmode : "s168";
        if (mode === "s166") {
          return [
            { label: "Means", tex: String.raw`E(X_1)=\tfrac13(-1+0+1)=0,\quad E(X_2)=E(X_1^2)=\tfrac13(1+0+1)=\tfrac23` },
            { label: "Mixed moment", tex: String.raw`E(X_1X_2)=E(X_1^3)=\tfrac13(-1+0+1)=0` },
            { label: "Covariance", tex: String.raw`\mathrm{Cov}(X_1,X_2)=E(X_1X_2)-E(X_1)E(X_2)=0-0\cdot\tfrac23=0` },
            { label: "Independence check", tex: String.raw`P(X_1=-1,X_2=0)=0\ne P(X_1=-1)P(X_2=0)=\tfrac13\cdot\tfrac13=\tfrac19` }
          ];
        }
        const a1 = num("#a1-s"), a2 = num("#a2-s"), a3 = num("#a3-s");
        if (![a1, a2, a3].every(isFinite)) return [];
        const m1 = a1 * 2, m2 = a2 * 2.5, m3 = a3 * 0.5, tm = m1 + m2 + m3;
        const v1 = a1 * a1, v2 = a2 * a2 * 1.875, v3 = a3 * a3 * 0.25, tv = v1 + v2 + v3;
        return [
          { label: "Component (mean, variance)", tex: String.raw`X_1\sim N(2,1):\ (2,\,1);\quad X_2\sim B(10,0.25):\ (2.5,\,1.875);\quad X_3\sim \mathrm{Exp}(2):\ (0.5,\,0.25)` },
          { label: "Mean", tex: String.raw`E[W]=\sum a_iE(X_i)=${f(a1, 0)}(2)+${f(a2, 0)}(2.5)+${f(a3, 0)}(0.5)=${m1.toFixed(1)}+${f(m2, 1)}+${f(m3, 1)}=${tm.toFixed(2)}` },
          { label: "Variance (independent)", tex: String.raw`\mathrm{Var}(W)=\sum a_i^2\mathrm{Var}(X_i)=${f(a1, 0)}^2(1)+${f(a2, 0)}^2(1.875)+${f(a3, 0)}^2(0.25)=${v1.toFixed(1)}+${v2.toFixed(2)}+${v3.toFixed(2)}=${tv.toFixed(2)}` },
          { label: "Standard deviation", tex: String.raw`\sqrt{\mathrm{Var}(W)}=\sqrt{${tv.toFixed(2)}}=${Math.sqrt(tv).toFixed(3)}` }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" data-cmode="s168">🧮 Slide 168: 3X₁ + 2X₂ − 4X₃ (E = 9, Var = 20.5)</button>
            <button class="btn-action" data-cmode="s166">⚠️ Slide 166 Counterexample: X₂ = X₁² (Cov = 0 but Dependent!)</button>
          </div>

          <div class="controls-grid" id="ch4m5-ctrl"></div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m5-svg" viewBox="0 0 700 235"></svg>
            <div class="metric-strip" id="ch4m5-metrics"></div>
          </div>
        `;

        let cmode = "s168";
        const ctrl = container.querySelector("#ch4m5-ctrl");
        const svg = container.querySelector("#ch4m5-svg");
        const metrics = container.querySelector("#ch4m5-metrics");

        function render() {
          if (cmode === "s168") {
            ctrl.innerHTML = `
              <div class="control-group">
                <div class="control-label"><span>a₁ for X₁ ~ N(2, 1)</span><span class="control-val" id="a1-v">a₁ = +3</span></div>
                <input type="range" id="a1-s" min="-5" max="5" step="1" value="3">
              </div>
              <div class="control-group">
                <div class="control-label"><span>a₂ for X₂ ~ B(10, 0.25)</span><span class="control-val" id="a2-v">a₂ = +2</span></div>
                <input type="range" id="a2-s" min="-5" max="5" step="1" value="2">
              </div>
              <div class="control-group">
                <div class="control-label"><span>a₃ for X₃ ~ Exp(2)</span><span class="control-val" id="a3-v">a₃ = −4</span></div>
                <input type="range" id="a3-s" min="-5" max="5" step="1" value="-4">
              </div>
            `;

            const s1 = ctrl.querySelector("#a1-s");
            const s2 = ctrl.querySelector("#a2-s");
            const s3 = ctrl.querySelector("#a3-s");

            const draw168 = () => {
              const a1 = parseInt(s1.value, 10);
              const a2 = parseInt(s2.value, 10);
              const a3 = parseInt(s3.value, 10);

              ctrl.querySelector("#a1-v").textContent = `a₁ = ${a1 >= 0 ? "+" : ""}${a1}`;
              ctrl.querySelector("#a2-v").textContent = `a₂ = ${a2 >= 0 ? "+" : ""}${a2}`;
              ctrl.querySelector("#a3-v").textContent = `a₃ = ${a3 >= 0 ? "+" : ""}${a3}`;

              // X1 ~ N(2, 1): E=2, Var=1
              // X2 ~ B(10, 0.25): E=2.5, Var=10*0.25*0.75 = 1.875
              // X3 ~ Exp(2): E=0.5, Var=1/4 = 0.25
              const m1 = a1 * 2, m2 = a2 * 2.5, m3 = a3 * 0.5;
              const totMean = m1 + m2 + m3;

              const v1 = a1 * a1 * 1.0, v2 = a2 * a2 * 1.875, v3 = a3 * a3 * 0.25;
              const totVar = v1 + v2 + v3;

              svg.innerHTML = `
                <text x="350" y="28" fill="#f8fafc" font-size="13" font-weight="700" text-anchor="middle">
                  Slide 168: W = (${a1})X₁ + (${a2})X₂ + (${a3})X₃ — Variance Contributions aᵢ² Var(Xᵢ) Are Always ≥ 0!
                </text>
                ${[
                  { name: "X₁ ~ N(2, 1)", m: `E=${m1.toFixed(1)}`, v: v1, f: `${a1}² × 1 = ${v1.toFixed(1)}`, col: "#38bdf8" },
                  { name: "X₂ ~ B(10, 0.25)", m: `E=${m2.toFixed(1)}`, v: v2, f: `${a2}² × 1.875 = ${v2.toFixed(2)}`, col: "#34d399" },
                  { name: "X₃ ~ Exp(2)", m: `E=${m3.toFixed(1)}`, v: v3, f: `(${a3})² × 0.25 = ${v3.toFixed(2)}`, col: "#c084fc" }
                ]
                  .map(
                    (it, idx) => `
                  <g transform="translate(${65 + idx * 198}, 52)">
                    <rect x="0" y="0" width="174" height="155" rx="12" fill="rgba(15,23,42,0.85)" stroke="${it.col}" stroke-width="2"/>
                    <text x="87" y="28" fill="${it.col}" font-size="12.5" font-weight="700" text-anchor="middle">${it.name}</text>
                    <text x="87" y="65" fill="#cbd5e1" font-family="JetBrains Mono" font-size="13" text-anchor="middle">Mean Term: ${it.m}</text>
                    <text x="87" y="105" fill="#fff" font-family="JetBrains Mono" font-size="17" font-weight="800" text-anchor="middle">Var: +${it.v.toFixed(2)}</text>
                    <text x="87" y="135" fill="#94a3b8" font-family="JetBrains Mono" font-size="11" text-anchor="middle">${it.f}</text>
                  </g>
                `
                  )
                  .join("")}
              `;

              metrics.innerHTML = `
                <div class="metric-box">
                  <span class="m-label">Total Mean E[W]</span>
                  <span class="m-val" style="color:var(--accent-cyan)">${totMean.toFixed(2)}</span>
                  <span class="m-sub">${m1.toFixed(1)} + (${m2.toFixed(1)}) + (${m3.toFixed(1)})</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Total Variance Var(W)</span>
                  <span class="m-val" style="color:var(--accent-emerald)">${totVar.toFixed(2)}</span>
                  <span class="m-sub">${v1.toFixed(1)} + ${v2.toFixed(2)} + ${v3.toFixed(2)}</span>
                </div>
                <div class="metric-box">
                  <span class="m-label">Std Dev √Var(W)</span>
                  <span class="m-val" style="color:var(--accent-amber)">${Math.sqrt(totVar).toFixed(3)}</span>
                  <span class="m-sub">For independent X₁, X₂, X₃</span>
                </div>
              `;
            };

            [s1, s2, s3].forEach((s) => s.addEventListener("input", draw168));
            draw168();
          } else {
            // Slide 166 Counterexample: X1 in {-1, 0, 1}, X2 = X1^2
            ctrl.innerHTML = "";
            svg.innerHTML = `
              <text x="350" y="28" fill="#f8fafc" font-size="13" font-weight="700" text-anchor="middle">
                Slide 166 Counterexample: X₁ ∈ {−1, 0, 1} (prob 1/3 each) and X₂ = X₁²
              </text>
              <!-- Parabolic curve y = x^2 -->
              <line x1="150" y1="190" x2="550" y2="190" stroke="#475569" stroke-width="1.5"/>
              <line x1="350" y1="45" x2="350" y2="205" stroke="#475569" stroke-width="1.5"/>
              <path d="M 190 70 Q 350 310, 510 70" fill="none" stroke="rgba(192,132,252,0.5)" stroke-width="2.5" stroke-dasharray="5 4"/>

              <!-- 3 Points: (-1, 1), (0, 0), (1, 1) -->
              <circle cx="190" cy="70" r="16" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
              <text x="190" y="74" fill="#070b14" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">1/3</text>
              <text x="190" y="44" fill="#38bdf8" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">(−1, 1)</text>

              <circle cx="350" cy="190" r="16" fill="#34d399" stroke="#fff" stroke-width="2"/>
              <text x="350" y="194" fill="#070b14" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">1/3</text>
              <text x="350" y="222" fill="#34d399" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">(0, 0)</text>

              <circle cx="510" cy="70" r="16" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
              <text x="510" y="74" fill="#070b14" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">1/3</text>
              <text x="510" y="44" fill="#38bdf8" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">(+1, 1)</text>

              <!-- Empty cell (-1, 0) -->
              <circle cx="190" cy="190" r="12" fill="rgba(251,113,133,0.2)" stroke="#fb7185" stroke-dasharray="3 3" stroke-width="2"/>
              <text x="190" y="222" fill="#fb7185" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">P(−1, 0) = 0 ≠ 1/9!</text>
            `;

            metrics.innerHTML = `
              <div class="metric-box">
                <span class="m-label">Means E(X₁), E(X₂)</span>
                <span class="m-val">0, 2/3</span>
                <span class="m-sub">E(X₁X₂) = E(X₁³) = 0</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Covariance Cov(X₁, X₂)</span>
                <span class="m-val" style="color:var(--accent-emerald)">0 − 0·(2/3) = 0</span>
                <span class="m-sub">Zero linear slope!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Independence Check</span>
                <span class="m-val" style="color:var(--accent-rose);font-size:15px;">P(−1,0)=0 ≠ 1/9</span>
                <span class="m-sub">Cov=0 does NOT imply independent!</span>
              </div>
            `;
          }
        }

        container.querySelectorAll("[data-cmode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-cmode]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            cmode = btn.dataset.cmode;
            render();
          });
        });

        render();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.6: Conditional Expectation E(Y|X) & Law of Total Variance (Slides 169–177)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m6",
      num: "4.6",
      title: "Conditional Expectation E(Y|X) & Law of Total Variance",
      slides: "Slides 169–177 / 462",
      section: "4.4 Conditional Expectation & Prediction",
      theoryTitle: "Iterated Expectation E[E(Y|X)] = E(Y) & Total Variance Decomposition",
      theoryLead:
        "Given X = x, the conditional expectation E(Y | X = x) is the mean of the conditional distribution f(y | x). Letting X vary turns E(Y | X) into a random variable satisfying two of the most powerful theorems in probability:",
      formulaLabel: "Slides 172–177: Theorem A (Iterated E) & Theorem B (Total Variance)",
      formulaTex:
        "E(Y) = E[E(Y \\mid X)] = \\frac{2}{3}, \\qquad \\text{Var}(Y) = \\text{Var}(E[Y \\mid X]) + E[\\text{Var}(Y \\mid X)] = \\frac{1}{72} + \\frac{1}{24} = \\frac{1}{18}",
      keyPoints: [
        "Slide 170–171 Triangle Example (f(x,y)=2 on 0 ≤ x ≤ y ≤ 1): Since Y | X=x ~ Uniform[x, 1], its conditional mean is the midpoint E(Y | X=x) = (1 + x)/2, and E(X | Y=y) = y/2.",
        "Slide 174 Law of Iterated Expectation: E[E(Y | X)] = ∫₀¹ ((1+x)/2) · 2(1−x) dx = ∫₀¹ (1 − x²) dx = 2/3 = E(Y)!",
        "Slide 175 Conditional Variance: Var(Y | X=x) = E[Y² | X=x] − (E[Y | X=x])² = (1+x+x²)/3 − (1+x)²/4 = (1−x)²/12.",
        "Slides 176–177 Theorem B (Law of Total Variance): Var(E[Y|X]) = 1/72 and E[Var(Y|X)] = 1/24 ⇒ Var(Y) = 1/72 + 1/24 = 4/72 = 1/18!"
      ],
      exampleTitle: "Interactive Conditional Regression E(Y | X=x) = (1+x)/2 Explorer",
      exampleText:
        "Scrub x ∈ (0, 1) on the Triangle support 0 ≤ x ≤ y ≤ 1 to inspect the conditional slice [x, 1], its midpoint E(Y | X=x) = (1+x)/2, and its conditional variance (1−x)²/12!",
      labTitle: "Conditional Expectation E(Y|X) & Law of Total Variance Lab",
      labSubtitle: "Slides 170–177: E(Y|X=x) = (1+x)/2, Var(Y|X=x) = (1−x)²/12 & 1/72 + 1/24 = 1/18",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const x = num("#ce-x");
        if (!isFinite(x)) return [];
        const eyx = (1 + x) / 2, vyx = Math.pow(1 - x, 2) / 12;
        return [
          { label: "Conditional mean", tex: String.raw`E(Y\mid X=x)=\frac{1+x}{2}=\frac{1+${x.toFixed(2)}}{2}=${eyx.toFixed(3)}` },
          { label: "Conditional variance", tex: String.raw`\mathrm{Var}(Y\mid X=x)=\frac{(1-x)^2}{12}=\frac{(1-${x.toFixed(2)})^2}{12}=${vyx.toFixed(4)}` },
          { label: "Law of total variance (Slide 177)", tex: String.raw`\mathrm{Var}(Y)=\mathrm{Var}(E[Y|X])+E[\mathrm{Var}(Y|X)]=\frac1{72}+\frac1{24}=\frac{4}{72}=\frac1{18}` }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Condition on X = x</span><span class="control-val" id="ce-x-v">x = 0.40</span></div>
              <input type="range" id="ce-x" min="0.05" max="0.95" step="0.05" value="0.40">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m6-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">E(Y | X = x) = (1+x)/2</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch4m6-eyx">0.700</span>
                <span class="m-sub">Midpoint of [x, 1]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Var(Y | X = x) = (1−x)²/12</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch4m6-vyx">0.0300</span>
                <span class="m-sub">Shrinks to 0 as x → 1</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Total Variance (Slide 177)</span>
                <span class="m-val" style="color:var(--accent-amber);font-size:15px;">1/72 + 1/24 = 1/18</span>
                <span class="m-sub">Var(E[Y|X]) + E[Var(Y|X)]</span>
              </div>
            </div>
          </div>
        `;

        const sx = container.querySelector("#ce-x");
        const svg = container.querySelector("#ch4m6-svg");

        function update() {
          const x = parseFloat(sx.value);
          const eyx = (1 + x) / 2;
          const vyx = Math.pow(1 - x, 2) / 12;
          const sdyx = Math.sqrt(vyx);

          container.querySelector("#ce-x-v").textContent = `x = ${x.toFixed(2)}`;
          container.querySelector("#ch4m6-eyx").textContent = eyx.toFixed(3);
          container.querySelector("#ch4m6-vyx").textContent = vyx.toFixed(4);

          const ox = 80, oy = 210, sz = 165;
          const px = ox + x * sz;
          const pyDiag = oy - x * sz;
          const pyTop = oy - sz;
          const pyMean = oy - eyx * sz;

          // Right side: Visual bar of Total Variance = 1/72 (25%) + 1/24 (75%) = 1/18
          svg.innerHTML = `
            <!-- Left: Triangle with Regression Line E(Y|X=x) = (1+x)/2 -->
            <text x="${ox + sz / 2}" y="24" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
              Regression Line E(Y | X=x) = (1+x)/2 (Slide 171)
            </text>
            <rect x="${ox}" y="${oy - sz}" width="${sz}" height="${sz}" fill="rgba(15,23,42,0.85)" stroke="#475569" stroke-width="1.5"/>
            <polygon points="${ox},${oy} ${ox},${oy - sz} ${ox + sz},${oy - sz}" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/>

            <!-- Regression line from (0, 0.5) to (1, 1) -->
            <line x1="${ox}" y1="${oy - 0.5 * sz}" x2="${ox + sz}" y2="${oy - sz}" stroke="#34d399" stroke-width="3" stroke-dasharray="5 3"/>

            <!-- Slice at X = x -->
            <line x1="${px}" y1="${pyDiag}" x2="${px}" y2="${pyTop}" stroke="#38bdf8" stroke-width="4"/>
            <!-- +/- 1 Conditional SD bracket -->
            <line x1="${px - 6}" y1="${oy - (eyx + sdyx) * sz}" x2="${px + 6}" y2="${oy - (eyx + sdyx) * sz}" stroke="#fbbf24" stroke-width="2.5"/>
            <line x1="${px - 6}" y1="${oy - (eyx - sdyx) * sz}" x2="${px + 6}" y2="${oy - (eyx - sdyx) * sz}" stroke="#fbbf24" stroke-width="2.5"/>
            <circle cx="${px}" cy="${pyMean}" r="6.5" fill="#34d399" stroke="#070b14" stroke-width="2"/>
            <text x="${px}" y="228" fill="#38bdf8" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">x=${x.toFixed(2)}</text>

            <!-- Right: Slide 176-177 Total Variance Decomposition -->
            <g transform="translate(320, 40)">
              <text x="170" y="0" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
                Theorem B: Law of Total Variance (Slides 176–177)
              </text>
              <rect x="10" y="25" width="320" height="44" rx="8" fill="rgba(15,23,42,0.8)" stroke="rgba(148,163,184,0.3)"/>
              <rect x="10" y="25" width="80" height="44" rx="8" fill="#34d399"/>
              <rect x="90" y="25" width="240" height="44" rx="8" fill="#38bdf8"/>
              <text x="50" y="51" fill="#070b14" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">1/72 (25%)</text>
              <text x="210" y="51" fill="#070b14" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">E[Var(Y|X)] = 1/24 (75%)</text>

              <rect x="10" y="88" width="320" height="80" rx="10" fill="rgba(21,32,59,0.65)" stroke="rgba(148,163,184,0.2)"/>
              <text x="24" y="114" fill="#34d399" font-family="JetBrains Mono" font-size="11.5">• Var(E[Y|X]) = ∫₀¹ ((1+x)/2 − 2/3)² 2(1−x)dx = 1/72</text>
              <text x="24" y="136" fill="#38bdf8" font-family="JetBrains Mono" font-size="11.5">• E[Var(Y|X)] = ∫₀¹ ((1−x)²/12) 2(1−x)dx = 1/24</text>
              <text x="24" y="158" fill="#fbbf24" font-family="JetBrains Mono" font-size="12" font-weight="700">• Sum = 1/72 + 3/72 = 4/72 = 1/18 = Var(Y) ✓</text>
            </g>
          `;
        }

        sx.addEventListener("input", update);
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.7: Moment-Generating Function M(t) = E(e^{tX}) (Slides 178–184)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m7",
      num: "4.7",
      title: "Moment-Generating Function M(t) = E(eᵗˣ) & Sums of RVs",
      slides: "Slides 178–184 / 462",
      section: "4.5 Moment-Generating Function",
      theoryTitle: "Extracting Moments via Derivatives at t = 0 & Multiplying MGFs",
      theoryLead:
        "The Moment-Generating Function M(t) = E(eᵗˣ) = 1 + tE(X) + (t²/2!)E(X²) + ... encodes ALL moments of X as derivatives at t = 0: M⁽ʳ⁾(0) = E(Xʳ)! Even better, for independent X and Y, M_{X+Y}(t) = M_X(t)M_Y(t)!",
      formulaLabel: "Slides 180–183: M⁽ʳ⁾(0) = E(Xʳ) & MGF of Exp(1/2), Poisson & Normal",
      formulaTex:
        "M^{(r)}(0) = E(X^r), \\qquad M_X(t) = \\frac{1}{1-2t} \\;(t < 1/2) \\implies M'(0)=2,\\; M''(0)=8",
      keyPoints: [
        "Uniqueness (Property A, Slide 178): If M(t) exists in an open interval around t = 0, it uniquely determines the probability distribution!",
        "Slide 181 Example (f(x) = ½ e⁻ˣ/²): M(t) = 1/(1−2t) for t < 1/2. Differentiating gives M'(t) = 2/(1−2t)² ⇒ M'(0) = 2 = μ, and M''(t) = 8/(1−2t)³ ⇒ M''(0) = 8 = E(X²)!",
        "Properties C & D (Slide 182): M_{a+bX}(t) = eᵃᵗ M_X(bt), and for independent X, Y: M_{X+Y}(t) = M_X(t) M_Y(t).",
        "Slide 183 Sums via MGFs: Po(λ) + Po(μ) ~ Po(λ+μ) since e^{\\lambda(e^t-1)} e^{\\mu(e^t-1)} = e^{(\\lambda+\\mu)(e^t-1)}; and N(μ,σ²) + N(ν,τ²) ~ N(μ+ν, σ²+τ²)!"
      ],
      exampleTitle: "Interactive MGF Curve M(t) = 1/(1−2t) & Derivative Tangent Explorer (Slide 181)",
      exampleText:
        "Scrub t ∈ (−0.8, +0.42) on Slide 181's MGF M(t) = 1/(1−2t) to inspect M(t), its slope M'(t) (which equals μ = 2 at t = 0!), and its curvature M''(t) (which equals E[X²] = 8 at t = 0!).",
      labTitle: "Moment-Generating Function M(t) = 1/(1−2t) Derivative Lab",
      labSubtitle: "Slides 178–184: M(0)=1, Slope M'(0) = E(X) = 2, Curvature M''(0) = E(X²) = 8",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const f = (v, d) => (v < 0 ? "(" + v.toFixed(d) + ")" : v.toFixed(d));
        const t = num("#mgf-t");
        if (!isFinite(t)) return [];
        const d = 1 - 2 * t;
        if (d <= 0) return [{ label: "Outside the domain", tex: String.raw`t\ge \tfrac12:\ M(t)\ \text{does not exist}` }];
        const m = 1 / d, m1 = 2 / (d * d), m2 = 8 / (d * d * d);
        return [
          { label: "MGF", tex: String.raw`M(t)=\frac{1}{1-2t}=\frac{1}{1-2(${f(t, 2)})}=\frac{1}{${d.toFixed(2)}}=${m.toFixed(3)}` },
          { label: "First derivative", tex: String.raw`M'(t)=\frac{2}{(1-2t)^2}=\frac{2}{${d.toFixed(2)}^2}=${m1.toFixed(3)}` },
          { label: "Second derivative", tex: String.raw`M''(t)=\frac{8}{(1-2t)^3}=\frac{8}{${d.toFixed(2)}^3}=${m2.toFixed(3)}` },
          { label: "Moments at t = 0", tex: String.raw`M(0)=1,\quad E(X)=M'(0)=2,\quad E(X^2)=M''(0)=8` }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Scrub Parameter t (Domain t &lt; 0.5)</span><span class="control-val" id="mgf-t-v">t = 0.00 (Origin!)</span></div>
              <input type="range" id="mgf-t" min="-0.80" max="0.38" step="0.02" value="0.00">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Quick Presets</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="mgf-zero">🎯 Evaluate at t = 0 (M=1, M'=2, M''=8)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m7-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">M(t) = 1 / (1 − 2t)</span>
                <span class="m-val" id="ch4m7-m">1.000</span>
                <span class="m-sub">At t=0: M(0) = E(X⁰) = 1</span>
              </div>
              <div class="metric-box">
                <span class="m-label">1st Derivative M'(t)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch4m7-m1">2.000</span>
                <span class="m-sub">At t=0: M'(0) = E(X) = 2</span>
              </div>
              <div class="metric-box">
                <span class="m-label">2nd Derivative M''(t)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch4m7-m2">8.000</span>
                <span class="m-sub">At t=0: M''(0) = E(X²) = 8</span>
              </div>
            </div>
          </div>
        `;

        const st = container.querySelector("#mgf-t");
        const svg = container.querySelector("#ch4m7-svg");

        function update() {
          const t = parseFloat(st.value);
          const denom = 1 - 2 * t;
          const m = 1 / denom;
          const m1 = 2 / (denom * denom);
          const m2 = 8 / (denom * denom * denom);

          container.querySelector("#mgf-t-v").textContent =
            Math.abs(t) < 0.005 ? "t = 0.00 (Origin → Moments!)" : `t = ${t.toFixed(2)}`;
          container.querySelector("#ch4m7-m").textContent = m.toFixed(3);
          container.querySelector("#ch4m7-m1").textContent = m1.toFixed(3);
          container.querySelector("#ch4m7-m2").textContent = m2.toFixed(3);

          const xMap = (tv) => 380 + tv * 320;
          const yMap = (mv) => 205 - (mv / 4.5) * 160;

          let path = "";
          for (let tv = -0.85; tv <= 0.39; tv += 0.02) {
            const mv = 1 / (1 - 2 * tv);
            path += (tv === -0.85 ? "M" : "L") + `${xMap(tv).toFixed(1)},${yMap(mv).toFixed(1)} `;
          }

          const px = xMap(t);
          const py = yMap(m);
          // Tangent line segment [t - 0.25, t + 0.2]
          const tL = t - 0.22, tR = Math.min(0.42, t + 0.18);
          const yL = m + m1 * (tL - t);
          const yR = m + m1 * (tR - t);

          const asymX = xMap(0.5);

          svg.innerHTML = `
            <text x="350" y="24" fill="#f8fafc" font-size="12.5" font-weight="700" text-anchor="middle">
              Slide 181 MGF M(t) = 1/(1 − 2t) with Vertical Asymptote at t = 1/2
            </text>
            <line x1="65" y1="205" x2="640" y2="205" stroke="#475569" stroke-width="1.5"/>
            <line x1="${xMap(0)}" y1="35" x2="${xMap(0)}" y2="205" stroke="rgba(148,163,184,0.35)" stroke-width="1.5"/>
            <line x1="${asymX}" y1="35" x2="${asymX}" y2="205" stroke="#fb7185" stroke-width="2" stroke-dasharray="5 4"/>
            <text x="${asymX - 8}" y="52" fill="#fb7185" font-family="JetBrains Mono" font-size="11" text-anchor="end">Asymptote t = 0.5</text>

            <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <!-- Tangent Line -->
            <line x1="${xMap(tL)}" y1="${yMap(yL)}" x2="${xMap(tR)}" y2="${yMap(yR)}" stroke="#34d399" stroke-width="2.5" stroke-dasharray="4 3"/>
            <circle cx="${px}" cy="${py}" r="6.5" fill="#34d399" stroke="#070b14" stroke-width="2"/>

            <text x="${xMap(0)}" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">t = 0</text>
            <text x="${px}" y="${py - 12}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">Slope M'(${t.toFixed(2)}) = ${m1.toFixed(2)}</text>
          `;
        }

        st.addEventListener("input", update);
        container.querySelector("#mgf-zero").addEventListener("click", () => {
          st.value = 0;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 4.8: The Delta Method (1st & 2nd Order Taylor Approximations — Slides 185–187)
    // ------------------------------------------------------------------------
    {
      id: "ch4-m8",
      num: "4.8",
      title: "The Delta Method: Taylor Approximations for E[g(X)] & Var(g(X))",
      slides: "Slides 185–187 / 462",
      section: "4.6 Approximate Methods (Delta Method)",
      theoryTitle: "1st & 2nd Order Taylor Expansion Around μ_X (Slide 187 Y = √X)",
      theoryLead:
        "When Y = g(X) is a nonlinear function of X, we approximate E(Y) and Var(Y) by expanding g(X) in a Taylor series around μ_X = E(X)! A 1st-order tangent line gives Var(Y) ≈ (g'(μ_X))² Var(X), while a 2nd-order parabola corrects E(Y) for curvature ½ σ_X² g''(μ_X)!",
      formulaLabel: "Slides 186–187 Delta Method & Y = √X on X ~ U[0, 1]",
      formulaTex:
        "E(Y) \\approx g(\\mu_X) + \\frac{1}{2}\\sigma_X^2 g''(\\mu_X) = 0.678 \\;(\\text{Exact } 0.667), \\qquad \\text{Var}(Y) \\approx (g'(\\mu_X))^2 \\sigma_X^2 = 0.042",
      keyPoints: [
        "1st-Order Delta Method (Slide 185–186): Y ≈ g(μ_X) + (X − μ_X)g'(μ_X) ⇒ E(Y) ≈ g(μ_X) and Var(Y) ≈ (g'(μ_X))² Var(X).",
        "2nd-Order Mean Correction (Slide 186): Adding ½ (X − μ_X)² g''(μ_X) gives E(Y) ≈ g(μ_X) + ½ σ_X² g''(μ_X).",
        "Slide 187 Example (X ~ U[0, 1], Y = √X): Exact E(Y) = ∫₀¹ √x dx = 2/3 = 0.667 and Exact Var(Y) = 1/2 − (2/3)² = 1/18 = 0.0556.",
        "Slide 187 Delta Approximation (μ_X = 1/2, σ_X² = 1/12): 1st-order E(Y) ≈ √0.5 = 0.707; 2nd-order E(Y) ≈ √0.5 + ½(1/12)(−√2 / 2) = 0.678! And Var(Y) ≈ (1/2)(1/12) = 0.042."
      ],
      exampleTitle: "Interactive Taylor Tangent & Quadratic Curvature Explorer (Slide 187)",
      exampleText:
        "Inspect g(x) = √x around the expansion point μ_X = 0.50 (or scrub the expansion point x₀!) to see the 1st-order tangent line and 2nd-order parabola hugging √x.",
      labTitle: "Delta Method: 1st & 2nd Order Taylor Approximation Lab",
      labSubtitle: "Slides 185–187: Y = √X with X ~ U[0, 1] (Exact 0.667 vs. 2nd-Order 0.678)",
      liveCalc(container) {
        const num = (id) => { const e = container.querySelector(id); return e ? parseFloat(e.value) : NaN; };
        const f = (v, d) => (v < 0 ? "(" + v.toFixed(d) + ")" : v.toFixed(d));
        const x0 = num("#dm-x");
        if (!isFinite(x0) || x0 <= 0) return [];
        const g0 = Math.sqrt(x0), gp = 0.5 / Math.sqrt(x0), gpp = -0.25 / Math.pow(x0, 1.5);
        const mu = 0.5, s2 = 1 / 12;
        const gm = Math.sqrt(mu), gpm = 0.5 / Math.sqrt(mu), gppm = -0.25 / Math.pow(mu, 1.5);
        const e2 = gm + 0.5 * s2 * gppm, v1 = gpm * gpm * s2;
        return [
          { label: "Taylor ingredients at x₀ (chart curves)", tex: String.raw`g(x_0)=\sqrt{${x0.toFixed(2)}}=${g0.toFixed(4)},\ \ g'(x_0)=\frac{1}{2\sqrt{x_0}}=${gp.toFixed(4)},\ \ g''(x_0)=-\frac{1}{4x_0^{3/2}}=${f(gpp, 4)}` },
          { label: "1st-order mean at μ_X = 0.5", tex: String.raw`E(Y)\approx g(\mu_X)=\sqrt{0.5}=${gm.toFixed(4)}` },
          { label: "2nd-order mean", tex: String.raw`E(Y)\approx g(\mu_X)+\tfrac12\sigma_X^2g''(\mu_X)=${gm.toFixed(4)}+\tfrac12\cdot\tfrac1{12}\cdot(${gppm.toFixed(4)})=${e2.toFixed(4)}` },
          { label: "1st-order variance", tex: String.raw`\mathrm{Var}(Y)\approx (g'(\mu_X))^2\sigma_X^2=${gpm.toFixed(4)}^2\cdot\tfrac1{12}=${v1.toFixed(4)}` },
          { label: "Exact values", tex: String.raw`E(\sqrt X)=\int_0^1\sqrt x\,dx=\tfrac23=0.667,\quad \mathrm{Var}=\tfrac12-\left(\tfrac23\right)^2=\tfrac1{18}=0.056` }
        ];
      },
      
renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Expansion Point (x₀)</span><span class="control-val" id="dm-x-v">x₀ = 0.50 (= μ_X)</span></div>
              <input type="range" id="dm-x" min="0.15" max="0.90" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Taylor Approximations Shown</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="dm-reset">🎯 Reset x₀ = μ_X = 0.50 (Slide 187)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch4m8-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exact E(√X) &amp; Var(√X)</span>
                <span class="m-val" style="color:var(--accent-cyan);font-size:15px;">E = 0.667 | Var = 0.056</span>
                <span class="m-sub">∫₀¹ √x dx = 2/3, Var = 1/18</span>
              </div>
              <div class="metric-box">
                <span class="m-label">1st-Order E(Y) ≈ g(μ_X)</span>
                <span class="m-val" style="color:var(--accent-amber)">0.7071</span>
                <span class="m-sub">Overestimates concave √X!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">2nd-Order E(Y) (Slide 187)</span>
                <span class="m-val" style="color:var(--accent-emerald)">0.6777 (≈ 0.678)</span>
                <span class="m-sub">g(μ_X) + ½ σ_X² g''(μ_X)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">1st-Order Var(Y) (Slide 187)</span>
                <span class="m-val" style="color:var(--accent-violet)">0.0417 (≈ 0.042)</span>
                <span class="m-sub">(g'(0.5))² · (1/12) = 1/24</span>
              </div>
            </div>
          </div>
        `;

        const sx = container.querySelector("#dm-x");
        const svg = container.querySelector("#ch4m8-svg");

        function update() {
          const x0 = parseFloat(sx.value);
          container.querySelector("#dm-x-v").textContent =
            Math.abs(x0 - 0.5) < 0.01 ? "x₀ = 0.50 (= μ_X)" : `x₀ = ${x0.toFixed(2)}`;

          const g0 = Math.sqrt(x0);
          const gp = 0.5 / Math.sqrt(x0);
          const gpp = -0.25 / Math.pow(x0, 1.5);

          const xMap = (x) => 75 + x * 555;
          const yMap = (y) => 205 - (y / 1.25) * 160;

          let exactPath = "";
          let t1Path = "";
          let t2Path = "";

          for (let x = 0.02; x <= 1.0; x += 0.02) {
            const yEx = Math.sqrt(x);
            const yT1 = g0 + (x - x0) * gp;
            const yT2 = yT1 + 0.5 * Math.pow(x - x0, 2) * gpp;
            const cmd = x === 0.02 ? "M" : "L";
            exactPath += `${cmd}${xMap(x).toFixed(1)},${yMap(yEx).toFixed(1)} `;
            t1Path += `${cmd}${xMap(x).toFixed(1)},${yMap(yT1).toFixed(1)} `;
            t2Path += `${cmd}${xMap(x).toFixed(1)},${yMap(yT2).toFixed(1)} `;
          }

          svg.innerHTML = `
            <text x="80" y="26" fill="#38bdf8" font-size="12" font-weight="700">─── Exact g(x) = √x</text>
            <text x="255" y="26" fill="#fbbf24" font-size="12" font-weight="700">- - - 1st-Order Tangent</text>
            <text x="465" y="26" fill="#34d399" font-size="12" font-weight="700">─── 2nd-Order Taylor Parabola</text>

            <line x1="75" y1="205" x2="640" y2="205" stroke="#475569" stroke-width="1.5"/>
            <line x1="75" y1="40" x2="75" y2="205" stroke="#475569" stroke-width="1.5"/>

            <path d="${exactPath}" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
            <path d="${t1Path}" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4"/>
            <path d="${t2Path}" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="3 3"/>

            <line x1="${xMap(x0)}" y1="40" x2="${xMap(x0)}" y2="205" stroke="rgba(255,255,255,0.3)" stroke-dasharray="3 3"/>
            <circle cx="${xMap(x0)}" cy="${yMap(g0)}" r="6.5" fill="#fff" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="${xMap(x0)}" y="224" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">x₀ = ${x0.toFixed(2)}</text>
          `;
        }

        sx.addEventListener("input", update);
        container.querySelector("#dm-reset").addEventListener("click", () => {
          sx.value = 0.5;
          update();
        });

        update();
      }
    }
  ]
};
