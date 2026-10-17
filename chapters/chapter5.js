const CH5LC = {
  txt(container, sel) {
    const el = container.querySelector(sel);
    return el ? el.textContent.trim() : "";
  },
  num(v) {
    if (typeof v === "number") return v;
    const n = parseFloat(String(v).replace(/[^0-9.-]/g, ""));
    return isNaN(n) ? 0 : n;
  },
  val(container, sel) {
    const el = container.querySelector(sel);
    return el ? parseFloat(el.value) : NaN;
  },
  f(val, dec) {
    return Number.isFinite(val) ? val.toFixed(dec) : "";
  },
  phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804 * Math.exp((-z * z) / 2);
    const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
    return z > 0 ? 1 - p : p;
  }
};

// ============================================================================
// CHAPTER 5: LIMIT THEOREMS (Slides 189–233 / 463 • PDF Pages 1–45)
// ============================================================================

window.CHAPTER_5 = {
  id: "ch5",
  badge: "Ch 5",
  title: "Chapter 5: Limit Theorems",
  subtitle: "Slides 189–233 • Monte Carlo Simulation, Inverse Transform, Rejection, LLN & Central Limit Theorem",
  pdfFile: "SlidesCourse2026-2027Chapter5.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 5.1: Simulating Discrete Random Variables (Slides 189–197)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m1",
      num: "5.1",
      title: "Monte Carlo & Simulating Discrete RVs via Subintervals Aᵢ",
      slides: "Slides 189–197 / 463",
      section: "5.1 Introduction & Discrete Simulation",
      theoryTitle: "Transforming Uniform U ∈ (0, 1) into Any Discrete Distribution",
      theoryLead:
        "Monte Carlo methods regenerate stochastic processes on a computer to estimate probabilities (long-run proportions) and expectations (long-run means). Starting from a pseudo-random uniform variable U ~ U(0, 1), we partition [0, 1] into cumulative probability subintervals Aᵢ = [F(xᵢ₋₁), F(xᵢ)) of width pᵢ = P(X = xᵢ): whenever U ∈ Aᵢ, we output X = xᵢ!",
      formulaLabel: "Slide 193 Subinterval Algorithm & Slide 196 Poisson(λ) Inversion",
      formulaTex:
        "A_i = [F(i-1),\\, F(i)), \\quad P(X = x_i) = P(U \\in A_i) = p_i, \\qquad F(i) = \\sum_{k=0}^i \\frac{e^{-\\lambda}\\lambda^k}{k!}",
      keyPoints: [
        "Slide 194 Bernoulli & Binomial in R: For Bernoulli(p), X = 1 if U < p else 0 (`x = (runif(1) < p)`). For Binomial(n=20, p=0.68), sum n independent Bernoullis: `x = sum(runif(20) < 0.68)`.",
        "Slide 195 Geometric & Negative Binomial: Count Bernoulli trials in a while-loop until the first success (`while(runif(1) > p) x = x + 1`), or sum r independent Geometric(p) variables for Negative Binomial.",
        "Slides 196–197 Poisson(λ = 5) in R: Accumulate F(i) = ∑_{k=0}^i e⁻^λ λᵏ / k! in a while-loop (`while(u > f) { i=i+1; f=f+... }`) until U ≤ F(i).",
        "Slide 197 Empirical Verification (n = 100,000, λ = 5): Observed simulated counts [661, 3387, 8623, 14025, 17584, 17477, ...] closely match theoretical round(n·pᵢ) = [674, 3369, 8422, 14037, 17547, 17547, ...]."
      ],
      exampleTitle: "Interactive [0, 1] Subinterval & Slide 197 Poisson(λ = 5) Simulator",
      exampleText:
        "Scrub U ∈ [0, 1) to see which cumulative subinterval Aᵢ = [F(i−1), F(i)) captures U for Poisson(λ), or click 'Run N = 10,000 Monte Carlo Draws' to reproduce Slide 197's empirical vs. theoretical table!",
      labTitle: "Discrete Subinterval Partition Aᵢ & Poisson(λ) Lab",
      labSubtitle: "Slides 193–197: Partitioning [0, 1] into Cumulative Subintervals F(i−1) ≤ U < F(i)",
      liveCalc(container) {
        const sLam = container.querySelector("#dsim-lam");
        const sU = container.querySelector("#dsim-u");
        if (!sLam || !sU) return [];
        const lam = parseFloat(sLam.value);
        const u = parseFloat(sU.value);
        if (!isFinite(lam) || !isFinite(u)) return [];

        function poisPmf(k, l) {
          let p = Math.exp(-l);
          for (let i = 1; i <= k; i++) p *= l / i;
          return p;
        }

        const maxK = 15;
        let cum = 0;
        let chosenX = maxK;
        const cdfs = [];
        for (let k = 0; k <= maxK; k++) {
          cum += poisPmf(k, lam);
          cdfs.push(Math.min(1, cum));
          if (chosenX === maxK && u < cdfs[k]) chosenX = k;
        }
        const lowF = chosenX === 0 ? 0 : cdfs[chosenX - 1];
        const highF = cdfs[chosenX];
        const pk = poisPmf(chosenX, lam);

        return [
          {
            label: "Poisson PMF formula (Slide 196)",
            tex: String.raw`P(X = k) = \frac{e^{-\lambda}\lambda^k}{k!} \implies P(X = ${chosenX}) = \frac{e^{-${lam.toFixed(1)}}\cdot ${lam.toFixed(1)}^{${chosenX}}}{${chosenX}!} = ${pk.toFixed(4)}`
          },
          {
            label: "Cumulative subinterval A_k on [0, 1] (Slide 193)",
            tex: String.raw`A_{${chosenX}} = [F(${chosenX}-1),\, F(${chosenX})) = [${lowF.toFixed(3)},\, ${highF.toFixed(3)})`
          },
          {
            label: "Inversion decision for draw U",
            tex: String.raw`U = ${u.toFixed(3)} \in [${lowF.toFixed(3)},\, ${highF.toFixed(3)}) \implies X = ${chosenX}`
          }
        ];
      },
      renderLab(container) {
        let simCounts = null;
        let simN = 0;

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Poisson Rate (λ)</span><span class="control-val" id="dsim-lam-v">λ = 5.0 (Slide 196)</span></div>
              <input type="range" id="dsim-lam" min="1.0" max="8.0" step="0.5" value="5.0">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Uniform Draw U ∈ [0, 1)</span><span class="control-val" id="dsim-u-v">U = 0.540</span></div>
              <input type="range" id="dsim-u" min="0.001" max="0.999" step="0.001" value="0.540">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Monte Carlo Actions</span></div>
              <div class="btn-row">
                <button class="btn-action" id="dsim-one">🎲 Draw 1 Random U</button>
                <button class="btn-action primary" id="dsim-batch">⚡ Run N = 10,000 Draws (Slide 197)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m1-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Uniform Input U</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m1-u">0.540</span>
                <span class="m-sub" id="ch5m1-int">Subinterval A₅ = [0.440, 0.616)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Generated Value X = i</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m1-x">X = 5</span>
                <span class="m-sub" id="ch5m1-px">Width p₅ = P(X=5) = 0.1755</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Monte Carlo Check</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m1-mc">Click ⚡ Run N=10,000</span>
                <span class="m-sub" id="ch5m1-mcsub">Slide 197: table(x) vs round(n*prob)</span>
              </div>
            </div>
          </div>
        `;

        const sLam = container.querySelector("#dsim-lam");
        const sU = container.querySelector("#dsim-u");
        const svg = container.querySelector("#ch5m1-svg");

        function poisPmf(k, lam) {
          let p = Math.exp(-lam);
          for (let i = 1; i <= k; i++) p *= lam / i;
          return p;
        }

        function update() {
          const lam = parseFloat(sLam.value);
          const u = parseFloat(sU.value);
          container.querySelector("#dsim-lam-v").textContent =
            Math.abs(lam - 5) < 0.01 ? "λ = 5.0 (Slide 196)" : `λ = ${lam.toFixed(1)}`;
          container.querySelector("#dsim-u-v").textContent = `U = ${u.toFixed(3)}`;

          const maxK = 15;
          const probs = [];
          const cdfs = [];
          let cum = 0;
          for (let k = 0; k <= maxK; k++) {
            const p = poisPmf(k, lam);
            probs.push(p);
            cum += p;
            cdfs.push(Math.min(1, cum));
          }

          let chosenX = maxK;
          for (let k = 0; k <= maxK; k++) {
            if (u < cdfs[k]) {
              chosenX = k;
              break;
            }
          }

          const lowF = chosenX === 0 ? 0 : cdfs[chosenX - 1];
          const highF = cdfs[chosenX];
          container.querySelector("#ch5m1-u").textContent = u.toFixed(3);
          container.querySelector("#ch5m1-int").textContent =
            `A_${chosenX} = [${lowF.toFixed(3)}, ${highF.toFixed(3)})`;
          container.querySelector("#ch5m1-x").textContent = `X = ${chosenX}`;
          container.querySelector("#ch5m1-px").textContent =
            `Width p_${chosenX} = P(X=${chosenX}) = ${probs[chosenX].toFixed(4)}`;

          // Top bar: [0, 1] partitioned into subintervals A_0, A_1, ...
          const barX = 55;
          const barW = 590;
          const barY = 38;
          const barH = 34;

          const palette = ["#38bdf8", "#818cf8", "#c084fc", "#34d399", "#fbbf24", "#fb7185"];
          let segs = "";
          for (let k = 0; k <= 12; k++) {
            const x0 = barX + (k === 0 ? 0 : cdfs[k - 1]) * barW;
            const x1 = barX + cdfs[k] * barW;
            const w = Math.max(0, x1 - x0);
            if (w < 1.5) continue;
            const isSel = k === chosenX;
            const col = palette[k % palette.length];
            segs += `
              <rect x="${x0.toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="${barH}"
                fill="${col}" fill-opacity="${isSel ? "0.92" : "0.35"}"
                stroke="${isSel ? "#ffffff" : "#0f172a"}" stroke-width="${isSel ? "2.2" : "1"}"/>
              ${
                w > 22
                  ? `<text x="${(x0 + w / 2).toFixed(1)}" y="${barY + 21}" fill="${isSel ? "#070b14" : "#f8fafc"}" font-family="JetBrains Mono" font-size="10.5" font-weight="800" text-anchor="middle">A${k}</text>`
                  : ""
              }
            `;
          }

          const uPx = barX + u * barW;

          // Bottom chart: PMF bars p_k (and simulated frequencies if available)
          const plotY = 212;
          const maxP = Math.max(...probs, 0.22);
          let bars = "";
          for (let k = 0; k <= 13; k++) {
            const cx = 68 + k * 43;
            const bh = (probs[k] / maxP) * 95;
            const isSel = k === chosenX;
            bars += `
              <rect x="${cx - 14}" y="${plotY - bh}" width="${simCounts ? 13 : 28}" height="${bh}" rx="3"
                fill="${isSel ? "#34d399" : "rgba(56,189,248,0.65)"}" stroke="${isSel ? "#fff" : "#38bdf8"}" stroke-width="1.2"/>
              <text x="${cx}" y="${plotY + 16}" fill="${isSel ? "#34d399" : "#cbd5e1"}" font-family="JetBrains Mono" font-size="10.5" font-weight="${isSel ? "800" : "600"}" text-anchor="middle">${k}</text>
            `;
            if (simCounts) {
              const empP = (simCounts[k] || 0) / simN;
              const ebh = (empP / maxP) * 95;
              bars += `
                <rect x="${cx + 1}" y="${plotY - ebh}" width="13" height="${ebh}" rx="3"
                  fill="rgba(251,191,36,0.85)" stroke="#fbbf24" stroke-width="1"/>
              `;
            }
          }

          svg.innerHTML = `
            <text x="350" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Unit Interval [0, 1] Partitioned into Subintervals Aᵢ = [F(i−1), F(i)) (Slide 193 &amp; 196)
            </text>
            ${segs}
            <!-- Pointer for U -->
            <line x1="${uPx.toFixed(1)}" y1="${barY - 6}" x2="${uPx.toFixed(1)}" y2="${barY + barH + 14}" stroke="#34d399" stroke-width="2.5"/>
            <circle cx="${uPx.toFixed(1)}" cy="${barY - 6}" r="5" fill="#34d399" stroke="#070b14" stroke-width="1.5"/>
            <text x="${Math.min(620, Math.max(80, uPx)).toFixed(1)}" y="${barY + barH + 26}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">
              U = ${u.toFixed(3)} ∈ A_${chosenX} ⇒ X = ${chosenX}
            </text>

            <!-- Bottom PMF vs Empirical Comparison -->
            <line x1="48" y1="${plotY}" x2="652" y2="${plotY}" stroke="#475569" stroke-width="1.5"/>
            <text x="55" y="112" fill="#38bdf8" font-size="11" font-weight="700">■ Exact PMF P(X = k)</text>
            ${
              simCounts
                ? `<text x="210" y="112" fill="#fbbf24" font-size="11" font-weight="700">■ Simulated Relative Freq (N = ${simN.toLocaleString()})</text>`
                : `<text x="210" y="112" fill="#94a3b8" font-size="11">Click ⚡ Run N=10,000 Draws to overlay empirical bar chart</text>`
            }
            ${bars}
          `;
        }

        sLam.addEventListener("input", () => {
          simCounts = null;
          update();
        });
        sU.addEventListener("input", update);

        container.querySelector("#dsim-one").addEventListener("click", () => {
          sU.value = Math.random().toFixed(3);
          update();
        });

        container.querySelector("#dsim-batch").addEventListener("click", () => {
          const lam = parseFloat(sLam.value);
          simN = 10000;
          simCounts = new Array(20).fill(0);
          let sumX = 0;
          for (let n = 0; n < simN; n++) {
            const u = Math.random();
            let i = 0;
            let p = Math.exp(-lam);
            let f = p;
            while (u > f && i < 19) {
              i++;
              p *= lam / i;
              f += p;
            }
            simCounts[i]++;
            sumX += i;
          }
          sU.value = Math.random().toFixed(3);
          container.querySelector("#ch5m1-mc").textContent =
            `Mean = ${(sumX / simN).toFixed(3)} (Exact λ=${lam.toFixed(1)})`;
          const exp4 = Math.round(simN * poisPmf(Math.round(lam), lam));
          const obs4 = simCounts[Math.round(lam)];
          container.querySelector("#ch5m1-mcsub").textContent =
            `At k=${Math.round(lam)}: Sim=${obs4} vs Expected=${exp4}`;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.2: Inverse Transform Method (Slides 198–201)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m2",
      num: "5.2",
      title: "Inverse Transform Method X = F⁻¹(U) & Exponential-Poisson Process",
      slides: "Slides 198–201 / 463",
      section: "5.1 Continuous & Discrete Inverse Transform",
      theoryTitle: "Why U = F_X(X) ~ Uniform(0,1) & Solving F_X(X) = U",
      theoryLead:
        "If X has continuous CDF F_X(x), then U = F_X(X) is Uniform(0, 1) because P(U ≤ u) = P(F_X(X) ≤ u) = P(X ≤ F_X⁻¹(u)) = F_X(F_X⁻¹(u)) = u! Reversing this formula gives the universal Inverse Transform Algorithm: generate U ~ U(0, 1) and compute X = F_X⁻¹(U).",
      formulaLabel: "Slides 198–201: Exponential, Gamma, Geometric Ceiling & Poisson Process",
      formulaTex:
        "X = F_X^{-1}(U): \\quad X_{\\text{Exp}} = -\\frac{1}{\\lambda}\\log(U), \\quad X_{\\text{Geom}} = \\left\\lceil \\frac{\\log(1-U)}{\\log(1-p)} \\right\\rceil, \\quad X_{\\text{Pois}} = \\max\\!\\left\\{k : \\prod_{i=1}^k U_i \\ge e^{-\\lambda}\\right\\}",
      keyPoints: [
        "Slide 199 Exponential & Gamma: Solving 1 − e⁻^λX = U gives X = −(1/λ)log(1 − U) or −(1/λ)log(U) since 1 − U ~ U(0, 1). For integer α, Gamma(α, λ) is the sum of α independent Exponentials: `sum(-1/lambda*log(runif(alpha)))`.",
        "Slide 200 Discrete Inverse Transform (Geometric): Find min{x : F_X(x) > U}. For Geometric F(x) = 1 − (1 − p)ˣ > U, we get x = ⌈log(1 − U) / log(1 − p)⌉ — the ceiling ⌈·⌉ of an Exponential has a Geometric distribution!",
        "Slide 201 Special Method for Poisson(λ): Count events in [0, 1] by summing Exponential inter-arrival times Tᵢ = −(1/λ)log(Uᵢ) until their sum exceeds 1: X = max{k : T₁ + ... + Tₖ ≤ 1}.",
        "Slide 201 Multiplication Simplification: Since ∑ Tᵢ = −(1/λ)log(U₁·...·Uₖ), the condition ∑ Tᵢ ≤ 1 simplifies to U₁ · U₂ · ... · Uₖ ≥ e⁻^λ!"
      ],
      exampleTitle: "Interactive Inverse-CDF Projection & Exponential Ceiling Explorer",
      exampleText:
        "Scrub U ∈ (0.02, 0.98) and rate λ to trace how U on the vertical axis maps across F(x) = 1 − e⁻^λx to continuous Exponential X = −(1/λ)ln(1−U) and discrete Geometric ceiling ⌈X⌉!",
      labTitle: "Inverse Transform X = F_X⁻¹(U) & Geometric Ceiling Lab",
      labSubtitle: "Slides 198–200: Horizontal Projection from U ∈ (0,1) to X = −(1/λ)log(1−U)",
      liveCalc(container) {
        const su = container.querySelector("#inv-u");
        const sl = container.querySelector("#inv-l");
        if (!su || !sl) return [];
        const u = parseFloat(su.value);
        const lam = parseFloat(sl.value);
        if (!isFinite(u) || !isFinite(lam) || lam <= 0) return [];

        const xExp = -Math.log(1 - u) / lam;
        const xGeom = Math.ceil(xExp);
        const pGeom = 1 - Math.exp(-lam);
        const expNegLam = Math.exp(-lam);

        return [
          {
            label: "Continuous Exponential inversion (Slide 199)",
            tex: String.raw`F(X) = 1 - e^{-\lambda X} = U \implies X = -\frac{1}{\lambda}\ln(1 - U) = -\frac{1}{${lam.toFixed(2)}}\ln(1 - ${u.toFixed(2)}) = ${xExp.toFixed(3)}`
          },
          {
            label: "Discrete Geometric ceiling (Slide 200)",
            tex: String.raw`X_{\text{Geom}} = \lceil X_{\text{Exp}} \rceil = \left\lceil \frac{\ln(1 - U)}{\ln(1 - p)} \right\rceil = \lceil ${xExp.toFixed(3)} \rceil = ${xGeom} \quad (p = 1 - e^{-\lambda} = ${pGeom.toFixed(3)})`
          },
          {
            label: "Poisson arrival condition (Slide 201)",
            tex: String.raw`\prod_{i=1}^k U_i \ge e^{-\lambda} = e^{-${lam.toFixed(2)}} = ${expNegLam.toFixed(4)}`
          }
        ];
      },
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Uniform Draw U ∈ (0, 1)</span><span class="control-val" id="inv-u-v">U = 0.720</span></div>
              <input type="range" id="inv-u" min="0.02" max="0.98" step="0.01" value="0.72">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Exponential Rate λ (with 1−p = e⁻^λ)</span><span class="control-val" id="inv-l-v">λ = 1.00</span></div>
              <input type="range" id="inv-l" min="0.40" max="2.50" step="0.10" value="1.00">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m2-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exponential X = −(1/λ)ln(1−U)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m2-exp">1.273</span>
                <span class="m-sub">Slide 199 Continuous Inverse</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Geometric Ceiling ⌈X⌉</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m2-geom">2</span>
                <span class="m-sub" id="ch5m2-p">Slide 200: p = 1 − e⁻^λ = 0.632</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Poisson Threshold e⁻^λ</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m2-pois">0.3679</span>
                <span class="m-sub">Slide 201: U₁·...·Uₖ ≥ e⁻^λ</span>
              </div>
            </div>
          </div>
        `;

        const su = container.querySelector("#inv-u");
        const sl = container.querySelector("#inv-l");
        const svg = container.querySelector("#ch5m2-svg");

        function update() {
          const u = parseFloat(su.value);
          const lam = parseFloat(sl.value);
          const xExp = -Math.log(1 - u) / lam;
          const xGeom = Math.ceil(xExp);
          const pGeom = 1 - Math.exp(-lam);

          container.querySelector("#inv-u-v").textContent = `U = ${u.toFixed(2)}`;
          container.querySelector("#inv-l-v").textContent = `λ = ${lam.toFixed(2)}`;
          container.querySelector("#ch5m2-exp").textContent = xExp.toFixed(3);
          container.querySelector("#ch5m2-geom").textContent = `${xGeom}`;
          container.querySelector("#ch5m2-p").textContent =
            `Slide 200: p = 1 − e⁻^λ = ${pGeom.toFixed(3)}`;
          container.querySelector("#ch5m2-pois").textContent = Math.exp(-lam).toFixed(4);

          const maxX = 5.0;
          const xMap = (x) => 75 + (Math.min(maxX, x) / maxX) * 565;
          const yMap = (y) => 205 - y * 165;

          let expPath = "";
          for (let x = 0; x <= maxX; x += 0.05) {
            const y = 1 - Math.exp(-lam * x);
            expPath += (x === 0 ? "M" : "L") + `${xMap(x).toFixed(1)},${yMap(y).toFixed(1)} `;
          }

          // Step function for Geometric CDF F(k) = 1 - e^{-lam * k}
          let stepBoxes = "";
          for (let k = 1; k <= 5; k++) {
            const fPrev = 1 - Math.exp(-lam * (k - 1));
            const fCurr = 1 - Math.exp(-lam * k);
            stepBoxes += `
              <line x1="${xMap(k - 1)}" y1="${yMap(fPrev)}" x2="${xMap(k)}" y2="${yMap(fPrev)}" stroke="rgba(251,191,36,0.65)" stroke-width="2" stroke-dasharray="4 3"/>
              <line x1="${xMap(k)}" y1="${yMap(fPrev)}" x2="${xMap(k)}" y2="${yMap(fCurr)}" stroke="rgba(251,191,36,0.65)" stroke-width="2" stroke-dasharray="4 3"/>
              <circle cx="${xMap(k)}" cy="${yMap(fCurr)}" r="3.5" fill="#fbbf24"/>
            `;
          }

          const ux = xMap(xExp);
          const uy = yMap(u);
          const gx = xMap(Math.min(maxX, xGeom));

          svg.innerHTML = `
            <text x="80" y="24" fill="#38bdf8" font-size="12" font-weight="700">─── Continuous CDF F(x) = 1 − e⁻^λx</text>
            <text x="355" y="24" fill="#fbbf24" font-size="12" font-weight="700">- - - Discrete Geometric Step CDF (Ceiling ⌈X⌉)</text>

            <line x1="75" y1="205" x2="645" y2="205" stroke="#475569" stroke-width="1.5"/>
            <line x1="75" y1="35" x2="75" y2="205" stroke="#475569" stroke-width="1.5"/>
            <line x1="75" y1="${yMap(1)}" x2="645" y2="${yMap(1)}" stroke="rgba(148,163,184,0.25)" stroke-dasharray="4 4"/>
            <text x="65" y="${yMap(1) + 4}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10.5" text-anchor="end">1.0</text>
            <text x="65" y="208" fill="#94a3b8" font-family="JetBrains Mono" font-size="10.5" text-anchor="end">0.0</text>

            ${[0, 1, 2, 3, 4, 5]
              .map(
                (k) => `
              <line x1="${xMap(k)}" y1="205" x2="${xMap(k)}" y2="211" stroke="#64748b"/>
              <text x="${xMap(k)}" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">${k}</text>
            `
              )
              .join("")}

            ${stepBoxes}
            <path d="${expPath}" fill="none" stroke="#38bdf8" stroke-width="3"/>

            <!-- Horizontal & Vertical Inversion Arrows -->
            <line x1="75" y1="${uy}" x2="${ux}" y2="${uy}" stroke="#34d399" stroke-width="2.2" stroke-dasharray="5 3"/>
            <line x1="${ux}" y1="${uy}" x2="${ux}" y2="205" stroke="#34d399" stroke-width="2.2" stroke-dasharray="5 3"/>
            <circle cx="75" cy="${uy}" r="5.5" fill="#34d399"/>
            <circle cx="${ux}" cy="${uy}" r="6.5" fill="#34d399" stroke="#070b14" stroke-width="2"/>
            <circle cx="${ux}" cy="205" r="5.5" fill="#38bdf8"/>

            <!-- Ceiling Bracket to Geometric Integer -->
            <line x1="${ux}" y1="205" x2="${gx}" y2="205" stroke="#fbbf24" stroke-width="4"/>
            <circle cx="${gx}" cy="205" r="6" fill="#fbbf24" stroke="#070b14" stroke-width="1.5"/>

            <text x="82" y="${uy - 7}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700">U = ${u.toFixed(2)}</text>
            <text x="${ux}" y="195" fill="#38bdf8" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">X=${xExp.toFixed(2)}</text>
          `;
        }

        su.addEventListener("input", update);
        sl.addEventListener("input", update);
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.3: Acceptance-Rejection Method (Slides 202–203)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m3",
      num: "5.3",
      title: "Acceptance–Rejection Method: M(T) × U ≤ f(T)",
      slides: "Slides 202–203 / 463",
      section: "5.1 Special Methods: Rejection Sampling",
      theoryTitle: "Sampling Under an Envelope Function M(x) ≥ f(x) on [a, b]",
      theoryLead:
        "When a density f(x) on [a, b] has no closed-form inverse CDF F⁻¹, we bound it above by a majorizing envelope M(x) ≥ f(x) and define proposal density m(x) = M(x) / ∫ₐᵇ M(x)dx. Generating T ~ m(x) and U ~ U[0, 1] independently, we accept X = T if M(T)·U ≤ f(T) (landing below the curve f) and reject otherwise!",
      formulaLabel: "Slides 202–203 Rejection Algorithm & Bayes Correctness Proof",
      formulaTex:
        "m(x) = \\frac{M(x)}{\\int_a^b M(x)\\,dx}, \\quad \\text{Accept } X=T \\text{ if } M(T)U \\le f(T), \\quad P(\\text{accept}) = \\frac{1}{\\int_a^b M(t)\\,dt}",
      keyPoints: [
        "Slide 202 3-Step Algorithm: (1) Generate candidate T with density m(x); (2) Generate U ~ U[0, 1] independent of T; (3) If M(T) × U ≤ f(T), accept X = T; otherwise reject T and repeat Step 1.",
        "Slide 203 Figure 3.15 Geometric Interpretation: At horizontal coordinate T, the vertical height M(T)·U is uniformly distributed on [0, M(T)]. Accepting iff M(T)·U ≤ f(T) samples uniformly from the region under f(x)!",
        "Slide 203 Conditional Probability Proof: P(accept | T = x) = f(x)/M(x), so P(x ≤ T ≤ x+dx | accept) = [(f(x)/M(x)) m(x) dx] / ∫ₐᵇ (f(t)/M(t)) m(t) dt = f(x) dx.",
        "Efficiency Role of M(x): Since P(accept) = 1 / ∫ₐᵇ M(t) dt, a tighter envelope M(x) closer to max f(x) wastes fewer rejected draws!"
      ],
      exampleTitle: "Interactive Figure 3.15 Rejection Sampling Dartboard (Slides 202–203)",
      exampleText:
        "Scrub the constant envelope ceiling M ≥ max f(x) on [0, 1] (for Beta(2, 3) density f(x) = 12x(1−x)² with peak 16/9 ≈ 1.78) and throw 300 Monte Carlo darts to see accepted (emerald) vs. rejected (rose) proposals!",
      labTitle: "Acceptance–Rejection Method Visualizer (Figure 3.15)",
      labSubtitle: "Slides 202–203: Accepting Proposals Where Vertical Height M(T)·U ≤ f(T)",
      liveCalc(container) {
        const sm = container.querySelector("#rej-m");
        if (!sm) return [];
        const M = parseFloat(sm.value);
        if (!isFinite(M) || M <= 0) return [];
        const theoPct = (1 / M) * 100;
        const accEl = container.querySelector("#ch5m3-acc");
        const accTxt = accEl ? accEl.textContent.replace(/%/g, "\\%") : "";

        return [
          {
            label: "Majorizing envelope condition on [0, 1] (Slides 202–203)",
            tex: String.raw`M(x) = M \ge \max_{x \in [0,1]} f(x) = \frac{16}{9} \approx 1.778 \quad (M = ${M.toFixed(2)})`
          },
          {
            label: "Acceptance criterion (landing under Beta(2,3) density)",
            tex: String.raw`\text{Accept } X = T \iff M \cdot U \le f(T) = 12T(1-T)^2`
          },
          {
            label: "Theoretical acceptance rate (efficiency)",
            tex: String.raw`P(\text{accept}) = \frac{1}{\int_0^1 M(x)\,dx} = \frac{1}{M} = \frac{1}{${M.toFixed(2)}} = ${theoPct.toFixed(1)}\%`
          },
          {
            label: "Empirical acceptance in current batch",
            tex: String.raw`\frac{N_{\text{accepted}}}{N_{\text{total}}} = ${accTxt || (theoPct.toFixed(1) + "\\%")}`
          }
        ];
      },
      renderLab(container) {
        let darts = [];
        // Beta(2, 3) on [0, 1]: f(x) = 12 x (1-x)^2, max at x = 1/3 is 12*(1/3)*(4/9) = 16/9 = 1.778
        const f = (x) => 12 * x * (1 - x) * (1 - x);

        function generateDarts(n) {
          darts = [];
          for (let i = 0; i < n; i++) {
            darts.push({ t: Math.random(), u: Math.random() });
          }
        }
        generateDarts(300);

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Envelope Ceiling M ≥ max f(x) = 1.78</span><span class="control-val" id="rej-m-v">M = 1.85</span></div>
              <input type="range" id="rej-m" min="1.78" max="3.20" step="0.02" value="1.85">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Monte Carlo Proposals</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="rej-throw">🎯 Throw 300 New Proposals (T, U)</button>
                <button class="btn-action" id="rej-tight">⚡ Optimal Tight Envelope (M = 1.78)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m3-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Theoretical P(accept) = 1 / M</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m3-theo">54.1%</span>
                <span class="m-sub" id="ch5m3-int">1 / ∫₀¹ M dx = 1 / 1.85</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Empirical Accepted (M·U ≤ f(T))</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m3-acc">162 / 300 (54.0%)</span>
                <span class="m-sub">Green dots under density f(x)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Rejected Proposals (M·U &gt; f(T))</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch5m3-rej">138 / 300 (46.0%)</span>
                <span class="m-sub">Discarded &amp; resampled in Step 1</span>
              </div>
            </div>
          </div>
        `;

        const sm = container.querySelector("#rej-m");
        const svg = container.querySelector("#ch5m3-svg");

        function update() {
          const M = parseFloat(sm.value);
          container.querySelector("#rej-m-v").textContent = `M = ${M.toFixed(2)}`;

          const xMap = (x) => 75 + x * 560;
          const yMap = (y) => 205 - (y / 3.4) * 165;

          let fPath = `M ${xMap(0)},${yMap(0)} `;
          for (let x = 0; x <= 1.001; x += 0.015) {
            fPath += `L ${xMap(x).toFixed(1)},${yMap(f(x)).toFixed(1)} `;
          }
          const fArea = fPath + `L ${xMap(1)},${yMap(0)} Z`;

          let accCount = 0;
          let dotsHtml = "";
          darts.forEach((d) => {
            const yVal = M * d.u;
            const acc = yVal <= f(d.t);
            if (acc) accCount++;
            dotsHtml += `<circle cx="${xMap(d.t).toFixed(1)}" cy="${yMap(yVal).toFixed(1)}" r="${acc ? 3.2 : 2.6}"
              fill="${acc ? "#34d399" : "#fb7185"}" fill-opacity="${acc ? 0.9 : 0.65}"/>`;
          });

          const rejCount = darts.length - accCount;
          container.querySelector("#ch5m3-theo").textContent = `${((1 / M) * 100).toFixed(1)}%`;
          container.querySelector("#ch5m3-int").textContent = `1 / ∫₀¹ M dx = 1 / ${M.toFixed(2)}`;
          container.querySelector("#ch5m3-acc").textContent =
            `${accCount} / ${darts.length} (${((accCount / darts.length) * 100).toFixed(1)}%)`;
          container.querySelector("#ch5m3-rej").textContent =
            `${rejCount} / ${darts.length} (${((rejCount / darts.length) * 100).toFixed(1)}%)`;

          // Highlight one illustrative vertical slice at T = 0.52 like Figure 3.15
          const tDemo = 0.52;
          const tx = xMap(tDemo);
          const fy = yMap(f(tDemo));
          const my = yMap(M);

          svg.innerHTML = `
            <text x="355" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 203 Figure 3.15: Rejection Method Envelope M vs. Target Density f(x) on [a, b]
            </text>

            <!-- Envelope Box [a,b] x [0, M] -->
            <rect x="${xMap(0)}" y="${my}" width="560" height="${205 - my}"
              fill="rgba(251,113,133,0.08)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4"/>
            <text x="${xMap(0.98)}" y="${my - 6}" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="end">
              Envelope M = ${M.toFixed(2)}
            </text>

            <!-- Shaded Target Density f(x) -->
            <path d="${fArea}" fill="rgba(56,189,248,0.16)"/>
            <path d="${fPath}" fill="none" stroke="#38bdf8" stroke-width="3"/>

            <!-- Monte Carlo Darts -->
            ${dotsHtml}

            <!-- Figure 3.15 Vertical Accept/Reject Line at T -->
            <line x1="${tx}" y1="${my}" x2="${tx}" y2="${fy}" stroke="#fb7185" stroke-width="3"/>
            <line x1="${tx}" y1="${fy}" x2="${tx}" y2="205" stroke="#34d399" stroke-width="3"/>
            <text x="${tx - 6}" y="${(my + fy) / 2 + 4}" fill="#fb7185" font-family="JetBrains Mono" font-size="10" font-weight="800" text-anchor="end">reject</text>
            <text x="${tx - 6}" y="${(fy + 205) / 2 + 4}" fill="#34d399" font-family="JetBrains Mono" font-size="10" font-weight="800" text-anchor="end">accept</text>
            <text x="${tx}" y="222" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">T</text>

            <line x1="75" y1="205" x2="640" y2="205" stroke="#475569" stroke-width="1.5"/>
            <text x="75" y="222" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">a = 0</text>
            <text x="635" y="222" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">b = 1</text>
          `;
        }

        sm.addEventListener("input", update);
        container.querySelector("#rej-throw").addEventListener("click", () => {
          generateDarts(300);
          update();
        });
        container.querySelector("#rej-tight").addEventListener("click", () => {
          sm.value = 1.78;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.4: Generating Random Vectors & Copulas (Slides 204–207)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m4",
      num: "5.4",
      title: "Generating Random Vectors via Conditional CDFs & Copula Example",
      slides: "Slides 204–207 / 463",
      section: "5.1 Random Vectors & R Functions",
      theoryTitle: "Sequential Conditional Inversion & Slide 205 Copula Simulation",
      theoryLead:
        "To generate a random vector (X₁, ..., Xₙ) from a joint CDF F_{X₁,...,Xₙ}, we generate X₁ from its marginal F_{X₁}, then X₂ from conditional CDF F_{X₂|X₁}, X₃ from F_{X₃|X₁,X₂}, and so on! Slides 205–206 apply this to the bivariate copula C(u,v) = uv / (u + v − uv).",
      formulaLabel: "Slide 205 Copula Conditional CDF & Inverse Transform",
      formulaTex:
        "C(u,v) = \\frac{uv}{u+v-uv} \\implies C_{V|U}(v|u) = \\left(\\frac{v}{u+v-uv}\\right)^2, \\quad V = C_{V|U}^{-1}(T|U) = \\frac{U\\sqrt{T}}{1 - (1-U)\\sqrt{T}}",
      keyPoints: [
        "Slide 204 General Vector Algorithm: Step 1: Generate X₁ ~ F_{X₁}; Step 2: Generate X₂ ~ F_{X₂|X₁}; ... Step n: Generate Xₙ ~ F_{Xₙ|X₁,...,Xₙ₋₁}.",
        "Slide 205 Copula Derivation: Differentiating C(u,v) = uv/(u+v−uv) w.r.t. u gives C_{V|U}(v|u) = ∂C/∂u = (v/(u+v−uv))². Solving C_{V|U}(v|u) = t for v yields v = u√t / (1 − (1−u)√t).",
        "Slide 206 R Script & Scatter Plot: `u<-runif(500); t<-runif(500); v<-u*sqrt(t)/(1-(1-u)*sqrt(t)); plot(u,v)` produces strong lower-tail dependence near (0, 0)!",
        "Slide 207 Built-in R Distribution Suite: `pnorm(1.96) = 0.9750021` (CDF), `dbinom(5,50,0.6) = 2.04e-13` (PMF), `qt(0.05,67,lower.tail=F) = 1.667916` (Quantile), `rbeta(5,2,7)` (Random sample)."
      ],
      exampleTitle: "Interactive Slide 206 Copula Cloud (n = 500) & Conditional Quantile Explorer",
      exampleText:
        "Inspect the 500 simulated pairs (U, V) from Slide 206's R script and scrub U and T ∈ (0, 1) to see how V = U√T / (1 − (1−U)√T) is computed!",
      labTitle: "Bivariate Copula Vector Generator (Slides 205–206)",
      labSubtitle: "R Script: v <- u*sqrt(t) / (1 - (1-u)*sqrt(t)) for C(u,v) = uv/(u+v−uv)",
      liveCalc(container) {
        const su = container.querySelector("#cop-u");
        const st = container.querySelector("#cop-t");
        if (!su || !st) return [];
        const u0 = parseFloat(su.value);
        const t0 = parseFloat(st.value);
        if (!isFinite(u0) || !isFinite(t0)) return [];
        const rt = Math.sqrt(t0);
        const denom = 1 - (1 - u0) * rt;
        const v0 = denom > 0 ? (u0 * rt) / denom : 0;
        const cDenom = u0 + v0 - u0 * v0;
        const cVal = cDenom > 0 ? (u0 * v0) / cDenom : 0;
        const corEl = container.querySelector("#ch5m4-cor");
        const cor = corEl ? corEl.textContent : "0.48";

        return [
          {
            label: "Slide 205 Bivariate copula CDF",
            tex: String.raw`C(u, v) = \frac{uv}{u + v - uv} = \frac{${u0.toFixed(2)}\cdot ${v0.toFixed(3)}}{${u0.toFixed(2)} + ${v0.toFixed(3)} - ${u0.toFixed(2)}\cdot ${v0.toFixed(3)}} = ${cVal.toFixed(4)}`
          },
          {
            label: "Conditional CDF & auxiliary draw T ~ U(0,1)",
            tex: String.raw`C_{V|U}(v \mid u) = \frac{\partial C}{\partial u} = \left(\frac{v}{u + v - uv}\right)^2 = T = ${t0.toFixed(2)}`
          },
          {
            label: "Inverted formula for V (Slide 206 R script)",
            tex: String.raw`V = \frac{U\sqrt{T}}{1 - (1 - U)\sqrt{T}} = \frac{${u0.toFixed(2)}\sqrt{${t0.toFixed(2)}}}{1 - (1 - ${u0.toFixed(2)})\sqrt{${t0.toFixed(2)}}} = ${v0.toFixed(4)}`
          },
          {
            label: "Sample correlation of the 500 simulated pairs",
            tex: String.raw`r(U, V) = ${cor} \quad (\text{strong lower-tail dependence})`
          }
        ];
      },
      renderLab(container) {
        let pts = [];
        function simPoints() {
          pts = [];
          for (let i = 0; i < 500; i++) {
            const u = Math.random();
            const t = Math.random();
            const v = (u * Math.sqrt(t)) / (1 - (1 - u) * Math.sqrt(t));
            pts.push({ u, t, v });
          }
        }
        simPoints();

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Highlight Input U ~ U(0,1)</span><span class="control-val" id="cop-u-v">U = 0.35</span></div>
              <input type="range" id="cop-u" min="0.05" max="0.95" step="0.01" value="0.35">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Independent Aux Draw T ~ U(0,1)</span><span class="control-val" id="cop-t-v">T = 0.64</span></div>
              <input type="range" id="cop-t" min="0.05" max="0.95" step="0.01" value="0.64">
            </div>
            <div class="control-group">
              <div class="control-label"><span>R Simulation (` + "`plot(u,v)`" + `)</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="cop-resim">🔄 Regenerate 500 Copula Pairs (Slide 206)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m4-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Transformed V = C⁻¹_{V|U}(T | U)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m4-v">0.583</span>
                <span class="m-sub" id="ch5m4-vsub">U√T / (1 − (1−U)√T)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Copula Value C(U, V)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m4-c">0.279</span>
                <span class="m-sub">UV / (U + V − UV)</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Sample Correlation r(U, V)</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m4-cor">0.48</span>
                <span class="m-sub">Strong lower-left clustering near (0,0)</span>
              </div>
            </div>
          </div>
        `;

        const su = container.querySelector("#cop-u");
        const st = container.querySelector("#cop-t");
        const svg = container.querySelector("#ch5m4-svg");

        function update() {
          const u0 = parseFloat(su.value);
          const t0 = parseFloat(st.value);
          const rt = Math.sqrt(t0);
          const v0 = (u0 * rt) / (1 - (1 - u0) * rt);
          const cVal = (u0 * v0) / (u0 + v0 - u0 * v0);

          container.querySelector("#cop-u-v").textContent = `U = ${u0.toFixed(2)}`;
          container.querySelector("#cop-t-v").textContent = `T = ${t0.toFixed(2)} (√T = ${rt.toFixed(2)})`;
          container.querySelector("#ch5m4-v").textContent = v0.toFixed(4);
          container.querySelector("#ch5m4-c").textContent = cVal.toFixed(4);

          // Compute empirical correlation of the 500 points
          let muU = 0, muV = 0;
          pts.forEach((p) => {
            muU += p.u;
            muV += p.v;
          });
          muU /= pts.length;
          muV /= pts.length;
          let sUV = 0, sU2 = 0, sV2 = 0;
          pts.forEach((p) => {
            sUV += (p.u - muU) * (p.v - muV);
            sU2 += (p.u - muU) ** 2;
            sV2 += (p.v - muV) ** 2;
          });
          const r = sUV / Math.sqrt(sU2 * sV2);
          container.querySelector("#ch5m4-cor").textContent = r.toFixed(3);

          // Left plot: Slide 206 Scatter Plot (U, V)
          const sxMap = (u) => 55 + u * 245;
          const syMap = (v) => 205 - v * 165;

          const dots = pts
            .map(
              (p) =>
                `<circle cx="${sxMap(p.u).toFixed(1)}" cy="${syMap(p.v).toFixed(1)}" r="2.2" fill="#38bdf8" fill-opacity="0.55"/>`
            )
            .join("");

          // Right plot: Conditional Quantile Curve V = C⁻¹_{V|U}(t | U=u0) as function of t in [0,1]
          const rxMap = (t) => 390 + t * 255;
          const ryMap = (v) => 205 - v * 165;
          let qCurve = "";
          for (let t = 0; t <= 1.001; t += 0.02) {
            const sq = Math.sqrt(t);
            const vv = (u0 * sq) / (1 - (1 - u0) * sq);
            qCurve += (t === 0 ? "M" : "L") + `${rxMap(t).toFixed(1)},${ryMap(vv).toFixed(1)} `;
          }

          svg.innerHTML = `
            <!-- Left Panel: Slide 206 Scatter Plot -->
            <text x="177" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 206 R Plot: 500 Copula Pairs (U, V)
            </text>
            <rect x="55" y="40" width="245" height="165" fill="rgba(15,23,42,0.55)" stroke="#475569" stroke-width="1.2"/>
            ${dots}
            <circle cx="${sxMap(u0)}" cy="${syMap(v0)}" r="6" fill="#34d399" stroke="#070b14" stroke-width="2"/>
            <text x="177" y="225" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">u ∈ (0, 1)</text>
            <text x="42" y="125" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="end">v</text>

            <!-- Right Panel: Conditional Inverse Curve -->
            <text x="518" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Conditional Inverse V = C⁻¹(T | U = ${u0.toFixed(2)})
            </text>
            <rect x="390" y="40" width="255" height="165" fill="rgba(15,23,42,0.55)" stroke="#475569" stroke-width="1.2"/>
            <line x1="390" y1="205" x2="645" y2="40" stroke="rgba(148,163,184,0.25)" stroke-dasharray="4 4"/>
            <path d="${qCurve}" fill="none" stroke="#fbbf24" stroke-width="3"/>
            <line x1="${rxMap(t0)}" y1="205" x2="${rxMap(t0)}" y2="${ryMap(v0)}" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="390" y1="${ryMap(v0)}" x2="${rxMap(t0)}" y2="${ryMap(v0)}" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>
            <circle cx="${rxMap(t0)}" cy="${ryMap(v0)}" r="6" fill="#34d399" stroke="#070b14" stroke-width="2"/>
            <text x="518" y="225" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">Auxiliary T ~ U(0, 1)</text>
          `;
        }

        su.addEventListener("input", update);
        st.addEventListener("input", update);
        container.querySelector("#cop-resim").addEventListener("click", () => {
          simPoints();
          update();
        });
        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.5: Law of Large Numbers & John Kerrich (Slides 208–211)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m5",
      num: "5.5",
      title: "The Law of Large Numbers & John Kerrich's 10,000 Coin Tosses",
      slides: "Slides 208–211 / 463",
      section: "5.2 The Law of Large Numbers",
      theoryTitle: "Convergence in Probability X̄ₙ → μ & Chebyshev's Proof",
      theoryLead:
        "During WWII, South African mathematician John Kerrich tossed a coin 10,000 times while interned as a prisoner of war and observed 5,067 heads (X̄₁₀₀₀₀ = 0.5067). Theorem A (The Law of Large Numbers) proves why the sample mean X̄ₙ = (1/n)∑ Xᵢ of independent variables with mean μ and variance σ² converges in probability to μ as n → ∞!",
      formulaLabel: "Slides 209–210 Law of Large Numbers Proof via Chebyshev's Inequality",
      formulaTex:
        "E(\\bar{X}_n) = \\mu, \\quad \\text{Var}(\\bar{X}_n) = \\frac{\\sigma^2}{n}, \\qquad P(|\\bar{X}_n - \\mu| > \\varepsilon) \\le \\frac{\\text{Var}(\\bar{X}_n)}{\\varepsilon^2} = \\frac{\\sigma^2}{n\\varepsilon^2} \\to 0",
      keyPoints: [
        "Slide 208 & 210 John Kerrich's Coin Experiment: For Bernoulli(1/2), E(Xᵢ) = 1/2 and Var(Xᵢ) = 1/4. At n = 10,000, Var(X̄₁₀₀₀₀) = 0.25 / 10,000 = 2.5 × 10⁻⁵ ⇒ SD(X̄₁₀₀₀₀) = 0.005. Kerrich's 0.5067 is only 1.34 standard deviations above 0.5!",
        "Slide 209 Theorem A Proof: By independence, Var(X̄ₙ) = (1/n²) ∑ Var(Xᵢ) = nσ²/n² = σ²/n. Applying Chebyshev's Inequality bounds P(|X̄ₙ − μ| > ε) ≤ σ²/(nε²) → 0 as n → ∞.",
        "Slide 210 Convergence in Probability: Any sequence {Zₙ} with P(|Zₙ − Z| > ε) → 0 for all ε > 0 as n → ∞ is said to converge in probability to Z.",
        "Slide 211 Estimating Probabilities by Repeated Measurements: p̂ = (# of X₁,...,X_N ∈ A)/N has E(p̂) = p and Var(p̂) = p(1−p)/N."
      ],
      exampleTitle: "Interactive John Kerrich 10,000-Toss Trajectory & ±2σ/√n Funnel",
      exampleText:
        "Scrub the number of coin tosses n up to 10,000 (or simulate a fresh 10,000-toss path!) to watch the running proportion of heads X̄ₙ settle inside the narrowing ±2σ/√n envelope around p = 0.5000.",
      labTitle: "Law of Large Numbers & John Kerrich's 10,000 Tosses Lab",
      labSubtitle: "Slides 208–210: Running Proportion X̄ₙ vs. SD(X̄ₙ) = σ/√n = 0.5/√n",
      liveCalc(container) {
        const sIdx = container.querySelector("#lln-idx");
        if (!sIdx) return [];
        const gridN = [
          1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750,
          1000, 1500, 2000, 3000, 4000, 5000, 6500, 8000, 10000
        ];
        const maxI = parseInt(sIdx.value, 10);
        const n = gridN[maxI] || 10000;
        const xbEl = container.querySelector("#ch5m5-xbar");
        const xbar = xbEl ? parseFloat(xbEl.textContent) : 0.5067;
        const se = 0.5 / Math.sqrt(n);
        const z = Math.abs(xbar - 0.5) / se;
        const vr = 0.25 / n;

        return [
          {
            label: "Theorem A: Expected mean and variance of sample mean",
            tex: String.raw`E(\bar X_n) = \mu = 0.5, \quad \mathrm{Var}(\bar X_n) = \frac{\sigma^2}{n} = \frac{0.25}{${n}} = ${vr < 0.0001 ? vr.toExponential(2) : vr.toFixed(4)}`
          },
          {
            label: "Standard error funnel ±2·SE (narrowing bound)",
            tex: String.raw`\mathrm{SE}(\bar X_n) = \frac{\sigma}{\sqrt{n}} = \frac{0.5}{\sqrt{${n}}} = ${se.toFixed(4)} \implies \pm 2\,\mathrm{SE} = \pm ${(2 * se).toFixed(4)}`
          },
          {
            label: "Normalized deviation of John Kerrich / simulated trial",
            tex: String.raw`Z = \frac{|\bar X_n - \mu|}{\mathrm{SE}(\bar X_n)} = \frac{|${xbar.toFixed(4)} - 0.5|}{${se.toFixed(4)}} = ${z.toFixed(2)}\,\sigma`
          },
          {
            label: "Chebyshev's Law of Large Numbers inequality",
            tex: String.raw`P(|\bar X_n - \mu| > \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2} \xrightarrow{n \to \infty} 0`
          }
        ];
      },
      renderLab(container) {
        // Generate a realistic 10,000-toss sample path on a log-spaced grid + exact endpoints
        const gridN = [
          1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750,
          1000, 1500, 2000, 3000, 4000, 5000, 6500, 8000, 10000
        ];
        // Kerrich's historic trajectory milestones (starting with fluctuations and ending at 5067/10000 = 0.5067)
        const kerrichPath = [
          0.0, 0.5, 0.667, 0.6, 0.5, 0.4, 0.467, 0.5, 0.567, 0.52, 0.493, 0.44,
          0.48, 0.505, 0.49, 0.512, 0.509, 0.526, 0.517, 0.513, 0.508, 0.506,
          0.507, 0.5065, 0.5069, 0.5067
        ];
        let simPath = [...kerrichPath];
        let isKerrich = true;

        function generateFreshPath() {
          isKerrich = false;
          simPath = [];
          let heads = 0;
          let prevN = 0;
          for (let i = 0; i < gridN.length; i++) {
            const targetN = gridN[i];
            for (let k = prevN + 1; k <= targetN; k++) {
              if (Math.random() < 0.5) heads++;
            }
            simPath.push(heads / targetN);
            prevN = targetN;
          }
        }

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Scrub Toss Count (n)</span><span class="control-val" id="lln-n-v">n = 10,000 (Kerrich Final)</span></div>
              <input type="range" id="lln-idx" min="3" max="${gridN.length - 1}" step="1" value="${gridN.length - 1}">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Experiment Mode</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="lln-kerrich">🪙 John Kerrich's WWII Data (5067 / 10000)</button>
                <button class="btn-action" id="lln-new">🎲 Simulate New 10,000-Toss Run</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m5-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Sample Proportion X̄ₙ</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m5-xbar">0.5067</span>
                <span class="m-sub" id="ch5m5-heads">5,067 heads in 10,000 tosses</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Standard Error √Var(X̄ₙ)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m5-se">0.0050</span>
                <span class="m-sub" id="ch5m5-var">Var(X̄ₙ) = 0.25 / n = 2.5×10⁻⁵</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Normalized Deviation |X̄ₙ−0.5|/SE</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m5-z">1.34 σ</span>
                <span class="m-sub">Slide 210: Consistent with μ = 0.5!</span>
              </div>
            </div>
          </div>
        `;

        const sIdx = container.querySelector("#lln-idx");
        const svg = container.querySelector("#ch5m5-svg");

        function update() {
          const maxI = parseInt(sIdx.value, 10);
          const nCurr = gridN[maxI];
          const xbar = simPath[maxI];
          const se = 0.5 / Math.sqrt(nCurr);
          const z = Math.abs(xbar - 0.5) / se;

          container.querySelector("#lln-n-v").textContent =
            `n = ${nCurr.toLocaleString()} (${isKerrich ? "Kerrich" : "Simulated"})`;
          container.querySelector("#ch5m5-xbar").textContent = xbar.toFixed(4);
          container.querySelector("#ch5m5-heads").textContent =
            `≈ ${Math.round(xbar * nCurr).toLocaleString()} heads in ${nCurr.toLocaleString()} tosses`;
          container.querySelector("#ch5m5-se").textContent = se.toFixed(4);
          container.querySelector("#ch5m5-var").textContent =
            `Var(X̄ₙ) = 0.25 / ${nCurr} = ${(0.25 / nCurr).toExponential(2)}`;
          container.querySelector("#ch5m5-z").textContent = `${z.toFixed(2)} σ`;

          // Log-scale horizontal axis from n=1 to n=10,000
          const xMap = (n) => 70 + (Math.log10(n) / 4) * 575;
          const yMap = (p) => 122 - (p - 0.5) * 340; // [0.25, 0.75] mapped cleanly

          let envTop = "";
          let envBot = "";
          for (let i = 1; i < gridN.length; i++) {
            const n = gridN[i];
            const s = 0.5 / Math.sqrt(n);
            const pHi = Math.min(0.74, 0.5 + 2 * s);
            const pLo = Math.max(0.26, 0.5 - 2 * s);
            envTop += (i === 1 ? "M" : "L") + `${xMap(n).toFixed(1)},${yMap(pHi).toFixed(1)} `;
            envBot = `${xMap(n).toFixed(1)},${yMap(pLo).toFixed(1)} ` + envBot;
          }

          let pathStr = "";
          for (let i = 0; i <= maxI; i++) {
            const pClamped = Math.max(0.26, Math.min(0.74, simPath[i]));
            pathStr += (i === 0 ? "M" : "L") + `${xMap(gridN[i]).toFixed(1)},${yMap(pClamped).toFixed(1)} `;
          }

          const cx = xMap(nCurr);
          const cy = yMap(Math.max(0.26, Math.min(0.74, xbar)));

          svg.innerHTML = `
            <text x="80" y="22" fill="#38bdf8" font-size="12" font-weight="700">─── Running Proportion X̄ₙ</text>
            <text x="295" y="22" fill="#34d399" font-size="12" font-weight="700">- - - True Mean μ = 0.50</text>
            <text x="480" y="22" fill="#fbbf24" font-size="12" font-weight="700">▒ ±2√Var(X̄ₙ) Funnel</text>

            <!-- ±2 SE Shaded Funnel -->
            <path d="${envTop} L ${envBot} Z" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.45)" stroke-width="1.5" stroke-dasharray="4 3"/>

            <!-- True Mean Line p = 0.5 -->
            <line x1="70" y1="${yMap(0.5)}" x2="645" y2="${yMap(0.5)}" stroke="#34d399" stroke-width="2" stroke-dasharray="6 4"/>
            <text x="62" y="${yMap(0.5) + 4}" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="end">0.50</text>
            <text x="62" y="${yMap(0.7) + 4}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10.5" text-anchor="end">0.70</text>
            <text x="62" y="${yMap(0.3) + 4}" fill="#94a3b8" font-family="JetBrains Mono" font-size="10.5" text-anchor="end">0.30</text>

            <!-- Log-10 Axis Ticks -->
            <line x1="70" y1="205" x2="645" y2="205" stroke="#475569" stroke-width="1.5"/>
            ${[1, 10, 100, 1000, 10000]
              .map(
                (n) => `
              <line x1="${xMap(n)}" y1="205" x2="${xMap(n)}" y2="211" stroke="#64748b"/>
              <text x="${xMap(n)}" y="225" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">n=${n.toLocaleString()}</text>
            `
              )
              .join("")}

            <!-- Trajectory -->
            <path d="${pathStr}" fill="none" stroke="#38bdf8" stroke-width="2.8"/>
            <circle cx="${cx}" cy="${cy}" r="6.5" fill="#38bdf8" stroke="#070b14" stroke-width="2"/>
            <text x="${Math.min(610, Math.max(105, cx))}" y="${cy - 12}" fill="#f8fafc" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">
              X̄_${nCurr} = ${xbar.toFixed(4)}
            </text>
          `;
        }

        sIdx.addEventListener("input", update);
        container.querySelector("#lln-kerrich").addEventListener("click", () => {
          isKerrich = true;
          simPath = [...kerrichPath];
          sIdx.value = gridN.length - 1;
          update();
        });
        container.querySelector("#lln-new").addEventListener("click", () => {
          generateFreshPath();
          sIdx.value = gridN.length - 1;
          update();
        });

        update();
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.6: Monte Carlo Studies — Supercomputer, Software Bugs & Integration (Slides 212–220)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m6",
      num: "5.6",
      title: "Monte Carlo Case Studies: Supercomputer, Software Bugs & Integration",
      slides: "Slides 212–220 / 463",
      section: "5.2 Monte Carlo Forecasting & Integration",
      theoryTitle: "Solving Analytically Intractable Systems via N Monte Carlo Runs",
      theoryLead:
        "When a random variable T is a compound random sum or multi-day stochastic process whose exact distribution is analytically intractable, the Law of Large Numbers lets us estimate probabilities p̂, means X̄_N, variances S_N², and definite integrals Î(f) by simulating N independent runs!",
      formulaLabel: "Slides 213, 218 & 220: Compound Supercomputer Sum, Bug Process & MC Integral",
      formulaTex:
        "T = \\sum_{i=1}^X \\sum_{j=1}^{Y_i} T_{i,j}, \\qquad \\lambda_t = \\min\\{X_{t-1},X_{t-2},X_{t-3}\\}, \\qquad \\hat{I}(f) = \\frac{1}{n}\\sum_{i=1}^n f(X_i)",
      keyPoints: [
        "Slides 212–216 Shared Supercomputer: C = 250 subscribers, each active daily w.p. p = 0.3 ⇒ X ~ Bin(250, 0.3). Each active user sends Yᵢ ~ Geom(q = 0.15) tasks; each task takes T_{i,j} ~ Gamma(α = 10, λ = 3) minutes. Estimate P(T ≤ 1440 min), E(T) ≈ 1667 min, and SD(T) via S_n² = (1/(N−1)) ∑ (Tₖ − T̄)².",
        "Slides 217–219 New Software Release Forecasting: Daily bugs X_t ~ Poisson(λ_t) with λ_t = min{X_{t-1}, X_{t-2}, X_{t-3}}, starting from last3 = (28, 22, 18) (68 errors). Simulate N = 1,000 runs until X_t = 0 to estimate E(time), P(time > 21 days), and E(total errors)!",
        "Slide 220 Monte Carlo Integration: Estimate I(f) = ∫₀¹ f(x) dx by Î(f) = (1/n) ∑_{i=1}^n f(Xᵢ) with Xᵢ ~ U[0, 1].",
        "Slide 220 Normal Integral Example: P(0 ≤ Z ≤ 1) = ∫₀¹ (1/√2π) e⁻ˣ²/² dx = 0.3413; with n = 1,000 uniform draws, Slide 220 obtains Î(f) = 0.3417."
      ],
      exampleTitle: "Interactive 3-in-1 Monte Carlo Case Study Simulator (Slides 212–220)",
      exampleText:
        "Switch between all three R simulation studies from Slides 212–220 — (1) Shared Supercomputer (24h = 1440 min limit), (2) Software Release Bug Extinction (starting at 28, 22, 18), and (3) Monte Carlo Integration of N(0, 1) on [0, 1]!",
      labTitle: "Monte Carlo Simulation & Forecasting Workbench",
      labSubtitle: "Slides 212–220: Live Execution of the Course R Scripts",
      renderLab(container) {
        let mode = "super"; // "super" | "bugs" | "integ"

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Select Slide Case Study</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="mc-b-super">🖥️ Supercomputer (Slides 212–216)</button>
                <button class="btn-action" id="mc-b-bugs">🐞 Software Release (Slides 218–219)</button>
                <button class="btn-action" id="mc-b-integ">∫ MC Integration (Slide 220)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label"><span>Re-Run Monte Carlo Experiment</span></div>
              <div class="btn-row">
                <button class="btn-action" id="mc-rerun">⚡ Execute New Monte Carlo Batch</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m6-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label" id="ch5m6-l1">Metric 1</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m6-v1">—</span>
                <span class="m-sub" id="ch5m6-s1">—</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch5m6-l2">Metric 2</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m6-v2">—</span>
                <span class="m-sub" id="ch5m6-s2">—</span>
              </div>
              <div class="metric-box">
                <span class="m-label" id="ch5m6-l3">Metric 3</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m6-v3">—</span>
                <span class="m-sub" id="ch5m6-s3">—</span>
              </div>
            </div>
          </div>
        `;

        const svg = container.querySelector("#ch5m6-svg");
        const bSuper = container.querySelector("#mc-b-super");
        const bBugs = container.querySelector("#mc-b-bugs");
        const bInteg = container.querySelector("#mc-b-integ");

        function setTab(newMode) {
          mode = newMode;
          bSuper.classList.toggle("primary", mode === "super");
          bBugs.classList.toggle("primary", mode === "bugs");
          bInteg.classList.toggle("primary", mode === "integ");
          runSim();
        }

        function runSim() {
          if (mode === "super") {
            // Slide 214-216: C=250, p=0.3, q=0.15, alpha=10, lambda=3
            const N = 600;
            const times = [];
            let under1440 = 0;
            let sumT = 0;
            for (let k = 0; k < N; k++) {
              // x ~ Bin(250, 0.3)
              let x = 0;
              for (let i = 0; i < 250; i++) if (Math.random() < 0.3) x++;
              // y_i ~ Geom(0.15)
              let totalTasks = 0;
              const log1q = Math.log(1 - 0.15);
              for (let i = 0; i < x; i++) {
                totalTasks += Math.ceil(Math.log(1 - Math.random()) / log1q);
              }
              // True compound sum of totalTasks independent Gamma(10, 3) variables:
              // By CLT/exact Gamma additivity, sum of M Gamma(10,3) is Gamma(10*M, 3)
              // with mean 10*M/3 and variance 10*M/9
              const meanG = (10 * totalTasks) / 3;
              const sdG = Math.sqrt((10 * totalTasks) / 9);
              const z =
                Math.sqrt(-2 * Math.log(Math.max(1e-9, Math.random()))) *
                Math.cos(2 * Math.PI * Math.random());
              const tDay = Math.max(0, meanG + sdG * z);
              times.push(tDay);
              sumT += tDay;
              if (tDay <= 1440) under1440++;
            }
            const meanT = sumT / N;
            let s2 = 0;
            times.forEach((t) => (s2 += (t - meanT) ** 2));
            const sdT = Math.sqrt(s2 / (N - 1));
            const probEst = under1440 / N;

            container.querySelector("#ch5m6-l1").textContent = "Est. P(T ≤ 24h = 1440m)";
            container.querySelector("#ch5m6-v1").textContent = probEst.toFixed(3);
            container.querySelector("#ch5m6-s1").textContent = `${under1440} / ${N} days finished ≤ 1440 min`;

            container.querySelector("#ch5m6-l2").textContent = "Mean Daily Time E(T)";
            container.querySelector("#ch5m6-v2").textContent = `${meanT.toFixed(0)} min`;
            container.querySelector("#ch5m6-s2").textContent = "Exact E[X]·E[Y]·E[T_{i,j}] = 75 × 6.67 × 3.33 = 1667m";

            container.querySelector("#ch5m6-l3").textContent = "Sample SD S_n (Slide 215)";
            container.querySelector("#ch5m6-v3").textContent = `${sdT.toFixed(0)} min`;
            container.querySelector("#ch5m6-s3").textContent = "Slide 216: stdev.time = sd(total.time)";

            // Histogram of daily total times [800, 2600]
            const bins = 24;
            const minV = 800, maxV = 2600;
            const counts = new Array(bins).fill(0);
            times.forEach((t) => {
              const b = Math.floor(((t - minV) / (maxV - minV)) * bins);
              if (b >= 0 && b < bins) counts[b]++;
            });
            const maxC = Math.max(...counts, 1);
            const xMap = (v) => 65 + ((v - minV) / (maxV - minV)) * 575;
            const threshX = xMap(1440);

            let bars = "";
            counts.forEach((c, b) => {
              const vMid = minV + ((b + 0.5) / bins) * (maxV - minV);
              const bx = 65 + (b / bins) * 575;
              const bw = 575 / bins - 2;
              const bh = (c / maxC) * 145;
              const ok = vMid <= 1440;
              bars += `<rect x="${bx.toFixed(1)}" y="${205 - bh}" width="${bw.toFixed(1)}" height="${bh}" rx="2"
                fill="${ok ? "rgba(52,211,153,0.8)" : "rgba(56,189,248,0.55)"}"/>`;
            });

            svg.innerHTML = `
              <text x="350" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slides 212–216 Shared Supercomputer: Daily Requested Time T (Green ≤ 1440 min = 24h)
              </text>
              <line x1="65" y1="205" x2="640" y2="205" stroke="#475569" stroke-width="1.5"/>
              ${bars}
              <line x1="${threshX.toFixed(1)}" y1="36" x2="${threshX.toFixed(1)}" y2="205" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="5 3"/>
              <text x="${threshX - 6}" y="52" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="end">24h = 1440 min</text>
              <text x="65" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">800m</text>
              <text x="${xMap(1667).toFixed(1)}" y="224" fill="#38bdf8" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">Mean ≈ 1667m</text>
              <text x="640" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">2600m</text>
            `;
          } else if (mode === "bugs") {
            // Slides 218-219: N=500 runs of Software Release Bug Process starting from (28, 22, 18)
            const N = 400;
            let sumTime = 0, over21 = 0, sumErr = 0;
            const sampleTrajectories = [];

            for (let k = 0; k < N; k++) {
              let last3 = [28, 22, 18];
              let de = 68;
              let t = 0;
              let x = 18;
              const traj = [28, 22, 18];
              while (x > 0 && t < 60) {
                const lam = Math.min(last3[0], last3[1], last3[2]);
                // Generate Poisson(lam) via Slide 219 multiplication method
                let u = Math.random();
                x = 0;
                const target = Math.exp(-lam);
                while (u >= target) {
                  u *= Math.random();
                  x++;
                }
                t++;
                de += x;
                last3 = [last3[1], last3[2], x];
                if (k < 12) traj.push(x);
              }
              const days = t - 1;
              sumTime += days;
              if (days > 21) over21++;
              sumErr += de;
              if (k < 12) sampleTrajectories.push(traj);
            }

            container.querySelector("#ch5m6-l1").textContent = "Mean Time Until 0 Bugs";
            container.querySelector("#ch5m6-v1").textContent = `${(sumTime / N).toFixed(1)} days`;
            container.querySelector("#ch5m6-s1").textContent = "Slide 219: mean(time)";

            container.querySelector("#ch5m6-l2").textContent = "P(Time > 21 Days)";
            container.querySelector("#ch5m6-v2").textContent = (over21 / N).toFixed(3);
            container.querySelector("#ch5m6-s2").textContent = "Slide 219: mean(time > 21)";

            container.querySelector("#ch5m6-l3").textContent = "Mean Total Bugs Found";
            container.querySelector("#ch5m6-v3").textContent = `${(sumErr / N).toFixed(0)} bugs`;
            container.querySelector("#ch5m6-s3").textContent = "Slide 219: mean(nerrors) (incl. first 68)";

            const xMap = (d) => 65 + (d / 28) * 575;
            const yMap = (e) => 205 - (Math.min(35, e) / 35) * 160;
            const colors = ["#38bdf8", "#34d399", "#fbbf24", "#c084fc", "#fb7185", "#818cf8"];

            let paths = "";
            sampleTrajectories.forEach((tr, idx) => {
              let dStr = "";
              tr.forEach((val, d) => {
                if (d <= 28) {
                  dStr += (d === 0 ? "M" : "L") + `${xMap(d).toFixed(1)},${yMap(val).toFixed(1)} `;
                }
              });
              paths += `<path d="${dStr}" fill="none" stroke="${colors[idx % colors.length]}" stroke-width="1.8" stroke-opacity="0.75"/>`;
            });

            svg.innerHTML = `
              <text x="350" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slides 218–219 Software Release: 12 Sample Bug Trajectories X_t ~ Pois(min{X_{t-1}, X_{t-2}, X_{t-3}})
              </text>
              <line x1="65" y1="205" x2="640" y2="205" stroke="#475569" stroke-width="1.5"/>
              <line x1="65" y1="40" x2="65" y2="205" stroke="#475569" stroke-width="1.5"/>
              <line x1="${xMap(24)}" y1="40" x2="${xMap(24)}" y2="205" stroke="#fb7185" stroke-width="2" stroke-dasharray="5 3"/>
              <text x="${xMap(24) - 6}" y="54" fill="#fb7185" font-family="JetBrains Mono" font-size="10.5" font-weight="700" text-anchor="end">t = 21 days after day 3</text>
              ${paths}
              <circle cx="${xMap(0)}" cy="${yMap(28)}" r="4.5" fill="#fff"/>
              <circle cx="${xMap(1)}" cy="${yMap(22)}" r="4.5" fill="#fff"/>
              <circle cx="${xMap(2)}" cy="${yMap(18)}" r="4.5" fill="#fff"/>
              <text x="65" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="10.5">Day 1 (28)</text>
              <text x="350" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="10.5" text-anchor="middle">Day t (Extinction when X_t = 0)</text>
            `;
          } else {
            // Slide 220: Monte Carlo Integration of Standard Normal PDF on [0, 1]
            const n = 1000;
            const xs = [];
            let sumF = 0;
            const normPdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
            for (let i = 0; i < n; i++) {
              const u = Math.random();
              const fx = normPdf(u);
              sumF += fx;
              if (i < 90) xs.push({ u, fx });
            }
            const iHat = sumF / n;
            container.dataset.iHat = iHat;
            const exactI = 0.341345;

            container.querySelector("#ch5m6-l1").textContent = "MC Estimate Î(f) (n=1,000)";
            container.querySelector("#ch5m6-v1").textContent = iHat.toFixed(4);
            container.querySelector("#ch5m6-s1").textContent = "Slide 220 R run: 0.3417";

            container.querySelector("#ch5m6-l2").textContent = "Exact P(0 ≤ Z ≤ 1)";
            container.querySelector("#ch5m6-v2").textContent = "0.3413";
            container.querySelector("#ch5m6-s2").textContent = "∫₀¹ (1/√2π) e⁻ˣ²/² dx";

            container.querySelector("#ch5m6-l3").textContent = "Absolute Error |Î(f) − I(f)|";
            container.querySelector("#ch5m6-v3").textContent = Math.abs(iHat - exactI).toFixed(4);
            container.querySelector("#ch5m6-s3").textContent = "Converges at rate O(1/√n)";

            const xMap = (x) => 75 + x * 555;
            const yMap = (y) => 205 - (y / 0.45) * 160;
            let curve = `M ${xMap(0)},${yMap(normPdf(0))} `;
            for (let x = 0; x <= 1.001; x += 0.02) {
              curve += `L ${xMap(x).toFixed(1)},${yMap(normPdf(x)).toFixed(1)} `;
            }
            const area = curve + `L ${xMap(1)},205 L ${xMap(0)},205 Z`;

            const stems = xs
              .map(
                (p) => `
              <line x1="${xMap(p.u).toFixed(1)}" y1="205" x2="${xMap(p.u).toFixed(1)}" y2="${yMap(p.fx).toFixed(1)}" stroke="rgba(52,211,153,0.45)" stroke-width="1.5"/>
              <circle cx="${xMap(p.u).toFixed(1)}" cy="${yMap(p.fx).toFixed(1)}" r="2.5" fill="#34d399"/>
            `
              )
              .join("");

            svg.innerHTML = `
              <text x="350" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
                Slide 220 Monte Carlo Integration: Î(f) = (1/1000) ∑ f(Xᵢ) with Xᵢ ~ U[0, 1]
              </text>
              <path d="${area}" fill="rgba(56,189,248,0.16)"/>
              ${stems}
              <path d="${curve}" fill="none" stroke="#38bdf8" stroke-width="3"/>
              <line x1="75" y1="${yMap(iHat)}" x2="630" y2="${yMap(iHat)}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 3"/>
              <text x="625" y="${yMap(iHat) - 6}" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="end">Average Height Î(f) = ${iHat.toFixed(4)}</text>
              <line x1="75" y1="205" x2="630" y2="205" stroke="#475569" stroke-width="1.5"/>
              <text x="75" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">x = 0 (f=0.3989)</text>
              <text x="630" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">x = 1 (f=0.2420)</text>
            `;
          }
        }

        bSuper.addEventListener("click", () => setTab("super"));
        bBugs.addEventListener("click", () => setTab("bugs"));
        bInteg.addEventListener("click", () => setTab("integ"));
        container.querySelector("#mc-rerun").addEventListener("click", runSim);

        runSim();
      },
      liveCalc(container) {
        const L = CH5LC;
        const isP = (id) => { const el = container.querySelector(id); return el ? el.classList.contains("primary") : false; };
        const v1 = L.txt(container, "#ch5m6-v1");
        const v2 = L.txt(container, "#ch5m6-v2");
        const v3 = L.txt(container, "#ch5m6-v3");
        const s1 = L.txt(container, "#ch5m6-s1");
        if (isP("#mc-b-super")) {
          const m = /(\d+)\s*\/\s*(\d+)/.exec(s1);
          if (!m) return [];
          const k = +m[1], N = +m[2];
          const sample = L.num(v2), sd = L.num(v3);
          return [
            {
              label: "Estimated probability of finishing within 24 h",
              tex: String.raw`\hat p = \frac{\#\{T_k \le 1440\}}{N} = \frac{${k}}{${N}} = ${L.f(N > 0 ? k / N : NaN, 3)}`
            },
            {
              label: "Exact mean via compound expectation",
              tex: String.raw`E(T) = E(X)\,E(Y)\,E(T_{ij}) = (250\cdot 0.3)\cdot\frac{1}{0.15}\cdot\frac{10}{3} = 75 \times 6.67 \times 3.33 = 1667\text{ min}`
            },
            {
              label: "Sample mean of the N simulated days",
              tex: String.raw`\bar T = \frac{1}{N}\sum_{k=1}^{N} T_k = ${L.f(sample, 0)}\text{ min} \quad (N=${N})`
            },
            {
              label: "Sample standard deviation",
              tex: String.raw`S_N = \sqrt{\frac{1}{N-1}\sum_{k=1}^{N}(T_k-\bar T)^2} = \sqrt{\frac{1}{${N - 1}}\sum (T_k-${L.f(sample, 0)})^2} = ${L.f(sd, 0)}\text{ min}`
            }
          ];
        }
        if (isP("#mc-b-bugs")) {
          const meanT = L.num(v1), p21 = L.num(v2), meanE = L.num(v3);
          const N = 400;
          return [
            {
              label: "Poisson rate for the next day (start 28, 22, 18)",
              tex: String.raw`\lambda_4 = \min\{X_3,X_2,X_1\} = \min\{18,22,28\} = 18`
            },
            {
              label: "Mean time until zero bugs",
              tex: String.raw`\bar T = \frac{1}{N}\sum_{k=1}^{N} T_k = \frac{${L.f(meanT * N, 0)}}{${N}} = ${L.f(meanT, 1)}\text{ days}`
            },
            {
              label: "Probability the process lasts more than 21 days",
              tex: String.raw`\hat p = \frac{\#\{T_k > 21\}}{N} = \frac{${L.f(Math.round(p21 * N), 0)}}{${N}} = ${L.f(p21, 3)}`
            },
            {
              label: "Mean total number of bugs (including first 68)",
              tex: String.raw`\bar E = 68 + \frac{1}{N}\sum_{k=1}^{N}\sum_t X_t = ${L.f(meanE, 0)}\text{ bugs}`
            }
          ];
        }
        const ihTxt = container.dataset.iHat;
        const iHat = ihTxt !== undefined ? parseFloat(ihTxt) : L.num(v1);
        if (!isFinite(iHat)) return [];
        const exact = 0.341345;
        return [
          {
            label: "Monte Carlo integral estimator (Xᵢ ~ U[0,1])",
            tex: String.raw`\hat I(f) = \frac{1}{n}\sum_{i=1}^{n} f(X_i) = \frac{1}{1000}\sum_{i=1}^{1000}\frac{e^{-X_i^2/2}}{\sqrt{2\pi}} = ${L.f(iHat, 4)}`
          },
          {
            label: "Exact value",
            tex: String.raw`I(f) = \int_0^1 \frac{1}{\sqrt{2\pi}}e^{-x^2/2}\,dx = \Phi(1)-\Phi(0) = ${L.f(exact, 4)}`
          },
          {
            label: "Absolute error",
            tex: String.raw`|\hat I(f) - I(f)| = |${L.f(iHat, 4)} - ${L.f(exact, 4)}| = ${L.f(Math.abs(iHat - exact), 4)}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.7: Central Limit Theorem & Convergence in Distribution (Slides 221–227)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m7",
      num: "5.7",
      title: "Convergence in Distribution, MGF Continuity & Central Limit Theorem",
      slides: "Slides 221–227 / 463",
      section: "5.3 Central Limit Theorem (CLT)",
      theoryTitle: "Why Standardized Sums & Sample Means Morph into N(0, 1)",
      theoryLead:
        "We say Xₙ converges in distribution to X if lim_{n→∞} Fₙ(x) = F(x) at all continuity points of F (established via MGF convergence Mₙ(t) → M(t) in Theorem A). Theorem B (The Central Limit Theorem) proves that for ANY i.i.d. sequence X₁, X₂, ... with mean μ and finite variance σ², the standardized sum and sample mean converge to N(0, 1) — typically satisfactory for n ≥ 30!",
      formulaLabel: "Slides 224–227 Central Limit Theorem & Shuttle Bus Application",
      formulaTex:
        "\\frac{S_n - n\\mu}{\\sqrt{n\\sigma^2}} = \\frac{\\bar{X}_n - \\mu}{\\sqrt{\\sigma^2/n}} \\xrightarrow{d} N(0,1), \\qquad \\bar{X}_n \\approx N\\!\\left(\\mu,\\, \\frac{\\sigma^2}{n}\\right) \\; (n \\ge 30)",
      keyPoints: [
        "Slides 222–223 MGF Continuity & Poisson Normal Approximation: For Xₙ ~ Po(λₙ) with λₙ → ∞, Zₙ = (Xₙ − λₙ)/√λₙ has MGF M_{Zₙ}(t) = e^{−t√λₙ + λₙ(e^{t/√λₙ} − 1)} → e^{t²/2} (N(0,1)!). Example B: X ~ Po(900) ⇒ P(X > 950) = 0.04712 ≈ 1 − Φ(5/3) = 0.04779.",
        "Slides 225–226 Rule of Thumb (n ≥ 30): Slide 226's four histograms (n = 2, 5, 30, 100) show a strongly right-skewed distribution (μ = 1) becoming symmetric and Gaussian around 1.0 by n = 30 and tightly concentrated by n = 100!",
        "Slide 227 University Shuttle Bus Example: Bus travel time has μ = 28 min and σ = 5 min. Over n = 40 trips in a week, what is P(X̄₄₀ ≥ 30)?",
        "Slide 227 Calculation: Standardizing gives P((X̄₄₀ − 28)/(5/√40) ≥ (30 − 28)/(5/√40)) = P(Z ≥ 3.16) = 0.0008!"
      ],
      exampleTitle: "Interactive Slide 226 CLT Histogram Morphing (n = 2, 5, 30, 100) & Slide 227 Bus Calculator",
      exampleText:
        "Click the Slide 226 sample sizes (n = 2, 5, 30, 100) to watch the sampling distribution of X̄ₙ lose its skewness and lock onto the Gaussian bell curve, and inspect Slide 227's Shuttle Bus tail P(X̄₄₀ ≥ 30) = 0.0008!",
      labTitle: "Central Limit Theorem & Slide 226–227 Explorer",
      labSubtitle: "Slide 226: Sampling Distribution of X̄ₙ for n = 2, 5, 30, 100 + Slide 227 Shuttle Bus",
      renderLab(container) {
        let currentN = 30;

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Slide 226 Sample Size (n)</span><span class="control-val" id="clt-n-v">n = 30 (CLT Threshold!)</span></div>
              <div class="btn-row">
                <button class="btn-action" data-n="2">n = 2 (Skewed)</button>
                <button class="btn-action" data-n="5">n = 5 (Asymmetric)</button>
                <button class="btn-action primary" data-n="30">n = 30 (Slide 225 Rule)</button>
                <button class="btn-action" data-n="100">n = 100 (Tight Bell)</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label"><span>Slide 227 Shuttle Bus Threshold (μ=28, σ=5, n=40)</span><span class="control-val" id="clt-bus-v">x̄ = 30.0 min</span></div>
              <input type="range" id="clt-bus" min="26.5" max="30.5" step="0.1" value="30.0">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m7-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Slide 226: X̄ₙ ~ Gamma(n, n)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m7-skew">n = 30 (SD = 0.183)</span>
                <span class="m-sub" id="ch5m7-skewsub">Skewness 2/√n = 0.365 → 0</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Slide 227 Shuttle Bus Z-Score</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch5m7-z">Z = 2.53</span>
                <span class="m-sub" id="ch5m7-zsub">(x̄ − 28) / (5 / √40) where SE = 0.7906</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Shuttle Bus Tail P(X̄₄₀ ≥ x̄)</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m7-p">0.0057</span>
                <span class="m-sub">Slide 227 notes P(Z ≥ 3.16) = 0.0008</span>
              </div>
            </div>
          </div>
        `;

        const sBus = container.querySelector("#clt-bus");
        const svg = container.querySelector("#ch5m7-svg");
        const nBtns = container.querySelectorAll("[data-n]");

        function logGamma(z) {
          // Stirling approximation for integer/half-integer n
          let res = 0;
          for (let k = 1; k < z; k++) res += Math.log(k);
          return res;
        }

        // Exact density of Xbar_n when X_i ~ Exp(1) (mean 1, sd 1): Gamma(n, rate=n)
        function xbarPdf(x, n) {
          if (x <= 0) return 0;
          const logP = n * Math.log(n) + (n - 1) * Math.log(x) - n * x - logGamma(n);
          return Math.exp(logP);
        }

        function normCdf(z) {
          const t = 1 / (1 + 0.2316419 * Math.abs(z));
          const d = 0.3989423 * Math.exp((-z * z) / 2);
          const p =
            d *
            t *
            (0.3193815 +
              t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
          return z > 0 ? 1 - p : p;
        }

        function update() {
          const n = currentN;
          const sd = 1 / Math.sqrt(n);
          const skew = 2 / Math.sqrt(n);

          container.querySelector("#clt-n-v").textContent =
            n >= 30 ? `n = ${n} (Gaussian Fit ✓)` : `n = ${n} (Still Right-Skewed)`;
          container.querySelector("#ch5m7-skew").textContent = `n = ${n} (SD = ${sd.toFixed(3)})`;
          container.querySelector("#ch5m7-skewsub").textContent = `Skewness 2/√n = ${skew.toFixed(2)} → 0`;

          const xbarBus = parseFloat(sBus.value);
          container.querySelector("#clt-bus-v").textContent = `x̄ = ${xbarBus.toFixed(1)} min`;
          const seBus = 5 / Math.sqrt(40);
          const zBus = (xbarBus - 28) / seBus;
          const pBus = 1 - normCdf(zBus);
          container.querySelector("#ch5m7-z").textContent = `Z = ${zBus.toFixed(2)}`;
          container.querySelector("#ch5m7-p").textContent = pBus.toFixed(4);

          // Left Plot: Slide 226 Histogram of Xbar_n vs Normal(1, 1/n)
          const xMin = Math.max(0, 1 - 3.6 * sd);
          const xMax = 1 + 4.2 * sd;
          const peakY = (1 / (sd * Math.sqrt(2 * Math.PI))) * 1.12;
          const lxMap = (x) => 55 + ((x - xMin) / (xMax - xMin)) * 275;
          const lyMap = (y) => 205 - (y / peakY) * 155;

          const numBins = 26;
          let bars = "";
          for (let b = 0; b < numBins; b++) {
            const x0 = xMin + (b / numBins) * (xMax - xMin);
            const x1 = xMin + ((b + 1) / numBins) * (xMax - xMin);
            const xm = 0.5 * (x0 + x1);
            const dens = xbarPdf(xm, n);
            const bh = Math.max(0, 205 - lyMap(dens));
            bars += `<rect x="${lxMap(x0).toFixed(1)}" y="${205 - bh}" width="${(275 / numBins - 1.2).toFixed(1)}" height="${bh.toFixed(1)}"
              fill="rgba(56,189,248,0.45)" stroke="#38bdf8" stroke-width="1"/>`;
          }

          let cltCurve = "";
          for (let i = 0; i <= 60; i++) {
            const x = xMin + (i / 60) * (xMax - xMin);
            const g = Math.exp(-0.5 * ((x - 1) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
            cltCurve += (i === 0 ? "M" : "L") + `${lxMap(x).toFixed(1)},${lyMap(g).toFixed(1)} `;
          }

          // Right Plot: Slide 227 Shuttle Bus Normal Curve N(28, (5/sqrt(40))^2)
          const rxMap = (x) => 385 + ((x - 25.2) / 5.6) * 265;
          const ryMap = (y) => 205 - (y / 0.55) * 155;
          let busCurve = "";
          let busTail = `M ${rxMap(xbarBus).toFixed(1)},205 `;
          for (let x = 25.2; x <= 30.8; x += 0.06) {
            const g = Math.exp(-0.5 * ((x - 28) / seBus) ** 2) / (seBus * Math.sqrt(2 * Math.PI));
            busCurve += (x === 25.2 ? "M" : "L") + `${rxMap(x).toFixed(1)},${ryMap(g).toFixed(1)} `;
            if (x >= xbarBus) {
              busTail += `L ${rxMap(x).toFixed(1)},${ryMap(g).toFixed(1)} `;
            }
          }
          busTail += `L ${rxMap(30.8).toFixed(1)},205 Z`;

          svg.innerHTML = `
            <!-- Left Panel: Slide 226 Histogram vs Normal -->
            <text x="192" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 226: X̄ₙ Density (n = ${n}) vs. CLT Normal
            </text>
            <line x1="55" y1="205" x2="330" y2="205" stroke="#475569" stroke-width="1.5"/>
            ${bars}
            <path d="${cltCurve}" fill="none" stroke="#fbbf24" stroke-width="2.6"/>
            <text x="${lxMap(1).toFixed(1)}" y="224" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">μ = 1.0</text>

            <!-- Right Panel: Slide 227 Shuttle Bus -->
            <text x="518" y="22" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">
              Slide 227 Shuttle Bus: X̄₄₀ ~ N(28, 5²/40)
            </text>
            <line x1="385" y1="205" x2="650" y2="205" stroke="#475569" stroke-width="1.5"/>
            <path d="${busTail}" fill="rgba(52,211,153,0.35)"/>
            <path d="${busCurve}" fill="none" stroke="#34d399" stroke-width="2.8"/>
            <line x1="${rxMap(xbarBus).toFixed(1)}" y1="45" x2="${rxMap(xbarBus).toFixed(1)}" y2="205" stroke="#fb7185" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${rxMap(28).toFixed(1)}" y="224" fill="#cbd5e1" font-family="JetBrains Mono" font-size="11" text-anchor="middle">28m</text>
            <text x="${rxMap(xbarBus).toFixed(1)}" y="224" fill="#fb7185" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">${xbarBus.toFixed(1)}m</text>
          `;
        }

        nBtns.forEach((btn) => {
          btn.addEventListener("click", () => {
            nBtns.forEach((b) => b.classList.remove("primary"));
            btn.classList.add("primary");
            currentN = parseInt(btn.dataset.n, 10);
            update();
          });
        });
        sBus.addEventListener("input", update);
        update();
      },
      liveCalc(container) {
        const L = CH5LC;
        const act = container.querySelector("[data-n].primary");
        const n = act ? parseInt(act.dataset.n, 10) : NaN;
        const xb = L.val(container, "#clt-bus");
        if (!isFinite(n) || !isFinite(xb)) return [];
        const se = 5 / Math.sqrt(40);
        const z = (xb - 28) / se;
        const pTxt = L.txt(container, "#ch5m7-p");
        return [
          {
            label: "Slide 226: X̄ₙ of Exp(1) (μ = 1, σ = 1), n = " + n,
            tex: String.raw`\mathrm{SD}(\bar X_n) = \frac{\sigma}{\sqrt n} = \frac{1}{\sqrt{${n}}} = ${L.f(1 / Math.sqrt(n), 3)}`
          },
          {
            label: "Skewness of Gamma(n, n) shrinks with n",
            tex: String.raw`\text{skew} = \frac{2}{\sqrt n} = \frac{2}{\sqrt{${n}}} = ${L.f(2 / Math.sqrt(n), 2)}`
          },
          {
            label: "Slide 227: standard error of the shuttle bus mean",
            tex: String.raw`\mathrm{SE} = \frac{\sigma}{\sqrt n} = \frac{5}{\sqrt{40}} = ${L.f(se, 4)}`
          },
          {
            label: "Z-score at the chosen threshold",
            tex: String.raw`Z = \frac{\bar x - \mu}{\sigma/\sqrt n} = \frac{${L.f(xb, 1)} - 28}{${L.f(se, 4)}} = ${L.f(z, 2)}`
          },
          {
            label: "Tail probability",
            tex: String.raw`P(\bar X_{40} \ge ${L.f(xb, 1)}) \approx 1 - \Phi(${L.f(z, 2)}) = ${pTxt}`
          }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 5.8: Normal Approximation to Binomial & Continuity Correction (Slides 228–233)
    // ------------------------------------------------------------------------
    {
      id: "ch5-m8",
      num: "5.8",
      title: "Normal Approximation to Binomial B(n, p) & Continuity Correction (±1/2)",
      slides: "Slides 228–233 / 463",
      section: "5.3 Continuity Correction",
      theoryTitle: "Approximating Discrete Bars by Continuous Area: P(a − ½ ≤ Y ≤ b + ½)",
      theoryLead:
        "Since X ~ B(n, p) is the sum of n independent Bernoulli(p) variables, the Central Limit Theorem gives X ≈ Y ~ N(np, np(1−p)) whenever np ≥ 5 and n(1−p) ≥ 5! Because we approximate a discrete integer distribution X by a continuous normal curve Y, we expand each integer bar x to [x − 1/2, x + 1/2] — the Continuity Correction!",
      formulaLabel: "Slides 231–233 Continuity Correction & B(25, 0.4) Worked Example",
      formulaTex:
        "P(7 \\le X \\le 12) \\approx P(6.5 \\le Y \\le 12.5) = \\Phi\\!\\left(\\frac{12.5-10}{\\sqrt{6}}\\right) - \\Phi\\!\\left(\\frac{6.5-10}{\\sqrt{6}}\\right) = 0.769762 \\;(\\text{Exact } 0.772667)",
      keyPoints: [
        "Slides 228–230 De Moivre–Laplace Condition: For X = ∑_{i=1}^n Xᵢ ~ B(n, p), E(X) = np and Var(X) = np(1−p). The normal approximation holds in practice when np ≥ 5 and n(1−p) ≥ 5.",
        "Slides 231–232 Continuity Correction Rules: For Y ~ N(np, np(1−p)), P(X = x) ≈ P(x − 1/2 ≤ Y ≤ x + 1/2), P(X ≤ x) ≈ P(Y ≤ x + 1/2), and P(X < x) ≈ P(Y ≤ x − 1/2).",
        "Slide 232 Worked Example Setup: Let X ~ B(25, 0.4). Since np = 10 ≥ 5 and n(1−p) = 15 ≥ 5, we approximate X by Y ~ N(10, 6) with mean 10 and variance 6 (σ = √6 ≈ 2.4495).",
        "Slide 233 Exact vs. Continuity-Corrected Result: P(7 ≤ X ≤ 12) ≈ P(6.5 ≤ Y ≤ 12.5) = Φ(2.5/√6) − Φ(−3.5/√6) = 0.846283 − 0.076521 = 0.769762, matching the exact binomial sum 0.772667 to within 0.0029!"
      ],
      exampleTitle: "Interactive Slide 231–233 Continuity Correction (±0.5) Explorer",
      exampleText:
        "Explore Slide 232–233's exact example X ~ B(25, 0.4) on [a, b] = [7, 12] (or scrub a and b!) to see how extending the integration bounds from [7, 12] out to [6.5, 12.5] captures the two outer half-bars and cuts the approximation error by more than 10×!",
      labTitle: "Binomial-to-Normal Continuity Correction (±1/2) Lab",
      labSubtitle: "Slides 231–233: X ~ B(25, 0.4) vs. Y ~ N(10, 6) on P(a − 0.5 ≤ Y ≤ b + 0.5)",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label"><span>Lower Integer Bound (a)</span><span class="control-val" id="cc-a-v">a = 7 (Slide 233)</span></div>
              <input type="range" id="cc-a" min="3" max="11" step="1" value="7">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Upper Integer Bound (b)</span><span class="control-val" id="cc-b-v">b = 12 (Slide 233)</span></div>
              <input type="range" id="cc-b" min="9" max="18" step="1" value="12">
            </div>
            <div class="control-group">
              <div class="control-label"><span>Presets</span></div>
              <div class="btn-row">
                <button class="btn-action primary" id="cc-reset">🎯 Slide 233 Example: P(7 ≤ X ≤ 12)</button>
                <button class="btn-action" id="cc-single">Single Bar: P(X = 10) ≈ P(9.5 ≤ Y ≤ 10.5)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch5m8-svg" viewBox="0 0 700 250"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Exact Binomial P(a ≤ X ≤ b)</span>
                <span class="m-val" style="color:var(--accent-cyan)" id="ch5m8-exact">0.772667</span>
                <span class="m-sub">∑_{k=a}^b C(25,k) 0.4ᵏ 0.6²⁵⁻ᵏ</span>
              </div>
              <div class="metric-box">
                <span class="m-label">With ±0.5 Continuity Correction</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch5m8-cc">0.769762</span>
                <span class="m-sub" id="ch5m8-ccsub">P(6.5 ≤ Y ≤ 12.5) • Error = 0.0029</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Without Correction P(a ≤ Y ≤ b)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch5m8-nocc">0.733064</span>
                <span class="m-sub" id="ch5m8-noccsub">Misses ±0.5 half-bars! Error = 0.0396</span>
              </div>
            </div>
          </div>
        `;

        const sa = container.querySelector("#cc-a");
        const sb = container.querySelector("#cc-b");
        const svg = container.querySelector("#ch5m8-svg");

        const n = 25, p = 0.4, mu = 10, sig = Math.sqrt(6);

        function binomPmf(k) {
          if (k < 0 || k > n) return 0;
          let coeff = 1;
          for (let i = 1; i <= k; i++) coeff = (coeff * (n - i + 1)) / i;
          return coeff * Math.pow(p, k) * Math.pow(1 - p, n - k);
        }

        // High-accuracy normal CDF matching Slide 233's 6-decimal values
        function erf(x) {
          const sign = x >= 0 ? 1 : -1;
          x = Math.abs(x);
          const a1 = 0.254829592,
            a2 = -0.284496736,
            a3 = 1.421413741,
            a4 = -1.453152027,
            a5 = 1.061405429,
            p0 = 0.3275911;
          const t = 1.0 / (1.0 + p0 * x);
          const y =
            1.0 -
            (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) *
              Math.exp(-x * x);
          return sign * y;
        }
        function phi(z) {
          return 0.5 * (1 + erf(z / Math.SQRT2));
        }

        function update() {
          let a = parseInt(sa.value, 10);
          let b = parseInt(sb.value, 10);
          if (a > b) {
            b = a;
            sb.value = b;
          }

          container.querySelector("#cc-a-v").textContent =
            a === 7 ? "a = 7 (Slide 233)" : `a = ${a}`;
          container.querySelector("#cc-b-v").textContent =
            b === 12 ? "b = 12 (Slide 233)" : `b = ${b}`;

          let exactP = 0;
          for (let k = a; k <= b; k++) exactP += binomPmf(k);

          const ccP = phi((b + 0.5 - mu) / sig) - phi((a - 0.5 - mu) / sig);
          const noCcP = phi((b - mu) / sig) - phi((a - mu) / sig);

          container.querySelector("#ch5m8-exact").textContent = exactP.toFixed(6);
          container.querySelector("#ch5m8-cc").textContent = ccP.toFixed(6);
          container.querySelector("#ch5m8-ccsub").textContent =
            `P(${(a - 0.5).toFixed(1)} ≤ Y ≤ ${(b + 0.5).toFixed(1)}) • Error = ${Math.abs(exactP - ccP).toFixed(4)}`;
          container.querySelector("#ch5m8-nocc").textContent = noCcP.toFixed(6);
          container.querySelector("#ch5m8-noccsub").textContent =
            `P(${a} ≤ Y ≤ ${b}) • Error = ${Math.abs(exactP - noCcP).toFixed(4)}`;

          // Plot range x in [2, 18]
          const xMap = (x) => 55 + ((x - 2) / 16) * 590;
          const yMap = (y) => 205 - (y / 0.185) * 160;
          const normPdf = (x) =>
            Math.exp(-0.5 * ((x - mu) / sig) ** 2) / (sig * Math.sqrt(2 * Math.PI));

          // Shaded ±0.5 Continuity Correction Flanks: [a - 0.5, a] and [b, b + 0.5]
          let flankLeft = `M ${xMap(a - 0.5).toFixed(1)},205 `;
          for (let x = a - 0.5; x <= a + 0.001; x += 0.05) {
            flankLeft += `L ${xMap(x).toFixed(1)},${yMap(normPdf(x)).toFixed(1)} `;
          }
          flankLeft += `L ${xMap(a).toFixed(1)},205 Z`;

          let flankRight = `M ${xMap(b).toFixed(1)},205 `;
          for (let x = b; x <= b + 0.501; x += 0.05) {
            flankRight += `L ${xMap(x).toFixed(1)},${yMap(normPdf(x)).toFixed(1)} `;
          }
          flankRight += `L ${xMap(b + 0.5).toFixed(1)},205 Z`;

          // Binomial Histogram Bars [k - 0.5, k + 0.5]
          let bars = "";
          for (let k = 3; k <= 17; k++) {
            const pk = binomPmf(k);
            const x0 = xMap(k - 0.5);
            const x1 = xMap(k + 0.5);
            const by = yMap(pk);
            const inRange = k >= a && k <= b;
            bars += `
              <rect x="${x0.toFixed(1)}" y="${by.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(205 - by).toFixed(1)}"
                fill="${inRange ? "rgba(56,189,248,0.32)" : "rgba(148,163,184,0.08)"}"
                stroke="${inRange ? "#38bdf8" : "#475569"}" stroke-width="${inRange ? "1.6" : "1"}"/>
              <text x="${xMap(k).toFixed(1)}" y="222" fill="${inRange ? "#f8fafc" : "#64748b"}" font-family="JetBrains Mono" font-size="10.5" font-weight="${inRange ? "700" : "500"}" text-anchor="middle">${k}</text>
            `;
          }

          let nCurve = "";
          for (let x = 2.0; x <= 18.0; x += 0.1) {
            nCurve += (x === 2.0 ? "M" : "L") + `${xMap(x).toFixed(1)},${yMap(normPdf(x)).toFixed(1)} `;
          }

          svg.innerHTML = `
            <text x="65" y="22" fill="#38bdf8" font-size="12" font-weight="700">■ Exact Binomial Bars [k − ½, k + ½]</text>
            <text x="330" y="22" fill="#fbbf24" font-size="12" font-weight="700">─── Normal Curve Y ~ N(10, 6)</text>
            <text x="530" y="22" fill="#34d399" font-size="12" font-weight="700">▒ ±0.5 Continuity Correction</text>

            ${bars}
            <!-- Highlighted ±0.5 Continuity Correction Flanks -->
            <path d="${flankLeft}" fill="rgba(52,211,153,0.55)" stroke="#34d399" stroke-width="1.5"/>
            <path d="${flankRight}" fill="rgba(52,211,153,0.55)" stroke="#34d399" stroke-width="1.5"/>

            <path d="${nCurve}" fill="none" stroke="#fbbf24" stroke-width="3"/>

            <!-- Boundary Lines at a - 0.5 and b + 0.5 -->
            <line x1="${xMap(a - 0.5).toFixed(1)}" y1="40" x2="${xMap(a - 0.5).toFixed(1)}" y2="205" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="${xMap(b + 0.5).toFixed(1)}" y1="40" x2="${xMap(b + 0.5).toFixed(1)}" y2="205" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${xMap(a - 0.5).toFixed(1)}" y="238" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">${(a - 0.5).toFixed(1)}</text>
            <text x="${xMap(b + 0.5).toFixed(1)}" y="238" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="800" text-anchor="middle">${(b + 0.5).toFixed(1)}</text>

            <line x1="55" y1="205" x2="645" y2="205" stroke="#475569" stroke-width="1.5"/>
          `;
        }

        sa.addEventListener("input", update);
        sb.addEventListener("input", update);
        container.querySelector("#cc-reset").addEventListener("click", () => {
          sa.value = 7;
          sb.value = 12;
          update();
        });
        container.querySelector("#cc-single").addEventListener("click", () => {
          sa.value = 10;
          sb.value = 10;
          update();
        });

        update();
      },
      liveCalc(container) {
        const L = CH5LC;
        const a = L.val(container, "#cc-a");
        const b = L.val(container, "#cc-b");
        if (!isFinite(a) || !isFinite(b)) return [];
        const sig = Math.sqrt(6);
        const za1 = (b + 0.5 - 10) / sig, za0 = (a - 0.5 - 10) / sig;
        const zb1 = (b - 10) / sig, zb0 = (a - 10) / sig;
        const exactTxt = L.txt(container, "#ch5m8-exact");
        const ccTxt = L.txt(container, "#ch5m8-cc");
        const noTxt = L.txt(container, "#ch5m8-nocc");
        const exact = parseFloat(exactTxt), cc = parseFloat(ccTxt), no = parseFloat(noTxt);
        return [
          {
            label: "Normal approximation parameters (n = 25, p = 0.4)",
            tex: String.raw`\mu = np = 25(0.4) = 10, \quad \sigma^2 = np(1-p) = 25(0.4)(0.6) = 6, \quad \sigma = \sqrt{6} = 2.4495`
          },
          {
            label: "With ±0.5 continuity correction",
            tex: String.raw`P(${a} \le X \le ${b}) \approx P(${L.f(a - 0.5, 1)} \le Y \le ${L.f(b + 0.5, 1)}) = \Phi\!\left(\frac{${L.f(b + 0.5, 1)}-10}{\sqrt6}\right)-\Phi\!\left(\frac{${L.f(a - 0.5, 1)}-10}{\sqrt6}\right) = \Phi(${L.f(za1, 4)})-\Phi(${L.f(za0, 4)}) = ${L.f(L.phi(za1), 6)} - ${L.f(L.phi(za0), 6)} = ${ccTxt}`
          },
          {
            label: "Without correction",
            tex: String.raw`P(${a} \le Y \le ${b}) = \Phi\!\left(\frac{${b}-10}{\sqrt6}\right)-\Phi\!\left(\frac{${a}-10}{\sqrt6}\right) = \Phi(${L.f(zb1, 4)})-\Phi(${L.f(zb0, 4)}) = ${L.f(L.phi(zb1), 6)} - ${L.f(L.phi(zb0), 6)} = ${noTxt}`
          },
          {
            label: "Exact binomial sum and approximation errors",
            tex: String.raw`P(${a} \le X \le ${b}) = \sum_{k=${a}}^{${b}} \binom{25}{k}0.4^k 0.6^{25-k} = ${exactTxt}, \quad |\text{exact}-\text{cc}| = |${exactTxt}-${ccTxt}| = ${L.f(Math.abs(exact - cc), 4)}, \quad |\text{exact}-\text{no cc}| = ${L.f(Math.abs(exact - no), 4)}`
          }
        ];
      }
    }
  ]
};
