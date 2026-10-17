# Developer Reference: Creating Chapters, Moments & Live Labs

This guide serves as the definitive reference for creating and registering new chapters and interactive moments in the **Hasselt CPS Interactive Presentation Platform**.

---

## 1. Architectural Overview & System Lifecycle

The platform is built as a zero-dependency, vanilla ES6 modular web application powered by **KaTeX** for mathematical rendering.

```
├── index.html                   # Shell: Top nav, left theory pane, splitter, right lab pane, scrubber
├── styles.css                   # Design system: Cyberpunk/Dark-Navy theme, CSS variables, math-bold badges
├── app.js                       # Controller: Chapter router, moment scrubber, live calculation observer
├── chapters/
│   ├── chapter0.js              # window.CHAPTER_0
│   ├── chapter1.js              # window.CHAPTER_1
│   ├── chapter2.js              # window.CHAPTER_2
│   ├── chapter3.js              # window.CHAPTER_3
│   ├── chapter4.js              # window.CHAPTER_4
│   ├── chapter5.js              # window.CHAPTER_5
│   └── chapterX.js              # New Chapter Module (window.CHAPTER_X)
└── SlidesCourse2026-2027ChapterX.pdf # Course slide deck for this chapter
```

### 3-Step Registration to Add a New Chapter Tab

To register a new chapter (e.g., Chapter 6):

1. **Create the file**: `chapters/chapter6.js` and assign it to `window.CHAPTER_6`.
2. **Include in `index.html`**: Add `<script src="chapters/chapter6.js"></script>` before `app.js`.
3. **Register in `app.js`**: Add `window.CHAPTER_6` to the `CHAPTERS` array at the top of `app.js`:
   ```javascript
   const CHAPTERS = [
     window.CHAPTER_0,
     window.CHAPTER_1,
     window.CHAPTER_2,
     window.CHAPTER_3,
     window.CHAPTER_4,
     window.CHAPTER_5,
     window.CHAPTER_6
   ].filter(Boolean);
   ```

---

## 2. UI Layout Contract & Component Hierarchy

The screen is split into two primary panes separated by a draggable splitter:

### Left Theory Pane (Theory & Analytical Insights)
1. **Slide Meta Bar**: Slide numbers (e.g., `Slides 1–8 / 462`) and section tag.
2. **Theory Header & Lead**: Concept title and introductory theory paragraph.
3. **Core Formula Box**: Main KaTeX theoretical equation.
4. **Interactive Guide Callout** (Purple Card): Dynamic title (`exampleTitle`) and concise simulation instructions (`exampleText`).
5. **Problem Setup & Simulation Guide** (Cyan Card): Analytical context and lab guidance.
6. **Key Analytical Conclusions & Exam Insights** (Amber Card): Slide takeaways, key equations, and exam insights rendered with high-contrast amber arrow markers (`▸`).

### Pane Splitter
- A draggable vertical divider (`#pane-splitter`) allows users to resize the panes horizontally. Double-clicking snaps back to the 50/50 balance, and width preference is saved in `localStorage`.

### Right Laboratory Pane (Interactive Canvas & Live Calculator)
1. **Lab Header**: Glowing status indicator with moment lab title and subtitle.
2. **Interactive Stage (`renderLab`)**: Sliders, toggle buttons, SVG diagrams/charts, and metric cards.
3. **Live Calculation Panel (`liveCalc`)**: Glowing green dot indicator displaying real-time formula evaluation with plugged-in numbers updating synchronously as controls change.

---

## 3. Moment Data Schema Reference

Every moment object inside `CHAPTER_X.moments` must conform to the following schema:

