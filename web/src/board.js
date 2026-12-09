function unitPortraitHtml(u){
  const uName = tEnt("champions", u.display_name);
  const img = u.icon
    ? `<img class="u-pic" src="${esc(u.icon)}" alt="${esc(uName)}" loading="lazy">`
    : `<div class="u-fallback">${esc(uName.slice(0,2))}</div>`;
  const stars = u.stars>=3 ? `<div class="u-stars">${ICO.star3}</div>` : "";
  const lock = u.is_unlock ? `<div class="u-lock" title="${esc(tUI("unlockable"))}">${ICO.lock}</div>` : "";
  const items = u.items.length
    ? `<div class="u-items">${u.items.map(it=>{
        const itName = tEnt("items", it.name);
        return it.icon
          ? `<img class="it-ico" src="${esc(it.icon)}" title="${esc(itName)}" alt="${esc(itName)}" loading="lazy">`
          : `<span class="it-ico" title="${esc(itName)}" style="font-size:9px;display:grid;place-items:center">${esc(itName[0]||"?")}</span>`;
      }).join("")}</div>`
    : "";
  return `
    <div class="u-card" title="${esc(uName)}${u.items.length?" — "+u.items.map(i=>tEnt("items",i.name)).join(", "):""}">
      <div class="u-pic-wrap cost-${u.cost}">${stars}${lock}${img}${items}</div>
      <div class="u-name">${esc(uName)}</div>
    </div>`;
}


function toggleCompMirror(){
  compMirrored = !compMirrored;
  if(!currentView || currentView.kind !== "comp") return;
  const boardEl = $("#compBoard");
  if(boardEl){
    boardEl.querySelectorAll(".brow").forEach(brow => {
      brow.append(...Array.from(brow.children).reverse());
    });
    const comp = ALL_COMPS.find(x => x.slug === currentView.slug);
    const svgEl = boardEl.querySelector(".comp-board-svg");
    if(comp && svgEl){
      svgEl.outerHTML = renderCompBoardArrowsSvg(comp, compMirrored);
    }
    const btn = $("#compMirrorBtn");
    if(btn){
      btn.classList.toggle("btn-primary", compMirrored);
      const lbl = btn.querySelector("span");
      if(lbl) lbl.textContent = compMirrored ? tUI("posMirroredOn") : tUI("posMirror");
    }
    return;
  }
  renderCompModal(currentView.slug);
}

function togglePosMirror(){
  posMirrored = !posMirrored;
  if(!currentView || currentView.kind !== "pos_detail") return;
  const wrap = $("#posBoardWrap");
  const pat = (POS_DATA.patterns || []).find(p => p.id === currentView.id);
  if(wrap && pat){
    const prevScroll = wrap.querySelector(".tboard-scroll");
    const sx = prevScroll ? prevScroll.scrollLeft : 0;
    wrap.innerHTML = renderTacticalBoard(pat, posMirrored);
    const nextScroll = wrap.querySelector(".tboard-scroll");
    if(nextScroll && sx) nextScroll.scrollLeft = sx;
    const btn = $("#posMirrorBtn");
    if(btn){
      btn.classList.toggle("btn-primary", posMirrored);
      const lbl = btn.querySelector("span");
      if(lbl) lbl.textContent = posMirrored ? tUI("posMirroredOn") : tUI("posMirror");
    }
    return;
  }
  renderPosDetailModal(currentView.id);
}


const BOARD_ARROW_STYLES = {
  focus: { color: "#fb923c", dash: "", marker: true, aoeGlow: false },
  flank: { color: "#38bdf8", dash: 'stroke-dasharray="7 5"', marker: true, aoeGlow: false },
  shred: { color: "#c084fc", dash: 'stroke-dasharray="4 4"', marker: true, aoeGlow: false },
  aoe: { color: "#fb7185", dash: "", marker: true, aoeGlow: true },
  link: { color: "#f472b6", dash: "", marker: false, aoeGlow: false }
};

function _arrowEdgeDist(dx, dy, rx, ry){
  const len = Math.hypot(dx, dy) || 1;
  const ux = Math.abs(dx) / len, uy = Math.abs(dy) / len;
  return Math.min(ux > 1e-4 ? rx / ux : 1e9, uy > 1e-4 ? ry / uy : 1e9);
}

function _trimArrowSegment(x1, y1, x2, y2, hw, hh, pad1, pad2){
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const s1 = pad1 === null ? 0 : _arrowEdgeDist(dx, dy, hw / 2 + pad1, hh / 2 + pad1);
  const s2 = pad2 === null ? 0 : _arrowEdgeDist(dx, dy, hw / 2 + pad2, hh / 2 + pad2);
  if(len <= s1 + s2 + 8) return { ax1: x1, ay1: y1, ax2: x2, ay2: y2 };
  return {
    ax1: x1 + (dx / len) * s1,
    ay1: y1 + (dy / len) * s1,
    ax2: x2 - (dx / len) * s2,
    ay2: y2 - (dy / len) * s2
  };
}

