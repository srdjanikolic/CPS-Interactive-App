// ============================================================================
// CHAPTER 8: TESTING OF HYPOTHESES
// Slides 346–424 / 463 (PDF Pages 1–79)
// ============================================================================

const CH8MATH = {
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

  binomPmf(k, n, p) {
    if (k < 0 || k > n) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    const logC = this.lnGamma(n + 1) - this.lnGamma(k + 1) - this.lnGamma(n - k + 1);
    return Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
  },

  binomCdf(k, n, p) {
    let s = 0;
    for (let i = 0; i <= Math.floor(k); i++) s += this.binomPmf(i, n, p);
    return Math.min(1, s);
  },

  regGammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) {
      let sum = 1 / a,
        del = sum;
      for (let n = 1; n <= 140; n++) {
        del *= x / (a + n);
        sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-10) break;
      }
      return sum * Math.exp(-x + a * Math.log(x) - this.lnGamma(a));
    } else {
      let b = x + 1 - a,
        c = 1 / 1e-30,
        d = 1 / b,
        h = d;
      for (let i = 1; i <= 140; i++) {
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

  chiSqCdf(u, nu) {
    if (u <= 0) return 0;
    return this.regGammaP(nu / 2, u / 2);
  },

  chiSqQuantile(p, nu) {
    let lo = 0.0001,
      hi = Math.max(50, nu * 3);
    for (let i = 0; i < 65; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.chiSqCdf(mid, nu) < p) lo = mid;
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

  fPdf(w, nu1, nu2) {
    if (w <= 0) return 0;
    const a = nu1 / 2,
      b = nu2 / 2;
    const logC =
      this.lnGamma(a + b) - this.lnGamma(a) - this.lnGamma(b) + a * Math.log(nu1 / nu2);
    return Math.exp(logC + (a - 1) * Math.log(w) - (a + b) * Math.log(1 + (nu1 / nu2) * w));
  },

  fCdf(w, nu1, nu2) {
    if (w <= 0) return 0;
    return this.regBetaI((nu1 * w) / (nu1 * w + nu2), nu1 / 2, nu2 / 2);
  },

  fQuantile(p, nu1, nu2) {
    let lo = 0.0001,
      hi = 60;
    for (let i = 0; i < 65; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.fCdf(mid, nu1, nu2) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }
};

window.CHAPTER_8 = {
  id: "ch8",
  badge: "Ch 8",
  title: "Chapter 8: Testing of Hypotheses",
  subtitle: "Slides 346–424 • Type I/II Errors, Power, P-Values, One- & Two-Sample Z, t, χ² and F Tests",
  pdfFile: "SlidesCourse2026-2027Chapter8.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 8.1: Null/Alternative Hypotheses, Type I (α) & Type II (β) Errors (Slides 346–356)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m1",
      num: "8.1",
      title: "Statistical Hypotheses, Critical Region, Type I (α) & Type II (β) Errors",
      slides: "Slides 346–356 / 463",
      section: "8.1. Statistical Hypotheses: General Concepts",
      theoryTitle: "Null vs. Alternative Hypotheses, Significance Level α, Type II Error β & Sample Size",
      theoryLead:
        "A statistical hypothesis is a conjecture about a population parameter (Slide 347). We Pit the null hypothesis H₀ (which always contains an equality sign) against an alternative hypothesis H₁, and define a critical (rejection) region for our test statistic. Slide 350 defines two decision errors: rejecting a true H₀ is a Type I error (probability α, the significance level), while failing to reject a false H₀ is a Type II error (probability β).",
      formulaLabel: "Slides 350–355 Type I Error α, Type II Error β & Vaccine Trial Tradeoff",
      formulaTex: String.raw`\alpha = P(\text{Reject } H_0 \mid H_0\text{ true}), \qquad \beta(p_1) = P(\text{Not Reject } H_0 \mid H_1: p=p_1\text{ true})`,
      keyPoints: [
        "Slides 349–351 Vaccine Example (n = 20, H₀: p = 0.25 vs. H₁: p > 0.25, Critical Region {X > 8}): Under H₀, X ~ B(20, 0.25) gives α = P(X > 8 | p = 0.25) = 0.0409. Under H₁: p = 0.50, β = P(X ≤ 8 | p = 0.50) = 0.2517; under H₁: p = 0.70, β = P(X ≤ 8 | p = 0.70) = 0.0051.",
        "Slide 352 Fixed-Sample α vs. β Tradeoff: Enlarging the critical region to {X > 7} lowers β(0.50) from 0.2517 to 0.1316, but increases α from 0.0409 to 0.1018!",
        "Slides 353–356 Reducing BOTH α and β by Increasing Sample Size (n = 100, Critical Region {X > 36}): Using the normal approximation with continuity correction 36.5, under H₀ (μ₀ = 25, σ₀ = 4.33), α ≈ P(Z > (36.5 − 25)/4.33) = 0.0039.",
        "Under H₁: p = 0.50 with n = 100 (μ₁ = 50, σ₁ = 5), β ≈ P(Z < (36.5 − 50)/5) = 0.0035 — both α and β drop below 0.4%!"
      ],
      exampleTitle: "Interactive Slide 349–356 Vaccine Efficacy Trial: Exact Binomial (n=20) vs. Large-Sample (n=100)",
      exampleText:
        "Switch between n = 20 (Slides 349–352) and n = 100 (Slides 353–356), scrub the critical value c (e.g. c = 8 vs. c = 7, or c = 36) and alternative p₁ (0.50 vs. 0.70) to watch the α (Rose) and β (Amber) error tails trade off!",
      labTitle: "Type I Error (α) vs. Type II Error (β) & Sample Size Tradeoff Lab",
      labSubtitle: "Slides 349–356: Vaccine Study H₀: p = 0.25 vs. H₁: p = p₁ for n = 20 and n = 100",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Sample Size Regime</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-vn="20">Slides 349–352: n = 20</button>
                <button class="btn-action" data-vn="100">Slides 353–356: n = 100</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Critical Value c (Reject if X &gt; c)</span>
                <span class="control-val" id="ch8m1-c-v">c = 8 (Slide 349)</span>
              </div>
              <input type="range" id="ch8m1-c" min="4" max="14" step="1" value="8">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>True Alternative p₁ under H₁</span>
                <span class="control-val" id="ch8m1-p1-v">p₁ = 0.50 (Slide 351)</span>
              </div>
              <input type="range" id="ch8m1-p1" min="0.35" max="0.75" step="0.05" value="0.50">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Type I Error α = P(X &gt; c | p=0.25)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch8m1-alpha">α = 0.0409 (4.09%)</span>
                <span class="m-sub" id="ch8m1-asub">False positive rate (Significance level)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Type II Error β = P(X ≤ c | p=p₁)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m1-beta">β = 0.2517 (25.17%)</span>
                <span class="m-sub" id="ch8m1-bsub">False negative rate at p₁ = 0.50</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Statistical Power (1 − β)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m1-pow">Power = 0.7483 (74.8%)</span>
                <span class="m-sub" id="ch8m1-powsub">P(Reject H₀ | p = 0.50 true)</span>
              </div>
            </div>
          </div>
        `;

        let nMode = 20;
        const btns = container.querySelectorAll("[data-vn]");
        const sC = container.querySelector("#ch8m1-c");
        const sP1 = container.querySelector("#ch8m1-p1");
        const svg = container.querySelector("#ch8m1-svg");

        function draw() {
          const c = parseInt(sC.value, 10);
          const p0 = 0.25;
          const p1 = parseFloat(sP1.value);

          container.querySelector("#ch8m1-c-v").textContent =
            (nMode === 20 && c === 8) || (nMode === 100 && c === 36)
              ? `c = ${c} (Slide ${nMode === 20 ? "349" : "353"})`
              : nMode === 20 && c === 7
                ? "c = 7 (Slide 352)"
                : `c = ${c}`;
          container.querySelector("#ch8m1-p1-v").textContent = `p₁ = ${p1.toFixed(2)}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36,
            W = xR - xL,
            H = yB - yT;

          let alpha, beta;
          if (nMode === 20) {
            alpha = 1 - CH8MATH.binomCdf(c, 20, p0);
            beta = CH8MATH.binomCdf(c, 20, p1);

            let bars = "";
            for (let k = 0; k <= 20; k++) {
              const cx = xL + (k / 20) * (W - 20) + 10;
              const d0 = CH8MATH.binomPmf(k, 20, p0);
              const d1 = CH8MATH.binomPmf(k, 20, p1);
              const h0 = (d0 / 0.24) * H;
              const h1 = (d1 / 0.24) * H;
              const isCrit = k > c;
              bars += `
                <rect x="${(cx - 10).toFixed(1)}" y="${(yB - h0).toFixed(1)}" width="9" height="${h0.toFixed(1)}"
                  fill="${isCrit ? "#fb7185" : "rgba(56,189,248,0.55)"}" stroke="${isCrit ? "#fff" : "#38bdf8"}" stroke-width="1"/>
                <rect x="${cx.toFixed(1)}" y="${(yB - h1).toFixed(1)}" width="9" height="${h1.toFixed(1)}"
                  fill="${!isCrit ? "#fbbf24" : "rgba(52,211,153,0.55)"}" stroke="${!isCrit ? "#fff" : "#34d399"}" stroke-width="1"/>
                ${k % 2 === 0 ? `<text x="${cx}" y="${yB + 16}" fill="#94a3b8" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">${k}</text>` : ""}
              `;
            }
            const cutPx = xL + ((c + 0.5) / 20) * (W - 20) + 10;
            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slides 349–352 (n=20): H₀: B(20, 0.25) (Cyan/Rose α) vs. H₁: B(20, ${p1.toFixed(2)}) (Amber β / Emerald Power)
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              ${bars}
              <line x1="${cutPx}" y1="${yT}" x2="${cutPx}" y2="${yB}" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4,3"/>
              <text x="${cutPx}" y="${yT + 12}" fill="#f8fafc" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
                Cutoff c = ${c} (Reject X &gt; ${c})
              </text>
            `;
          } else {
            // n = 100 normal approximation (Slides 353–356)
            const mu0 = 100 * p0,
              sig0 = Math.sqrt(100 * p0 * (1 - p0)); // 25, 4.3301
            const mu1 = 100 * p1,
              sig1 = Math.sqrt(100 * p1 * (1 - p1));
            alpha = 1 - CH8MATH.normCdf((c + 0.5 - mu0) / sig0);
            beta = CH8MATH.normCdf((c + 0.5 - mu1) / sig1);

            const xMin = 10,
              xMax = 80;
            const px = (x) => xL + ((x - xMin) / (xMax - xMin)) * W;
            const py = (d) => yB - (d / 0.1) * H;

            let pts0 = [],
              pts1 = [],
              shA = [`${px(c + 0.5).toFixed(1)},${yB}`],
              shB = [`${px(xMin).toFixed(1)},${yB}`];
            for (let i = 0; i <= 180; i++) {
              const x = xMin + (i / 180) * (xMax - xMin);
              const d0 = CH8MATH.normPdf((x - mu0) / sig0) / sig0;
              const d1 = CH8MATH.normPdf((x - mu1) / sig1) / sig1;
              pts0.push(`${px(x).toFixed(1)},${py(d0).toFixed(1)}`);
              pts1.push(`${px(x).toFixed(1)},${py(d1).toFixed(1)}`);
              if (x >= c + 0.5) shA.push(`${px(x).toFixed(1)},${py(d0).toFixed(1)}`);
              if (x <= c + 0.5) shB.push(`${px(x).toFixed(1)},${py(d1).toFixed(1)}`);
            }
            shA.push(`${px(xMax).toFixed(1)},${yB}`);
            shB.push(`${px(c + 0.5).toFixed(1)},${yB}`);

            const cutPx = px(c + 0.5);
            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 356 (n=100): H₀ Normal(25, 4.33²) vs. H₁ Normal(${mu1.toFixed(0)}, ${sig1.toFixed(2)}²) with Cutoff ${c}.5
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              <polygon points="${shA.join(" ")}" fill="rgba(251,113,133,0.45)"/>
              <polygon points="${shB.join(" ")}" fill="rgba(251,191,36,0.40)"/>
              <polyline fill="none" stroke="#38bdf8" stroke-width="2.6" points="${pts0.join(" ")}"/>
              <polyline fill="none" stroke="#34d399" stroke-width="2.6" points="${pts1.join(" ")}"/>
              <line x1="${cutPx}" y1="${yT}" x2="${cutPx}" y2="${yB}" stroke="#fb7185" stroke-width="2" stroke-dasharray="4,3"/>
              <text x="${cutPx}" y="${yT + 12}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">c+0.5 = ${c}.5</text>
              <text x="${px(mu0)}" y="${yB + 18}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">μ₀ = 25</text>
              <text x="${px(mu1)}" y="${yB + 18}" fill="#34d399" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">μ₁ = ${mu1.toFixed(0)}</text>
            `;
          }

          container.querySelector("#ch8m1-alpha").textContent = `α = ${alpha.toFixed(4)} (${(alpha * 100).toFixed(2)}%)`;
          container.querySelector("#ch8m1-beta").textContent = `β = ${beta.toFixed(4)} (${(beta * 100).toFixed(2)}%)`;
          container.querySelector("#ch8m1-bsub").textContent = `False negative rate at p₁ = ${p1.toFixed(2)}`;
          container.querySelector("#ch8m1-pow").textContent = `Power = ${(1 - beta).toFixed(4)} (${((1 - beta) * 100).toFixed(1)}%)`;

          container.dataset.n = nMode;
          container.dataset.c = c;
          container.dataset.p1 = p1.toFixed(2);
          container.dataset.alpha = alpha.toFixed(4);
          container.dataset.beta = beta.toFixed(4);
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            nMode = parseInt(btn.dataset.vn, 10);
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            if (nMode === 20) {
              sC.min = "4";
              sC.max = "14";
              sC.value = "8";
            } else {
              sC.min = "28";
              sC.max = "46";
              sC.value = "36";
            }
            draw();
          })
        );
        [sC, sP1].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.n) return [];
        if (d.n === "20") {
          return [
            {
              label: "Exact Binomial Type I error α and Type II error β (Slides 351–352, n = 20)",
              tex: String.raw`\alpha = P(X > ${d.c} \mid p=0.25) = ${d.alpha}, \qquad \beta = P(X \le ${d.c} \mid p=${d.p1}) = ${d.beta}`
            }
          ];
        }
        const p1 = parseFloat(d.p1);
        const mu1 = 100 * p1;
        const sig1 = Math.sqrt(100 * p1 * (1 - p1));
        return [
          {
            label: "Normal approximation with continuity correction for n = 100 (Slides 353 & 355)",
            tex: String.raw`\alpha \approx P\!\left(Z > \frac{${d.c}.5 - 25}{4.33}\right) = ${d.alpha}, \qquad \beta \approx P\!\left(Z < \frac{${d.c}.5 - ${mu1.toFixed(1)}}{${sig1.toFixed(2)}}\right) = ${d.beta}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.2: Two-Tailed Tests, Power Function (1 − β) & P-Values (Slides 357–365)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m2",
      num: "8.2",
      title: "Two-Tailed Tests, Power Function (1 − β) & P-Value Decision Rule",
      slides: "Slides 357–365 / 463",
      section: "8.1–8.2. Power Function & Use of P-Values",
      theoryTitle: "Male Student Weight Study (H₀: μ = 68 vs. H₁: μ ≠ 68), Power & P-Values",
      theoryLead:
        "Slides 357–361 analyze a continuous two-tailed hypothesis test for the mean weight of male students: H₀: μ = 68 kg vs. H₁: μ ≠ 68 kg with critical regions x̄ ≤ 67 and x̄ ≥ 69 (σ = 3.6). The power of a test is the probability 1 − β(μ₁) of rejecting H₀ when a specific alternative μ₁ is true (Slide 360). Section 8.2 (Slides 363–365) introduces the p-value: we reject H₀ at level α if and only if p-value < α!",
      formulaLabel: "Slides 358, 360 & 364 Power Function 1 − β(μ₁) and One-/Two-Tailed P-Values",
      formulaTex: String.raw`\text{Power}(\mu_1) = 1 - \beta(\mu_1) = P(\text{Reject } H_0 \mid \mu=\mu_1), \qquad H_1:\mu\ne\mu_0 \implies \text{p-value} = 2P(T > |t|) < \alpha`,
      keyPoints: [
        "Slide 358 Effect of Sample Size n on α (Critical Region x̄ ≤ 67 or x̄ ≥ 69, σ = 3.6): For n = 36 (SE = 3.6/6 = 0.6), α = 2P(Z < −1/0.6) = 0.0950 (9.5%). Increasing to n = 64 (SE = 3.6/8 = 0.45) reduces α to 2P(Z < −1/0.45) = 0.0264 (2.64%).",
        "Slide 360 Type II Error β & Power (n = 36): At μ₁ = 70 (or 66), β = P(67 ≤ X̄ ≤ 69 | μ = 70) = P(−6.67 < Z < −2.22) = 0.0132, so Power(70) = 1 − 0.0132 = 0.9868 ≈ 0.99. Near H₀ at μ₁ = 68.5, β = P(−3.33 < Z < 1.11) = 0.8661, so Power(68.5) = 0.1339.",
        "Slides 363–364 P-Value Definition & Formulas: The p-value is the probability under H₀ of observing a test statistic at least as extreme as the sample value: P(T > t) for H₁: μ > μ₀, P(T < t) for H₁: μ < μ₀, and 2P(T > |t|) for H₁: μ ≠ μ₀.",
        "Slide 363 Universal Decision Property: Reject H₀ at significance level α if and only if p-value < α."
      ],
      exampleTitle: "Interactive Slide 361 Multi-Distribution Power Visualizer & P-Value Calculator",
      exampleText:
        "Adjust the alternative mean μ₁ (e.g. 66, 68.5, 70 from Slide 360), sample size n (36 vs. 64 from Slide 358), and observed sample mean x̄_obs to inspect α, β(μ₁), Power = 1 − β, and the two-sided p-value!",
      labTitle: "Student Weight Test (H₀: μ = 68): Power Curves & Two-Tailed P-Value Lab",
      labSubtitle: "Slides 357–365: Visualizing H₀ vs. H₁ Sampling Distributions, β(μ₁), Power & P-Value",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Alternative Mean μ₁ (Slide 360: 66, 68.5, 70)</span>
                <span class="control-val" id="ch8m2-mu1-v">μ₁ = 68.5 kg</span>
              </div>
              <input type="range" id="ch8m2-mu1" min="65.5" max="70.5" step="0.5" value="68.5">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size n (Slide 358: 36 vs. 64)</span>
                <span class="control-val" id="ch8m2-n-v">n = 36 (SE = 0.60)</span>
              </div>
              <input type="range" id="ch8m2-n" min="16" max="100" step="4" value="36">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Observed Sample Mean x̄_obs (for P-Value)</span>
                <span class="control-val" id="ch8m2-xobs-v">x̄_obs = 69.20 kg</span>
              </div>
              <input type="range" id="ch8m2-xobs" min="66.2" max="69.8" step="0.1" value="69.2">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m2-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Significance Level α (x̄ ∉ [67, 69])</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch8m2-alpha">α = 0.0950 (9.50%)</span>
                <span class="m-sub" id="ch8m2-asub">Slide 358: P(X̄ &lt; 67 or X̄ &gt; 69 | μ=68)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Type II Error β &amp; Power at μ₁</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m2-beta">β = 0.8661, Power = 0.1339</span>
                <span class="m-sub" id="ch8m2-bsub">Slide 360: P(67 ≤ X̄ ≤ 69 | μ=68.5)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Two-Tailed P-Value at x̄_obs</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m2-pval">p-val = 0.0455</span>
                <span class="m-sub" id="ch8m2-psub">2P(Z &gt; |z_obs| = 2.00)</span>
              </div>
            </div>
          </div>
        `;

        const sMu1 = container.querySelector("#ch8m2-mu1");
        const sN = container.querySelector("#ch8m2-n");
        const sXobs = container.querySelector("#ch8m2-xobs");
        const svg = container.querySelector("#ch8m2-svg");

        function draw() {
          const mu0 = 68.0;
          const sig = 3.6;
          const mu1 = parseFloat(sMu1.value);
          const n = parseInt(sN.value, 10);
          const xobs = parseFloat(sXobs.value);
          const se = sig / Math.sqrt(n);

          container.querySelector("#ch8m2-mu1-v").textContent = `μ₁ = ${mu1.toFixed(1)} kg`;
          container.querySelector("#ch8m2-n-v").textContent = `n = ${n} (SE = ${se.toFixed(3)})`;
          container.querySelector("#ch8m2-xobs-v").textContent = `x̄_obs = ${xobs.toFixed(2)} kg`;

          const zCrit = 1.0 / se;
          const alpha = 2 * CH8MATH.normCdf(-zCrit);
          const zLo1 = (67 - mu1) / se;
          const zHi1 = (69 - mu1) / se;
          const beta = CH8MATH.normCdf(zHi1) - CH8MATH.normCdf(zLo1);
          const power = 1 - beta;

          const zObs = (xobs - mu0) / se;
          const pval = 2 * (1 - CH8MATH.normCdf(Math.abs(zObs)));

          container.querySelector("#ch8m2-alpha").textContent = `α = ${alpha.toFixed(4)} (${(alpha * 100).toFixed(2)}%)`;
          container.querySelector("#ch8m2-beta").textContent = `β = ${beta.toFixed(4)}, Power = ${power.toFixed(4)}`;
          container.querySelector("#ch8m2-bsub").textContent = `P(67 ≤ X̄ ≤ 69 | μ₁ = ${mu1.toFixed(1)})`;
          container.querySelector("#ch8m2-pval").textContent = `p-val = ${pval.toFixed(4)}`;
          container.querySelector("#ch8m2-psub").textContent = `2P(Z > |${zObs.toFixed(2)}|) • ${pval < alpha ? "Reject H₀ ✓" : "Do Not Reject H₀"}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          const xMin = 64.0,
            xMax = 72.0;
          const px = (x) => xL + ((x - xMin) / (xMax - xMin)) * W;
          const maxD = 1 / (se * Math.sqrt(2 * Math.PI));
          const py = (d) => yB - (d / (maxD * 1.1)) * H;

          let pts0 = [],
            pts1 = [],
            shBeta = [`${px(67).toFixed(1)},${yB}`];
          for (let i = 0; i <= 180; i++) {
            const x = xMin + (i / 180) * (xMax - xMin);
            const d0 = CH8MATH.normPdf((x - mu0) / se) / se;
            const d1 = CH8MATH.normPdf((x - mu1) / se) / se;
            pts0.push(`${px(x).toFixed(1)},${py(d0).toFixed(1)}`);
            pts1.push(`${px(x).toFixed(1)},${py(d1).toFixed(1)}`);
            if (x >= 67 && x <= 69) shBeta.push(`${px(x).toFixed(1)},${py(d1).toFixed(1)}`);
          }
          shBeta.push(`${px(69).toFixed(1)},${yB}`);

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slides 361 &amp; 365: H₀: μ = 68 (Cyan Solid) vs. H₁: μ = ${mu1.toFixed(1)} (Amber Dashed), Acceptance [67, 69]
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polygon points="${shBeta.join(" ")}" fill="rgba(251,191,36,0.28)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts0.join(" ")}"/>
            <polyline fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-dasharray="5,4" points="${pts1.join(" ")}"/>

            <!-- Critical boundaries 67 and 69 (Red dashed as in Slide 361) -->
            <line x1="${px(67)}" y1="${yT}" x2="${px(67)}" y2="${yB}" stroke="#fb7185" stroke-width="2" stroke-dasharray="4,3"/>
            <line x1="${px(69)}" y1="${yT}" x2="${px(69)}" y2="${yB}" stroke="#fb7185" stroke-width="2" stroke-dasharray="4,3"/>
            <text x="${px(67)}" y="${yB + 18}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">67.0</text>
            <text x="${px(68)}" y="${yB + 18}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">μ₀ = 68.0</text>
            <text x="${px(69)}" y="${yB + 18}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">69.0</text>

            <!-- Observed xbar line (Blue dashed as in Slide 365) -->
            <line x1="${px(xobs)}" y1="${yT + 12}" x2="${px(xobs)}" y2="${yB}" stroke="#34d399" stroke-width="2.2"/>
            <circle cx="${px(xobs)}" cy="${py(CH8MATH.normPdf((xobs - mu0) / se) / se)}" r="4.5" fill="#34d399"/>
            <text x="${px(xobs)}" y="${yT + 10}" fill="#34d399" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">x̄_obs=${xobs.toFixed(1)}</text>
          `;
        }

        [sMu1, sN, sXobs].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sMu1 = container.querySelector("#ch8m2-mu1");
        const sN = container.querySelector("#ch8m2-n");
        const sXobs = container.querySelector("#ch8m2-xobs");
        if (!sMu1 || !sN || !sXobs) return [];
        const mu1 = parseFloat(sMu1.value);
        const n = parseInt(sN.value, 10);
        const xobs = parseFloat(sXobs.value);
        const se = 3.6 / Math.sqrt(n);
        const zLo = (67 - mu1) / se;
        const zHi = (69 - mu1) / se;
        const beta = CH8MATH.normCdf(zHi) - CH8MATH.normCdf(zLo);
        const zObs = (xobs - 68) / se;
        const pval = 2 * (1 - CH8MATH.normCdf(Math.abs(zObs)));

        return [
          {
            label: "Type II error β(μ₁) and Power = 1 − β (Slide 360)",
            tex: String.raw`\beta(${mu1.toFixed(1)}) = P(67 \le \bar{X} \le 69 \mid \mu=${mu1.toFixed(1)}) = P(${zLo.toFixed(2)} < Z < ${zHi.toFixed(2)}) = ${beta.toFixed(4)} \implies \text{Power} = ${(1 - beta).toFixed(4)}`
          },
          {
            label: "Two-tailed p-value at x̄_obs (Slide 364)",
            tex: String.raw`t_{\text{obs}} = \frac{${xobs.toFixed(2)} - 68}{3.6/\sqrt{${n}}} = ${zObs.toFixed(3)} \implies \text{p-value} = 2P(Z > |${zObs.toFixed(3)}|) = ${pval.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.3: Testing the Mean μ of a Population: 3 Settings (Slides 366–386)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m3",
      num: "8.3",
      title: "Testing Population Mean μ: Z-Test, One-Sample t-Test & Benzene Case Study",
      slides: "Slides 366–386 / 463",
      section: "8.3. Testing the Mean of a Population",
      theoryTitle: "Three Settings for Testing H₀: μ = μ₀ (σ² Known, σ² Unknown t-Test & Large-n CLT)",
      theoryLead:
        "Section 8.3 develops hypothesis tests for a population mean μ across three settings (Slide 366): (1) Normal with known σ² using T = (X̄ − μ₀)/(σ/√n) ~ N(0, 1); (2) Normal with unknown σ² using Student's t-statistic T = (X̄ − μ₀)/√(S²/n) ~ t(n − 1); and (3) General distribution with large sample size n ≥ 30 using the CLT normal approximation. Moreover, Slide 373 proves the exact duality between two-sided tests at level α and 100(1 − α)% confidence intervals!",
      formulaLabel: "Slides 368, 375 & 383 One-Sample Test Statistics & Rejection Regions",
      formulaTex: String.raw`\sigma^2\text{ known: }T=\frac{\bar{X}-\mu_0}{\sigma/\sqrt{n}}\sim N(0,1), \qquad \sigma^2\text{ unknown: }T=\frac{\bar{X}-\mu_0}{\sqrt{S^2/n}}\sim t(n-1)`,
      keyPoints: [
        "Slides 367 & 370 Setting 1 (Monday Production Time, σ² = 144 known, n = 12): Testing H₀: μ = 89 vs. H₁: μ > 89 at α = 5% with x̄ = 92.2 gives t = (92.2 − 89)/(12/√12) = 0.9237 < z_{0.05} = 1.645 (p-value = 0.1778 > 0.05 → do not reject H₀).",
        "Slides 374 & 377 Setting 2 (Monday Production Time, σ² unknown, s = 10.75, n = 12): Using t(11), the critical region is [t_{0.05, 11}, ∞[ = [1.796, ∞[. Here t = (92.2 − 89)/√(10.75²/12) = 1.0312 < 1.796 → do not reject H₀.",
        "Slides 380–381 Setting 2 R Example (Benzene Concentration in Air, n = 20, H₀: μ = 1 vs. H₁: μ > 1 ppm): With x̄ = 2.1435 and s² = 3.0149, t = (2.1435 − 1)/√(3.0149/20) = 2.9458 > t_{0.05, 19} = 1.7291 (p-value = 0.00415 < 0.05 → Reject H₀!).",
        "Slides 382 & 385 Setting 3 (Large Sample n = 40, s = 12.75, x̄ = 92.2): By CLT, t = (92.2 − 89)/√(162.5625/40) = 1.5873 < z_{0.05} = 1.645 → still insufficient evidence at 5%."
      ],
      exampleTitle: "Interactive Slide 370, 377, 381 & 385 Mean Hypothesis Test Solver",
      exampleText:
        "Switch between the four worked examples from Section 8.3 (Monday Production Settings 1, 2, 3 and the Slide 380 Benzene cancer-agent study) or tweak x̄ and α to inspect the test statistic, rejection region, and p-value!",
      labTitle: "One-Sample Mean Hypothesis Testing: Z-Test vs. t(n − 1) Lab",
      labSubtitle: "Slides 366–386: Monday Morning Production (n=12, n=40) & Benzene Concentration (n=20)",

      renderLab(container) {
        const presets = {
          mon1: {
            label: "Slide 370: Monday Production (σ=12 known, n=12)",
            mu0: 89.0,
            xbar: 92.2,
            sd: 12.0,
            n: 12,
            useT: false
          },
          mon2: {
            label: "Slide 377: Monday Production (s=10.75, n=12, t₁₁)",
            mu0: 89.0,
            xbar: 92.2,
            sd: 10.75,
            n: 12,
            useT: true
          },
          ben: {
            label: "Slide 381: Benzene in Air (s=1.7364, n=20, t₁₉)",
            mu0: 1.0,
            xbar: 2.1435,
            sd: 1.736355,
            n: 20,
            useT: true
          },
          mon3: {
            label: "Slide 385: Monday Large Sample (s=12.75, n=40, CLT)",
            mu0: 89.0,
            xbar: 92.2,
            sd: 12.75,
            n: 40,
            useT: false
          }
        };

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Slide Worked Example</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-m83="mon1">Slide 370 (Z)</button>
                <button class="btn-action" data-m83="mon2">Slide 377 (t₁₁)</button>
                <button class="btn-action" data-m83="ben">Slide 381 Benzene</button>
                <button class="btn-action" data-m83="mon3">Slide 385 (n=40)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Observed Sample Mean (x̄)</span>
                <span class="control-val" id="ch8m3-xb-v">x̄ = 92.20</span>
              </div>
              <input type="range" id="ch8m3-xb" min="88.0" max="96.0" step="0.1" value="92.2">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Significance Level α (Right-Tailed H₁: μ &gt; μ₀)</span>
                <span class="control-val" id="ch8m3-a-v">α = 0.05</span>
              </div>
              <input type="range" id="ch8m3-a" min="0.01" max="0.10" step="0.01" value="0.05">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m3-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Test Statistic t</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m3-t">t = 0.9238</span>
                <span class="m-sub" id="ch8m3-tsub">Standard Error SE = 3.4641</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Critical Region [a, +∞[</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m3-crit">[1.645, +∞[</span>
                <span class="m-sub" id="ch8m3-csub">Cutoff z_{0.05} = 1.6449</span>
              </div>
              <div class="metric-box">
                <span class="m-label">P-Value &amp; Decision</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m3-dec">p = 0.1778 (Do Not Reject H₀)</span>
                <span class="m-sub" id="ch8m3-dsub">t &lt; 1.645 and p-value &gt; α</span>
              </div>
            </div>
          </div>
        `;

        let curKey = "mon1";
        const btns = container.querySelectorAll("[data-m83]");
        const sXb = container.querySelector("#ch8m3-xb");
        const sA = container.querySelector("#ch8m3-a");
        const svg = container.querySelector("#ch8m3-svg");

        function draw() {
          const cfg = presets[curKey];
          const xbar = parseFloat(sXb.value);
          const alpha = parseFloat(sA.value);

          container.querySelector("#ch8m3-xb-v").textContent = `x̄ = ${xbar.toFixed(2)}`;
          container.querySelector("#ch8m3-a-v").textContent = `α = ${alpha.toFixed(2)}`;

          const se = cfg.sd / Math.sqrt(cfg.n);
          const tVal = (xbar - cfg.mu0) / se;
          const crit = cfg.useT
            ? CH8MATH.tQuantile(1 - alpha, cfg.n - 1)
            : CH8MATH.normQuantile(1 - alpha);
          const pval = cfg.useT
            ? 1 - CH8MATH.tCdf(tVal, cfg.n - 1)
            : 1 - CH8MATH.normCdf(tVal);
          const reject = tVal >= crit;

          container.querySelector("#ch8m3-t").textContent = `t = ${tVal.toFixed(4)}`;
          container.querySelector("#ch8m3-tsub").textContent = `SE = ${cfg.sd.toFixed(2)}/√${cfg.n} = ${se.toFixed(4)}`;
          container.querySelector("#ch8m3-crit").textContent = `[${crit.toFixed(3)}, +∞[`;
          container.querySelector("#ch8m3-csub").textContent = cfg.useT
            ? `Cutoff t_{${alpha.toFixed(2)}, ${cfg.n - 1}} = ${crit.toFixed(4)}`
            : `Cutoff z_{${alpha.toFixed(2)}} = ${crit.toFixed(4)}`;
          container.querySelector("#ch8m3-dec").textContent =
            `p = ${pval.toFixed(4)} (${reject ? "Reject H₀ ✓" : "Do Not Reject H₀"})`;
          container.querySelector("#ch8m3-dec").style.color = reject
            ? "var(--accent-rose)"
            : "var(--accent-emerald)";
          container.querySelector("#ch8m3-dsub").textContent = reject
            ? `t = ${tVal.toFixed(3)} ≥ ${crit.toFixed(3)} (Significant at ${(alpha * 100).toFixed(0)}%)`
            : `t = ${tVal.toFixed(3)} < ${crit.toFixed(3)} (Insufficient evidence)`;

          container.dataset.mu0 = cfg.mu0.toFixed(2);
          container.dataset.xbar = xbar.toFixed(3);
          container.dataset.sd = cfg.sd.toFixed(3);
          container.dataset.n = cfg.n;
          container.dataset.t = tVal.toFixed(4);
          container.dataset.crit = crit.toFixed(4);
          container.dataset.pval = pval.toFixed(4);

          const xL = 55,
            xR = 665,
            yB = 198,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          const xMax = 4.0;
          const tx = (z) => xL + ((z + xMax) / (2 * xMax)) * W;
          const ty = (d) => yB - (d / 0.42) * H;

          let pts = [],
            shade = [`${tx(crit).toFixed(1)},${yB}`];
          for (let i = 0; i <= 160; i++) {
            const z = -xMax + (i / 160) * (2 * xMax);
            const d = cfg.useT ? CH8MATH.tPdf(z, cfg.n - 1) : CH8MATH.normPdf(z);
            pts.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
            if (z >= crit) shade.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
          }
          shade.push(`${tx(xMax).toFixed(1)},${yB}`);

          const critPx = tx(crit);
          const tPx = tx(Math.max(-3.8, Math.min(3.8, tVal)));
          const tPy = ty(cfg.useT ? CH8MATH.tPdf(tVal, cfg.n - 1) : CH8MATH.normPdf(tVal));

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              ${cfg.label} — Null Distribution ${cfg.useT ? `t(${cfg.n - 1})` : "N(0, 1)"} &amp; Rejection Region [${crit.toFixed(3)}, +∞[
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polygon points="${shade.join(" ")}" fill="rgba(251,113,133,0.35)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            <line x1="${critPx}" y1="${yT + 15}" x2="${critPx}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
            <text x="${critPx}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">Critical a = ${crit.toFixed(3)}</text>

            <line x1="${tPx}" y1="${tPy}" x2="${tPx}" y2="${yB}" stroke="${reject ? "#fb7185" : "#34d399"}" stroke-width="2.5"/>
            <circle cx="${tPx}" cy="${tPy}" r="5.5" fill="${reject ? "#fb7185" : "#34d399"}"/>
            <text x="${tPx}" y="${Math.max(52, tPy - 8)}" fill="${reject ? "#fb7185" : "#34d399"}" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
              t = ${tVal.toFixed(3)} (p=${pval.toFixed(4)})
            </text>
          `;
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            curKey = btn.dataset.m83;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            const cfg = presets[curKey];
            if (curKey === "ben") {
              sXb.min = "0.5";
              sXb.max = "3.0";
              sXb.step = "0.05";
              sXb.value = "2.1435";
            } else {
              sXb.min = "88.0";
              sXb.max = "96.0";
              sXb.step = "0.1";
              sXb.value = cfg.xbar;
            }
            sA.value = "0.05";
            draw();
          })
        );
        [sXb, sA].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.t) return [];
        return [
          {
            label: "One-sample test statistic & p-value evaluation (Slides 370, 377, 381 & 385)",
            tex: String.raw`t = \frac{\bar{x} - \mu_0}{s / \sqrt{n}} = \frac{${d.xbar} - ${d.mu0}}{${d.sd} / \sqrt{${d.n}}} = ${d.t}, \qquad \text{Cutoff} = ${d.crit}, \qquad \text{p-value} = ${d.pval}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.4: Testing the Variance σ² of a Population (Slides 387–391)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m4",
      num: "8.4",
      title: "Testing the Variance σ² of a Population: Boys Iron-Deficiency Study",
      slides: "Slides 387–391 / 463",
      section: "8.4. Testing the Variance of a Population",
      theoryTitle: "Chi-Square Test Statistic T = (n − 1)S² / σ₀² ~ χ²(n − 1) for H₀: σ² = σ₀²",
      theoryLead:
        "To test whether the variance σ² of a normal population equals a hypothesized value σ₀² (H₀: σ² = σ₀²), Slide 388 uses the pivotal quantity T = (n − 1)S² / σ₀² ~ χ²(n − 1) under H₀. For a two-sided alternative H₁: σ² ≠ σ₀², we reject H₀ when T falls in either tail: [0, χ²_{1−α/2}] ∪ [χ²_{α/2}, +∞[ (Slide 389).",
      formulaLabel: "Slides 388–390 Chi-Square Variance Test Statistic & Rejection Regions",
      formulaTex: String.raw`T = \frac{(n-1)S^2}{\sigma_0^2} \sim \chi^2(n-1)\;\text{under } H_0, \qquad \text{Two-Sided Rejection: }\bigl[0,\, \chi^2_{1-\alpha/2}\bigr] \cup \bigl[\chi^2_{\alpha/2},\, +\infty\bigr[`,
      keyPoints: [
        "Slide 387 Iron-Deficiency Study Setup: In U.S. children, daily iron intake is normal with μ = 12.5 mg and σ₀ = 4.75 mg (H₀: σ² = 4.75² vs. H₁: σ² ≠ 4.75²). A sample of n = 50 boys has x̄ = 14.44 mg and s = 5.56 mg.",
        "Slide 390 Critical Values for df = n − 1 = 49 at α = 5%: The lower 2.5% critical value is χ²_{0.975, 49} = 31.5549 and the upper 2.5% critical value is χ²_{0.025, 49} = 70.2224.",
        "Slide 390 Test Statistic Evaluation: t = (n − 1)s² / σ₀² = (49 × 5.56²) / 4.75² = 1514.7664 / 22.5625 = 67.1365.",
        "Conclusion: Because 67.1365 lies inside the acceptance interval ]31.5549, 70.2224[, we cannot reject H₀ at 5% (though it is close to the upper cutoff 70.2224!)."
      ],
      exampleTitle: "Interactive Slide 390 Boys Iron-Deficiency Variance Test Explorer",
      exampleText:
        "Adjust the sample standard deviation s (default s = 5.56 mg from Slide 390) and sample size n (default n = 50) to see when T = (n − 1)s² / 4.75² crosses the upper χ²_{0.025} or lower χ²_{0.975} rejection boundary!",
      labTitle: "Chi-Square Variance Test T = (n − 1)S² / σ₀² ~ χ²(n − 1) Lab",
      labSubtitle: "Slides 387–391: Iron-Deficiency Diet Study (n = 50, σ₀ = 4.75 mg, s = 5.56 mg)",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Sample Standard Deviation s (mg)</span>
                <span class="control-val" id="ch8m4-s-v">s = 5.56 mg (Slide 390)</span>
              </div>
              <input type="range" id="ch8m4-s" min="3.20" max="6.40" step="0.04" value="5.56">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size n (df = n − 1)</span>
                <span class="control-val" id="ch8m4-n-v">n = 50 (df = 49)</span>
              </div>
              <input type="range" id="ch8m4-n" min="15" max="80" step="1" value="50">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Alternative Hypothesis H₁ (Slide 391)</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-valt="two">σ² ≠ 4.75² (Two)</button>
                <button class="btn-action" data-valt="gt">σ² &gt; 4.75² (Right)</button>
                <button class="btn-action" data-valt="lt">σ² &lt; 4.75² (Left)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m4-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Test Statistic T = (n−1)s²/σ₀²</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m4-t">t = 67.1365</span>
                <span class="m-sub" id="ch8m4-tsub">49 × 5.56² / 4.75² (df = 49)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">5% Critical Boundaries</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m4-crit">[31.555, 70.222]</span>
                <span class="m-sub" id="ch8m4-csub">Reject outside this interval</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Decision at α = 5%</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m4-dec">Do Not Reject H₀</span>
                <span class="m-sub" id="ch8m4-dsub">p-value = 0.0882 &gt; 0.05</span>
              </div>
            </div>
          </div>
        `;

        let altMode = "two";
        const btns = container.querySelectorAll("[data-valt]");
        const sS = container.querySelector("#ch8m4-s");
        const sN = container.querySelector("#ch8m4-n");
        const svg = container.querySelector("#ch8m4-svg");

        function draw() {
          const s = parseFloat(sS.value);
          const n = parseInt(sN.value, 10);
          const df = n - 1;
          const sig0 = 4.75;
          const tVal = (df * s * s) / (sig0 * sig0);

          container.querySelector("#ch8m4-s-v").textContent =
            Math.abs(s - 5.56) < 0.01 ? "s = 5.56 mg (Slide 390)" : `s = ${s.toFixed(2)} mg`;
          container.querySelector("#ch8m4-n-v").textContent = `n = ${n} (df = ${df})`;

          let cLo, cHi, reject, pval;
          const cdf = CH8MATH.chiSqCdf(tVal, df);
          if (altMode === "two") {
            cLo = CH8MATH.chiSqQuantile(0.025, df);
            cHi = CH8MATH.chiSqQuantile(0.975, df);
            reject = tVal <= cLo || tVal >= cHi;
            pval = 2 * Math.min(cdf, 1 - cdf);
            container.querySelector("#ch8m4-crit").textContent = `[${cLo.toFixed(3)}, ${cHi.toFixed(3)}]`;
            container.querySelector("#ch8m4-csub").textContent = `χ²_{0.975} = ${cLo.toFixed(2)}, χ²_{0.025} = ${cHi.toFixed(2)}`;
          } else if (altMode === "gt") {
            cLo = 0;
            cHi = CH8MATH.chiSqQuantile(0.95, df);
            reject = tVal >= cHi;
            pval = 1 - cdf;
            container.querySelector("#ch8m4-crit").textContent = `[${cHi.toFixed(3)}, +∞[`;
            container.querySelector("#ch8m4-csub").textContent = `Right-tailed χ²_{0.05, ${df}} = ${cHi.toFixed(3)}`;
          } else {
            cLo = CH8MATH.chiSqQuantile(0.05, df);
            cHi = Infinity;
            reject = tVal <= cLo;
            pval = cdf;
            container.querySelector("#ch8m4-crit").textContent = `[0, ${cLo.toFixed(3)}]`;
            container.querySelector("#ch8m4-csub").textContent = `Left-tailed χ²_{0.95, ${df}} = ${cLo.toFixed(3)}`;
          }

          container.querySelector("#ch8m4-t").textContent = `t = ${tVal.toFixed(4)}`;
          container.querySelector("#ch8m4-tsub").textContent = `${df} × ${s.toFixed(2)}² / 4.75² (df = ${df})`;
          container.querySelector("#ch8m4-dec").textContent = reject ? "Reject H₀ ✓" : "Do Not Reject H₀";
          container.querySelector("#ch8m4-dec").style.color = reject
            ? "var(--accent-rose)"
            : "var(--accent-emerald)";
          container.querySelector("#ch8m4-dsub").textContent = `p-value = ${pval.toFixed(4)}`;

          const xL = 55,
            xR = 665,
            yB = 198,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          const uMin = Math.max(0, df - 4 * Math.sqrt(2 * df));
          const uMax = df + 4.5 * Math.sqrt(2 * df);
          const ux = (u) => xL + ((u - uMin) / (uMax - uMin)) * W;
          const maxD = CH8MATH.chiSqPdf(Math.max(1, df - 2), df) * 1.15;
          const uy = (d) => yB - Math.min(1, d / maxD) * H;

          let pts = [];
          for (let i = 1; i <= 160; i++) {
            const u = uMin + (i / 160) * (uMax - uMin);
            pts.push(`${ux(u).toFixed(1)},${uy(CH8MATH.chiSqPdf(u, df)).toFixed(1)}`);
          }

          const tPx = ux(Math.max(uMin, Math.min(uMax, tVal)));
          const tPy = uy(CH8MATH.chiSqPdf(tVal, df));

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slides 389–390: χ²(${df}) Null Distribution &amp; Observed T = ${tVal.toFixed(2)}
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            ${
              cLo > 0
                ? `<line x1="${ux(cLo)}" y1="${yT + 15}" x2="${ux(cLo)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
                   <text x="${ux(cLo)}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">χ²_low=${cLo.toFixed(2)}</text>`
                : ""
            }
            ${
              Number.isFinite(cHi)
                ? `<line x1="${ux(cHi)}" y1="${yT + 15}" x2="${ux(cHi)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
                   <text x="${ux(cHi)}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">χ²_high=${cHi.toFixed(2)}</text>`
                : ""
            }

            <line x1="${tPx}" y1="${tPy}" x2="${tPx}" y2="${yB}" stroke="${reject ? "#fb7185" : "#34d399"}" stroke-width="2.5"/>
            <circle cx="${tPx}" cy="${tPy}" r="5.5" fill="${reject ? "#fb7185" : "#34d399"}"/>
            <text x="${tPx}" y="${Math.max(52, tPy - 8)}" fill="${reject ? "#fb7185" : "#34d399"}" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
              t = ${tVal.toFixed(2)}
            </text>
          `;
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            altMode = btn.dataset.valt;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            draw();
          })
        );
        [sS, sN].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sS = container.querySelector("#ch8m4-s");
        const sN = container.querySelector("#ch8m4-n");
        if (!sS || !sN) return [];
        const s = parseFloat(sS.value);
        const n = parseInt(sN.value, 10);
        const df = n - 1;
        const tVal = (df * s * s) / (4.75 * 4.75);
        const cLo = CH8MATH.chiSqQuantile(0.025, df);
        const cHi = CH8MATH.chiSqQuantile(0.975, df);

        return [
          {
            label: "Chi-square variance test statistic under H₀: σ₀ = 4.75 (Slide 390)",
            tex: String.raw`t = \frac{(n-1)s^2}{\sigma_0^2} = \frac{${df} \times ${s.toFixed(2)}^2}{4.75^2} = ${tVal.toFixed(4)} \sim \chi^2(${df})`
          },
          {
            label: "Two-sided 5% critical boundaries",
            tex: String.raw`\chi^2_{0.975,\,${df}} = ${cLo.toFixed(4)}, \qquad \chi^2_{0.025,\,${df}} = ${cHi.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.5: Testing a Proportion p: Exact Binomial vs. CLT Z-Test (Slides 392–397)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m5",
      num: "8.5",
      title: "Testing a Proportion p: Exact Binomial (8/15) vs. Large-Sample Z-Test (40/75)",
      slides: "Slides 392–397 / 463",
      section: "8.5. Testing on a Proportion",
      theoryTitle: "Richmond Heat Pumps Study: Why Sample Size Turns an Inconclusive Result Significant",
      theoryLead:
        "To test H₀: p = p₀ for a binomial proportion, Section 8.5 distinguishes small vs. large samples: when n is small (Slides 392–394), we compute the exact two-sided P-value from X ~ B(n, p₀) as 2P(X ≤ x | p = p₀) (if x < np₀). When n is large with np₀ > 5 and n(1 − p₀) > 5 (Slides 395–396), the CLT gives T = (P̂ − p₀)/√[p₀(1 − p₀)/n] ≈ N(0, 1)!",
      formulaLabel: "Slides 393 & 395 Small-Sample Exact Binomial P-Value vs. Large-Sample Z-Statistic",
      formulaTex: String.raw`\text{Small }n:\;\text{P-value} = 2P(X \le x \mid B(n, p_0)), \qquad \text{Large }n:\; T = \frac{\hat{P} - p_0}{\sqrt{p_0(1-p_0)/n}} \approx N(0,1)`,
      keyPoints: [
        "Slide 394 Small-Sample Survey (Richmond Heat Pumps, H₀: p = 0.70 vs. H₁: p ≠ 0.70, α = 0.10): In a survey of n = 15 new homes, x = 8 have heat pumps (p̂ = 8/15 = 0.5333 < p₀ = 0.70, np₀ = 10.5). The exact P-value is 2P(X ≤ 8 | p = 0.70) = 0.2622 > 0.10 → cannot reject H₀.",
        "Slide 396 Large-Sample Survey (Same Proportion p̂ = 40/75 = 0.5333, n = 75): Since np₀ = 52.5 > 5 and n(1 − p₀) = 22.5 > 5, we use the normal test statistic t = (40/75 − 0.7) / √(0.7 × 0.3 / 75) = −3.1497 < −z_{0.05} = −1.645.",
        "Slide 396–397 P-Value & Conclusion: P-value = 2P(Z ≤ −3.1497) = 0.001634 < 0.10 → Reject H₀! There is strong evidence against the builder's 70% claim.",
        "Exam Insight: Notice that both surveys observed the EXACT same sample proportion (8/15 = 40/75 = 53.33%), but quintupling n from 15 to 75 shrank the standard error by √5 and dropped the p-value from 0.2622 to 0.0016!"
      ],
      exampleTitle: "Interactive Richmond Heat Pumps Survey Comparator: n = 15 (8/15) vs. n = 75 (40/75)",
      exampleText:
        "Toggle between Slide 394's small survey (x = 8, n = 15) and Slide 396's large survey (x = 40, n = 75), or scrub the observed count x to compare the exact Binomial p-value against the normal approximation!",
      labTitle: "Richmond Heat Pumps Proportion Test (H₀: p = 0.70 vs. H₁: p ≠ 0.70, α = 0.10)",
      labSubtitle: "Slides 392–397: Comparing Small-Sample Exact Binomial (8/15) vs. Large-Sample Z-Test (40/75)",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Richmond Heat Pump Survey</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-hp="15">Slide 394: x = 8 / n = 15</button>
                <button class="btn-action" data-hp="75">Slide 396: x = 40 / n = 75</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Observed Homes with Heat Pumps (x)</span>
                <span class="control-val" id="ch8m5-x-v">x = 8 (p̂ = 0.5333)</span>
              </div>
              <input type="range" id="ch8m5-x" min="2" max="15" step="1" value="8">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m5-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Sample Proportion &amp; Expected np₀</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m5-p">p̂ = 0.5333 (x = 8)</span>
                <span class="m-sub" id="ch8m5-np">np₀ = 10.5, n(1−p₀) = 4.5</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Test Statistic &amp; Method</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m5-stat">Exact B(15, 0.70)</span>
                <span class="m-sub" id="ch8m5-statsub">z-approx = −1.4086</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Two-Sided P-Value (vs. α = 0.10)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m5-pval">P-val = 0.2623 (&gt; 0.10)</span>
                <span class="m-sub" id="ch8m5-dec">Do Not Reject H₀ (Insufficient evidence)</span>
              </div>
            </div>
          </div>
        `;

        let n = 15;
        const btns = container.querySelectorAll("[data-hp]");
        const sX = container.querySelector("#ch8m5-x");
        const svg = container.querySelector("#ch8m5-svg");

        function draw() {
          const x = parseInt(sX.value, 10);
          const p0 = 0.7;
          const phat = x / n;
          const np0 = n * p0;
          const nq0 = n * (1 - p0);
          const zVal = (phat - p0) / Math.sqrt((p0 * (1 - p0)) / n);

          const exactP =
            x <= np0
              ? Math.min(1, 2 * CH8MATH.binomCdf(x, n, p0))
              : Math.min(1, 2 * (1 - CH8MATH.binomCdf(x - 1, n, p0)));
          const normP = 2 * (1 - CH8MATH.normCdf(Math.abs(zVal)));
          const activeP = n === 15 ? exactP : normP;
          const reject = activeP < 0.1;

          container.querySelector("#ch8m5-x-v").textContent = `x = ${x} (p̂ = ${phat.toFixed(4)})`;
          container.querySelector("#ch8m5-p").textContent = `p̂ = ${phat.toFixed(4)} (x = ${x}/${n})`;
          container.querySelector("#ch8m5-np").textContent = `np₀ = ${np0.toFixed(1)}, n(1−p₀) = ${nq0.toFixed(1)}`;
          container.querySelector("#ch8m5-stat").textContent =
            n === 15 ? `Exact B(15, 0.70)` : `t = ${zVal.toFixed(4)} (Cutoff ±1.645)`;
          container.querySelector("#ch8m5-statsub").textContent =
            n === 15 ? `Normal z = ${zVal.toFixed(4)}` : `Exact B(75, 0.7) P-val = ${exactP.toFixed(5)}`;
          container.querySelector("#ch8m5-pval").textContent =
            `P-val = ${activeP.toFixed(4)} (${reject ? "< 0.10" : "> 0.10"})`;
          container.querySelector("#ch8m5-pval").style.color = reject
            ? "var(--accent-rose)"
            : "var(--accent-emerald)";
          container.querySelector("#ch8m5-dec").textContent = reject
            ? "Reject H₀ ✓ (Doubt builder's 70% claim)"
            : "Do Not Reject H₀ (Insufficient evidence)";

          container.dataset.n = n;
          container.dataset.x = x;
          container.dataset.phat = phat.toFixed(4);
          container.dataset.z = zVal.toFixed(4);
          container.dataset.pval = activeP.toFixed(5);

          const xL = 55,
            xR = 665,
            yB = 200,
            yT = 36,
            W = xR - xL,
            H = yB - yT;

          if (n === 15) {
            let bars = "";
            for (let k = 0; k <= 15; k++) {
              const cx = xL + (k / 15) * (W - 30) + 15;
              const pk = CH8MATH.binomPmf(k, 15, p0);
              const bh = (pk / 0.25) * H;
              const isTail = (x <= np0 && k <= x) || (x > np0 && k >= x);
              bars += `
                <rect x="${(cx - 12).toFixed(1)}" y="${(yB - bh).toFixed(1)}" width="24" height="${bh.toFixed(1)}" rx="3"
                  fill="${isTail ? "#fb7185" : "rgba(56,189,248,0.5)"}" stroke="${isTail ? "#fff" : "#38bdf8"}" stroke-width="1.2"/>
                <text x="${cx.toFixed(1)}" y="${yB + 16}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${k}</text>
              `;
            }
            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 394 (n = 15): Exact Binomial B(15, 0.70) PMF &amp; One-Sided Tail P(X ≤ ${x}) = ${(exactP / 2).toFixed(4)}
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              ${bars}
            `;
          } else {
            const xMax = 4.0;
            const tx = (z) => xL + ((z + xMax) / (2 * xMax)) * W;
            const ty = (d) => yB - (d / 0.42) * H;
            let pts = [];
            for (let i = 0; i <= 160; i++) {
              const z = -xMax + (i / 160) * (2 * xMax);
              pts.push(`${tx(z).toFixed(1)},${ty(CH8MATH.normPdf(z)).toFixed(1)}`);
            }
            const zPx = tx(Math.max(-3.8, Math.min(3.8, zVal)));
            const zPy = ty(CH8MATH.normPdf(zVal));

            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 396 (n = 75): Large-Sample Z-Statistic t = ${zVal.toFixed(4)} vs. α = 0.10 Cutoffs ±1.645
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>
              <line x1="${tx(-1.645)}" y1="${yT + 15}" x2="${tx(-1.645)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="${tx(1.645)}" y1="${yT + 15}" x2="${tx(1.645)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="${zPx}" y1="${zPy}" x2="${zPx}" y2="${yB}" stroke="#fb7185" stroke-width="2.5"/>
              <circle cx="${zPx}" cy="${zPy}" r="5.5" fill="#fb7185"/>
              <text x="${zPx}" y="${Math.max(52, zPy - 8)}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">t = ${zVal.toFixed(3)}</text>
            `;
          }
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            n = parseInt(btn.dataset.hp, 10);
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            if (n === 15) {
              sX.min = "2";
              sX.max = "15";
              sX.value = "8";
            } else {
              sX.min = "30";
              sX.max = "65";
              sX.value = "40";
            }
            draw();
          })
        );
        sX.addEventListener("input", draw);
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.n) return [];
        if (d.n === "15") {
          return [
            {
              label: "Exact two-sided Binomial P-value (Slide 394, n = 15, p₀ = 0.7)",
              tex: String.raw`x = ${d.x} \implies \text{P-value} = 2P(X \le ${d.x} \mid p=0.7) = ${d.pval} > \alpha = 0.10`
            }
          ];
        }
        return [
          {
            label: "Large-sample Z-test for proportion (Slide 396, n = 75, p₀ = 0.7)",
            tex: String.raw`t = \frac{\hat{p} - p_0}{\sqrt{p_0(1-p_0)/n}} = \frac{${d.x}/75 - 0.7}{\sqrt{0.7 \times 0.3 / 75}} = ${d.z}, \qquad \text{P-value} = 2P(Z \le -|${d.z}|) = ${d.pval}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.6: Comparing Two Independent Means: Pooled vs. Welch t-Test (Slides 398–405)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m6",
      num: "8.6",
      title: "Comparing Two Independent Means: Pooled Variance S_P² vs. Welch's t(ν)",
      slides: "Slides 398–405 / 463",
      section: "8.6. Comparing the Means of Two Populations",
      theoryTitle: "Independent Two-Sample Tests for H₀: μ₁ − μ₂ = d₀ (Pooled t vs. Welch-Satterthwaite)",
      theoryLead:
        "When comparing the means of two independent populations (X̄₁ − X̄₂ ~ N(μ₁ − μ₂, σ₁²/n₁ + σ₂²/n₂), Slide 399), Slide 401 distinguishes two small-sample normal cases when variances are unknown: (1) if σ₁² = σ₂² = σ², we pool the sample variances into S_P² and use T ~ t(n₁ + n₂ − 2); (2) if σ₁² ≠ σ₂², we use Welch's unpooled t-statistic with Satterthwaite degrees of freedom ν!",
      formulaLabel: "Slide 401 Pooled Two-Sample t-Test (σ₁²=σ₂²) vs. Welch's t-Test (σ₁²≠σ₂²)",
      formulaTex: String.raw`S_P^2 = \frac{(n_1-1)S_1^2 + (n_2-1)S_2^2}{n_1+n_2-2}, \quad T_{\text{pool}} = \frac{(\bar{X}_1-\bar{X}_2)-d_0}{\sqrt{S_P^2\!\left(\frac{1}{n_1}+\frac{1}{n_2}\right)}} \sim t(n_1+n_2-2), \quad T_{\text{Welch}} = \frac{\bar{X}_1-\bar{X}_2-d_0}{\sqrt{\frac{S_1^2}{n_1}+\frac{S_2^2}{n_2}}} \sim t(\nu)`,
      keyPoints: [
        "Slides 402–404 Treatment 1 vs. Treatment 2 Example (H₀: μ₁ − μ₂ = 0 vs. H₁: μ₁ − μ₂ > 0, α = 5%): Treatment 1 {17, 19, 15, 18, 21, 18} has n₁ = 6, x̄₁ = 18, s₁² = 20/5 = 4.0. Treatment 2 {18, 15, 13, 16, 13} has n₂ = 5, x̄₂ = 15, s₂² = 18/4 = 4.5.",
        "Slide 403 Pooled Variance Calculation: s_P² = (5 × 4 + 4 × 4.5)/(6 + 5 − 2) = 38 / 9 = 4.2222.",
        "Slide 404 Pooled Test Statistic: t = (18 − 15)/√[4.2222(1/6 + 1/5)] = 3 / 1.2443 = 2.4111 > t_{0.05, 9} = 1.833 (R `var.equal=T`: p-value = 0.01959 < 0.05 → Reject H₀!).",
        "Slide 405 Welch Two-Sample t-Test (`var.equal=F`): Without assuming equal variances, ν = (4/6 + 4.5/5)² / [(4/6)²/5 + (4.5/5)²/4] = 8.4233 and t = 2.3968 (p-value = 0.02095)."
      ],
      exampleTitle: "Interactive Slide 402–405 Treatment 1 vs. Treatment 2 Pooled & Welch Comparator",
      exampleText:
        "Adjust the sample mean difference x̄₁ − x̄₂ or sample variances s₁² and s₂² (starting at Slide 403's exact values x̄₁ = 18, x̄₂ = 15, s₁² = 4.0, s₂² = 4.5) to compare the Pooled t(9) test and Welch's t(ν) test side-by-side!",
      labTitle: "Two-Sample Pooled t-Test vs. Welch's t-Test Comparator",
      labSubtitle: "Slides 398–405: Treatment 1 (n₁=6, x̄₁=18, s₁²=4) vs. Treatment 2 (n₂=5, x̄₂=15, s₂²=4.5)",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Treatment 1 Mean x̄₁ (n₁ = 6)</span>
                <span class="control-val" id="ch8m6-xb1-v">x̄₁ = 18.0 (Slide 403)</span>
              </div>
              <input type="range" id="ch8m6-xb1" min="15.0" max="20.0" step="0.2" value="18.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Treatment 1 Variance s₁²</span>
                <span class="control-val" id="ch8m6-s1-v">s₁² = 4.00</span>
              </div>
              <input type="range" id="ch8m6-s1" min="1.5" max="10.0" step="0.5" value="4.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Treatment 2 Variance s₂² (n₂ = 5, x̄₂ = 15)</span>
                <span class="control-val" id="ch8m6-s2-v">s₂² = 4.50</span>
              </div>
              <input type="range" id="ch8m6-s2" min="1.5" max="12.0" step="0.5" value="4.5">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m6-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Pooled Variance s_P² (df = 9)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m6-sp">s_P² = 4.2222</span>
                <span class="m-sub" id="ch8m6-spsub">(5·s₁² + 4·s₂²) / 9</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Pooled t-Test (var.equal = T)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m6-tpool">t = 2.4111 (p = 0.0196)</span>
                <span class="m-sub" id="ch8m6-tp-sub">Cutoff t_{0.05, 9} = 1.8331</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Welch t-Test (var.equal = F)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m6-twelch">t = 2.3968 (p = 0.0210)</span>
                <span class="m-sub" id="ch8m6-tw-sub">Satterthwaite df ν = 8.423</span>
              </div>
            </div>
          </div>
        `;

        const sXb1 = container.querySelector("#ch8m6-xb1");
        const sS1 = container.querySelector("#ch8m6-s1");
        const sS2 = container.querySelector("#ch8m6-s2");
        const svg = container.querySelector("#ch8m6-svg");

        function draw() {
          const n1 = 6,
            n2 = 5,
            xb2 = 15.0;
          const xb1 = parseFloat(sXb1.value);
          const s1Sq = parseFloat(sS1.value);
          const s2Sq = parseFloat(sS2.value);

          container.querySelector("#ch8m6-xb1-v").textContent =
            Math.abs(xb1 - 18) < 0.01 ? "x̄₁ = 18.0 (Slide 403)" : `x̄₁ = ${xb1.toFixed(1)}`;
          container.querySelector("#ch8m6-s1-v").textContent = `s₁² = ${s1Sq.toFixed(2)}`;
          container.querySelector("#ch8m6-s2-v").textContent = `s₂² = ${s2Sq.toFixed(2)}`;

          const spSq = ((n1 - 1) * s1Sq + (n2 - 1) * s2Sq) / (n1 + n2 - 2);
          const sePool = Math.sqrt(spSq * (1 / n1 + 1 / n2));
          const tPool = (xb1 - xb2) / sePool;
          const pPool = 1 - CH8MATH.tCdf(tPool, 9);

          const v1 = s1Sq / n1,
            v2 = s2Sq / n2;
          const seWelch = Math.sqrt(v1 + v2);
          const tWelch = (xb1 - xb2) / seWelch;
          const nuWelch = ((v1 + v2) * (v1 + v2)) / ((v1 * v1) / (n1 - 1) + (v2 * v2) / (n2 - 1));
          const pWelch = 1 - CH8MATH.tCdf(tWelch, nuWelch);

          container.querySelector("#ch8m6-sp").textContent = `s_P² = ${spSq.toFixed(4)}`;
          container.querySelector("#ch8m6-spsub").textContent = `(5×${s1Sq.toFixed(1)} + 4×${s2Sq.toFixed(1)}) / 9`;
          container.querySelector("#ch8m6-tpool").textContent = `t = ${tPool.toFixed(4)} (p = ${pPool.toFixed(4)})`;
          container.querySelector("#ch8m6-twelch").textContent = `t = ${tWelch.toFixed(4)} (p = ${pWelch.toFixed(4)})`;
          container.querySelector("#ch8m6-tw-sub").textContent = `Satterthwaite df ν = ${nuWelch.toFixed(3)}`;

          const xL = 55,
            xR = 665,
            yB = 198,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          const xMax = 4.0;
          const tx = (z) => xL + ((z + xMax) / (2 * xMax)) * W;
          const ty = (d) => yB - (d / 0.42) * H;
          const crit = 1.8331;

          let pts = [],
            shade = [`${tx(crit).toFixed(1)},${yB}`];
          for (let i = 0; i <= 160; i++) {
            const z = -xMax + (i / 160) * (2 * xMax);
            const d = CH8MATH.tPdf(z, 9);
            pts.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
            if (z >= crit) shade.push(`${tx(z).toFixed(1)},${ty(d).toFixed(1)}`);
          }
          shade.push(`${tx(xMax).toFixed(1)},${yB}`);

          const tpPx = tx(Math.max(-3.8, Math.min(3.8, tPool)));
          const tpPy = ty(CH8MATH.tPdf(tPool, 9));

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slides 403–405: Pooled t(9) Distribution, Rejection Region [1.833, +∞[ &amp; Observed t = ${tPool.toFixed(3)}
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polygon points="${shade.join(" ")}" fill="rgba(251,113,133,0.32)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>

            <line x1="${tx(crit)}" y1="${yT + 15}" x2="${tx(crit)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
            <text x="${tx(crit)}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">t_{0.05, 9} = 1.833</text>

            <line x1="${tpPx}" y1="${tpPy}" x2="${tpPx}" y2="${yB}" stroke="#34d399" stroke-width="2.5"/>
            <circle cx="${tpPx}" cy="${tpPy}" r="5.5" fill="#34d399"/>
            <text x="${tpPx}" y="${Math.max(52, tpPy - 8)}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">
              t_pool = ${tPool.toFixed(3)}
            </text>
          `;
        }

        [sXb1, sS1, sS2].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sXb1 = container.querySelector("#ch8m6-xb1");
        const sS1 = container.querySelector("#ch8m6-s1");
        const sS2 = container.querySelector("#ch8m6-s2");
        if (!sXb1 || !sS1 || !sS2) return [];
        const xb1 = parseFloat(sXb1.value);
        const s1Sq = parseFloat(sS1.value);
        const s2Sq = parseFloat(sS2.value);
        const spSq = (5 * s1Sq + 4 * s2Sq) / 9;
        const tPool = (xb1 - 15) / Math.sqrt(spSq * (1 / 6 + 1 / 5));

        return [
          {
            label: "Pooled variance s_P² and two-sample t-statistic (Slides 403–404)",
            tex: String.raw`s_P^2 = \frac{5(${s1Sq.toFixed(1)}) + 4(${s2Sq.toFixed(1)})}{6 + 5 - 2} = ${spSq.toFixed(4)}, \qquad t = \frac{${xb1.toFixed(1)} - 15}{\sqrt{${spSq.toFixed(4)}\left(\frac{1}{6} + \frac{1}{5}\right)}} = ${tPool.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.7: Paired Observations t-Test (Slides 406–412)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m7",
      num: "8.7",
      title: "Paired Observations t-Test on Differences Dᵢ = X₂ᵢ − X₁ᵢ (Hormone Study)",
      slides: "Slides 406–412 / 463",
      section: "8.6. Comparing the Means of Two Populations (Paired)",
      theoryTitle: "Eliminating Subject-to-Subject Variability via Within-Subject Differences Dᵢ",
      theoryLead:
        "When two measurements (X₁ᵢ, X₂ᵢ) are recorded on the SAME individual i (e.g., before and during treatment, Slide 406), the observations are not independent! Taking within-subject differences Dᵢ = X₂ᵢ − X₁ᵢ reduces the two-sample problem to a one-sample t-test on H₀: μ_D = d via T = (D̄ − d) / √(S_D²/n) ~ t(n − 1) (Slides 407–408).",
      formulaLabel: "Slides 407–411 Paired Difference t-Test & 100(1 − α)% Confidence Interval for μ_D",
      formulaTex: String.raw`D_i = X_{2i} - X_{1i}, \qquad T = \frac{\bar{D} - d}{\sqrt{S_D^2/n}} \sim t(n-1), \qquad \text{CI for }\mu_D:\;\left[\bar{D} - t_{\alpha/2}\sqrt{\frac{S_D^2}{n}},\, \bar{D} + t_{\alpha/2}\sqrt{\frac{S_D^2}{n}}\right]`,
      keyPoints: [
        "Slide 406 Clinical Trial Dataset (n = 10 Women, Systolic Blood Pressure Before vs. During Hormone Fertility Treatment): Before = {115, 112, 107, 119, 115, 138, 126, 105, 104, 115}, During = {128, 115, 106, 128, 122, 145, 132, 109, 102, 117}.",
        "Slide 410 Differences Dᵢ = X₂ᵢ − X₁ᵢ: D = {13, 3, −1, 9, 7, 7, 6, 4, −2, 2}, yielding sample mean difference D̄ = 48 / 10 = 4.8 mm Hg and sample variance S_D² = 187.6 / 9 = 20.8444.",
        "Slides 409 & 411 Two-Sided Test of H₀: μ_D = 0 vs. H_a: μ_D ≠ 0 at α = 5%: The rejection region for t(9) is ]−∞, −2.262] ∪ [2.262, +∞[. Since t = 4.8 / √(20.8444/10) = 3.3247 > 2.262 (p-value = 0.008874 < 0.05), we reject H₀!",
        "Slides 411–412 95% Confidence Interval for μ_D: 4.8 ± 2.262√(20.8444/10) = [1.534, 8.066] mm Hg (`t.test(pressdu, pressbe, paired=T)`)."
      ],
      exampleTitle: "Interactive Slide 406–412 Paired Blood Pressure Visualizer & Paired vs. Unpaired Comparison",
      exampleText:
        "Inspect the 10 women's Before → During trajectories from Slide 406, and adjust a uniform shift ΔD or significance level α to see why pairing removes between-woman baseline variation (104 to 138 mm Hg) and achieves t = 3.3247!",
      labTitle: "Paired Differences Dᵢ = X₂ᵢ − X₁ᵢ Blood Pressure Clinical Trial Lab",
      labSubtitle: "Slides 406–412: 10 Women Before vs. During Hormone Treatment (D̄ = 4.8, S_D² = 20.8444, t = 3.3247)",

      renderLab(container) {
        const before = [115, 112, 107, 119, 115, 138, 126, 105, 104, 115];
        const baseDiffs = [13, 3, -1, 9, 7, 7, 6, 4, -2, 2];

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Treatment Effect Shift (ΔD added to Dᵢ)</span>
                <span class="control-val" id="ch8m7-dd-v">ΔD = +0.0 (Slide 410: D̄ = 4.8)</span>
              </div>
              <input type="range" id="ch8m7-dd" min="-4.0" max="3.0" step="0.2" value="0.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Null Hypothesized Difference (d in H₀: μ_D = d)</span>
                <span class="control-val" id="ch8m7-d0-v">d = 0.0 mm Hg</span>
              </div>
              <input type="range" id="ch8m7-d0" min="-2.0" max="4.0" step="0.5" value="0.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m7-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Mean &amp; Variance of Dᵢ (n = 10)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m7-dbar">D̄ = 4.80, S_D² = 20.8444</span>
                <span class="m-sub" id="ch8m7-se">SE(D̄) = √(20.8444/10) = 1.4438</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Paired t-Statistic (df = 9)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m7-t">t = 3.3247 (p = 0.0089)</span>
                <span class="m-sub" id="ch8m7-tsub">Reject outside [−2.262, +2.262]</span>
              </div>
              <div class="metric-box">
                <span class="m-label">95% CI for Mean Difference μ_D</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m7-ci">[1.534, 8.066] mm Hg</span>
                <span class="m-sub" id="ch8m7-cisub">Slide 412 R output exact match!</span>
              </div>
            </div>
          </div>
        `;

        const sDd = container.querySelector("#ch8m7-dd");
        const sD0 = container.querySelector("#ch8m7-d0");
        const svg = container.querySelector("#ch8m7-svg");

        function draw() {
          const dd = parseFloat(sDd.value);
          const d0 = parseFloat(sD0.value);
          const diffs = baseDiffs.map((v) => v + dd);
          const n = 10;
          const dbar = diffs.reduce((a, b) => a + b, 0) / n;
          const sd2 = diffs.reduce((a, b) => a + (b - dbar) ** 2, 0) / (n - 1);
          const se = Math.sqrt(sd2 / n);
          const tVal = (dbar - d0) / se;
          const pval = 2 * (1 - CH8MATH.tCdf(Math.abs(tVal), 9));
          const tCrit = 2.262157;
          const ciLo = dbar - tCrit * se;
          const ciHi = dbar + tCrit * se;

          container.querySelector("#ch8m7-dd-v").textContent =
            Math.abs(dd) < 0.01 ? "ΔD = +0.0 (Slide 410: D̄ = 4.8)" : `ΔD = ${dd >= 0 ? "+" : ""}${dd.toFixed(1)} (D̄ = ${dbar.toFixed(1)})`;
          container.querySelector("#ch8m7-d0-v").textContent = `d = ${d0.toFixed(1)} mm Hg`;

          container.querySelector("#ch8m7-dbar").textContent = `D̄ = ${dbar.toFixed(2)}, S_D² = ${sd2.toFixed(4)}`;
          container.querySelector("#ch8m7-t").textContent = `t = ${tVal.toFixed(4)} (p = ${pval.toFixed(4)})`;
          container.querySelector("#ch8m7-ci").textContent = `[${ciLo.toFixed(3)}, ${ciHi.toFixed(3)}] mm Hg`;

          const xL = 55,
            xR = 665,
            yB = 195,
            yT = 40,
            W = xR - xL;
          const zeroY = 145;
          const dy = (d) => zeroY - d * 5.8;

          let bars = "";
          diffs.forEach((d, i) => {
            const cx = xL + 30 + i * 58;
            const y0 = zeroY;
            const y1 = dy(d);
            const top = Math.min(y0, y1);
            const h = Math.max(2, Math.abs(y1 - y0));
            const pos = d >= 0;
            bars += `
              <rect x="${cx - 16}" y="${top.toFixed(1)}" width="32" height="${h.toFixed(1)}" rx="3"
                fill="${pos ? "rgba(52,211,153,0.65)" : "rgba(251,113,133,0.65)"}" stroke="${pos ? "#34d399" : "#fb7185"}" stroke-width="1.3"/>
              <text x="${cx}" y="${(pos ? top - 6 : top + h + 12).toFixed(1)}" fill="${pos ? "#34d399" : "#fb7185"}" font-family="JetBrains Mono" font-size="10" font-weight="800" text-anchor="middle">${d >= 0 ? "+" : ""}${d.toFixed(1)}</text>
              <text x="${cx}" y="${yB + 22}" fill="#94a3b8" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">Id ${i + 1} (${before[i]}→${(before[i] + d).toFixed(0)})</text>
            `;
          });

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slides 406 &amp; 410: Within-Woman Blood Pressure Differences Dᵢ = X₂ᵢ − X₁ᵢ (n = 10)
            </text>
            <line x1="${xL}" y1="${zeroY}" x2="${xR}" y2="${zeroY}" stroke="#475569" stroke-width="1.8"/>
            <line x1="${xL}" y1="${dy(dbar)}" x2="${xR}" y2="${dy(dbar)}" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5,4"/>
            <text x="${xR - 5}" y="${dy(dbar) - 6}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="end">Mean D̄ = ${dbar.toFixed(2)} mm Hg</text>
            ${bars}
          `;
        }

        [sDd, sD0].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sDd = container.querySelector("#ch8m7-dd");
        const sD0 = container.querySelector("#ch8m7-d0");
        if (!sDd || !sD0) return [];
        const dd = parseFloat(sDd.value);
        const d0 = parseFloat(sD0.value);
        const dbar = 4.8 + dd;
        const sd2 = 20.8444;
        const se = Math.sqrt(sd2 / 10);
        const tVal = (dbar - d0) / se;

        return [
          {
            label: "Paired t-statistic & 95% confidence interval for μ_D (Slides 410–412)",
            tex: String.raw`t = \frac{\bar{D} - d}{\sqrt{S_D^2/10}} = \frac{${dbar.toFixed(2)} - ${d0.toFixed(1)}}{\sqrt{20.8444/10}} = ${tVal.toFixed(4)} \sim t(9), \qquad \text{95\% CI} = \left[${(dbar - 2.2622 * se).toFixed(3)},\; ${(dbar + 2.2622 * se).toFixed(3)}\right]`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 8.8: Comparing Two Variances (F-Test) & Two Proportions (Pooled Z-Test) (Slides 413–424)
    // ------------------------------------------------------------------------
    {
      id: "ch8-m8",
      num: "8.8",
      title: "Comparing Two Variances (F-Test: Alloys A/B) & Two Proportions (OC/MI Study)",
      slides: "Slides 413–424 / 463",
      section: "8.7–8.8. Comparing Two Variances & Two Proportions",
      theoryTitle: "Snedecor's F-Test for H₀: σ₁²/σ₂² = 1 & Pooled Z-Test for H₀: p₁ = p₂",
      theoryLead:
        "Sections 8.7 and 8.8 complete Chapter 8 with two essential two-sample tests: (1) to check whether two normal populations have equal variances (H₀: σ₁²/σ₂² = 1), we use the variance ratio T = S₁²/S₂² ~ F(n₁ − 1, n₂ − 1) (Slides 413–414) — a crucial preliminary step before running a pooled two-sample t-test (Slides 415–419, Alloy A vs. B); and (2) to test equality of two independent proportions (H₀: p₁ = p₂), we pool the sample proportions into P̄ = (X₁ + X₂)/(n₁ + n₂) (Slides 420–424).",
      formulaLabel: "Slide 414 Two-Sample Variance F-Test & Slide 421 Pooled Two-Proportion Z-Test",
      formulaTex: String.raw`T_F = \frac{S_1^2}{S_2^2} \sim F(n_1-1, n_2-1), \qquad T_P = \frac{\bar{P}_1 - \bar{P}_2}{\sqrt{\bar{P}(1-\bar{P})\!\left(\frac{1}{n_1}+\frac{1}{n_2}\right)}} \approx N(0,1)\;\;\text{with }\bar{P}=\frac{X_1+X_2}{n_1+n_2}`,
      keyPoints: [
        "Slides 415–419 Case Study — Alloy A vs. Alloy B Breaking Strength/Deflection (n_A = n_B = 20, x̄_A = 83.55, s_A = 3.663, x̄_B = 79.70, s_B = 3.097): Step 1 tests H₀: σ_A²/σ_B² = 1 via T = 3.663²/3.097² = 1.399 ~ F(19, 19). Since 1.399 ∈ ]0.3958, 2.5265[ (p = 0.4709), equal variances holds!",
        "Slides 417–418 Alloy Step 2 (Pooled t-Test for H₀: μ_A = μ_B vs. H₁: μ_A > μ_B): With s_P² = (19×3.663² + 19×3.097²)/38 = 11.504, t = (83.55 − 79.70)/√[11.504(1/20 + 1/20)] = 3.59 > t_{0.05, 38} = 1.686 (p = 0.00047 → Alloy B has significantly smaller deflection and is stronger!).",
        "Slides 422–424 Oral Contraceptives (OC) & Myocardial Infarction (MI) Study: Among n₁ = 5,000 OC users, x₁ = 13 had MI (p̄₁ = 0.0026); among n₂ = 10,000 non-users, x₂ = 7 had MI (p̄₂ = 0.0007). Pooled p̄ = (13 + 7)/15000 = 0.001333 (with min(n₁, n₂)p̄ = 6.67 ≥ 5).",
        "Slide 423–424 OC/MI Test Statistic & Chi-Square Link: t = (0.0026 − 0.0007) / √[0.001333(0.998667)(1/5000 + 1/10000)] = 3.0062, giving two-sided p-value = 0.00265 < 0.05 (and t² = 9.037 matches `prop.test` X-squared!)."
      ],
      exampleTitle: "Interactive Two-Mode Lab: Alloy A/B Two-Step F+t Analysis vs. OC/MI Two-Proportion Test",
      exampleText:
        "Switch between the Slide 415–419 Alloy A vs. Alloy B case study (Step 1 F-test + Step 2 Pooled t-test) and the Slide 422–424 Oral Contraceptives & Myocardial Infarction two-proportion Z-test!",
      labTitle: "Two-Sample Variance F-Test (Alloys A/B) & Two-Proportion Z-Test (OC/MI) Lab",
      labSubtitle: "Slides 413–424: Alloy Deflection F(19, 19) + t(38) Workflow & OC/MI Pooled Proportion Test",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Section 8.7 / 8.8 Case Study</span></div>
              <div class="btn-row">
                <button class="btn-action active" data-c88="alloy">Slides 415–419: Alloy A vs. B (F + t)</button>
                <button class="btn-action" data-c88="oc">Slides 422–424: OC vs. MI (p₁ = p₂)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span id="ch8m8-s1-lbl">Alloy A SD s_A (s_B = 3.097, n=20)</span>
                <span class="control-val" id="ch8m8-s1-v">s_A = 3.663 (Slide 415)</span>
              </div>
              <input type="range" id="ch8m8-s1" min="2.00" max="5.50" step="0.05" value="3.663">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span id="ch8m8-s2-lbl">Alloy A Mean x̄_A (x̄_B = 79.70)</span>
                <span class="control-val" id="ch8m8-s2-v">x̄_A = 83.55</span>
              </div>
              <input type="range" id="ch8m8-s2" min="79.50" max="86.00" step="0.15" value="83.55">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch8m8-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label" id="ch8m8-m1-l">Step 1: F-Test for σ_A² = σ_B²</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch8m8-m1-v">F = 1.399 ~ F(19, 19)</span>
                <span class="m-sub" id="ch8m8-m1-s">In [0.396, 2.526] (p = 0.471 → Equal Var ✓)</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch8m8-m2-l">Pooled Variance s_P²</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch8m8-m2-v">s_P² = 11.504</span>
                <span class="m-sub" id="ch8m8-m2-s">(19·s_A² + 19·s_B²) / 38</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch8m8-m3-l">Step 2: Pooled t(38) Test</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch8m8-m3-v">t = 3.590 &gt; 1.686</span>
                <span class="m-sub" id="ch8m8-m3-s">p = 0.00047 → Alloy B Stronger ✓</span>
              </div>
            </div>
          </div>
        `;

        let mode = "alloy";
        const btns = container.querySelectorAll("[data-c88]");
        const s1 = container.querySelector("#ch8m8-s1");
        const s2 = container.querySelector("#ch8m8-s2");
        const svg = container.querySelector("#ch8m8-svg");

        function draw() {
          const xL = 55,
            xR = 665,
            yB = 198,
            yT = 36,
            W = xR - xL,
            H = yB - yT;
          container.dataset.mode = mode;

          if (mode === "alloy") {
            const sA = parseFloat(s1.value);
            const xbA = parseFloat(s2.value);
            const sB = 3.097,
              xbB = 79.7;
            const fVal = (sA * sA) / (sB * sB);
            const fLo = 0.3958122,
              fHi = 2.526451;
            const fCdf = CH8MATH.fCdf(fVal, 19, 19);
            const fPval = 2 * Math.min(fCdf, 1 - fCdf);
            const spSq = 0.5 * (sA * sA + sB * sB);
            const tVal = (xbA - xbB) / Math.sqrt(spSq * (1 / 20 + 1 / 20));
            const tPval = 1 - CH8MATH.tCdf(tVal, 38);

            container.querySelector("#ch8m8-s1-v").textContent = `s_A = ${sA.toFixed(3)}`;
            container.querySelector("#ch8m8-s2-v").textContent = `x̄_A = ${xbA.toFixed(2)}`;

            container.querySelector("#ch8m8-m1-l").textContent = "Step 1: F-Test for σ_A² = σ_B²";
            container.querySelector("#ch8m8-m1-v").textContent = `F = ${fVal.toFixed(3)} ~ F(19, 19)`;
            container.querySelector("#ch8m8-m1-s").textContent =
              fVal >= fLo && fVal <= fHi
                ? `In [0.396, 2.526] (p=${fPval.toFixed(3)} → Equal Var ✓)`
                : `Outside [0.396, 2.526] (Unequal Var!)`;

            container.querySelector("#ch8m8-m2-l").textContent = "Pooled Variance s_P²";
            container.querySelector("#ch8m8-m2-v").textContent = `s_P² = ${spSq.toFixed(3)}`;
            container.querySelector("#ch8m8-m2-s").textContent = `(19·${sA.toFixed(2)}² + 19·3.097²) / 38`;

            container.querySelector("#ch8m8-m3-l").textContent = "Step 2: Pooled t(38) Test";
            container.querySelector("#ch8m8-m3-v").textContent = `t = ${tVal.toFixed(3)} (Cutoff 1.686)`;
            container.querySelector("#ch8m8-m3-s").textContent = `p = ${tPval.toFixed(5)} → ${tVal >= 1.686 ? "Alloy B Stronger ✓" : "Do Not Reject"}`;

            container.dataset.sa = sA.toFixed(3);
            container.dataset.f = fVal.toFixed(3);
            container.dataset.sp = spSq.toFixed(3);
            container.dataset.t = tVal.toFixed(3);

            const fx = (v) => xL + (v / 3.6) * W;
            const fy = (d) => yB - Math.min(1, d / 1.05) * H;
            let pts = [];
            for (let i = 1; i <= 150; i++) {
              const v = (i / 150) * 3.6;
              pts.push(`${fx(v).toFixed(1)},${fy(CH8MATH.fPdf(v, 19, 19)).toFixed(1)}`);
            }
            const fPx = fx(Math.min(3.5, fVal));
            const fPy = fy(CH8MATH.fPdf(fVal, 19, 19));

            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 416 Step 1: F(19, 19) Null Density, Acceptance Region [0.396, 2.526] &amp; Observed F = ${fVal.toFixed(3)}
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>
              <line x1="${fx(fLo)}" y1="${yT + 15}" x2="${fx(fLo)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="${fx(fHi)}" y1="${yT + 15}" x2="${fx(fHi)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <text x="${fx(fLo)}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">0.396</text>
              <text x="${fx(fHi)}" y="${yB + 18}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">2.526</text>
              <line x1="${fPx}" y1="${fPy}" x2="${fPx}" y2="${yB}" stroke="#34d399" stroke-width="2.5"/>
              <circle cx="${fPx}" cy="${fPy}" r="5.5" fill="#34d399"/>
              <text x="${fPx}" y="${Math.max(52, fPy - 8)}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">F = ${fVal.toFixed(2)}</text>
            `;
          } else {
            // OC / MI Two-Proportion Study (Slides 422–424)
            const x1 = Math.round(parseFloat(s1.value));
            const x2 = Math.round(parseFloat(s2.value));
            const n1 = 5000,
              n2 = 10000;
            const p1 = x1 / n1,
              p2 = x2 / n2;
            const pbar = (x1 + x2) / (n1 + n2);
            const se = Math.sqrt(pbar * (1 - pbar) * (1 / n1 + 1 / n2));
            const tVal = (p1 - p2) / (se + 1e-12);
            const pval = 2 * (1 - CH8MATH.normCdf(Math.abs(tVal)));

            container.querySelector("#ch8m8-s1-v").textContent =
              x1 === 13 ? "x₁ = 13 / 5000 (p̄₁ = 0.0026)" : `x₁ = ${x1} / 5000 (p̄₁ = ${p1.toFixed(4)})`;
            container.querySelector("#ch8m8-s2-v").textContent =
              x2 === 7 ? "x₂ = 7 / 10000 (p̄₂ = 0.0007)" : `x₂ = ${x2} / 10000 (p̄₂ = ${p2.toFixed(4)})`;

            container.querySelector("#ch8m8-m1-l").textContent = "Pooled Proportion p̄";
            container.querySelector("#ch8m8-m1-v").textContent = `p̄ = ${pbar.toFixed(6)}`;
            container.querySelector("#ch8m8-m1-s").textContent = `(${x1}+${x2})/15000 • min(nᵢ)p̄ = ${(5000 * pbar).toFixed(2)} ≥ 5`;

            container.querySelector("#ch8m8-m2-l").textContent = "Pooled Z-Statistic T";
            container.querySelector("#ch8m8-m2-v").textContent = `t = ${tVal.toFixed(4)} (t² = ${(tVal * tVal).toFixed(3)})`;
            container.querySelector("#ch8m8-m2-s").textContent = `Slide 424: X-squared = t² = ${(tVal * tVal).toFixed(3)}`;

            container.querySelector("#ch8m8-m3-l").textContent = "Two-Sided P-Value & Decision";
            container.querySelector("#ch8m8-m3-v").textContent = `p = ${pval.toFixed(5)}`;
            container.querySelector("#ch8m8-m3-s").textContent =
              pval < 0.05 ? "Reject H₀ at 5% ✓ (Significant OC effect)" : "Do Not Reject H₀";

            container.dataset.x1 = x1;
            container.dataset.x2 = x2;
            container.dataset.p1 = p1.toFixed(4);
            container.dataset.p2 = p2.toFixed(4);
            container.dataset.pbar = pbar.toFixed(5);
            container.dataset.tz = tVal.toFixed(4);
            container.dataset.pz = pval.toFixed(5);

            const xMax = 4.2;
            const tx = (z) => xL + ((z + xMax) / (2 * xMax)) * W;
            const ty = (d) => yB - (d / 0.42) * H;
            let pts = [];
            for (let i = 0; i <= 160; i++) {
              const z = -xMax + (i / 160) * (2 * xMax);
              pts.push(`${tx(z).toFixed(1)},${ty(CH8MATH.normPdf(z)).toFixed(1)}`);
            }
            const tPx = tx(Math.max(-4.0, Math.min(4.0, tVal)));
            const tPy = ty(CH8MATH.normPdf(tVal));

            svg.innerHTML = `
              <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slides 422–424 (OC vs. MI): Pooled Two-Proportion Z-Test t = ${tVal.toFixed(3)} vs. ±1.960 Cutoffs
              </text>
              <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
              <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts.join(" ")}"/>
              <line x1="${tx(-1.96)}" y1="${yT + 15}" x2="${tx(-1.96)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="${tx(1.96)}" y1="${yT + 15}" x2="${tx(1.96)}" y2="${yB}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="${tPx}" y1="${tPy}" x2="${tPx}" y2="${yB}" stroke="#fb7185" stroke-width="2.5"/>
              <circle cx="${tPx}" cy="${tPy}" r="5.5" fill="#fb7185"/>
              <text x="${tPx}" y="${Math.max(52, tPy - 8)}" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">t = ${tVal.toFixed(2)}</text>
            `;
          }
        }

        btns.forEach((btn) =>
          btn.addEventListener("click", () => {
            mode = btn.dataset.c88;
            btns.forEach((b) => b.classList.toggle("active", b === btn));
            if (mode === "alloy") {
              container.querySelector("#ch8m8-s1-lbl").textContent = "Alloy A SD s_A (s_B = 3.097, n=20)";
              container.querySelector("#ch8m8-s2-lbl").textContent = "Alloy A Mean x̄_A (x̄_B = 79.70)";
              s1.min = "2.00";
              s1.max = "5.50";
              s1.step = "0.05";
              s1.value = "3.663";
              s2.min = "79.50";
              s2.max = "86.00";
              s2.step = "0.15";
              s2.value = "83.55";
            } else {
              container.querySelector("#ch8m8-s1-lbl").textContent = "OC Users with MI x₁ (n₁ = 5,000)";
              container.querySelector("#ch8m8-s2-lbl").textContent = "Non-OC Users with MI x₂ (n₂ = 10,000)";
              s1.min = "4";
              s1.max = "25";
              s1.step = "1";
              s1.value = "13";
              s2.min = "3";
              s2.max = "25";
              s2.step = "1";
              s2.value = "7";
            }
            draw();
          })
        );
        [s1, s2].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const d = container.dataset;
        if (!d || !d.mode) return [];
        if (d.mode === "alloy") {
          return [
            {
              label: "Step 1 F-test & Step 2 Pooled t-test for Alloy A vs. Alloy B (Slides 416–418)",
              tex: String.raw`F = \frac{s_A^2}{s_B^2} = \frac{${d.sa}^2}{3.097^2} = ${d.f} \sim F(19, 19), \qquad s_P^2 = ${d.sp} \implies t = \frac{\bar{x}_A - 79.70}{\sqrt{${d.sp}(1/20 + 1/20)}} = ${d.t} \sim t(38)`
            }
          ];
        }
        return [
          {
            label: "Pooled proportion p̄ and Z-test statistic for OC vs. MI (Slides 422–423)",
            tex: String.raw`\bar{p} = \frac{${d.x1} + ${d.x2}}{5000 + 10000} = ${d.pbar}, \qquad t = \frac{${d.p1} - ${d.p2}}{\sqrt{${d.pbar}(1-${d.pbar})\left(\frac{1}{5000}+\frac{1}{10000}\right)}} = ${d.tz}, \qquad \text{p-value} = ${d.pz}`
          }
        ];
      }
    }
  ]
};
