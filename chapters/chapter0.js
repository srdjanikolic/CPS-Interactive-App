// ============================================================================
// CHAPTER 0: INTRODUCTION TO PROBABILITY AND STATISTICS (Slides 1–14 / 462)
// ============================================================================

window.CHAPTER_0 = {
  id: "ch0",
  badge: "Ch 0",
  title: "Introduction to Probability & Statistics",
  subtitle: "Slides 1–14 • Scientific Data, Variability, Sampling & Data Types",
  pdfFile: "SlidesCourse2026-2027Chapter0.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT 0.1: Descriptive vs Inferential Statistics
    // ------------------------------------------------------------------------
    {
      id: "ch0-m1",
      num: "0.1",
      title: "Use of Scientific Data: Descriptive vs. Inferential",
      slides: "Slides 1–3 / 462",
      section: "Overview",
      theoryTitle: "Why Probability & Statistics?",
      theoryLead:
        "Across science and society we gather data. The word Statistics comes from the Italian 'stato' (state) — a 'statista' organized state data for taxes and warfare. Today we split data analysis into two pillars:",
      formulaLabel: "Two Pillars of Statistics",
      formulaTex:
        "\\text{Raw Data} \\;\\xrightarrow{\\text{Summarize}}\\; \\mathbf{Descriptive} \\qquad \\text{Sample } S \\;\\xrightarrow{\\text{Conclude}}\\; \\mathbf{Inferential\\;(\\Omega)}",
      keyPoints: [
        "Descriptive statistics: Collecting, summarizing, describing, and exploring observed data.",
        "Inferential statistics: Analyzing and interpreting a subset (sample) of data to draw conclusions about a larger population.",
        "Historical roots: From ancient state censuses ('stato' / 'statista') to modern scientific discovery."
      ],
      exampleTitle: "Interactive Lab: State Census & Scientific Subset",
      exampleText:
        "Scrub the sample size slider below to see how Descriptive Statistics summarizes the observed data bars, while Inferential Statistics projects confidence onto the entire unknown population.",
      labTitle: "Descriptive Summary vs. Inferential Projection",
      labSubtitle: "Interactive Population & Sample Explorer",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Observed Subset Size (n)</span>
                <span class="control-val" id="ch0m1-n-val">40 units</span>
              </div>
              <input type="range" id="ch0m1-n" min="10" max="120" step="5" value="40">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Analysis Mode</span>
                <span class="control-val" id="ch0m1-mode-val">Both Pillars</span>
              </div>
              <div class="btn-row">
                <button class="btn-action active" data-mode="both">Both</button>
                <button class="btn-action" data-mode="desc">Descriptive Only</button>
                <button class="btn-action" data-mode="inf">Inferential Focus</button>
                <button class="btn-action" id="ch0m1-resamp">↻ New Sample</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch0m1-svg" viewBox="0 0 700 270"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Descriptive Mean (x̄)</span>
                <span class="m-val" id="ch0m1-mean">50.2</span>
                <span class="m-sub">Exact summary of sample</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Descriptive Spread (s)</span>
                <span class="m-val" id="ch0m1-sd">11.8</span>
                <span class="m-sub">Observed sample variation</span>
              </div>
              <div class="metric-box">
                <span class="m-label">True Population (μ)</span>
                <span class="m-val" style="color:var(--accent-violet)">50.0</span>
                <span class="m-sub">Target of inference</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Inference Error |x̄ − μ|</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch0m1-err">0.20</span>
                <span class="m-sub">Shrinks as sample n grows</span>
              </div>
            </div>
          </div>
        `;

        let mode = "both";
        let seedOffset = 1;
        const nSlider = container.querySelector("#ch0m1-n");
        const nVal = container.querySelector("#ch0m1-n-val");
        const modeVal = container.querySelector("#ch0m1-mode-val");
        const svg = container.querySelector("#ch0m1-svg");

        function pseudoNorm(idx) {
          const u1 = ((Math.sin(idx * 12.9898 + seedOffset * 78.233) * 43758.5453) % 1 + 1) % 1 || 0.5;
          const u2 = ((Math.cos(idx * 93.9898 + seedOffset * 19.133) * 23421.6312) % 1 + 1) % 1 || 0.5;
          return 50 + 12 * Math.sqrt(-2 * Math.log(Math.max(u1, 0.001))) * Math.cos(2 * Math.PI * u2);
        }

        function update() {
          const n = parseInt(nSlider.value, 10);
          nVal.textContent = `${n} units`;
          const data = [];
          for (let i = 1; i <= n; i++) data.push(pseudoNorm(i));
          const mean = data.reduce((a, b) => a + b, 0) / n;
          const variance = data.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, n - 1);
          const sd = Math.sqrt(variance);
          const se = sd / Math.sqrt(n);

          container.querySelector("#ch0m1-mean").textContent = mean.toFixed(2);
          container.querySelector("#ch0m1-sd").textContent = sd.toFixed(2);
          container.querySelector("#ch0m1-err").textContent = Math.abs(mean - 50).toFixed(2);

          // Bin into 10 bins from 15 to 85
          const bins = new Array(10).fill(0);
          data.forEach((v) => {
            const b = Math.min(9, Math.max(0, Math.floor((v - 15) / 7)));
            bins[b]++;
          });
          const maxBin = Math.max(...bins, 1);

          let html = `
            <defs>
              <linearGradient id="descGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85"/>
                <stop offset="100%" stop-color="#818cf8" stop-opacity="0.35"/>
              </linearGradient>
            </defs>
            <line x1="60" y1="225" x2="650" y2="225" stroke="rgba(148,163,184,0.3)" stroke-width="1.5"/>
          `;

          // Draw Descriptive Histogram Bars
          if (mode === "both" || mode === "desc") {
            bins.forEach((count, idx) => {
              const x = 80 + idx * 54;
              const h = (count / maxBin) * 145;
              const y = 225 - h;
              const binLabel = `${15 + idx * 7}–${22 + idx * 7}`;
              html += `
                <rect x="${x}" y="${y}" width="44" height="${h}" rx="5" fill="url(#descGrad)" stroke="#38bdf8" stroke-width="1"/>
                <text x="${x + 22}" y="244" fill="#94a3b8" font-size="10" font-family="JetBrains Mono" text-anchor="middle">${binLabel}</text>
              `;
              if (count > 0) {
                html += `<text x="${x + 22}" y="${y - 6}" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">${count}</text>`;
              }
            });
          }

          // Draw Inferential Population Curve & 95% CI Band
          if (mode === "both" || mode === "inf") {
            const xScale = (val) => 80 + ((val - 15) / 70) * 540;
            let pathD = "";
            for (let xv = 15; xv <= 85; xv += 1) {
              const px = xScale(xv);
              const density = Math.exp(-0.5 * ((xv - 50) / 12) ** 2);
              const py = 225 - density * 155;
              pathD += (xv === 15 ? "M" : "L") + `${px.toFixed(1)},${py.toFixed(1)} `;
            }
            const ciLow = xScale(mean - 1.96 * se);
            const ciHigh = xScale(mean + 1.96 * se);
            const meanX = xScale(mean);
            const trueX = xScale(50);

            html += `
              <rect x="${ciLow}" y="40" width="${Math.max(4, ciHigh - ciLow)}" height="185" fill="rgba(52, 211, 153, 0.14)" stroke="rgba(52, 211, 153, 0.5)" stroke-dasharray="4 3"/>
              <path d="${pathD}" fill="none" stroke="#c084fc" stroke-width="3"/>
              <line x1="${trueX}" y1="35" x2="${trueX}" y2="225" stroke="#c084fc" stroke-width="2" stroke-dasharray="5 5"/>
              <line x1="${meanX}" y1="35" x2="${meanX}" y2="225" stroke="#34d399" stroke-width="2.5"/>
              <text x="${meanX}" y="26" fill="#34d399" font-size="11" font-family="JetBrains Mono" font-weight="700" text-anchor="middle">Sample x̄ = ${mean.toFixed(1)} (±${(1.96 * se).toFixed(1)})</text>
              <text x="635" y="55" fill="#c084fc" font-size="11" font-family="JetBrains Mono" text-anchor="end">True Population Curve (μ=50)</text>
            `;
          }

          svg.innerHTML = html;
        }

        nSlider.addEventListener("input", update);
        container.querySelector("#ch0m1-resamp").addEventListener("click", () => {
          seedOffset++;
          update();
        });
        container.querySelectorAll("[data-mode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-mode]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            mode = btn.dataset.mode;
            modeVal.textContent = btn.textContent;
            update();
          });
        });

        update();
      },
      liveCalc(container) {
        const nEl = container.querySelector("#ch0m1-n");
        const meanEl = container.querySelector("#ch0m1-mean");
        const sdEl = container.querySelector("#ch0m1-sd");
        const errEl = container.querySelector("#ch0m1-err");
        if (!nEl || !meanEl || !sdEl || !errEl) return [];
        const n = parseInt(nEl.value, 10);
        const mean = parseFloat(meanEl.textContent);
        const sd = parseFloat(sdEl.textContent);
        const err = parseFloat(errEl.textContent);
        if (![n, mean, sd, err].every(isFinite) || n < 1) return [];
        const se = sd / Math.sqrt(n);
        return [
          { label: "Descriptive: sample mean", tex: String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i,\; n = ${n} \;\Rightarrow\; \bar{x} = ${mean.toFixed(2)}` },
          { label: "Descriptive: sample standard deviation", tex: String.raw`s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2} = \sqrt{\frac{1}{${n}-1}\sum (x_i-${mean.toFixed(2)})^2} = ${sd.toFixed(2)}` },
          { label: "Inferential: standard error & 95% interval", tex: String.raw`SE = \frac{s}{\sqrt{n}} = \frac{${sd.toFixed(2)}}{\sqrt{${n}}} = ${se.toFixed(2)}, \quad \bar{x} \pm 1.96\,SE = ${mean.toFixed(2)} \pm ${(1.96 * se).toFixed(2)}` },
          { label: "Inference error", tex: String.raw`|\bar{x}-\mu| = |${mean.toFixed(2)} - 50| = ${err.toFixed(2)}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 0.2: Uncertainty, Variation, Population & Experimental Units
    // ------------------------------------------------------------------------
    {
      id: "ch0-m2",
      num: "0.2",
      title: "Uncertainty & Variation in Scientific Data",
      slides: "Slides 4–5 / 462",
      section: "Overview",
      theoryTitle: "Variation, Population & Experimental Units",
      theoryLead:
        "Scientific measurements always exhibit uncertainty and natural variation — even when measured at the exact same location or under identical clinical conditions.",
      formulaLabel: "Core Definitions (Slide 5)",
      formulaTex:
        "\\text{Population } \\Omega \\;\\supset\\; \\text{Sample } S \\;\\supset\\; \\text{Experimental Unit } \\omega_i",
      keyPoints: [
        "Sulphur Monoxide (SO): Repeated measurements at the same location fluctuate due to atmospheric & sensor variation.",
        "Hypertension Drug Trial: New drug reduces hypertension in 85% of patients vs. 80% for the old drug — is the 5% difference real or random variation?",
        "Population: The full collection of individuals with a specific characterization (e.g., human birth weight, road accidents, tropical bird tail feathers).",
        "Sample & Experimental Unit: A subset observed from the population, composed of individual observations."
      ],
      exampleTitle: "Slide 4 Examples Brought to Life",
      exampleText:
        "Switch between the Sulphur Monoxide atmospheric sensor and the Hypertension Drug Trial (85% vs. 80%) to observe how random variation creates spread across experimental units.",
      labTitle: "Scientific Variation Simulator",
      labSubtitle: "Sulphur Monoxide Sensor & Hypertension Drug Comparison",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Slide 4 Scenario</span>
                <span class="control-val" id="ch0m2-scen-label">Hypertension Drug (85% vs 80%)</span>
              </div>
              <div class="btn-row">
                <button class="btn-action active" data-scen="drug">💊 Drug Trial (85% vs 80%)</button>
                <button class="btn-action" data-scen="so">🌫️ Sulphur Monoxide Sensor</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Sample Size per Group (n)</span>
                <span class="control-val" id="ch0m2-n-val">60 units</span>
              </div>
              <input type="range" id="ch0m2-n" min="20" max="200" step="10" value="60">
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="btn-row" style="justify-content:space-between;">
              <span style="font-size:12px;color:var(--text-secondary);">Each dot is an <strong>experimental unit / observation</strong> drawn from the population:</span>
              <button class="btn-action primary" id="ch0m2-run">⚡ Simulate New Trial</button>
            </div>
            <svg class="svg-stage" id="ch0m2-svg" viewBox="0 0 700 260"></svg>
            <div class="metric-strip" id="ch0m2-metrics"></div>
          </div>
        `;

        let scenario = "drug";
        let trialSeed = 10;
        const nSlider = container.querySelector("#ch0m2-n");
        const nVal = container.querySelector("#ch0m2-n-val");
        const svg = container.querySelector("#ch0m2-svg");
        const metrics = container.querySelector("#ch0m2-metrics");

        function rand(i) {
          return ((Math.sin(i * 45.164 + trialSeed * 91.7) * 43758.5453) % 1 + 1) % 1;
        }

        function render() {
          const n = parseInt(nSlider.value, 10);
          nVal.textContent = `${n} units`;

          if (scenario === "drug") {
            let newSucc = 0;
            let oldSucc = 0;
            let dotsHtml = "";
            const cols = 20;
            for (let i = 0; i < n; i++) {
              const rNew = rand(i + 1) < 0.85;
              const rOld = rand(i + 501) < 0.80;
              if (rNew) newSucc++;
              if (rOld) oldSucc++;

              const col = i % cols;
              const row = Math.floor(i / cols);
              const xNew = 45 + col * 13;
              const yNew = 65 + row * 15;
              const xOld = 385 + col * 13;
              const yOld = 65 + row * 15;

              dotsHtml += `<circle cx="${xNew}" cy="${yNew}" r="4.5" fill="${rNew ? "#34d399" : "#fb7185"}" opacity="0.9"/>`;
              dotsHtml += `<circle cx="${xOld}" cy="${yOld}" r="4.5" fill="${rOld ? "#38bdf8" : "#fb7185"}" opacity="0.9"/>`;
            }

            const pNew = ((newSucc / n) * 100).toFixed(1);
            const pOld = ((oldSucc / n) * 100).toFixed(1);
            const diff = (pNew - pOld).toFixed(1);

            svg.innerHTML = `
              <rect x="25" y="20" width="310" height="220" rx="10" fill="rgba(52,211,153,0.06)" stroke="rgba(52,211,153,0.3)"/>
              <text x="45" y="44" fill="#34d399" font-size="13" font-weight="700" font-family="Inter">New Drug Sample (True p = 85%)</text>
              <rect x="365" y="20" width="310" height="220" rx="10" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.3)"/>
              <text x="385" y="44" fill="#38bdf8" font-size="13" font-weight="700" font-family="Inter">Old Drug Sample (True p = 80%)</text>
              ${dotsHtml}
              <text x="45" y="225" fill="#cbd5e1" font-size="12" font-family="JetBrains Mono">Observed: ${newSucc}/${n} (${pNew}%)</text>
              <text x="385" y="225" fill="#cbd5e1" font-size="12" font-family="JetBrains Mono">Observed: ${oldSucc}/${n} (${pOld}%)</text>
            `;

            metrics.innerHTML = `
              <div class="metric-box">
                <span class="m-label">New Drug Observed</span>
                <span class="m-val" style="color:var(--accent-emerald)">${pNew}%</span>
                <span class="m-sub">Population target: 85%</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Old Drug Observed</span>
                <span class="m-val">${pOld}%</span>
                <span class="m-sub">Population target: 80%</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Observed Advantage</span>
                <span class="m-val" style="color:${diff >= 0 ? "var(--accent-amber)" : "var(--accent-rose)"}">${diff > 0 ? "+" : ""}${diff}%</span>
                <span class="m-sub">Fluctuates due to sample variation!</span>
              </div>
            `;
          } else {
            // Sulphur Monoxide sensor time series at same location
            let path = "";
            let pts = "";
            const vals = [];
            for (let i = 0; i < n; i++) {
              const v = 12 + (rand(i + 1) + rand(i + 200) - 1) * 4.5;
              vals.push(v);
              const x = 50 + (i / Math.max(1, n - 1)) * 610;
              const y = 135 - (v - 12) * 20;
              path += (i === 0 ? "M" : "L") + `${x.toFixed(1)},${y.toFixed(1)} `;
              pts += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#38bdf8"/>`;
            }
            const mean = vals.reduce((a, b) => a + b, 0) / n;
            const minV = Math.min(...vals);
            const maxV = Math.max(...vals);

            svg.innerHTML = `
              <line x1="40" y1="135" x2="670" y2="135" stroke="rgba(251,191,36,0.5)" stroke-dasharray="5 5" stroke-width="1.5"/>
              <text x="665" y="126" fill="#fbbf24" font-size="11" font-family="JetBrains Mono" text-anchor="end">True Local Mean = 12.0 ppm</text>
              <path d="${path}" fill="none" stroke="rgba(56,189,248,0.65)" stroke-width="2"/>
              ${pts}
              <text x="50" y="32" fill="#94a3b8" font-size="12" font-family="JetBrains Mono">Repeated Sulphur Monoxide (SO) Measurements at Identical Location</text>
            `;

            metrics.innerHTML = `
              <div class="metric-box">
                <span class="m-label">Sample Mean SO</span>
                <span class="m-val">${mean.toFixed(2)} ppm</span>
                <span class="m-sub">True location level: 12.00 ppm</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Min Measurement</span>
                <span class="m-val" style="color:var(--accent-emerald)">${minV.toFixed(2)} ppm</span>
                <span class="m-sub">Lowest reading at site</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Max Measurement</span>
                <span class="m-val" style="color:var(--accent-rose)">${maxV.toFixed(2)} ppm</span>
                <span class="m-sub">Highest reading at site</span>
              </div>
            `;
          }
        }

        nSlider.addEventListener("input", render);
        container.querySelector("#ch0m2-run").addEventListener("click", () => {
          trialSeed += 7;
          render();
        });
        container.querySelectorAll("[data-scen]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-scen]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            scenario = btn.dataset.scen;
            container.querySelector("#ch0m2-scen-label").textContent = btn.textContent;
            render();
          });
        });

        render();
      },
      liveCalc(container) {
        const nEl = container.querySelector("#ch0m2-n");
        const act = container.querySelector("[data-scen].active");
        const vals = container.querySelectorAll(".m-val");
        if (!nEl || !act || vals.length < 3) return [];
        const n = parseInt(nEl.value, 10);
        if (!n) return [];
        const num = (i) => parseFloat(vals[i].textContent);
        if (act.dataset.scen === "drug") {
          const pNew = num(0), pOld = num(1);
          if (!isFinite(pNew) || !isFinite(pOld)) return [];
          const sNew = Math.round((pNew * n) / 100);
          const sOld = Math.round((pOld * n) / 100);
          const diff = (pNew - pOld).toFixed(1);
          return [
            { label: "New drug: observed success rate", tex: String.raw`\hat{p}_{new} = \frac{x_{new}}{n} = \frac{${sNew}}{${n}} = ${pNew.toFixed(1)}\%` },
            { label: "Old drug: observed success rate", tex: String.raw`\hat{p}_{old} = \frac{x_{old}}{n} = \frac{${sOld}}{${n}} = ${pOld.toFixed(1)}\%` },
            { label: "Observed advantage", tex: String.raw`\hat{p}_{new} - \hat{p}_{old} = ${pNew.toFixed(1)}\% - ${pOld.toFixed(1)}\% = ${diff}\%` },
            { label: "True (population) difference", tex: String.raw`p_{new} - p_{old} = 85\% - 80\% = 5\%` }
          ];
        }
        const mean = num(0), minV = num(1), maxV = num(2);
        if (![mean, minV, maxV].every(isFinite)) return [];
        return [
          { label: "Sample mean of SO readings", tex: String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i,\; n = ${n} \;\Rightarrow\; \bar{x} = ${mean.toFixed(2)}\text{ ppm}` },
          { label: "Deviation from true level", tex: String.raw`\bar{x} - \mu = ${mean.toFixed(2)} - 12.00 = ${(mean - 12).toFixed(2)}\text{ ppm}` },
          { label: "Range of measurements", tex: String.raw`\max - \min = ${maxV.toFixed(2)} - ${minV.toFixed(2)} = ${(maxV - minV).toFixed(2)}\text{ ppm}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 0.3: Role of Probability & Production Line Defects (Slide 6–7)
    // ------------------------------------------------------------------------
    {
      id: "ch0-m3",
      num: "0.3",
      title: "Production Line Quality Control (5% Defect Example)",
      slides: "Slides 6–7 / 462",
      section: "Role of Probability",
      theoryTitle: "How Likely is an Observed Sample Outcome?",
      theoryLead:
        "Born from 16th–17th century gambling problems studied by Cardano, Pascal, Fermat, and Huygens, probability quantifies whether a sample outcome is acceptable or suspiciously extreme.",
      formulaLabel: "Slide 7 Production Line Calculation",
      formulaTex:
        "X \\sim B(100, 0.05) \\implies P(X \\ge 10) = \\sum_{k=10}^{100} \\binom{100}{k} (0.05)^k (0.95)^{100-k} = 0.0282",
      keyPoints: [
        "Suppose a manufacturing process has a baseline defect rate of p = 5% (0.05).",
        "In a sample of n = 100 products, we observe k = 10 defects.",
        "Because P(X ≥ 10) = 0.0282 (only 2.82% chance!), we find this result unacceptable and suspect the production line is out of calibration."
      ],
      exampleTitle: "Interactive 100-Product Inspector",
      exampleText:
        "Adjust the threshold k (default 10 defects) or baseline defect rate p (default 5%) to see the exact tail probability P(X ≥ k) and inspect the 100-unit batch.",
      labTitle: "Manufacturing Defect Tail-Probability Lab",
      labSubtitle: "Slide 7: P(X ≥ 10) = 0.0282 in a Sample of 100 Products",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Observed Defects (k in 100)</span>
                <span class="control-val" id="ch0m3-k-val">10 defects</span>
              </div>
              <input type="range" id="ch0m3-k" min="1" max="20" step="1" value="10">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Nominal Defect Rate (p)</span>
                <span class="control-val" id="ch0m3-p-val">5.0%</span>
              </div>
              <input type="range" id="ch0m3-p" min="1" max="15" step="0.5" value="5">
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch0m3-svg" viewBox="0 0 700 265"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Expected Defects E[X]</span>
                <span class="m-val" id="ch0m3-exp">5.0</span>
                <span class="m-sub">Out of n = 100 products</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Tail Prob P(X ≥ k)</span>
                <span class="m-val" style="color:var(--accent-rose)" id="ch0m3-tail">0.0282</span>
                <span class="m-sub" id="ch0m3-pct">2.82% chance</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Quality Verdict</span>
                <span class="m-val" id="ch0m3-verdict" style="color:var(--accent-rose)">UNACCEPTABLE</span>
                <span class="m-sub">Threshold α = 0.05</span>
              </div>
            </div>
          </div>
        `;

        const kSlider = container.querySelector("#ch0m3-k");
        const pSlider = container.querySelector("#ch0m3-p");
        const svg = container.querySelector("#ch0m3-svg");

        function binomPMF(n, k, p) {
          if (k < 0 || k > n) return 0;
          let coeff = 1;
          for (let i = 1; i <= k; i++) {
            coeff = (coeff * (n - i + 1)) / i;
          }
          return coeff * Math.pow(p, k) * Math.pow(1 - p, n - k);
        }

        function update() {
          const kObs = parseInt(kSlider.value, 10);
          const p = parseFloat(pSlider.value) / 100;
          const n = 100;

          container.querySelector("#ch0m3-k-val").textContent = `${kObs} defects`;
          container.querySelector("#ch0m3-p-val").textContent = `${(p * 100).toFixed(1)}%`;
          container.querySelector("#ch0m3-exp").textContent = (n * p).toFixed(1);

          const pmfs = [];
          let maxP = 0;
          for (let x = 0; x <= 24; x++) {
            const val = binomPMF(n, x, p);
            pmfs.push(val);
            if (val > maxP) maxP = val;
          }

          let cdfBefore = 0;
          for (let x = 0; x < kObs; x++) cdfBefore += binomPMF(n, x, p);
          const tailProb = Math.max(0, 1 - cdfBefore);

          container.querySelector("#ch0m3-tail").textContent = tailProb.toFixed(4);
          container.querySelector("#ch0m3-pct").textContent = `${(tailProb * 100).toFixed(2)}% chance by random luck`;

          const verdictEl = container.querySelector("#ch0m3-verdict");
          if (tailProb < 0.05) {
            verdictEl.textContent = "UNACCEPTABLE";
            verdictEl.style.color = "var(--accent-rose)";
          } else {
            verdictEl.textContent = "ACCEPTABLE";
            verdictEl.style.color = "var(--accent-emerald)";
          }

          // Left side: 10x10 product batch grid; Right side: PMF bar chart highlighting k >= kObs
          let gridHtml = `<text x="25" y="26" fill="#cbd5e1" font-size="12" font-weight="600">Batch of 100 Products (${kObs} Defective):</text>`;
          for (let i = 0; i < 100; i++) {
            const row = Math.floor(i / 10);
            const col = i % 10;
            const gx = 25 + col * 19;
            const gy = 40 + row * 19;
            const isDef = i < kObs;
            gridHtml += `<rect x="${gx}" y="${gy}" width="15" height="15" rx="3" fill="${
              isDef ? "#fb7185" : "rgba(56,189,248,0.18)"
            }" stroke="${isDef ? "#fb7185" : "rgba(56,189,248,0.4)"}"/>`;
          }

          let barsHtml = `
            <text x="255" y="26" fill="#cbd5e1" font-size="12" font-weight="600">Distribution of Defects X ~ B(100, ${(p * 100).toFixed(1)}%) — Red Tail: X ≥ ${kObs}</text>
            <line x1="250" y1="225" x2="680" y2="225" stroke="rgba(148,163,184,0.3)" stroke-width="1.5"/>
          `;

          for (let x = 0; x <= 22; x++) {
            const bx = 255 + x * 18.5;
            const bh = (pmfs[x] / Math.max(maxP, 0.01)) * 165;
            const by = 225 - bh;
            const isTail = x >= kObs;
            barsHtml += `
              <rect x="${bx}" y="${by}" width="14" height="${bh}" rx="2" fill="${
                isTail ? "#fb7185" : "rgba(56,189,248,0.65)"
              }"/>
              <text x="${bx + 7}" y="242" fill="${
                isTail ? "#fb7185" : "#94a3b8"
              }" font-size="9.5" font-family="JetBrains Mono" text-anchor="middle">${x}</text>
            `;
          }

          svg.innerHTML = gridHtml + barsHtml;
        }

        kSlider.addEventListener("input", update);
        pSlider.addEventListener("input", update);
        update();
      },
      liveCalc(container) {
        const kEl = container.querySelector("#ch0m3-k");
        const pEl = container.querySelector("#ch0m3-p");
        const expEl = container.querySelector("#ch0m3-exp");
        const tailEl = container.querySelector("#ch0m3-tail");
        const verEl = container.querySelector("#ch0m3-verdict");
        if (!kEl || !pEl || !expEl || !tailEl || !verEl) return [];
        const k = parseInt(kEl.value, 10);
        const p = parseFloat(pEl.value) / 100;
        const tail = parseFloat(tailEl.textContent);
        if (![k, p, tail].every(isFinite)) return [];
        const n = 100;
        const unacc = tail < 0.05;
        return [
          { label: "Expected defects", tex: String.raw`E[X] = np = ${n}\cdot ${p.toFixed(3)} = ${expEl.textContent.trim()}` },
          { label: "Tail probability (general form)", tex: String.raw`P(X \ge k) = 1 - \sum_{x=0}^{k-1}\binom{${n}}{x}(${p.toFixed(3)})^{x}(${(1 - p).toFixed(3)})^{${n}-x}` },
          { label: "With k substituted", tex: String.raw`P(X \ge ${k}) = 1 - P(X \le ${k - 1}) = ${tail.toFixed(4)} \;\;(${(parseFloat((container.querySelector("#ch0m3-pct") || {}).textContent) || tail * 100).toFixed(2)}\%)` },
          { label: "Decision against α = 0.05", tex: String.raw`${tail.toFixed(4)} ${unacc ? "<" : "\\ge"} 0.05 \;\Rightarrow\; \text{${verEl.textContent.trim()}}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 0.4: Paul the Octopus (World Cup 2010 — Slide 8)
    // ------------------------------------------------------------------------
    {
      id: "ch0-m4",
      num: "0.4",
      title: "Paul the Octopus: 8 World Cup Predictions",
      slides: "Slide 8 / 462",
      section: "Role of Probability",
      theoryTitle: "Paul the Octopus (World Cup 2010)",
      theoryLead:
        "During the 2010 World Cup in South Africa, the German octopus Paul correctly predicted 7 German matches plus the Holland vs. Spain final by choosing between two mussel boxes.",
      formulaLabel: "Multiplication of 8 Independent Guesses (Slide 8)",
      formulaTex:
        "P(8\\text{ correct}) = P(G_1)P(G_2)\\dots P(G_8) = (0.5)^8 = 0.00390625 = \\frac{1}{256}",
      keyPoints: [
        "Before each match, Paul chose randomly between two flag-marked mussel boxes (p = 0.5 per match).",
        "Assuming random independent guessing, the probability of 8 consecutive successes is 0.5⁸ = 0.00390625 (0.39%).",
        "Since this probability is so low, it is unlikely that he guessed alone without help (or subtle flag/food bias)!"
      ],
      exampleTitle: "Interactive 8-Match Mussel Box Simulator",
      exampleText:
        "Scrub through the number of matches k = 1 to 8 or let Paul guess randomly to see just how rare an 8/8 streak really is.",
      labTitle: "Paul the Octopus 8-Match Predictor Lab",
      labSubtitle: "Slide 8: P(8 correct) = 0.5⁸ = 0.00390625",
      renderLab(container) {
        const matches = [
          "GER vs AUS",
          "GER vs SRB",
          "GHA vs GER",
          "GER vs ENG",
          "ARG vs GER",
          "GER vs ESP",
          "URU vs GER",
          "NED vs ESP (Final)"
        ];

        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Number of Matches (k)</span>
                <span class="control-val" id="ch0m4-k-val">8 matches</span>
              </div>
              <input type="range" id="ch0m4-k" min="1" max="8" step="1" value="8">
            </div>
            <div class="control-group">
              <div class="control-label">
                <span>Test Paul's Luck</span>
                <span class="control-val" id="ch0m4-sim-stat">Paul's 2010 Streak (8/8)</span>
              </div>
              <div class="btn-row">
                <button class="btn-action primary" id="ch0m4-perfect">🐙 Show Paul's 8/8</button>
                <button class="btn-action" id="ch0m4-random">🎲 Random Octopus Guess</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <div class="octopus-grid" id="ch0m4-grid"></div>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Streak Probability (0.5ᵏ)</span>
                <span class="m-val" id="ch0m4-prob">0.00390625</span>
                <span class="m-sub" id="ch0m4-frac">1 in 256 octopuses</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Current Correct Boxes</span>
                <span class="m-val" style="color:var(--accent-emerald)" id="ch0m4-score">8 / 8</span>
                <span class="m-sub">Click any match card to flip</span>
              </div>
              <div class="metric-box">
                <span class="m-label">Percentage Chance</span>
                <span class="m-val" style="color:var(--accent-amber)" id="ch0m4-pct">0.391%</span>
                <span class="m-sub">Under pure random coin-flip</span>
              </div>
            </div>
          </div>
        `;

        let kCount = 8;
        let outcomes = new Array(8).fill(true);
        const kSlider = container.querySelector("#ch0m4-k");
        const grid = container.querySelector("#ch0m4-grid");

        function render() {
          container.querySelector("#ch0m4-k-val").textContent = `${kCount} match${kCount > 1 ? "es" : ""}`;
          const p = Math.pow(0.5, kCount);
          container.querySelector("#ch0m4-prob").textContent = p.toFixed(8).replace(/0+$/, "");
          container.querySelector("#ch0m4-frac").textContent = `1 in ${Math.pow(2, kCount)} chance`;
          container.querySelector("#ch0m4-pct").textContent = `${(p * 100).toFixed(3)}%`;

          let correctCount = 0;
          let cardsHtml = "";
          for (let i = 0; i < kCount; i++) {
            const won = outcomes[i];
            if (won) correctCount++;
            cardsHtml += `
              <div class="match-card ${won ? "won" : "lost"}" data-idx="${i}">
                <div style="font-size:10px;font-family:var(--font-mono);color:var(--text-muted)">MATCH G${i + 1}</div>
                <div style="font-size:12.5px;font-weight:700;margin:4px 0;">${matches[i]}</div>
                <div style="font-size:18px;margin:4px 0;">${won ? "🐙 ✅" : "🐙 ❌"}</div>
                <div style="font-size:11px;font-family:var(--font-mono);color:${
                  won ? "var(--accent-emerald)" : "var(--accent-rose)"
                }">P(G${i + 1}) = 0.5</div>
              </div>
            `;
          }
          grid.innerHTML = cardsHtml;
          container.querySelector("#ch0m4-score").textContent = `${correctCount} / ${kCount}`;

          grid.querySelectorAll(".match-card").forEach((card) => {
            card.addEventListener("click", () => {
              const idx = parseInt(card.dataset.idx, 10);
              outcomes[idx] = !outcomes[idx];
              render();
            });
          });
        }

        kSlider.addEventListener("input", () => {
          kCount = parseInt(kSlider.value, 10);
          render();
        });

        container.querySelector("#ch0m4-perfect").addEventListener("click", () => {
          outcomes = new Array(8).fill(true);
          container.querySelector("#ch0m4-sim-stat").textContent = "Paul's 2010 Streak (All Correct)";
          render();
        });

        container.querySelector("#ch0m4-random").addEventListener("click", () => {
          outcomes = outcomes.map(() => Math.random() < 0.5);
          const hits = outcomes.slice(0, kCount).filter(Boolean).length;
          container.querySelector("#ch0m4-sim-stat").textContent = `Random Guess: ${hits}/${kCount}`;
          render();
        });

        render();
      },
      liveCalc(container) {
        const kEl = container.querySelector("#ch0m4-k");
        const probEl = container.querySelector("#ch0m4-prob");
        const pctEl = container.querySelector("#ch0m4-pct");
        const scoreEl = container.querySelector("#ch0m4-score");
        if (!kEl || !probEl || !pctEl || !scoreEl) return [];
        const k = parseInt(kEl.value, 10);
        const p = Math.pow(0.5, k);
        if (!isFinite(k) || !isFinite(p)) return [];
        const hits = scoreEl.textContent.split("/")[0].trim();
        return [
          { label: "Probability of k correct guesses", tex: String.raw`P(k\text{ correct}) = \prod_{i=1}^{k} P(G_i) = (0.5)^{${k}} = ${probEl.textContent.trim()}` },
          { label: "As a fraction", tex: String.raw`\frac{1}{2^{${k}}} = \frac{1}{${Math.pow(2, k)}}` },
          { label: "As a percentage", tex: String.raw`P \cdot 100\% = ${p.toPrecision(6).replace(/0+$/, "")} \cdot 100\% = ${pctEl.textContent.trim().replace("%", "\\%")}` },
          { label: "Correct boxes currently shown", tex: String.raw`\text{correct} = ${hits}\ \text{of}\ k = ${k}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 0.5: Population <-> Sample & Sampling Strategies (Slides 9–11)
    // ------------------------------------------------------------------------
    {
      id: "ch0-m5",
      num: "0.5",
      title: "Sampling Strategies: SRS vs. Stratified Sampling",
      slides: "Slides 9–11 / 462",
      section: "Combination of Probability & Statistics",
      theoryTitle: "How Probability and Statistical Inference Work Together",
      theoryLead:
        "Probability reasons from Population → Sample (deduction). Statistical Inference reasons from Sample → Population (induction under uncertainty and reliability constraints).",
      formulaLabel: "The Two-Way Bridge (Slides 9–11)",
      formulaTex:
        "\\text{Population } \\Omega \\;\\xrightarrow{\\text{Sampling (Probability)}}\\; \\text{Sample } S \\;\\xrightarrow{\\text{Inference (Uncertainty and Reliability)}}\\; \\text{Population } \\Omega",
      keyPoints: [
        "Simple Random Sampling (SRS): Every individual is selected randomly and independently to represent the full population.",
        "Stratified Random Sampling: The population is divided into homogeneous strata, and random samples are drawn proportionally from each stratum to reduce variability.",
        "Experimental Design / Observational Study: Structured protocols to reduce scientific variability."
      ],
      exampleTitle: "Interactive Sampling Comparison",
      exampleText:
        "Compare Simple Random Sampling vs. Stratified Random Sampling across 3 population strata. Watch how Stratified Sampling eliminates subgroup imbalance and reduces variability!",
      labTitle: "Simple Random vs. Stratified Sampling Visualizer",
      labSubtitle: "Slides 9–11: Reducing Variability in Scientific Data",
      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Sampling Method</span>
                <span class="control-val" id="ch0m5-method-label">Simple Random Sampling</span>
              </div>
              <div class="btn-row">
                <button class="btn-action active" data-method="srs">Simple Random (SRS)</button>
                <button class="btn-action" data-method="strat">Stratified Random</button>
                <button class="btn-action primary" id="ch0m5-draw">↻ Draw New Sample (n=12)</button>
              </div>
            </div>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch0m5-svg" viewBox="0 0 700 265"></svg>
            <div class="metric-strip" id="ch0m5-metrics"></div>
          </div>
        `;

        let method = "srs";
        let drawSeed = 1;
        const svg = container.querySelector("#ch0m5-svg");
        const metrics = container.querySelector("#ch0m5-metrics");

        // Population of 48 units split into 3 strata: 16 Cyan (mean 30), 16 Indigo (mean 50), 16 Emerald (mean 70)
        const pop = [];
        for (let i = 0; i < 48; i++) {
          const stratum = Math.floor(i / 16); // 0, 1, 2
          const val = (stratum === 0 ? 30 : stratum === 1 ? 50 : 70) + ((i % 4) - 1.5) * 2;
          pop.push({ id: i, stratum, val });
        }

        function drawSample() {
          const selected = new Set();
          if (method === "srs") {
            const indices = pop.map((_, idx) => idx);
            indices.sort((a, b) => Math.sin(a * 17.3 + drawSeed * 43.1) - Math.sin(b * 17.3 + drawSeed * 43.1));
            indices.slice(0, 12).forEach((id) => selected.add(id));
          } else {
            // Stratified: exactly 4 from each stratum of 16
            for (let s = 0; s < 3; s++) {
              const sIndices = pop.filter((p) => p.stratum === s).map((p) => p.id);
              sIndices.sort((a, b) => Math.sin(a * 29.7 + drawSeed * 61.3) - Math.sin(b * 29.7 + drawSeed * 61.3));
              sIndices.slice(0, 4).forEach((id) => selected.add(id));
            }
          }

          const colors = ["#38bdf8", "#818cf8", "#34d399"];
          let html = `
            <rect x="20" y="20" width="380" height="225" rx="12" fill="rgba(15,23,42,0.8)" stroke="rgba(148,163,184,0.25)"/>
            <text x="38" y="44" fill="#f8fafc" font-size="13" font-weight="700">Population Ω (N = 48 across 3 Strata)</text>

            <path d="M 412 130 L 458 130" stroke="#38bdf8" stroke-width="2.5" marker-end="url(#arrow)"/>
            <text x="435" y="118" fill="#38bdf8" font-size="10" font-family="JetBrains Mono" text-anchor="middle">Sample</text>
            <path d="M 458 155 L 412 155" stroke="#c084fc" stroke-width="2.5"/>
            <text x="435" y="172" fill="#c084fc" font-size="10" font-family="JetBrains Mono" text-anchor="middle">Inference</text>

            <rect x="470" y="20" width="210" height="225" rx="12" fill="rgba(15,23,42,0.8)" stroke="rgba(56,189,248,0.35)"/>
            <text x="488" y="44" fill="#f8fafc" font-size="13" font-weight="700">Selected Sample (n = 12)</text>
          `;

          const counts = [0, 0, 0];
          let sum = 0;
          let sampIdx = 0;

          pop.forEach((p, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            const cx = 52 + col * 44;
            const cy = 72 + row * 28;
            const isSel = selected.has(p.id);
            const c = colors[p.stratum];

            html += `
              <circle cx="${cx}" cy="${cy}" r="${isSel ? 9 : 6}" fill="${c}" opacity="${isSel ? 1 : 0.28}" stroke="${
                isSel ? "#ffffff" : "none"
              }" stroke-width="2"/>
            `;

            if (isSel) {
              counts[p.stratum]++;
              sum += p.val;
              const scol = sampIdx % 3;
              const srow = Math.floor(sampIdx / 3);
              const scx = 515 + scol * 58;
              const scy = 82 + srow * 38;
              html += `
                <circle cx="${scx}" cy="${scy}" r="11" fill="${c}" stroke="#fff" stroke-width="1.5"/>
                <text x="${scx}" y="${scy + 4}" fill="#070b14" font-size="10" font-weight="800" font-family="JetBrains Mono" text-anchor="middle">${p.val.toFixed(0)}</text>
              `;
              sampIdx++;
            }
          });

          svg.innerHTML = html;
          const sampMean = sum / 12;

          metrics.innerHTML = `
            <div class="metric-box">
              <span class="m-label">Strata Balance in Sample</span>
              <span class="m-val">${counts[0]} : ${counts[1]} : ${counts[2]}</span>
              <span class="m-sub">${method === "strat" ? "Guaranteed 4:4:4 balance!" : "Randomly fluctuates in SRS"}</span>
            </div>
            <div class="metric-box">
              <span class="m-label">Sample Mean (x̄)</span>
              <span class="m-val" style="color:var(--accent-emerald)">${sampMean.toFixed(2)}</span>
              <span class="m-sub">True Population Mean μ = 50.00</span>
            </div>
            <div class="metric-box">
              <span class="m-label">Sampling Error |x̄ − μ|</span>
              <span class="m-val" style="color:var(--accent-amber)">${Math.abs(sampMean - 50).toFixed(2)}</span>
              <span class="m-sub">Stratification reduces variance</span>
            </div>
          `;
        }

        container.querySelector("#ch0m5-draw").addEventListener("click", () => {
          drawSeed++;
          drawSample();
        });

        container.querySelectorAll("[data-method]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-method]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            method = btn.dataset.method;
            container.querySelector("#ch0m5-method-label").textContent = btn.textContent;
            drawSample();
          });
        });

        drawSample();
      },
      liveCalc(container) {
        const boxes = container.querySelectorAll(".m-val");
        if (boxes.length < 3) return [];
        const match = boxes[0].textContent.match(/(\d+)\s*:\s*(\d+)\s*:\s*(\d+)/);
        if (!match) return [];
        const bal = [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
        const mean = parseFloat(boxes[1].textContent);
        const err = parseFloat(boxes[2].textContent);
        if ([mean, err].some((v) => !isFinite(v))) return [];
        const sum = Math.round(mean * 12);
        const nTot = bal[0] + bal[1] + bal[2];
        return [
          { label: "Stratum counts in sample", tex: String.raw`n = n_1 + n_2 + n_3 = ${bal[0]} + ${bal[1]} + ${bal[2]} = ${nTot}` },
          { label: "Sample mean", tex: String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i = \frac{${sum}}{12} = ${mean.toFixed(2)}` },
          { label: "Sampling error", tex: String.raw`|\bar{x}-\mu| = |${mean.toFixed(2)} - 50| = ${err.toFixed(2)}` }
        ];
      }
    },

    // ------------------------------------------------------------------------
    // MOMENT 0.6: Discrete & Continuous / Qualitative & Quantitative (Slides 12–14)
    // ------------------------------------------------------------------------
    {
      id: "ch0-m6",
      num: "0.6",
      title: "Data Taxonomy: Quantitative vs. Qualitative Variables",
      slides: "Slides 12–14 / 462",
      section: "Discrete & Continuous Data",
      theoryTitle: "Classification of Population Variables",
      theoryLead:
        "A characteristic of a population is described by a variable. Selecting the right probability model depends on whether the variable is Quantitative (numerical) or Qualitative (categorical).",
      formulaLabel: "Complete Variable Hierarchy (Slides 12–14)",
      formulaTex:
        "\\text{Variable} \\begin{cases} \\mathbf{Quantitative}\\text{ (Measured/Counted)} \\implies \\text{Discrete } (\\mathbb{N}) \\;\\text{or}\\; \\text{Continuous } (\\mathbb{R}) \\\\ \\mathbf{Qualitative}\\text{ (Classified)} \\implies \\text{Nominal (Unordered)} \\;\\text{or}\\; \\text{Ordinal (Ordered)} \\end{cases}",
      keyPoints: [
        "Quantitative Discrete: Countable values — e.g., number of pregnancies of a woman, number of sick days in one year.",
        "Quantitative Continuous: Measured on a continuum — e.g., birthweight of a human, temperature.",
        "Qualitative Nominal: Unordered categories — e.g., eye color (blue, green, brown), gender (male, female).",
        "Qualitative Ordinal: Ordered categories — e.g., T-shirt size (S, M, L), questionnaire scale (very much agree → very much disagree)."
      ],
      exampleTitle: "Interactive Slide 12–14 Variable Explorer",
      exampleText:
        "Click each of the 4 variable types from Slides 12–14 to inspect its mathematical scale, valid operations, and live visual representation.",
      labTitle: "Interactive Variable Taxonomy Explorer",
      labSubtitle: "Slides 12–14: Discrete, Continuous, Nominal & Ordinal Data",
      liveCalc(container) {
        const act = container.querySelector(".btn-action.active");
        const type = act ? act.textContent.toLowerCase() : "discrete";
        if (type.includes("discrete")) {
          return [
            {
              label: "Discrete PMF Normalization (Slides 12–13)",
              tex: String.raw`\sum_{x \in \Omega} p(x) = 1, \quad p(x) = P(X = x) \ge 0`
            },
            {
              label: "Event Probability by Summation",
              tex: String.raw`P(X \in A) = \sum_{x \in A} p(x) \quad (\text{e.g., } P(X \ge 2) = p(2) + p(3) + \dots)`
            },
            {
              label: "Expected Value (Mean of Count Data)",
              tex: String.raw`\mu = E(X) = \sum_{x} x \cdot p(x)`
            }
          ];
        } else if (type.includes("continuous")) {
          return [
            {
              label: "Continuous Density Integration (Slides 12–13)",
              tex: String.raw`\int_{-\infty}^{\infty} f(x)\,dx = 1, \quad f(x) \ge 0`
            },
            {
              label: "Interval Probability (Area under PDF curve)",
              tex: String.raw`P(a \le X \le b) = \int_a^b f(x)\,dx = F(b) - F(a)`
            },
            {
              label: "Point Probability for Continuous Variables",
              tex: String.raw`P(X = c) = \int_c^c f(x)\,dx = 0 \quad (\text{exact points have probability 0})`
            }
          ];
        } else if (type.includes("nominal")) {
          return [
            {
              label: "Nominal Category Relative Frequency (Slide 14)",
              tex: String.raw`f_i = \frac{n_i}{n}, \quad \sum_{i=1}^k f_i = 1 \quad (\text{Unordered categories})`
            },
            {
              label: "Valid Central Measure",
              tex: String.raw`\text{Mode} = \arg\max_i f_i \quad (\text{Mean and Median are mathematically undefined})`
            }
          ];
        } else {
          return [
            {
              label: "Ordinal Cumulative Frequencies (Slide 14)",
              tex: String.raw`F(k) = \sum_{i \le k} f_i, \quad c_1 < c_2 < \dots < c_k \quad (\text{Ordered categories})`
            },
            {
              label: "Valid Median Rank",
              tex: String.raw`\text{Median} = \min \{k : F(k) \ge 0.5\} \quad (\text{Order is preserved})`
            }
          ];
        }
      },
      
      renderLab(container) {
        const types = {
          discrete: {
            title: "Quantitative • Discrete Variable",
            examples: "Number of pregnancies of a woman; Number of sick days in one year (Slide 13)",
            scale: "Isolated integer points {0, 1, 2, 3, ...} — gaps between values",
            ops: "Counting, Addition, Mean, Probability Mass Function p(x)",
            svg: `
              <line x1="60" y1="150" x2="640" y2="150" stroke="#475569" stroke-width="2"/>
              ${[0, 1, 2, 3, 4, 5, 6]
                .map(
                  (v, i) => `
                <line x1="${100 + i * 80}" y1="142" x2="${100 + i * 80}" y2="158" stroke="#94a3b8" stroke-width="2"/>
                <circle cx="${100 + i * 80}" cy="${150 - [35, 75, 95, 60, 30, 15, 8][i]}" r="8" fill="#38bdf8"/>
                <line x1="${100 + i * 80}" y1="150" x2="${100 + i * 80}" y2="${150 - [35, 75, 95, 60, 30, 15, 8][i]}" stroke="#38bdf8" stroke-width="3"/>
                <text x="${100 + i * 80}" y="182" fill="#f8fafc" font-family="JetBrains Mono" font-size="13" text-anchor="middle">${v}</text>
              `
                )
                .join("")}
              <text x="350" y="32" fill="#38bdf8" font-family="JetBrains Mono" font-size="12" text-anchor="middle">Discrete Count Scale: Isolated Integer Outcomes (No 1.5 pregnancies)</text>
            `
          },
          continuous: {
            title: "Quantitative • Continuous Variable",
            examples: "Birthweight of a human (kg); Temperature (°C) (Slide 13)",
            scale: "Any real number in an interval [a, b] ⊂ ℝ — uncountable continuum",
            ops: "Measurement, Integration over intervals ∫ f(x)dx, Quantiles",
            svg: `
              <line x1="60" y1="185" x2="640" y2="185" stroke="#475569" stroke-width="2"/>
              <path d="M 80 185 Q 210 180, 270 110 T 350 55 T 430 110 T 620 185" fill="rgba(52,211,153,0.2)" stroke="#34d399" stroke-width="3.5"/>
              <text x="350" y="32" fill="#34d399" font-family="JetBrains Mono" font-size="12" text-anchor="middle">Continuous Real Scale: Smooth Unbroken Continuum (e.g., Birthweight 2.50–4.50 kg)</text>
              <text x="150" y="212" fill="#94a3b8" font-family="JetBrains Mono" font-size="12" text-anchor="middle">2.5 kg</text>
              <text x="350" y="212" fill="#34d399" font-family="JetBrains Mono" font-size="12" text-anchor="middle">3.4582... kg</text>
              <text x="550" y="212" fill="#94a3b8" font-family="JetBrains Mono" font-size="12" text-anchor="middle">4.5 kg</text>
            `
          },
          nominal: {
            title: "Qualitative • Nominal Variable",
            examples: "Eye-color: blue, green, brown; Gender: male, female (Slide 14)",
            scale: "Distinct unordered categories — no natural ranking (< or > is meaningless)",
            ops: "Classification, Mode, Category Frequencies / Proportions",
            svg: `
              <g transform="translate(95, 55)">
                <rect x="0" y="0" width="145" height="120" rx="14" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="2"/>
                <circle cx="72" cy="48" r="22" fill="#38bdf8"/>
                <text x="72" y="98" fill="#f8fafc" font-size="14" font-weight="700" text-anchor="middle">Blue Eyes</text>
              </g>
              <g transform="translate(275, 55)">
                <rect x="0" y="0" width="145" height="120" rx="14" fill="rgba(52,211,153,0.15)" stroke="#34d399" stroke-width="2"/>
                <circle cx="72" cy="48" r="22" fill="#34d399"/>
                <text x="72" y="98" fill="#f8fafc" font-size="14" font-weight="700" text-anchor="middle">Green Eyes</text>
              </g>
              <g transform="translate(455, 55)">
                <rect x="0" y="0" width="145" height="120" rx="14" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2"/>
                <circle cx="72" cy="48" r="22" fill="#d97706"/>
                <text x="72" y="98" fill="#f8fafc" font-size="14" font-weight="700" text-anchor="middle">Brown Eyes</text>
              </g>
              <text x="350" y="32" fill="#c084fc" font-family="JetBrains Mono" font-size="12" text-anchor="middle">Nominal Categories: Equal Status, No Intrinsic Ordering (Blue ≠ '>' Green)</text>
            `
          },
          ordinal: {
            title: "Qualitative • Ordinal Variable",
            examples: "T-shirt size (S, M, L); Questionnaire: very much disagree ≺ disagree ≺ agree ≺ very much agree (Slide 14)",
            scale: "Ordered categories — clear ranking, but numeric distance between ranks is not fixed",
            ops: "Classification, Ranking (<, >), Median Category, Cumulative Proportions",
            svg: `
              <text x="350" y="32" fill="#fbbf24" font-family="JetBrains Mono" font-size="12" text-anchor="middle">Ordinal Scale: Meaningful Order (S ≺ M ≺ L), Non-Numeric Intervals</text>
              ${[
                { lbl: "Very Much Disagree", sub: "Rank 1 (S)", col: "#fb7185", h: 55 },
                { lbl: "Disagree", sub: "Rank 2 (M)", col: "#fbbf24", h: 80 },
                { lbl: "Agree", sub: "Rank 3 (L)", col: "#38bdf8", h: 105 },
                { lbl: "Very Much Agree", sub: "Rank 4 (XL)", col: "#34d399", h: 130 }
              ]
                .map(
                  (item, idx) => `
                <rect x="${65 + idx * 148}" y="${195 - item.h}" width="125" height="${item.h}" rx="10" fill="rgba(21,32,59,0.85)" stroke="${item.col}" stroke-width="2"/>
                <text x="${127 + idx * 148}" y="${195 - item.h + 26}" fill="${item.col}" font-size="11" font-weight="700" text-anchor="middle">${item.sub}</text>
                <text x="${127 + idx * 148}" y="218" fill="#cbd5e1" font-size="11" text-anchor="middle">${item.lbl}</text>
              `
                )
                .join("")}
            `
          }
        };

        container.innerHTML = `
          <div class="btn-row">
            <button class="btn-action active" data-vtype="discrete">1. Quantitative Discrete</button>
            <button class="btn-action" data-vtype="continuous">2. Quantitative Continuous</button>
            <button class="btn-action" data-vtype="nominal">3. Qualitative Nominal</button>
            <button class="btn-action" data-vtype="ordinal">4. Qualitative Ordinal</button>
          </div>

          <div class="lab-canvas-card">
            <svg class="svg-stage" id="ch0m6-svg" viewBox="0 0 700 245"></svg>
            <div class="metric-strip" id="ch0m6-info"></div>
          </div>
        `;

        function selectType(key) {
          const info = types[key];
          container.querySelector("#ch0m6-svg").innerHTML = info.svg;
          container.querySelector("#ch0m6-info").innerHTML = `
            <div class="metric-box">
              <span class="m-label">Variable Classification</span>
              <span class="m-val" style="font-size:15px;">${info.title}</span>
              <span class="m-sub">${info.examples}</span>
            </div>
            <div class="metric-box">
              <span class="m-label">Mathematical Scale</span>
              <span class="m-val" style="font-size:14px;color:var(--accent-emerald)">${info.scale}</span>
              <span class="m-sub">Allowed: ${info.ops}</span>
            </div>
          `;
        }

        container.querySelectorAll("[data-vtype]").forEach((btn) => {
          btn.addEventListener("click", () => {
            container.querySelectorAll("[data-vtype]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            selectType(btn.dataset.vtype);
          });
        });

        selectType("discrete");
      }
    }
  ]
};