```javascript
{
  // --- NAVIGATION & METADATA ---
  id: "ch6-m1",                          // Unique string identifier
  num: "6.1",                            // Display number (e.g. 6.1)
  slides: "Slides 1–10 / 462",           // Slide deck page range
  section: "6.1 Point Estimation",       // Slide section name
  title: "Maximum Likelihood Estimation",// Short title for scrubber and sidebar

  // --- THEORY CONTENT ---
  theoryTitle: "Maximum Likelihood Estimators (MLE)",
  theoryLead: "Given an i.i.d. sample, the MLE finds the parameter value that maximizes the likelihood function L(θ).",
  formulaLabel: "Log-Likelihood Maximization Condition",
  formulaTex: String.raw`\frac{\partial}{\partial \theta} \ln L(\theta \mid \mathbf{x}) = 0 \quad\Longrightarrow\quad \hat{\theta}_{\text{MLE}}`,

  // --- TAKEAWAYS & CONCLUSIONS ---
  // Renders inside "Key Analytical Conclusions & Exam Insights" on the left pane:
  keyPoints: [
    "Likelihood Function: L(θ) = ∏ f(xᵢ; θ) evaluates joint probability under parameter θ.",
    "Log-Likelihood: Taking ln L(θ) simplifies products into sums: ln L(θ) = ∑ ln f(xᵢ; θ).",
    "Invariance Property (Slide 15): If θ̂ is the MLE of θ, then g(θ̂) is the MLE of g(θ)."
  ],

  // --- INTERACTIVE GUIDE CALLOUT ---
  exampleTitle: "Interactive Likelihood Surface Visualizer",
  exampleText: "Drag the sample mean slider and sample size n to observe how the log-likelihood peak sharpens around the true parameter θ.",

  // --- OPTIONAL OVERRIDES ---
  // problemSetup: Optional custom string to override the default "Problem Setup & Simulation Guide" card.
  // conclusions: Optional array/string to override the default "Key Analytical Conclusions" card.

  // --- LAB & SIMULATION ---
  labTitle: "Log-Likelihood Optimization Stage",
  labSubtitle: "Interactive Parameter Search for Exponential & Normal Models",

  // --- INTERACTIVE LAB RENDERER ---
  renderLab(container) {
    // 1. Mount HTML (controls, SVG stage, metric cards)
    // 2. Attach event listeners
    // 3. Render initial chart state
  },

  // --- DYNAMIC LIVE CALCULATION ENGINE ---
  liveCalc(container) {
    // Reads slider/input values from container, computes numbers, and returns KaTeX rows:
    return [
      { label: "Step description", tex: String.raw`\text{Formula} = \text{Plugged Values} = \text{Result}` }
    ];
  }
}
```

---

## 4. Building the Live Calculation Engine (`liveCalc`)

The platform includes an automated DOM observer: whenever any slider moves, button toggles, or input changes inside `labMountEl`, `m.liveCalc(labMountEl)` is re-evaluated immediately.

### Rules for Writing `liveCalc`:
1. **Return Type**: Must return an array of objects: `[{ label: string, tex: string }, ...]`.
2. **Null Safety**: Sliders or metric spans might momentarily be unmounted during transitions. Always guard queries:
   ```javascript
   const slider = container.querySelector("#param-slider");
   if (!slider) return [];
   const val = parseFloat(slider.value);
   if (isNaN(val)) return [];
   ```
3. **KaTeX Percentage Escaping**: Raw `%` characters act as KaTeX comments and break formulas! Always escape percentages:
   ```javascript
   String.raw`${(p * 100).toFixed(1)}\%` // Correct
   ```
4. **Step-by-Step Representation**: Always show the theoretical formula, then the plugged-in values, then the final result:
   ```javascript
   {
     label: "Sample variance calculation",
     tex: String.raw`s^2 = \frac{1}{n-1}\sum (x_i - \bar{x})^2 = \frac{1}{${n}-1}(${ss.toFixed(2)}) = ${s2.toFixed(3)}`
   }
   ```
5. **String Safety**: Use `String.raw` for template strings so LaTeX backslashes (`\frac`, `\sum`, `\sqrt`) do not get swallowed.

---

## 5. Rich Math & Typography System

The application automatically parses math symbols, sets, and formulas in theory text, takeaways, and callouts via `formatRichMath(text)`:

- **Bold White Math Badges** (`.math-bold`): High-contrast `#ffffff` text with a subtle dark backdrop and border.
- **Auto-detected patterns**:
  - Sets: `Ω = {H, T}`, `{0, 1, 2}`, `{c, s}³`
  - Greek set relations: `ω ∈ Ω`, `x ∈ ℝ`
  - Probability statements: `P(A ∪ B) = P(A) + P(B) − P(A ∩ B)`
  - Distributions: `X ~ B(n, p)`, `X ~ N(μ, σ²)`
- **Manual Inline Code**: Wrapping any text in backticks (e.g. `` `λ = 2.5` ``) automatically converts it to a `.math-bold` badge.

---

## 6. Standard Interactive Lab CSS Components

When writing `renderLab(container)`, use the platform's standardized CSS classes:

### Controls Grid
```html
<div class="controls-grid">
  <div class="control-group">
    <div class="control-label">
      <span>Parameter Label</span>
      <span class="control-val" id="my-slider-val">5.0</span>
    </div>
    <input type="range" id="my-slider" min="1" max="10" step="0.5" value="5">
  </div>
  <div class="control-group">
    <div class="control-label"><span>Filter Options</span></div>
    <div class="btn-row">
      <button class="btn-action active" data-opt="1">Option A</button>
      <button class="btn-action" data-opt="2">Option B</button>
    </div>
  </div>
</div>
```

