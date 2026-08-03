/* app.js — prototype renderer for the DAG/timeline model.
 *
 * Deliberately thin. The two things worth reading are timescale.js (where y comes from) and
 * dag-layout.js (where x comes from). This file draws what they decide and adds pan/zoom and a
 * detail panel.
 */

(function () {
  "use strict";

  var RADIUS = { root: 9, work: 7, field: 7 };
  var DOMAIN_COLOUR = {
    technique: "#c9884a", image: "#c98ab8", "oral-tradition": "#d9b45c",
    counting: "#7fb2e5", administration: "#e0a75e", writing: "#9ed67a",
    mathematics: "#7fb2e5", astronomy: "#8a9ff0", medicine: "#e2766f",
    law: "#b9a06a", literature: "#c3b0e0"
  };

  var svg = d3.select("#graph");
  var viewport = svg.append("g").attr("class", "viewport");
  var gAxis = viewport.append("g").attr("class", "axis-layer");
  var gEdges = viewport.append("g").attr("class", "edge-layer");
  var gNodes = viewport.append("g").attr("class", "node-layer");

  var zoom = d3.zoom().scaleExtent([0.05, 3])
    .on("zoom", function (e) { viewport.attr("transform", e.transform); });
  svg.call(zoom);

  function sizeSvg() {
    var n = svg.node();
    svg.attr("width", n.clientWidth).attr("height", n.clientHeight);
  }
  sizeSvg();

  var byId = new Map();
  var frame = null;

  /* Rough half-width of the rendered label. The solver needs this before anything is drawn,
     so it is estimated from character count the same way the live renderer does it. */
  function halfLabel(node) {
    var chars = Math.min(node.title.length, 34);
    return (chars * 6.6) / 2 + 14;
  }

  d3.json("data/nodes.v2.json").then(function (doc) {
    var raw = (doc && doc.nodes) || [];
    if (!raw.length) throw new Error("nodes.v2.json contains no nodes.");
    raw.forEach(function (n) { byId.set(n.id, n); });

    // y is decided here and never touched again
    var nodes = raw.map(function (n) {
      return { id: n.id, data: n, y: Timescale.yearToY(n.year), halfWidth: halfLabel(n) };
    });

    // edges run parent -> child
    var edges = [];
    raw.forEach(function (n) {
      (n.parent_ids || []).forEach(function (p) {
        if (byId.has(p)) edges.push({ from: p, to: n.id });
      });
    });

    frame = DagLayout.layout(nodes, edges);
    window.__frame = frame;               // for measurement from the console
    render(frame);
    d3.select("#loading").attr("hidden", true);
    d3.select("#stat-crossings").text(frame.crossingsBefore + " → " + frame.crossingsAfter);
    d3.select("#stat-nodes").text(nodes.length + " nodes, " + edges.length + " edges");
    fitAll(0);
  }).catch(function (e) {
    d3.select("#loading").classed("error", true)
      .html("Could not load <code>data/nodes.v2.json</code>.<br><br>This page needs a local web " +
            "server — browsers block <code>fetch</code> on <code>file://</code>.<br><br>" +
            "<code>python3 -m http.server 8000</code><br><br><small>" + e.message + "</small>");
  });

  function render(f) {
    // --- time axis ---
    var ys = f.nodes.map(function (n) { return n.y; });
    var xs = f.nodes.map(function (n) { return n.x; });
    var x0 = Math.min.apply(null, xs) - 320;
    var x1 = Math.max.apply(null, xs) + 320;
    var years = f.nodes.map(function (n) { return n.data.year; });
    var ticks = Timescale.ticks(Math.min.apply(null, years), Math.max.apply(null, years));

    var tick = gAxis.selectAll("g.tick").data(ticks).join("g").attr("class", "tick")
      .attr("transform", function (d) { return "translate(0," + d.y + ")"; });
    tick.selectAll("line").data([0]).join("line")
      .attr("x1", x0).attr("x2", x1);
    tick.selectAll("text").data(function (d) { return [d]; }).join("text")
      .attr("x", x0 + 8).attr("dy", -6)
      .text(function (d) { return d.label; });

    // --- edges ---
    gEdges.selectAll("path.edge").data(f.routes, function (d) {
      return d.edge.from + "->" + d.edge.to;
    }).join("path")
      .attr("class", "edge")
      .attr("d", function (d) {
        var p = d.points;
        if (p.length === 2) {
          var my = (p[0].y + p[1].y) / 2;
          return "M" + p[0].x + "," + p[0].y +
                 "C" + p[0].x + "," + my + " " + p[1].x + "," + my + " " + p[1].x + "," + p[1].y;
        }
        return d3.line().x(function (q) { return q.x; }).y(function (q) { return q.y; })
          .curve(d3.curveCatmullRom.alpha(0.6))(p);
      });

    // --- nodes ---
    var node = gNodes.selectAll("g.node").data(f.nodes, function (d) { return d.id; })
      .join("g")
      .attr("class", function (d) {
        return "node k-" + d.data.kind + (d.data.verified === false ? " unverified" : "");
      })
      .attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ")"; })
      .on("click", function (e, d) { showPanel(d.data); });

    node.selectAll("title").data(function (d) { return [d]; }).join("title")
      .text(function (d) { return d.data.title + " — " + (d.data.era || d.data.year); });
    node.selectAll("circle").data(function (d) { return [d]; }).join("circle")
      .attr("r", function (d) { return RADIUS[d.data.kind] || 7; })
      .attr("fill", function (d) { return DOMAIN_COLOUR[d.data.domain] || "#9ed67a"; });
    node.selectAll("text").data(function (d) { return [d]; }).join("text")
      .attr("text-anchor", "middle")
      .attr("dy", function (d) { return -(RADIUS[d.data.kind] || 7) - 9; })
      .text(function (d) { return d.data.title; });
  }

  function fitAll(duration) {
    var b = gNodes.node().getBBox();
    if (!b.width) return;
    sizeSvg();
    var w = svg.node().clientWidth, h = svg.node().clientHeight, pad = 90;
    var k = Math.max(Math.min((w - pad * 2) / b.width, (h - pad * 2) / b.height, 1.1), 0.05);
    var t = d3.zoomIdentity
      .translate(w / 2 - k * (b.x + b.width / 2), h / 2 - k * (b.y + b.height / 2))
      .scale(k);
    if (duration > 0 && !document.hidden) svg.transition().duration(duration).call(zoom.transform, t);
    else svg.call(zoom.transform, t);
  }

  function showPanel(n) {
    d3.select("#panel").attr("hidden", null);
    d3.select("#panel-kind").text(n.kind === "root" ? "ROOT · originating work" : n.kind);
    d3.select("#panel-title").text(n.title);
    d3.select("#panel-era").text((n.era || "") + "   ·   year " + n.year + " → y " + Math.round(Timescale.yearToY(n.year)));
    d3.select("#panel-desc").text(n.description);
    d3.select("#panel-disputed").attr("hidden", n.verified === false ? null : true);
    var parents = (n.parent_ids || []).map(function (p) {
      return byId.has(p) ? byId.get(p).title : p;
    });
    d3.select("#panel-parents").html(
      parents.length
        ? "<b>" + parents.length + " parent" + (parents.length > 1 ? "s" : "") + ":</b> " + parents.join(" · ")
        : "<b>Root</b> — no antecedent on the graph"
    );
    d3.select("#panel-cite").attr("href", n.citation_url).text(n.citation);
  }

  d3.select("#panel-close").on("click", function () { d3.select("#panel").attr("hidden", true); });
  d3.select("#btn-fit").on("click", function () { fitAll(600); });
  d3.select(window).on("resize", sizeSvg);
})();
