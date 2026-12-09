function compSlugFromUrl(){
  return new URLSearchParams(location.search).get("comp") || "";
}

function syncCompUrl(slug, opts){
  if(opts && opts.fromUrl) return;
  const url = new URL(location.href);
  if(slug) url.searchParams.set("comp", slug);
  else url.searchParams.delete("comp");
  const nextUrl = url.pathname + url.search + url.hash;
  const curUrl = location.pathname + location.search + location.hash;
  if(nextUrl !== curUrl){
    if(opts && opts.replace) history.replaceState(null, "", nextUrl);
    else history.pushState(null, "", nextUrl);
  }
}

function navigateTo(nextView, opts){
  const isOpen = $("#modalBg").classList.contains("open");
  if(isOpen && currentView && JSON.stringify(currentView) !== JSON.stringify(nextView)){
    navStack.push(currentView);
  }
  currentView = nextView;
  renderCurrentModal();
  syncCompUrl(nextView.kind === "comp" ? nextView.slug : "", opts);
}

function goBackModal(){
  if(!navStack.length) return;
  currentView = navStack.pop();
  renderCurrentModal();
  syncCompUrl(currentView.kind === "comp" ? currentView.slug : "", { replace: true });
}

function renderCurrentModal(){
  if(!currentView) return;
  if(currentView.kind === "comp") renderCompModal(currentView.slug);
  else if(currentView.kind === "pos_hub") renderPosHubModal();
  else if(currentView.kind === "pos_detail") renderPosDetailModal(currentView.id);
  $("#modalBg").classList.add("open");
}

function openModal(slug, opts){
  compMirrored = false;
  navigateTo({ kind: "comp", slug }, opts);
}

function openPosHub(tab){
  if(tab){
    const onPosPage = activePage === "positioning";
    activePosTab = (onPosPage && tab !== "ALL" && activePosTab === tab) ? "ALL" : tab;
  }
  closeModal();
  setPage("positioning");
}


function openPosPattern(id){
  posMirrored = false;
  navigateTo({ kind: "pos_detail", id }, { replace: true });
}


