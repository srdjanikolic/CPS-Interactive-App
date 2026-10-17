// ============================================================================
// CHAPTER 2: RANDOM VARIABLES (Slides 49–98 / 462 • PDF Pages 1–50)
// ============================================================================

window.CHAPTER_2 = {
  id: "ch2",
  badge: "Ch 2",
  title: "Chapter 2: Random Variables",
  subtitle: "Slides 49–98 • Discrete & Continuous Distributions, Quantiles & Transformations",
  pdfFile: "SlidesCourse2026-2027Chapter2.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 2.1: Discrete Random Variables, PMF & Staircase CDF (Slides 50–57)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m1",
      num: "2.1",
      title: "Discrete Random Variables: PMF p(x) & Step CDF F(x)",
      slides: "Slides 50–57 / 462",
      section: "2.1 Discrete Random Variables",
      theoryTitle: "Mapping Outcomes ω ∈ Ω to Real Numbers X : Ω → ℝ",
      theoryLead:
        "A random variable X assigns a numeric value to each outcome ω ∈ Ω. For a discrete random variable, the probability mass function (PMF) p(xᵢ) = P(X = xᵢ) gives point probabilities, while the cumulative distribution function (CDF) F(x) = P(X ≤ x) accumulates them into a right-continuous step function.",
      formulaLabel: "Slide 52–56 PMF & Cumulative Distribution Function",
      formulaTex:
        "p(x_i) = P(X = x_i) \\ge 0, \\quad \\sum_i p(x_i) = 1, \\quad F(x) = P(X \\le x) = \\sum_{x_i \\le x} p(x_i)",
      keyPoints: [
        "Slide 50 Coin Game: Pay 1€, toss a coin once; win 5€ on Head, 0€ on Tail ⇒ X : Ω → ℝ.",
        "Slide 53–56 Two-Coin Heads Y ∈ {0, 1, 2}: P(Y=0) = 1/4, P(Y=1) = 1/2, P(Y=2) = 1/4.",
        "Slide 55 CDF Properties: Non-decreasing, F(−∞)=0, F(+∞)=1, right-continuous staircase, and P(a < Y ≤ b) = F(b) − F(a).",
        "Slide 57 Independence: Discrete RVs X and Y are independent iff P(X=xᵢ, Y=yⱼ) = P(X=xᵢ)P(Y=yⱼ) for all i, j."
      ],
      exampleTitle: "Interactive PMF Spikes & Right-Continuous CDF Staircase",
      exampleText:
        "Scrub the value y across [−0.5, 2.5] to watch the PMF spikes p(yᵢ) accumulate into the staircase CDF F(y) = P(Y ≤ y) from Slides 53–56!",
      labTitle: "PMF Spikes & Staircase CDF Synchronizer",
      labSubtitle: "Slides 53–56: Two Balanced Coins Y ∈ {0, 1, 2}",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const y = parseFloat(g("#ch2m1-y"));
        const p = parseFloat(g("#ch2m1-p"));
        if (![y, p].every(isFinite)) return [];
        const q = 1 - p;
        const pmf = [q * q, 2 * p * q, p * p];
        const f2 = (v) => v.toFixed(2);
        let fVal = 0;
        const inc = [];
        [0, 1, 2].forEach((k) => {
          if (k <= y) {
            fVal += pmf[k];
            inc.push(k);
          }
        });
        return [
          {
            label: "PMF of Y = number of Heads in 2 tosses",
            tex: String.raw`p(0)=(1-p)^2=(1-${f2(p)})^2=${f2(pmf[0])},\quad p(1)=2p(1-p)=2(${f2(p)})(${f2(q)})=${f2(pmf[1])},\quad p(2)=p^2=${f2(pmf[2])}`
          },
          {
            label: "Normalisation check",
            tex: String.raw`\sum_i p(y_i)=${f2(pmf[0])}+${f2(pmf[1])}+${f2(pmf[2])}=${f2(pmf[0] + pmf[1] + pmf[2])}`
          },
          {
            label: "Staircase CDF at the scrubbed y",
            tex: String.raw`F(y)=\sum_{y_i\le y}p(y_i)\;\Rightarrow\;F(${f2(y)})=${
              inc.length ? inc.map((k) => f2(pmf[k])).join("+") : "0"
            }=${fVal.toFixed(3)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Scrub Threshold y for F(y) = P(Y ≤ y)</span>
                <span class="control-val" id="ch2m1-y-val">y = 1.20</span>
              </div>
              <input type="range" id="ch2m1-y" min="-0.5" max="2.5" step="0.05" value="1.20">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Coin Bias P(Head)</span>
                <span class="control-val" id="ch2m1-p-val">p = 0.50 (Balanced)</span>
              </div>
              <input type="range" id="ch2m1-p" min="0.1" max="0.9" step="0.05" value="0.50">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch2m1-svg" viewBox="0 0 700 265"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">PMF Values p(0), p(1), p(2)</span>
                <span class="m-val" id="ch2m1-pmf" style="font-size:14px;">0.25, 0.50, 0.25</span>
                <span class="m-sub">Sum Σ p(yᵢ) = 1.00</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Cumulative F(y) = P(Y ≤ y)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m1-cdf">0.75</span>
                <span class="m-sub" id="ch2m1-inc">Includes yᵢ ∈ {0, 1}</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Right-Continuity</span>
                <span class="m-val" style="color:var(--accent-amber);font-size:15px;">F(y⁺) = F(y)</span>
                <span class="m-sub">Closed circle ● at left of step</span>
              </div>
            </div>
          </div>
        `;

        const ySlider = container.querySelector("#ch2m1-y");
        const pSlider = container.querySelector("#ch2m1-p");
        const svg = container.querySelector("#ch2m1-svg");

        function update() {
          const y = parseFloat(ySlider.value);
          const p = parseFloat(pSlider.value);
          const q = 1 - p;
          const pmf = [q * q, 2 * p * q, p * p];

          container.querySelector("#ch2m1-y-val").textContent = `y = ${y.toFixed(2)}`;
          container.querySelector("#ch2m1-p-val").textContent = `p = ${p.toFixed(2)}`;
          container.querySelector("#ch2m1-pmf").textContent = pmf.map((v) => v.toFixed(2)).join(", ");

          let fVal = 0;
          const inc = [];
          [0, 1, 2].forEach((k) => {
            if (k <= y) {
              fVal += pmf[k];
              inc.push(k);
            }
          });

          container.querySelector("#ch2m1-cdf").textContent = fVal.toFixed(3);
          container.querySelector("#ch2m1-inc").textContent =
            inc.length > 0 ? `Sum over yᵢ ∈ {${inc.join(", ")}}` : "No outcomes ≤ y yet";

          const xMapL = (v) => 60 + ((v + 0.6) / 3.2) * 250;
          const xMapR = (v) => 390 + ((v + 0.6) / 3.2) * 260;
          const yMap = (prob) => 215 - prob * 155;

          // Left graph: PMF spikes (Slide 54); Right graph: Staircase CDF (Slide 56)
          let html = `
            <text x="185" y="26" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">PMF Graph p(y) (Slide 54)</text>
            <line x1="50" y1="215" x2="320" y2="215" stroke="#475569" stroke-width="1.5"/>
            <line x1="60" y1="45" x2="60" y2="215" stroke="#475569" stroke-width="1.5"/>

            <text x="520" y="26" fill="#34d399" font-size="12.5" font-weight="700" text-anchor="middle">Staircase CDF F(y) (Slide 56)</text>
            <line x1="380" y1="215" x2="665" y2="215" stroke="#475569" stroke-width="1.5"/>
            <line x1="390" y1="45" x2="390" y2="215" stroke="#475569" stroke-width="1.5"/>
          `;

          [0, 1, 2].forEach((k) => {
            const lx = xMapL(k);
            const ly = yMap(pmf[k]);
            const active = k <= y;
            html += `
              <line x1="${lx}" y1="215" x2="${lx}" y2="${ly}" stroke="${active ? "#34d399" : "#38bdf8"}" stroke-width="4"/>
              <circle cx="${lx}" cy="${ly}" r="6" fill="${active ? "#34d399" : "#38bdf8"}"/>
              <text x="${lx}" y="234" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">${k}</text>
              <text x="${lx}" y="${ly - 9}" fill="#f8fafc" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${pmf[k].toFixed(2)}</text>
            `;
          });

          // Scrubber line on PMF
          const scrubLX = xMapL(y);
          html += `<line x1="${scrubLX}" y1="48" x2="${scrubLX}" y2="215" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 3"/>`;

          // CDF steps: [-0.6, 0), [0, 1), [1, 2), [2, 2.6]
          const c0 = pmf[0];
          const c1 = pmf[0] + pmf[1];
          const steps = [
            { x1: -0.5, x2: 0, v: 0 },
            { x1: 0, x2: 1, v: c0 },
            { x1: 1, x2: 2, v: c1 },
            { x1: 2, x2: 2.5, v: 1.0 }
          ];

          steps.forEach((st, i) => {
            const sx1 = xMapR(st.x1);
            const sx2 = xMapR(st.x2);
            const sy = yMap(st.v);
            html += `<line x1="${sx1}" y1="${sy}" x2="${sx2}" y2="${sy}" stroke="#34d399" stroke-width="3"/>`;
            if (i > 0) {
              const prevY = yMap(steps[i - 1].v);
              html += `
                <line x1="${sx1}" y1="${prevY}" x2="${sx1}" y2="${sy}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="3 3"/>
                <circle cx="${sx1}" cy="${sy}" r="4.5" fill="#34d399"/>
                <circle cx="${sx1}" cy="${prevY}" r="4.5" fill="#070b14" stroke="#34d399" stroke-width="2"/>
              `;
            }
          });

          [0, 1, 2].forEach((k) => {
            html += `<text x="${xMapR(k)}" y="234" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">${k}</text>`;
          });

          // Current point on CDF
          const scrubRX = xMapR(y);
          const scrubRY = yMap(fVal);
          html += `
            <line x1="${scrubRX}" y1="48" x2="${scrubRX}" y2="215" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 3"/>
            <circle cx="${scrubRX}" cy="${scrubRY}" r="7" fill="#fbbf24" stroke="#070b14" stroke-width="2"/>
            <text x="${scrubRX}" y="${scrubRY - 12}" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">F(${y.toFixed(1)})=${fVal.toFixed(2)}</text>
          `;

          svg.innerHTML = html;
        }

        ySlider.addEventListener("input", update);
        pSlider.addEventListener("input", update);
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.2: Bernoulli & Binomial Distribution (Slides 58–62)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m2",
      num: "2.2",
      title: "Bernoulli Process & Binomial Distribution B(n, p)",
      slides: "Slides 58–62 / 462",
      section: "2.1.1–2.1.2 Binomial Distribution",
      theoryTitle: "Counting Successes in n Independent Bernoulli Trials",
      theoryLead:
        "A single Bernoulli trial has outcomes Success (p) and Failure (q = 1 − p). Repeating n independent and identical trials forms a Bernoulli process where the total number of successes X follows B(n, p).",
      formulaLabel: "Binomial PMF & Slide 62 Example (4 Children Born on Monday)",
      formulaTex:
        "p(k) = \\binom{n}{k} p^k (1-p)^{n-k}, \\qquad P(X=2) = \\binom{4}{2}(0.2)^2(0.8)^2 = 0.1536",
      keyPoints: [
        "Bernoulli RV (Slide 58): p(x) = pˣ(1−p)¹⁻ˣ for x ∈ {0, 1}.",
        "Why C(n, k)? Each specific sequence with k successes and n−k failures has probability pᵏ(1−p)ⁿ⁻ᵏ, and there are C(n, k) such sequences (Slides 60–61).",
        "Slide 62 Example: Family with n=4 children, P(born on Monday) = p = 0.2 ⇒ X ~ B(4, 0.2) and P(X=2) = 6 × 0.04 × 0.64 = 0.1536.",
        "Additivity Property (Slide 62): If Xᵢ ~ B(nᵢ, p) are independent with the SAME p, then ∑ Xᵢ ~ B(∑ nᵢ, p)."
      ],
      exampleTitle: "Interactive Binomial Distribution & Slide 62 Preset",
      exampleText:
        "Scrub n, p, and target k — or click the Slide 62 Preset (n=4, p=0.2, k=2) to verify P(X=2) = 0.1536!",
      labTitle: "Binomial Distribution B(n, p) Interactive Lab",
      labSubtitle: "Slides 58–62: Bernoulli Process & Monday Births Example",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const n = parseInt(g("#b-n"), 10);
        const p = parseFloat(g("#b-p"));
        let k = parseInt(g("#b-k"), 10);
        if (![n, p, k].every(isFinite)) return [];
        if (k > n) k = n;
        const choose = (nn, kk) => {
          if (kk < 0 || kk > nn) return 0;
          let r = 1;
          for (let i = 1; i <= kk; i++) r = (r * (nn - i + 1)) / i;
          return Math.round(r);
        };
        let pk = 0;
        let cdf = 0;
        for (let i = 0; i <= n; i++) {
          const v = choose(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
          if (i === k) pk = v;
          if (i <= k) cdf += v;
        }
        const c = choose(n, k);
        return [
          {
            label: "Binomial coefficient",
            tex: String.raw`\binom{n}{k}=\frac{n!}{k!(n-k)!}=\binom{${n}}{${k}}=${c.toLocaleString("en-US")}`
          },
          {
            label: "Exact probability P(X = k)",
            tex: String.raw`P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}=${c.toLocaleString("en-US")}\cdot(${p.toFixed(2)})^{${k}}\cdot(${(1 - p).toFixed(2)})^{${n - k}}=${pk.toFixed(4)}`
          },
          {
            label: "Cumulative probability",
            tex: String.raw`P(X\le k)=\sum_{i=0}^{${k}}\binom{${n}}{i}(${p.toFixed(2)})^i(${(1 - p).toFixed(2)})^{${n}-i}=${cdf.toFixed(4)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Trials (n)</span><span class="control-val" id="b-n-v">4</span></div>
              <input type="range" id="b-n" min="1" max="25" step="1" value="4">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Success Prob (p)</span><span class="control-val" id="b-p-v">0.20</span></div>
              <input type="range" id="b-p" min="0.05" max="0.95" step="0.05" value="0.20">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Highlight k Successes</span><span class="control-val" id="b-k-v">k = 2</span></div>
              <input type="range" id="b-k" min="0" max="25" step="1" value="2">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch2m2-mon">👶 Load Slide 62 Example: B(4, 0.2) at k = 2 → P(X=2) = 0.1536</button>
              <button class="btn-action" id="ch2m2-sym">⚖️ Symmetric Bell B(20, 0.5)</button>
            </div>
            <svg class="svg-stage" id="ch2m2-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Combinations C(n, k)</span>
                <span class="m-val" id="ch2m2-comb">6 paths</span>
                <span class="m-sub">Distinct S/F sequences</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Exact P(X = k)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m2-pk">0.1536</span>
                <span class="m-sub">C(n,k) pᵏ (1−p)ⁿ⁻ᵏ</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Cumulative P(X ≤ k)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m2-cdf">0.9728</span>
                <span class="m-sub">F(k) = ∑_{i≤k} p(i)</span>
              </div>
            </div>
          </div>
        `;

        const sn = container.querySelector("#b-n");
        const sp = container.querySelector("#b-p");
        const sk = container.querySelector("#b-k");
        const svg = container.querySelector("#ch2m2-svg");

        function choose(n, k) {
          if (k < 0 || k > n) return 0;
          let r = 1;
          for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i;
          return Math.round(r);
        }

        function update() {
          const n = parseInt(sn.value, 10);
          const p = parseFloat(sp.value);
          sk.max = n;
          let k = parseInt(sk.value, 10);
          if (k > n) {
            k = n;
            sk.value = k;
          }

          container.querySelector("#b-n-v").textContent = n;
          container.querySelector("#b-p-v").textContent = p.toFixed(2);
          container.querySelector("#b-k-v").textContent = `k = ${k}`;

          const probs = [];
          let maxP = 0;
          let cdf = 0;
          for (let i = 0; i <= n; i++) {
            const val = choose(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
            probs.push(val);
            if (val > maxP) maxP = val;
            if (i <= k) cdf += val;
          }

          container.querySelector("#ch2m2-comb").textContent = `${choose(n, k).toLocaleString()} paths`;
          container.querySelector("#ch2m2-pk").textContent = probs[k].toFixed(4);
          container.querySelector("#ch2m2-cdf").textContent = cdf.toFixed(4);

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          const lStepX = (lxR - lxL - 20) / (n + 1);
          const barW = Math.min(22, Math.max(5, lStepX - 2));

          let html = `
            <!-- Left Chart: PMF -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11.5" font-weight="700" text-anchor="middle">PMF P(X = k) — Binomial B(${n}, ${p.toFixed(2)})</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>

            <!-- Right Chart: Staircase CDF -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11.5" font-weight="700" text-anchor="middle">Staircase CDF F(k) = P(X ≤ k)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
          `;

          // Draw PMF bars
          for (let i = 0; i <= n; i++) {
            const x = lxL + 10 + i * lStepX;
            const h = (probs[i] / Math.max(maxP, 0.01)) * 145;
            const y = lyB - h;
            const isSel = i === k;
            html += `
              <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="2"
                fill="${isSel ? "#34d399" : "rgba(56,189,248,0.65)"}"
                stroke="${isSel ? "#fff" : "none"}" stroke-width="1.5"/>
            `;
            if (n <= 12 || i % (n > 18 ? 4 : 2) === 0 || isSel) {
              html += `<text x="${x + barW / 2}" y="222" fill="${isSel ? "#34d399" : "#94a3b8"}" font-family="JetBrains Mono" font-size="9" font-weight="${isSel ? "800" : "400"}" text-anchor="middle">${i}</text>`;
            }
            if (isSel) {
              html += `<text x="${x + barW / 2}" y="${Math.max(38, y - 6)}" fill="#34d399" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">${probs[i].toFixed(3)}</text>`;
            }
          }

          // Draw Staircase CDF
          const rStepX = (rxR - rxL - 25) / (n + 1);
          let cum = 0;
          let prevY = ryB;

          // Before x = 0
          html += `<line x1="${rxL}" y1="${ryB}" x2="${rxL + 12}" y2="${ryB}" stroke="#34d399" stroke-width="2.5"/>`;

          for (let i = 0; i <= n; i++) {
            cum += probs[i];
            const sx1 = rxL + 12 + i * rStepX;
            const sx2 = i === n ? rxR : rxL + 12 + (i + 1) * rStepX;
            const sy = ryB - Math.min(1, cum) * rH;

            html += `
              <line x1="${sx1}" y1="${prevY}" x2="${sx1}" y2="${sy}" stroke="rgba(148,163,184,0.3)" stroke-dasharray="2 2"/>
              <circle cx="${sx1}" cy="${sy}" r="3" fill="#34d399"/>
              <line x1="${sx1}" y1="${sy}" x2="${sx2}" y2="${sy}" stroke="#34d399" stroke-width="2.5"/>
            `;
            if (n <= 12 || i % (n > 18 ? 4 : 2) === 0 || i === k) {
              html += `<text x="${sx1}" y="222" fill="${i === k ? "#fbbf24" : "#94a3b8"}" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${i}</text>`;
            }
            prevY = sy;
          }

          // Highlight selected k on CDF
          const curKx = rxL + 12 + k * rStepX;
          const curKy = ryB - Math.min(1, cdf) * rH;
          html += `
            <line x1="${rxL}" y1="${curKy}" x2="${curKx}" y2="${curKy}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle cx="${curKx}" cy="${curKy}" r="5.5" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${curKx}" y="${Math.max(38, curKy - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">F(${k})=${cdf.toFixed(3)}</text>
          `;

          svg.innerHTML = html;
        }

        [sn, sp, sk].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch2m2-mon").addEventListener("click", () => {
          sn.value = 4;
          sp.value = 0.2;
          sk.value = 2;
          update();
        });
        container.querySelector("#ch2m2-sym").addEventListener("click", () => {
          sn.value = 20;
          sp.value = 0.5;
          sk.value = 10;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.3: Negative Binomial & Geometric Distributions (Slides 63–64)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m3",
      num: "2.3",
      title: "Geometric & Negative Binomial Waiting-Time Distributions",
      slides: "Slides 63–64 / 462",
      section: "2.1.3 Geometric & Negative Binomial",
      theoryTitle: "How Many Trials k Until the r-th Success?",
      theoryLead:
        "Instead of fixing the number of trials n (Binomial), we fix the target number of successes r and count the random number of trials X = k required until the r-th success occurs!",
      formulaLabel: "Negative Binomial & Geometric (r = 1) PMFs (Slides 63–64)",
      formulaTex:
        "p(k) = \\binom{k-1}{r-1} p^r (1-p)^{k-r} \\;(k = r, r+1, \\dots), \\qquad \\text{Geometric } (r=1): p(k) = p(1-p)^{k-1}",
      keyPoints: [
        "Why C(k−1, r−1)? The k-th trial MUST be the r-th success, so the previous r−1 successes are arranged among the first k−1 trials!",
        "Geometric Distribution (Slide 64): Special case r = 1 (waiting for the 1st Head). p(k) = p(1−p)ᵏ⁻¹ for k = 1, 2, 3, ...",
        "Sum Property (Slide 64): The sum X₁ + ... + Xᵣ of r independent Geometric(p) random variables has a Negative Binomial(r, p) distribution."
      ],
      exampleTitle: "Interactive Waiting-Time Trial Explorer",
      exampleText:
        "Set r = 1 for the Geometric distribution (tossing a coin until 1st Head) or increase r > 1 to see how the Negative Binomial waiting time shifts to the right!",
      labTitle: "Negative Binomial & Geometric Waiting-Time Lab",
      labSubtitle: "Slides 63–64: Counting Trials Until the r-th Success",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const r = parseInt(g("#nb-r"), 10);
        const p = parseFloat(g("#nb-p"));
        let k = parseInt(g("#nb-k"), 10);
        if (![r, p, k].every(isFinite) || p <= 0) return [];
        if (k < r) k = r;
        const choose = (n, kk) => {
          if (kk < 0 || kk > n) return 0;
          let res = 1;
          for (let i = 1; i <= kk; i++) res = (res * (n - i + 1)) / i;
          return Math.round(res);
        };
        const c = choose(k - 1, r - 1);
        const pk = k >= 1 && k <= 20 ? c * Math.pow(p, r) * Math.pow(1 - p, k - r) : 0;
        return [
          {
            label: r === 1 ? "Geometric PMF (r = 1)" : "Negative Binomial PMF",
            tex: String.raw`P(X=k)=\binom{k-1}{r-1}p^r(1-p)^{k-r}=\binom{${k - 1}}{${r - 1}}(${p.toFixed(2)})^{${r}}(${(1 - p).toFixed(2)})^{${k - r}}`
          },
          {
            label: "Numeric value",
            tex: String.raw`P(X=${k})=${c}\cdot${Math.pow(p, r).toFixed(4)}\cdot${Math.pow(1 - p, k - r).toFixed(4)}=${pk.toFixed(4)}`
          },
          {
            label: "Expected number of trials",
            tex: String.raw`E[X]=\frac{r}{p}=\frac{${r}}{${p.toFixed(2)}}=${(r / p).toFixed(2)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Target Successes (r)</span><span class="control-val" id="nb-r-v">r = 1 (Geometric)</span></div>
              <input type="range" id="nb-r" min="1" max="6" step="1" value="1">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Success Prob (p)</span><span class="control-val" id="nb-p-v">p = 0.50</span></div>
              <input type="range" id="nb-p" min="0.15" max="0.85" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Inspect Trial k</span><span class="control-val" id="nb-k-v">k = 3</span></div>
              <input type="range" id="nb-k" min="1" max="20" step="1" value="3">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch2m3-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Distribution Model</span>
                <span class="m-val" id="ch2m3-model" style="font-size:15px;">Geometric(0.50)</span>
                <span class="m-sub">Support k ∈ {r, r+1, ...}</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Exact P(X = k)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m3-pk">0.1250</span>
                <span class="m-sub">r-th success on trial k</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Expected Trials E[X] = r/p</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m3-mean">2.00 trials</span>
                <span class="m-sub">Sum of r Geometric RVs</span>
              </div>
            </div>
          </div>
        `;

        const sr = container.querySelector("#nb-r");
        const sp = container.querySelector("#nb-p");
        const sk = container.querySelector("#nb-k");
        const svg = container.querySelector("#ch2m3-svg");

        function choose(n, k) {
          if (k < 0 || k > n) return 0;
          let res = 1;
          for (let i = 1; i <= k; i++) res = (res * (n - i + 1)) / i;
          return Math.round(res);
        }

        function update() {
          const r = parseInt(sr.value, 10);
          const p = parseFloat(sp.value);
          sk.min = r;
          let k = parseInt(sk.value, 10);
          if (k < r) {
            k = r;
            sk.value = k;
          }

          container.querySelector("#nb-r-v").textContent = r === 1 ? "r = 1 (Geometric)" : `r = ${r} (Neg. Binomial)`;
          container.querySelector("#nb-p-v").textContent = `p = ${p.toFixed(2)}`;
          container.querySelector("#nb-k-v").textContent = `k = ${k}`;
          container.querySelector("#ch2m3-model").textContent =
            r === 1 ? `Geometric(p=${p.toFixed(2)})` : `NegBin(r=${r}, p=${p.toFixed(2)})`;

          const pmfs = [];
          let maxP = 0;
          for (let x = 1; x <= 20; x++) {
            const val = x < r ? 0 : choose(x - 1, r - 1) * Math.pow(p, r) * Math.pow(1 - p, x - r);
            pmfs.push(val);
            if (val > maxP) maxP = val;
          }

          const pk = pmfs[k - 1] || 0;
          let cdf = 0;
          for (let x = 1; x <= k; x++) cdf += pmfs[x - 1] || 0;

          container.querySelector("#ch2m3-pk").textContent = pk.toFixed(4);
          container.querySelector("#ch2m3-mean").textContent = `${(r / p).toFixed(2)} trials (F(${k})=${cdf.toFixed(3)})`;

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          const lStepX = (lxR - lxL - 10) / 20;
          const rStepX = (rxR - rxL - 15) / 20;

          let html = `
            <!-- Left Chart: PMF -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">PMF P(X = k) — ${r === 1 ? `Geometric(p=${p.toFixed(2)})` : `NegBin(r=${r}, p=${p.toFixed(2)})`}</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>

            <!-- Right Chart: Staircase CDF -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11.5" font-weight="700" text-anchor="middle">Staircase CDF F(k) = P(X ≤ k)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
          `;

          // Draw PMF bars
          for (let x = 1; x <= 20; x++) {
            const bx = lxL + 5 + (x - 1) * lStepX;
            const bh = (pmfs[x - 1] / Math.max(maxP, 0.01)) * 145;
            const by = lyB - bh;
            const isSel = x === k;
            html += `
              <rect x="${bx}" y="${by}" width="11" height="${bh}" rx="2"
                fill="${isSel ? "#34d399" : x < r ? "rgba(148,163,184,0.1)" : "rgba(129,140,248,0.72)"}"
                stroke="${isSel ? "#fff" : "none"}" stroke-width="1.2"/>
            `;
            if (x % 3 === 1 || isSel) {
              html += `<text x="${bx + 5.5}" y="222" fill="${isSel ? "#34d399" : "#94a3b8"}" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${x}</text>`;
            }
          }

          // Draw Staircase CDF
          let cum = 0;
          let prevY = ryB;
          // Before x = r
          const rStart = rxL + 8 + (r - 1) * rStepX;
          html += `<line x1="${rxL}" y1="${ryB}" x2="${rStart}" y2="${ryB}" stroke="#34d399" stroke-width="2.5"/>`;

          for (let x = r; x <= 20; x++) {
            cum += pmfs[x - 1];
            const sx1 = rxL + 8 + (x - 1) * rStepX;
            const sx2 = x === 20 ? rxR : rxL + 8 + x * rStepX;
            const sy = ryB - Math.min(1, cum) * rH;

            html += `
              <line x1="${sx1}" y1="${prevY}" x2="${sx1}" y2="${sy}" stroke="rgba(148,163,184,0.3)" stroke-dasharray="2 2"/>
              <circle cx="${sx1}" cy="${sy}" r="3" fill="#34d399"/>
              <line x1="${sx1}" y1="${sy}" x2="${sx2}" y2="${sy}" stroke="#34d399" stroke-width="2.5"/>
            `;
            if (x % 3 === 1 || x === k) {
              html += `<text x="${sx1}" y="222" fill="${x === k ? "#fbbf24" : "#94a3b8"}" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${x}</text>`;
            }
            prevY = sy;
          }

          // Highlight selected k on CDF
          const curKx = rxL + 8 + (k - 1) * rStepX;
          const curKy = ryB - Math.min(1, cdf) * rH;
          html += `
            <line x1="${rxL}" y1="${curKy}" x2="${curKx}" y2="${curKy}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle cx="${curKx}" cy="${curKy}" r="5.5" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${curKx}" y="${Math.max(38, curKy - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">F(${k})=${cdf.toFixed(3)}</text>
          `;

          svg.innerHTML = html;
        }

        [sr, sp, sk].forEach((s) => s.addEventListener("input", update));
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.4: Hypergeometric Distribution & Scrabble Example (Slides 65–68)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m4",
      num: "2.4",
      title: "Hypergeometric H(n, r, m) & Scrabble Tiles Example",
      slides: "Slides 65–68 / 462",
      section: "2.1.4 Hypergeometric Distribution",
      theoryTitle: "Sampling Without Replacement vs. With Replacement",
      theoryLead:
        "When we draw m elements WITHOUT replacement from a finite population of n elements containing r successes, the number of successes drawn follows X ~ H(n, r, m). When m/n ≤ 0.05, it is well approximated by Binomial B(m, r/n).",
      formulaLabel: "Slide 65–68 Hypergeometric PMF & Scrabble Calculation",
      formulaTex:
        "P(X=k) = \\frac{\\binom{r}{k}\\binom{n-r}{m-k}}{\\binom{n}{m}}, \\qquad \\text{Scrabble } H(102, 6, 7): P(X \\ge 1) = 1 - \\frac{\\binom{6}{0}\\binom{96}{7}}{\\binom{102}{7}} = 0.3545",
      keyPoints: [
        "With Replacement → Binomial B(m, r/n). Without Replacement → Hypergeometric H(n, r, m) (Slide 66).",
        "Slide 67–68 Scrabble Example: n = 102 letter blocks, r = 6 'a' blocks, draw m = 7 blocks. Exact probability of at least one 'a' is P(X ≥ 1) = 1 − P(X=0) = 0.3545.",
        "Binomial Approximation (Slide 68): Using X ≈ B(7, 6/102) gives P(X ≥ 1) ≈ 1 − (96/102)⁷ = 0.3458."
      ],
      exampleTitle: "Interactive Hypergeometric vs. Binomial Comparator",
      exampleText:
        "Compare the exact Hypergeometric distribution (Cyan) against its Binomial with-replacement approximation (Amber), or load the Slide 67 Scrabble preset!",
      labTitle: "Hypergeometric vs. Binomial Approximation Lab",
      labSubtitle: "Slides 65–68: Scrabble H(102, 6, 7) Without Replacement",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const n = parseInt(g("#hg-n"), 10);
        if (!isFinite(n) || n <= 0) return [];
        const r = Math.min(n - 1, parseInt(g("#hg-r"), 10));
        const m = Math.min(n - 1, parseInt(g("#hg-m"), 10));
        if (!isFinite(r) || !isFinite(m)) return [];
        const choose = (nn, kk) => {
          if (kk < 0 || kk > nn) return 0;
          if (kk === 0 || kk === nn) return 1;
          kk = Math.min(kk, nn - kk);
          let res = 1;
          for (let i = 1; i <= kk; i++) res = (res * (nn - i + 1)) / i;
          return res;
        };
        const big = (v) => {
          if (v < 1e6) return String(Math.round(v));
          const e = Math.floor(Math.log10(v));
          return String.raw`${(v / Math.pow(10, e)).toFixed(3)}\times10^{${e}}`;
        };
        const p = r / n;
        const denom = choose(n, m);
        const num = choose(r, 0) * choose(n - r, m);
        const p0 = denom > 0 ? num / denom : 0;
        const b0 = Math.pow(1 - p, m);
        return [
          {
            label: "Hypergeometric P(X = 0)",
            tex: String.raw`P(X=0)=\frac{\binom{r}{0}\binom{n-r}{m}}{\binom{n}{m}}=\frac{\binom{${r}}{0}\binom{${n - r}}{${m}}}{\binom{${n}}{${m}}}=\frac{${big(num)}}{${big(denom)}}=${p0.toFixed(4)}`
          },
          {
            label: "Exact P(X ≥ 1)",
            tex: String.raw`P(X\ge1)=1-P(X=0)=1-${p0.toFixed(4)}=${(1 - p0).toFixed(4)}`
          },
          {
            label: "Binomial approximation B(m, r/n)",
            tex: String.raw`P(X\ge1)\approx1-\left(1-\frac{r}{n}\right)^{m}=1-\left(1-\frac{${r}}{${n}}\right)^{${m}}=1-${b0.toFixed(4)}=${(1 - b0).toFixed(4)}`
          },
          {
            label: "Sampling fraction",
            tex: String.raw`\frac{m}{n}=\frac{${m}}{${n}}=${(m / n).toFixed(4)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Total Elements (n)</span><span class="control-val" id="hg-n-v">102</span></div>
              <input type="range" id="hg-n" min="20" max="150" step="2" value="102">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Successes in Pool (r)</span><span class="control-val" id="hg-r-v">6</span></div>
              <input type="range" id="hg-r" min="2" max="30" step="1" value="6">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Drawn Without Repl. (m)</span><span class="control-val" id="hg-m-v">7</span></div>
              <input type="range" id="hg-m" min="2" max="20" step="1" value="7">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch2m4-scrabble">🔤 Load Slide 67–68 Scrabble Example: H(102, 6, 7)</button>
              <button class="btn-action" id="ch2m4-small">🔍 Small Pool H(20, 6, 10) (Large Difference!)</button>
            </div>
            <svg class="svg-stage" id="ch2m4-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exact Hypergeom P(X ≥ 1)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch2m4-exact">0.3545</span>
                <span class="m-sub">Without replacement</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Binomial Approx P(X ≥ 1)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m4-approx">0.3458</span>
                <span class="m-sub">With replacement B(m, r/n)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Sampling Fraction m / n</span>
                <span class="m-val" id="ch2m4-frac">0.0686</span>
                <span class="m-sub" id="ch2m4-rule">Rule of thumb: m/n ≤ 0.05</span>
              </div>
            </div>
          </div>
        `;

        const sn = container.querySelector("#hg-n");
        const sr = container.querySelector("#hg-r");
        const sm = container.querySelector("#hg-m");
        const svg = container.querySelector("#ch2m4-svg");

        function choose(n, k) {
          if (k < 0 || k > n) return 0;
          if (k === 0 || k === n) return 1;
          k = Math.min(k, n - k);
          let res = 1;
          for (let i = 1; i <= k; i++) res = (res * (n - i + 1)) / i;
          return res;
        }

        function update() {
          const n = parseInt(sn.value, 10);
          const r = Math.min(n - 1, parseInt(sr.value, 10));
          const m = Math.min(n - 1, parseInt(sm.value, 10));

          container.querySelector("#hg-n-v").textContent = n;
          container.querySelector("#hg-r-v").textContent = r;
          container.querySelector("#hg-m-v").textContent = m;

          const p = r / n;
          const denom = choose(n, m);
          const maxK = Math.min(r, m);

          const hgProbs = [];
          const binProbs = [];
          let maxP = 0;

          for (let k = 0; k <= Math.min(10, m); k++) {
            const hVal = k <= maxK ? (choose(r, k) * choose(n - r, m - k)) / denom : 0;
            const bVal = choose(m, k) * Math.pow(p, k) * Math.pow(1 - p, m - k);
            hgProbs.push(hVal);
            binProbs.push(bVal);
            maxP = Math.max(maxP, hVal, bVal);
          }

          const pGe1Exact = 1 - hgProbs[0];
          const pGe1Approx = 1 - binProbs[0];
          const ratio = m / n;

          container.querySelector("#ch2m4-exact").textContent = pGe1Exact.toFixed(4);
          container.querySelector("#ch2m4-approx").textContent = pGe1Approx.toFixed(4);
          container.querySelector("#ch2m4-frac").textContent = ratio.toFixed(4);
          container.querySelector("#ch2m4-rule").textContent =
            ratio <= 0.07 ? "Close to 0.05 (Good approx)" : "m/n > 0.05 (Noticeable gap!)";

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          let html = `
            <!-- Left Chart: PMF -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">PMF: H(${n},${r},${m}) (Cyan) vs B (Amber)</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>

            <!-- Right Chart: Cumulative CDF -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">CDF F(k) = P(X ≤ k): H (Cyan) vs B (Amber)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
          `;

          const count = hgProbs.length;
          const lStep = (lxR - lxL - 20) / count;
          const bW = Math.min(10, Math.max(3, lStep / 2 - 2));

          for (let k = 0; k < count; k++) {
            const gx = lxL + 10 + k * lStep;
            const hH = (hgProbs[k] / Math.max(maxP, 0.01)) * 145;
            const hB = (binProbs[k] / Math.max(maxP, 0.01)) * 145;

            html += `
              <rect x="${gx}" y="${lyB - hH}" width="${bW}" height="${hH}" rx="1.5" fill="#38bdf8"/>
              <rect x="${gx + bW + 2}" y="${lyB - hB}" width="${bW}" height="${hB}" rx="1.5" fill="#fbbf24" opacity="0.85"/>
              <text x="${gx + bW}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${k}</text>
            `;
          }

          // Draw CDF for both Hypergeometric and Binomial
          const rStep = (rxR - rxL - 25) / count;
          let cumH = 0, cumB = 0;
          let prevYH = ryB, prevYB = ryB;

          // Before k = 0
          html += `
            <line x1="${rxL}" y1="${ryB}" x2="${rxL + 10}" y2="${ryB}" stroke="#38bdf8" stroke-width="2"/>
            <line x1="${rxL}" y1="${ryB}" x2="${rxL + 10}" y2="${ryB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 2"/>
          `;

          for (let k = 0; k < count; k++) {
            cumH += hgProbs[k];
            cumB += binProbs[k];
            const sx1 = rxL + 10 + k * rStep;
            const sx2 = k === count - 1 ? rxR : rxL + 10 + (k + 1) * rStep;
            const syH = ryB - Math.min(1, cumH) * rH;
            const syB = ryB - Math.min(1, cumB) * rH;

            html += `
              <line x1="${sx1}" y1="${prevYH}" x2="${sx1}" y2="${syH}" stroke="rgba(56,189,248,0.3)" stroke-dasharray="2 2"/>
              <line x1="${sx1}" y1="${syH}" x2="${sx2}" y2="${syH}" stroke="#38bdf8" stroke-width="2.2"/>
              <circle cx="${sx1}" cy="${syH}" r="2.5" fill="#38bdf8"/>

              <line x1="${sx1}" y1="${syB}" x2="${sx2}" y2="${syB}" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 2"/>
              <circle cx="${sx1}" cy="${syB}" r="2.5" fill="#fbbf24"/>
              <text x="${sx1}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="9" text-anchor="middle">${k}</text>
            `;
            prevYH = syH;
            prevYB = syB;
          }

          svg.innerHTML = html;
        }

        [sn, sr, sm].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch2m4-scrabble").addEventListener("click", () => {
          sn.value = 102;
          sr.value = 6;
          sm.value = 7;
          update();
        });
        container.querySelector("#ch2m4-small").addEventListener("click", () => {
          sn.value = 20;
          sr.value = 6;
          sm.value = 10;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.5: Poisson Distribution, Poisson Process & Extra Discrete (Slides 69–74)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m5",
      num: "2.5",
      title: "Poisson Distribution Po(λ), Poisson Process & Rare Events",
      slides: "Slides 69–74 / 462",
      section: "2.1.5 Poisson & Extra Discrete Distributions",
      theoryTitle: "Poisson Rare-Event Limit & Continuous-Time Poisson Process",
      theoryLead:
        "X ~ Po(λ) models the count of rare events or arrivals in a fixed interval [0, t] with rate Xₜ ~ Po(λt). When n is large and np ≤ 7, B(n, p) ≈ Po(np). Slides 73–74 also introduce the Degenerate and Discrete Uniform distributions.",
      formulaLabel: "Poisson PMF & Slide 70 / 72 Examples",
      formulaTex:
        "p(X=k) = e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\qquad \\text{Fire Claims } Po(3): P(X=5) = e^{-3}\\frac{3^5}{5!} = 0.10082",
      keyPoints: [
        "Additivity (Slide 69): Independent Xᵢ ~ Po(λᵢ) satisfy ∑ Xᵢ ~ Po(∑ λᵢ).",
        "Slide 70 Insurance Fire Claims: n = 10,000 claims, p = 0.0003 ⇒ λ = np = 3. Then P(X=5) ≈ e⁻³ 3⁵ / 5! = 0.10082.",
        "Slide 71–72 Poisson Process: Shopkeeper sells λ = 2 items/day over t = 6 days ⇒ X₆ ~ Po(12), P(X₆ > 24) = 0.0007.",
        "Slides 73–74 Extra Discrete: Degenerate at x₀ has p(x₀) = 1; Discrete Uniform on {x₁,...,xₙ} has P(X=xᵢ) = 1/n (e.g. honest die 1/6)."
      ],
      exampleTitle: "Interactive Poisson Process & Slide Examples Lab",
      exampleText:
        "Load Slide 70 (10,000 Fire Claims, λ=3, k=5) or Slide 72 (Shopkeeper 6-day sales, λ=12), or switch to Degenerate / Discrete Uniform!",
      labTitle: "Poisson Process Po(λt) & Discrete Models Lab",
      labSubtitle: "Slides 69–74: Insurance Fires (λ=3), Shopkeeper Sales (λ=12), Uniform & Degenerate",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const lam = parseFloat(g("#po-l"));
        const k = parseInt(g("#po-k"), 10);
        if (![lam, k].every(isFinite) || lam <= 0) return [];
        const mode = container.dataset.ch2m5Mode || "poisson";
        const big = (v) => {
          if (v < 1e6) return String(Math.round(v));
          const e = Math.floor(Math.log10(v));
          return String.raw`${(v / Math.pow(10, e)).toFixed(3)}\times10^{${e}}`;
        };
        const pois = (l, x) => {
          let lp = -l + x * Math.log(l);
          for (let i = 2; i <= x; i++) lp -= Math.log(i);
          return Math.exp(lp);
        };
        const probs = [];
        let cdf = 0;
        for (let x = 0; x <= 26; x++) {
          let v = 0;
          if (mode === "poisson") v = pois(lam, x);
          else if (mode === "unif") v = x >= 1 && x <= 6 ? 1 / 6 : 0;
          else v = x === 4 ? 1 : 0;
          probs.push(v);
          if (x <= k) cdf += v;
        }
        const pk = probs[k] || 0;
        const tail = Math.max(0, 1 - cdf);
        let fact = 1;
        for (let i = 2; i <= k; i++) fact *= i;
        const out = [];
        if (mode === "poisson") {
          out.push({
            label: "Poisson PMF",
            tex: String.raw`P(X=k)=e^{-\lambda}\frac{\lambda^k}{k!}=e^{-${lam.toFixed(1)}}\cdot\frac{${lam.toFixed(1)}^{${k}}}{${k}!}=${Math.exp(-lam).toFixed(5)}\cdot\frac{${big(Math.pow(lam, k))}}{${big(fact)}}=${pk.toFixed(5)}`
          });
        } else if (mode === "unif") {
          out.push({
            label: "Discrete Uniform on {1,…,6}",
            tex: String.raw`P(X=k)=\frac{1}{6}\ (k\in\{1..6\})\;\Rightarrow\;P(X=${k})=${pk.toFixed(5)}`
          });
        } else {
          out.push({
            label: "Degenerate at x₀ = 4",
            tex: String.raw`P(X=x_0)=1\;\Rightarrow\;P(X=${k})=${pk.toFixed(5)}`
          });
        }
        out.push({
          label: "Cumulative probability",
          tex: String.raw`P(X\le${k})=\sum_{i=0}^{${k}}p(i)=${Math.min(1, cdf).toFixed(4)}`
        });
        out.push({
          label: "Upper tail",
          tex: String.raw`P(X>${k})=1-P(X\le${k})=1-${Math.min(1, cdf).toFixed(4)}=${tail.toFixed(4)}`
        });
        return out;
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" id="p-fire">🔥 Slide 70: Fire Claims Po(3), k=5</button>
            <button class="btn-action" id="p-shop">🛒 Slide 72: Shopkeeper Po(12), k>24</button>
            <button class="btn-action" id="p-unif">🎲 Slide 74: Discrete Uniform (1/6)</button>
            <button class="btn-action" id="p-deg">📍 Slide 73: Degenerate at x₀=4</button>
          </div>

          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Poisson Rate (λ)</span><span class="control-val" id="po-l-v">λ = 3.0</span></div>
              <input type="range" id="po-l" min="0.5" max="15" step="0.5" value="3.0">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Inspect Count (k)</span><span class="control-val" id="po-k-v">k = 5</span></div>
              <input type="range" id="po-k" min="0" max="26" step="1" value="5">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch2m5-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exact PMF P(X = k)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m5-pk">0.10082</span>
                <span class="m-sub" id="ch2m5-formula">e⁻³ · 3⁵ / 5!</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Cumulative CDF F(k) = P(X ≤ k)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch2m5-cdf">0.9161</span>
                <span class="m-sub">∑_{i ≤ k} p(i)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Upper Tail P(X &gt; k)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m5-tail">0.0839</span>
                <span class="m-sub">1 − F(k) = ∑_{i &gt; k} p(i)</span>
              </div>
            </div>
          </div>
        `;

        let specialMode = "poisson";
        const sl = container.querySelector("#po-l");
        const sk = container.querySelector("#po-k");
        const svg = container.querySelector("#ch2m5-svg");

        function pois(lam, k) {
          let logP = -lam + k * Math.log(lam);
          for (let i = 2; i <= k; i++) logP -= Math.log(i);
          return Math.exp(logP);
        }

        function update() {
          const lam = parseFloat(sl.value);
          const k = parseInt(sk.value, 10);
          container.querySelector("#po-l-v").textContent = `λ = ${lam.toFixed(1)}`;
          container.querySelector("#po-k-v").textContent = `k = ${k}`;

          const maxX = 26;
          const probs = [];
          let maxP = 0;
          let cdf = 0;

          for (let x = 0; x <= maxX; x++) {
            let v = 0;
            if (specialMode === "poisson") v = pois(lam, x);
            else if (specialMode === "unif") v = x >= 1 && x <= 6 ? 1 / 6 : 0;
            else if (specialMode === "deg") v = x === 4 ? 1 : 0;
            probs.push(v);
            if (v > maxP) maxP = v;
            if (x <= k) cdf += v;
          }

          const pk = probs[k] || 0;
          const tail = Math.max(0, 1 - cdf);
          container.dataset.ch2m5Mode = specialMode;

          container.querySelector("#ch2m5-pk").textContent = pk.toFixed(5);
          container.querySelector("#ch2m5-cdf").textContent = cdf.toFixed(4);
          container.querySelector("#ch2m5-tail").textContent = tail.toFixed(4);
          container.querySelector("#ch2m5-formula").textContent =
            specialMode === "poisson"
              ? `e⁻${lam} · ${lam}^${k} / ${k}!`
              : specialMode === "unif"
              ? "Discrete Uniform on {1..6}"
              : "Degenerate Point Mass at x₀ = 4";

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          const lStepX = (lxR - lxL - 10) / (maxX + 1);
          const rStepX = (rxR - rxL - 15) / (maxX + 1);
          const barW = Math.max(4, lStepX - 1.5);

          const modeName =
            specialMode === "poisson"
              ? `Poisson Po(λ=${lam.toFixed(1)})`
              : specialMode === "unif"
              ? "Uniform {1..6}"
              : "Degenerate x₀=4";

          let html = `
            <!-- Left Chart: PMF -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">PMF p(x) — ${modeName}</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>

            <!-- Right Chart: Staircase CDF -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Staircase CDF F(x) = P(X ≤ x)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
          `;

          // Draw Left PMF bars
          for (let x = 0; x <= maxX; x++) {
            const bx = lxL + 5 + x * lStepX;
            const bh = (probs[x] / Math.max(maxP, 0.01)) * 145;
            const by = lyB - bh;
            const isSel = x === k;
            const isTail = x > k;
            html += `
              <rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="1.5"
                fill="${isSel ? "#34d399" : isTail ? "#fbbf24" : "rgba(56,189,248,0.68)"}"
                stroke="${isSel ? "#fff" : "none"}" stroke-width="1.2"/>
            `;
            if (x % 5 === 0 || isSel) {
              html += `<text x="${bx + barW / 2}" y="222" fill="${isSel ? "#34d399" : "#94a3b8"}" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${x}</text>`;
            }
            if (isSel) {
              html += `<text x="${bx + barW / 2}" y="${Math.max(38, by - 6)}" fill="#34d399" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="middle">${pk.toFixed(3)}</text>`;
            }
          }

          // Draw Right Staircase CDF
          let cum = 0;
          let prevY = ryB;
          // Before x = 0
          html += `<line x1="${rxL}" y1="${ryB}" x2="${rxL + 8}" y2="${ryB}" stroke="#34d399" stroke-width="2.5"/>`;

          for (let x = 0; x <= maxX; x++) {
            cum += probs[x];
            const sx1 = rxL + 8 + x * rStepX;
            const sx2 = x === maxX ? rxR : rxL + 8 + (x + 1) * rStepX;
            const sy = ryB - Math.min(1, cum) * rH;

            html += `
              <line x1="${sx1}" y1="${prevY}" x2="${sx1}" y2="${sy}" stroke="rgba(148,163,184,0.3)" stroke-dasharray="2 2"/>
              <circle cx="${sx1}" cy="${sy}" r="2.5" fill="#34d399"/>
              <line x1="${sx1}" y1="${sy}" x2="${sx2}" y2="${sy}" stroke="#34d399" stroke-width="2.2"/>
            `;
            if (x % 5 === 0 || x === k) {
              html += `<text x="${sx1}" y="222" fill="${x === k ? "#fbbf24" : "#94a3b8"}" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${x}</text>`;
            }
            prevY = sy;
          }

          // Highlight selected k on CDF
          const curKx = rxL + 8 + k * rStepX;
          const curKy = ryB - Math.min(1, cdf) * rH;
          html += `
            <line x1="${rxL}" y1="${curKy}" x2="${curKx}" y2="${curKy}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle cx="${curKx}" cy="${curKy}" r="5.5" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${curKx}" y="${Math.max(38, curKy - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">F(${k})=${cdf.toFixed(3)}</text>
          `;

          svg.innerHTML = html;
        }

        [sl, sk].forEach((s) =>
          s.addEventListener("input", () => {
            specialMode = "poisson";
            update();
          })
        );

        container.querySelector("#p-fire").addEventListener("click", (e) => {
          container.querySelectorAll(".btn-action").forEach((b) => b.classList.remove("active"));
          e.currentTarget.classList.add("active");
          specialMode = "poisson";
          sl.value = 3;
          sk.value = 5;
          update();
        });
        container.querySelector("#p-shop").addEventListener("click", (e) => {
          container.querySelectorAll(".btn-action").forEach((b) => b.classList.remove("active"));
          e.currentTarget.classList.add("active");
          specialMode = "poisson";
          sl.value = 12;
          sk.value = 24;
          update();
        });
        container.querySelector("#p-unif").addEventListener("click", (e) => {
          container.querySelectorAll(".btn-action").forEach((b) => b.classList.remove("active"));
          e.currentTarget.classList.add("active");
          specialMode = "unif";
          sk.value = 4;
          update();
        });
        container.querySelector("#p-deg").addEventListener("click", (e) => {
          container.querySelectorAll(".btn-action").forEach((b) => b.classList.remove("active"));
          e.currentTarget.classList.add("active");
          specialMode = "deg";
          sk.value = 4;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.6: Continuous Random Variables, PDF, CDF & Quantiles (Slides 75–82)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m6",
      num: "2.6",
      title: "Continuous PDF f(x), CDF F(x) & Quantile Function F⁻¹(p)",
      slides: "Slides 75–82 / 462",
      section: "2.2 Continuous Random Variables",
      theoryTitle: "Density f(y) = 2y, Cumulative F(x) = x² & Quartiles Q₁, Q₂, Q₃",
      theoryLead:
        "For a continuous RV, probability is the area under the density curve f(x): P(a < X < b) = ∫ₐᵇ f(x)dx = F(b) − F(a), and P(X = x) = 0 at any single point! Inverting F gives the p-th quantile xₚ = F⁻¹(p).",
      formulaLabel: "Slide 76 & Slide 81 Example C: f(y) = 2y and F(x) = x² on [0, 1]",
      formulaTex:
        "f(y) = 2y \\implies F(x) = x^2 \\implies F^{-1}(p) = \\sqrt{p}: \\quad Q_1 = 0.500,\\; Q_2 = 0.707,\\; Q_3 = 0.866",
      keyPoints: [
        "Slide 76 Normalization: For f(y) = cy on [0,1], ∫₀¹ cy dy = c/2 = 1 ⇒ c = 2.",
        "Slide 78 Derivative & Point Mass: f(x) = dF(x)/dx, and P(X = x) = 0 so < and ≤ give identical interval probabilities.",
        "Slide 79–81 Quantiles: Q₁ = F⁻¹(0.25) = √0.25 = 0.500 (lower quartile), Q₂ = F⁻¹(0.50) = √0.50 = 0.707 (median), Q₃ = F⁻¹(0.75) = √0.75 = 0.866 (upper quartile).",
        "Slide 82 Continuous Uniform X ~ U[a,b]: Constant density f(x) = 1/(b−a) on [a,b]."
      ],
      exampleTitle: "Interactive Quantile & Area Integrator (Slide 76 & 81)",
      exampleText:
        "Scrub the probability level p ∈ (0, 1) to invert F(x) = x² into xₚ = √p on the right and shade the exact area ∫₀^{xₚ} 2y dy = p on the left!",
      labTitle: "Continuous Density f(x)=2x & Inverse Quantile F⁻¹(p)=√p Lab",
      labSubtitle: "Slides 75–82: Area Under PDF, Derivative of CDF & Quartiles Q₁, Q₂, Q₃",
      liveCalc(container) {
        const qp = container.querySelector("#q-p");
        if (!qp) return [];
        const p = parseFloat(qp.value);
        if (!isFinite(p) || p < 0) return [];
        const xp = Math.sqrt(p);
        return [
          {
            label: "Density normalisation and CDF",
            tex: String.raw`f(y)=2y\;\Rightarrow\;F(x)=\int_0^x 2y\,dy=x^2`
          },
          {
            label: "Quantile: solve F(xₚ) = p",
            tex: String.raw`x_p=F^{-1}(p)=\sqrt{p}=\sqrt{${p.toFixed(3)}}=${xp.toFixed(4)}`
          },
          {
            label: "Shaded area check",
            tex: String.raw`\int_0^{x_p}2y\,dy=x_p^2=${xp.toFixed(4)}^2=${p.toFixed(3)}`
          },
          {
            label: "Density at the quantile",
            tex: String.raw`f(x_p)=2x_p=2\cdot${xp.toFixed(4)}=${(2 * xp).toFixed(4)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Quantile Probability p = F(xₚ)</span><span class="control-val" id="q-p-v">p = 0.50 (Median Q₂)</span></div>
              <input type="range" id="q-p" min="0.05" max="0.95" step="0.05" value="0.50">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Quick Quartile Presets (Slide 81)</span></div>
              <div class="btn-row">
                <button class="btn-action" data-qp="0.25">Q₁ (p=0.25 → 0.500)</button>
                <button class="btn-action active" data-qp="0.50">Q₂ Median (p=0.50 → 0.707)</button>
                <button class="btn-action" data-qp="0.75">Q₃ (p=0.75 → 0.866)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch2m6-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Target Probability p</span>
                <span class="m-val" id="ch2m6-p">0.500</span>
                <span class="m-sub">Shaded area ∫₀^{xₚ} 2y dy</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Quantile xₚ = F⁻¹(p) = √p</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m6-xp">0.7071</span>
                <span class="m-sub">Solves F(xₚ) = xₚ² = p</span>
              </div>
              <div class="metric-box">
                <span class="m-label">PDF Slope f(xₚ) = 2xₚ</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch2m6-fx">1.4142</span>
                <span class="m-sub">Derivative F'(xₚ)</span>
              </div>
            </div>
          </div>
        `;

        const sp = container.querySelector("#q-p");
        const svg = container.querySelector("#ch2m6-svg");

        function update() {
          const p = parseFloat(sp.value);
          const xp = Math.sqrt(p);

          let lbl = `p = ${p.toFixed(2)}`;
          if (Math.abs(p - 0.25) < 0.01) lbl = "p = 0.25 (Lower Quartile Q₁)";
          else if (Math.abs(p - 0.5) < 0.01) lbl = "p = 0.50 (Median Q₂)";
          else if (Math.abs(p - 0.75) < 0.01) lbl = "p = 0.75 (Upper Quartile Q₃)";

          container.querySelector("#q-p-v").textContent = lbl;
          container.querySelector("#ch2m6-p").textContent = p.toFixed(3);
          container.querySelector("#ch2m6-xp").textContent = xp.toFixed(4);
          container.querySelector("#ch2m6-fx").textContent = (2 * xp).toFixed(4);

          // Left Plot: PDF f(y) = 2y on [0,1] (Slide 76)
          // Right Plot: CDF F(x) = x^2 on [0,1] with horizontal dashed line at p -> vertical drop at xp (Slide 80-81)
          const lx0 = 60, lw = 240, yBase = 210, hMax = 155;
          const rx0 = 400, rw = 240;

          const lxp = lx0 + xp * lw;
          const lyp = yBase - xp * hMax;

          let cdfPath = `M ${rx0} ${yBase} `;
          for (let t = 0; t <= 1.001; t += 0.05) {
            cdfPath += `L ${(rx0 + t * rw).toFixed(1)} ${(yBase - t * t * hMax).toFixed(1)} `;
          }

          const rxp = rx0 + xp * rw;
          const ryp = yBase - p * hMax;

          svg.innerHTML = `
            <!-- Left: PDF f(y) = 2y -->
            <text x="${lx0 + lw / 2}" y="26" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">PDF f(y) = 2y (Slide 76: c = 2)</text>
            <line x1="${lx0}" y1="${yBase}" x2="${lx0 + lw + 15}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lx0}" y1="45" x2="${lx0}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>

            <polygon points="${lx0},${yBase} ${lxp},${lyp} ${lxp},${yBase}" fill="rgba(52,211,153,0.3)" stroke="#34d399" stroke-width="1.5"/>
            <line x1="${lx0}" y1="${yBase}" x2="${lx0 + lw}" y2="${yBase - hMax}" stroke="#38bdf8" stroke-width="3"/>
            <text x="${lx0 + (xp * lw) * 0.62}" y="${yBase - 18}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">Area=${p.toFixed(2)}</text>
            <text x="${lxp}" y="228" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">xₚ=${xp.toFixed(3)}</text>

            <!-- Right: CDF F(x) = x² & Inverse F⁻¹(p) -->
            <text x="${rx0 + rw / 2}" y="26" fill="#c084fc" font-size="12.5" font-weight="700" text-anchor="middle">CDF F(x) = x² & Quantile F⁻¹(p) = √p (Slide 81)</text>
            <line x1="${rx0}" y1="${yBase}" x2="${rx0 + rw + 15}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rx0}" y1="45" x2="${rx0}" y2="${yBase}" stroke="#475569" stroke-width="1.5"/>

            <path d="${cdfPath}" fill="none" stroke="#c084fc" stroke-width="3"/>

            <!-- Inverse lookup arrows: y=p -> curve -> x=xp -->
            <line x1="${rx0}" y1="${ryp}" x2="${rxp}" y2="${ryp}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 4"/>
            <line x1="${rxp}" y1="${ryp}" x2="${rxp}" y2="${yBase}" stroke="#34d399" stroke-width="2" stroke-dasharray="5 4"/>
            <circle cx="${rxp}" cy="${ryp}" r="6" fill="#fbbf24" stroke="#070b14" stroke-width="2"/>

            <text x="${rx0 - 8}" y="${ryp + 4}" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="end">p=${p.toFixed(2)}</text>
            <text x="${rxp}" y="228" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">√p=${xp.toFixed(3)}</text>
          `;
        }

        sp.addEventListener("input", update);
        container.querySelectorAll("[data-qp]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-qp]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            sp.value = btn.dataset.qp;
            update();
          });
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.7: Exponential, Gamma & Weibull Distributions (Slides 83–88, 94)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m7",
      num: "2.7",
      title: "Exponential Memorylessness, Gamma & Weibull Models",
      slides: "Slides 83–88, 94 / 462",
      section: "2.2.1–2.2.2 Exponential, Gamma & Weibull",
      theoryTitle: "Waiting Times, Memorylessness & Shape Generalizations",
      theoryLead:
        "If events follow a Poisson process Po(θt), the waiting time T until the 1st event is Exponential Exp(θ). The Exponential distribution is the unique continuous distribution with NO memory!",
      formulaLabel: "Memoryless Property & Slide 86 Store Customer Arrival",
      formulaTex:
        "P(T > t+s \\mid T > s) = P(T > t) = e^{-\\lambda t}, \\qquad \\text{Gamma: } g(t) = \\frac{\\lambda^\\alpha}{\\Gamma(\\alpha)} t^{\\alpha-1} e^{-\\lambda t}",
      keyPoints: [
        "Memorylessness (Slide 84): P(T > t + s | T > s) = e⁻^{\\lambda(t+s)} / e⁻^{\\lambda s} = e⁻^{\\lambda t} = P(T > t).",
        "Slide 86 Store Example (Exp(6.9)): Store opens at 9:00h. P(arrives between 9:15 and 9:30) = P(1/4 ≤ X ≤ 1/2) = e⁻^{6.9/4} − e⁻^{6.9/2} = 0.146.",
        "Slide 86 Memoryless Conditional: P(X ≤ 1 | X > 1/2) = 1 − P(X > 1/2) = 1 − e⁻^{6.9×0.5} = 0.968!",
        "Gamma & Weibull (Slides 87–88, 94): Both generalize Exponential (reducing to Exp(λ) when α = 1)."
      ],
      exampleTitle: "Interactive Exponential / Gamma / Weibull Explorer",
      exampleText:
        "Adjust shape α and rate λ (when α = 1, all three coincide with the Exponential distribution!) or load the Slide 86 Store Customer example.",
      labTitle: "Exponential, Gamma & Weibull Density Lab",
      labSubtitle: "Slides 83–88, 94: Shape α = 1 Unification & Store Waiting Time",
      liveCalc(container) {
        const gwa = container.querySelector("#gw-a");
        const gwl = container.querySelector("#gw-l");
        if (!gwa || !gwl) return [];
        const alpha = parseFloat(gwa.value);
        const lam = parseFloat(gwl.value);
        if (![alpha, lam].every(isFinite) || lam <= 0) return [];
        const gammaFn = (z) => {
          const c = [
            0.99999999999980993, 676.5203681218851, -1259.1392167224028,
            771.32342877765313, -176.61502916214059, 12.507343278686905,
            -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
          ];
          if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
          z -= 1;
          let x = c[0];
          for (let i = 1; i < 9; i++) x += c[i] / (z + i);
          const t = z + 7.5;
          return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
        };
        const gam = gammaFn(alpha);
        const norm = Math.pow(lam, alpha) / gam;
        const a1 = Math.exp(-6.9 / 4);
        const a2 = Math.exp(-6.9 / 2);
        return [
          {
            label: "Gamma mean (shown in the metric)",
            tex: String.raw`E[T]=\frac{\alpha}{\lambda}=\frac{${alpha.toFixed(1)}}{${lam.toFixed(2)}}=${(alpha / lam).toFixed(2)}`
          },
          {
            label: "Gamma density normalising constant",
            tex: String.raw`\frac{\lambda^{\alpha}}{\Gamma(\alpha)}=\frac{${lam.toFixed(2)}^{${alpha.toFixed(1)}}}{${gam.toFixed(4)}}=${norm.toFixed(4)}`
          },
          {
            label: "Slide 86: P(1/4 ≤ X ≤ 1/2), X ~ Exp(6.9)",
            tex: String.raw`e^{-6.9/4}-e^{-6.9/2}=${a1.toFixed(4)}-${a2.toFixed(4)}=${(a1 - a2).toFixed(3)}`
          },
          {
            label: "Slide 86: memoryless conditional",
            tex: String.raw`P(X\le1\mid X>\tfrac12)=1-e^{-6.9\cdot0.5}=1-${a2.toFixed(4)}=${(1 - a2).toFixed(3)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Shape Parameter (α)</span><span class="control-val" id="gw-a-v">α = 1.0 (Exponential!)</span></div>
              <input type="range" id="gw-a" min="1" max="5" step="0.5" value="1">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Rate Parameter (λ)</span><span class="control-val" id="gw-l-v">λ = 1.0</span></div>
              <input type="range" id="gw-l" min="0.5" max="3.0" step="0.25" value="1.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch2m7-exp">⚡ Set α = 1 (Exponential Special Case)</button>
              <button class="btn-action" id="ch2m7-slide88">📈 Slide 88 Gamma Curves (α = 3)</button>
            </div>
            <svg class="svg-stage" id="ch2m7-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Slide 86: P(1/4 ≤ X ≤ 1/2)</span>
                <span class="m-val" style="color:var(--accent-cyan)">0.146</span>
                <span class="m-sub">9:15–9:30h for Exp(6.9)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 86: P(X ≤ 1 | X > 1/2)</span>
                <span class="m-val" style="color:var(--accent-emerald)">0.968</span>
                <span class="m-sub">Memoryless: 1 − e⁻^{6.9×0.5}</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Current Gamma Mean α / λ</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m7-mean">1.00</span>
                <span class="m-sub">Shifts right as α grows</span>
              </div>
            </div>
          </div>
        `;

        const sa = container.querySelector("#gw-a");
        const sl = container.querySelector("#gw-l");
        const svg = container.querySelector("#ch2m7-svg");

        // Lanczos gamma approximation
        function gammaFn(z) {
          const g = 7;
          const p = [
            0.99999999999980993, 676.5203681218851, -1259.1392167224028,
            771.32342877765313, -176.61502916214059, 12.507343278686905,
            -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
          ];
          if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
          z -= 1;
          let x = p[0];
          for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
          const t = z + g + 0.5;
          return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
        }

        function update() {
          const alpha = parseFloat(sa.value);
          const lam = parseFloat(sl.value);

          container.querySelector("#gw-a-v").textContent =
            alpha === 1 ? "α = 1.0 (Exponential!)" : `α = ${alpha.toFixed(1)}`;
          container.querySelector("#gw-l-v").textContent = `λ = ${lam.toFixed(2)}`;
          container.querySelector("#ch2m7-mean").textContent = (alpha / lam).toFixed(2);

          const gNorm = Math.pow(lam, alpha) / gammaFn(alpha);
          let gammaPath = "";
          let weibPath = "";
          let maxD = 0.4;

          const ptsG = [];
          const ptsW = [];
          for (let t = 0.02; t <= 10; t += 0.1) {
            const gVal = gNorm * Math.pow(t, alpha - 1) * Math.exp(-lam * t);
            const wVal = alpha * lam * Math.pow(t, alpha - 1) * Math.exp(-lam * Math.pow(t, alpha));
            ptsG.push({ t, v: gVal });
            ptsW.push({ t, v: wVal });
            maxD = Math.max(maxD, gVal, wVal);
          }

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;
          const lH = lyB - lyT;

          const lxMap = (t) => lxL + (t / 10) * (lxR - lxL);
          const lyMap = (d) => lyB - (d / maxD) * lH;
          const rxMap = (t) => rxL + (t / 10) * (rxR - rxL);
          const ryMap = (p) => ryB - Math.min(1, Math.max(0, p)) * rH;

          ptsG.forEach((p, i) => {
            const x = lxMap(p.t);
            const y = lyMap(p.v);
            gammaPath += (i === 0 ? "M" : "L") + `${x.toFixed(1)},${y.toFixed(1)} `;
          });

          ptsW.forEach((p, i) => {
            const x = lxMap(p.t);
            const y = lyMap(p.v);
            weibPath += (i === 0 ? "M" : "L") + `${x.toFixed(1)},${y.toFixed(1)} `;
          });

          // Compute CDF curves
          let cdfGPath = "", cdfWPath = "";
          let runningG = 0;
          for (let i = 0; i < ptsG.length; i++) {
            const t = ptsG[i].t;
            runningG += ptsG[i].v * 0.1;
            const cdfG = Math.min(1, runningG);
            const cdfW = 1 - Math.exp(-lam * Math.pow(t, alpha));

            const rx = rxMap(t);
            const ryG = ryMap(cdfG);
            const ryW = ryMap(cdfW);

            cdfGPath += (i === 0 ? "M" : "L") + `${rx.toFixed(1)},${ryG.toFixed(1)} `;
            cdfWPath += (i === 0 ? "M" : "L") + `${rx.toFixed(1)},${ryW.toFixed(1)} `;
          }

          let ticksL = "", ticksR = "";
          [0, 2, 4, 6, 8, 10].forEach((tv) => {
            ticksL += `<text x="${lxMap(tv)}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${tv}</text>`;
            ticksR += `<text x="${rxMap(tv)}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${tv}</text>`;
          });

          svg.innerHTML = `
            <!-- Left Chart: PDF -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">PDF f(t): Gamma (Cyan) vs Weibull (Violet)</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <path d="${gammaPath}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="${weibPath}" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-dasharray="5 3"/>
            ${ticksL}

            <!-- Right Chart: CDF -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Cumulative CDF F(t) = P(T ≤ t)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>

            <path d="${cdfGPath}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="${cdfWPath}" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-dasharray="5 3"/>
            ${ticksR}
          `;
        }

        [sa, sl].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch2m7-exp").addEventListener("click", () => {
          sa.value = 1;
          sl.value = 1;
          update();
        });
        container.querySelector("#ch2m7-slide88").addEventListener("click", () => {
          sa.value = 3;
          sl.value = 0.75;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.8: Normal Distribution N(μ, σ²), Z-Score & Beta (Slides 89–93)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m8",
      num: "2.8",
      title: "The Normal Distribution N(μ, σ²), Z-Standardization & Beta",
      slides: "Slides 89–93 / 462",
      section: "2.2.3–2.2.4 Normal & Beta Distributions",
      theoryTitle: "Gaussian Bell Curve, Z = (X − μ)/σ & Slide 92 Bodylength Example",
      theoryLead:
        "The Normal distribution X ~ N(μ, σ²) is characterized by its mean μ (center) and standard deviation σ (spread). Standardizing via Z = (X − μ)/σ transforms any Normal RV into the Standard Normal N(0, 1) with CDF Φ(z).",
      formulaLabel: "Standardization & Slide 92 Bodylength Calculation",
      formulaTex:
        "Z = \\frac{X - \\mu}{\\sigma} \\sim N(0,1), \\qquad X \\sim N(170, 100): P(X \\le 150) = \\Phi\\left(\\frac{150-170}{10}\\right) = \\Phi(-2) = 1 - 0.9772 = 0.0228",
      keyPoints: [
        "Symmetry Property (Slide 91): Φ(−x) = 1 − Φ(x), and P(a ≤ X ≤ b) = Φ((b−μ)/σ) − Φ((a−μ)/σ).",
        "Slide 92 Example: 20-year-old bodylength X ~ N(170, 100) ⇒ μ = 170 cm, σ = 10 cm. P(X ≤ 150) = P(Z ≤ −2) = 0.0228 (2.28%).",
        "Slide 93 Beta Distribution U ~ Beta(a, b): Flexible density f(u) = uᵃ⁻¹(1−u)ᵇ⁻¹ / B(a,b) on [0, 1]."
      ],
      exampleTitle: "Interactive Normal Z-Score & Tail Area Calculator",
      exampleText:
        "Scrub μ, σ, and threshold x (pre-loaded with Slide 92: μ=170, σ=10, x=150) to see the dual X-axis and Z-axis standardization!",
      labTitle: "Normal N(μ, σ²) & Standard Normal Z = (X − μ)/σ Lab",
      labSubtitle: "Slides 89–92: Bodylength N(170, 100) ⇒ P(X ≤ 150) = Φ(−2) = 0.0228",
      liveCalc(container) {
        const g = (id) => { const el = container.querySelector(id); return el ? el.value : ""; };
        const mu = parseFloat(g("#nm-m"));
        const sig = parseFloat(g("#nm-s"));
        const x = parseFloat(g("#nm-x"));
        if (![mu, sig, x].every(isFinite) || sig === 0) return [];
        const cdf = (z) => {
          const t = 1 / (1 + 0.2316419 * Math.abs(z));
          const d = 0.3989422804 * Math.exp((-z * z) / 2);
          const p =
            d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
          return z > 0 ? 1 - p : p;
        };
        const z = (x - mu) / sig;
        const phi = cdf(z);
        return [
          {
            label: "Standardisation",
            tex: String.raw`Z=\frac{X-\mu}{\sigma}=\frac{${x}-${mu}}{${sig}}=${z.toFixed(2)}`
          },
          {
            label: "Lower tail via Φ",
            tex: String.raw`P(X\le${x})=\Phi(${z.toFixed(2)})=${phi.toFixed(4)}`
          },
          {
            label: "Upper tail via symmetry Φ(−z) = 1 − Φ(z)",
            tex: String.raw`P(X>${x})=1-\Phi(${z.toFixed(2)})=1-${phi.toFixed(4)}=${(1 - phi).toFixed(4)}`
          },
          {
            label: "Variance",
            tex: String.raw`\sigma^2=${sig}^2=${sig * sig}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Mean (μ)</span><span class="control-val" id="nm-m-v">170 cm</span></div>
              <input type="range" id="nm-m" min="140" max="200" step="5" value="170">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Std Dev (σ = √σ²)</span><span class="control-val" id="nm-s-v">10 cm (σ²=100)</span></div>
              <input type="range" id="nm-s" min="5" max="25" step="1" value="10">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Cutoff Value (x)</span><span class="control-val" id="nm-x-v">x = 150 cm</span></div>
              <input type="range" id="nm-x" min="130" max="210" step="1" value="150">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row">
              <button class="btn-action primary" id="ch2m8-slide92">📏 Slide 92: Bodylength N(170, 100), x = 150 (Z = −2)</button>
              <button class="btn-action" id="ch2m8-slide90">📐 Slide 90: z = 1.33 → Φ(1.33) − Φ(0) = 0.4082</button>
              <button class="btn-action" id="ch2m8-slide91">🔄 Slide 91: Symmetry Φ(−2) = 1 − Φ(2)</button>
            </div>
            <svg class="svg-stage" id="ch2m8-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Standardized Z-Score</span>
                <span class="m-val" id="ch2m8-z">Z = −2.00</span>
                <span class="m-sub">(x − μ) / σ</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Cumulative CDF Φ(Z) = P(X ≤ x)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch2m8-phi">0.0228</span>
                <span class="m-sub">Shaded area on PDF / Height on CDF</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Upper Tail P(X &gt; x)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch2m8-sym">0.9772</span>
                <span class="m-sub">1 − Φ(Z) = Φ(−Z) by symmetry</span>
              </div>
            </div>
          </div>
        `;

        const sm = container.querySelector("#nm-m");
        const ss = container.querySelector("#nm-s");
        const sx = container.querySelector("#nm-x");
        const svg = container.querySelector("#ch2m8-svg");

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
          const mu = parseFloat(sm.value);
          const sig = parseFloat(ss.value);
          const x = parseFloat(sx.value);
          const z = (x - mu) / sig;
          const phi = stdNormCDF(z);

          container.querySelector("#nm-m-v").textContent = `${mu} cm`;
          container.querySelector("#nm-s-v").textContent = `${sig} cm (σ²=${sig * sig})`;
          container.querySelector("#nm-x-v").textContent = `x = ${x} cm`;

          container.querySelector("#ch2m8-z").textContent = `Z = ${z >= 0 ? "+" : ""}${z.toFixed(2)}`;
          container.querySelector("#ch2m8-phi").textContent = phi.toFixed(4);
          container.querySelector("#ch2m8-sym").textContent = (1 - phi).toFixed(4);

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          // Mapping for standard normal z in [-3.5, 3.5]
          const lxMap = (zv) => lxL + ((zv + 3.5) / 7.0) * (lxR - lxL);
          const lyMap = (zv) => lyB - Math.exp(-0.5 * zv * zv) * 145;
          const rxMap = (zv) => rxL + ((zv + 3.5) / 7.0) * (rxR - rxL);
          const ryMap = (p) => ryB - Math.min(1, Math.max(0, p)) * rH;

          // Left Chart: Normal PDF curve & shaded tail up to Z
          let curveD = "";
          let shadeD = `M ${lxMap(-3.5).toFixed(1)} ${lyB} `;
          const zClamped = Math.max(-3.5, Math.min(3.5, z));

          for (let zv = -3.5; zv <= 3.501; zv += 0.1) {
            const px = lxMap(zv);
            const py = lyMap(zv);
            curveD += (zv === -3.5 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
            if (zv <= zClamped) {
              shadeD += `L ${px.toFixed(1)},${py.toFixed(1)} `;
            }
          }
          shadeD += `L ${lxMap(zClamped).toFixed(1)} ${lyMap(zClamped).toFixed(1)} L ${lxMap(zClamped).toFixed(1)} ${lyB} Z`;

          const cutX = lxMap(zClamped);
          const cutY = lyMap(zClamped);

          // Left X-axis ticks (x values corresponding to z = -3, -2, -1, 0, 1, 2, 3)
          let ticksL = "";
          [-3, -2, -1, 0, 1, 2, 3].forEach((zv) => {
            const tx = lxMap(zv);
            const xv = Math.round(mu + zv * sig);
            ticksL += `
              <line x1="${tx}" y1="${lyB}" x2="${tx}" y2="${lyB + 4}" stroke="#64748b"/>
              <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${xv}</text>
            `;
          });

          // Right Chart: CDF curve Φ(z)
          let cdfD = "";
          for (let zv = -3.5; zv <= 3.501; zv += 0.1) {
            const px = rxMap(zv);
            const py = ryMap(stdNormCDF(zv));
            cdfD += (zv === -3.5 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
          }

          const curZx = rxMap(zClamped);
          const curZy = ryMap(phi);

          let ticksR = "";
          [-3, -2, -1, 0, 1, 2, 3].forEach((zv) => {
            const tx = rxMap(zv);
            ticksR += `
              <line x1="${tx}" y1="${ryB}" x2="${tx}" y2="${ryB + 4}" stroke="#64748b"/>
              <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${zv >= 0 ? "+" + zv : zv}</text>
            `;
          });

          svg.innerHTML = `
            <!-- Left Chart: PDF f(x) -->
            <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">PDF f(x) — N(μ=${mu}, σ²=${sig * sig})</text>
            <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
            <path d="${shadeD}" fill="rgba(52,211,153,0.3)" stroke="none"/>
            <path d="${curveD}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="${cutX}" y1="${lyT + 10}" x2="${cutX}" y2="${lyB}" stroke="#34d399" stroke-width="2" stroke-dasharray="3 3"/>
            <circle cx="${cutX}" cy="${cutY}" r="4.5" fill="#34d399"/>
            <text x="${cutX}" y="${Math.max(38, cutY - 7)}" fill="#34d399" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="middle">x=${x} (Z=${z.toFixed(2)})</text>
            ${ticksL}

            <!-- Right Chart: CDF Φ(z) -->
            <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Cumulative CDF Φ(z) = P(Z ≤ z)</text>
            <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <line x1="${rxL}" y1="${ryT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
            <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
            <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
            <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
            <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
            <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>

            <path d="${cdfD}" fill="none" stroke="#34d399" stroke-width="2.5"/>
            <line x1="${rxL}" y1="${curZy}" x2="${curZx}" y2="${curZy}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
            <line x1="${curZx}" y1="${curZy}" x2="${curZx}" y2="${ryB}" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle cx="${curZx}" cy="${curZy}" r="5.5" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${curZx}" y="${Math.max(38, curZy - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">Φ(${z.toFixed(2)})=${phi.toFixed(4)}</text>
            ${ticksR}
          `;
        }

        [sm, ss, sx].forEach((s) => s.addEventListener("input", update));
        container.querySelector("#ch2m8-slide92").addEventListener("click", () => {
          sm.value = 170;
          ss.value = 10;
          sx.value = 150;
          update();
        });
        container.querySelector("#ch2m8-slide90").addEventListener("click", () => {
          sm.value = 170;
          ss.value = 10;
          sx.value = 183;
          update();
        });
        container.querySelector("#ch2m8-slide91").addEventListener("click", () => {
          sm.value = 170;
          ss.value = 10;
          sx.value = 150;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 2.9: Functions of a Random Variable & Inverse Transform (Slides 95–98)
    // ------------------------------------------------------------------------
    {
      id: "ch2-m9",
      num: "2.9",
      title: "Functions of a Random Variable Y = g(X) & Inverse Transform",
      slides: "Slides 95–98 / 462",
      section: "2.3 Functions of a Random Variable",
      theoryTitle: "CDF Method (X = Z²), Jacobian Rule & Inverse Transform X = F⁻¹(U)",
      theoryLead:
        "How do we find the distribution of Y = g(X)? Chapter 2 concludes with the CDF Method, Linear Normal Transformations (Proposition A), Monotone Jacobian Rule (Proposition B), and the Probability Integral / Inverse Transform (Propositions C & D)!",
      formulaLabel: "Slides 95–98 Key Transformation Results",
      formulaTex:
        "Z \\sim N(0,1),\\; X=Z^2 \\implies f_X(x) = \\frac{x^{-1/2}e^{-x/2}}{\\sqrt{2\\pi}} \\quad\\Big|\\quad U \\sim U[0,1] \\implies X = F^{-1}(U) \\sim F",
      keyPoints: [
        "Slide 95–96 Example C (X = Z²): F_X(x) = P(−√x ≤ Z ≤ √x) = Φ(√x) − Φ(−√x) ⇒ differentiating gives the Chi-Square(1) density f_X(x) = x⁻¹/² e⁻ˣ/² / √(2π) for x ≥ 0.",
        "Proposition A (Slide 97): If X ~ N(μ, σ²) and Y = aX + b, then Y ~ N(aμ + b, a²σ²).",
        "Proposition B (Slide 97): For strictly monotone g, f_Y(y) = f_X(g⁻¹(y)) |d/dy g⁻¹(y)|.",
        "Propositions C & D (Slide 98): If X has continuous CDF F, then Z = F(X) ~ U[0, 1]. Conversely, if U ~ U[0, 1], then X = F⁻¹(U) has CDF F!"
      ],
      exampleTitle: "Interactive Inverse Transform Sampler X = F⁻¹(U) & X = Z² Explorer",
      exampleText:
        "Scrub U ∈ (0, 1) or generate 50 Uniform[0, 1] draws to watch Proposition D transform uniform rays U on the vertical axis through F(x) onto target random variable draws X = F⁻¹(U) on the horizontal axis!",
      labTitle: "Proposition D Inverse Transform X = F⁻¹(U) & X = Z² Lab",
      labSubtitle: "Slides 95–98: Universal Random Variate Generation via F⁻¹(U)",
      liveCalc(container) {
        const itu = container.querySelector("#it-u");
        if (!itu) return [];
        const u = parseFloat(itu.value);
        if (!isFinite(u)) return [];
        const act = container.querySelector("[data-tmode].active");
        const mode = act ? act.dataset.tmode : "inv";
        if (mode === "inv") {
          if (u >= 1) return [];
          const x = -Math.log(1 - u);
          return [
            {
              label: "Target CDF (Exponential, λ = 1)",
              tex: String.raw`F(x)=1-e^{-x}`
            },
            {
              label: "Invert: solve F(x) = u",
              tex: String.raw`x=F^{-1}(u)=-\ln(1-u)`
            },
            {
              label: "Plug in the uniform draw",
              tex: String.raw`x=-\ln(1-${u.toFixed(2)})=-\ln(${(1 - u).toFixed(2)})=${x.toFixed(3)}`
            }
          ];
        }
        const x = u * 3.5;
        if (x <= 0) return [];
        const sq = Math.sqrt(x);
        const fx = (Math.pow(x, -0.5) * Math.exp(-x / 2)) / Math.sqrt(2 * Math.PI);
        return [
          {
            label: "x from slider",
            tex: String.raw`x=3.5\,u=3.5\cdot${u.toFixed(2)}=${x.toFixed(2)}`
          },
          {
            label: "Symmetric roots of X = Z²",
            tex: String.raw`z=\pm\sqrt{x}=\pm\sqrt{${x.toFixed(2)}}=\pm${sq.toFixed(3)}`
          },
          {
            label: "Transformed density (Chi-Square(1))",
            tex: String.raw`f_X(x)=\frac{x^{-1/2}e^{-x/2}}{\sqrt{2\pi}}=\frac{${x.toFixed(2)}^{-1/2}\cdot e^{-${(x / 2).toFixed(3)}}}{\sqrt{2\pi}}=${fx.toFixed(4)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Single Uniform Draw u ∈ (0, 1)</span><span class="control-val" id="it-u-v">u = 0.65</span></div>
              <input type="range" id="it-u" min="0.05" max="0.95" step="0.02" value="0.65">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Transformation View</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-tmode="inv">Prop C & D: U ~ U[0,1] ↔ X = F⁻¹(U)</button>
                <button class="btn-action" data-tmode="z2">Slide 96: Z ~ N(0,1) → X = Z²</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch2m9-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip" id="ch2m9-metrics"></div>
          </div>
        `;

        let tmode = "inv";
        const su = container.querySelector("#it-u");
        const svg = container.querySelector("#ch2m9-svg");
        const metrics = container.querySelector("#ch2m9-metrics");

        function update() {
          const u = parseFloat(su.value);
          container.querySelector("#it-u-v").textContent = `u = ${u.toFixed(2)}`;

          const lxL = 50, lxR = 335, lyB = 205, lyT = 45;
          const rxL = 390, rxR = 665, ryB = 205, ryT = 45;
          const rH = ryB - ryT;

          if (tmode === "inv") {
            // Target Exponential(λ=1) PDF & CDF
            const xVal = -Math.log(1 - u);
            const xMax = 4.0;
            const xClamped = Math.min(xMax, xVal);

            const lxMap = (x) => lxL + (x / xMax) * (lxR - lxL);
            const lyMap = (d) => lyB - d * 145;
            const rxMap = (x) => rxL + (x / xMax) * (rxR - rxL);
            const ryMap = (p) => ryB - Math.min(1, Math.max(0, p)) * rH;

            // Left: Target PDF f(x) = e^{-x}
            let pdfPath = "";
            let shadeD = `M ${lxL} ${lyB} `;
            for (let xv = 0; xv <= xMax; xv += 0.08) {
              const d = Math.exp(-xv);
              const px = lxMap(xv);
              const py = lyMap(d);
              pdfPath += (xv === 0 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
              if (xv <= xClamped) {
                shadeD += `L ${px.toFixed(1)},${py.toFixed(1)} `;
              }
            }
            const cutLX = lxMap(xClamped);
            const cutLY = lyMap(Math.exp(-xClamped));
            shadeD += `L ${cutLX.toFixed(1)} ${cutLY.toFixed(1)} L ${cutLX.toFixed(1)} ${lyB} Z`;

            let ticksL = "";
            [0, 1, 2, 3, 4].forEach((xv) => {
              const tx = lxMap(xv);
              ticksL += `
                <line x1="${tx}" y1="${lyB}" x2="${tx}" y2="${lyB + 4}" stroke="#64748b"/>
                <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${xv}</text>
              `;
            });

            // Right: CDF F(x) = 1 - e^{-x} & Inversion
            let cdfPath = "";
            for (let xv = 0; xv <= xMax; xv += 0.08) {
              const fv = 1 - Math.exp(-xv);
              const px = rxMap(xv);
              const py = ryMap(fv);
              cdfPath += (xv === 0 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
            }

            // Background rays
            let rays = "";
            for (let i = 1; i <= 7; i++) {
              const ui = i / 8;
              const xi = -Math.log(1 - ui);
              if (xi <= xMax) {
                const rxi = rxMap(xi);
                const ryi = ryMap(ui);
                rays += `
                  <line x1="${rxL}" y1="${ryi.toFixed(1)}" x2="${rxi.toFixed(1)}" y2="${ryi.toFixed(1)}" stroke="rgba(56,189,248,0.18)" stroke-width="1"/>
                  <line x1="${rxi.toFixed(1)}" y1="${ryi.toFixed(1)}" x2="${rxi.toFixed(1)}" y2="${ryB}" stroke="rgba(52,211,153,0.22)" stroke-width="1"/>
                  <circle cx="${rxi.toFixed(1)}" cy="${ryB}" r="2.5" fill="#34d399" opacity="0.6"/>
                `;
              }
            }

            const curRX = rxMap(xClamped);
            const curRY = ryMap(u);

            let ticksR = "";
            [0, 1, 2, 3, 4].forEach((xv) => {
              const tx = rxMap(xv);
              ticksR += `
                <line x1="${tx}" y1="${ryB}" x2="${tx}" y2="${ryB + 4}" stroke="#64748b"/>
                <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${xv}</text>
              `;
            });

            svg.innerHTML = `
              <!-- Left: Target PDF -->
              <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">Target PDF f(x) = e⁻ˣ (Area = U = ${u.toFixed(2)})</text>
              <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
              <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
              <path d="${shadeD}" fill="rgba(52,211,153,0.3)" stroke="none"/>
              <path d="${pdfPath}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
              <line x1="${cutLX}" y1="${lyT + 10}" x2="${cutLX}" y2="${lyB}" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 3"/>
              <circle cx="${cutLX}" cy="${cutLY}" r="4.5" fill="#34d399"/>
              <text x="${cutLX}" y="${Math.max(38, cutLY - 7)}" fill="#34d399" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="middle">x=${xVal.toFixed(2)}</text>
              ${ticksL}

              <!-- Right: CDF & Inversion -->
              <text x="${(rxL + rxR) / 2}" y="24" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Cumulative CDF F(x) & Inversion F⁻¹(U)</text>
              <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
              <line x1="${rxL}" y1="${lyT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
              <text x="${rxL - 6}" y="${ryB + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0</text>
              <text x="${rxL - 6}" y="${(ryB + ryT) / 2 + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">0.5</text>
              <text x="${rxL - 6}" y="${ryT + 4}" fill="#64748b" font-family="JetBrains Mono" font-size="9" text-anchor="end">1.0</text>
              <line x1="${rxL}" y1="${ryT}" x2="${rxR}" y2="${ryT}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>
              <line x1="${rxL}" y1="${(ryB + ryT) / 2}" x2="${rxR}" y2="${(ryB + ryT) / 2}" stroke="rgba(148,163,184,0.15)" stroke-dasharray="2 2"/>

              ${rays}
              <path d="${cdfPath}" fill="none" stroke="#c084fc" stroke-width="2.5"/>
              <line x1="${rxL}" y1="${curRY}" x2="${curRX}" y2="${curRY}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
              <line x1="${curRX}" y1="${curRY}" x2="${curRX}" y2="${ryB}" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>
              <circle cx="${rxL}" cy="${curRY}" r="4.5" fill="#fbbf24"/>
              <circle cx="${curRX}" cy="${curRY}" r="5.5" fill="#fff" stroke="#c084fc" stroke-width="2"/>
              <circle cx="${curRX}" cy="${ryB}" r="5" fill="#34d399"/>
              <text x="${rxL - 8}" y="${curRY + 4}" fill="#fbbf24" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="end">U=${u.toFixed(2)}</text>
              <text x="${curRX}" y="${Math.max(38, curRY - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="9.5" font-weight="700" text-anchor="middle">F(${xVal.toFixed(2)})=${u.toFixed(2)}</text>
              ${ticksR}
            `;

            metrics.innerHTML = `
              <div class="metric-box">
                <span class="m-label">Uniform Input U ~ U[0,1]</span>
                <span class="m-val" style="color:var(--accent-amber)">${u.toFixed(2)}</span>
                <span class="m-sub">Proposition C: F(X) ~ U[0,1]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Transformed X = F⁻¹(U)</span>
                <span class="m-val" style="color:var(--accent-emerald)">${xVal.toFixed(3)}</span>
                <span class="m-sub">Proposition D: P(X ≤ x) = F(x) = U</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Target PDF Density f(X)</span>
                <span class="m-val" style="color:var(--accent-cyan)">${(1 - u).toFixed(3)}</span>
                <span class="m-sub">e⁻ˣ = 1 − U</span>
              </div>
            `;
          } else {
            // Slide 95-96: X = Z^2 where Z ~ N(0,1)
            const xVal = u * 3.5;
            const sqX = Math.sqrt(xVal);
            const fx = (Math.pow(xVal, -0.5) * Math.exp(-xVal / 2)) / Math.sqrt(2 * Math.PI);

            const lxMap = (zv) => lxL + ((zv + 3) / 6.0) * (lxR - lxL);
            const lyMap = (zv) => lyB - Math.exp(-0.5 * zv * zv) * 140;

            let zCurve = "";
            let shadeD = `M ${lxMap(-Math.min(3, sqX)).toFixed(1)} ${lyB} `;
            for (let zv = -3; zv <= 3.001; zv += 0.08) {
              const px = lxMap(zv);
              const py = lyMap(zv);
              zCurve += (zv === -3 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
              if (zv >= -sqX && zv <= sqX) {
                shadeD += `L ${px.toFixed(1)},${py.toFixed(1)} `;
              }
            }
            shadeD += `L ${lxMap(Math.min(3, sqX)).toFixed(1)} ${lyMap(Math.min(3, sqX)).toFixed(1)} L ${lxMap(Math.min(3, sqX)).toFixed(1)} ${lyB} Z`;

            const cutL1 = lxMap(-Math.min(3, sqX));
            const cutL2 = lxMap(Math.min(3, sqX));

            let ticksL = "";
            [-3, -2, -1, 0, 1, 2, 3].forEach((zv) => {
              const tx = lxMap(zv);
              ticksL += `
                <line x1="${tx}" y1="${lyB}" x2="${tx}" y2="${lyB + 4}" stroke="#64748b"/>
                <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${zv}</text>
              `;
            });

            // Right: Chi-Square(1) density f_X(x)
            const rxMap = (xv) => rxL + (xv / 4.0) * (rxR - rxL);
            const ryMap = (d) => lyB - Math.min(1.4, d) * 110;

            let chiCurve = "";
            for (let xv = 0.12; xv <= 4.0; xv += 0.08) {
              const d = (Math.pow(xv, -0.5) * Math.exp(-xv / 2)) / Math.sqrt(2 * Math.PI);
              const cx = rxMap(xv);
              const cy = ryMap(d);
              chiCurve += (xv === 0.12 ? "M" : "L") + `${cx.toFixed(1)},${cy.toFixed(1)} `;
            }

            const curChiX = rxMap(xVal);
            const curChiY = ryMap(fx);

            let ticksR = "";
            [0, 1, 2, 3, 4].forEach((xv) => {
              const tx = rxMap(xv);
              ticksR += `
                <line x1="${tx}" y1="${ryB}" x2="${tx}" y2="${ryB + 4}" stroke="#64748b"/>
                <text x="${tx}" y="222" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5" text-anchor="middle">${xv}</text>
              `;
            });

            svg.innerHTML = `
              <!-- Left Chart: PDF of Z -->
              <text x="${(lxL + lxR) / 2}" y="24" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="middle">Input PDF Z ~ N(0,1) & Area P(|Z| ≤ √x)</text>
              <line x1="${lxL}" y1="${lyB}" x2="${lxR}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
              <line x1="${lxL}" y1="${lyT}" x2="${lxL}" y2="${lyB}" stroke="#475569" stroke-width="1.5"/>
              <path d="${shadeD}" fill="rgba(52,211,153,0.3)" stroke="none"/>
              <path d="${zCurve}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
              <line x1="${cutL1}" y1="${lyT + 12}" x2="${cutL1}" y2="${lyB}" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 3"/>
              <line x1="${cutL2}" y1="${lyT + 12}" x2="${cutL2}" y2="${lyB}" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 3"/>
              <text x="${cutL1}" y="${lyT + 8}" fill="#34d399" font-family="JetBrains Mono" font-size="9" text-anchor="middle">−√x=${(-sqX).toFixed(2)}</text>
              <text x="${cutL2}" y="${lyT + 8}" fill="#34d399" font-family="JetBrains Mono" font-size="9" text-anchor="middle">+√x=${sqX.toFixed(2)}</text>
              ${ticksL}

              <!-- Right Chart: Chi-Square Density -->
              <text x="${(rxL + rxR) / 2}" y="24" fill="#c084fc" font-size="11" font-weight="700" text-anchor="middle">Transformed PDF X = Z² (Slide 96 Chi-Square)</text>
              <line x1="${rxL}" y1="${ryB}" x2="${rxR}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
              <line x1="${rxL}" y1="${lyT}" x2="${rxL}" y2="${ryB}" stroke="#475569" stroke-width="1.5"/>
              <path d="${chiCurve}" fill="none" stroke="#c084fc" stroke-width="2.5"/>
              <line x1="${curChiX}" y1="${curChiY}" x2="${curChiX}" y2="${ryB}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
              <circle cx="${curChiX}" cy="${curChiY}" r="5.5" fill="#fbbf24"/>
              <text x="${curChiX}" y="${Math.max(38, curChiY - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">x=${xVal.toFixed(2)}</text>
              ${ticksR}
            `;

            metrics.innerHTML = `
              <div class="metric-box">
                <span class="m-label">Cutoff Value x = Z²</span>
                <span class="m-val" style="color:var(--accent-amber)">${xVal.toFixed(2)}</span>
                <span class="m-sub">Range [0, 3.5]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Symmetric Roots ±√x</span>
                <span class="m-val" style="color:var(--accent-emerald)">±${sqX.toFixed(3)}</span>
                <span class="m-sub">Two Z values map to X = ${xVal.toFixed(2)}</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Transformed PDF f_X(x)</span>
                <span class="m-val" style="color:var(--accent-violet)">${fx.toFixed(4)}</span>
                <span class="m-sub">Slide 96: x⁻¹/² ϕ(√x)</span>
              </div>
            `;
          }
        }

        su.addEventListener("input", update);
        container.querySelectorAll("[data-tmode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-tmode]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            tmode = btn.dataset.tmode;
            update();
          });
        });

        update();
      }
    }
  ]
};
