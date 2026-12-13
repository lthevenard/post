// ============================================================================
// Normas Receita — Linear trend with confidence band
// ============================================================================
//
// Equivalent of ggplot2::geom_smooth(method = "lm") with the default
// 95% confidence interval for the fitted mean.

/**
 * log Gamma (Lanczos approximation).
 * @param {number} x
 * @returns {number}
 */
function logGamma(x) {
  const c = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  x -= 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += c[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/**
 * Continued fraction for the incomplete beta function (modified Lentz).
 */
function betaContinuedFraction(a, b, x) {
  const EPS = 1e-14;
  const FPMIN = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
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
}

/**
 * Regularized incomplete beta I_x(a, b).
 */
function incompleteBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) return (bt * betaContinuedFraction(a, b, x)) / a;
  return 1 - (bt * betaContinuedFraction(b, a, 1 - x)) / b;
}

/**
 * CDF of Student's t distribution.
 * @param {number} t
 * @param {number} df
 * @returns {number}
 */
export function tCdf(t, df) {
  const ib = incompleteBeta(df / (df + t * t), df / 2, 0.5);
  return t >= 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

/**
 * Quantile of Student's t distribution (stats::qt), p in (0.5, 1).
 * @param {number} p
 * @param {number} df
 * @returns {number}
 */
export function tQuantile(p, df) {
  let lo = 0;
  let hi = 1;
  while (tCdf(hi, df) < p) hi *= 2;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (tCdf(mid, df) < p) lo = mid;
    else hi = mid;
    if (hi - lo < 1e-12) break;
  }
  return (lo + hi) / 2;
}

/**
 * Ordinary least squares fit of y on x, evaluated on a grid over [min(x), max(x)],
 * with the confidence interval for the fitted mean.
 * Returns null when there are fewer than two distinct x values.
 * @param {number[]} xs
 * @param {number[]} ys
 * @param {{level?: number, points?: number}} [opts]
 * @returns {null | {x:number[], fit:number[], lower:number[]|null, upper:number[]|null, slope:number, intercept:number}}
 */
export function linearTrend(xs, ys, { level = 0.95, points = 80 } = {}) {
  const px = [];
  const py = [];
  for (let i = 0; i < xs.length; i++) {
    if (Number.isFinite(xs[i]) && Number.isFinite(ys[i])) {
      px.push(xs[i]);
      py.push(ys[i]);
    }
  }
  const n = px.length;
  if (n < 2) return null;
  const xbar = px.reduce((s, v) => s + v, 0) / n;
  const ybar = py.reduce((s, v) => s + v, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (px[i] - xbar) ** 2;
    sxy += (px[i] - xbar) * (py[i] - ybar);
  }
  if (sxx === 0) return null;
  const slope = sxy / sxx;
  const intercept = ybar - slope * xbar;

  let sse = 0;
  for (let i = 0; i < n; i++) sse += (py[i] - (intercept + slope * px[i])) ** 2;
  const df = n - 2;
  const s = df > 0 ? Math.sqrt(sse / df) : NaN;
  const tq = df > 0 ? tQuantile(1 - (1 - level) / 2, df) : NaN;

  const xmin = Math.min(...px);
  const xmax = Math.max(...px);
  const gx = [];
  const fit = [];
  const lower = [];
  const upper = [];
  for (let k = 0; k < points; k++) {
    const x = xmin + ((xmax - xmin) * k) / (points - 1);
    const f = intercept + slope * x;
    const se = s * Math.sqrt(1 / n + (x - xbar) ** 2 / sxx);
    gx.push(x);
    fit.push(f);
    lower.push(f - tq * se);
    upper.push(f + tq * se);
  }
  const hasBand = df > 0;
  return {
    x: gx,
    fit,
    lower: hasBand ? lower : null,
    upper: hasBand ? upper : null,
    slope,
    intercept,
  };
}
