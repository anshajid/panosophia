/* app.js — prototype renderer for the DAG/timeline model.
 *
 * Deliberately thin. The two things worth reading are timescale.js (where y comes from) and
 * dag-layout.js (where x comes from). This file draws what they decide, and carries the
 * production site's visual language across: same palette, header, legend, detail panel, search.
 *
 * The one signal that has to survive the reskin is multi-parent lineage. Production reserves
 * violet for links that are not the single line of descent; here, edges into a node with more
 * than one parent take that same violet. See css/style.css for the full colour mapping.
 */

(function () {
  "use strict";

  var RADIUS = { root: 9, work: 7, field: 7 };

  var svg = d3.select("#graph");
  var viewport = svg.append("g").attr("class", "viewport");
  var gAxis = viewport.append("g").attr("class", "axis-layer");
  var gEdges = viewport.append("g").attr("class", "edge-layer");
  var gNodes = viewport.append("g").attr("class", "node-layer");

  var zoom = d3.zoom().scaleExtent([0.05, 3])
    .on("zoom", function (e) { viewport.attr("transform", e.transform); });
  svg.call(zoom);

  /* d3-zoom reads the SVG's width/height attributes for its extent, and this element is sized by
     CSS. Without explicit attributes the extent is zero and animated transforms interpolate to
     nothing — the same trap the production renderer hit. */
  function sizeSvg() {
    var n = svg.node();
    svg.attr("width", n.clientWidth).attr("height", n.clientHeight);
  }
  sizeSvg();

  var byId = new Map();
  var frame = null;
  var multiParent = new Set();   // ids with more than one parent
  var selectedId = null;

  function halfLabel(node) {
    var chars = Math.min(node.title.length, 34);
    return (chars * 6.6) / 2 + 14;
  }

  d3.json("data/nodes.v2.json").then(function (doc) {
    var raw = (doc && doc.nodes) || [];
    if (!raw.length) throw new Error("nodes.v2.json contains no nodes.");
    raw.forEach(function (n) {
      byId.set(n.id, n);
      if ((n.parent_ids || []).length > 1) multiParent.add(n.id);
    });

    var nodes = raw.map(function (n) {
      return { id: n.id, data: n, y: Timescale.yearToY(n.year), halfWidth: halfLabel(n) };
    });

    var edges = [];
    raw.forEach(function (n) {
      (n.parent_ids || []).forEach(function (p) {
        if (byId.has(p)) edges.push({ from: p, to: n.id });
      });
    });

    frame = DagLayout.layout(nodes, edges);
    window.__frame = frame;
    render(frame);
    d3.select("#loading").attr("hidden", true);
    d3.select("#stat-crossings").text(frame.crossingsBefore + " → " + frame.crossingsAfter);
    fitAll(0);
  }).catch(function (e) {
    d3.select("#loading").classed("error", true)
      .html("Could not load <code>data/nodes.v2.json</code>.<br><br>This page needs a local web " +
            "server — browsers block <code>fetch</code> on <code>file://</code>.<br><br>" +
            "<code>python3 -m http.server 8000</code><br><br><small>" + e.message + "</small>");
  });

  function render(f) {
    var xs = f.nodes.map(function (n) { return n.x; });
    var x0 = Math.min.apply(null, xs) - 300;
    var x1 = Math.max.apply(null, xs) + 300;
    var years = f.nodes.map(function (n) { return n.data.year; });
    var ticks = Timescale.ticks(Math.min.apply(null, years), Math.max.apply(null, years));

    var tick = gAxis.selectAll("g.tick").data(ticks).join("g").attr("class", "tick")
      .attr("transform", function (d) { return "translate(0," + d.y + ")"; });
    tick.selectAll("line").data([0]).join("line").attr("x1", x0).attr("x2", x1);
    tick.selectAll("text").data(function (d) { return [d]; }).join("text")
      .attr("x", x0 + 8).attr("dy", -6).text(function (d) { return d.label; });

    gEdges.selectAll("path.edge").data(f.routes, function (d) {
      return d.edge.from + "->" + d.edge.to;
    }).join("path")
      .attr("class", function (d) {
        return "edge" + (multiParent.has(d.edge.to) ? " multi" : "");
      })
      .attr("d", function (d) {
        var p = d.points;
        if (p.length === 2) {
          var my = (p[0].y + p[1].y) / 2;
          return "M" + p[0].x + "," + p[0].y +
                 "C" + p[0].x + "," + my + " " + p[1].x + "," + my + " " + p[1].x + "," + p[1].y;
        }
        return d3.line().x(function (q) { return q.x; }).y(function (q) { return q.y; })
          .curve(d3.curveCatmullRom.alpha(0.6))(p);
      })
      .append("title")
      .text(function (d) {
        var a = byId.get(d.edge.from), b = byId.get(d.edge.to);
        return a.title + "  →  " + b.title +
               (multiParent.has(d.edge.to) ? "\none of " + b.parent_ids.length + " lineages" : "");
      });

    var node = gNodes.selectAll("g.node").data(f.nodes, function (d) { return d.id; })
      .join("g")
      .attr("class", nodeClass)
      .attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ")"; })
      .on("click", function (e, d) { select(d.id); })
      .on("mouseenter", function (e, d) { highlight(d.id); })
      .on("mouseleave", function () { highlight(null); });

    node.selectAll("title").data(function (d) { return [d]; }).join("title")
      .text(function (d) { return d.data.title + " — " + (d.data.era || d.data.year); });
    node.selectAll("circle").data(function (d) { return [d]; }).join("circle")
      .attr("class", "dot")
      .attr("r", function (d) { return RADIUS[d.data.kind] || 7; });
    node.selectAll("text").data(function (d) { return [d]; }).join("text")
      .attr("class", "label")
      .attr("text-anchor", "middle")
      .attr("dy", function (d) { return -(RADIUS[d.data.kind] || 7) - 9; })
      .text(function (d) { return d.data.title; });
  }

  function nodeClass(d) {
    return "node k-" + d.data.kind +
      (d.data.verified === false ? " unverified" : "") +
      (d.id === selectedId ? " selected" : "");
  }

  /* Hover picks out a node's own lineage — its parents, its children, and the edges between —
     and fades the rest. At this density that is more useful than a tooltip alone. */
  function highlight(id) {
    if (!id) {
      gNodes.selectAll("g.node").classed("dimmed", false);
      gEdges.selectAll("path.edge").classed("dimmed", false).classed("highlight", false);
      return;
    }
    var keep = new Set([id]);
    (byId.get(id).parent_ids || []).forEach(function (p) { keep.add(p); });
    byId.forEach(function (n) {
      if ((n.parent_ids || []).indexOf(id) !== -1) keep.add(n.id);
    });
    gNodes.selectAll("g.node").classed("dimmed", function (d) { return !keep.has(d.id); });
    gEdges.selectAll("path.edge")
      .classed("highlight", function (d) { return d.edge.to === id || d.edge.from === id; })
      .classed("dimmed", function (d) { return !(d.edge.to === id || d.edge.from === id); });
  }

  function select(id) {
    selectedId = id;
    gNodes.selectAll("g.node").attr("class", nodeClass);
    showPanel(byId.get(id));
  }

  // ------------------------------------------------------------------- view

  var PAD_X = 44, PAD_TOP = 78, PAD_BOTTOM = 52;

  function fitBox(x0, y0, x1, y1, maxScale, duration) {
    sizeSvg();
    var w = svg.node().clientWidth, h = svg.node().clientHeight;
    var availW = w - PAD_X * 2, availH = h - PAD_TOP - PAD_BOTTOM;
    var bw = Math.max(x1 - x0, 1), bh = Math.max(y1 - y0, 1);
    var k = Math.max(Math.min(availW / bw, availH / bh, maxScale), 0.05);
    var t = d3.zoomIdentity
      .translate(w / 2 - k * (x0 + bw / 2), PAD_TOP + availH / 2 - k * (y0 + bh / 2))
      .scale(k);
    if (duration > 0 && !document.hidden) svg.transition().duration(duration).call(zoom.transform, t);
    else svg.call(zoom.transform, t);
  }

  function fitAll(duration) {
    var b = gNodes.node().getBBox();
    if (!b.width) return;
    fitBox(b.x, b.y, b.x + b.width, b.y + b.height, 1.4, duration);
  }

  function focusNode(id, duration) {
    var n = (frame ? frame.nodes : []).filter(function (x) { return x.id === id; })[0];
    if (!n) return false;
    fitBox(n.x - 430, n.y - 250, n.x + 430, n.y + 250, 1.1, duration);
    return true;
  }

  // ------------------------------------------------------------------ panel

  var KIND_LABEL = { root: "Root · originating work", work: "Work", field: "Field" };

  function showPanel(n) {
    if (!n) return;
    d3.select("#panel").attr("hidden", null);
    d3.select("#panel-kind").text(KIND_LABEL[n.kind] || n.kind);
    d3.select("#panel-title").text(n.title);
    d3.select("#panel-era").text(
      (n.era || Timescale.formatYear(n.year)) + "   ·   " + (n.domain || "")
    );

    var src = "";
    if (n.author && n.source) src = n.source + " — " + n.author;
    else if (n.author) src = n.author;
    else if (n.source) src = n.source;
    d3.select("#panel-source").text(src);

    d3.select("#panel-desc").text(n.description);
    d3.select("#panel-disputed").attr("hidden", n.verified === false ? null : true);

    var parents = (n.parent_ids || []).map(function (p) {
      return byId.has(p) ? byId.get(p).title : p;
    });
    d3.select("#panel-parents").html(
      parents.length
        ? "<b>" + parents.length + " parent" + (parents.length > 1 ? "s" : "") + ":</b> " +
          parents.join(" · ") +
          (parents.length > 1 ? "<span class=\"multi-badge\">multiple lineages</span>" : "")
        : "<b>Root</b> — no antecedent on the graph"
    );

    var links = d3.select("#panel-links").selectAll("li")
      .data(Array.isArray(n.links) ? n.links : [], function (d) { return d.url; });
    links.exit().remove();
    links.enter().append("li").append("a")
      .attr("target", "_blank").attr("rel", "noopener noreferrer")
      .merge(links.select("a"))
      .attr("href", function (d) { return d.url; })
      .text(function (d) { return d.label; });

    d3.select("#panel-cite").attr("href", n.citation_url).text(n.citation);
  }

  function closePanel() {
    d3.select("#panel").attr("hidden", true);
    selectedId = null;
    gNodes.selectAll("g.node").attr("class", nodeClass);
  }

  // ----------------------------------------------------------------- search

  /* Same folding as production: strip combining marks so plain ASCII finds accented titles.
     The character class is the combining-diacritics block, U+0300 to U+036F. */
  function fold(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  var searchInput = d3.select("#search-input");
  var searchList = d3.select("#search-results");
  var results = [];
  var activeIndex = -1;

  function searchNodes(q) {
    var needle = fold(q.trim());
    if (!needle) return [];
    var hits = [];
    byId.forEach(function (n) {
      var at = fold(n.title).indexOf(needle);
      if (at === -1 && n.author && fold(n.author).indexOf(needle) !== -1) at = 500;
      if (at === -1 && n.domain && fold(n.domain).indexOf(needle) !== -1) at = 700;
      if (at !== -1) hits.push({ n: n, rank: at });
    });
    hits.sort(function (a, b) { return a.rank - b.rank || a.n.title.localeCompare(b.n.title); });
    return hits.slice(0, 8).map(function (h) { return h.n; });
  }

  function renderResults(list) {
    results = list;
    activeIndex = list.length ? 0 : -1;
    var items = searchList.selectAll("li").data(list, function (d) { return d.id; });
    items.exit().remove();
    var enter = items.enter().append("li").attr("role", "option")
      .on("mousedown", function (event, d) { event.preventDefault(); jumpTo(d.id); });
    enter.append("span");
    enter.append("small");
    var all = enter.merge(items);
    all.select("span").text(function (d) { return d.title; });
    all.select("small").text(function (d) {
      return (d.kind === "root" ? "root" : d.kind) + " · " + (d.era || Timescale.formatYear(d.year));
    });
    highlightResult();
    searchList.attr("hidden", list.length ? null : true);
    searchInput.attr("aria-expanded", list.length ? "true" : "false");
  }

  function highlightResult() {
    searchList.selectAll("li").attr("aria-selected", function (d, i) {
      return i === activeIndex ? "true" : null;
    });
  }

  function closeResults() {
    searchList.attr("hidden", true);
    searchInput.attr("aria-expanded", "false");
    results = []; activeIndex = -1;
  }

  function jumpTo(id) {
    var n = byId.get(id);
    if (!n) return;
    focusNode(id, 600);
    select(id);
    closeResults();
    searchInput.property("value", n.title).node().blur();
  }

  searchInput
    .on("input", function () { renderResults(searchNodes(this.value)); })
    .on("focus", function () { if (this.value.trim()) renderResults(searchNodes(this.value)); })
    .on("blur", function () { setTimeout(closeResults, 120); })
    .on("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!results.length) return;
        event.preventDefault();
        activeIndex = (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
        highlightResult();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (results[activeIndex]) jumpTo(results[activeIndex].id);
      } else if (event.key === "Escape") {
        event.stopPropagation(); closeResults(); this.blur();
      }
    });

  // ----------------------------------------------------------------- wiring

  d3.select("#btn-fit").on("click", function () { fitAll(600); });
  d3.select("#panel-close").on("click", closePanel);

  d3.select(window).on("keydown", function (event) {
    if (event.key === "Escape") closePanel();
    if (event.key === "/" && event.target.tagName !== "INPUT") {
      event.preventDefault();
      searchInput.node().focus();
    }
  });

  d3.select(window).on("resize", sizeSvg);
})();