function renderPosHubModal(){
  const patterns = POS_DATA.patterns || [];
  const liveTips = POS_DATA.live_tips || [];
  const cntCounter = patterns.filter(p => p.category === "counter").length;
  const cntMech = patterns.filter(p => p.category === "set19_mechanic").length;

  let bodyHtml = "";
  if(activePosTab === "LIVE"){
    bodyHtml = `<div style="display:flex;flex-direction:column;gap:10px">` + liveTips.map(lt => {
      const txt = lang === "vi" ? (lt.description_vi || lt.description) : lt.description;
      return `
        <div class="tip-box" style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="chips">${(lt.labels||[]).map(lb => {
              const nm = tEnt("champions", lb.name) !== lb.name ? tEnt("champions", lb.name)
                : (tEnt("augments", lb.name) !== lb.name ? tEnt("augments", lb.name)
                  : (tEnt("items", lb.name) !== lb.name ? tEnt("items", lb.name) : tEnt("traits", lb.name)));
              return `<span class="chip">${lb.icon?`<img src="${esc(lb.icon)}" alt="">`:""}<b>${esc(nm)}</b></span>`;
            }).join("")}</div>
          </div>
          <div style="white-space:pre-line">${esc(txt)}</div>
          ${lt.matched_comps && lt.matched_comps.length ? `<div class="chips" style="margin-top:2px">${renderCompRefChips(lt.matched_comps.slice(0,8))}</div>` : ""}
        </div>`;
    }).join("") + `</div>`;
  } else {
    const filtered = patterns.filter(p => activePosTab === "ALL" || p.category === activePosTab);
    bodyHtml = `<div class="pos-grid">` + filtered.map(p => {
      const loc = lang === "vi" ? p.vi : p.en;
      const isCounter = p.category === "counter";
      const timingLbl = (tUI("timings") || {})[p.timing] || p.timing;
      return `
        <div class="pos-card" onclick="openPosPattern('${esc(p.id)}')">
          <div class="pos-card-top">
            ${p.icon ? `<img class="pos-card-ico" src="${esc(p.icon)}" alt="">` : `<div class="pos-card-ico"></div>`}
            <div style="min-width:0;flex:1">
              <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
                <span class="pos-cat-tag ${isCounter?"pos-cat-counter":"pos-cat-mech"}">${esc(p.badge)}</span>
                <span style="font-size:10.5px;color:var(--muted)">• ${esc(timingLbl)}</span>
              </div>
              <div style="font-weight:700;font-size:14px;margin-top:3px;line-height:1.3">${esc(loc.title)}</div>
            </div>
          </div>
          <div style="font-size:12px;color:var(--muted);line-height:1.45">${esc(loc.subtitle)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px;font-size:11px;color:#94a3b8">
            ${p.matched_comps.length ? `<span>✓ ${p.matched_comps.length} ${lang==="vi"?"đội hình":"comps"}</span>` : ""}
            ${p.countered_comps.length ? `<span style="color:#fb923c">⚔ Counter ${p.countered_comps.length} ${lang==="vi"?"bài meta":"meta comps"}</span>` : ""}
          </div>
        </div>`;
    }).join("") + `</div>`;
  }

  $("#modal").innerHTML = `
    <div class="modal-top">
      <div>
        <div style="display:flex;align-items:center;gap:8px">
          ${navStack.length ? `<button class="btn" onclick="goBackModal()">${ICO.back}<span>${esc(tUI("posBack"))}</span></button>` : ""}
          <h2 style="font-size:19px;font-weight:800">${esc(tUI("posHubTitle"))}</h2>
        </div>
        <div class="sub" style="margin-top:4px">${esc(tUI("posHubSub"))}</div>
      </div>
      <button class="btn" onclick="closeModal()" aria-label="Close">${ICO.close}</button>
    </div>

    <div class="tiers">
      <button class="pill ${activePosTab==="ALL"?"active":""}" onclick="openPosHub('ALL')">${esc(tUI("posTabAll"))} (${patterns.length})</button>
      <button class="pill ${activePosTab==="counter"?"active":""}" onclick="openPosHub('counter')">${esc(tUI("posTabCounter"))} (${cntCounter})</button>
      <button class="pill ${activePosTab==="set19_mechanic"?"active":""}" onclick="openPosHub('set19_mechanic')">${esc(tUI("posTabMech"))} (${cntMech})</button>
      ${liveTips.length ? `<button class="pill ${activePosTab==="LIVE"?"active":""}" onclick="openPosHub('LIVE')">${esc(tUI("posTabLive"))} (${liveTips.length})</button>` : ""}
    </div>

    ${bodyHtml}
  `;
}

function renderPosDetailModal(id){
  const pat = (POS_DATA.patterns || []).find(p => p.id === id);
  if(!pat) return renderPosHubModal();
  const loc = lang === "vi" ? pat.vi : pat.en;
  const isCounter = pat.category === "counter";
  const timingLbl = (tUI("timings") || {})[pat.timing] || pat.timing;

  $("#modal").innerHTML = `
    <div class="modal-top">
      <div style="flex:1;min-width:240px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          ${navStack.length ? `<button class="btn" onclick="goBackModal()">${ICO.back}<span>${esc(tUI("posBack"))}</span></button>` : ""}
          <button class="btn" onclick="openPosHub()">${ICO.target}<span>${esc(tUI("posAllTips"))}</span></button>
          <span class="pos-cat-tag ${isCounter?"pos-cat-counter":"pos-cat-mech"}">${esc(isCounter ? tUI("posCatCounter") : tUI("posCatMech"))} • ${esc(pat.badge)}</span>
          <span style="font-size:11.5px;color:var(--muted)">• ${esc(timingLbl)}</span>
        </div>
        <h2 style="font-size:18.5px;font-weight:800">${esc(loc.title)}</h2>
        <div class="sub" style="margin-top:3px">${esc(loc.subtitle)}</div>
      </div>
      <div style="display:flex;gap:6px">
        <button id="posMirrorBtn" class="btn ${posMirrored?"btn-primary":""}" onclick="togglePosMirror()">${ICO.flip}<span>${esc(posMirrored ? tUI("posMirroredOn") : tUI("posMirror"))}</span></button>
        <button class="btn" onclick="closeModal()" aria-label="Close">${ICO.close}</button>
      </div>
    </div>

    <div class="pos-detail-layout">
      <div id="posBoardWrap">${renderTacticalBoard(pat, posMirrored)}</div>
      <div style="display:flex;flex-direction:column;gap:12px;min-width:0">
        <div>
          <div class="sec-h">${esc(tUI("posWhen"))}</div>
          <div class="tip-box">${esc(loc.when)}</div>
        </div>
        <div>
          <div class="sec-h">${esc(tUI("posDo"))}</div>
          <div class="tip-box">
            <ul class="pos-do-list">
              ${(loc.do_list || []).map(item => `<li>${esc(item)}</li>`).join("")}
            </ul>
          </div>
        </div>
        ${loc.avoid ? `
          <div>
            <div class="sec-h" style="color:#fda4af">${esc(tUI("posAvoid"))}</div>
            <div class="pos-avoid">${esc(loc.avoid)}</div>
          </div>` : ""}
      </div>
    </div>

    ${pat.matched_comps && pat.matched_comps.length ? `
      <div>
        <div class="sec-h">${esc(tUI("posMatchedComps"))} (${pat.matched_comps.length})</div>
        <div class="chips">${renderCompRefChips(pat.matched_comps)}</div>
      </div>` : ""}

    ${pat.countered_comps && pat.countered_comps.length ? `
      <div>
        <div class="sec-h" style="color:#fb923c">${esc(tUI("posCounteredComps"))} (${pat.countered_comps.length})</div>
        <div class="chips">${renderCompRefChips(pat.countered_comps)}</div>
      </div>` : ""}
  `;
}

