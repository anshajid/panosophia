/* dag-layout.js — position a DAG whose Y is already decided.
 *
 * Y comes from timescale.js and is not negotiable: a node sits at its date. This file only has to
 * solve X, and the thing that makes X good or bad is edge crossings.
 *
 * This is the middle phase of a Sugiyama layout and nothing else. The standard three phases are
 * layering, crossing reduction, coordinate assignment; here layering is dictated by time and Y is
 * dictated by the timescale, so only ordering-within-layer and final X remain. See README.md for
 * why d3-dag was evaluated and not used.
 *
 *   1. LAYER      Bin nodes by Y into bands. Bands exist only so that "which node is left of which"
 *                 is a well-defined question — they never affect the Y a node is drawn at.
 *   2. DUMMIES    An edge spanning several bands gets a placeholder in each band it crosses, so a
 *                 long edge is ordered like everything else instead of cutting blindly across.
 *   3. DECROSS    Sweep down, then up, repeatedly: order each band by the median X of each node's
 *                 neighbours in the band just processed. Median beats barycentre on the degenerate
 *                 cases and is the usual recommendation.
 *   4. X          Place nodes in their final order with enough room for their labels, then pull
 *                 each toward the median of its neighbours without letting it swap places.
 *
 * countCrossings() is exported so the improvement can be measured rather than asserted.
 */