function _buildMultiPointPathD(pts, curveMode){
  if(curveMode === "corner"){
    const rMax = 14;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for(let i = 1; i < pts.length - 1; i++){
      const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
      const d1 = Math.hypot(cur.x - prev.x, cur.y - prev.y) || 1;
      const d2 = Math.hypot(next.x - cur.x, next.y - cur.y) || 1;
      const r = Math.min(rMax, d1 * 0.35, d2 * 0.35);
      const bx = cur.x - ((cur.x - prev.x) / d1) * r;
      const by = cur.y - ((cur.y - prev.y) / d1) * r;
      const ax = cur.x + ((next.x - cur.x) / d2) * r;
      const ay = cur.y + ((next.y - cur.y) / d2) * r;
      d += ` L ${bx.toFixed(1)} ${by.toFixed(1)} Q ${cur.x.toFixed(1)} ${cur.y.toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  }
  const t = 0.5;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for(let i = 0; i < pts.length - 1; i++){
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * (t * 2);
    const c1y = p1.y + ((p2.y - p0.y) / 6) * (t * 2);
    const c2x = p2.x - ((p3.x - p1.x) / 6) * (t * 2);
    const c2y = p2.y - ((p3.y - p1.y) / 6) * (t * 2);
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function renderBoardArrowsSvg(arrows, hexPos, opts){
  const { width, height, hexW, hexH, className = "tboard-svg", idPrefix = "arr" } = opts;
  let pathsSvg = "";
  for(const ar of (arrows || [])){
    if(!ar || !ar.from || !ar.to) continue;
    const style = BOARD_ARROW_STYLES[ar.kind] || BOARD_ARROW_STYLES.flank;
    const marker = style.marker ? `marker-end="url(#${esc(idPrefix)}-${esc(ar.kind)})"` : "";
    const endPad = style.marker ? 6 : 2;
    const mids = (Array.isArray(ar.waypoints) && ar.waypoints.length)
      ? ar.waypoints
      : (ar.via && ar.via.length === 2 ? [ar.via] : []);
    const rawCoords = [ar.from, ...mids, ar.to];
    const pts = rawCoords.map(c => {
      const p = hexPos(c[0], c[1]);
      return { x: p.cx, y: p.cy };
    });
    if(pts.length === 2){
      const seg = _trimArrowSegment(pts[0].x, pts[0].y, pts[1].x, pts[1].y, hexW, hexH, 2, endPad);
      if(style.aoeGlow){
        pathsSvg += `<line x1="${seg.ax1.toFixed(1)}" y1="${seg.ay1.toFixed(1)}" x2="${seg.ax2.toFixed(1)}" y2="${seg.ay2.toFixed(1)}" stroke="rgba(251,113,133,.22)" stroke-width="18" stroke-linecap="round"/>`;
      }
      pathsSvg += `<line x1="${seg.ax1.toFixed(1)}" y1="${seg.ay1.toFixed(1)}" x2="${seg.ax2.toFixed(1)}" y2="${seg.ay2.toFixed(1)}" stroke="${style.color}" stroke-width="3" stroke-linecap="round" ${style.dash} ${marker}/>`;
      continue;
    }
    const sStart = _trimArrowSegment(pts[0].x, pts[0].y, pts[1].x, pts[1].y, hexW, hexH, 2, null);
    const sEnd = _trimArrowSegment(pts[pts.length - 2].x, pts[pts.length - 2].y, pts[pts.length - 1].x, pts[pts.length - 1].y, hexW, hexH, null, endPad);
    pts[0] = { x: sStart.ax1, y: sStart.ay1 };
    pts[pts.length - 1] = { x: sEnd.ax2, y: sEnd.ay2 };
    const d = pts.length === 3 && ar.curve !== "corner"
      ? `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} Q ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)} ${pts[2].x.toFixed(1)} ${pts[2].y.toFixed(1)}`
      : _buildMultiPointPathD(pts, ar.curve);
    if(style.aoeGlow){
      pathsSvg += `<path d="${d}" fill="none" stroke="rgba(251,113,133,.22)" stroke-width="18" stroke-linecap="round"/>`;
    }
    pathsSvg += `<path d="${d}" fill="none" stroke="${style.color}" stroke-width="3" stroke-linecap="round" ${style.dash} ${marker}/>`;
  }
  const markerDefs = Object.entries(BOARD_ARROW_STYLES)
    .filter(([, st]) => st.marker)
    .map(([k, st]) => `<marker id="${esc(idPrefix)}-${esc(k)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${st.color}"/></marker>`)
    .join("");
  return `<svg class="${esc(className)}" viewBox="0 0 ${width} ${height}"><defs>${markerDefs}</defs>${pathsSvg}</svg>`;
}

function renderTacticalBoard(pat, mirrored){
  const isDual = pat.board_mode === "dual_8x7";
  const nrows = isDual ? 8 : 4;
  const isCompact = window.innerWidth <= 560;
  const hw = isCompact ? 40 : 62, hh = isCompact ? 42 : 60, gx = isCompact ? 3 : 6, gy = isCompact ? 3 : 5;
  const indent = isCompact ? 21 : 34, padX = isCompact ? 6 : 10, padY = isDual ? (isCompact ? 24 : 30) : (isCompact ? 8 : 10);
  const river = isDual ? (isCompact ? 14 : 18) : 0;
  const W = padX * 2 + indent + 7 * hw + 6 * gx;
  const H = padY * 2 + nrows * hh + (nrows - 1) * gy + river;

  const hexPos = (r, col) => {
    const mc = mirrored ? (6 - col) : col;
    const x = padX + (r % 2 === 1 ? indent : 0) + mc * (hw + gx);
    const y = padY + r * (hh + gy) + (isDual && r >= 4 ? river : 0);
    return { x, y, cx: x + hw / 2, cy: y + hh / 2 };
  };

  const zoneMap = new Map();
  for(const z of (pat.zones || [])){
    zoneMap.set(`${z.row},${z.col}`, z.kind);
  }
  const tokMap = new Map();
  for(const tk of (pat.tokens || [])){
    tokMap.set(`${tk.row},${tk.col}`, tk);
  }

  let hexesHtml = "";
  for(let r = 0; r < nrows; r++){
    for(let col = 0; col < 7; col++){
      const { x, y } = hexPos(r, col);
      const zKind = zoneMap.get(`${r},${col}`);
      const tk = tokMap.get(`${r},${col}`);
      const zCls = zKind ? `zone-${esc(zKind)}` : "";
      const enemyEmpty = (isDual && r < 4 && !tk) ? "enemy-empty" : "";
      if(tk){
        const uName = tk.display_name ? tEnt("champions", tk.display_name) : "";
        const roleLbl = lang === "vi" ? (tk.label_vi || tk.label_en) : (tk.label_en || tk.label_vi);
        const sideCls = tk.side === "enemy" ? "side-enemy" : `role-${esc(tk.role)}`;
        const pic = tk.icon
          ? `<img src="${esc(tk.icon)}" alt="${esc(uName)}">`
          : `<div class="thex-fb">${esc((uName || roleLbl || "?").slice(0,3))}</div>`;
        hexesHtml += `<div class="thex filled ${sideCls} ${zCls}" style="left:${x}px;top:${y}px" title="${esc(uName ? uName + " — " + roleLbl : roleLbl)}">
          ${pic}
          <div class="thex-lbl">${esc(roleLbl || uName)}</div>
        </div>`;
      } else {
        hexesHtml += `<div class="thex ${enemyEmpty} ${zCls}" style="left:${x}px;top:${y}px"></div>`;
      }
    }
  }

  const arrowsSvg = renderBoardArrowsSvg(pat.arrows, hexPos, {
    width: W,
    height: H,
    hexW: hw,
    hexH: hh,
    className: "tboard-svg",
    idPrefix: "arr"
  });

  const riverY = padY + 4 * hh + 3 * gy + river / 2;
  const sideExtras = isDual ? `
    <div class="tboard-side-lbl" style="top:6px;color:#fda4af">${esc(tUI("posEnemySide"))}</div>
    <div class="tboard-river" style="top:${riverY}px"></div>
    <div class="tboard-side-lbl" style="bottom:6px;color:#7dd3fc">${esc(tUI("posAllySide"))}</div>
  ` : "";

  return `
    <div class="tboard-scroll">
      <div class="tboard-stage ${isCompact ? "compact" : ""}" style="width:${W}px;height:${H}px">
        ${sideExtras}
        ${hexesHtml}
        ${arrowsSvg}
      </div>
    </div>
    <div class="legend-bar">
      <span><i class="legend-dot" style="background:#fb923c"></i>${esc(tUI("posLegendFocus"))}</span>
      <span><i class="legend-dot" style="background:#38bdf8"></i>${esc(tUI("posLegendFlank"))}</span>
      <span><i class="legend-dot" style="background:rgba(244,63,94,.55);border:1px dashed #fb7185"></i>${esc(tUI("posLegendDanger"))}</span>
      <span><i class="legend-dot" style="background:rgba(250,204,21,.55)"></i>${esc(tUI("posLegendBuff"))}</span>
    </div>
  `;
}

function _hexDist(r1, c1, r2, c2){
  const q1 = c1 - Math.floor(r1 / 2);
  const q2 = c2 - Math.floor(r2 / 2);
  const dq = q1 - q2, dr = r1 - r2;
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(-dq - dr));
}

function buildCompBoardArrows(c){
  const placed = [];
  for(const u of (c?.final_comp || [])){
    if(u.board_index !== null && u.board_index >= 0 && u.board_index < 28){
      placed.push({
        u,
        r: Math.floor(u.board_index / 7),
        col: u.board_index % 7,
        name: (u.display_name || "").toLowerCase()
      });
    }
  }
  const propNames = new Set(["maracas", "ukelele", "demonvision_infernal idol", "demonvision_infernalidol"]);
  const isProp = p => p.u.cost === 0 || propNames.has(p.name);
  const auraItems = new Set(["zeke's herald", "chalice of power", "locket of the iron solari", "aegis of the legion", "banshee's veil"]);
  const flankers = new Set(["pyke", "akali", "katarina", "nocturne", "yone", "zed", "qiyana", "evelynn", "gwen"]);

  const arrows = [];
  const seen = new Set();
  const addArrow = (ar) => {
    const key = `${ar.kind}:${ar.from[0]},${ar.from[1]}->${ar.to[0]},${ar.to[1]}`;
    if(seen.has(key)) return;
    seen.add(key);
    arrows.push(ar);
  };

  for(const p of placed){
    if(isProp(p)){
      const adj = placed
        .filter(q => !isProp(q) && _hexDist(p.r, p.col, q.r, q.col) === 1)
        .sort((a, b) => ((b.u.items?.length || 0) - (a.u.items?.length || 0)) || ((b.u.cost || 0) - (a.u.cost || 0)));
      for(const q of adj){
        addArrow({ from: [p.r, p.col], to: [q.r, q.col], kind: "link" });
      }
      continue;
    }

    if(p.name === "twisted fate" || p.name === "twistedfate"){
      const others = placed.filter(q => q !== p && !isProp(q));
      if(others.length){
        others.sort((a, b) => {
          const da = _hexDist(p.r, p.col, a.r, a.col);
          const db = _hexDist(p.r, p.col, b.r, b.col);
          return da - db || ((b.u.items?.length || 0) - (a.u.items?.length || 0)) || ((b.u.cost || 0) - (a.u.cost || 0));
        });
        const target = others[0];
        addArrow({ from: [p.r, p.col], to: [target.r, target.col], kind: "link" });
      }
    }

    const hasAura = (p.u.items || []).some(it => auraItems.has((it.name || "").toLowerCase()));
    if(hasAura){
      for(const q of placed){
        if(!isProp(q) && q.r === p.r && Math.abs(q.col - p.col) === 1){
          addArrow({ from: [p.r, p.col], to: [q.r, q.col], kind: "link" });
        }
      }
    }

    if(flankers.has(p.name) && p.r >= 1){
      const targetCol = p.col <= 3 ? 0 : 6;
      const ar = { from: [p.r, p.col], to: [0, targetCol], kind: "flank" };
      if(p.r >= 2 && p.col !== targetCol) ar.via = [1, targetCol];
      addArrow(ar);
    }
  }
  return arrows;
}

function getCompBoardMetrics(){
  const isCompact = window.innerWidth <= 640;
  const hw = isCompact ? 41 : 72;
  const hh = isCompact ? 50 : 82;
  const gx = isCompact ? 3 : 6;
  const gy = isCompact ? 6 : 10;
  const indent = isCompact ? 22 : 38;
  return {
    hw, hh, gx, gy, indent,
    width: indent + 7 * hw + 6 * gx,
    height: 4 * hh + 3 * gy
  };
}

function renderCompBoardArrowsSvg(c, mirrored){
  const m = getCompBoardMetrics();
  const arrows = buildCompBoardArrows(c);
  const hexPos = (r, col) => {
    const mc = mirrored ? (6 - col) : col;
    const x = (r % 2 === 1 ? m.indent : 0) + mc * (m.hw + m.gx);
    const y = r * (m.hh + m.gy);
    return { x, y, cx: x + m.hw / 2, cy: y + m.hh / 2 };
  };
  return renderBoardArrowsSvg(arrows, hexPos, {
    width: m.width,
    height: m.height,
    hexW: m.hw,
    hexH: m.hh,
    className: "tboard-svg comp-board-svg",
    idPrefix: "comp-arr"
  });
}