function renderCompModal(slug){
  const c = ALL_COMPS.find(x=>x.slug===slug);
  if(!c) return;
  const tc = tComp(c);
  const board = Array(28).fill(null);
  for(const u of c.final_comp){
    if(u.board_index!==null && u.board_index>=0 && u.board_index<28){
      const r = Math.floor(u.board_index / 7);
      const col = u.board_index % 7;
      const mcol = compMirrored ? (6 - col) : col;
      board[r * 7 + mcol] = u;
    }
  }
  let rowsHtml = "";
  for(let r=0;r<4;r++){
    rowsHtml += `<div class="brow ${r%2===1?"odd":""}">`;
    for(let col=0;col<7;col++){
      const u = board[r*7+col];
      if(u){
        const uName = tEnt("champions", u.display_name);
        rowsHtml += `<div class="hex filled cost-${u.cost}" title="${esc(uName)}">
          ${u.stars>=3?`<div class="u-stars">${ICO.star3}</div>`:""}
          ${u.icon?`<img class="h-pic" src="${esc(u.icon)}" alt="${esc(uName)}">`:""}
          <div class="hex-name">${esc(uName)}</div>
          ${u.items.length?`<div class="hex-items">${u.items.map(it=>it.icon?`<img class="it-ico" src="${esc(it.icon)}" title="${esc(tEnt("items",it.name))}">`:"").join("")}</div>`:""}
        </div>`;
      }else{
        rowsHtml += `<div class="hex"></div>`;
      }
    }
    rowsHtml += `</div>`;
  }

  const applyRefs = (c.positioning_refs || []).filter(r => r.relation === "apply");
  const watchRefs = (c.positioning_refs || []).filter(r => r.relation === "watch_out");

  const levelGroupsMap = new Map();
  for(const lu of (c.level_up_units || [])){
    const lk = lu.level || 0;
    if(!levelGroupsMap.has(lk)) levelGroupsMap.set(lk, []);
    levelGroupsMap.get(lk).push(lu);
  }
  const levelGroups = [...levelGroupsMap.entries()].sort((a, b) => (a[0] || 99) - (b[0] || 99));

  const renderUpgradeUnitInner = (u) => {
    const uName = tEnt("champions", u.display_name);
    const itemsHtml = (u.items && u.items.length)
      ? `<span class="up-items">${u.items.map(it => {
          const itName = tEnt("items", it.name);
          return it.icon ? `<img src="${esc(it.icon)}" title="${esc(itName)}" alt="${esc(itName)}">` : "";
        }).join("")}</span>`
      : "";
    return `
      ${u.icon ? `<img class="up-ava" src="${esc(u.icon)}" alt="${esc(uName)}" loading="lazy">` : ""}
      <b>${esc(uName)}</b>
      ${u.stars >= 3 ? `<span style="color:#facc15;font-size:11px;font-weight:800">3★</span>` : ""}
      ${u.is_unlock ? `<span title="${esc(tUI("unlockable"))}" style="display:inline-flex;color:#94a3b8">${ICO.lock}</span>` : ""}
      ${itemsHtml}
    `;
  };

  const boardMetrics = getCompBoardMetrics();
  const boardArrowsSvg = renderCompBoardArrowsSvg(c, compMirrored);

  $("#modal").innerHTML = `
    <div class="modal-top">
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          ${navStack.length ? `<button class="btn" onclick="goBackModal()">${ICO.back}<span>${esc(tUI("posBack"))}</span></button>` : ""}
          <span class="tier tier-${esc(c.tier)}" ${c.tier==="X"&&c.sub_tier?`title="${esc(tUI("situationalTier")(c.sub_tier))}"`:""}>
            ${esc(c.tier)}
            ${c.tier==="X"&&c.sub_tier?`<span class="tier-sub tier-${esc(c.sub_tier)}">${esc(c.sub_tier)}</span>`:""}
          </span>
          <h2 style="font-size:19px;font-weight:800">${esc(tc.name)}</h2>
        </div>
        <div class="sub" style="margin-top:5px">${esc(tMap("styles",c.style))} • ${esc(tMap("diffs",c.difficulty))} • <code>${esc(c.team_code)}</code></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="copyCode('${esc(c.team_code)}', this)">${ICO.copy}<span>${esc(tUI("copyCode"))}</span></button>
        ${c.url?`<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener"><span>${esc(tUI("source"))}</span>${ICO.ext}</a>`:""}
        <button class="btn" onclick="closeModal()" aria-label="Close">${ICO.close}</button>
      </div>
    </div>

    <div>
      <div class="sec-row">
        <div class="sec-h">${esc(tUI("positioning"))}</div>
        <div style="display:flex;gap:6px">
          <button id="compMirrorBtn" class="btn ${compMirrored?"btn-primary":""}" onclick="toggleCompMirror()">${ICO.flip}<span>${esc(compMirrored ? tUI("posMirroredOn") : tUI("posMirror"))}</span></button>
        </div>
      </div>
      <div class="board" id="compBoard">
        <div class="board-stage" style="width:${boardMetrics.width}px;height:${boardMetrics.height}px">
          ${rowsHtml}
          ${boardArrowsSvg}
        </div>
      </div>
    </div>

    ${c.early_comp.length?`
      <div>
        <div class="sec-h">${esc(tUI("earlyOpener"))}</div>
        <div class="chips">${c.early_comp.map(u=>`
          <span class="chip cost-${u.cost}" style="border-left:3px solid var(--c${u.cost})">
            ${u.icon?`<img src="${esc(u.icon)}" alt="">`:""}
            <span>${esc(tEnt("champions", u.name))}</span>
          </span>`).join("")}
        </div>
      </div>`:""}

    ${levelGroups.length ? `
      <div>
        <div class="sec-h">${esc(tUI("levelUpAdd"))}</div>
        <div class="lvl-groups">${levelGroups.map(([lv, units]) => `
          <div class="lvl-group">
            <span class="lvl-badge ${lv===9?"lv9":(lv>=10?"lv10":"")}">${esc(tUI("levelTag")(lv))}</span>
            <div class="chips">${units.map(u => `
              <span class="up-chip" style="border-left:3px solid var(--c${u.cost || 1})">
                ${(u.predecessors && u.predecessors.length) ? `
                  <span class="up-prev">${u.predecessors.map(p => `${p.icon?`<img src="${esc(p.icon)}" alt="">`:""}<span>${esc(tEnt("champions", p.name))}</span>`).join(" / ")}</span>
                  <span class="up-arrow">${ICO.chev}</span>
                ` : ""}
                ${renderUpgradeUnitInner(u)}
              </span>`).join("")}
            </div>
          </div>`).join("")}
        </div>
      </div>` : ""}

    ${(c.max_cap && c.max_cap.length) ? `
      <div>
        <div class="sec-h">${esc(tUI("maxCapUpgrades"))}</div>
        <div class="chips">${c.max_cap.map(mc => `
          <span class="up-chip" style="border-left:3px solid var(--c${mc.cost || 1})">
            ${(mc.predecessors && mc.predecessors.length) ? `
              <span class="up-prev">${mc.predecessors.map(p => `${p.icon?`<img src="${esc(p.icon)}" alt="">`:""}<span>${esc(tEnt("champions", p.name))}</span>`).join(" / ")}</span>
              <span class="up-arrow">${ICO.chev}</span>
            ` : `<span class="up-plus">${esc(tUI("maxCapAdd"))}</span>`}
            ${renderUpgradeUnitInner(mc)}
          </span>`).join("")}
        </div>
      </div>` : ""}

    ${c.alt_builds.length?`
      <div>
        <div class="sec-h">${esc(tUI("altBuilds"))}</div>
        <div class="chips">${c.alt_builds.map(ab=>`
          <span class="chip">
            ${ab.icon?`<img src="${esc(ab.icon)}" alt="">`:""}
            <b>${esc(tEnt("champions", ab.unit))}</b>:
            ${ab.items.map(it=>{
              const itName = tEnt("items", it.name);
              return it.icon?`<img src="${esc(it.icon)}" title="${esc(itName)}" style="width:18px;height:18px">`:esc(itName);
            }).join(" ")}
          </span>`).join("")}
        </div>
      </div>`:""}

    ${c.augments.length || (c.augment_types&&c.augment_types.length)?`
      <div>
        <div class="sec-h">${esc(tUI("augments"))}</div>
        ${c.augments.length?`
          <div class="chips">${c.augments.map((a, i)=>`
            <span class="chip" title="${esc(tUI("priority")(i+1))}">
              <span class="aug-rank ${i<3?"top":""}">#${i+1}</span>
              ${a.icon?`<img src="${esc(a.icon)}" alt="">`:""}
              <span>${esc(tEnt("augments", a.name))}</span>
            </span>`).join("")}
          </div>`:""}
        ${c.augment_types&&c.augment_types.length?`
          <div class="aug-flow">${c.augment_types.map((t, idx)=>{
            const label = tMap("augTypes", t) || (t.charAt(0) + t.slice(1).toLowerCase());
            const icon = ICO["at_"+t] || "";
            return `${idx>0?`<span class="aug-chev">${ICO.chev}</span>`:""}<span class="aug-type at-${esc(t)}">${icon}<span>${esc(label)}</span></span>`;
          }).join("")}</div>`:""}
      </div>`:""}

    ${tc.augments_tip?`<div><div class="sec-h">${esc(tUI("augNotes"))}</div><div class="tip-box">${esc(tc.augments_tip)}</div></div>`:""}
    ${tc.tips&&tc.tips.length?`<div><div class="sec-h">${esc(tUI("gameplan"))}</div><div class="tip-box">${tc.tips.map(t=>`<div><b>${esc(t.stage)}:</b> ${esc(t.tip)}</div>`).join('<div style="height:8px"></div>')}</div></div>`:""}

    ${(applyRefs.length || watchRefs.length) ? `
      <div>
        <div class="sec-row">
          <div class="sec-h">${esc(tUI("posApplyLabel"))}</div>
          <button class="btn" onclick="openPosHub()">${ICO.target}<span>${esc(tUI("posBtn"))}</span></button>
        </div>
        ${applyRefs.length ? `
          <div class="pos-pills" style="margin-top:0">${applyRefs.map(r => `
            <button type="button" class="pos-pill ${r.category==="set19_mechanic"?"mech":""}" onclick="openPosPattern('${esc(r.id)}')">
              <span class="pos-badge">${esc(r.badge)}</span>
              <span>${esc(lang==="vi" ? r.title_vi : r.title_en)}</span>
            </button>`).join("")}
          </div>` : ""}
        ${watchRefs.length ? `
          <div class="pos-pills" style="${applyRefs.length ? "margin-top:8px" : "margin-top:0"}">${watchRefs.map(r => `
            <button type="button" class="pos-pill warn" onclick="openPosPattern('${esc(r.id)}')">
              ${ICO.warn}
              <span><b>${esc(tUI("posWatchPrefix"))}</b> ${esc(lang==="vi" ? r.title_vi : r.title_en)}</span>
            </button>`).join("")}
          </div>` : ""}
      </div>` : ""}
  `;
}

function closeModal(opts){
  $("#modalBg").classList.remove("open");
  navStack = [];
  currentView = null;
  syncCompUrl("", opts);
}