### Canvas & Metrics Strip
```html
<div class="lab-canvas-card">
  <svg class="svg-stage" id="my-svg" viewBox="0 0 700 260"></svg>
  <div class="metric-strip">
    <div class="metric-box">
      <span class="m-label">Sample Mean (x̄)</span>
      <span class="m-val" id="metric-mean">12.40</span>
      <span class="m-sub">Observed empirical average</span>
    </div>
    <div class="metric-box">
      <span class="m-label">Critical Value (z)</span>
      <span class="m-val" style="color:var(--accent-amber)" id="metric-z">1.96</span>
      <span class="m-sub">95% two-tailed cutoff</span>
    </div>
  </div>
</div>
```

---

## 7. Ready-to-Use Boilerplate Template (`chapters/chapterX.js`)

Copy this template to create a new chapter instantly:

```javascript
// ============================================================================
// CHAPTER X: [CHAPTER TITLE]
// ============================================================================

window.CHAPTER_X = {
  id: "chX",
  badge: "Ch X",
  title: "Chapter X: [Chapter Title]",
  subtitle: "Slides [Start–End] • [Core Topics Covered]",
  pdfFile: "SlidesCourse2026-2027ChapterX.pdf",
  moments: [
    // ------------------------------------------------------------------------
    // MOMENT X.1: [Moment Title]
    // ------------------------------------------------------------------------
    {
      id: "chX-m1",
      num: "X.1",
      title: "Moment Title",
      slides: "Slides 1–5 / 462",
      section: "X.1 Section Name",
      theoryTitle: "Theoretical Title",
      theoryLead: "Clear explanation of the theory and principles being explored.",
      formulaLabel: "Governing Formula Name",
      formulaTex: String.raw`E[X] = \sum_{x} x \cdot P(X = x)`,
      keyPoints: [
        "Takeaway 1: Essential principle and definition.",
        "Takeaway 2: Slide-specific exam insight.",
        "Takeaway 3: Important mathematical boundary condition."
      ],
      exampleTitle: "Interactive Lab Guide Title",
      exampleText: "Adjust the sliders on the right to observe the response in real time.",
      labTitle: "Interactive Visualizer Title",
      labSubtitle: "Slides X–Y: Visualizing the Effect of Parameter Variations",

      renderLab(container) {
        container.innerHTML = `
          <div class="controls-grid">
            <div class="control-group">
              <div class="control-label">
                <span>Parameter (θ)</span>
                <span class="control-val" id="chXm1-val">2.0</span>
              </div>
              <input type="range" id="chXm1-slider" min="0.1" max="5" step="0.1" value="2.0">
            </div>
          </div>
          <div class="lab-canvas-card">
            <svg class="svg-stage" id="chXm1-svg" viewBox="0 0 700 240"></svg>
            <div class="metric-strip">
              <div class="metric-box">
                <span class="m-label">Calculated Metric</span>
                <span class="m-val" id="chXm1-metric">0.50</span>
                <span class="m-sub">Theoretical expectation</span>
              </div>
            </div>
          </div>
        `;

        const slider = container.querySelector("#chXm1-slider");
        const valDisp = container.querySelector("#chXm1-val");
        const metricDisp = container.querySelector("#chXm1-metric");
        const svg = container.querySelector("#chXm1-svg");

        function draw() {
          const theta = parseFloat(slider.value);
          valDisp.textContent = theta.toFixed(1);
          const result = 1 / theta;
          metricDisp.textContent = result.toFixed(3);

          // SVG visual rendering
          svg.innerHTML = `
            <line x1="50" y1="200" x2="650" y2="200" stroke="#334155" stroke-width="2"/>
            <circle cx="${100 + theta * 80}" cy="${200 - result * 150}" r="8" fill="#38bdf8"/>
          `;
        }

        slider.addEventListener("input", draw);
        draw();
      },

      liveCalc(container) {
        const slider = container.querySelector("#chXm1-slider");
        if (!slider) return [];
        const theta = parseFloat(slider.value);
        if (isNaN(theta) || theta === 0) return [];
        const result = 1 / theta;

        return [
          {
            label: "Expected value evaluation",
            tex: String.raw`E[X] = \frac{1}{\theta} = \frac{1}{${theta.toFixed(1)}} = ${result.toFixed(3)}`
          }
        ];
      }
    }
  ]
};
```

---

## 8. Verification & Quality Checklist

Whenever adding or updating moments, run these checks:

1. **Syntax Check**:
   ```bash
   node --check chapters/chapterX.js app.js
   ```
2. **KaTeX Check**:
   - Ensure all `formulaTex` and `liveCalc` `tex` strings use `String.raw` or properly escaped backslashes (`\\frac`, `\\sum`).
   - Check that all literal percentage symbols are escaped as `\\%`.
3. **Null-Safety Check**:
   - Ensure `liveCalc` returns `[]` gracefully if selectors fail or DOM elements are not yet mounted.
4. **Single-Source Takeaways**:
   - Keep takeaways exclusively in `m.keyPoints`. The left pane will automatically present them inside the **Key Analytical Conclusions & Exam Insights** card.
