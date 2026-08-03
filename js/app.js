/* Panosophia — Knowledge Tree renderer
 *
 * Reads the flat node list in data/nodes.json and draws it as a tree that grows
 * upward from the soil. Two layouts share one canvas:
 *
 *   aerial  — a synthetic ground node -> trunks -> branches -> leaves, drawn upward
 *   roots   — for each node with root-type children, a downward layout of the
 *             foundational texts, drawn below the soil line
 *
 * The two are stitched together by shifting each root subtree horizontally so it sits
 * directly beneath the trunk it belongs to, and then spreading the trunks apart until
 * no domain's root system overlaps its neighbour's.
 *
 * No build step, no framework. D3 v7 is vendored in /vendor.
 */

(function () {
  "use strict";

  // ---------------------------------------------------------------- geometry

  var TRUNK_Y   = -200;  // where trunk nodes sit (negative = above the soil)
  var DY_UP     = 155;   // vertical gap between aerial levels
  var DX_UP     = 175;   // horizontal gap between aerial siblings
  var SOIL_Y    = 0;     // the ground line
  var ROOT_GAP  = 120;   // how far the first rank of roots sits below the soil
  var DY_DOWN   = 125;   // vertical gap between root levels
  var DX_DOWN   = 50;    // horizontal gap between root siblings
  var TRUNK_GAP = 90;    // clear space demanded between two domains' widest points

  /* Foundational-text titles are long, so at one node per row they need ~220px of clear
     width each and a domain with a dozen texts becomes absurdly wide. Dropping each
     successive sibling onto one of ROOT_ROWS staggered rows lets them pack far tighter:
     same-row neighbours end up ROOT_ROWS * DX_DOWN apart. Retuned to 7 rows at 164 nodes;
     see NOTES.md for the measured width/ratio table behind that choice. It also happens to look more
     like a root system than a single straight rank does. */
  var ROOT_ROWS   = 7;
  var ROOT_STAGGER = 58; // vertical offset between staggered root rows

  var RADIUS = { trunk: 13, branch: 9, leaf: 6, root: 8 };
  var STROKE = { trunk: 8, branch: 4.5, leaf: 2.5, root: 4 };
  var DUR    = 450;      // transition duration, ms

  var GROUND_ID = "__ground__";

  // ------------------------------------------------------------------- state

  var byId = new Map();        // id -> node
  var kids = new Map();        // id -> [node] (all children, any type)
  var trunks = [];             // nodes with parent_id === null
  var collapsed = new Set();   // ids whose children are hidden
  var selectedId = null;
  var lastFrame = null;        // most recent layout(), for the view helpers
  var crossLinks = [];         // doc.connections — the overlay, never part of layout
  var showCross = false;       // off by default: at this node count they are noise

  // ------------------------------------------------------------------ canvas

  var svg = d3.select("#tree");

  /* Arrowhead for the cross-connection overlay. Its own marker so the dashed
     overlay never inherits anything from the parent-child lines. */
  svg.append("defs").append("marker")
    .attr("id", "cross-arrow")
    .attr("viewBox", "0 0 10 10")
    .attr("refX", 9).attr("refY", 5)
    .attr("markerWidth", 5).attr("markerHeight", 5)
    .attr("orient", "auto-start-reverse")
    .append("path")
    .attr("d", "M0,0 L10,5 L0,10 z")
    .attr("class", "cross-arrow-head");

  var viewport = svg.append("g").attr("class", "viewport");
  var gSoil  = viewport.append("g");
  var gLinks = viewport.append("g");
  var gCross = viewport.append("g").attr("class", "cross-layer");  // above links, below nodes
  var gNodes = viewport.append("g");

  var zoom = d3.zoom()
    .scaleExtent([0.12, 2.5])
    .on("zoom", function (event) { viewport.attr("transform", event.transform); });

  svg.call(zoom);

  /* d3-zoom reads the SVG's width/height *attributes* to work out its extent, and
     this element is sized entirely by CSS. Without explicit attributes the extent
     is zero-sized and animated zoom.transform() calls interpolate to nothing. */
  function sizeSvg() {
    var node = svg.node();
    svg.attr("width", node.clientWidth).attr("height", node.clientHeight);
  }
  sizeSvg();

  // -------------------------------------------------------------------- load

  d3.json("data/nodes.json")
    .then(function (doc) {
      var nodes = (doc && doc.nodes) || [];
      if (!nodes.length) throw new Error("data/nodes.json contains no nodes.");
      index(nodes);
      crossLinks = Array.isArray(doc.connections) ? doc.connections : [];
      d3.select("#loading").attr("hidden", true);
      render(false);
      // Open on one domain, readable. "Whole tree" zooms out to everything.
      if (!(trunks[0] && focusDomain(trunks[0].id, 0))) fitToScreen(0);
    })
    .catch(function (err) {
      d3.select("#loading")
        .classed("error", true)
        .html(
          "Could not load <code>data/nodes.json</code>.<br><br>" +
          "Browsers block <code>fetch</code> on <code>file://</code> URLs, so this page " +
          "needs a local web server. From the project folder run:<br><br>" +
          "<code>python3 -m http.server 8000</code><br><br>" +
          "then open <code>http://localhost:8000</code>.<br><br>" +
          "<small>" + String(err && err.message ? err.message : err) + "</small>"
        );
    });

  function index(nodes) {
    byId = new Map();
    kids = new Map();
    nodes.forEach(function (n) { byId.set(n.id, n); });
    nodes.forEach(function (n) {
      if (n.parent_id === null || n.parent_id === undefined) {
        trunks.push(n);
      } else if (byId.has(n.parent_id)) {
        if (!kids.has(n.parent_id)) kids.set(n.parent_id, []);
        kids.get(n.parent_id).push(n);
      } else {
        console.warn("Node '" + n.id + "' points at a missing parent_id '" + n.parent_id + "' and was skipped.");
      }
    });
  }

  function childrenOf(id, wantRoots) {
    var all = kids.get(id) || [];
    return all.filter(function (c) { return (c.type === "root") === wantRoots; });
  }

  function aerialKids(n) { return collapsed.has(n.id) ? null : childrenOf(n.id, false); }
  function rootKids(n)   { return collapsed.has(n.id) ? null : childrenOf(n.id, true); }
  function hasKids(n)    { return (kids.get(n.id) || []).length > 0; }

  // ------------------------------------------------------------------ layout

  /* Returns { nodes, links } in screen coordinates, with sx/sy on every node. */
  function layout() {
    var laidNodes = [];
    var laidLinks = [];

    // --- aerial: everything that is not a foundational text ---
    var ground = { id: GROUND_ID };
    var aerial = d3.hierarchy(ground, function (d) {
      if (d.id === GROUND_ID) return trunks;
      return aerialKids(d);
    });

    d3.tree()
      .nodeSize([DX_UP, DY_UP])
      .separation(function (a, b) { return a.parent === b.parent ? 1 : 1.4; })(aerial);

    aerial.each(function (h) {
      h.sx = h.x;
      h.sy = h.depth <= 1 ? TRUNK_Y : TRUNK_Y - (h.depth - 1) * DY_UP;
    });

    // --- roots: one downward layout per node that has foundational texts ---
    var rootSubs = [];
    aerial.descendants().forEach(function (h) {
      if (h.depth === 0) return;
      var books = rootKids(h.data);
      if (!books || !books.length) return;

      var sub = d3.hierarchy(h.data, function (d) {
        return d === h.data ? books : rootKids(d);
      });

      d3.tree()
        .nodeSize([DX_DOWN, DY_DOWN])
        .separation(function (a, b) { return a.parent === b.parent ? 1 : 1.3; })(sub);

      var shift = h.sx - sub.x;  // slide the whole root system under its anchor

      sub.each(function (r) {
        r.sx = r.x + shift;
        if (r.depth === 0) { r.sy = h.sy; return; }
        // All foundational texts live below the soil, however deep their anchor is.
        var rank = r.parent && r.parent.children ? r.parent.children.indexOf(r) : 0;
        r.sy = ROOT_GAP + (r.depth - 1) * DY_DOWN + (rank % ROOT_ROWS) * ROOT_STAGGER;
      });

      rootSubs.push({ anchor: h, sub: sub });
    });

    /* d3.tree keeps sibling *aerial* subtrees apart, but it knows nothing about the
       root systems hanging below each trunk — those are laid out separately and can be
       far wider than the branches above them. Without this pass, one domain's
       foundational texts run straight through its neighbour's. */
    spreadTrunks(aerial, rootSubs);

    aerial.descendants().forEach(function (h) {
      if (h.depth === 0) return;                 // synthetic ground node is never drawn
      laidNodes.push(mark(h));
      if (h.depth > 1) laidLinks.push(link(h.parent, h));
    });

    rootSubs.forEach(function (entry) {
      entry.sub.descendants().forEach(function (r) {
        if (r.depth === 0) return;               // the anchor is already drawn by the aerial pass
        laidNodes.push(mark(r));
        laidLinks.push(link(r.parent, r));
      });
    });

    /* Resolve every link against the final node positions, by id, once the layout is
       completely settled. Links used to carry coordinates copied off the hierarchy nodes
       as they were traversed, which meant any later repositioning pass silently left them
       pointing at stale points. Looking the endpoints up here makes that impossible: a
       link cannot disagree with the node it joins, whatever moved it. */
    var pos = new Map();
    laidNodes.forEach(function (n) { pos.set(n.id, n); });

    laidLinks = laidLinks.filter(function (l) {
      var s = pos.get(l.sourceId);
      var t = pos.get(l.targetId);
      if (!s || !t) return false;                // endpoint not on screen: drop the link
      l.sx = s.x; l.sy = s.y;
      l.tx = t.x; l.ty = t.y;
      return true;
    });

    return { nodes: laidNodes, links: laidLinks };
  }

  /* Rough half-width of a node's rendered label, in layout units. Labels are centred,
     so this is what a node actually occupies horizontally — usually much more than the
     dot itself, and the reason long book titles collide. */
  function halfLabel(data) {
    var chars = Math.min(data.title.length, 30);
    var perChar = data.type === "trunk" ? 8.2 : 6.9;
    return (chars * perChar) / 2 + 12;
  }

  /* Walk the trunks left to right and push each one right until neither its branches nor
     its root system overlaps the previous trunk's. Shifts are cumulative, so ordering is
     preserved and a shift can never introduce a new collision to the left. */
  function spreadTrunks(aerial, rootSubs) {
    var trunkNodes = aerial.children || [];
    if (trunkNodes.length < 2) return;

    var subsByAnchor = new Map();
    rootSubs.forEach(function (entry) {
      var key = entry.anchor;
      if (!subsByAnchor.has(key)) subsByAnchor.set(key, []);
      subsByAnchor.get(key).push(entry.sub);
    });

    var shift = 0;
    var prevRight = null;

    trunkNodes.forEach(function (t) {
      // every node that moves when this trunk moves
      var members = t.descendants();
      var subs = [];
      members.forEach(function (m) {
        (subsByAnchor.get(m) || []).forEach(function (s) { subs.push(s); });
      });

      var left = Infinity;
      var right = -Infinity;
      var note = function (h) {
        left = Math.min(left, h.sx - halfLabel(h.data));
        right = Math.max(right, h.sx + halfLabel(h.data));
      };
      members.forEach(note);
      subs.forEach(function (s) { s.descendants().forEach(note); });

      if (prevRight !== null && left + shift < prevRight + TRUNK_GAP) {
        shift += (prevRight + TRUNK_GAP) - (left + shift);
      }

      if (shift !== 0) {
        members.forEach(function (h) { h.sx += shift; });
        /* Every node in the root subtree moves, including its depth-0 anchor. That anchor
           mirrors the trunk but is a *separate* hierarchy object created by d3.hierarchy,
           so shifting the trunk above does not move it. */
        subs.forEach(function (s) {
          s.descendants().forEach(function (r) { r.sx += shift; });
        });
      }

      prevRight = right + shift;
    });
  }

  function mark(h) {
    return { id: h.data.id, data: h.data, depth: h.depth, x: h.sx, y: h.sy };
  }

  /* Records only which nodes the link joins. The coordinates are filled in at the end of
     layout() from the final node positions — never copied off the hierarchy here, where
     they may still be moved by a later pass. */
  function link(parent, child) {
    return {
      id: parent.data.id + "->" + child.data.id,
      type: child.data.type,
      sourceId: parent.data.id,
      targetId: child.data.id
    };
  }

  function linkPath(l) {
    var mid = (l.sy + l.ty) / 2;
    return "M" + l.sx + "," + l.sy +
           "C" + l.sx + "," + mid + " " + l.tx + "," + mid + " " + l.tx + "," + l.ty;
  }

  // ------------------------------------------------------------------ render

  /* Animate only when there is a point to it. A hidden tab has no animation
     frames, so a transition there would never finish and exiting nodes would
     linger in the DOM; the same goes for readers who ask for reduced motion. */
  function motionMs(requested) {
    if (!requested || document.hidden) return 0;
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    return mq && mq.matches ? 0 : requested;
  }

  function render(animate) {
    var frame = layout();
    lastFrame = frame;      // view helpers read final positions from here
    var ms = motionMs(animate ? DUR : 0);

    /* With ms === 0 these pass the plain selection straight through, so every
       attribute lands synchronously and .remove() happens immediately. */
    var t = function (sel) {
      return ms > 0 ? sel.transition().duration(ms).ease(d3.easeCubicInOut) : sel;
    };

    drawSoil(frame.nodes, t);
    renderCross(frame, t);

    // --- links ---
    gLinks.selectAll("path.link")
      .data(frame.links, function (d) { return d.id; })
      .join(
        function (enter) {
          return enter.append("path")
            .attr("class", function (d) { return "link " + linkClass(d); })
            .attr("stroke-width", function (d) { return STROKE[d.type] || 3; })
            .attr("d", linkPath)
            .attr("opacity", 0);
        },
        function (update) { return update; },
        function (exit) { return t(exit.attr("pointer-events", "none")).attr("opacity", 0).remove(); }
      )
      .call(function (sel) {
        t(sel).attr("opacity", null).attr("d", linkPath);
      });

    // --- nodes ---
    var node = gNodes.selectAll("g.node")
      .data(frame.nodes, function (d) { return d.id; })
      .join(
        function (enter) {
          var g = enter.append("g")
            .attr("class", nodeClass)
            .attr("transform", translate)
            .attr("opacity", 0)
            .on("click", function (event, d) { select(d.id); });

          g.append("title").text(function (d) { return d.data.title; });

          g.append("circle")
            .attr("class", "dot")
            .attr("r", function (d) { return RADIUS[d.data.type] || 6; });

          g.append("text")
            .attr("class", "label")
            .attr("text-anchor", "middle")
            .attr("dy", labelDy)
            .text(function (d) { return truncate(d.data.title, 30); });

          return g;
        },
        function (update) { return update; },
        function (exit) { return t(exit.attr("pointer-events", "none")).attr("opacity", 0).remove(); }
      );

    node.attr("class", nodeClass).call(function (sel) {
      t(sel).attr("opacity", null).attr("transform", translate);
    });

    // --- collapse / expand badges ---
    var badge = node.selectAll("g.toggle").data(
      function (d) { return hasKids(d.data) ? [d] : []; },
      function (d) { return d.id; }
    );

    badge.exit().remove();

    var badgeEnter = badge.enter().append("g")
      .attr("class", "toggle")
      .on("click", function (event, d) {
        event.stopPropagation();
        toggle(d.id);
      });

    badgeEnter.append("circle").attr("r", 8);
    badgeEnter.append("text");

    badgeEnter.merge(badge)
      .attr("transform", function (d) {
        // sits on the stem that leads back to the parent
        var r = (RADIUS[d.data.type] || 6) + 11;
        return "translate(0," + (d.data.type === "root" ? -r : r) + ")";
      })
      .select("text")
      .text(function (d) { return collapsed.has(d.id) ? "+" : "−"; });
  }

  /* ---------------------------------------------------------- cross-connections
   *
   * A pure overlay. It reads finished node positions out of the frame and draws on
   * top; nothing here is visible to layout(), spreadTrunks() or the staggering, so
   * turning it on cannot move a single node. An edge is drawn only when both of its
   * endpoints are on screen — collapse a domain and its cross-links leave with it.
   *
   * Drawn as a shallow arc bowing *below* the root systems, where the canvas is
   * empty, so the dashed overlay never has to fight the parent-child curves.
   */
  function crossPath(s, t2) {
    var dx = t2.x - s.x;
    var bow = Math.max(70, Math.min(Math.abs(dx) * 0.16, 380));
    var baseY = Math.max(s.y, t2.y);
    return "M" + s.x + "," + s.y +
           "C" + (s.x + dx * 0.25) + "," + (baseY + bow) + " " +
                 (s.x + dx * 0.75) + "," + (baseY + bow) + " " +
                 t2.x + "," + t2.y;
  }

  function renderCross(frame, t) {
    var pos = new Map();
    frame.nodes.forEach(function (n) { pos.set(n.id, n); });

    var visible = !showCross ? [] : crossLinks.filter(function (c) {
      return pos.has(c.from_id) && pos.has(c.to_id);
    }).map(function (c) {
      return { id: c.from_id + "~" + c.to_id + "~" + c.type, c: c,
               s: pos.get(c.from_id), t: pos.get(c.to_id) };
    });

    gCross.selectAll("path.cross")
      .data(visible, function (d) { return d.id; })
      .join(
        function (enter) {
          var p = enter.append("path")
            .attr("class", function (d) { return "cross cross-" + d.c.type; })
            .attr("marker-end", "url(#cross-arrow)")
            .attr("d", function (d) { return crossPath(d.s, d.t); })
            .attr("opacity", 0);
          p.append("title").text(function (d) {
            var a = byId.get(d.c.from_id), b = byId.get(d.c.to_id);
            return (a ? a.title : d.c.from_id) + "  →  " + (b ? b.title : d.c.to_id) +
                   "\n" + d.c.type.replace("_", " ") + " — " + d.c.note;
          });
          return p;
        },
        function (update) { return update; },
        function (exit) { return t(exit.attr("pointer-events", "none")).attr("opacity", 0).remove(); }
      )
      .call(function (sel) {
        t(sel).attr("opacity", null).attr("d", function (d) { return crossPath(d.s, d.t); });
      });
  }

  function drawSoil(nodes, t) {
    var xs = nodes.map(function (d) { return d.x; });
    var min = (xs.length ? Math.min.apply(null, xs) : 0) - 260;
    var max = (xs.length ? Math.max.apply(null, xs) : 0) + 260;

    var soil = gSoil.selectAll("line.soil-line")
      .data([0])
      .join("line")
      .attr("class", "soil-line")
      .attr("y1", SOIL_Y).attr("y2", SOIL_Y);
    t(soil).attr("x1", min).attr("x2", max);

    // a short stem so every trunk looks planted, even with its roots collapsed
    var stems = gSoil.selectAll("line.stem")
      .data(nodes.filter(function (d) { return d.data.type === "trunk"; }),
            function (d) { return d.id; });

    stems.exit().remove();
    var allStems = stems.enter().append("line")
      .attr("class", "stem link to-trunk")
      .attr("stroke-width", STROKE.trunk)
      .merge(stems);

    t(allStems)
      .attr("x1", function (d) { return d.x; })
      .attr("x2", function (d) { return d.x; })
      .attr("y1", function (d) { return d.y; })
      .attr("y2", SOIL_Y + 12);
  }

  function nodeClass(d) {
    return "node t-" + d.data.type +
      (collapsed.has(d.id) ? " collapsed" : "") +
      (d.id === selectedId ? " selected" : "");
  }

  function linkClass(d) {
    if (d.type === "root") return "to-root";
    if (d.type === "trunk") return "to-trunk";
    return "";
  }

  function translate(d) { return "translate(" + d.x + "," + d.y + ")"; }

  function labelDy(d) {
    var r = RADIUS[d.data.type] || 6;
    return d.data.type === "root" ? r + 17 : -(r + 10);
  }

  function truncate(s, n) {
    return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
  }

  // ------------------------------------------------------------ interactions

  function toggle(id) {
    if (collapsed.has(id)) collapsed.delete(id);
    else collapsed.add(id);
    render(true);
  }

  function select(id) {
    selectedId = id;
    gNodes.selectAll("g.node").attr("class", nodeClass);
    showPanel(byId.get(id));
  }

  function lineage(node) {
    var chain = [];
    var cur = node;
    while (cur && cur.parent_id) {
      cur = byId.get(cur.parent_id);
      if (cur) chain.unshift(cur.title);
    }
    return chain;
  }

  function showPanel(n) {
    if (!n) return;
    var kindLabel = {
      root: "Root · foundational text",
      trunk: "Trunk · domain",
      branch: "Branch · field",
      leaf: "Leaf · topic"
    }[n.type] || n.type;

    d3.select("#panel-kind").text(kindLabel);
    d3.select("#panel-title").text(n.title);
    d3.select("#panel-era").text(n.era ? n.era : "");

    var src = "";
    if (n.author && n.source) src = n.source + " — " + n.author;
    else if (n.author) src = n.author;
    else if (n.source) src = n.source;
    d3.select("#panel-source").text(src);

    d3.select("#panel-desc").text(n.description || "");
    d3.select("#panel-disputed").attr("hidden", n.verified === false ? null : true);

    d3.select("#panel-citation-link")
      .attr("href", n.citation_url || null)
      .text(n.citation || "—");

    var chain = lineage(n);
    var childCount = (kids.get(n.id) || []).length;
    var bits = [];
    if (chain.length) bits.push("In: <b>" + chain.join(" › ") + "</b>");
    if (childCount) bits.push(childCount + (childCount === 1 ? " child node" : " child nodes"));
    d3.select("#panel-lineage").html(bits.join("<br>"));

    var links = d3.select("#panel-links").selectAll("li")
      .data(Array.isArray(n.links) ? n.links : [], function (d) { return d.url; });
    links.exit().remove();
    links.enter().append("li").append("a")
      .attr("target", "_blank")
      .attr("rel", "noopener noreferrer")
      .merge(links.select("a"))
      .attr("href", function (d) { return d.url; })
      .text(function (d) { return d.label; });

    d3.select("#panel").attr("hidden", null);
  }

  function closePanel() {
    d3.select("#panel").attr("hidden", true);
    selectedId = null;
    gNodes.selectAll("g.node").attr("class", nodeClass);
  }

  // ------------------------------------------------------------------- view

  /* Move the viewport so the box cx0..cx1 / cy0..cy1 (in tree coordinates) fills the
     screen, never zooming past maxScale. Everything that moves the view goes through
     here, so panning stays consistent with the zoom behaviour. */
  function fitBox(cx0, cy0, cx1, cy1, maxScale, duration) {
    sizeSvg();
    var w = svg.node().clientWidth;
    var h = svg.node().clientHeight;
    var pad = 90;
    var bw = Math.max(cx1 - cx0, 1);
    var bh = Math.max(cy1 - cy0, 1);

    var scale = Math.min((w - pad * 2) / bw, (h - pad * 2) / bh, maxScale);
    scale = Math.max(scale, 0.12);

    var target = d3.zoomIdentity
      .translate(w / 2 - scale * (cx0 + bw / 2), h / 2 - scale * (cy0 + bh / 2))
      .scale(scale);

    var ms = motionMs(duration === undefined ? 600 : duration);
    if (ms > 0) svg.transition().duration(ms).call(zoom.transform, target);
    else svg.call(zoom.transform, target);
  }

  /* Fit every node currently on the tree. This is the "Whole tree" button — at 104
     nodes the tree is about 14:1, so it is a deliberate zoom-out, not the default view. */
  function fitToScreen(duration) {
    var bounds = gNodes.node() && gNodes.node().getBBox();
    if (!bounds || !bounds.width) return;
    fitBox(bounds.x, bounds.y, bounds.x + bounds.width, bounds.y + bounds.height, 1.1, duration);
  }

  /* Every id beneath a node, following both branches and roots. */
  function descendantIds(id, acc) {
    acc = acc || [];
    (kids.get(id) || []).forEach(function (c) {
      acc.push(c.id);
      descendantIds(c.id, acc);
    });
    return acc;
  }

  function boxOf(ids) {
    var want = new Set(ids);
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    (lastFrame ? lastFrame.nodes : []).forEach(function (n) {
      if (!want.has(n.id)) return;
      var pad = halfLabel(n.data);
      x0 = Math.min(x0, n.x - pad); x1 = Math.max(x1, n.x + pad);
      y0 = Math.min(y0, n.y - 30);  y1 = Math.max(y1, n.y + 30);
    });
    return x0 === Infinity ? null : { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  /* Frame one domain — the trunk plus everything hanging off it. This is what the page
     opens on, because fitting all 104 nodes at once renders every label unreadable. */
  function focusDomain(trunkId, duration) {
    var box = boxOf([trunkId].concat(descendantIds(trunkId)));
    if (!box) return false;
    fitBox(box.x0, box.y0, box.x1, box.y1, 1.0, duration);
    return true;
  }

  /* Centre a single node at a comfortably readable zoom. */
  function focusNode(id, duration) {
    var n = (lastFrame ? lastFrame.nodes : []).filter(function (x) { return x.id === id; })[0];
    if (!n) return false;
    fitBox(n.x - 420, n.y - 240, n.x + 420, n.y + 240, 1.0, duration);
    return true;
  }

  // ------------------------------------------------------------------ wiring

  /* Expanding keeps the reader where they are — refitting here would dump them into the
     unreadable 14:1 overview. Collapsing does refit, because with only the trunks left
     there is nothing to see at the previous zoom. */
  d3.select("#btn-expand").on("click", function () {
    collapsed.clear();
    render(true);
  });

  d3.select("#btn-collapse").on("click", function () {
    collapsed = new Set();
    byId.forEach(function (n) { if (hasKids(n)) collapsed.add(n.id); });
    render(true);
    setTimeout(fitToScreen, DUR);
  });

  d3.select("#btn-whole-tree").on("click", function () { fitToScreen(); });

  /* Toggling the overlay redraws only the overlay layer. It deliberately does not
     re-run layout, refit the view, or touch the collapse set — turning connections
     on should never move the tree under the reader. */
  d3.select("#btn-connections").on("click", function () {
    showCross = !showCross;
    d3.select(this).attr("aria-pressed", showCross ? "true" : "false");
    var ms = motionMs(DUR);
    renderCross(lastFrame || { nodes: [] }, function (sel) {
      return ms > 0 ? sel.transition().duration(ms).ease(d3.easeCubicInOut) : sel;
    });
  });
  d3.select("#panel-close").on("click", closePanel);

  // ------------------------------------------------------------------ search

  /* Titles carry a lot of diacritics — Āryabhaṭīya, Suśruta Saṃhitā, Dēnkard. Stripping
     combining marks lets someone type "aryabhatiya" or "susruta" and still find them.
     The character class below is the combining-diacritics block, U+0300 to U+036F; the
     characters are literal because escaping them here has bitten this file before. */
  function fold(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  var KIND_LABEL = { root: "foundational text", trunk: "domain", branch: "field", leaf: "topic" };

  function searchNodes(query) {
    var q = fold(query.trim());
    if (!q) return [];
    var hits = [];
    byId.forEach(function (n) {
      var hay = fold(n.title);
      var at = hay.indexOf(q);
      if (at === -1 && n.author) at = fold(n.author).indexOf(q) === -1 ? -1 : 500;
      if (at === -1) return;
      hits.push({ node: n, rank: at });
    });
    // whole-word-start matches first, then alphabetical
    hits.sort(function (a, b) {
      return a.rank - b.rank || a.node.title.localeCompare(b.node.title);
    });
    return hits.slice(0, 8).map(function (h) { return h.node; });
  }

  var searchInput = d3.select("#search-input");
  var searchList = d3.select("#search-results");
  var activeResults = [];
  var activeIndex = -1;

  function renderResults(results) {
    activeResults = results;
    activeIndex = results.length ? 0 : -1;

    var items = searchList.selectAll("li").data(results, function (d) { return d.id; });
    items.exit().remove();
    var enter = items.enter().append("li")
      .attr("role", "option")
      .on("mousedown", function (event, d) {
        event.preventDefault();          // keep focus so blur doesn't close first
        jumpTo(d.id);
      });
    enter.append("span").attr("class", "r-title");
    enter.append("small");

    var all = enter.merge(items);
    all.select(".r-title").text(function (d) { return d.title; });
    all.select("small").text(function (d) {
      var bits = [KIND_LABEL[d.type] || d.type];
      if (d.era) bits.push(d.era);
      return bits.join(" · ");
    });
    highlight();
    searchList.attr("hidden", results.length ? null : true);
    searchInput.attr("aria-expanded", results.length ? "true" : "false");
  }

  function highlight() {
    searchList.selectAll("li").attr("aria-selected", function (d, i) {
      return i === activeIndex ? "true" : null;
    });
  }

  function closeResults() {
    searchList.attr("hidden", true);
    searchInput.attr("aria-expanded", "false");
    activeResults = [];
    activeIndex = -1;
  }

  /* Reveal a node, then centre it and open its detail. A node hidden inside a collapsed
     ancestor is expanded on the way in — otherwise search would silently find nothing. */
  function jumpTo(id) {
    var node = byId.get(id);
    if (!node) return;

    var reopened = false;
    var cur = node;
    while (cur && cur.parent_id) {
      cur = byId.get(cur.parent_id);
      if (cur && collapsed.has(cur.id)) { collapsed.delete(cur.id); reopened = true; }
    }
    if (collapsed.has(id)) { collapsed.delete(id); reopened = true; }
    if (reopened) render(true);

    focusNode(id);
    select(id);
    closeResults();
    searchInput.property("value", node.title).node().blur();
  }

  searchInput
    .on("input", function () { renderResults(searchNodes(this.value)); })
    .on("focus", function () { if (this.value.trim()) renderResults(searchNodes(this.value)); })
    .on("blur", function () { setTimeout(closeResults, 120); })
    .on("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!activeResults.length) return;
        event.preventDefault();
        activeIndex = (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + activeResults.length) % activeResults.length;
        highlight();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (activeResults[activeIndex]) jumpTo(activeResults[activeIndex].id);
      } else if (event.key === "Escape") {
        event.stopPropagation();
        closeResults();
        this.blur();
      }
    });

  d3.select(window).on("keydown", function (event) {
    if (event.key === "Escape") closePanel();
    // "/" focuses search, the usual shortcut, as long as you are not already typing
    if (event.key === "/" && event.target.tagName !== "INPUT") {
      event.preventDefault();
      searchInput.node().focus();
    }
  });

  /* Resizing keeps whatever the reader was looking at. It used to refit the whole tree,
     which now would throw them out of the domain they were reading. */
  d3.select(window).on("resize", function () { sizeSvg(); });
})();
