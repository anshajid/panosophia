/* timescale.js — the year -> y mapping, and nothing else.
 *
 * The whole point of isolating this file is that the curve is a judgement call which will be
 * retuned as content arrives. No other file should contain arithmetic on years.
 *
 * THE CURVE: y is linear in log10(age), where age is years before a fixed reference year.
 *
 *     y(year) = (log10(age) - log10(BASE_AGE)) * PX_PER_DECADE,  age = REF_YEAR - year
 *
 * Why logarithmic rather than linear or piecewise:
 *
 *   A linear scale is unusable. Acheulean toolmaking to 0 CE is 1.76 million years; the whole of
 *   written history from Uruk to 0 CE is 3,200 of them, 0.18% of the span. On a linear axis every
 *   written node lands on one pixel row and the tree is a flat band with one dot far below it.
 *
 *   Log-of-age gives each *multiplication* of age the same height, which matches how the density
 *   of what we can actually record scales. Concretely, at the settings below:
 *
 *     1,760,000 -> 20,000 years ago   (1.74 million years)  ~1,740 px
 *        20,000 ->  5,200 years ago   (14,800 years)          ~530 px
 *         5,200 ->  2,000 years ago   (3,200 years)           ~370 px
 *
 *   So the 3,200 years containing most of the nodes get roughly a fifth of the height of the 1.74
 *   million years containing six. Per year, recent time is expanded about 200x relative to deep
 *   prehistory — which is the requirement, and it falls out of one constant rather than a table of
 *   hand-tuned era boundaries.
 *
 *   A piecewise-linear scale with per-era pixel rates was the alternative. It gives finer control
 *   but every boundary is an editorial decision that has to be defended and retuned as content
 *   crosses it, and it puts visible kinks in the axis. One constant is easier to argue about.
 *
 * TUNING: PX_PER_DECADE is the only knob that changes proportions. Raising it stretches everything
 * uniformly in log space. BASE_AGE only shifts the origin — it decides which year sits at y = 0.
 *
 * KNOWN LIMIT: this curve cannot represent the present. age -> 0 sends y -> -infinity, so REF_YEAR
 * must stay ahead of the newest node and MIN_AGE clamps the singularity. With modern leaf topics
 * this will need revisiting — probably by holding the last century linear and splicing it on.
 */

var Timescale = (function () {
  "use strict";

  var REF_YEAR       = 2000;  // "now" for the purpose of measuring age
  var BASE_AGE       = 2000;  // age placed at y = 0, i.e. the year 0 CE
  var PX_PER_DECADE  = 900;   // vertical pixels per 10x of age
  var MIN_AGE        = 1;     // clamp: log10(0) is undefined

  var LOG_BASE = Math.log(10);
  function log10(v) { return Math.log(v) / LOG_BASE; }

  /* Larger y is further down the screen and further into the past, so the graph grows
     upward out of deep time the way the live tree grows up out of its roots. */
  function yearToY(year) {
    var age = Math.max(REF_YEAR - year, MIN_AGE);
    return (log10(age) - log10(BASE_AGE)) * PX_PER_DECADE;
  }

  /* Inverse, for axis labelling. */
  function yToYear(y) {
    return REF_YEAR - Math.pow(10, y / PX_PER_DECADE + log10(BASE_AGE));
  }

  /* Human-readable year, for axis ticks and the detail panel. */
  function formatYear(year) {
    if (year <= -1000000) return (Math.round(-year / 100000) / 10) + "M BCE";
    if (year <= -10000)   return Math.round(-year / 1000) + ",000 BCE";
    if (year < 0)         return Math.abs(year) + " BCE";
    if (year === 0)       return "0";
    return year + " CE";
  }

  /* Round decade ticks across the range actually in use. */
  function ticks(minYear, maxYear) {
    var out = [];
    var oldest = Math.max(REF_YEAR - minYear, MIN_AGE);
    var newest = Math.max(REF_YEAR - maxYear, MIN_AGE);
    var hi = Math.ceil(log10(oldest));
    var lo = Math.floor(log10(newest));
    for (var e = lo; e <= hi; e++) {
      var age = Math.pow(10, e);
      var year = REF_YEAR - age;
      if (year > maxYear || year < minYear) continue;
      out.push({ year: year, y: yearToY(year), label: formatYear(year) });
    }
    return out;
  }

  return {
    yearToY: yearToY,
    yToYear: yToYear,
    formatYear: formatYear,
    ticks: ticks,
    settings: { REF_YEAR: REF_YEAR, BASE_AGE: BASE_AGE, PX_PER_DECADE: PX_PER_DECADE }
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Timescale;
