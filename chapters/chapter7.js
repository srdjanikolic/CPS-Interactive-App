// ============================================================================
// CHAPTER 7: DESCRIPTIVE DATA ANALYSIS AND CONFIDENCE INTERVALS
// Slides 248–345 / 463 (PDF Pages 1–98)
// ============================================================================

const CH7MATH = {
  lnGamma(z) {
    if (z <= 0) return 0;
    const g = 7;
    const p = [
      0.99999999999980993,
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.13857109526572012,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    if (z < 0.5) {
      return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - this.lnGamma(1 - z);
    }
    z -= 1;
    let x = p[0];
    for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  },

  normPdf(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  },

  normCdf(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
    const p =
      d *
      t *
      (0.31938153 +
        t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
    return z > 0 ? 1 - p : p;
  },

  normQuantile(p) {
    let lo = -6,
      hi = 6;
    for (let i = 0; i < 55; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.normCdf(mid) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  },

  regGammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) {
      let sum = 1 / a;
      let del = sum;
      for (let n = 1; n <= 120; n++) {
        del *= x / (a + n);
        sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-10) break;
      }
      return sum * Math.exp(-x + a * Math.log(x) - this.lnGamma(a));
    } else {
      let b = x + 1 - a;
      let c = 1 / 1e-30;
      let d = 1 / b;
      let h = d;
      for (let i = 1; i <= 120; i++) {
        const an = -i * (i - a);
        b += 2;
        d = an * d + b;
        if (Math.abs(d) < 1e-30) d = 1e-30;
        c = b + an / c;
        if (Math.abs(c) < 1e-30) c = 1e-30;
        d = 1 / d;
        const del = d * c;
        h *= del;
        if (Math.abs(del - 1) < 1e-10) break;
      }
      return 1 - Math.exp(-x + a * Math.log(x) - this.lnGamma(a)) * h;
    }
  },

  chiSqPdf(u, nu) {
    if (u <= 0) return 0;
    const half = nu / 2;
    return Math.exp((half - 1) * Math.log(u) - u / 2 - half * Math.log(2) - this.lnGamma(half));
  },

  chiSqQuantile(p, nu) {
    let lo = 0.0001,
      hi = Math.max(40, nu * 4);
    for (let i = 0; i < 65; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.regGammaP(nu / 2, mid / 2) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  },

  betacf(a, b, x) {
    const MAXIT = 120,
      EPS = 1e-10,
      FPMIN = 1e-30;
    const qab = a + b,
      qap = a + 1,
      qam = a - 1;
    let c = 1,
      d = 1 - (qab * x) / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  },

  regBetaI(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(
      this.lnGamma(a + b) -
        this.lnGamma(a) -
        this.lnGamma(b) +
        a * Math.log(x) +
        b * Math.log(1 - x)
    );
    if (x < (a + 1) / (a + b + 2)) return (bt * this.betacf(a, b, x)) / a;
    return 1 - (bt * this.betacf(b, a, 1 - x)) / b;
  },

  tPdf(t, nu) {
    return Math.exp(
      this.lnGamma((nu + 1) / 2) -
        this.lnGamma(nu / 2) -
        0.5 * Math.log(nu * Math.PI) -
        ((nu + 1) / 2) * Math.log(1 + (t * t) / nu)
    );
  },

  tCdf(t, nu) {
    const x = nu / (nu + t * t);
    const p = 0.5 * this.regBetaI(x, nu / 2, 0.5);
    return t >= 0 ? 1 - p : p;
  },

  tQuantile(p, nu) {
    let lo = -25,
      hi = 25;
    for (let i = 0; i < 60; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.tCdf(mid, nu) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  },

  // Slide 266 EPA Mileage Dataset (100 cars)
  MPG: [
    36.3, 41.0, 36.9, 37.1, 44.9, 36.8, 30.0, 37.2, 42.1, 36.7, 32.7, 37.3, 41.2, 36.6,
    32.9, 36.5, 33.2, 37.4, 37.5, 33.6, 40.5, 36.5, 37.6, 33.9, 40.2, 36.4, 37.7,
    37.7, 40.0, 34.2, 36.2, 37.9, 36.0, 37.9, 35.9, 38.2, 38.3, 35.7, 35.6, 35.1, 38.5,
    39.0, 35.5, 34.8, 38.6, 39.4, 35.3, 34.4, 38.8, 39.7, 36.3, 36.8, 32.5, 36.4,
    40.5, 36.6, 36.1, 38.2, 38.4, 39.3, 41.0, 31.8, 37.3, 33.1, 37.0, 37.6, 37.0, 38.7,
    39.0, 35.8, 37.0, 37.2, 40.7, 37.4, 37.1, 37.8, 35.9, 35.6, 36.7, 34.5, 37.1, 40.3,
    36.7, 37.0, 33.9, 40.1, 38.0, 35.2, 34.8, 39.5, 39.9, 36.9, 32.9,
    33.8, 39.8, 34.0, 36.8, 35.0, 38.1, 36.9
  ]
};

window.CHAPTER_7 = {
  id: "ch7",
  badge: "Ch 7",
  title: "Chapter 7: Descriptive Data Analysis & Confidence Intervals",
  subtitle: "Slides 248–345 • Descriptive Statistics, Normality Checks, Point Estimation & Confidence Intervals",
  pdfFile: "SlidesCourse2026-2027Chapter7.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 7.1: Sampling, Location & Variability Measures (Slides 248–267)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m1",
      num: "7.1",
      title: "Simple Random Samples, Location (x̄, x̃, Mode) & Variability (r, s², s)",
      slides: "Slides 248–267 / 463",
      section: "7.1–7.2. Introduction & Descriptive Data Analysis",
      theoryTitle: "Summarizing Samples: Center, Spread, Empirical Rule & Chebyshev's Rule",
      theoryLead:
        "Because observing an entire population X ~ f(x) is rarely feasible, we draw a simple random sample X₁, …, Xₙ with joint density f(x₁)⋯f(xₙ) (Slide 252) to estimate population parameters (like μ) using sample statistics (like X̄ and realized x̄, Slide 253). Quantitative samples are summarized by location measures (mean x̄, median x̃, mode) and variability measures (range r, variance s², standard deviation s).",
      formulaLabel: "Slides 256, 257 & 261 Sample Mean, Median & Sample Variance Shortcut",
      formulaTex: String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i, \qquad \tilde{x} = \begin{cases}x_{((n+1)/2)} & n\text{ odd}\\ \frac{1}{2}(x_{(n/2)}+x_{(n/2+1)}) & n\text{ even}\end{cases}, \qquad s^2 = \frac{1}{n-1}\sum_{i=1}^n (x_i-\bar{x})^2 = \frac{\sum_{i=1}^n x_i^2 - n\bar{x}^2}{n-1}`,
      keyPoints: [
        "Slide 259 Physical Meaning of Location Measures: The Mean x̄ is the center of gravity (point of balance), the Median x̃ splits the area into two 50% halves, and the Mode is the peak frequency.",
        "Slides 261–263 Sample Variance Shortcut: For sample {1, 3, 2, 2, 4} (n = 5), ∑ xᵢ = 12 and ∑ xᵢ² = 34, giving s² = (34 − 12²/5)/4 = (34 − 28.8)/4 = 1.30 and s = √1.30 = 1.1402.",
        "Slide 264 Empirical Rule (Symmetric Mound-Shaped Data): ≈ 68% of observations lie within x̄ ± s, ≈ 95% within x̄ ± 2s, and almost all (≈ 99.7%) within x̄ ± 3s.",
        "Slide 265 Chebyshev's Rule (ANY Dataset): At least 1 − 1/k² of observations lie within x̄ ± ks: at least 3/4 (75%) within x̄ ± 2s and at least 8/9 (88.9%) within x̄ ± 3s."
      ],
      exampleTitle: "Interactive Slide Datasets & Empirical vs. Chebyshev Interval Inspector",
      exampleText:
        "Switch between the course slide examples ({4,6,1,2,3}, {1,3,2,2,4}, {4,6,1,2,3,3}, or the 100-car EPA `mpg` dataset on Slide 266) and adjust k to compare x̄ ± ks coverage against Empirical and Chebyshev bounds!",
      labTitle: "Location (x̄, x̃, Mode), Variance s² & Empirical/Chebyshev Coverage Lab",
      labSubtitle: "Slides 256–267: Live Computation on Course Examples & 100-Car EPA Mileage Data",

      renderLab(container) {
        const datasets = {
          s263: { name: "Slide 263: {1, 3, 2, 2, 4}", data: [1, 3, 2, 2, 4] },
          s256: { name: "Slide 256: {4, 6, 1, 2, 3}", data: [4, 6, 1, 2, 3] },
          s258: { name: "Slide 258: {4, 6, 1, 2, 3, 3}", data: [4, 6, 1, 2, 3, 3] },
          mpg: { name: "Slide 266: EPA 100 Cars (mpg)", data: CH7MATH.MPG }
        };

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Course Slide Dataset</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-ds="s263">{1,3,2,2,4}</button>
                <button class="btn-action" data-ds="s256">{4,6,1,2,3}</button>
                <button class="btn-action" data-ds="s258">{4,6,1,2,3,3}</button>
                <button class="btn-action" data-ds="mpg">EPA mpg (n=100)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Outlier / Last Observation Tweaker (Δxₙ)</span>
                <span class="control-val" id="ch7m1-dx-v">Δxₙ = +0.0</span>
              </div>
              <input type="range" id="ch7m1-dx" min="-3.0" max="8.0" step="0.5" value="0.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Interval Multiplier k in [x̄ − ks, x̄ + ks]</span>
                <span class="control-val" id="ch7m1-k-v">k = 2.0 (Chebyshev ≥ 75%)</span>
              </div>
              <input type="range" id="ch7m1-k" min="1.0" max="3.0" step="0.5" value="2.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Location: Mean, Median, Mode</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m1-loc">x̄ = 2.40, x̃ = 2.00</span>
                <span class="m-sub" id="ch7m1-mode">Mode = 2 • Balance vs 50% split</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Variability: s², s &amp; Range</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m1-var">s² = 1.300, s = 1.140</span>
                <span class="m-sub" id="ch7m1-rng">Range r = 3.00, ∑xᵢ=12, ∑xᵢ²=34</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Coverage in [x̄ − ks, x̄ + ks]</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m1-cov">5 / 5 (100.0%)</span>
                <span class="m-sub" id="ch7m1-rules">Empirical ≈ 95% • Chebyshev ≥ 75.0%</span>
              </div>
            </div>
          </div>
        `;

        let curKey = "s263";
        const dsBtns = container.querySelectorAll("[data-ds]");
        const sDx = container.querySelector("#ch7m1-dx");
        const sK = container.querySelector("#ch7m1-k");
        const svg = container.querySelector("#ch7m1-svg");

        function getActiveData() {
          const base = datasets[curKey].data.slice();
          const dx = parseFloat(sDx.value);
          base[base.length - 1] = +(base[base.length - 1] + dx).toFixed(4);
          return base;
        }

        function draw() {
          const dx = parseFloat(sDx.value);
          const k = parseFloat(sK.value);
          const arr = getActiveData();
          const n = arr.length;
          const sorted = arr.slice().sort((a, b) => a - b);

          container.querySelector("#ch7m1-dx-v").textContent = `Δxₙ = ${dx >= 0 ? "+" : ""}${dx.toFixed(1)}`;
          const cheb = k > 1 ? Math.max(0, 1 - 1 / (k * k)) : 0;
          container.querySelector("#ch7m1-k-v").textContent =
            `k = ${k.toFixed(1)} (Chebyshev ≥ ${(cheb * 100).toFixed(1)}%)`;

          const sumX = arr.reduce((a, b) => a + b, 0);
          const sumX2 = arr.reduce((a, b) => a + b * b, 0);
          const xbar = sumX / n;
          const med =
            n % 2 === 1
              ? sorted[(n - 1) / 2]
              : 0.5 * (sorted[n / 2 - 1] + sorted[n / 2]);

          // Mode
          const counts = {};
          let maxC = 0;
          arr.forEach((v) => {
            const key = v.toFixed(2);
            counts[key] = (counts[key] || 0) + 1;
            if (counts[key] > maxC) maxC = counts[key];
          });
          let modeStr = "None (all unique)";
          if (maxC > 1) {
            const modes = Object.keys(counts)
              .filter((key) => counts[key] === maxC)
              .map((key) => parseFloat(key));
            modeStr = modes.slice(0, 3).join(", ");
          }

          const s2 = (sumX2 - n * xbar * xbar) / (n - 1);
          const s = Math.sqrt(Math.max(0, s2));
          const r = sorted[n - 1] - sorted[0];

          const lo = xbar - k * s;
          const hi = xbar + k * s;
          const inside = arr.filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9).length;

          container.querySelector("#ch7m1-loc").textContent = `x̄ = ${xbar.toFixed(2)}, x̃ = ${med.toFixed(2)}`;
          container.querySelector("#ch7m1-mode").textContent = `Mode = ${modeStr} • n = ${n}`;
          container.querySelector("#ch7m1-var").textContent = `s² = ${s2.toFixed(3)}, s = ${s.toFixed(3)}`;
          container.querySelector("#ch7m1-rng").textContent = `Range r = ${r.toFixed(2)} • ∑xᵢ=${sumX.toFixed(1)}, ∑xᵢ²=${sumX2.toFixed(1)}`;
          container.querySelector("#ch7m1-cov").textContent = `${inside} / ${n} (${((inside / n) * 100).toFixed(1)}%)`;
          const empPct = k === 1 ? "68%" : k === 2 ? "95%" : k === 3 ? "99.7%" : `${((2 * CH7MATH.normCdf(k) - 1) * 100).toFixed(1)}%`;
          container.querySelector("#ch7m1-rules").textContent =
            `Empirical ≈ ${empPct} • Chebyshev ≥ ${(cheb * 100).toFixed(1)}%`;

          // Store computed metrics on container dataset for liveCalc
          container.dataset.n = n;
          container.dataset.sumx = sumX.toFixed(2);
          container.dataset.sumx2 = sumX2.toFixed(2);
          container.dataset.xbar = xbar.toFixed(3);
          container.dataset.med = med.toFixed(3);
          container.dataset.s2 = s2.toFixed(4);
          container.dataset.s = s.toFixed(4);
          container.dataset.k = k.toFixed(1);

          const xL = 55,
            xR = 665,
            yB = 195,
            yT = 40;
          const W = xR - xL;
          const minV = Math.min(sorted[0], lo) - 0.8;
          const maxV = Math.max(sorted[n - 1], hi) + 0.8;
          const vx = (v) => xL + ((v - minV) / (maxV - minV)) * W;

          const loPx = vx(lo);
          const hiPx = vx(hi);
          const meanPx = vx(xbar);
          const medPx = vx(med);

          let visuals = "";
          if (n <= 15) {
            // Dot plot with stacked dots
            const stack = {};
            sorted.forEach((v) => {
              const key = v.toFixed(1);
              stack[key] = (stack[key] || 0) + 1;
              const level = stack[key];
              const cx = vx(v);
              const cy = yB - 18 - (level - 1) * 24;
              const inB = v >= lo - 1e-9 && v <= hi + 1e-9;
              visuals += `
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" fill="${inB ? "#38bdf8" : "#fb7185"}" stroke="#070b14" stroke-width="1.5"/>
                <text x="${cx.toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" fill="#070b14" font-family="JetBrains Mono" font-size="9.5" font-weight="800" text-anchor="middle">${v.toFixed(1)}</text>
              `;
            });
          } else {
            // Histogram for n = 100 MPG
            const bins = 10;
            const bMin = 30.0,
              bMax = Math.max(45.0, sorted[n - 1] + 0.1);
            const bw = (bMax - bMin) / bins;
            const bCounts = new Array(bins).fill(0);
            sorted.forEach((v) => {
              const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - bMin) / bw)));
              bCounts[idx]++;
            });
            const maxB = Math.max(...bCounts, 1);
            for (let b = 0; b < bins; b++) {
              const x0 = vx(bMin + b * bw);
              const x1 = vx(bMin + (b + 1) * bw);
              const bh = (bCounts[b] / maxB) * 130;
              visuals += `
                <rect x="${x0.toFixed(1)}" y="${(yB - bh).toFixed(1)}" width="${Math.max(2, x1 - x0 - 2).toFixed(1)}" height="${bh.toFixed(1)}" fill="rgba(56,189,248,0.45)" stroke="#38bdf8" stroke-width="1.2"/>
              `;
            }
          }

          svg.innerHTML = `
            <text x="360" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              ${datasets[curKey].name} — Balance Point x̄ (Cyan) vs. Median x̃ (Amber) &amp; x̄ ± ${k.toFixed(1)}s Band
            </text>
            <rect x="${Math.max(xL, loPx).toFixed(1)}" y="${yT}" width="${Math.max(0, Math.min(xR, hiPx) - Math.max(xL, loPx)).toFixed(1)}" height="${yB - yT}" fill="rgba(52,211,153,0.13)" stroke="rgba(52,211,153,0.45)" stroke-dasharray="4,3"/>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="2"/>
            ${visuals}

            <line x1="${meanPx}" y1="${yT}" x2="${meanPx}" y2="${yB + 8}" stroke="#38bdf8" stroke-width="2.5"/>
            <polygon points="${meanPx},${yB + 2} ${meanPx - 8},${yB + 16} ${meanPx + 8},${yB + 16}" fill="#38bdf8"/>
            <text x="${meanPx}" y="${yT + 12}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">Mean x̄=${xbar.toFixed(2)}</text>

            <line x1="${medPx}" y1="${yT + 18}" x2="${medPx}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
            <text x="${medPx}" y="${yT + 28}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">Median x̃=${med.toFixed(2)}</text>

            <text x="${Math.max(xL + 28, loPx)}" y="${yB + 32}" fill="#34d399" font-family="JetBrains Mono" font-size="10" text-anchor="middle">x̄−${k}s = ${lo.toFixed(2)}</text>
            <text x="${Math.min(xR - 28, hiPx)}" y="${yB + 32}" fill="#34d399" font-family="JetBrains Mono" font-size="10" text-anchor="middle">x̄+${k}s = ${hi.toFixed(2)}</text>
          `;
        }

        dsBtns.forEach((btn) =>
          btn.addEventListener("click", () => {
            curKey = btn.dataset.ds;
            dsBtns.forEach((b) => b.classList.toggle("active", b === btn));
            sDx.value = "0.0";
            draw();
          })
        );
        [sDx, sK].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const n = parseInt(container.dataset.n || "5", 10);
        const sumX = parseFloat(container.dataset.sumx || "12");
        const sumX2 = parseFloat(container.dataset.sumx2 || "34");
        const xbar = parseFloat(container.dataset.xbar || "2.4");
        const s2 = parseFloat(container.dataset.s2 || "1.3");
        const s = parseFloat(container.dataset.s || "1.1402");
        const k = parseFloat(container.dataset.k || "2.0");
        if (isNaN(n) || isNaN(xbar)) return [];

        return [
          {
            label: "Sample mean x̄ (Slide 256)",
            tex: String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{${n}} x_i = \frac{${sumX.toFixed(2)}}{${n}} = ${xbar.toFixed(3)}`
          },
          {
            label: "Sample variance s² & standard deviation s (Slides 261–263)",
            tex: String.raw`s^2 = \frac{\sum x_i^2 - n\bar{x}^2}{n-1} = \frac{${sumX2.toFixed(2)} - ${n}(${xbar.toFixed(3)})^2}{${n - 1}} = ${s2.toFixed(4)}, \qquad s = \sqrt{${s2.toFixed(4)}} = ${s.toFixed(4)}`
          },
          {
            label: "Interval [x̄ − ks, x̄ + ks] & Chebyshev bound 1 − 1/k² (Slide 265)",
            tex: String.raw`\bar{x} \pm ${k.toFixed(1)}s = [${(xbar - k * s).toFixed(2)},\; ${(xbar + k * s).toFixed(2)}], \qquad 1 - \frac{1}{${k.toFixed(1)}^2} = ${((1 - 1 / (k * k)) * 100).toFixed(1)}\%`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.2: Measures of Relative Standing: Percentiles, Quartiles & Z-Scores (Slides 268–272)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m2",
      num: "7.2",
      title: "Relative Standing: Percentiles, Quartiles (Q_L, Q_U) & Z-Scores",
      slides: "Slides 268–272 / 463",
      section: "7.2. Descriptive Data Analysis",
      theoryTitle: "Locating Individual Observations: Fractional Order l = p(n+1) & Z-Score",
      theoryLead:
        "Measures of relative standing describe where an observation lies relative to the rest of the dataset. The 100p-th percentile puts 100p% of the distribution to its left, with special cases Q_L (25th), median x̃ (50th), and Q_U (75th) (Slide 268). In small samples, Slide 269 defines index l = p(n + 1) = m + f and either rounds [l] or linearly interpolates x_(m) + f·(x_(m+1) − x_(m)) (R `type=6`, SAS `pctldef=4`).",
      formulaLabel: "Slide 269 Fractional Order Interpolation & Slide 272 Sample/Population Z-Scores",
      formulaTex: String.raw`l = p(n+1) = m + f \implies Q_p = x_{(m)} + f\bigl(x_{(m+1)} - x_{(m)}\bigr), \qquad z = \frac{x - \bar{x}}{s}, \qquad Z = \frac{X - \mu}{\sigma}`,
      keyPoints: [
        "Slide 270 Small-Sample Quartile Example {4, 6, 7, 8, 9} (n = 5): For Q_L (p = 0.25), l = (1/4)(5 + 1) = 1.5. Rounding gives Q_L = x_(2) = 6 (`quantile(w, 0.25)`), whereas fractional order (`type=6`) gives Q_L = x_(1) + 0.5(x_(2) − x_(1)) = 4 + 0.5(6 − 4) = 5!",
        "Slide 271 EPA 100-Car Quantiles (`type=6` / SAS `pctldef=4`): Q₁ = 35.625 (25%), Median = 37.000 (50%), Q₃ = 38.375 (75%), 90% = 40.190, 95% = 40.985.",
        "Slide 272 Sample vs. Population Z-Score: z = (x − x̄)/s measures how many sample standard deviations x lies above (z > 0) or below (z < 0) the sample mean x̄.",
        "Outlier Detection via Z-Scores: Under the Empirical Rule, observations with |z| > 2 lie outside the central 95%, and |z| > 3 indicates a strong outlier."
      ],
      exampleTitle: "Interactive Percentile Interpolator (`type=6` vs. Rounding) & Z-Score Gauge",
      exampleText:
        "Scrub percentile p ∈ [0.05, 0.95] and observation value x on either Slide 270's sample {4, 6, 7, 8, 9} or Slide 271's 100-car `mpg` dataset to compare rounded vs. fractional quantiles and compute z = (x − x̄)/s.",
      labTitle: "Small-Sample Percentile Interpolation (l = p(n+1)) & Z-Score Lab",
      labSubtitle: "Slides 268–272: Comparing R Default vs. type=6 (SAS pctldef=4) and Z-Scores",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Dataset Selection</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-qds="w">Slide 270: w = {4,6,7,8,9}</button>
                <button class="btn-action" data-qds="mpg">Slide 271: EPA mpg (n=100)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Target Proportion (p)</span>
                <span class="control-val" id="ch7m2-p-v">p = 0.25 (Q_L, 25th)</span>
              </div>
              <input type="range" id="ch7m2-p" min="0.05" max="0.95" step="0.05" value="0.25">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Observation x for Z-Score</span>
                <span class="control-val" id="ch7m2-x-v">x = 8.0</span>
              </div>
              <input type="range" id="ch7m2-x" min="4.0" max="9.0" step="0.1" value="8.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m2-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Fractional Index l = p(n+1)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m2-l">l = 1.50 (m=1, f=0.50)</span>
                <span class="m-sub" id="ch7m2-lsub">Between x₍₁₎ = 4 and x₍₂₎ = 6</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Interpolated (type=6) vs. Rounded</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m2-q">Q_p = 5.000 (type=6)</span>
                <span class="m-sub" id="ch7m2-qsub">Rounded x_([l]) = 6.000</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Sample Z-Score (Slide 272)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m2-z">z = +0.620</span>
                <span class="m-sub" id="ch7m2-zsub">Right of mean (x̄ = 6.80, s = 1.924)</span>
              </div>
            </div>
          </div>
        `;

        let mode = "w";
        const btns = container.querySelectorAll("[data-qds]");
        const sP = container.querySelector("#ch7m2-p");
        const sX = container.querySelector("#ch7m2-x");
        const svg = container.querySelector("#ch7m2-svg");

        function draw() {
          const raw = mode === "w" ? [4, 6, 7, 8, 9] : CH7MATH.MPG;
          const sorted = raw.slice().sort((a, b) => a - b);
          const n = sorted.length;
          const p = parseFloat(sP.value);
          const xVal = parseFloat(sX.value);

          let pLabel = `${Math.round(p * 100)}th Percentile`;
          if (Math.abs(p - 0.25) < 0.001) pLabel = "Q_L, 25th";
          else if (Math.abs(p - 0.5) < 0.001) pLabel = "Median x̃, 50th";
          else if (Math.abs(p - 0.75) < 0.001) pLabel = "Q_U, 75th";
          container.querySelector("#ch7m2-p-v").textContent = `p = ${p.toFixed(2)} (${pLabel})`;
          container.querySelector("#ch7m2-x-v").textContent = `x = ${xVal.toFixed(1)}`;

          const l = p * (n + 1);
          const m = Math.max(1, Math.min(n - 1, Math.floor(l)));
          const f = Math.max(0, Math.min(1, l - m));
          const xm = sorted[m - 1];
          const xm1 = sorted[m];
          const qType6 = xm + f * (xm1 - xm);
          const rIdx = Math.max(1, Math.min(n, Math.round(l)));
          const qRound = sorted[rIdx - 1];

          const xbar = sorted.reduce((a, b) => a + b, 0) / n;
          const s = Math.sqrt(sorted.reduce((a, b) => a + (b - xbar) ** 2, 0) / (n - 1));
          const z = (xVal - xbar) / s;

          container.querySelector("#ch7m2-l").textContent = `l = ${l.toFixed(2)} (m=${m}, f=${f.toFixed(2)})`;
          container.querySelector("#ch7m2-lsub").textContent = `Between x₍${m}₎ = ${xm.toFixed(1)} and x₍${m + 1}₎ = ${xm1.toFixed(1)}`;
          container.querySelector("#ch7m2-q").textContent = `Q_p = ${qType6.toFixed(3)} (type=6)`;
          container.querySelector("#ch7m2-qsub").textContent = `Rounded x_([l]) = x₍${rIdx}₎ = ${qRound.toFixed(2)}`;
          container.querySelector("#ch7m2-z").textContent = `z = ${z >= 0 ? "+" : ""}${z.toFixed(3)}`;
          container.querySelector("#ch7m2-zsub").textContent =
            `${z >= 0 ? "Right" : "Left"} of mean (x̄ = ${xbar.toFixed(2)}, s = ${s.toFixed(3)})`;

          container.dataset.n = n;
          container.dataset.p = p.toFixed(2);
          container.dataset.l = l.toFixed(2);
          container.dataset.m = m;
          container.dataset.f = f.toFixed(2);
          container.dataset.xm = xm.toFixed(2);
          container.dataset.xm1 = xm1.toFixed(2);
          container.dataset.q6 = qType6.toFixed(3);
          container.dataset.x = xVal.toFixed(2);
          container.dataset.xbar = xbar.toFixed(3);
          container.dataset.s = s.toFixed(3);
          container.dataset.z = z.toFixed(3);

          const xL = 60,
            xR = 650;
          const minV = sorted[0] - 0.5;
          const maxV = sorted[n - 1] + 0.5;
          const vx = (v) => xL + ((v - minV) / (maxV - minV)) * (xR - xL);

          let orderNodes = "";
          if (n <= 10) {
            sorted.forEach((v, i) => {
              const cx = vx(v);
              const isBracket = i + 1 === m || i + 1 === m + 1;
              orderNodes += `
                <circle cx="${cx.toFixed(1)}" cy="105" r="${isBracket ? 12 : 9}" fill="${isBracket ? "#38bdf8" : "#1e293b"}" stroke="#38bdf8" stroke-width="2"/>
                <text x="${cx.toFixed(1)}" y="109" fill="${isBracket ? "#070b14" : "#f8fafc"}" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">${v}</text>
                <text x="${cx.toFixed(1)}" y="132" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">x₍${i + 1}₎</text>
              `;
            });
          } else {
            // Empirical quantile curve for n=100
            let pts = [];
            sorted.forEach((v, i) => {
              const cx = vx(v);
              const cy = 135 - ((i + 1) / (n + 1)) * 90;
              pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
            });
            orderNodes = `<polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${pts.join(" ")}"/>`;
          }

          const qPx = vx(qType6);
          const xPx = vx(xVal);
          const meanPx = vx(xbar);

          svg.innerHTML = `
            <text x="355" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Top: Order Statistics &amp; Fractional Quantile Q_${p.toFixed(2)} = ${qType6.toFixed(2)} • Bottom: Standardized Z-Score Axis
            </text>
            <line x1="${xL}" y1="105" x2="${xR}" y2="105" stroke="#334155" stroke-width="2"/>
            ${orderNodes}

            <line x1="${qPx}" y1="62" x2="${qPx}" y2="135" stroke="#34d399" stroke-width="2.5"/>
            <circle cx="${qPx}" cy="62" r="5" fill="#34d399"/>
            <text x="${qPx}" y="53" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">
              Q_${p.toFixed(2)} = ${qType6.toFixed(2)} (l=${l.toFixed(2)})
            </text>

            <!-- Bottom Z-score axis -->
            <line x1="${xL}" y1="200" x2="${xR}" y2="200" stroke="#475569" stroke-width="2"/>
            <line x1="${meanPx}" y1="175" x2="${meanPx}" y2="215" stroke="#818cf8" stroke-width="2" stroke-dasharray="3,3"/>
            <text x="${meanPx}" y="228" fill="#818cf8" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">z = 0 (x̄=${xbar.toFixed(2)})</text>

            <line x1="${meanPx}" y1="192" x2="${xPx}" y2="192" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="${xPx}" cy="192" r="6.5" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${xPx}" y="176" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
              x=${xVal.toFixed(1)} → z=${z >= 0 ? "+" : ""}${z.toFixed(2)}
            </text>
          `;
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            mode = btn.dataset.qds;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            if (mode === "w") {
              sX.min = "4.0";
              sX.max = "9.0";
              sX.value = "8.0";
            } else {
              sX.min = "30.0";
              sX.max = "44.9";
              sX.value = "40.2";
            }
            draw();
          })
        );
        [sP, sX].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.n) return [];
        return [
          {
            label: "Fractional order index l = p(n + 1) (Slides 269–270)",
            tex: String.raw`l = p(n + 1) = ${d.p}(${d.n} + 1) = ${d.l} = ${d.m} + ${d.f}`
          },
          {
            label: "Linearly interpolated percentile (R type=6 / SAS pctldef=4)",
            tex: String.raw`Q_{${d.p}} = x_{(${d.m})} + ${d.f}\bigl(x_{(${parseInt(d.m, 10) + 1})} - x_{(${d.m})}\bigr) = ${d.xm} + ${d.f}(${d.xm1} - ${d.xm}) = ${d.q6}`
          },
          {
            label: "Sample z-score evaluation (Slide 272)",
            tex: String.raw`z = \frac{x - \bar{x}}{s} = \frac{${d.x} - ${d.xbar}}{${d.s}} = ${d.z}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.3: Graphical Presentation & Assessing Normality (Slides 273–294)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m3",
      num: "7.3",
      title: "Graphical Displays, Boxplot (IQR) & Assessing Normality (Q-Q Plot)",
      slides: "Slides 273–294 / 463",
      section: "7.2. Descriptive Data Analysis",
      theoryTitle: "Histogram, Boxplot Five-Number Summary & Three Normality Checks",
      theoryLead:
        "Slides 273–294 present graphical tools for qualitative data (frequency tables, e.g., 50 computer sales on Slides 274–276) and quantitative data (stem-and-leaf plots, histograms, and box-plots showing Min, Q_L, Median, Q_U, Max and IQR = Q_U − Q_L). Because so many statistical procedures assume normality, Slide 289 introduces three descriptive normality diagnostics!",
      formulaLabel: "Slide 284 Interquartile Range & Slide 289 Three Normality Diagnostics",
      formulaTex: String.raw`IQR = Q_U - Q_L, \qquad \text{Under Normality:}\quad \frac{IQR}{s} \approx \frac{1.349\sigma}{\sigma} \approx 1.3, \qquad \text{Q-Q Plot: } x_{(i)} \text{ vs. } \Phi^{-1}\!\left(\frac{i - 0.375}{n + 0.25}\right)`,
      keyPoints: [
        "Slides 274–276 Qualitative Frequency Table (`table(Comput)`, n = 50): Apple 13 (26%), Compaq 12 (24%), Packard Bell 11 (22%), IBM 9 (18%), Gateway 2000 5 (10%).",
        "Slides 277–288 Quantitative Plots on 100 Cars (`mpg`): Stem-and-leaf (`stem(mpg, scale=2)`), Histogram with 10 bins (`breaks=seq(30,45,by=1.5)`), and Box-plot with Min = 30.0, Q_L = 35.625, Median = 37.00, Q_U = 38.375, Max = 44.90, and IQR = 2.750.",
        "Slide 289 Three Methods to Assess Normality: (1) Bell-shaped Histogram/Stem-and-leaf, (2) Check whether IQR / s ≈ 1.3, and (3) Normal Probability (Q-Q) Plot of ordered values x_(i) against theoretical standard normal quantiles.",
        "Slides 291–294 `mpg` Normality Check: For the 100 cars, IQR / s = 2.75 / 2.4179 = 1.1374 (reasonably close to 1.3) and the Q-Q points follow `qqline(mpg)` closely except for two mild tail outliers (30.0 and 44.9)."
      ],
      exampleTitle: "Interactive 3-in-1 Normality Lab: Histogram + Boxplot + Normal Q-Q Plot",
      exampleText:
        "Switch between the Slide 290 EPA `mpg` dataset (n = 100), a Skewed Exponential dataset, and a Heavy-Tailed dataset, or adjust histogram bin width to inspect the Histogram, Boxplot, IQR/s ratio, and Normal Q-Q Plot side-by-side!",
      labTitle: "EPA 100-Car Mileage: Histogram, Boxplot & Normal Q-Q Plot Diagnostics",
      labSubtitle: "Slides 281–294: Checking Bell Shape, IQR / s ≈ 1.3 & Q-Q Linearity",

      renderLab(container) {
        // Pre-generate deterministic skewed & heavy-tailed comparison samples
        const skewedData = CH7MATH.MPG.map((v, i) => +(30 + Math.pow((v - 29.5) / 6, 2.2) * 3.2).toFixed(2));
        const heavyData = CH7MATH.MPG.map((v, i) => {
          const z = (v - 37.0) / 2.42;
          return +(37.0 + z * (1 + 0.45 * z * z) * 1.4).toFixed(2);
        });

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Sample Distribution</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-nds="mpg">Slide 290: EPA mpg (n=100)</button>
                <button class="btn-action" data-nds="skew">Right-Skewed Sample</button>
                <button class="btn-action" data-nds="heavy">Heavy-Tailed Sample</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Number of Histogram Classes (Slide 281: 5–20)</span>
                <span class="control-val" id="ch7m3-bins-v">10 bins (Slide 282)</span>
              </div>
              <input type="range" id="ch7m3-bins" min="5" max="18" step="1" value="10">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m3-svg" viewBox="0 0 700 255"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Boxplot 5-Number Summary</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m3-five">Q_L=35.63, x̃=37.00, Q_U=38.38</span>
                <span class="m-sub" id="ch7m3-fivesub">Min = 30.00, Max = 44.90 • IQR = 2.750</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Normality Check: IQR / s</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m3-iqrs">IQR / s = 1.1374</span>
                <span class="m-sub" id="ch7m3-iqrsub">Slide 291: 2.750 / 2.4179 (Target ≈ 1.3)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Q-Q Plot Linearity (r_QQ)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m3-qqr">r = 0.991 (Approximately Normal)</span>
                <span class="m-sub" id="ch7m3-qqsub">Points hug theoretical normal line</span>
              </div>
            </div>
          </div>
        `;

        let curDs = "mpg";
        const dsBtns = container.querySelectorAll("[data-nds]");
        const sBins = container.querySelector("#ch7m3-bins");
        const svg = container.querySelector("#ch7m3-svg");

        function quantileType6(sorted, p) {
          const n = sorted.length;
          const l = p * (n + 1);
          const m = Math.max(1, Math.min(n - 1, Math.floor(l)));
          const f = Math.max(0, Math.min(1, l - m));
          return sorted[m - 1] + f * (sorted[m] - sorted[m - 1]);
        }

        function draw() {
          const numBins = parseInt(sBins.value, 10);
          container.querySelector("#ch7m3-bins-v").textContent =
            numBins === 10 && curDs === "mpg" ? "10 bins (Slide 282)" : `${numBins} bins`;

          const data = curDs === "mpg" ? CH7MATH.MPG : curDs === "skew" ? skewedData : heavyData;
          const sorted = data.slice().sort((a, b) => a - b);
          const n = sorted.length;

          const xbar = sorted.reduce((a, b) => a + b, 0) / n;
          const s = Math.sqrt(sorted.reduce((a, b) => a + (b - xbar) ** 2, 0) / (n - 1));
          const qL = quantileType6(sorted, 0.25);
          const med = quantileType6(sorted, 0.5);
          const qU = quantileType6(sorted, 0.75);
          const iqr = qU - qL;
          const ratio = iqr / s;

          container.querySelector("#ch7m3-five").textContent =
            `Q_L=${qL.toFixed(2)}, x̃=${med.toFixed(2)}, Q_U=${qU.toFixed(2)}`;
          container.querySelector("#ch7m3-fivesub").textContent =
            `Min = ${sorted[0].toFixed(2)}, Max = ${sorted[n - 1].toFixed(2)} • IQR = ${iqr.toFixed(3)}`;
          container.querySelector("#ch7m3-iqrs").textContent = `IQR / s = ${ratio.toFixed(4)}`;
          container.querySelector("#ch7m3-iqrsub").textContent =
            `${iqr.toFixed(3)} / ${s.toFixed(4)} (Normal benchmark ≈ 1.3)`;

          container.dataset.ql = qL.toFixed(3);
          container.dataset.qu = qU.toFixed(3);
          container.dataset.iqr = iqr.toFixed(3);
          container.dataset.s = s.toFixed(4);
          container.dataset.ratio = ratio.toFixed(4);

          // Left panel: Histogram + Normal overlay + horizontal Boxplot above
          const hL = 45,
            hR = 340,
            hW = hR - hL,
            yT = 72,
            yB = 210,
            hH = yB - yT;
          const minV = curDs === "mpg" ? 30.0 : sorted[0];
          const maxV = curDs === "mpg" ? 45.0 : sorted[n - 1] + 0.01;
          const bw = (maxV - minV) / numBins;
          const counts = new Array(numBins).fill(0);
          sorted.forEach((v) => {
            const idx = Math.min(numBins - 1, Math.max(0, Math.floor((v - minV) / bw)));
            counts[idx]++;
          });
          const maxC = Math.max(...counts, 1);

          let bars = "";
          for (let b = 0; b < numBins; b++) {
            const bx = hL + (b / numBins) * hW;
            const bWidth = hW / numBins - 1.5;
            const bh = (counts[b] / maxC) * hH;
            bars += `<rect x="${bx.toFixed(1)}" y="${(yB - bh).toFixed(1)}" width="${bWidth.toFixed(1)}" height="${bh.toFixed(1)}" fill="rgba(56,189,248,0.42)" stroke="#38bdf8" stroke-width="1"/>`;
          }

          // Normal overlay curve
          let normPts = [];
          const peakC = (n * bw) / (s * Math.sqrt(2 * Math.PI));
          const scaleMax = Math.max(maxC, peakC);
          for (let i = 0; i <= 80; i++) {
            const v = minV + (i / 80) * (maxV - minV);
            const cEst = n * bw * (CH7MATH.normPdf((v - xbar) / s) / s);
            const cx = hL + ((v - minV) / (maxV - minV)) * hW;
            const cy = yB - (cEst / scaleMax) * hH;
            normPts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
          }

          // Horizontal boxplot at y = 46
          const vx = (v) => hL + ((v - minV) / (maxV - minV)) * hW;
          const fLo = Math.max(sorted[0], qL - 1.5 * iqr);
          const fHi = Math.min(sorted[n - 1], qU + 1.5 * iqr);
          let outliers = "";
          sorted.forEach((v) => {
            if (v < fLo || v > fHi) {
              outliers += `<circle cx="${vx(v).toFixed(1)}" cy="46" r="3" fill="none" stroke="#fb7185" stroke-width="1.5"/>`;
            }
          });

          // Right panel: Normal Q-Q Plot (Slides 291 & 294)
          const qL_px = 395,
            qR_px = 665,
            qW = qR_px - qL_px,
            qT = 40,
            qB = 210,
            qH = qB - qT;
          const qx = (z) => qL_px + ((z + 2.7) / 5.4) * qW;
          const qy = (v) => qB - ((v - sorted[0]) / (sorted[n - 1] - sorted[0] + 1e-6)) * qH;

          let qqDots = "";
          let covZ = 0,
            vz = 0,
            vy = 0;
          const zArr = [];
          for (let i = 0; i < n; i++) {
            const p_i = (i + 1 - 0.375) / (n + 0.25);
            const z_i = CH7MATH.normQuantile(p_i);
            zArr.push(z_i);
            covZ += z_i * (sorted[i] - xbar);
            vz += z_i * z_i;
            vy += (sorted[i] - xbar) ** 2;
            qqDots += `<circle cx="${qx(z_i).toFixed(1)}" cy="${qy(sorted[i]).toFixed(1)}" r="2.4" fill="#34d399" fill-opacity="0.8"/>`;
          }
          const rQQ = covZ / Math.sqrt(vz * vy);
          container.querySelector("#ch7m3-qqr").textContent =
            `r = ${rQQ.toFixed(3)} (${rQQ > 0.98 ? "Approximately Normal" : "Non-Normal Departure"})`;

          // qqline through (z_0.25, Q_L) and (z_0.75, Q_U)
          const slope = iqr / (2 * 0.67449);
          const yAtNeg25 = med + slope * -2.5;
          const yAtPos25 = med + slope * 2.5;

          svg.innerHTML = `
            <text x="${(hL + hR) / 2}" y="20" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Slides 282, 285 &amp; 293: Boxplot + Histogram + Normal Curve
            </text>
            <!-- Boxplot strip -->
            <line x1="${vx(fLo).toFixed(1)}" y1="46" x2="${vx(fHi).toFixed(1)}" y2="46" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,2"/>
            <line x1="${vx(fLo).toFixed(1)}" y1="40" x2="${vx(fLo).toFixed(1)}" y2="52" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="${vx(fHi).toFixed(1)}" y1="40" x2="${vx(fHi).toFixed(1)}" y2="52" stroke="#94a3b8" stroke-width="1.5"/>
            <rect x="${vx(qL).toFixed(1)}" y="37" width="${Math.max(4, vx(qU) - vx(qL)).toFixed(1)}" height="18" fill="rgba(129,140,248,0.35)" stroke="#818cf8" stroke-width="1.5"/>
            <line x1="${vx(med).toFixed(1)}" y1="37" x2="${vx(med).toFixed(1)}" y2="55" stroke="#fbbf24" stroke-width="2.5"/>
            ${outliers}

            <!-- Histogram -->
            <line x1="${hL}" y1="${yB}" x2="${hR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            ${bars}
            <polyline fill="none" stroke="#fbbf24" stroke-width="2.2" points="${normPts.join(" ")}"/>
            <text x="${(hL + hR) / 2}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">Value (${minV.toFixed(1)} to ${maxV.toFixed(1)})</text>

            <!-- Normal Q-Q Plot -->
            <text x="${(qL_px + qR_px) / 2}" y="20" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Slides 291 &amp; 294: Normal Q-Q Plot (qqnorm &amp; qqline)
            </text>
            <rect x="${qL_px}" y="${qT}" width="${qW}" height="${qH}" fill="rgba(15,23,42,0.5)" stroke="#334155" stroke-width="1.2"/>
            <line x1="${qx(-2.5).toFixed(1)}" y1="${qy(yAtNeg25).toFixed(1)}" x2="${qx(2.5).toFixed(1)}" y2="${qy(yAtPos25).toFixed(1)}" stroke="#fb7185" stroke-width="2" stroke-dasharray="4,3"/>
            ${qqDots}
            <text x="${(qL_px + qR_px) / 2}" y="${qB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">Theoretical Normal Quantiles z ∈ [−2.5, +2.5]</text>
          `;
        }

        dsBtns.forEach((btn) =>
          btn.addEventListener("click", () => {
            curDs = btn.dataset.nds;
            dsBtns.forEach((b) => b.classList.toggle("active", b === btn));
            draw();
          })
        );
        sBins.addEventListener("input", draw);
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.iqr) return [];
        return [
          {
            label: "Interquartile Range IQR (Slide 284)",
            tex: String.raw`IQR = Q_U - Q_L = ${d.qu} - ${d.ql} = ${d.iqr}`
          },
          {
            label: "Normality diagnostic ratio IQR / s (Slides 289, 291 & 292)",
            tex: String.raw`\frac{IQR}{s} = \frac{${d.iqr}}{${d.s}} = ${d.ratio} \qquad (\text{Normal benchmark } \approx 1.3)`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.4: Statistical Inference: Point Estimators, Bias, MVUE & MSE (Slides 295–300)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m4",
      num: "7.4",
      title: "Point Estimation: Bias b(θ), MVUE & Mean Squared Error MSE(θ̂)",
      slides: "Slides 295–300 / 463",
      section: "7.3. Statistical Inference",
      theoryTitle: "Evaluating Point Estimators via Sampling Distributions: Unbiasedness, MVUE & MSE",
      theoryLead:
        "A point estimator θ̂ is a function of the random sample Y₁, …, Yₙ whose probability distribution is called its sampling distribution (Slides 295–297). Ideally, we want θ̂ to be centered at the true parameter θ (unbiased: E[θ̂] = θ) and tightly concentrated (Minimum Variance Unbiased Estimator, MVUE). When trading off bias against variance, we minimize the Mean Squared Error MSE(θ̂) = E[(θ̂ − θ)²] = V(θ̂) + b²(θ) (Slide 300)!",
      formulaLabel: "Slides 297–300 Bias b(θ), MVUE & Mean Squared Error Decomposition",
      formulaTex: String.raw`b(\theta) = E[\hat{\theta}] - \theta, \qquad \text{Var}(\bar{Y}) = \frac{\sigma^2}{n}\;(\text{MVUE}), \qquad \text{MSE}(\hat{\theta}) = E\bigl[(\hat{\theta}-\theta)^2\bigr] = V(\hat{\theta}) + b^2(\theta)`,
      keyPoints: [
        "Slide 295 Estimator vs. Estimate: An estimator θ̂ (such as Ȳ or S²) is a random variable; a numerical value computed from observed data is a point estimate.",
        "Slides 297–298 Unbiasedness & Bias: θ̂ is unbiased if E[θ̂] = θ, i.e., bias b(θ) = E[θ̂] − θ = 0. Both Ȳ (for μ) and S² (for σ²) are unbiased: E[Ȳ] = μ and E[S²] = σ².",
        "Slide 299 Minimum Variance Unbiased Estimator (MVUE): Among all unbiased estimators of θ, the MVUE has the smallest variance V(θ̂). For a normal population, Ȳ is the MVUE of μ with Var(Ȳ) = σ²/n.",
        "Slide 300 Bias–Variance Tradeoff (MSE): Sometimes a slightly biased estimator has much smaller variance; MSE = V(θ̂) + b²(θ) combines variance and squared bias into one total error metric."
      ],
      exampleTitle: "Interactive Slide 298–300 Sampling Distribution Comparator: Estimator A vs. Estimator B",
      exampleText:
        "Adjust the Bias b(θ) and Standard Deviation SD(θ̂_B) of Estimator B relative to the unbiased MVUE Estimator A (b_A = 0, SD_A = 1.0) to see how their sampling densities f(A) and f(B) and MSE = V(θ̂) + b²(θ) compare!",
      labTitle: "Unbiased MVUE vs. Biased Estimator & MSE = V(θ̂) + b²(θ) Lab",
      labSubtitle: "Slides 298–300: Visualizing Sampling Distributions f(A), f(B) and the Bias–Variance Tradeoff",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Estimator A SD (Unbiased: b_A = 0)</span>
                <span class="control-val" id="ch7m4-sda-v">SD(θ̂_A) = 1.00 (V_A = 1.00)</span>
              </div>
              <input type="range" id="ch7m4-sda" min="0.5" max="2.0" step="0.1" value="1.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Estimator B Bias b_B(θ) = E[θ̂_B] − θ</span>
                <span class="control-val" id="ch7m4-bb-v">b_B(θ) = +0.80</span>
              </div>
              <input type="range" id="ch7m4-bb" min="-2.0" max="2.0" step="0.1" value="0.8">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Estimator B SD(θ̂_B)</span>
                <span class="control-val" id="ch7m4-sdb-v">SD(θ̂_B) = 0.70 (V_B = 0.49)</span>
              </div>
              <input type="range" id="ch7m4-sdb" min="0.4" max="2.2" step="0.1" value="0.7">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m4-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Estimator A (Unbiased)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m4-msea">MSE(A) = 1.000</span>
                <span class="m-sub" id="ch7m4-subA">V(A) = 1.000 + b_A² = 0.000</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Estimator B (Slide 300 MSE)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch7m4-mseb">MSE(B) = 1.130</span>
                <span class="m-sub" id="ch7m4-subB">V(B) = 0.490 + b_B² = 0.640</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Optimal Estimator Verdict</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m4-win">A Wins (Lower MSE)</span>
                <span class="m-sub" id="ch7m4-winsub">Relative efficiency = 1.130</span>
              </div>
            </div>
          </div>
        `;

        const sSda = container.querySelector("#ch7m4-sda");
        const sBb = container.querySelector("#ch7m4-bb");
        const sSdb = container.querySelector("#ch7m4-sdb");
        const svg = container.querySelector("#ch7m4-svg");

        function draw() {
          const sdA = parseFloat(sSda.value);
          const bB = parseFloat(sBb.value);
          const sdB = parseFloat(sSdb.value);

          const vA = sdA * sdA;
          const vB = sdB * sdB;
          const mseA = vA;
          const mseB = vB + bB * bB;

          container.querySelector("#ch7m4-sda-v").textContent = `SD(θ̂_A) = ${sdA.toFixed(2)} (V_A = ${vA.toFixed(2)})`;
          container.querySelector("#ch7m4-bb-v").textContent = `b_B(θ) = ${bB >= 0 ? "+" : ""}${bB.toFixed(2)}`;
          container.querySelector("#ch7m4-sdb-v").textContent = `SD(θ̂_B) = ${sdB.toFixed(2)} (V_B = ${vB.toFixed(2)})`;

          container.querySelector("#ch7m4-msea").textContent = `MSE(A) = ${mseA.toFixed(3)}`;
          container.querySelector("#ch7m4-subA").textContent = `V(A) = ${vA.toFixed(3)} + b_A² = 0.000`;
          container.querySelector("#ch7m4-mseb").textContent = `MSE(B) = ${mseB.toFixed(3)}`;
          container.querySelector("#ch7m4-subB").textContent = `V(B) = ${vB.toFixed(3)} + b_B² = ${(bB * bB).toFixed(3)}`;

          const aWins = mseA <= mseB;
          container.querySelector("#ch7m4-win").textContent = aWins
            ? "A Wins (Lower MSE)"
            : "B Wins (Bias–Variance Tradeoff!)";
          container.querySelector("#ch7m4-winsub").textContent =
            Math.abs(bB) < 0.01
              ? `Both unbiased → ${sdA <= sdB ? "A" : "B"} is MVUE (Slide 299)`
              : `MSE ratio MSE(B)/MSE(A) = ${(mseB / mseA).toFixed(3)}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 38;
          const W = xR - xL,
            H = yB - yT;
          const xMax = 4.5;
          const tx = (x) => xL + ((x + xMax) / (2 * xMax)) * W;
          const maxD = Math.max(1 / (sdA * Math.sqrt(2 * Math.PI)), 1 / (sdB * Math.sqrt(2 * Math.PI)), 0.6);
          const ty = (d) => yB - (d / (maxD * 1.1)) * H;

          let ptsA = [],
            ptsB = [];
          for (let i = 0; i <= 180; i++) {
            const x = -xMax + (i / 180) * (2 * xMax);
            const dA = CH7MATH.normPdf(x / sdA) / sdA;
            const dB = CH7MATH.normPdf((x - bB) / sdB) / sdB;
            ptsA.push(`${tx(x).toFixed(1)},${ty(dA).toFixed(1)}`);
            ptsB.push(`${tx(x).toFixed(1)},${ty(dB).toFixed(1)}`);
          }

          const zeroPx = tx(0);
          const bPx = tx(bB);

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slides 298–300: Sampling Distribution f(A) Centered at θ (Cyan) vs. f(B) Centered at μ_B = θ + b(θ) (Rose)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>

            <line x1="${zeroPx}" y1="${yT}" x2="${zeroPx}" y2="${yB}" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4,3"/>
            <text x="${zeroPx}" y="${yB + 18}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">True θ = μ_A</text>

            <line x1="${bPx}" y1="${yT + 14}" x2="${bPx}" y2="${yB}" stroke="#fb7185" stroke-width="1.8" stroke-dasharray="4,3"/>
            <text x="${bPx}" y="${yB + 32}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">μ_B = θ + (${bB.toFixed(1)})</text>

            <!-- Bias bracket -->
            ${
              Math.abs(bB) > 0.05
                ? `<line x1="${zeroPx}" y1="${yB - 14}" x2="${bPx}" y2="${yB - 14}" stroke="#fbbf24" stroke-width="3"/>
                   <text x="${(zeroPx + bPx) / 2}" y="${yB - 20}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">Bias b(θ)=${bB.toFixed(2)}</text>`
                : ""
            }

            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${ptsA.join(" ")}"/>
            <polyline fill="none" stroke="#fb7185" stroke-width="2.8" points="${ptsB.join(" ")}"/>
          `;
        }

        [sSda, sBb, sSdb].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sSda = container.querySelector("#ch7m4-sda");
        const sBb = container.querySelector("#ch7m4-bb");
        const sSdb = container.querySelector("#ch7m4-sdb");
        if (!sSda || !sBb || !sSdb) return [];
        const sdA = parseFloat(sSda.value);
        const bB = parseFloat(sBb.value);
        const sdB = parseFloat(sSdb.value);
        if (isNaN(sdA) || isNaN(bB) || isNaN(sdB)) return [];

        const vA = sdA * sdA;
        const vB = sdB * sdB;
        const mseB = vB + bB * bB;

        return [
          {
            label: "Unbiased Estimator A: b_A(θ) = 0 (Slides 297–299)",
            tex: String.raw`\text{MSE}(\hat{\theta}_A) = V(\hat{\theta}_A) + b_A^2(\theta) = ${sdA.toFixed(2)}^2 + 0^2 = ${vA.toFixed(4)}`
          },
          {
            label: "Estimator B Mean Squared Error decomposition (Slide 300)",
            tex: String.raw`\text{MSE}(\hat{\theta}_B) = V(\hat{\theta}_B) + b_B^2(\theta) = ${sdB.toFixed(2)}^2 + (${bB.toFixed(2)})^2 = ${vB.toFixed(3)} + ${(bB * bB).toFixed(3)} = ${mseB.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.5: Confidence Intervals for Mean μ: Cases 1, 2 & 3 (Slides 301–318)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m5",
      num: "7.5",
      title: "Confidence Intervals for Mean μ: Cases 1 (σ² Known), 2 (t_{n−1}) & 3 (CLT)",
      slides: "Slides 301–318 / 463",
      section: "7.4.1. Confidence Interval for μ",
      theoryTitle: "Three Cases for a 100(1 − α)% Confidence Interval [LCL(θ̂), UCL(θ̂)] for μ",
      theoryLead:
        "Because a point estimate θ̂ does not reveal how far it may be from θ, we construct a confidence interval [LCL(θ̂), UCL(θ̂)] that captures θ with probability 1 − α (e.g. 95% or 99%, Slide 301). For the population mean μ, Slide 302 distinguishes three cases depending on whether the population is normal, whether σ² is known, and whether n ≥ 30!",
      formulaLabel: "Slides 305, 309 & 316 Three Confidence Interval Formulas for μ",
      formulaTex: String.raw`\text{Case 1 (}\sigma^2\text{ known): }\bar{X} \pm z_{\alpha/2}\sqrt{\frac{\sigma^2}{n}}, \quad \text{Case 2 (}\sigma^2\text{ unknown): }\bar{X} \pm t_{n-1,\alpha/2}\sqrt{\frac{S^2}{n}}, \quad \text{Case 3 (}n\ge 30\text{): }\bar{X} \pm z_{\alpha/2}\sqrt{\frac{S^2}{n}}`,
      keyPoints: [
        "Slide 306 Case 1 Example (Copper Thread Force, X ~ N(μ, 0.8), σ² = 0.8 known): For n = 8 observations {29.4, 30.8, 30.6, 31.5, 32.1, 31.7, 30.3, 30.8}, x̄ = 30.90, so the 95% CI is 30.90 ± 1.96√(0.8/8) = [30.2802, 31.5198].",
        "Slides 310–312 Case 2 Example (Blood Pressure in mm Hg, Normal with σ² unknown): For n = 10 observations {123, 123, 114, 130, 119, 128, 122, 125, 120, 126}, x̄ = 123, s² = 21.5556, and t_{9, 0.025} = 2.262, yielding 123 ± 2.262√(21.56/10) = [119.68, 126.32].",
        "Slide 317 Case 3 Example (Fast-Food Meals per Week, Unknown Distribution, Large n = 180 ≥ 30): With x̄ = 0.82 and s² = 0.23, the CLT gives the approximate 95% CI: 0.82 ± 1.96√(0.23/180) = [0.75, 0.89].",
        "Slide 318 General Asymptotic CI: For any estimator θ̂ with (θ̂ − θ)/σ_{θ̂} ≈ N(0, 1), an approximate 100(1 − α)% CI is [θ̂ − z_{α/2}σ_{θ̂} ; θ̂ + z_{α/2}σ_{θ̂}]."
      ],
      exampleTitle: "Interactive Slide 306, 310 & 317 Confidence Interval Solver",
      exampleText:
        "Select any of the three worked examples from the slides (Copper Thread Case 1, Blood Pressure Case 2, or Fast-Food Meals Case 3) and adjust the confidence level 1 − α or sample size n to see how the critical multiplier and interval width respond!",
      labTitle: "Confidence Intervals for μ: Case 1 (Z), Case 2 (t_{n−1}) & Case 3 (Large-n CLT)",
      labSubtitle: "Slides 302–318: Reproducing Copper Thread, Blood Pressure & Fast-Food CIs",

      renderLab(container) {
        const cases = {
          c1: {
            title: "Case 1 (Slide 306): Copper Thread Force (σ² = 0.8 known, n = 8)",
            xbar: 30.9,
            v: 0.8,
            n: 8,
            useT: false,
            unit: "N"
          },
          c2: {
            title: "Case 2 (Slide 310): Systolic Blood Pressure (s² = 21.5556, n = 10)",
            xbar: 123.0,
            v: 21.5556,
            n: 10,
            useT: true,
            unit: "mm Hg"
          },
          c3: {
            title: "Case 3 (Slide 317): Fast-Food Meals/Week (s² = 0.23, n = 180 ≥ 30)",
            xbar: 0.82,
            v: 0.23,
            n: 180,
            useT: false,
            unit: "meals"
          }
        };

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Slide Case Study</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-cic="c1">Case 1: Copper (n=8)</button>
                <button class="btn-action" data-cic="c2">Case 2: Blood (n=10)</button>
                <button class="btn-action" data-cic="c3">Case 3: Fast-Food (n=180)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Confidence Level 100(1 − α)%</span>
                <span class="control-val" id="ch7m5-cl-v">95% (α = 0.05)</span>
              </div>
              <input type="range" id="ch7m5-cl" min="80" max="99" step="1" value="95">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size (n)</span>
                <span class="control-val" id="ch7m5-n-v">n = 8</span>
              </div>
              <input type="range" id="ch7m5-n" min="4" max="200" step="1" value="8">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m5-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Critical Multiplier</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m5-crit">z_{0.025} = 1.960</span>
                <span class="m-sub" id="ch7m5-se">Standard Error SE = 0.3162</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Margin of Error (ME)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m5-me">± 0.620</span>
                <span class="m-sub" id="ch7m5-width">Total CI Width = 1.240</span>
              </div>
              <div class="metric-box">
                <span class="m-label">100(1 − α)% Confidence Interval</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m5-ci">[30.280, 31.520]</span>
                <span class="m-sub" id="ch7m5-cisub">Slide 306 exact match!</span>
              </div>
            </div>
          </div>
        `;

        let curCase = "c1";
        const btns = container.querySelectorAll("[data-cic]");
        const sCl = container.querySelector("#ch7m5-cl");
        const sN = container.querySelector("#ch7m5-n");
        const svg = container.querySelector("#ch7m5-svg");

        function draw() {
          const cfg = cases[curCase];
          const cl = parseInt(sCl.value, 10);
          const alpha = (100 - cl) / 100;
          const n = parseInt(sN.value, 10);

          container.querySelector("#ch7m5-cl-v").textContent = `${cl}% (α = ${alpha.toFixed(2)})`;
          container.querySelector("#ch7m5-n-v").textContent = `n = ${n}`;

          const crit = cfg.useT
            ? CH7MATH.tQuantile(1 - alpha / 2, n - 1)
            : CH7MATH.normQuantile(1 - alpha / 2);
          const se = Math.sqrt(cfg.v / n);
          const me = crit * se;
          const lo = cfg.xbar - me;
          const hi = cfg.xbar + me;

          const critName = cfg.useT
            ? `t_{${n - 1}, ${(alpha / 2).toFixed(3)}} = ${crit.toFixed(3)}`
            : `z_${(alpha / 2).toFixed(3)} = ${crit.toFixed(3)}`;

          container.querySelector("#ch7m5-crit").textContent = critName;
          container.querySelector("#ch7m5-se").textContent = `Standard Error SE = √(${cfg.v.toFixed(2)}/${n}) = ${se.toFixed(4)}`;
          container.querySelector("#ch7m5-me").textContent = `± ${me.toFixed(4)}`;
          container.querySelector("#ch7m5-width").textContent = `Total CI Width = ${(2 * me).toFixed(4)}`;
          container.querySelector("#ch7m5-ci").textContent = `[${lo.toFixed(4)}, ${hi.toFixed(4)}]`;
          container.querySelector("#ch7m5-cisub").textContent = `Centered at x̄ = ${cfg.xbar.toFixed(2)} ${cfg.unit}`;

          container.dataset.case = curCase;
          container.dataset.xbar = cfg.xbar.toFixed(2);
          container.dataset.v = cfg.v.toFixed(4);
          container.dataset.n = n;
          container.dataset.crit = crit.toFixed(3);
          container.dataset.critsym = cfg.useT ? `t_{${n - 1}, ${(alpha / 2).toFixed(3)}}` : `z_{${(alpha / 2).toFixed(3)}}`;
          container.dataset.lo = lo.toFixed(4);
          container.dataset.hi = hi.toFixed(4);

          const xL = 55,
            xR = 665,
            yB = 185,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const xMax = 3.8;
          const tx = (z) => xL + ((z + xMax) / (2 * xMax)) * W;
          const ty = (d) => yB - (d / 0.42) * H;

          let pts = [],
            shade = [`${tx(-Math.min(xMax, crit)).toFixed(1)},${yB}`];
          for (let i = 0; i <= 160; i++) {
            const z = -xMax + (i / 160) * (2 * xMax);
            const d = cfg.useT ? CH7MATH.tPdf(z, n - 1) : CH7MATH.normPdf(z);
            pts.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
            if (z >= -crit && z <= crit) shade.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
          }
          shade.push(`${tx(Math.min(xMax, crit)).toFixed(1)},${yB}`);

          const cLoPx = tx(-Math.min(xMax, crit));
          const cHiPx = tx(Math.min(xMax, crit));
          const midPx = tx(0);

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              ${cfg.title}
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polygon points="${shade.join(" ")}" fill="rgba(52,211,153,0.25)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            <line x1="${cLoPx}" y1="${yT + 20}" x2="${cLoPx}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <line x1="${cHiPx}" y1="${yT + 20}" x2="${cHiPx}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <text x="${midPx}" y="${yB - 45}" fill="#f8fafc" font-family="JetBrains Mono" font-size="13" font-weight="800" text-anchor="middle">
              1 − α = ${cl}% Area
            </text>

            <!-- Physical CI Bracket below axis -->
            <line x1="${cLoPx}" y1="215" x2="${cHiPx}" y2="215" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="${midPx}" cy="215" r="5.5" fill="#38bdf8"/>
            <text x="${cLoPx}" y="236" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">LCL = ${lo.toFixed(2)}</text>
            <text x="${midPx}" y="236" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">x̄ = ${cfg.xbar.toFixed(2)}</text>
            <text x="${cHiPx}" y="236" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">UCL = ${hi.toFixed(2)}</text>
          `;
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            curCase = btn.dataset.cic;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            sN.value = cases[curCase].n;
            sCl.value = "95";
            draw();
          })
        );
        [sCl, sN].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.xbar) return [];
        return [
          {
            label: "Confidence interval formula substitution (Slides 305, 309 & 316)",
            tex: String.raw`\left[\bar{x} - ${d.critsym}\sqrt{\frac{${d.case === "c1" ? "\\sigma^2" : "s^2"}}{n}}\,;\; \bar{x} + ${d.critsym}\sqrt{\frac{${d.case === "c1" ? "\\sigma^2" : "s^2"}}{n}}\right] = \left[${d.xbar} \pm ${d.crit}\sqrt{\frac{${d.v}}{${d.n}}}\right] = [${d.lo},\; ${d.hi}]`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.6: Confidence Interval for a Proportion p (Slides 319–323)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m6",
      num: "7.6",
      title: "Confidence Interval for a Population Proportion p & Skin Cancer Study",
      slides: "Slides 319–323 / 463",
      section: "7.4.2. Confidence Interval for p",
      theoryTitle: "Asymptotic Wald Confidence Interval for a Bernoulli Proportion p",
      theoryLead:
        "For a Bernoulli population X ~ Bernoulli(p), E[X] = p and Var(X) = p(1 − p) (Slide 319). By the Central Limit Theorem, when nP̄ ≥ 5 and n(1 − P̄) ≥ 5, the sample proportion P̄ satisfies (P̄ − p) / √[p(1 − p)/n] ≈ N(0, 1), yielding the approximate 100(1 − α)% confidence interval P̄ ± z_{α/2}√[P̄(1 − P̄)/n] (Slide 320).",
      formulaLabel: "Slide 320 Approximate 100(1 − α)% CI for p & Slide 321 Skin Cancer Application",
      formulaTex: String.raw`\left[\bar{P} - z_{\alpha/2}\sqrt{\frac{\bar{P}(1-\bar{P})}{n}}\,;\; \bar{P} + z_{\alpha/2}\sqrt{\frac{\bar{P}(1-\bar{P})}{n}}\right] \quad (\text{valid when } n\bar{P}\ge 5 \text{ and } n(1-\bar{P})\ge 5)`,
      keyPoints: [
        "Slide 320 Rule of Thumb: The normal approximation for P̄ requires at least 5 observed successes (nP̄ ≥ 5) and at least 5 observed failures (n(1 − P̄) ≥ 5).",
        "Slide 321 U.S. Skin Cancer Prevalence Example: Among n = 5000 women aged 45–54, x = 28 developed skin cancer, so p̄ = 28/5000 = 0.0056 (0.56%).",
        "Checking Rule of Thumb: np̄ = 28 ≥ 5 and n(1 − p̄) = 4972 ≥ 5, so the 95% CI is 0.0056 ± 1.96√[0.0056(0.9944)/5000] = [0.003532 ; 0.007668].",
        "Slides 322–323 R & SAS Output: R `binconf(28, 5000, method='asymptotic')` gives `[0.003531585, 0.007668415]`, while SAS `proc freq tables skin/binomial` also reports Exact Clopper–Pearson limits `[0.0037, 0.0081]`."
      ],
      exampleTitle: "Interactive Slide 321 Skin Cancer Proportion CI & Rule-of-Thumb Checker",
      exampleText:
        "Start at Slide 321's exact data (x = 28 cases out of n = 5000 women) and adjust x, n, or confidence level 1 − α to see the standard error ASE = √[p̄(1 − p̄)/n], interval bounds, and np̄ ≥ 5 check!",
      labTitle: "Binomial Proportion Confidence Interval P̄ ± z_{α/2}√[P̄(1−P̄)/n] Lab",
      labSubtitle: "Slides 319–323: U.S. Women Skin Cancer Study (28 / 5000) & CLT Validity Check",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Observed Cases (x)</span>
                <span class="control-val" id="ch7m6-x-v">x = 28 (Slide 321)</span>
              </div>
              <input type="range" id="ch7m6-x" min="2" max="150" step="1" value="28">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size (n)</span>
                <span class="control-val" id="ch7m6-n-v">n = 5000</span>
              </div>
              <input type="range" id="ch7m6-n" min="500" max="10000" step="250" value="5000">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Confidence Level 100(1 − α)%</span>
                <span class="control-val" id="ch7m6-cl-v">95% (z = 1.960)</span>
              </div>
              <input type="range" id="ch7m6-cl" min="80" max="99" step="1" value="95">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m6-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Point Estimate p̄ = x / n</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m6-p">p̄ = 0.00560 (0.560%)</span>
                <span class="m-sub" id="ch7m6-ase">ASE = √[p̄(1−p̄)/n] = 0.001055</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Asymptotic Confidence Interval</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m6-ci">[0.003532, 0.007668]</span>
                <span class="m-sub" id="ch7m6-cipct">0.353% to 0.767% prevalence</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 320 Rule of Thumb</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m6-rule">np̄ = 28 ≥ 5 (Valid ✓)</span>
                <span class="m-sub" id="ch7m6-rulesub">n(1−p̄) = 4972 ≥ 5</span>
              </div>
            </div>
          </div>
        `;

        const sX = container.querySelector("#ch7m6-x");
        const sN = container.querySelector("#ch7m6-n");
        const sCl = container.querySelector("#ch7m6-cl");
        const svg = container.querySelector("#ch7m6-svg");

        function draw() {
          const x = parseInt(sX.value, 10);
          const n = parseInt(sN.value, 10);
          const cl = parseInt(sCl.value, 10);
          const alpha = (100 - cl) / 100;
          const z = CH7MATH.normQuantile(1 - alpha / 2);

          const pbar = x / n;
          const ase = Math.sqrt((pbar * (1 - pbar)) / n);
          const lo = Math.max(0, pbar - z * ase);
          const hi = Math.min(1, pbar + z * ase);
          const valid = x >= 5 && n - x >= 5;

          container.querySelector("#ch7m6-x-v").textContent = x === 28 && n === 5000 ? "x = 28 (Slide 321)" : `x = ${x}`;
          container.querySelector("#ch7m6-n-v").textContent = `n = ${n}`;
          container.querySelector("#ch7m6-cl-v").textContent = `${cl}% (z = ${z.toFixed(3)})`;

          container.querySelector("#ch7m6-p").textContent = `p̄ = ${pbar.toFixed(5)} (${(pbar * 100).toFixed(3)}%)`;
          container.querySelector("#ch7m6-ase").textContent = `ASE = √[p̄(1−p̄)/n] = ${ase.toFixed(6)}`;
          container.querySelector("#ch7m6-ci").textContent = `[${lo.toFixed(6)}, ${hi.toFixed(6)}]`;
          container.querySelector("#ch7m6-cipct").textContent = `${(lo * 100).toFixed(3)}% to ${(hi * 100).toFixed(3)}% prevalence`;
          container.querySelector("#ch7m6-rule").textContent = `np̄ = ${x} ${valid ? "≥ 5 (Valid ✓)" : "< 5 (Too Small ✗)"}`;
          container.querySelector("#ch7m6-rulesub").textContent = `n(1−p̄) = ${n - x} ≥ 5`;

          const xL = 60,
            xR = 650,
            yB = 190,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const pMin = Math.max(0, pbar - 4 * ase);
          const pMax = Math.min(1, pbar + 4 * ase);
          const px = (v) => xL + ((v - pMin) / (pMax - pMin + 1e-9)) * W;

          let pts = [],
            shade = [`${px(lo).toFixed(1)},${yB}`];
          for (let i = 0; i <= 140; i++) {
            const v = pMin + (i / 140) * (pMax - pMin);
            const zVal = (v - pbar) / (ase + 1e-9);
            const d = CH7MATH.normPdf(zVal);
            const cy = yB - (d / 0.42) * H;
            pts.push(`${px(v).toFixed(1)},${cy.toFixed(1)}`);
            if (v >= lo && v <= hi) shade.push(`${px(v).toFixed(1)},${cy.toFixed(1)}`);
          }
          shade.push(`${px(hi).toFixed(1)},${yB}`);

          svg.innerHTML = `
            <text x="355" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Asymptotic Sampling Distribution of P̄ ~ N(p̄ = ${pbar.toFixed(4)}, ASE² = ${ase.toFixed(5)}²)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polygon points="${shade.join(" ")}" fill="rgba(52,211,153,0.26)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            <line x1="${px(lo)}" y1="${yT + 20}" x2="${px(lo)}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <line x1="${px(hi)}" y1="${yT + 20}" x2="${px(hi)}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <line x1="${px(pbar)}" y1="${yT}" x2="${px(pbar)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>

            <text x="${px(lo)}" y="${yB + 22}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">LCL = ${lo.toFixed(5)}</text>
            <text x="${px(pbar)}" y="${yB + 38}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">p̄ = ${pbar.toFixed(5)}</text>
            <text x="${px(hi)}" y="${yB + 22}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">UCL = ${hi.toFixed(5)}</text>
          `;
        }

        [sX, sN, sCl].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sX = container.querySelector("#ch7m6-x");
        const sN = container.querySelector("#ch7m6-n");
        const sCl = container.querySelector("#ch7m6-cl");
        if (!sX || !sN || !sCl) return [];
        const x = parseInt(sX.value, 10);
        const n = parseInt(sN.value, 10);
        const cl = parseInt(sCl.value, 10);
        const z = CH7MATH.normQuantile(1 - (100 - cl) / 200);
        const p = x / n;
        const ase = Math.sqrt((p * (1 - p)) / n);

        return [
          {
            label: "Sample proportion & asymptotic standard error (Slides 320–321)",
            tex: String.raw`\bar{p} = \frac{${x}}{${n}} = ${p.toFixed(5)}, \qquad \text{ASE} = \sqrt{\frac{\bar{p}(1-\bar{p})}{n}} = \sqrt{\frac{${p.toFixed(4)}(${(1 - p).toFixed(4)})}{${n}}} = ${ase.toFixed(6)}`
          },
          {
            label: `${cl}% Confidence Interval for p`,
            tex: String.raw`\left[${p.toFixed(5)} \pm ${z.toFixed(3)}(${ase.toFixed(6)})\right] = \left[${Math.max(0, p - z * ase).toFixed(6)}\,;\; ${Math.min(1, p + z * ase).toFixed(6)}\right]`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.7: Confidence Intervals for Variance σ² & Bootstrap Intervals (Slides 324–333)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m7",
      num: "7.7",
      title: "Confidence Intervals for Variance σ² (Milk Bottles) & Bootstrap Intervals",
      slides: "Slides 324–333 / 463",
      section: "7.4.3–7.4.4. CI for σ² & Bootstrap Intervals",
      theoryTitle: "Asymmetric Chi-Square Intervals for σ² & Nonparametric Bootstrap Resampling",
      theoryLead:
        "For a normal sample X₁, …, Xₙ ~ N(μ, σ²), confidence intervals for σ² invert the Chi-Square distribution: Case 1 (μ known, df = n, Slides 325–328) uses ∑(Xᵢ − μ)²/σ² ~ χ²(n), whereas Case 2 (μ unknown, df = n − 1, Slides 329–331) uses (n − 1)S²/σ² ~ χ²(n − 1). Alternatively, when parametric assumptions are undesirable, Slide 332 constructs Bootstrap percentile intervals by resampling n observations with replacement!",
      formulaLabel: "Slides 327 & 329 Variance CIs (μ Known vs. Unknown) & Slide 332 Bootstrap",
      formulaTex: String.raw`\mu\text{ known: }\left[\frac{\sum(X_i-\mu)^2}{\chi^2_{n,\alpha/2}}\,;\,\frac{\sum(X_i-\mu)^2}{\chi^2_{n,1-\alpha/2}}\right], \qquad \mu\text{ unknown: }\left[\frac{(n-1)S^2}{\chi^2_{n-1,\alpha/2}}\,;\,\frac{(n-1)S^2}{\chi^2_{n-1,1-\alpha/2}}\right]`,
      keyPoints: [
        "Why the Quantiles Flip in the Denominator (Slide 327): Solving a ≤ (n−1)S²/σ² ≤ b for σ² reverses the inequalities to [(n−1)S²/b, (n−1)S²/a], so the LARGER upper cutoff b = χ²_{df, α/2} goes into the LOWER limit LCL!",
        "Slide 328 Milk Bottles Example (Case 1, μ = 1.0 L known, n = 6): For {0.9, 0.93, 0.95, 0.99, 1.02, 1.05}, ∑(xᵢ − 1)² = 0.0204, χ²_{6; 0.025} = 14.45, and χ²_{6; 0.975} = 1.24, giving [0.0204/14.45 ; 0.0204/1.24] = [0.00141 ; 0.01649].",
        "Slide 330 Milk Bottles Example (Case 2, μ unknown, df = 5): With x̄ = 0.9733, (n−1)s² = 0.01613, χ²_{5; 0.025} = 12.83, and χ²_{5; 0.975} = 0.831, the 95% CI is [0.01613/12.83 ; 0.01613/0.831] = [0.00126 ; 0.01941].",
        "Slides 332–333 Nonparametric Bootstrap CI: Draw j = 10,000 resamples of size n WITH replacement (`sample(x, n, replace=T)`), compute θ̂* each time, and take the 2.5% and 97.5% percentiles (`[8.476, 10.425]` vs. t-interval `[8.368, 10.508]`)."
      ],
      exampleTitle: "Interactive Milk Bottles σ² CI (Case 1 vs. Case 2) & Live Bootstrap Resampler",
      exampleText:
        "Switch between Slide 328 (Milk Bottles μ = 1 known), Slide 330 (Milk Bottles μ unknown), and Slide 333 (Live B = 2,000 Bootstrap Resampler on n = 25 normal observations)!",
      labTitle: "Chi-Square Variance CI & Nonparametric Bootstrap Resampling Lab",
      labSubtitle: "Slides 324–333: Milk Bottles Variance CIs (df=6 vs df=5) & Bootstrap Percentile CI",

      renderLab(container) {
        // Slide 333 exact 25 values from R output
        const slide333X = [
          9.705962, 11.692108, 9.144118, 12.292698, 15.253054, 8.685632,
          13.805688, 12.772549, 7.812720, 11.462155, 6.036580, 10.219046,
          8.293087, 9.708777, 10.652006, 8.574282, 7.683397, 7.389637,
          11.552495, 6.184258, 9.749238, 5.026577, 7.183044, 7.803908, 7.271730
        ];

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Slide Method &amp; Dataset</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-vmode="c1">Slide 328: σ² (μ=1 Known)</button>
                <button class="btn-action" data-vmode="c2">Slide 330: σ² (μ Unknown)</button>
                <button class="btn-action" data-vmode="boot">Slide 333: Bootstrap (n=25)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Confidence Level 100(1 − α)%</span>
                <span class="control-val" id="ch7m7-cl-v">95% (α = 0.05)</span>
              </div>
              <input type="range" id="ch7m7-cl" min="80" max="99" step="1" value="95">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Bootstrap Action (Slide 333)</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="ch7m7-runboot">🔄 Draw B = 2,000 Resamples</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m7-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label" id="ch7m7-l1">Sum of Squares &amp; df</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m7-v1">SS = 0.0204 (df = 6)</span>
                <span class="m-sub" id="ch7m7-s1">Milk bottles: {0.9, 0.93, 0.95, 0.99, 1.02, 1.05}</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch7m7-l2">Chi-Square Cutoffs (a, b)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m7-v2">a = 1.237, b = 14.449</span>
                <span class="m-sub" id="ch7m7-s2">χ²_{6, 0.975} and χ²_{6, 0.025}</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch7m7-l3">95% Confidence Interval</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m7-v3">[0.00141, 0.01649]</span>
                <span class="m-sub" id="ch7m7-s3">For SD σ: [0.0376, 0.1284] L</span>
              </div>
            </div>
          </div>
        `;

        let vmode = "c1";
        const btns = container.querySelectorAll("[data-vmode]");
        const sCl = container.querySelector("#ch7m7-cl");
        const btnBoot = container.querySelector("#ch7m7-runboot");
        const svg = container.querySelector("#ch7m7-svg");

        function draw() {
          const cl = parseInt(sCl.value, 10);
          const alpha = (100 - cl) / 100;
          container.querySelector("#ch7m7-cl-v").textContent = `${cl}% (α = ${alpha.toFixed(2)})`;
          container.dataset.vmode = vmode;
          container.dataset.cl = cl;

          const xL = 55,
            xR = 665,
            yB = 195,
            yT = 36,
            W = xR - xL,
            H = yB - yT;

          if (vmode === "c1" || vmode === "c2") {
            const df = vmode === "c1" ? 6 : 5;
            const ss = vmode === "c1" ? 0.0204 : 0.01613333;
            const a = CH7MATH.chiSqQuantile(alpha / 2, df);
            const b = CH7MATH.chiSqQuantile(1 - alpha / 2, df);
            const lo = ss / b;
            const hi = ss / a;

            container.querySelector("#ch7m7-l1").textContent = "Sum of Squares & df";
            container.querySelector("#ch7m7-v1").textContent = `SS = ${ss.toFixed(5)} (df = ${df})`;
            container.querySelector("#ch7m7-s1").textContent =
              vmode === "c1" ? "Slide 328: ∑(xᵢ − 1)² with μ = 1 known" : "Slide 330: (n−1)s² with x̄ = 0.9733";

            container.querySelector("#ch7m7-l2").textContent = `Chi-Square Cutoffs (df = ${df})`;
            container.querySelector("#ch7m7-v2").textContent = `a = ${a.toFixed(3)}, b = ${b.toFixed(3)}`;
            container.querySelector("#ch7m7-s2").textContent = `χ²_{${df}, ${(1 - alpha / 2).toFixed(3)}} and χ²_{${df}, ${(alpha / 2).toFixed(3)}}`;

            container.querySelector("#ch7m7-l3").textContent = `${cl}% CI for Variance σ²`;
            container.querySelector("#ch7m7-v3").textContent = `[${lo.toFixed(5)}, ${hi.toFixed(5)}]`;
            container.querySelector("#ch7m7-s3").textContent = `For SD σ: [${Math.sqrt(lo).toFixed(4)}, ${Math.sqrt(hi).toFixed(4)}] L`;

            container.dataset.df = df;
            container.dataset.ss = ss.toFixed(5);
            container.dataset.a = a.toFixed(3);
            container.dataset.b = b.toFixed(3);
            container.dataset.lo = lo.toFixed(5);
            container.dataset.hi = hi.toFixed(5);

            const uMax = 20;
            const ux = (u) => xL + (u / uMax) * W;
            const uy = (d) => yB - Math.min(1, d / 0.18) * H;
            let pts = [],
              shade = [`${ux(a).toFixed(1)},${yB}`];
            for (let i = 1; i <= 160; i++) {
              const u = (i / 160) * uMax;
              const d = CH7MATH.chiSqPdf(u, df);
              pts.push(`${ux(u).toFixed(1)},${uy(d).toFixed(1)}`);
              if (u >= a && u <= b) shade.push(`${ux(u).toFixed(1)},${uy(d).toFixed(1)}`);
            }
            shade.push(`${ux(Math.min(uMax, b)).toFixed(1)},${yB}`);

            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide ${vmode === "c1" ? "328" : "330"}: χ²(${df}) Pivotal Distribution &amp; Asymmetric Variance CI [${lo.toFixed(5)}, ${hi.toFixed(5)}]
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              <polygon points="${shade.join(" ")}" fill="rgba(56,189,248,0.24)"/>
              <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

              <line x1="${ux(a)}" y1="${yT + 20}" x2="${ux(a)}" y2="${yB}" stroke="#fbbf24" stroke-width="2"/>
              <line x1="${ux(Math.min(uMax, b))}" y1="${yT + 20}" x2="${ux(Math.min(uMax, b))}" y2="${yB}" stroke="#fbbf24" stroke-width="2"/>
              <text x="${ux(a)}" y="${yB + 20}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">a = ${a.toFixed(2)} → UCL=${hi.toFixed(4)}</text>
              <text x="${ux(Math.min(uMax, b))}" y="${yB + 20}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">b = ${b.toFixed(2)} → LCL=${lo.toFixed(4)}</text>
            `;
          } else {
            // Bootstrap mode (Slide 333)
            const n = slide333X.length;
            const B = 2000;
            const bootMeans = [];
            for (let j = 0; j < B; j++) {
              let sum = 0;
              for (let i = 0; i < n; i++) {
                sum += slide333X[Math.floor(Math.random() * n)];
              }
              bootMeans.push(sum / n);
            }
            bootMeans.sort((a, b) => a - b);
            const loIdx = Math.floor((alpha / 2) * B);
            const hiIdx = Math.floor((1 - alpha / 2) * B);
            const bLo = bootMeans[loIdx];
            const bHi = bootMeans[hiIdx];

            const xbar = slide333X.reduce((a, b) => a + b, 0) / n;
            const s2 = slide333X.reduce((a, b) => a + (b - xbar) ** 2, 0) / (n - 1);
            const tCrit = CH7MATH.tQuantile(1 - alpha / 2, n - 1);
            const tLo = xbar - tCrit * Math.sqrt(s2 / n);
            const tHi = xbar + tCrit * Math.sqrt(s2 / n);

            container.querySelector("#ch7m7-l1").textContent = "Original Sample (n = 25)";
            container.querySelector("#ch7m7-v1").textContent = `x̄ = ${xbar.toFixed(4)}, s = ${Math.sqrt(s2).toFixed(3)}`;
            container.querySelector("#ch7m7-s1").textContent = `Slide 333 R sample from N(10, 2.5²)`;

            container.querySelector("#ch7m7-l2").textContent = "Parametric t(24) Interval";
            container.querySelector("#ch7m7-v2").textContent = `[${tLo.toFixed(4)}, ${tHi.toFixed(4)}]`;
            container.querySelector("#ch7m7-s2").textContent = `Slide 333: [8.368154, 10.508225] at 95%`;

            container.querySelector("#ch7m7-l3").textContent = `Bootstrap Percentile CI (B=${B})`;
            container.querySelector("#ch7m7-v3").textContent = `[${bLo.toFixed(4)}, ${bHi.toFixed(4)}]`;
            container.querySelector("#ch7m7-s3").textContent = `Slide 333 (B=10,000): [8.4764, 10.4248]`;

            container.dataset.blo = bLo.toFixed(4);
            container.dataset.bhi = bHi.toFixed(4);
            container.dataset.tlo = tLo.toFixed(4);
            container.dataset.thi = tHi.toFixed(4);

            const bins = 24;
            const minM = 7.6,
              maxM = 11.2;
            const bw = (maxM - minM) / bins;
            const counts = new Array(bins).fill(0);
            bootMeans.forEach((v) => {
              const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - minM) / bw)));
              counts[idx]++;
            });
            const maxC = Math.max(...counts, 1);
            const mx = (v) => xL + ((v - minM) / (maxM - minM)) * W;

            let bars = "";
            for (let i = 0; i < bins; i++) {
              const vMid = minM + (i + 0.5) * bw;
              const inCI = vMid >= bLo && vMid <= bHi;
              const bx = xL + (i / bins) * W;
              const bh = (counts[i] / maxC) * H;
              bars += `<rect x="${bx.toFixed(1)}" y="${(yB - bh).toFixed(1)}" width="${(W / bins - 1.5).toFixed(1)}" height="${bh.toFixed(1)}" fill="${inCI ? "rgba(52,211,153,0.55)" : "rgba(251,113,133,0.45)"}" stroke="${inCI ? "#34d399" : "#fb7185"}" stroke-width="1"/>`;
            }

            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 333: Bootstrap Sampling Distribution of X̄* (B = 2,000 Resamples with Replacement)
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              ${bars}
              <line x1="${mx(bLo)}" y1="${yT}" x2="${mx(bLo)}" y2="${yB}" stroke="#fbbf24" stroke-width="2.5"/>
              <line x1="${mx(bHi)}" y1="${yT}" x2="${mx(bHi)}" y2="${yB}" stroke="#fbbf24" stroke-width="2.5"/>
              <text x="${mx(bLo)}" y="${yB + 20}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">${(alpha / 2 * 100).toFixed(1)}% = ${bLo.toFixed(3)}</text>
              <text x="${mx(bHi)}" y="${yB + 20}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">${((1 - alpha / 2) * 100).toFixed(1)}% = ${bHi.toFixed(3)}</text>
            `;
          }
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            vmode = btn.dataset.vmode;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            draw();
          })
        );
        sCl.addEventListener("input", draw);
        btnBoot.addEventListener("click", () => {
          vmode = "boot";
          btns.forEach((b) => b.classList.toggle("active", b.dataset.vmode === "boot"));
          draw();
        });
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.vmode) return [];
        if (d.vmode === "boot") {
          return [
            {
              label: "Bootstrap percentile interval vs. Analytical t(24) interval (Slide 333)",
              tex: String.raw`\text{Bootstrap CI} = \bigl[Q^*_{\alpha/2},\, Q^*_{1-\alpha/2}\bigr] = [${d.blo},\; ${d.bhi}] \quad\text{vs.}\quad \text{t-CI} = [${d.tlo},\; ${d.thi}]`
            }
          ];
        }
        return [
          {
            label: `Chi-square CI for variance σ² (${d.vmode === "c1" ? "Slide 328: μ = 1 known" : "Slide 330: μ unknown"})`,
            tex: String.raw`\left[\frac{${d.ss}}{\chi^2_{${d.df},\,\alpha/2}}\,;\; \frac{${d.ss}}{\chi^2_{${d.df},\,1-\alpha/2}}\right] = \left[\frac{${d.ss}}{${d.b}}\,;\; \frac{${d.ss}}{${d.a}}\right] = [${d.lo},\; ${d.hi}]`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 7.8: Classical Methods of Estimation: MoM, MLE & Least Squares (Slides 334–345)
    // ------------------------------------------------------------------------
    {
      id: "ch7-m8",
      num: "7.8",
      title: "Classical Estimation: Method of Moments, Maximum Likelihood (MLE) & Least Squares",
      slides: "Slides 334–345 / 463",
      section: "7.5. Classical Methods of Estimation",
      theoryTitle: "Deriving Point Estimators: Moment Equations E[Yᵏ] ≡ mₖ & Fisher's Likelihood L(θ)",
      theoryLead:
        "How do we systematically construct point estimators θ̂₁, …, θ̂_k? Section 7.5 presents three classical principles: (1) Method of Moments (Slides 334–336), which equates theoretical moments E[Y^r] to sample moments (1/n)∑ yᵢ^r; (2) Fisher's Method of Maximum Likelihood (Slides 337–343), which maximizes the joint likelihood L(θ) = ∏ f(yᵢ; θ) via d log L(θ)/dθ = 0; and (3) Least Squares (Slide 344).",
      formulaLabel: "Slides 336, 340–343 MoM for Gamma(α,β) & MLE for Exp(1/β) and N(μ, σ²)",
      formulaTex: String.raw`\text{MoM Gamma: }\hat{\alpha}=\frac{n}{n-1}\frac{\bar{y}^2}{s^2},\;\hat{\beta}=\frac{n-1}{n}\frac{s^2}{\bar{y}} \qquad \text{MLE Exp: }\hat{\beta}=\bar{y} \qquad \text{MLE Normal: }\hat{\mu}=\bar{y},\;\hat{\sigma}^2=\frac{n-1}{n}s^2`,
      keyPoints: [
        "Slide 335 Method of Moments — Cats Auditory Nerve Fibers Y ~ Po(λ): For n = 10 cats {15.1, 14.6, 12.0, 19.2, 16.1, 15.5, 11.3, 18.7, 17.1, 17.2}, E[Y] = λ ≡ ȳ gives λ̂ = 156.8 / 10 = 15.68.",
        "Slide 336 Method of Moments — Underground Cables Y ~ Gamma(α, β): Solving E[Y] = αβ ≡ ȳ and E[Y²] = αβ² + (αβ)² ≡ (1/n)∑ yᵢ² yields α̂ = [n/(n−1)](ȳ/s)² and β̂ = [(n−1)/n](s²/ȳ).",
        "Slides 340–342 MLE for Exponential Y ~ Exp(1/β): L(β) = e^(−∑ yᵢ/β) / βⁿ and log L(β) = −(∑ yᵢ)/β − n ln β. Setting d log L / dβ = (∑ yᵢ)/β² − n/β = 0 yields β̂_MLE = ȳ (for Slide 342's n = 9 R sample, β̂ = mean(z) = 0.2466666).",
        "Slide 343 MLE for Normal Y ~ N(μ, σ²): Maximizing L(μ, σ²) gives μ̂ = ȳ and σ̂²_MLE = [(n−1)/n]s² = (1/n)∑(yᵢ − ȳ)² (notice MLE variance divides by n and is slightly biased!)."
      ],
      exampleTitle: "Interactive Slide 342 Likelihood Surface L(β) = e^(−∑ zᵢ/β) / βⁿ & MoM/MLE Calculator",
      exampleText:
        "Explore Slide 342's exact R likelihood curve L(β) for Exponential(1/β) (peaking at β̂ = ȳ = 0.2467), or adjust sample mean ȳ and variance s² to compute both the Gamma Method-of-Moments estimators (Slide 336) and Normal MLEs (Slide 343)!",
      labTitle: "Fisher's Likelihood Curve L(β) (Slide 342) & MoM / MLE Estimator Lab",
      labSubtitle: "Slides 334–345: Visualizing L(β) = exp(−∑zᵢ/β)/β⁹ and Solving MoM vs. MLE Equations",

      renderLab(container) {
        // Slide 342 exact 9 observations
        const z342 = [
          0.019068829, 0.495590763, 0.399625101, 0.355254668, 0.005761797,
          0.439743604, 0.138037854, 0.195279592, 0.171637250
        ];
        const baseMean = z342.reduce((a, b) => a + b, 0) / z342.length; // 0.2466666

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Candidate Parameter β on L(β) Curve</span>
                <span class="control-val" id="ch7m8-b-v">β = 0.247 (MLE Peak!)</span>
              </div>
              <input type="range" id="ch7m8-b" min="0.08" max="0.85" step="0.005" value="0.247">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Mean ȳ (Scales Data)</span>
                <span class="control-val" id="ch7m8-ybar-v">ȳ = 0.2467 (Slide 342)</span>
              </div>
              <input type="range" id="ch7m8-ybar" min="0.15" max="0.55" step="0.01" value="0.2467">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Variance s² (for Gamma MoM &amp; Normal MLE)</span>
                <span class="control-val" id="ch7m8-s2-v">s² = 0.0315 (n = 9)</span>
              </div>
              <input type="range" id="ch7m8-s2" min="0.01" max="0.12" step="0.005" value="0.0315">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch7m8-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exponential MLE (Slides 340–342)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch7m8-mle">β̂_MLE = ȳ = 0.2467</span>
                <span class="m-sub" id="ch7m8-lval">L(β) = 36.68 vs L(β̂) = 36.68</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Gamma MoM (Slide 336, n=9)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch7m8-mom">α̂ = 2.173, β̂ = 0.1135</span>
                <span class="m-sub" id="ch7m8-momsub">Check α̂·β̂ = ȳ = 0.2467</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Normal MLE (Slide 343, n=9)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch7m8-norm">μ̂ = 0.2467, σ̂² = 0.0280</span>
                <span class="m-sub" id="ch7m8-normsub">σ̂²_MLE = (8/9)s² (Biased by (n−1)/n)</span>
              </div>
            </div>
          </div>
        `;

        const sB = container.querySelector("#ch7m8-b");
        const sYbar = container.querySelector("#ch7m8-ybar");
        const sS2 = container.querySelector("#ch7m8-s2");
        const svg = container.querySelector("#ch7m8-svg");

        function draw() {
          const beta = parseFloat(sB.value);
          const ybar = parseFloat(sYbar.value);
          const s2 = parseFloat(sS2.value);
          const n = 9;
          const sumY = n * ybar;

          container.querySelector("#ch7m8-b-v").textContent =
            Math.abs(beta - ybar) < 0.008 ? `β = ${beta.toFixed(3)} (MLE Peak!)` : `β = ${beta.toFixed(3)}`;
          container.querySelector("#ch7m8-ybar-v").textContent =
            Math.abs(ybar - baseMean) < 0.005 ? "ȳ = 0.2467 (Slide 342)" : `ȳ = ${ybar.toFixed(4)}`;
          container.querySelector("#ch7m8-s2-v").textContent = `s² = ${s2.toFixed(4)} (n = 9)`;

          const lik = (b) => Math.exp(-sumY / b) / Math.pow(b, n);
          const lCur = lik(beta);
          const lMax = lik(ybar);

          const alphaHat = (n / (n - 1)) * ((ybar * ybar) / s2);
          const betaHatMom = ((n - 1) / n) * (s2 / ybar);
          const sig2Mle = ((n - 1) / n) * s2;

          container.querySelector("#ch7m8-mle").textContent = `β̂_MLE = ȳ = ${ybar.toFixed(4)}`;
          container.querySelector("#ch7m8-lval").textContent = `L(${beta.toFixed(3)}) = ${lCur.toFixed(2)} (Max = ${lMax.toFixed(2)})`;
          container.querySelector("#ch7m8-mom").textContent = `α̂ = ${alphaHat.toFixed(3)}, β̂ = ${betaHatMom.toFixed(4)}`;
          container.querySelector("#ch7m8-momsub").textContent = `Check α̂·β̂ = ${(alphaHat * betaHatMom).toFixed(4)} = ȳ`;
          container.querySelector("#ch7m8-norm").textContent = `μ̂ = ${ybar.toFixed(4)}, σ̂² = ${sig2Mle.toFixed(4)}`;

          const xL = 60,
            xR = 660,
            yB = 205,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          const bMax = 0.9;
          const bx = (b) => xL + (b / bMax) * W;
          const by = (L) => yB - Math.min(1, L / (lMax * 1.12)) * H;

          let pts = [];
          for (let i = 1; i <= 180; i++) {
            const b = (i / 180) * bMax;
            pts.push(`${bx(b).toFixed(1)},${by(lik(b)).toFixed(1)}`);
          }

          const mlePx = bx(ybar);
          const mlePy = by(lMax);
          const curPx = bx(beta);
          const curPy = by(lCur);

          // Derivative slope dL/dbeta at beta
          const slopeSign = ybar - beta;

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 342 R Plot: Likelihood Function L(β) = exp(−∑zᵢ / β) / β⁹ Peaking at β̂_MLE = ȳ = ${ybar.toFixed(4)}
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${xL}" y1="${yT}" x2="${xL}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>

            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            <!-- MLE Peak Marker -->
            <line x1="${mlePx}" y1="${mlePy}" x2="${mlePx}" y2="${yB}" stroke="#34d399" stroke-width="2" stroke-dasharray="4,3"/>
            <circle cx="${mlePx}" cy="${mlePy}" r="5.5" fill="#34d399"/>
            <text x="${mlePx}" y="${Math.max(48, mlePy - 8)}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
              MLE β̂ = ȳ = ${ybar.toFixed(4)} (d log L/dβ = 0)
            </text>

            <!-- Candidate beta marker -->
            <line x1="${curPx}" y1="${curPy}" x2="${curPx}" y2="${yB}" stroke="#fbbf24" stroke-width="2"/>
            <circle cx="${curPx}" cy="${curPy}" r="6" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>
            <text x="${Math.min(620, curPx + 10)}" y="${Math.max(66, curPy - 4)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700">
              β=${beta.toFixed(3)} (${ Math.abs(slopeSign) < 0.005 ? "Slope ≈ 0" : slopeSign > 0 ? "Slope > 0 ↑" : "Slope < 0 ↓" })
            </text>
          `;
        }

        [sB, sYbar, sS2].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sB = container.querySelector("#ch7m8-b");
        const sYbar = container.querySelector("#ch7m8-ybar");
        const sS2 = container.querySelector("#ch7m8-s2");
        if (!sB || !sYbar || !sS2) return [];
        const beta = parseFloat(sB.value);
        const ybar = parseFloat(sYbar.value);
        const s2 = parseFloat(sS2.value);
        const n = 9;
        const sumY = n * ybar;
        const dlogL = sumY / (beta * beta) - n / beta;
        const alphaHat = (n / (n - 1)) * ((ybar * ybar) / s2);
        const betaHat = ((n - 1) / n) * (s2 / ybar);

        return [
          {
            label: "Score equation for Exponential(1/β) at candidate β (Slides 340–341)",
            tex: String.raw`\frac{d\log L(\beta)}{d\beta} = \frac{\sum_{i=1}^n y_i}{\beta^2} - \frac{n}{\beta} = \frac{${sumY.toFixed(3)}}{${beta.toFixed(3)}^2} - \frac{${n}}{${beta.toFixed(3)}} = ${dlogL.toFixed(3)} \quad\Longrightarrow\quad \hat{\beta}_{\text{MLE}} = \bar{y} = ${ybar.toFixed(4)}`
          },
          {
            label: "Gamma(α, β) Method of Moments & Normal(μ, σ²) MLE (Slides 336 & 343)",
            tex: String.raw`\hat{\alpha}_{\text{MoM}} = \frac{n}{n-1}\frac{\bar{y}^2}{s^2} = ${alphaHat.toFixed(3)}, \quad \hat{\beta}_{\text{MoM}} = \frac{n-1}{n}\frac{s^2}{\bar{y}} = ${betaHat.toFixed(4)}, \quad \hat{\sigma}^2_{\text{MLE}} = \frac{n-1}{n}s^2 = ${(((n - 1) / n) * s2).toFixed(4)}`
          }
        ];
      }
    }
  ]
};
