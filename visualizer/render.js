// ============================================================================
// Shared render primitives. Every pattern module's `view` payload is handed to
// one of these. Each function fully rebuilds the DOM inside `container` for
// the CURRENT step; engine.js wraps every call in document.startViewTransition
// so the browser animates elements that share the same view-transition-name
// between the previous DOM state and this one (position/size/color morph).
// ============================================================================
const Render = (() => {
  const SLOT_W = 52, SLOT_GAP = 8, SLOT_STEP = SLOT_W + SLOT_GAP;

  function vtName(el, name) {
    // view-transition-name must be unique per simultaneously-rendered element
    if ('viewTransitionName' in el.style) el.style.viewTransitionName = name;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ------------------------------------------------------------------ track
  // opts: { slots:[{key,label,cls}], pointers:[{key,label,slot,cls}], caption, note, vertical }
  function track(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'track' + (opts.vertical ? ' vertical' : ''));

    const row = el('div', 'track-row');
    (opts.slots || []).forEach((slot) => {
      const chip = el('div', 'chip ' + (slot.cls || ''), slot.label);
      vtName(chip, 'chip-' + slot.key);
      row.appendChild(chip);
    });
    wrap.appendChild(row);

    if (!opts.vertical && opts.pointers && opts.pointers.length) {
      const prow = el('div', 'pointer-row');
      prow.style.height = (opts.pointers.length * 34) + 'px';
      opts.pointers.forEach((p, i) => {
        const pEl = el('div', 'pointer p-' + ((i % 4) + 1) + ' ' + (p.cls || ''));
        pEl.style.setProperty('--x', (p.slot * SLOT_STEP) + 'px');
        pEl.style.top = (i * 34) + 'px';
        const arrow = el('div', 'arrow', '▲');
        const label = el('div', '', p.label);
        pEl.appendChild(arrow);
        pEl.appendChild(label);
        vtName(pEl, 'ptr-' + p.key);
        prow.appendChild(pEl);
      });
      wrap.appendChild(prow);
    }

    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // ------------------------------------------------------------- linkedList
  // opts: { nodes:[{key,value,cls,labels:[str]}], links:[{reversed}] (n-1, between nodes[i] and nodes[i+1]),
  //         tail:'null'|'cycle', caption, note }
  function linkedList(container, opts) {
    container.innerHTML = '';
    const track = el('div', 'll-track');
    const nodes = opts.nodes || [];
    nodes.forEach((n, i) => {
      const nodeWrap = el('div', 'll-node-wrap');
      const node = el('div', 'll-node ' + (n.cls || ''), n.value);
      vtName(node, 'll-' + n.key);
      if (n.labels && n.labels.length) {
        const labels = el('div', 'll-node-labels');
        n.labels.forEach((l) => labels.appendChild(el('span', '', l)));
        node.appendChild(labels);
      }
      nodeWrap.appendChild(node);
      track.appendChild(nodeWrap);

      if (i < nodes.length - 1) {
        const linkInfo = (opts.links && opts.links[i]) || {};
        const arrow = el('div', 'll-arrow' + (linkInfo.reversed ? ' reversed' : '') + (linkInfo.active ? ' active-link' : '') + (linkInfo.dim ? ' dim' : ''));
        vtName(arrow, 'arrow-' + i);
        track.appendChild(arrow);
      }
    });
    if (opts.tail) track.appendChild(el('div', 'll-null', opts.tail));
    container.appendChild(track);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // ------------------------------------------------------------------- tree
  // opts: { tree:{id,value,left,right}, highlights:{id:cls}, sidePanel:{title,items:[{text,top}]}, caption, note }
  function layoutTree(root) {
    const positions = {};
    let leafX = 0;
    const XSTEP = 56, YSTEP = 64;
    const assign = (node, depth) => {
      if (!node) return;
      assign(node.left, depth + 1);
      const x = node.left || node.right
        ? (node.left && node.right
          ? (positions[node.left.id].x + positions[node.right.id].x) / 2
          : (node.left ? positions[node.left.id].x + XSTEP / 2 : positions[node.right.id].x - XSTEP / 2))
        : leafX++ * XSTEP;
      positions[node.id] = { x, y: depth * YSTEP + 24 };
      assign(node.right, depth + 1);
    };
    assign(root, 0);
    return positions;
  }

  function tree(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'tree-wrap');
    const svgWrap = el('div', 'tree-svg-wrap');

    if (opts.tree) {
      const positions = layoutTree(opts.tree);
      const xs = Object.values(positions).map((p) => p.x);
      const ys = Object.values(positions).map((p) => p.y);
      const width = Math.max(...xs) + 60;
      const height = Math.max(...ys) + 50;
      svgWrap.style.width = width + 'px';
      svgWrap.style.height = height + 'px';

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', width);
      svg.setAttribute('height', height);
      svg.style.position = 'absolute';
      svg.style.inset = '0';

      const drawEdges = (node) => {
        if (!node) return;
        const p = positions[node.id];
        [node.left, node.right].forEach((child) => {
          if (!child) return;
          const cp = positions[child.id];
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', p.x); line.setAttribute('y1', p.y);
          line.setAttribute('x2', cp.x); line.setAttribute('y2', cp.y);
          line.setAttribute('stroke', 'var(--border)');
          line.setAttribute('stroke-width', '2');
          svg.appendChild(line);
          drawEdges(child);
        });
      };
      drawEdges(opts.tree);
      svgWrap.appendChild(svg);

      const highlights = opts.highlights || {};
      const placeNodes = (node) => {
        if (!node) return;
        const p = positions[node.id];
        const nodeEl = el('div', 'tree-node-el ' + (highlights[node.id] || ''), node.value);
        nodeEl.style.left = p.x + 'px';
        nodeEl.style.top = p.y + 'px';
        vtName(nodeEl, 'tnode-' + node.id);
        svgWrap.appendChild(nodeEl);
        placeNodes(node.left);
        placeNodes(node.right);
      };
      placeNodes(opts.tree);
    }
    wrap.appendChild(svgWrap);

    if (opts.sidePanel) {
      const side = el('div', 'tree-side');
      side.appendChild(el('h4', '', opts.sidePanel.title));
      const ul = el('ul');
      const items = opts.sidePanel.items || [];
      if (!items.length) {
        ul.appendChild(el('li', 'empty', 'empty'));
      } else {
        items.forEach((item, i) => {
          const text = typeof item === 'string' ? item : item.text;
          const cls = (typeof item === 'object' && item.top) ? 'top' : '';
          const li = el('li', cls, text);
          vtName(li, 'side-' + (typeof item === 'object' && item.key ? item.key : text + i));
          ul.appendChild(li);
        });
      }
      side.appendChild(ul);
      wrap.appendChild(side);
    }

    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // -------------------------------------------------------------- intervals
  // opts: { items:[{key,start,end,cls,label}], domain:[min,max], caption, note }
  function intervals(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'interval-wrap');
    const axis = el('div', 'interval-axis');
    const [min, max] = opts.domain;
    const span = max - min || 1;
    const toPct = (v) => ((v - min) / span) * 100;

    const items = opts.items || [];
    items.forEach((it, i) => {
      const bar = el('div', 'interval-bar ' + (it.cls || ''), it.label != null ? it.label : `${it.start}–${it.end}`);
      bar.style.left = toPct(it.start) + '%';
      bar.style.width = Math.max(toPct(it.end) - toPct(it.start), 4) + '%';
      bar.style.top = (it.row != null ? it.row : i % 3) * 34 + 'px';
      vtName(bar, 'ivl-' + it.key);
      axis.appendChild(bar);
    });

    [min, max].forEach((v) => {
      const tick = el('div', 'interval-tick', String(v));
      tick.style.left = toPct(v) + '%';
      axis.appendChild(tick);
    });

    wrap.appendChild(axis);
    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // ------------------------------------------------------------------- bits
  // opts: { rows:[{key,label,bits:[{key,val,cls}]}], result:{label,bits:[{key,val,cls}]}, caption, note }
  function bits(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'bits-wrap');
    (opts.rows || []).forEach((row) => {
      const rEl = el('div', 'bits-row');
      rEl.appendChild(el('div', 'row-label', row.label));
      const group = el('div', 'bit-group');
      row.bits.forEach((b) => {
        const bEl = el('div', 'bit ' + (b.cls || ''), String(b.val));
        vtName(bEl, 'bit-' + b.key);
        group.appendChild(bEl);
      });
      rEl.appendChild(group);
      wrap.appendChild(rEl);
    });
    if (opts.result) {
      const rEl = el('div', 'bits-row result');
      rEl.appendChild(el('div', 'row-label', opts.result.label));
      const group = el('div', 'bit-group');
      opts.result.bits.forEach((b) => {
        const bEl = el('div', 'bit ' + (b.cls || ''), String(b.val));
        vtName(bEl, 'rbit-' + b.key);
        group.appendChild(bEl);
      });
      rEl.appendChild(group);
      wrap.appendChild(rEl);
    }
    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // -------------------------------------------------------------------- dual
  // opts: { left:{title,view}, right:{title,view}, caption, note }
  // Renders two sub-views side by side (e.g. the two heaps in Pattern 09).
  function dual(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'dual-wrap');
    wrap.style.display = 'flex';
    wrap.style.gap = '36px';
    wrap.style.alignItems = 'flex-start';
    [opts.left, opts.right].forEach((side) => {
      const col = el('div', 'dual-col');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.alignItems = 'center';
      col.style.gap = '10px';
      if (side.title) col.appendChild(el('div', 'caption', side.title));
      const sub = el('div');
      renderView(sub, side.view);
      col.appendChild(sub);
      wrap.appendChild(col);
    });
    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  // ------------------------------------------------------------------ graph
  // opts: { nodes:[{id,label,x,y,cls,badge}], edges:[{from,to,cls}],
  //         sidePanel:{title,items}, width, height, caption, note }
  // Directed graph with explicit coordinates (for DAGs / topological sort).
  function graph(container, opts) {
    container.innerHTML = '';
    const wrap = el('div', 'tree-wrap');
    const svgWrap = el('div', 'tree-svg-wrap');
    const width = opts.width || 320, height = opts.height || 240;
    svgWrap.style.width = width + 'px';
    svgWrap.style.height = height + 'px';

    const pos = {};
    (opts.nodes || []).forEach((n) => { pos[n.id] = n; });

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.style.position = 'absolute';
    svg.style.inset = '0';

    (opts.edges || []).forEach((e) => {
      const a = pos[e.from], b = pos[e.to];
      if (!a || !b) return;
      // shorten the line so the arrowhead lands on the node's rim (r = 17)
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const R = 20;
      const x1 = a.x + (dx / len) * R, y1 = a.y + (dy / len) * R;
      const x2 = b.x - (dx / len) * R, y2 = b.y - (dy / len) * R;
      const color = e.cls === 'active' ? 'var(--accent)' : e.cls === 'dim' ? 'var(--dim)' : 'var(--border)';
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1);
      line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      line.setAttribute('stroke', color);
      line.setAttribute('stroke-width', e.cls === 'active' ? '3' : '2');
      svg.appendChild(line);
      // arrowhead as a small triangle at (x2, y2)
      const ang = Math.atan2(dy, dx);
      const tip = (t) => `${x2 - 9 * Math.cos(ang - t)},${y2 - 9 * Math.sin(ang - t)}`;
      const tri = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      tri.setAttribute('points', `${x2},${y2} ${tip(0.45)} ${tip(-0.45)}`);
      tri.setAttribute('fill', color);
      svg.appendChild(tri);
    });
    svgWrap.appendChild(svg);

    (opts.nodes || []).forEach((n) => {
      const nodeEl = el('div', 'tree-node-el ' + (n.cls || ''), n.label);
      nodeEl.style.left = n.x + 'px';
      nodeEl.style.top = n.y + 'px';
      vtName(nodeEl, 'gnode-' + n.id);
      svgWrap.appendChild(nodeEl);
      if (n.badge != null) {
        const badge = el('div', 'graph-badge', String(n.badge));
        badge.style.left = n.x + 'px';
        badge.style.top = (n.y + 26) + 'px';
        svgWrap.appendChild(badge);
      }
    });
    wrap.appendChild(svgWrap);

    if (opts.sidePanel) {
      const side = el('div', 'tree-side');
      side.appendChild(el('h4', '', opts.sidePanel.title));
      const ul = el('ul');
      const items = opts.sidePanel.items || [];
      if (!items.length) {
        ul.appendChild(el('li', 'empty', 'empty'));
      } else {
        items.forEach((item, i) => {
          const text = typeof item === 'string' ? item : item.text;
          const li = el('li', '', text);
          vtName(li, 'side-' + (typeof item === 'object' && item.key ? item.key : text + i));
          ul.appendChild(li);
        });
      }
      side.appendChild(ul);
      wrap.appendChild(side);
    }

    container.appendChild(wrap);
    if (opts.caption) container.appendChild(el('div', 'caption', opts.caption));
    if (opts.note) container.appendChild(el('div', 'note', opts.note));
  }

  function renderView(container, view) {
    if (!view) { container.innerHTML = ''; return; }
    const fn = { track, linkedList, tree, intervals, bits, dual, graph }[view.type];
    if (!fn) { container.textContent = 'Unknown view type: ' + view.type; return; }
    fn(container, view);
  }

  return { track, linkedList, tree, intervals, bits, dual, graph, renderView };
})();
