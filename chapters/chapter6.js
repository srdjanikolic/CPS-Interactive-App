// ============================================================================
// CHAPTER 6: DISTRIBUTIONS DERIVED FROM THE NORMAL DISTRIBUTION
// Slides 234–247 / 463 (PDF Pages 1–14)
// ============================================================================

const CH6MATH = {
  // Lanczos approximation for ln Gamma(z)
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

  gamma(z) {
    return Math.exp(this.lnGamma(z));
  },

  // Standard Normal PDF & CDF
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

  // Chi-Square PDF f(u; nu) (Slide 235)
  chiSqPdf(u, nu) {
    if (u <= 0) return 0;
    const half = nu / 2;
    const logD = (half - 1) * Math.log(u) - u / 2 - half * Math.log(2) - this.lnGamma(half);
    return Math.exp(logD);
  },

  // Regularized lower incomplete gamma P(a, x) for Chi-Square CDF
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

  chiSqCdf(u, nu) {
    if (u <= 0) return 0;
    return this.regGammaP(nu / 2, u / 2);
  },

  // Student's t PDF f(t; nu) (Slide 237)
  tPdf(t, nu) {
    const logCoeff =
      this.lnGamma((nu + 1) / 2) - this.lnGamma(nu / 2) - 0.5 * Math.log(nu * Math.PI);
    const logKernel = -((nu + 1) / 2) * Math.log(1 + (t * t) / nu);
    return Math.exp(logCoeff + logKernel);
  },

  // Regularized incomplete beta I_x(a, b) for t and F CDFs
  betacf(a, b, x) {
    const MAXIT = 120;
    const EPS = 1e-10;
    const FPMIN = 1e-30;
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    let c = 1;
    let d = 1 - (qab * x) / qap;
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
    if (x < (a + 1) / (a + b + 2)) {
      return (bt * this.betacf(a, b, x)) / a;
    }
    return 1 - (bt * this.betacf(b, a, 1 - x)) / b;
  },

  tCdf(t, nu) {
    const x = nu / (nu + t * t);
    const p = 0.5 * this.regBetaI(x, nu / 2, 0.5);
    return t >= 0 ? 1 - p : p;
  },

  tQuantile(p, nu) {
    let lo = -30,
      hi = 30;
    for (let i = 0; i < 60; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.tCdf(mid, nu) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  },

  // Snedecor's F PDF f(w; nu1, nu2) (Slide 241)
  fPdf(w, nu1, nu2) {
    if (w <= 0) return 0;
    const a = nu1 / 2;
    const b = nu2 / 2;
    const logC =
      this.lnGamma(a + b) -
      this.lnGamma(a) -
      this.lnGamma(b) +
      a * Math.log(nu1 / nu2);
    const logK = (a - 1) * Math.log(w) - (a + b) * Math.log(1 + (nu1 / nu2) * w);
    return Math.exp(logC + logK);
  },

  fCdf(w, nu1, nu2) {
    if (w <= 0) return 0;
    const x = (nu1 * w) / (nu1 * w + nu2);
    return this.regBetaI(x, nu1 / 2, nu2 / 2);
  },

  fQuantile(p, nu1, nu2) {
    let lo = 0.0001,
      hi = 80;
    for (let i = 0; i < 65; i++) {
      const mid = 0.5 * (lo + hi);
      if (this.fCdf(mid, nu1, nu2) < p) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }
};

window.CHAPTER_6 = {
  id: "ch6",
  badge: "Ch 6",
  title: "Chapter 6: Distributions Derived from the Normal Distribution",
  subtitle: "Slides 234–247 • Chi-Square (χ²), Student's t, Snedecor's F & Normal Sample Theorems",
  pdfFile: "SlidesCourse2026-2027Chapter6.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 6.1: Chi-Square Distribution & Sum of Squared Normals (Slides 234–236)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m1",
      num: "6.1",
      title: "Chi-Square Distribution χ²_ν & Sum of Squared Standard Normals",
      slides: "Slides 234–236 / 463",
      section: "6.2. χ², t and F Distributions",
      theoryTitle: "The Chi-Square Distribution U ~ χ²_ν as Gamma(ν/2, 1/2)",
      theoryLead:
        "In Chapter 6 we introduce three fundamental sampling distributions derived from the normal distribution: χ², t, and F. A continuous random variable U ~ χ²_ν with ν degrees of freedom arises whenever we sum the squares of p = ν independent standard normal variables: Y = X₁² + X₂² + ⋯ + X_p² ~ χ²_p. Analytically, χ²_ν is a special case of the Gamma distribution with shape α = ν/2 and rate λ = 1/2.",
      formulaLabel: "Slide 235 Chi-Square Density, Moments & MGF + Slide 236 Additivity",
      formulaTex: String.raw`f(u) = \frac{1}{\Gamma(\nu/2)2^{\nu/2}}u^{\nu/2 - 1}e^{-u/2}\;(u>0), \quad \mu = \nu,\;\; \sigma^2 = 2\nu,\;\; M(t)=(1-2t)^{-\nu/2}, \quad \sum_{i=1}^p X_i^2 \sim \chi^2_p`,
      keyPoints: [
        "Slide 235 Gamma Equivalence: U ~ χ²_ν is identical to Gamma(α = ν/2, λ = 1/2), which immediately yields E[U] = α/λ = ν, Var(U) = α/λ² = 2ν, and MGF M(t) = (1 − 2t)^(−ν/2) for t < 1/2.",
        "Slide 236 Sum of Squared Standard Normals: If X₁, X₂, …, X_p are independent N(0, 1) random variables, then Y = X₁² + X₂² + ⋯ + X_p² ~ χ²_p (since each Xᵢ² ~ χ²₁ = Gamma(1/2, 1/2)).",
        "Slide 236 Reproductive (Additive) Property: If Y₁, …, Y_m are independent with Yᵢ ~ χ²_{nᵢ}, their sum is also chi-square: Y₁ + ⋯ + Y_m ~ χ²_{n₁ + ⋯ + n_m}.",
        "Shape Evolution: For ν = 1, 2 the density is strictly decreasing on (0, ∞); for ν ≥ 3 it is unimodal with mode at u = ν − 2 and right-skewed, approaching symmetry as ν grows large."
      ],
      exampleTitle: "Interactive χ²_ν Density, Upper-Tail Cutoff & Additivity Explorer",
      exampleText:
        "Adjust the degrees of freedom ν₁ and ν₂ (to verify Y₁ + Y₂ ~ χ²_{ν₁+ν₂}) and scrub the cutoff u₀ to inspect f(u), P(U ≤ u₀), mean μ = ν, and variance σ² = 2ν in real time.",
      labTitle: "Chi-Square χ²_ν Density & Sum of Squared Normals Lab",
      labSubtitle: "Slides 235–236: Visualizing f(u), Gamma(ν/2, 1/2) Parameters & χ²_{ν₁} + χ²_{ν₂} = χ²_{ν₁+ν₂}",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Degrees of Freedom (ν)</span>
                <span class="control-val" id="ch6m1-nu-v">ν = 5</span>
              </div>
              <input type="range" id="ch6m1-nu" min="1" max="20" step="1" value="5">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Evaluation Point (u₀)</span>
                <span class="control-val" id="ch6m1-u-v">u₀ = 7.5</span>
              </div>
              <input type="range" id="ch6m1-u" min="0.5" max="32" step="0.5" value="7.5">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Second Independent χ² (ν₂ for Additivity)</span>
                <span class="control-val" id="ch6m1-nu2-v">ν₂ = 3 (Sum ν₁+ν₂ = 8)</span>
              </div>
              <input type="range" id="ch6m1-nu2" min="1" max="12" step="1" value="3">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Mean &amp; Variance (Slide 235)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m1-mom">μ = 5, σ² = 10</span>
                <span class="m-sub" id="ch6m1-gam">Gamma(α = 2.5, λ = 0.5)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Density &amp; Tail at u₀</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch6m1-prob">P(U &gt; 7.5) = 0.1860</span>
                <span class="m-sub" id="ch6m1-dens">f(7.5) = 0.0729 • CDF = 0.8140</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 236 Additivity</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m1-add">Y₁ + Y₂ ~ χ²₈</span>
                <span class="m-sub" id="ch6m1-addsub">Sum of 8 i.i.d. Xᵢ² ~ N(0,1)²</span>
              </div>
            </div>
          </div>
        `;

        const sNu = container.querySelector("#ch6m1-nu");
        const sU = container.querySelector("#ch6m1-u");
        const sNu2 = container.querySelector("#ch6m1-nu2");
        const svg = container.querySelector("#ch6m1-svg");

        function draw() {
          const nu = parseInt(sNu.value, 10);
          const u0 = parseFloat(sU.value);
          const nu2 = parseInt(sNu2.value, 10);
          const nuSum = nu + nu2;

          container.querySelector("#ch6m1-nu-v").textContent = `ν = ${nu}`;
          container.querySelector("#ch6m1-u-v").textContent = `u₀ = ${u0.toFixed(1)}`;
          container.querySelector("#ch6m1-nu2-v").textContent = `ν₂ = ${nu2} (Sum ν₁+ν₂ = ${nuSum})`;

          const fu = CH6MATH.chiSqPdf(u0, nu);
          const cdf = CH6MATH.chiSqCdf(u0, nu);
          const tail = 1 - cdf;

          container.querySelector("#ch6m1-mom").textContent = `μ = ${nu}, σ² = ${2 * nu}`;
          container.querySelector("#ch6m1-gam").textContent = `Gamma(α = ${(nu / 2).toFixed(1)}, λ = 0.5)`;
          container.querySelector("#ch6m1-prob").textContent = `P(U > ${u0.toFixed(1)}) = ${tail.toFixed(4)}`;
          container.querySelector("#ch6m1-dens").textContent = `f(${u0.toFixed(1)}) = ${fu.toFixed(4)} • F(${u0.toFixed(1)}) = ${cdf.toFixed(4)}`;
          container.querySelector("#ch6m1-add").textContent = `Y₁ + Y₂ ~ χ²_${nuSum}`;
          container.querySelector("#ch6m1-addsub").textContent = `E[Y₁+Y₂] = ${nuSum}, Var = ${2 * nuSum}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const maxU = 35;

          const ux = (u) => xL + (u / maxU) * W;
          let maxY = 0.25;
          if (nu === 1) maxY = 0.5;
          else if (nu === 2) maxY = 0.52;
          else maxY = Math.max(0.18, CH6MATH.chiSqPdf(Math.max(0.5, nu - 2), nu) * 1.18);
          const uy = (d) => yB - Math.min(1, d / maxY) * H;

          let pts1 = [],
            ptsSum = [],
            shadePts = [`${ux(Math.min(maxU, u0)).toFixed(1)},${yB}`];
          const steps = 180;
          for (let i = 1; i <= steps; i++) {
            const u = (i / steps) * maxU;
            const d1 = CH6MATH.chiSqPdf(u, nu);
            const dSum = CH6MATH.chiSqPdf(u, nuSum);
            pts1.push(`${ux(u).toFixed(1)},${uy(d1).toFixed(1)}`);
            ptsSum.push(`${ux(u).toFixed(1)},${uy(dSum).toFixed(1)}`);
            if (u >= u0) {
              shadePts.push(`${ux(u).toFixed(1)},${uy(d1).toFixed(1)}`);
            }
          }
          shadePts.push(`${xR},${yB}`);

          let ticks = "";
          for (let u = 0; u <= 35; u += 5) {
            const px = ux(u);
            ticks += `
              <line x1="${px}" y1="${yB}" x2="${px}" y2="${yB + 5}" stroke="#64748b" stroke-width="1"/>
              <text x="${px}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${u}</text>
            `;
          }

          const meanPx = ux(Math.min(maxU, nu));
          const u0Px = ux(Math.min(maxU, u0));
          const u0Py = uy(fu);

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Chi-Square Density U ~ χ²_${nu} (Cyan) vs. Additive Sum Y₁ + Y₂ ~ χ²_${nuSum} (Amber Dashed)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${xL}" y1="${yT}" x2="${xL}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            ${ticks}

            <polygon points="${shadePts.join(" ")}" fill="rgba(52,211,153,0.28)" />
            <polyline fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,4" points="${ptsSum.join(" ")}"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts1.join(" ")}"/>

            <line x1="${meanPx}" y1="${yT}" x2="${meanPx}" y2="${yB}" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="3,3"/>
            <text x="${meanPx}" y="${yT + 12}" fill="#818cf8" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">μ = ${nu}</text>

            <line x1="${u0Px}" y1="${u0Py}" x2="${u0Px}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <circle cx="${u0Px}" cy="${u0Py}" r="5" fill="#34d399" stroke="#070b14" stroke-width="1.5"/>
            <text x="${Math.min(620, u0Px + 8)}" y="${Math.max(52, u0Py - 6)}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700">
              u₀=${u0.toFixed(1)}, P(U&gt;u₀)=${(tail * 100).toFixed(1)}%
            </text>
          `;
        }

        [sNu, sU, sNu2].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sNu = container.querySelector("#ch6m1-nu");
        const sU = container.querySelector("#ch6m1-u");
        const sNu2 = container.querySelector("#ch6m1-nu2");
        if (!sNu || !sU || !sNu2) return [];
        const nu = parseInt(sNu.value, 10);
        const u0 = parseFloat(sU.value);
        const nu2 = parseInt(sNu2.value, 10);
        if (isNaN(nu) || isNaN(u0)) return [];

        const fu = CH6MATH.chiSqPdf(u0, nu);
        const tail = 1 - CH6MATH.chiSqCdf(u0, nu);
        const gVal = CH6MATH.gamma(nu / 2);

        return [
          {
            label: "Chi-square PDF evaluation at u₀ (Slide 235)",
            tex: String.raw`f(${u0.toFixed(1)}) = \frac{1}{\Gamma(${nu}/2)\,2^{${nu}/2}}(${u0.toFixed(1)})^{${(nu / 2 - 1).toFixed(1)}}e^{-${u0.toFixed(1)}/2} = \frac{(${u0.toFixed(1)})^{${(nu / 2 - 1).toFixed(1)}}e^{-${(u0 / 2).toFixed(2)}}}{${gVal.toFixed(3)}\cdot ${(Math.pow(2, nu / 2)).toFixed(3)}} = ${fu.toFixed(4)}`
          },
          {
            label: "Moments & Gamma(α = ν/2, λ = 1/2) equivalence (Slide 235)",
            tex: String.raw`\mu = \nu = ${nu}, \qquad \sigma^2 = 2\nu = ${2 * nu}, \qquad M(t) = (1 - 2t)^{-${nu}/2}`
          },
          {
            label: "Upper-tail probability & Slide 236 additivity",
            tex: String.raw`P(U > ${u0.toFixed(1)}) = ${(tail * 100).toFixed(2)}\%, \qquad Y_1 + Y_2 \sim \chi^2_{${nu} + ${nu2}} = \chi^2_{${nu + nu2}}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 6.2: Student's t-Distribution & Convergence to N(0,1) (Slides 237–240)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m2",
      num: "6.2",
      title: "Student's t-Distribution t(ν), Gosset (1908) & Heavy Tails vs. N(0, 1)",
      slides: "Slides 237–240 / 463",
      section: "6.2. χ², t and F Distributions",
      theoryTitle: "Student's t-Distribution: Ratio of Standard Normal to Root Chi-Square",
      theoryLead:
        "Proposed in 1908 by William Sealy Gosset under the pseudonym 'Student' while working as Head Experimental Brewer at Guinness in Dublin (Slide 238), Student's t-distribution with ν degrees of freedom models small-sample inference when σ² is unknown. If X₁ ~ N(0, 1) and X₂ ~ χ²_ν are independent, then Y = X₁ / √(X₂/ν) ~ t(ν).",
      formulaLabel: "Slide 237 Student's t Density & Slide 240 Stochastic Representation",
      formulaTex: String.raw`f(t) = \frac{\Gamma\!\left(\frac{\nu+1}{2}\right)}{\Gamma\!\left(\frac{\nu}{2}\right)\sqrt{\nu\pi}}\left(1 + \frac{t^2}{\nu}\right)^{-\frac{\nu+1}{2}}, \quad Y = \frac{X_1}{\sqrt{X_2/\nu}} \sim t(\nu), \quad \mu=0,\;\; \sigma^2 = \frac{\nu}{\nu-2}\;(\nu>2)`,
      keyPoints: [
        "Slide 237 Mean & Variance: By symmetry around 0, μ = E[T] = 0 (for ν > 1). Its variance is σ² = ν / (ν − 2) for ν > 2, which is strictly greater than 1 (reflecting heavier tails than N(0, 1)).",
        "Slide 238 Historical Context (W.S. Gosset): Because brewing experiments with malt and hops took a full day per unit, Gosset only had small samples (unlike Karl Pearson's large biometric samples) and derived t(ν) to account for extra uncertainty in estimating σ.",
        "Slide 240 Ratio Construction: Combining an independent standard normal numerator X₁ ~ N(0, 1) and a scaled chi-square denominator √(X₂/ν) where X₂ ~ χ²_ν produces Y ~ t(ν).",
        "Slide 239–240 Asymptotic Convergence: As ν → +∞, X₂/ν → 1 in probability by the LLN, and the t(ν) density converges pointwise to the standard normal density φ(x) = (1/√(2π))e^(−x²/2)."
      ],
      exampleTitle: "Interactive Slide 239 Curve Comparison: t(ν) vs. Standard Normal φ(x)",
      exampleText:
        "Slide ν from 1 (Cauchy distribution) up to 50 to watch the red/cyan t(ν) curve rise at the peak and tighten its tails toward the standard normal N(0, 1) curve!",
      labTitle: "Student's t(ν) vs. Standard Normal N(0, 1) Heavy-Tail Visualizer",
      labSubtitle: "Slides 237–240: Comparing Tail Probabilities, Critical Cutoffs t_{ν, α/2} & Variance ν/(ν−2)",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Degrees of Freedom (ν)</span>
                <span class="control-val" id="ch6m2-nu-v">ν = 3</span>
              </div>
              <input type="range" id="ch6m2-nu" min="1" max="40" step="1" value="3">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Evaluation / Threshold |t₀|</span>
                <span class="control-val" id="ch6m2-t-v">t₀ = 2.00</span>
              </div>
              <input type="range" id="ch6m2-t" min="0.5" max="3.5" step="0.05" value="2.00">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Quick Presets (Slide 239)</span></div>
              <div class="btn-row">
                <button class="btn-action" data-nu="2">ν = 2 (σ²=∞)</button>
                <button class="btn-action active" data-nu="3">ν = 3 (σ²=3)</button>
                <button class="btn-action" data-nu="10">ν = 10</button>
                <button class="btn-action" data-nu="30">ν = 30 (≈N(0,1))</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m2-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Variance σ² = ν/(ν−2)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m2-var">σ² = 3.000</span>
                <span class="m-sub" id="ch6m2-varsub">vs. Standard Normal σ² = 1.000</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Two-Tailed Area P(|T| &gt; t₀)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch6m2-tail">0.1393 (13.93%)</span>
                <span class="m-sub" id="ch6m2-znorm">vs. Normal P(|Z| &gt; t₀) = 0.0455</span>
              </div>
              <div class="metric-box">
                <span class="m-label">95% Critical Cutoff t_{ν, 0.025}</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m2-crit">t* = 3.182</span>
                <span class="m-sub">Converges to z_{0.025} = 1.960 as ν → ∞</span>
              </div>
            </div>
          </div>
        `;

        const sNu = container.querySelector("#ch6m2-nu");
        const sT = container.querySelector("#ch6m2-t");
        const svg = container.querySelector("#ch6m2-svg");
        const presetBtns = container.querySelectorAll("[data-nu]");

        function draw() {
          const nu = parseInt(sNu.value, 10);
          const t0 = parseFloat(sT.value);

          container.querySelector("#ch6m2-nu-v").textContent = `ν = ${nu}`;
          container.querySelector("#ch6m2-t-v").textContent = `t₀ = ${t0.toFixed(2)}`;
          presetBtns.forEach((b) => b.classList.toggle("active", parseInt(b.dataset.nu, 10) === nu));

          const varText = nu > 2 ? `σ² = ${(nu / (nu - 2)).toFixed(3)}` : "Undefined (ν ≤ 2)";
          container.querySelector("#ch6m2-var").textContent = varText;
          container.querySelector("#ch6m2-varsub").textContent =
            nu > 2
              ? `SD = ${Math.sqrt(nu / (nu - 2)).toFixed(3)} vs. N(0,1) SD = 1`
              : "Slide 237: σ² = ν/(ν−2) requires ν > 2";

          const tTail2 = 2 * (1 - CH6MATH.tCdf(t0, nu));
          const zTail2 = 2 * (1 - CH6MATH.normCdf(t0));
          const tCrit95 = CH6MATH.tQuantile(0.975, nu);

          container.querySelector("#ch6m2-tail").textContent = `${tTail2.toFixed(4)} (${(tTail2 * 100).toFixed(2)}%)`;
          container.querySelector("#ch6m2-znorm").textContent = `vs. Normal P(|Z| > ${t0.toFixed(2)}) = ${zTail2.toFixed(4)}`;
          container.querySelector("#ch6m2-crit").textContent = `t* = ${tCrit95.toFixed(3)}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const xMax = 4.2;
          const tx = (x) => xL + ((x + xMax) / (2 * xMax)) * W;
          const ty = (d) => yB - (d / 0.42) * H;

          let ptsZ = [],
            ptsT = [],
            shadeL = [`${tx(-xMax).toFixed(1)},${yB}`],
            shadeR = [`${tx(t0).toFixed(1)},${yB}`];

          const steps = 180;
          for (let i = 0; i <= steps; i++) {
            const x = -xMax + (i / steps) * (2 * xMax);
            const dz = CH6MATH.normPdf(x);
            const dt = CH6MATH.tPdf(x, nu);
            ptsZ.push(`${tx(x).toFixed(1)},${ty(dz).toFixed(1)}`);
            ptsT.push(`${tx(x).toFixed(1)},${ty(dt).toFixed(1)}`);
            if (x <= -t0) shadeL.push(`${tx(x).toFixed(1)},${ty(dt).toFixed(1)}`);
            if (x >= t0) shadeR.push(`${tx(x).toFixed(1)},${ty(dt).toFixed(1)}`);
          }
          shadeL.push(`${tx(-t0).toFixed(1)},${yB}`);
          shadeR.push(`${tx(xMax).toFixed(1)},${yB}`);

          let ticks = "";
          for (let k = -4; k <= 4; k++) {
            const px = tx(k);
            ticks += `
              <line x1="${px}" y1="${yB}" x2="${px}" y2="${yB + 5}" stroke="#64748b" stroke-width="1"/>
              <text x="${px}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${k}</text>
            `;
          }

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 239: Student's t(ν = ${nu}) Density (Rose Solid) vs. Standard Normal φ(x) (Cyan Dashed)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${tx(0)}" y1="${yT}" x2="${tx(0)}" y2="${yB}" stroke="#334155" stroke-width="1" stroke-dasharray="3,3"/>
            ${ticks}

            <polygon points="${shadeL.join(" ")}" fill="rgba(251,113,133,0.32)"/>
            <polygon points="${shadeR.join(" ")}" fill="rgba(251,113,133,0.32)"/>

            <polyline fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5,4" points="${ptsZ.join(" ")}"/>
            <polyline fill="none" stroke="#fb7185" stroke-width="2.8" points="${ptsT.join(" ")}"/>

            <line x1="${tx(-t0)}" y1="${ty(CH6MATH.tPdf(-t0, nu))}" x2="${tx(-t0)}" y2="${yB}" stroke="#fb7185" stroke-width="2"/>
            <line x1="${tx(t0)}" y1="${ty(CH6MATH.tPdf(t0, nu))}" x2="${tx(t0)}" y2="${yB}" stroke="#fb7185" stroke-width="2"/>

            <text x="${tx(0) + 12}" y="${ty(CH6MATH.normPdf(0)) + 6}" fill="#38bdf8" font-family="JetBrains Mono" font-size="10" font-weight="700">φ(0) = 0.3989</text>
            <text x="${tx(0) - 12}" y="${ty(CH6MATH.tPdf(0, nu)) + 14}" fill="#fb7185" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="end">f_t(0) = ${CH6MATH.tPdf(0, nu).toFixed(4)}</text>
          `;
        }

        presetBtns.forEach((btn) =>
          btn.addEventListener("click", () => {
            sNu.value = btn.dataset.nu;
            draw();
          })
        );
        [sNu, sT].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sNu = container.querySelector("#ch6m2-nu");
        const sT = container.querySelector("#ch6m2-t");
        if (!sNu || !sT) return [];
        const nu = parseInt(sNu.value, 10);
        const t0 = parseFloat(sT.value);
        if (isNaN(nu) || isNaN(t0)) return [];

        const ft = CH6MATH.tPdf(t0, nu);
        const phi = CH6MATH.normPdf(t0);
        const tailT = 2 * (1 - CH6MATH.tCdf(t0, nu));
        const tailZ = 2 * (1 - CH6MATH.normCdf(t0));

        return [
          {
            label: "Student's t density at t₀ vs. Standard Normal φ(t₀) (Slides 237 & 240)",
            tex: String.raw`f(t_0; \nu=${nu}) = \frac{\Gamma(${(nu + 1) / 2})}{\Gamma(${nu / 2})\sqrt{${nu}\pi}}\left(1 + \frac{${t0.toFixed(2)}^2}{${nu}}\right)^{-${(nu + 1) / 2}} = ${ft.toFixed(4)} \quad\text{vs.}\quad \phi(${t0.toFixed(2)}) = ${phi.toFixed(4)}`
          },
          {
            label: "Variance comparison (Slide 237)",
            tex:
              nu > 2
                ? String.raw`\sigma^2_{t(\nu)} = \frac{\nu}{\nu-2} = \frac{${nu}}{${nu - 2}} = ${(nu / (nu - 2)).toFixed(4)} > \sigma^2_{N(0,1)} = 1`
                : String.raw`\nu = ${nu} \le 2 \implies \sigma^2_{t(\nu)} = \infty \text{ (heavy tails)}`
          },
          {
            label: "Two-tailed exceedance probability",
            tex: String.raw`P(|T_{${nu}}| > ${t0.toFixed(2)}) = ${(tailT * 100).toFixed(2)}\% \quad\text{vs.}\quad P(|Z| > ${t0.toFixed(2)}) = ${(tailZ * 100).toFixed(2)}\%`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 6.3: Snedecor's F-Distribution & Reciprocal Symmetry (Slides 241–242)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m3",
      num: "6.3",
      title: "Snedecor's F-Distribution F_{ν₁, ν₂} & Reciprocal Quantile Rule",
      slides: "Slides 241–242 / 463",
      section: "6.2. χ², t and F Distributions",
      theoryTitle: "Ratio of Two Independent Scaled Chi-Square Variables W ~ F_{ν₁, ν₂}",
      theoryLead:
        "If X₁ ~ χ²_{ν₁} and X₂ ~ χ²_{ν₂} are independent chi-square random variables, their degree-of-freedom-scaled ratio W = (X₁/ν₁) / (X₂/ν₂) follows Snedecor's F-distribution with ν₁ numerator degrees of freedom and ν₂ denominator degrees of freedom (Slide 242). Notice that its mean μ = ν₂/(ν₂ − 2) depends ONLY on the denominator degrees of freedom ν₂!",
      formulaLabel: "Slides 241–242 F-Distribution Definition, Mean & Reciprocal Symmetry",
      formulaTex: String.raw`W = \frac{X_1/\nu_1}{X_2/\nu_2} \sim F_{\nu_1, \nu_2}, \qquad \mu = \frac{\nu_2}{\nu_2-2}\;(\nu_2>2), \qquad F_{W_1}(w) = 1 - F_{W_2}\!\left(\frac{1}{w}\right)`,
      keyPoints: [
        "Slide 241 Moments: For W ~ F_{ν₁, ν₂}, the mean is μ = ν₂ / (ν₂ − 2) for ν₂ > 2 (independent of ν₁!), and the variance is σ² = [2ν₂²(ν₁ + ν₂ − 2)] / [ν₁(ν₂ − 4)(ν₂ − 2)²] for ν₂ > 4.",
        "Slide 242 Chi-Square Ratio Construction: W = (X₁/ν₁) / (X₂/ν₂) ~ F_{ν₁, ν₂} where X₁ ~ χ²_{ν₁} ⊥ X₂ ~ χ²_{ν₂}. Also, if T ~ t(ν), then T² = X₁² / (X₂/ν) ~ F_{1, ν}.",
        "Slide 242 Reciprocal CDF & Quantile Identity: If W₁ ~ F_{ν₁, ν₂} and W₂ = 1/W₁ ~ F_{ν₂, ν₁}, then F_{W₁}(w) = P(W₁ ≤ w) = P(W₂ ≥ 1/w) = 1 − F_{W₂}(1/w).",
        "Exam Shortcut for Lower F Quantiles: Statistical tables only list upper-tail F quantiles, so we compute lower-tail cutoffs via F_{ν₁, ν₂, 1−α/2} = 1 / F_{ν₂, ν₁, α/2} (with swapped degrees of freedom!)."
      ],
      exampleTitle: "Interactive F_{ν₁, ν₂} Density & Slide 242 Reciprocal Identity Verifier",
      exampleText:
        "Adjust numerator df ν₁, denominator df ν₂, and evaluation point w to verify F_{W₁}(w) = 1 − F_{W₂}(1/w) where W₁ ~ F_{ν₁, ν₂} and W₂ ~ F_{ν₂, ν₁}.",
      labTitle: "Snedecor's F_{ν₁, ν₂} Density & Reciprocal Symmetry Lab",
      labSubtitle: "Slides 241–242: Visualizing W = (X₁/ν₁)/(X₂/ν₂) and F_{W₁}(w) = 1 − F_{W₂}(1/w)",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Numerator df (ν₁)</span>
                <span class="control-val" id="ch6m3-nu1-v">ν₁ = 8</span>
              </div>
              <input type="range" id="ch6m3-nu1" min="2" max="30" step="1" value="8">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Denominator df (ν₂)</span>
                <span class="control-val" id="ch6m3-nu2-v">ν₂ = 12</span>
              </div>
              <input type="range" id="ch6m3-nu2" min="3" max="30" step="1" value="12">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Point w (and Reciprocal 1/w)</span>
                <span class="control-val" id="ch6m3-w-v">w = 2.00 (1/w = 0.50)</span>
              </div>
              <input type="range" id="ch6m3-w" min="0.25" max="4.00" step="0.05" value="2.00">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m3-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Mean &amp; Variance (Slide 241)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m3-mom">μ = 1.200, σ² = 0.648</span>
                <span class="m-sub" id="ch6m3-momsub">μ = ν₂/(ν₂−2) depends only on ν₂</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Direct CDF F_{ν₁, ν₂}(w)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch6m3-fw1">P(W₁ ≤ 2.00) = 0.8655</span>
                <span class="m-sub" id="ch6m3-fw1sub">W₁ ~ F(8, 12) at w = 2.00</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Reciprocal 1 − F_{ν₂, ν₁}(1/w)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m3-fw2">1 − P(W₂ ≤ 0.50) = 0.8655</span>
                <span class="m-sub" id="ch6m3-fw2sub">Slide 242 exact match!</span>
              </div>
            </div>
          </div>
        `;

        const sNu1 = container.querySelector("#ch6m3-nu1");
        const sNu2 = container.querySelector("#ch6m3-nu2");
        const sW = container.querySelector("#ch6m3-w");
        const svg = container.querySelector("#ch6m3-svg");

        function draw() {
          const nu1 = parseInt(sNu1.value, 10);
          const nu2 = parseInt(sNu2.value, 10);
          const w = parseFloat(sW.value);
          const invW = 1 / w;

          container.querySelector("#ch6m3-nu1-v").textContent = `ν₁ = ${nu1}`;
          container.querySelector("#ch6m3-nu2-v").textContent = `ν₂ = ${nu2}`;
          container.querySelector("#ch6m3-w-v").textContent = `w = ${w.toFixed(2)} (1/w = ${invW.toFixed(2)})`;

          const mu = nu2 > 2 ? nu2 / (nu2 - 2) : NaN;
          const sigma2 =
            nu2 > 4
              ? (2 * nu2 * nu2 * (nu1 + nu2 - 2)) / (nu1 * (nu2 - 4) * (nu2 - 2) * (nu2 - 2))
              : NaN;

          container.querySelector("#ch6m3-mom").textContent =
            `μ = ${mu.toFixed(3)}, σ² = ${Number.isFinite(sigma2) ? sigma2.toFixed(3) : "∞ (ν₂≤4)"}`;

          const cdf1 = CH6MATH.fCdf(w, nu1, nu2);
          const cdf2 = CH6MATH.fCdf(invW, nu2, nu1);
          const recip = 1 - cdf2;

          container.querySelector("#ch6m3-fw1").textContent = `P(W₁ ≤ ${w.toFixed(2)}) = ${cdf1.toFixed(4)}`;
          container.querySelector("#ch6m3-fw1sub").textContent = `W₁ ~ F(${nu1}, ${nu2}) at w = ${w.toFixed(2)}`;
          container.querySelector("#ch6m3-fw2").textContent = `1 − P(W₂ ≤ ${invW.toFixed(2)}) = ${recip.toFixed(4)}`;
          container.querySelector("#ch6m3-fw2sub").textContent = `W₂ ~ F(${nu2}, ${nu1}) at 1/w = ${invW.toFixed(2)}`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const wMax = 4.5;
          const wx = (v) => xL + (v / wMax) * W;
          const wy = (d) => yB - Math.min(1, d / 0.95) * H;

          let pts1 = [],
            pts2 = [],
            shadePts = [`${xL},${yB}`];
          const steps = 180;
          for (let i = 1; i <= steps; i++) {
            const v = (i / steps) * wMax;
            const d1 = CH6MATH.fPdf(v, nu1, nu2);
            const d2 = CH6MATH.fPdf(v, nu2, nu1);
            pts1.push(`${wx(v).toFixed(1)},${wy(d1).toFixed(1)}`);
            pts2.push(`${wx(v).toFixed(1)},${wy(d2).toFixed(1)}`);
            if (v <= w) {
              shadePts.push(`${wx(v).toFixed(1)},${wy(d1).toFixed(1)}`);
            }
          }
          shadePts.push(`${wx(Math.min(wMax, w)).toFixed(1)},${yB}`);

          let ticks = "";
          for (let k = 0; k <= 4; k++) {
            const px = wx(k);
            ticks += `
              <line x1="${px}" y1="${yB}" x2="${px}" y2="${yB + 5}" stroke="#64748b" stroke-width="1"/>
              <text x="${px}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${k}.0</text>
            `;
          }

          const wPx = wx(Math.min(wMax, w));
          const wPy = wy(CH6MATH.fPdf(w, nu1, nu2));
          const invPx = wx(Math.min(wMax, invW));

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              W₁ ~ F(${nu1}, ${nu2}) Density (Cyan) vs. Swapped W₂ ~ F(${nu2}, ${nu1}) Density (Amber Dashed)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${xL}" y1="${yT}" x2="${xL}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            ${ticks}

            <polygon points="${shadePts.join(" ")}" fill="rgba(56,189,248,0.25)"/>
            <polyline fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,4" points="${pts2.join(" ")}"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${pts1.join(" ")}"/>

            <line x1="${wPx}" y1="${wPy}" x2="${wPx}" y2="${yB}" stroke="#34d399" stroke-width="2"/>
            <circle cx="${wPx}" cy="${wPy}" r="5" fill="#34d399"/>
            <text x="${Math.min(620, wPx + 6)}" y="${Math.max(54, wPy - 6)}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700">
              w=${w.toFixed(2)}, F(w)=${cdf1.toFixed(3)}
            </text>

            <line x1="${invPx}" y1="${yT + 15}" x2="${invPx}" y2="${yB}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3,3"/>
            <text x="${invPx}" y="${yT + 11}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">1/w=${invW.toFixed(2)}</text>
          `;
        }

        [sNu1, sNu2, sW].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sNu1 = container.querySelector("#ch6m3-nu1");
        const sNu2 = container.querySelector("#ch6m3-nu2");
        const sW = container.querySelector("#ch6m3-w");
        if (!sNu1 || !sNu2 || !sW) return [];
        const nu1 = parseInt(sNu1.value, 10);
        const nu2 = parseInt(sNu2.value, 10);
        const w = parseFloat(sW.value);
        if (isNaN(nu1) || isNaN(nu2) || isNaN(w)) return [];

        const mu = nu2 / (nu2 - 2);
        const cdf1 = CH6MATH.fCdf(w, nu1, nu2);
        const cdf2 = CH6MATH.fCdf(1 / w, nu2, nu1);

        return [
          {
            label: "F-distribution mean & variance (Slide 241)",
            tex:
              nu2 > 4
                ? String.raw`\mu = \frac{\nu_2}{\nu_2 - 2} = \frac{${nu2}}{${nu2 - 2}} = ${mu.toFixed(4)}, \qquad \sigma^2 = \frac{2(${nu2})^2(${nu1}+${nu2}-2)}{${nu1}(${nu2}-4)(${nu2}-2)^2} = ${((2 * nu2 * nu2 * (nu1 + nu2 - 2)) / (nu1 * (nu2 - 4) * (nu2 - 2) ** 2)).toFixed(4)}`
                : String.raw`\mu = \frac{\nu_2}{\nu_2 - 2} = \frac{${nu2}}{${nu2 - 2}} = ${mu.toFixed(4)}, \qquad \nu_2 = ${nu2} \le 4 \implies \sigma^2 \text{ undefined}`
          },
          {
            label: "Slide 242 Reciprocal CDF relation: W₁ ~ F(ν₁, ν₂) vs. W₂ ~ F(ν₂, ν₁)",
            tex: String.raw`F_{W_1}(${w.toFixed(2)}) = 1 - F_{W_2}\!\left(\frac{1}{${w.toFixed(2)}}\right) = 1 - F_{W_2}(${(1 / w).toFixed(3)}) = 1 - ${cdf2.toFixed(4)} = ${cdf1.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 6.4: Linear Combinations of Normals & Sample Mean X̄ (Slides 243–244)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m4",
      num: "6.4",
      title: "Linear Combinations ∑ aᵢXᵢ & Exact Distribution of Sample Mean X̄ₙ",
      slides: "Slides 243–244 / 463",
      section: "6.3. The Sample Mean and the Sample Variance",
      theoryTitle: "Closure of Normal Distributions Under Linear Combinations",
      theoryLead:
        "Let X₁, …, Xₙ be independent normal random variables with Xᵢ ~ N(μᵢ, σᵢ²). By the Theorem on Slide 244, any linear combination ∑ aᵢXᵢ is again EXACTLY normally distributed with mean ∑ aᵢμᵢ and variance ∑ aᵢ²σᵢ². Setting aᵢ = 1/n for an i.i.d. normal sample Xᵢ ~ N(μ, σ²) proves that the sample mean X̄ₙ = (1/n)∑ Xᵢ has the exact distribution N(μ, σ²/n) for ANY sample size n ≥ 1!",
      formulaLabel: "Slide 244 Linear Combination Theorem & Sample Mean Distribution",
      formulaTex: String.raw`\sum_{i=1}^n a_i X_i \sim N\!\left(\sum_{i=1}^n a_i \mu_i,\, \sum_{i=1}^n a_i^2 \sigma_i^2\right) \quad\Longrightarrow\quad \bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i \sim N\!\left(\mu,\, \frac{\sigma^2}{n}\right)`,
      keyPoints: [
        "Slide 243 Sample Mean & Sample Variance Definitions: X̄ₙ = (1/n)∑_{i=1}^n Xᵢ and Sₙ² = [1/(n − 1)]∑_{i=1}^n (Xᵢ − X̄ₙ)².",
        "Slide 244 Universal Moments of X̄ₙ: For ANY i.i.d. sample with mean μ and variance σ², linearity gives E[X̄] = (1/n)(nμ) = μ and Var(X̄) = (1/n²)(nσ²) = σ²/n.",
        "Slide 244 Exact Normality of Linear Combinations: Unlike the CLT (which requires large n), if Xᵢ ~ N(μᵢ, σᵢ²) are independent, ∑ aᵢXᵢ is EXACTLY normal even for n = 2.",
        "Squared Weights in Variance: Notice that the weights aᵢ are squared in the variance formula ∑ aᵢ²σᵢ² — so even if a₂ < 0 (a difference X₁ − X₂), the variances ALWAYS add: σ₁² + σ₂²!"
      ],
      exampleTitle: "Interactive Normal Linear Combination & Sample Mean Shrinkage Lab",
      exampleText:
        "Adjust sample size n and population standard deviation σ to see how X̄ₙ ~ N(μ, σ²/n) sharpens around μ, or test a general linear combination a₁X₁ + a₂X₂!",
      labTitle: "Population X ~ N(μ, σ²) vs. Sample Mean X̄ₙ ~ N(μ, σ²/n) Visualizer",
      labSubtitle: "Slides 243–244: Exact Normality of X̄ₙ and Variance Reduction by Factor 1/n",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Population Mean (μ)</span>
                <span class="control-val" id="ch6m4-mu-v">μ = 10.0</span>
              </div>
              <input type="range" id="ch6m4-mu" min="6" max="14" step="0.5" value="10.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Population SD (σ)</span>
                <span class="control-val" id="ch6m4-sig-v">σ = 3.0 (σ² = 9.0)</span>
              </div>
              <input type="range" id="ch6m4-sig" min="1.0" max="4.5" step="0.5" value="3.0">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size (n)</span>
                <span class="control-val" id="ch6m4-n-v">n = 9</span>
              </div>
              <input type="range" id="ch6m4-n" min="1" max="25" step="1" value="9">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m4-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Population X ~ N(μ, σ²)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m4-pop">N(10.0, 9.00)</span>
                <span class="m-sub" id="ch6m4-popsub">Individual observation SD = 3.00</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Sample Mean X̄ₙ ~ N(μ, σ²/n)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch6m4-xbar">N(10.0, 1.000)</span>
                <span class="m-sub" id="ch6m4-se">Standard Error σ/√n = 1.000</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Concentration in [μ − σ, μ + σ]</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m4-conc">P(|X̄ − μ| ≤ σ) = 99.73%</span>
                <span class="m-sub">vs. 68.27% for a single Xᵢ</span>
              </div>
            </div>
          </div>
        `;

        const sMu = container.querySelector("#ch6m4-mu");
        const sSig = container.querySelector("#ch6m4-sig");
        const sN = container.querySelector("#ch6m4-n");
        const svg = container.querySelector("#ch6m4-svg");

        function draw() {
          const mu = parseFloat(sMu.value);
          const sig = parseFloat(sSig.value);
          const n = parseInt(sN.value, 10);
          const varX = sig * sig;
          const varBar = varX / n;
          const se = sig / Math.sqrt(n);

          container.querySelector("#ch6m4-mu-v").textContent = `μ = ${mu.toFixed(1)}`;
          container.querySelector("#ch6m4-sig-v").textContent = `σ = ${sig.toFixed(1)} (σ² = ${varX.toFixed(2)})`;
          container.querySelector("#ch6m4-n-v").textContent = `n = ${n}`;

          container.querySelector("#ch6m4-pop").textContent = `N(${mu.toFixed(1)}, ${varX.toFixed(2)})`;
          container.querySelector("#ch6m4-popsub").textContent = `Individual observation SD = ${sig.toFixed(2)}`;
          container.querySelector("#ch6m4-xbar").textContent = `N(${mu.toFixed(1)}, ${varBar.toFixed(3)})`;
          container.querySelector("#ch6m4-se").textContent = `Standard Error σ/√n = ${se.toFixed(3)}`;

          const probWithin1Sig = 2 * CH6MATH.normCdf(Math.sqrt(n)) - 1;
          container.querySelector("#ch6m4-conc").textContent =
            `P(|X̄ − μ| ≤ σ) = ${(probWithin1Sig * 100).toFixed(2)}%`;

          const xL = 55,
            xR = 665,
            yB = 205,
            yT = 36;
          const W = xR - xL,
            H = yB - yT;
          const xMin = 0,
            xMax = 20;
          const px = (x) => xL + ((x - xMin) / (xMax - xMin)) * W;
          const maxPeak = Math.max(0.65, 1 / (se * Math.sqrt(2 * Math.PI)));
          const py = (d) => yB - (d / (maxPeak * 1.08)) * H;

          let ptsPop = [],
            ptsBar = [],
            shadeBar = [`${px(mu - 1.96 * se).toFixed(1)},${yB}`];
          const steps = 200;
          for (let i = 0; i <= steps; i++) {
            const x = xMin + (i / steps) * (xMax - xMin);
            const dPop = CH6MATH.normPdf((x - mu) / sig) / sig;
            const dBar = CH6MATH.normPdf((x - mu) / se) / se;
            ptsPop.push(`${px(x).toFixed(1)},${py(dPop).toFixed(1)}`);
            ptsBar.push(`${px(x).toFixed(1)},${py(dBar).toFixed(1)}`);
            if (x >= mu - 1.96 * se && x <= mu + 1.96 * se) {
              shadeBar.push(`${px(x).toFixed(1)},${py(dBar).toFixed(1)}`);
            }
          }
          shadeBar.push(`${px(mu + 1.96 * se).toFixed(1)},${yB}`);

          let ticks = "";
          for (let k = 0; k <= 20; k += 2) {
            const tx = px(k);
            ticks += `
              <line x1="${tx}" y1="${yB}" x2="${tx}" y2="${yB + 5}" stroke="#64748b" stroke-width="1"/>
              <text x="${tx}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">${k}</text>
            `;
          }

          svg.innerHTML = `
            <text x="360" y="20" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Population Xᵢ ~ N(${mu.toFixed(1)}, ${varX.toFixed(1)}) (Cyan Dashed) vs. Sample Mean X̄_${n} ~ N(${mu.toFixed(1)}, ${varBar.toFixed(2)}) (Emerald Solid)
            </text>
            <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${px(mu)}" y1="${yT}" x2="${px(mu)}" y2="${yB}" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="3,3"/>
            ${ticks}

            <polygon points="${shadeBar.join(" ")}" fill="rgba(52,211,153,0.22)"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5,4" points="${ptsPop.join(" ")}"/>
            <polyline fill="none" stroke="#34d399" stroke-width="2.8" points="${ptsBar.join(" ")}"/>

            <text x="${px(mu)}" y="${yT + 12}" fill="#34d399" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="middle">
              μ = ${mu.toFixed(1)} (SE = ${se.toFixed(2)})
            </text>
          `;
        }

        [sMu, sSig, sN].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sMu = container.querySelector("#ch6m4-mu");
        const sSig = container.querySelector("#ch6m4-sig");
        const sN = container.querySelector("#ch6m4-n");
        if (!sMu || !sSig || !sN) return [];
        const mu = parseFloat(sMu.value);
        const sig = parseFloat(sSig.value);
        const n = parseInt(sN.value, 10);
        if (isNaN(mu) || isNaN(sig) || isNaN(n)) return [];

        const varX = sig * sig;
        const varBar = varX / n;

        return [
          {
            label: "Linear combination weights aᵢ = 1/n applied to Slide 244 Theorem",
            tex: String.raw`E[\bar{X}_n] = \sum_{i=1}^{${n}} \frac{1}{${n}}\mu = ${mu.toFixed(2)}, \qquad \text{Var}(\bar{X}_n) = \sum_{i=1}^{${n}} \left(\frac{1}{${n}}\right)^2 \sigma^2 = \frac{${varX.toFixed(2)}}{${n}} = ${varBar.toFixed(4)}`
          },
          {
            label: "Exact sampling distribution of X̄ₙ (Slide 244)",
            tex: String.raw`\bar{X}_{${n}} \sim N\!\left(${mu.toFixed(1)},\, \frac{${sig.toFixed(1)}^2}{${n}}\right) = N(${mu.toFixed(1)},\, ${varBar.toFixed(3)}), \qquad \text{SD}(\bar{X}_{${n}}) = \frac{${sig.toFixed(1)}}{\sqrt{${n}}} = ${(sig / Math.sqrt(n)).toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 6.5: Fundamental Theorem of Normal Sampling: (n−1)S²/σ² ~ χ²(n−1) & X̄ ⊥ S² (Slide 245)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m5",
      num: "6.5",
      title: "Normal Sampling Theorem: (n−1)S²/σ² ~ χ²(n−1) & Independence X̄ ⊥ S²",
      slides: "Slide 245 / 463",
      section: "6.3. The Sample Mean and the Sample Variance",
      theoryTitle: "Fisher–Cochran Theorem: Why Sample Variance Loses 1 Degree of Freedom and X̄ ⊥ S²",
      theoryLead:
        "Slide 245 states one of the most celebrated theorems in mathematical statistics: for an i.i.d. normal sample X₁, …, Xₙ ~ N(μ, σ²), the scaled sample variance V = (n − 1)S² / σ² follows a Chi-Square distribution with ν = n − 1 degrees of freedom, and the sample mean X̄ is stochastically INDEPENDENT of both the residual vector (X₁ − X̄, …, Xₙ − X̄) and S²!",
      formulaLabel: "Slide 245 Four-Part Theorem for Normal Samples Xᵢ ~ N(μ, σ²)",
      formulaTex: String.raw`①\;\bar{X} \sim N\!\left(\mu, \frac{\sigma^2}{n}\right) \quad ②\;\frac{(n-1)S^2}{\sigma^2} \sim \chi^2(n-1) \quad ③\;\bar{X} \perp (X_1-\bar{X},\dots,X_n-\bar{X}) \quad ④\;\bar{X} \perp S^2`,
      keyPoints: [
        "Why n − 1 Degrees of Freedom? Although S² = [1/(n−1)]∑ (Xᵢ − X̄)² sums n squared residuals, the residuals satisfy the linear constraint ∑_{i=1}^n (Xᵢ − X̄) = 0, leaving only n − 1 free orthogonal standard normal dimensions!",
        "Unbiasedness of S²: Since U = (n − 1)S²/σ² ~ χ²(n − 1) has E[U] = n − 1 and Var(U) = 2(n − 1), we immediately get E[S²] = σ² and Var(S²) = 2σ⁴/(n − 1).",
        "Orthogonal Projection (Parts ③ & ④): The sample mean X̄ depends on ∑ Xᵢ (projection onto the 1-vector), whereas S² depends solely on the orthogonal residual vector (X₁ − X̄, …, Xₙ − X̄). For normal variables, zero covariance implies full independence: X̄ ⊥ S²!",
        "Crucial Consequence: Only for the normal distribution are the sample mean X̄ and sample variance S² independent; this independence is what makes the Student t-distribution possible on Slide 246."
      ],
      exampleTitle: "Monte Carlo Verification of Slide 245: X̄ ⊥ S² Scatter & (n−1)S²/σ² ~ χ²(n−1)",
      exampleText:
        "Click 'Simulate 500 Normal Samples' or adjust n and σ² to see two live proofs: (Left) the uncorrelated cloud of (X̄, S²) pairs confirming X̄ ⊥ S², and (Right) the histogram of (n−1)S²/σ² matching χ²(n−1)!",
      labTitle: "Fisher–Cochran Theorem Lab: Independence X̄ ⊥ S² & Chi-Square(n − 1) Fit",
      labSubtitle: "Slide 245: Visualizing Orthogonal Independence (X̄, S²) and V = (n−1)S²/σ² ~ χ²(n−1)",

      renderLab(container) {
        let samples = [];

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size (n)</span>
                <span class="control-val" id="ch6m5-n-v">n = 8 (df = 7)</span>
              </div>
              <input type="range" id="ch6m5-n" min="3" max="20" step="1" value="8">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>True Variance (σ²)</span>
                <span class="control-val" id="ch6m5-s2-v">σ² = 4.0</span>
              </div>
              <input type="range" id="ch6m5-s2" min="1.0" max="9.0" step="0.5" value="4.0">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Monte Carlo Resampling</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="ch6m5-sim">⚡ Simulate M = 400 Samples</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m5-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Part ②: E[(n−1)S²/σ²]</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m5-vmean">7.00 (Theory: n−1 = 7)</span>
                <span class="m-sub" id="ch6m5-smean">Empirical E[S²] = 4.00 vs σ² = 4.0</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Part ④: Independence X̄ ⊥ S²</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch6m5-corr">r(X̄, S²) = +0.012 ≈ 0</span>
                <span class="m-sub">Zero correlation &amp; full independence</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Theoretical Var(S²)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m5-vars2">2σ⁴/(n−1) = 4.571</span>
                <span class="m-sub" id="ch6m5-empvars2">Empirical Var(S²) = 4.52</span>
              </div>
            </div>
          </div>
        `;

        const sN = container.querySelector("#ch6m5-n");
        const sS2 = container.querySelector("#ch6m5-s2");
        const btnSim = container.querySelector("#ch6m5-sim");
        const svg = container.querySelector("#ch6m5-svg");

        function randn() {
          let u = 0,
            v = 0;
          while (u === 0) u = Math.random();
          while (v === 0) v = Math.random();
          return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        }

        function generateSamples() {
          const n = parseInt(sN.value, 10);
          const sig2 = parseFloat(sS2.value);
          const sig = Math.sqrt(sig2);
          const mu = 10;
          const M = 400;
          samples = [];
          for (let m = 0; m < M; m++) {
            const arr = [];
            let sum = 0;
            for (let i = 0; i < n; i++) {
              const x = mu + sig * randn();
              arr.push(x);
              sum += x;
            }
            const xbar = sum / n;
            let ss = 0;
            for (let i = 0; i < n; i++) ss += (arr[i] - xbar) ** 2;
            const s2 = ss / (n - 1);
            const v = ((n - 1) * s2) / sig2;
            samples.push({ xbar, s2, v });
          }
        }

        function draw() {
          const n = parseInt(sN.value, 10);
          const df = n - 1;
          const sig2 = parseFloat(sS2.value);
          const sig = Math.sqrt(sig2);

          container.querySelector("#ch6m5-n-v").textContent = `n = ${n} (df = ${df})`;
          container.querySelector("#ch6m5-s2-v").textContent = `σ² = ${sig2.toFixed(1)}`;

          generateSamples();

          const M = samples.length;
          let sumX = 0,
            sumS = 0,
            sumV = 0;
          samples.forEach((p) => {
            sumX += p.xbar;
            sumS += p.s2;
            sumV += p.v;
          });
          const meanX = sumX / M;
          const meanS = sumS / M;
          const meanV = sumV / M;

          let cov = 0,
            vx = 0,
            vs = 0;
          samples.forEach((p) => {
            cov += (p.xbar - meanX) * (p.s2 - meanS);
            vx += (p.xbar - meanX) ** 2;
            vs += (p.s2 - meanS) ** 2;
          });
          const r = cov / Math.sqrt(vx * vs + 1e-12);
          const empVarS2 = vs / (M - 1);
          const theoVarS2 = (2 * sig2 * sig2) / df;

          container.querySelector("#ch6m5-vmean").textContent = `${meanV.toFixed(2)} (Theory: n−1 = ${df})`;
          container.querySelector("#ch6m5-smean").textContent = `Empirical E[S²] = ${meanS.toFixed(2)} vs σ² = ${sig2.toFixed(1)}`;
          container.querySelector("#ch6m5-corr").textContent = `r(X̄, S²) = ${r >= 0 ? "+" : ""}${r.toFixed(3)} ≈ 0`;
          container.querySelector("#ch6m5-vars2").textContent = `2σ⁴/(n−1) = ${theoVarS2.toFixed(3)}`;
          container.querySelector("#ch6m5-empvars2").textContent = `Empirical Var(S²) = ${empVarS2.toFixed(3)}`;

          // Left panel: Scatter plot of (Xbar, S^2)
          const sL = 48,
            sR = 315,
            yT = 38,
            yB = 205;
          const sW = sR - sL,
            sH = yB - yT;
          const se = sig / Math.sqrt(n);
          const xMin = 10 - 3.2 * se,
            xMax = 10 + 3.2 * se;
          const sMax = sig2 * 2.8;

          let dots = "";
          samples.slice(0, 220).forEach((p) => {
            const cx = sL + Math.max(0, Math.min(1, (p.xbar - xMin) / (xMax - xMin))) * sW;
            const cy = yB - Math.max(0, Math.min(1, p.s2 / sMax)) * sH;
            dots += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.3" fill="#38bdf8" fill-opacity="0.65"/>`;
          });

          // Right panel: Histogram of V = (n-1)S^2/sigma^2 vs ChiSq(n-1)
          const hL = 365,
            hR = 665,
            hW = hR - hL;
          const vMax = Math.max(20, df * 2.4);
          const numBins = 14;
          const binW = vMax / numBins;
          const counts = new Array(numBins).fill(0);
          samples.forEach((p) => {
            const idx = Math.floor(p.v / binW);
            if (idx >= 0 && idx < numBins) counts[idx]++;
          });

          const maxD = Math.max(0.22, CH6MATH.chiSqPdf(Math.max(1, df - 2), df) * 1.25);
          let bars = "";
          for (let b = 0; b < numBins; b++) {
            const dens = counts[b] / (M * binW);
            const bx = hL + (b / numBins) * hW;
            const bw = hW / numBins - 2;
            const bh = Math.min(1, dens / maxD) * sH;
            bars += `<rect x="${bx.toFixed(1)}" y="${(yB - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="rgba(52,211,153,0.4)" stroke="#34d399" stroke-width="1"/>`;
          }

          let curvePts = [];
          for (let i = 1; i <= 100; i++) {
            const v = (i / 100) * vMax;
            const d = CH6MATH.chiSqPdf(v, df);
            const cx = hL + (v / vMax) * hW;
            const cy = yB - Math.min(1, d / maxD) * sH;
            curvePts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
          }

          svg.innerHTML = `
            <text x="${(sL + sR) / 2}" y="22" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Part ④: (X̄, S²) Scatter — Uncorrelated &amp; Independent
            </text>
            <rect x="${sL}" y="${yT}" width="${sW}" height="${sH}" fill="rgba(15,23,42,0.5)" stroke="#334155" stroke-width="1.2"/>
            <line x1="${sL}" y1="${yB - (sig2 / sMax) * sH}" x2="${sR}" y2="${yB - (sig2 / sMax) * sH}" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="4,3"/>
            <line x1="${sL + 0.5 * sW}" y1="${yT}" x2="${sL + 0.5 * sW}" y2="${yB}" stroke="#818cf8" stroke-width="1.3" stroke-dasharray="4,3"/>
            ${dots}
            <text x="${(sL + sR) / 2}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">Sample Mean X̄ (centered at μ = 10)</text>

            <text x="${(hL + hR) / 2}" y="22" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Part ②: V = (n−1)S²/σ² Histogram vs. χ²(${df}) PDF
            </text>
            <line x1="${hL}" y1="${yB}" x2="${hR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${hL}" y1="${yT}" x2="${hL}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            ${bars}
            <polyline fill="none" stroke="#fbbf24" stroke-width="2.5" points="${curvePts.join(" ")}"/>
            <text x="${(hL + hR) / 2}" y="${yB + 18}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10" text-anchor="middle">Scaled Variance V = (${df})S²/${sig2.toFixed(1)} ~ χ²(${df})</text>
          `;
        }

        [sN, sS2].forEach((el) => el.addEventListener("input", draw));
        btnSim.addEventListener("click", draw);
        draw();
      },

      liveCalc(container) {
        const sN = container.querySelector("#ch6m5-n");
        const sS2 = container.querySelector("#ch6m5-s2");
        if (!sN || !sS2) return [];
        const n = parseInt(sN.value, 10);
        const sig2 = parseFloat(sS2.value);
        if (isNaN(n) || isNaN(sig2)) return [];
        const df = n - 1;
        const varS2 = (2 * sig2 * sig2) / df;

        return [
          {
            label: "Chi-square pivotal quantity for sample variance (Slide 245 Part ②)",
            tex: String.raw`V = \frac{(n-1)S^2}{\sigma^2} = \frac{${df}\,S^2}{${sig2.toFixed(1)}} \sim \chi^2(${df}) \implies E[V] = ${df},\;\; \text{Var}(V) = ${2 * df}`
          },
          {
            label: "Resulting expectation and variance of S²",
            tex: String.raw`E[S^2] = \sigma^2 = ${sig2.toFixed(2)}, \qquad \text{Var}(S^2) = \frac{2\sigma^4}{n-1} = \frac{2(${sig2.toFixed(1)})^2}{${df}} = ${varS2.toFixed(4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 6.6: Corollaries: One-Sample t-Pivot & Two-Sample F-Ratio (Slides 246–247)
    // ------------------------------------------------------------------------
    {
      id: "ch6-m6",
      num: "6.6",
      title: "Corollaries: Student's t-Pivot (X̄−μ)/(S/√n) & Two-Sample F-Ratio",
      slides: "Slides 246–247 / 463",
      section: "6.3. The Sample Mean and the Sample Variance",
      theoryTitle: "How the Normal Sampling Theorem Produces the t-Statistic and F-Ratio",
      theoryLead:
        "Slides 246 and 247 combine the definitions of Section 6.2 with the Theorem on Slide 245 to derive the two foundational pivotal quantities of classical inference: (1) replacing σ by S in the standardized mean yields T = (X̄ − μ)/(S/√n) ~ t(n − 1), and (2) dividing two independent standardized sample variances yields F = (S₁²/σ₁²) / (S₂²/σ₂²) ~ F_{n₁−1, n₂−1}!",
      formulaLabel: "Slide 246 One-Sample Student t-Pivot & Slide 247 Two-Sample F-Ratio",
      formulaTex: String.raw`T = \frac{\bar{X}-\mu}{S/\sqrt{n}} = \frac{\frac{\bar{X}-\mu}{\sigma/\sqrt{n}}}{\sqrt{\frac{(n-1)S^2/\sigma^2}{n-1}}} \sim t(n-1), \qquad F = \frac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2} = \frac{S_1^2\sigma_2^2}{S_2^2\sigma_1^2} \sim F_{n_1-1,\, n_2-1}`,
      keyPoints: [
        "Slide 246 Proof of T ~ t(n − 1): Let X₁ = (X̄ − μ)/(σ/√n) ~ N(0, 1) and X₂ = (n − 1)S²/σ² ~ χ²(n − 1). Because X̄ ⊥ S² (Slide 245 Part ④), X₁ and X₂ are independent, so X₁ / √(X₂/(n − 1)) = (X̄ − μ)/(S/√n) ~ t(n − 1) (where the unknown σ cancels out!).",
        "Slide 247 Proof of F ~ F_{n₁−1, n₂−1}: For two independent normal samples of sizes n₁ and n₂, U₁ = (n₁ − 1)S₁²/σ₁² ~ χ²(n₁ − 1) and U₂ = (n₂ − 1)S₂²/σ₂² ~ χ²(n₂ − 1) are independent.",
        "Dividing each by its degrees of freedom gives W = [U₁/(n₁ − 1)] / [U₂/(n₂ − 1)] = (S₁²/σ₁²) / (S₂²/σ₂²) ~ F_{n₁−1, n₂−1} by Slide 242.",
        "Bridge to Chapters 7 & 8: These exact pivots allow us to construct confidence intervals and hypothesis tests for μ (using t_{n−1}) and for σ₁²/σ₂² (using F_{n₁−1, n₂−1}) without knowing the true population parameters."
      ],
      exampleTitle: "Interactive Pivot Builder: Algebraically Canceling σ in T and F",
      exampleText:
        "Adjust sample statistics (x̄, s₁², s₂², n₁, n₂) to trace how the unknown σ cancels in T = (X̄ − μ)/(S/√n) ~ t(n₁ − 1) and how the variance ratio F = (S₁²/σ₁²)/(S₂²/σ₂²) maps onto F_{n₁−1, n₂−1}.",
      labTitle: "Student's t(n − 1) Pivot & Two-Sample F_{n₁−1, n₂−1} Ratio Calculator",
      labSubtitle: "Slides 246–247: Live Step-by-Step Construction of T and F from Normal Samples",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Sample 1 Size (n₁) &amp; SD (S₁)</span>
                <span class="control-val" id="ch6m6-n1-v">n₁ = 10 (ν₁ = 9), S₁ = 4.0</span>
              </div>
              <input type="range" id="ch6m6-n1" min="4" max="25" step="1" value="10">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Deviation (X̄₁ − μ₁)</span>
                <span class="control-val" id="ch6m6-diff-v">X̄₁ − μ₁ = 2.40</span>
              </div>
              <input type="range" id="ch6m6-diff" min="-4.0" max="4.0" step="0.2" value="2.4">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample 2 Variance S₂² (with n₂ = 12, σ₁²=σ₂²)</span>
                <span class="control-val" id="ch6m6-s2-v">S₂² = 10.0 (S₁² = 16.0)</span>
              </div>
              <input type="range" id="ch6m6-s2" min="4.0" max="32.0" step="1.0" value="10.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch6m6-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Slide 246 Student Pivot T</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch6m6-tval">T = 1.897 ~ t(9)</span>
                <span class="m-sub" id="ch6m6-tsub">P(|T₉| &gt; 1.897) = 0.0903</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 247 Variance Ratio F</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch6m6-fval">F = 1.600 ~ F(9, 11)</span>
                <span class="m-sub" id="ch6m6-fsub">P(F_{9,11} &gt; 1.600) = 0.2317</span>
              </div>
              <div class="metric-box">
                <span class="m-label">95% Two-Sided Cutoffs</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch6m6-cut">t* = ±2.262, F* = 3.588</span>
                <span class="m-sub">t_{9, 0.025} and F_{9, 11, 0.025}</span>
              </div>
            </div>
          </div>
        `;

        const sN1 = container.querySelector("#ch6m6-n1");
        const sDiff = container.querySelector("#ch6m6-diff");
        const sS2 = container.querySelector("#ch6m6-s2");
        const svg = container.querySelector("#ch6m6-svg");

        function draw() {
          const n1 = parseInt(sN1.value, 10);
          const nu1 = n1 - 1;
          const n2 = 12;
          const nu2 = n2 - 1;
          const s1 = 4.0;
          const s1Sq = s1 * s1;
          const diff = parseFloat(sDiff.value);
          const s2Sq = parseFloat(sS2.value);

          container.querySelector("#ch6m6-n1-v").textContent = `n₁ = ${n1} (ν₁ = ${nu1}), S₁ = 4.0`;
          container.querySelector("#ch6m6-diff-v").textContent = `X̄₁ − μ₁ = ${diff.toFixed(2)}`;
          container.querySelector("#ch6m6-s2-v").textContent = `S₂² = ${s2Sq.toFixed(1)} (S₁² = 16.0)`;

          const se = s1 / Math.sqrt(n1);
          const tVal = diff / se;
          const fVal = s1Sq / s2Sq;

          const pT = 2 * (1 - CH6MATH.tCdf(Math.abs(tVal), nu1));
          const pF = 1 - CH6MATH.fCdf(fVal, nu1, nu2);
          const tCrit = CH6MATH.tQuantile(0.975, nu1);
          const fCrit = CH6MATH.fQuantile(0.975, nu1, nu2);

          container.querySelector("#ch6m6-tval").textContent = `T = ${tVal.toFixed(3)} ~ t(${nu1})`;
          container.querySelector("#ch6m6-tsub").textContent = `P(|T_${nu1}| > ${Math.abs(tVal).toFixed(2)}) = ${pT.toFixed(4)}`;
          container.querySelector("#ch6m6-fval").textContent = `F = ${fVal.toFixed(3)} ~ F(${nu1}, ${nu2})`;
          container.querySelector("#ch6m6-fsub").textContent = `P(F_{${nu1},${nu2}} > ${fVal.toFixed(2)}) = ${pF.toFixed(4)}`;
          container.querySelector("#ch6m6-cut").textContent = `t* = ±${tCrit.toFixed(3)}, F* = ${fCrit.toFixed(3)}`;

          const yT = 38,
            yB = 205,
            H = yB - yT;

          // Left plot: t(nu1)
          const tL = 45,
            tR = 325,
            tW = tR - tL;
          const tx = (v) => tL + ((v + 4) / 8) * tW;
          const ty = (d) => yB - (d / 0.42) * H;
          let ptsT = [];
          for (let i = 0; i <= 100; i++) {
            const v = -4 + (i / 100) * 8;
            ptsT.push(`${tx(v).toFixed(1)},${ty(CH6MATH.tPdf(v, nu1)).toFixed(1)}`);
          }
          const tPx = tx(Math.max(-3.9, Math.min(3.9, tVal)));
          const tPy = ty(CH6MATH.tPdf(tVal, nu1));

          // Right plot: F(nu1, nu2)
          const fL = 375,
            fR = 665,
            fW = fR - fL;
          const fx = (v) => fL + (v / 5) * fW;
          const fy = (d) => yB - Math.min(1, d / 0.85) * H;
          let ptsF = [];
          for (let i = 1; i <= 100; i++) {
            const v = (i / 100) * 5;
            ptsF.push(`${fx(v).toFixed(1)},${fy(CH6MATH.fPdf(v, nu1, nu2)).toFixed(1)}`);
          }
          const fPx = fx(Math.min(4.9, fVal));
          const fPy = fy(CH6MATH.fPdf(fVal, nu1, nu2));

          svg.innerHTML = `
            <text x="${(tL + tR) / 2}" y="22" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Slide 246: T = (X̄−μ)/(S/√n) ~ t(${nu1})
            </text>
            <line x1="${tL}" y1="${yB}" x2="${tR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${tx(0)}" y1="${yT}" x2="${tx(0)}" y2="${yB}" stroke="#334155" stroke-width="1" stroke-dasharray="3,3"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${ptsT.join(" ")}"/>
            <line x1="${tPx}" y1="${tPy}" x2="${tPx}" y2="${yB}" stroke="#fb7185" stroke-width="2.2"/>
            <circle cx="${tPx}" cy="${tPy}" r="4.5" fill="#fb7185"/>
            <text x="${tPx}" y="${Math.max(52, tPy - 8)}" fill="#fb7185" font-family="JetBrains Mono" font-size="10" font-weight="700" text-anchor="middle">T=${tVal.toFixed(2)}</text>

            <text x="${(fL + fR) / 2}" y="22" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">
              Slide 247: F = (S₁²/σ₁²)/(S₂²/σ₂²) ~ F(${nu1}, ${nu2})
            </text>
            <line x1="${fL}" y1="${yB}" x2="${fR}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <line x1="${fL}" y1="${yT}" x2="${fL}" y2="${yB}" stroke="#334155" stroke-width="1.5"/>
            <polyline fill="none" stroke="#34d399" stroke-width="2.5" points="${ptsF.join(" ")}"/>
            <line x1="${fPx}" y1="${fPy}" x2="${fPx}" y2="${yB}" stroke="#fbbf24" stroke-width="2.2"/>
            <circle cx="${fPx}" cy="${fPy}" r="4.5" fill="#fbbf24"/>
            <text x="${Math.min(640, fPx + 6)}" y="${Math.max(52, fPy - 8)}" fill="#fbbf24" font-family="JetBrains Mono" font-size="10" font-weight="700">F=${fVal.toFixed(2)}</text>
          `;
        }

        [sN1, sDiff, sS2].forEach((el) => el.addEventListener("input", draw));
        draw();
      },

      liveCalc(container) {
        const sN1 = container.querySelector("#ch6m6-n1");
        const sDiff = container.querySelector("#ch6m6-diff");
        const sS2 = container.querySelector("#ch6m6-s2");
        if (!sN1 || !sDiff || !sS2) return [];
        const n1 = parseInt(sN1.value, 10);
        const diff = parseFloat(sDiff.value);
        const s2Sq = parseFloat(sS2.value);
        if (isNaN(n1) || isNaN(diff) || isNaN(s2Sq)) return [];

        const s1 = 4.0;
        const se = s1 / Math.sqrt(n1);
        const tVal = diff / se;
        const fVal = 16.0 / s2Sq;

        return [
          {
            label: "One-sample Student t-statistic (Slide 246 Corollary)",
            tex: String.raw`T = \frac{\bar{X}_1 - \mu_1}{S_1 / \sqrt{n_1}} = \frac{${diff.toFixed(2)}}{4.0 / \sqrt{${n1}}} = \frac{${diff.toFixed(2)}}{${se.toFixed(4)}} = ${tVal.toFixed(4)} \sim t(${n1 - 1})`
          },
          {
            label: "Two-sample F-ratio under σ₁² = σ₂² (Slide 247 Corollary)",
            tex: String.raw`F = \frac{S_1^2 / \sigma_1^2}{S_2^2 / \sigma_2^2} = \frac{16.0}{${s2Sq.toFixed(1)}} = ${fVal.toFixed(4)} \sim F_{${n1 - 1},\, 11}`
          }
        ];
      }
    }
  ]
};