var DagLayout = (function () {
  "use strict";

  var LAYER_BIN     = 26;  // nodes within this many px of each other order together
  var X_PAD         = 26;  // clear space demanded between two labels
  var MIN_STEP      = 60;  // never place two nodes closer than this, however short their labels
  var SWEEPS        = 24;  // decrossing passes; converges long before this at present scale
  var REFINE        = 12;  // median-tightening passes
  var COMPONENT_GAP = 70;  // clear space between two disconnected parts of the graph

  /* ---------------------------------------------------------------- helpers */

  function median(values) {
    if (!values.length) return null;
    var v = values.slice().sort(function (a, b) { return a - b; });
    var m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  /* ------------------------------------------------------------------ build */

  /* nodes: [{id, y, halfWidth}]   edges: [{from, to}]  (from = earlier/parent) */
  function layout(nodes, edges) {
    var byId = new Map();
    nodes.forEach(function (n) { byId.set(n.id, n); });

    // --- 1. layers, ordered oldest (largest y) first -------------------------
    var sorted = nodes.slice().sort(function (a, b) { return b.y - a.y; });
    var layers = [];
    var current = [];
    var anchorY = null;
    sorted.forEach(function (n) {
      if (anchorY === null || Math.abs(n.y - anchorY) <= LAYER_BIN) {
        if (anchorY === null) anchorY = n.y;
      } else {
        layers.push(current); current = []; anchorY = n.y;
      }
      current.push(n);
    });
    if (current.length) layers.push(current);

    var layerOf = new Map();
    layers.forEach(function (row, i) { row.forEach(function (n) { layerOf.set(n.id, i); }); });

    // --- 2. dummy nodes for edges spanning more than one layer ---------------
    // Cells are the things that get ordered: real nodes and placeholders alike.
    var cells = layers.map(function (row) {
      return row.map(function (n) {
        return { id: n.id, real: n, dummy: false, up: [], down: [] };
      });
    });
    var cellIndex = new Map();
    cells.forEach(function (row, li) {
      row.forEach(function (c) { cellIndex.set(c.id, { layer: li, cell: c }); });
    });

    var dummySeq = 0;
    edges.forEach(function (e) {
      var a = cellIndex.get(e.from), b = cellIndex.get(e.to);
      if (!a || !b) return;                       // endpoint not on screen
      var from = a, to = b;
      if (a.layer < b.layer) { from = b; to = a; } // always walk newer -> older
      var span = from.layer - to.layer;
      if (span === 0) return;                      // same band: no ordering constraint

      var prev = from.cell;
      for (var li = from.layer - 1; li > to.layer; li--) {
        var d = { id: "__d" + (dummySeq++), real: null, dummy: true, up: [], down: [], edge: e };
        cells[li].push(d);
        cellIndex.set(d.id, { layer: li, cell: d });
        prev.up.push(d); d.down.push(prev);
        prev = d;
      }
      prev.up.push(to.cell); to.cell.down.push(prev);
    });

    // --- 3. decrossing: alternate median sweeps ------------------------------
    var order = cells.map(function (row) { return row.slice(); });
    var positionIn = function (row) {
      var p = new Map();
      row.forEach(function (c, i) { p.set(c.id, i); });
      return p;
    };

    function sweep(dirDown) {
      var range = dirDown
        ? { start: 1, end: order.length, step: 1, side: "down" }
        : { start: order.length - 2, end: -1, step: -1, side: "up" };
      for (var i = range.start; i !== range.end; i += range.step) {
        var refRow = order[i - range.step];
        var pos = positionIn(refRow);
        var row = order[i];
        var keyed = row.map(function (c, idx) {
          var neigh = (range.side === "down" ? c.down : c.up)
            .map(function (n) { return pos.has(n.id) ? pos.get(n.id) : null; })
            .filter(function (v) { return v !== null; });
          var m = median(neigh);
          return { cell: c, key: m === null ? idx : m, idx: idx };
        });
        keyed.sort(function (a, b) { return a.key - b.key || a.idx - b.idx; });
        order[i] = keyed.map(function (k) { return k.cell; });
      }
    }

    var before = countCrossings(order);
    var best = order.map(function (r) { return r.slice(); });
    var bestScore = before;
    for (var s = 0; s < SWEEPS; s++) {
      sweep(s % 2 === 0);
      var score = countCrossings(order);
      if (score < bestScore) {
        bestScore = score;
        best = order.map(function (r) { return r.slice(); });
      }
    }
    order = best;

    // --- 4. x coordinates ----------------------------------------------------
    // First lay each row out left to right with room for labels, centred on zero.
    function widthOf(c) { return c.dummy ? 0 : (c.real.halfWidth || 40); }

    var xOf = new Map();
    order.forEach(function (row) {
      var x = 0;
      var placed = [];
      row.forEach(function (c, i) {
        if (i > 0) {
          var step = widthOf(row[i - 1]) + widthOf(c) + X_PAD;
          x += Math.max(step, MIN_STEP);
        }
        placed.push(x);
      });
      var mid = placed.length ? (placed[0] + placed[placed.length - 1]) / 2 : 0;
      row.forEach(function (c, i) { xOf.set(c.id, placed[i] - mid); });
    });

    // Then pull each node toward its neighbours' median, without reordering the row and
    // without letting anything get closer than its label allows.
    for (var r = 0; r < REFINE; r++) {
      var downward = r % 2 === 0;
      for (var li2 = 0; li2 < order.length; li2++) {
        var row2 = order[downward ? li2 : order.length - 1 - li2];
        var desired = row2.map(function (c) {
          var neigh = c.down.concat(c.up)
            .map(function (n) { return xOf.get(n.id); })
            .filter(function (v) { return v !== undefined; });
          var m = median(neigh);
          return m === null ? xOf.get(c.id) : m;
        });
        // left to right, respecting minimum gaps
        var cursor = -Infinity;
        for (var i2 = 0; i2 < row2.length; i2++) {
          var need = i2 === 0 ? -Infinity
            : cursor + Math.max(widthOf(row2[i2 - 1]) + widthOf(row2[i2]) + X_PAD, MIN_STEP);
          var x2 = Math.max(desired[i2], need);
          xOf.set(row2[i2].id, x2);
          cursor = x2;
        }
        // right to left, so nodes that were pushed right can come back
        cursor = Infinity;
        for (var i3 = row2.length - 1; i3 >= 0; i3--) {
          var lim = i3 === row2.length - 1 ? Infinity
            : cursor - Math.max(widthOf(row2[i3 + 1]) + widthOf(row2[i3]) + X_PAD, MIN_STEP);
          xOf.set(row2[i3].id, Math.min(xOf.get(row2[i3].id), lim));
          cursor = xOf.get(row2[i3].id);
        }
      }
    }

    // --- 5. compaction -------------------------------------------------------
    // The refine pass above pulls each node toward its neighbours' median but has no global
    // anchor, so a connected component drifts wherever the pull takes it while isolated nodes
    // stay at their row's local origin of zero. Left alone that produces a bounding box which is
    // almost entirely empty — measured at 1,870px wide holding at most 199px of content at any
    // one height — and anything that fits to those bounds renders the graph tiny.
    //
    // Fix: treat each connected component as a rigid block, then pack the blocks. Relative
    // positions inside a component are untouched, so the crossing count decided above survives.
    (function compact() {
      var adj = new Map();
      var ids = nodes.map(function (n) { return n.id; });
      ids.forEach(function (id) { adj.set(id, []); });
      edges.forEach(function (e) {
        if (!adj.has(e.from) || !adj.has(e.to)) return;
        adj.get(e.from).push(e.to);
        adj.get(e.to).push(e.from);
      });

      var seen = new Set();
      var comps = [];
      ids.forEach(function (id) {
        if (seen.has(id)) return;
        var stack = [id], members = [];
        seen.add(id);
        while (stack.length) {
          var c = stack.pop();
          members.push(c);
          adj.get(c).forEach(function (k) { if (!seen.has(k)) { seen.add(k); stack.push(k); } });
        }
        comps.push(members);
      });

      var byIdLocal = new Map();
      nodes.forEach(function (n) { byIdLocal.set(n.id, n); });

      var blocks = comps.map(function (members) {
        var left = Infinity, right = -Infinity, topY = Infinity;
        members.forEach(function (id) {
          var n = byIdLocal.get(id);
          var hw = n.halfWidth || 40;
          left = Math.min(left, xOf.get(id) - hw);
          right = Math.max(right, xOf.get(id) + hw);
          topY = Math.min(topY, n.y);
        });
        return { members: members, left: left, width: right - left, topY: topY, size: members.length };
      });

      // Biggest block first so the substantive part of the graph sits centrally, then by date.
      blocks.sort(function (a, b) { return b.size - a.size || a.topY - b.topY; });

      // Lay the blocks out left to right, alternating sides around the largest one so the result
      // stays roughly balanced rather than trailing off in one direction.
      var ordered = [];
      blocks.forEach(function (b, i) { (i % 2 ? ordered.push : ordered.unshift).call(ordered, b); });

      var cursor = 0;
      ordered.forEach(function (b) {
        b.shift = cursor - b.left;
        cursor += b.width + COMPONENT_GAP;
      });

      var total = cursor - COMPONENT_GAP;
      var centre = total / 2;
      ordered.forEach(function (b) {
        b.members.forEach(function (id) { xOf.set(id, xOf.get(id) + b.shift - centre); });
      });
    })();

    // --- results -------------------------------------------------------------
    nodes.forEach(function (n) { n.x = xOf.get(n.id) || 0; });

    // Edge routes: real endpoints plus any dummy waypoints, in order.
    var routes = edges.map(function (e) {
      var pts = [];
      var a = byId.get(e.from), b = byId.get(e.to);
      if (!a || !b) return null;
      var chain = [];
      cells.forEach(function (row) {
        row.forEach(function (c) { if (c.dummy && c.edge === e) chain.push(c); });
      });
      chain.sort(function (p, q) { return cellIndex.get(q.id).layer - cellIndex.get(p.id).layer; });
      pts.push({ x: a.x, y: a.y });
      chain.forEach(function (c) {
        var li3 = cellIndex.get(c.id).layer;
        pts.push({ x: xOf.get(c.id), y: layers[li3][0].y });
      });
      pts.push({ x: b.x, y: b.y });
      // route runs oldest -> newest for drawing
      if (a.y < b.y) pts.reverse();
      return { edge: e, points: pts };
    }).filter(Boolean);

    return {
      nodes: nodes,
      routes: routes,
      layers: order.length,
      crossingsBefore: before,
      crossingsAfter: bestScore
    };
  }

  /* Standard layer-by-layer crossing count: for each adjacent pair of layers, count pairs of
     edges whose endpoints are in opposite order. */
  function countCrossings(order) {
    var total = 0;
    for (var i = 1; i < order.length; i++) {
      var upper = order[i - 1], lower = order[i];
      var pos = new Map();
      upper.forEach(function (c, idx) { pos.set(c.id, idx); });
      var pairs = [];
      lower.forEach(function (c, idx) {
        c.down.forEach(function (n) {
          if (pos.has(n.id)) pairs.push([idx, pos.get(n.id)]);
        });
      });
      for (var a = 0; a < pairs.length; a++) {
        for (var b = a + 1; b < pairs.length; b++) {
          if ((pairs[a][0] - pairs[b][0]) * (pairs[a][1] - pairs[b][1]) < 0) total++;
        }
      }
    }
    return total;
  }

  return { layout: layout, countCrossings: countCrossings, settings: {
    LAYER_BIN: LAYER_BIN, X_PAD: X_PAD, MIN_STEP: MIN_STEP, SWEEPS: SWEEPS, COMPONENT_GAP: COMPONENT_GAP } };
})();

if (typeof module !== "undefined" && module.exports) module.exports = DagLayout;
