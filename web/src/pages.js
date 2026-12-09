function buildCompsGrid(){
  const grid = $("#grid");
  grid.innerHTML = ALL_COMPS.map((c, idx)=>{
    const tc = tComp(c);
    const activeTraits = c.traits.filter(t=>t.active_tier>0).slice(0,6);
    return `
    <article class="card" data-idx="${idx}" style="${gridBuilt ? "" : `animation-delay:${Math.min(idx*18,280)}ms`}">
      <div class="card-head" onclick="openModal('${esc(c.slug)}')">
        <div class="tier tier-${esc(c.tier)}" ${c.tier==="X"&&c.sub_tier?`title="${esc(tUI("situationalTier")(c.sub_tier))}"`:""}>
          ${esc(c.tier||"?")}
          ${c.tier==="X"&&c.sub_tier?`<span class="tier-sub tier-${esc(c.sub_tier)}">${esc(c.sub_tier)}</span>`:""}
        </div>
        <div class="title-wrap">
          <div class="title">${esc(tc.name)}</div>
          <div class="sub">
            ${c.tier==="X"&&c.sub_tier?`<span class="sub-tier-pill tier-${esc(c.sub_tier)}">${esc(tUI("situationalTier")(c.sub_tier))}</span>`:""}
            <span>${esc(tMap("styles", c.style)||"—")}</span>
            <span>• ${esc(tMap("diffs", c.difficulty)||"—")}</span>
          </div>
        </div>
        <div class="actions" onclick="event.stopPropagation()">
          <button class="btn btn-primary" onclick="copyCode('${esc(c.team_code)}', this)">${ICO.copy}<span>${esc(tUI("copyCode"))}</span></button>
          <button class="btn" onclick="openModal('${esc(c.slug)}')">${esc(tUI("guide"))}</button>
        </div>
      </div>
      <div class="units">${c.final_comp.map(unitPortraitHtml).join("")}</div>
      ${activeTraits.length?`
        <div class="traits">
          ${activeTraits.map(t=>`
            <span class="trait">
              ${t.icon?`<img src="${esc(t.icon)}" alt="" loading="lazy" decoding="async">`:""}
              <span>${t.count} ${esc(tEnt("traits", t.name))}</span>
            </span>`).join("")}
        </div>`:""}
    </article>`;
  }).join("") + `<div class="empty" id="gridEmpty" style="display:none">${esc(tUI("empty"))}</div>`;
  gridBuilt = true;
  if(!grid.classList.contains("no-anim")){
    setTimeout(()=>grid.classList.add("no-anim"), 420);
  }
}

function render(){
  if(!gridBuilt) buildCompsGrid();
  const ql = query.trim().toLowerCase();
  const grid = $("#grid");
  const cards = grid.querySelectorAll("article.card");
  let shown = 0;
  for(let i = 0; i < ALL_COMPS.length; i++){
    const c = ALL_COMPS[i];
    let match = true;
    if(activeTier!=="ALL" && c.tier.toUpperCase()!==activeTier) match = false;
    else if(activeStyle!=="ALL" && c.style!==activeStyle) match = false;
    else if(ql){
      const tc = tComp(c);
      match = c.name.toLowerCase().includes(ql)
        || tc.name.toLowerCase().includes(ql)
        || c.style.toLowerCase().includes(ql)
        || c.main_champion.toLowerCase().includes(ql)
        || c.final_comp.some(u=>u.display_name.toLowerCase().includes(ql) || tEnt("champions",u.display_name).toLowerCase().includes(ql) || u.items.some(it=>it.name.toLowerCase().includes(ql) || tEnt("items",it.name).toLowerCase().includes(ql)))
        || c.augments.some(a=>a.name.toLowerCase().includes(ql) || tEnt("augments",a.name).toLowerCase().includes(ql))
        || (c.positioning_refs||[]).some(r=>r.badge.toLowerCase().includes(ql) || r.title_en.toLowerCase().includes(ql) || r.title_vi.toLowerCase().includes(ql));
    }
    if(cards[i]) cards[i].style.display = match ? "" : "none";
    if(match) shown++;
  }
  const emptyEl = $("#gridEmpty");
  if(emptyEl) emptyEl.style.display = shown ? "none" : "";
  $("#status").textContent = tUI("compsCount")(shown, ALL_COMPS.length);
}


function closeAdvDropdown(){
  const dd = $("#advDrop");
  if(dd){
    dd.classList.remove("open");
    const btn = $("#advBtn");
    if(btn) btn.setAttribute("aria-expanded", "false");
  }
}

function toggleAdvDropdown(e){
  if(e) e.stopPropagation();
  const dd = $("#advDrop");
  if(!dd) return;
  const next = !dd.classList.contains("open");
  dd.classList.toggle("open", next);
  const btn = $("#advBtn");
  if(btn) btn.setAttribute("aria-expanded", next ? "true" : "false");
}

function pageFromHash(){
  const h = (location.hash || "").replace(/^#/, "").toLowerCase();
  if(h === "positioning") return "positioning";
  if(h === "tips") return "tips";
  return "comps";
}

function setPage(page, opts){
  const next = (page === "positioning" || page === "tips") ? page : "comps";
  const changed = activePage !== next;
  activePage = next;
  closeAdvDropdown();
  if(changed){
    query = "";
    const qEl = $("#q");
    if(qEl) qEl.value = "";
  }
  if(!opts || !opts.fromHash){
    const targetHash = next === "comps" ? "" : `#${next}`;
    if(location.hash !== targetHash){
      history.pushState(null, "", targetHash || location.pathname + location.search);
    }
  }
  syncPageChrome();
  renderActivePage();
  if(changed) window.scrollTo({ top: 0, behavior: "instant" });
}

function syncPageChrome(){
  const isComps = activePage === "comps";
  $("#grid").style.display = isComps ? "" : "none";
  $("#pageView").classList.toggle("active", !isComps);
  $("#tiers").style.display = isComps ? "" : "none";
  $("#style").style.display = isComps ? "" : "none";
  const qEl = $("#q");
  if(qEl){
    qEl.placeholder = activePage === "tips" ? tUI("searchTipsPh")
      : (activePage === "positioning" ? tUI("searchPosPh") : tUI("searchPh"));
  }
  document.querySelectorAll("#advMenu .dd-item").forEach(it => {
    it.classList.toggle("active", it.dataset.page === activePage);
  });
}

function renderActivePage(){
  if(activePage === "positioning") renderPositioningPage();
  else if(activePage === "tips") renderGeneralTipsPage();
  else render();
}

function setPosTab(tab){
  activePosTab = (tab !== "ALL" && activePosTab === tab) ? "ALL" : tab;
  renderPositioningPage();
}

function setTipType(tp){
  activeTipType = (tp !== "ALL" && activeTipType === tp) ? "ALL" : tp;
  renderGeneralTipsPage();
}

function renderTipCardHtml(lt, showTypes){
  const txt = lang === "vi" ? (lt.description_vi || lt.description) : lt.description;
  const typeMap = tUI("tipTypes") || {};
  const typeBadges = showTypes ? (lt.types || []).map(tp => {
    const k = tp.toLowerCase();
    return `<span class="tip-type-tag tip-type-${esc(k)}">${esc(typeMap[k] || tp)}</span>`;
  }).join("") : "";
  return `
    <article class="tip-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
        <div class="chips">${(lt.labels||[]).map(lb => {
          const nm = tEnt("champions", lb.name) !== lb.name ? tEnt("champions", lb.name)
            : (tEnt("augments", lb.name) !== lb.name ? tEnt("augments", lb.name)
              : (tEnt("items", lb.name) !== lb.name ? tEnt("items", lb.name) : tEnt("traits", lb.name)));
          return `<span class="chip">${lb.icon?`<img src="${esc(lb.icon)}" alt="" loading="lazy">`:""}<b>${esc(nm)}</b></span>`;
        }).join("")}</div>
        ${typeBadges ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${typeBadges}</div>` : ""}
      </div>
      <div style="font-size:13.5px;line-height:1.6;color:#e2e8f0;white-space:pre-line">${esc(txt)}</div>
      ${lt.matched_comps && lt.matched_comps.length ? `<div class="chips" style="margin-top:auto;padding-top:2px">${renderCompRefChips(lt.matched_comps.slice(0,8))}</div>` : ""}
    </article>`;
}

function renderPositioningPage(){
  const patterns = POS_DATA.patterns || [];
  const liveTips = POS_DATA.live_tips || [];
  const cntCounter = patterns.filter(p => p.category === "counter").length;
  const cntMech = patterns.filter(p => p.category === "set19_mechanic").length;
  const q = query.trim().toLowerCase();

  let bodyHtml = "";
  if(activePosTab === "LIVE"){
    const filteredLive = liveTips.filter(lt => {
      if(!q) return true;
      const blob = [lt.description, lt.description_vi, ...(lt.labels||[]).map(l=>l.name), ...(lt.matched_comps||[]).map(c=>c.name)].join(" ").toLowerCase();
      return blob.includes(q);
    });
    $("#status").textContent = tUI("tipsCount")(filteredLive.length, liveTips.length);
    bodyHtml = filteredLive.length
      ? `<div class="tips-grid">${filteredLive.map(lt => renderTipCardHtml(lt, false)).join("")}</div>`
      : `<div class="empty">${esc(tUI("emptyTips"))}</div>`;
  } else {
    const filtered = patterns.filter(p => {
      if(activePosTab !== "ALL" && p.category !== activePosTab) return false;
      if(!q) return true;
      const loc = lang === "vi" ? p.vi : p.en;
      const blob = [p.badge, p.id, loc.title, loc.subtitle, loc.when, loc.do_text, loc.avoid, ...(p.matched_comps||[]).map(c=>c.name)].join(" ").toLowerCase();
      return blob.includes(q);
    });
    $("#status").textContent = tUI("patternsCount")(filtered.length, patterns.length);
    bodyHtml = filtered.length ? `<div class="pos-grid">` + filtered.map(p => {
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
    }).join("") + `</div>` : `<div class="empty">${esc(tUI("emptyTips"))}</div>`;
  }

  const pv = $("#pageView");
  if(pv.dataset.page !== "positioning" || pv.dataset.lang !== lang || !$("#pageBody")){
    pv.dataset.page = "positioning";
    pv.dataset.lang = lang;
    pv.innerHTML = `
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn" onclick="setPage('comps')">${ICO.back}<span>${esc(tUI("backToComps"))}</span></button>
            <h1>${esc(tUI("posHubTitle"))}</h1>
          </div>
          <div class="sub" style="margin-top:6px">${esc(tUI("posHubSub"))}</div>
        </div>
      </div>
      <div class="tiers" id="posTabs">
        <button class="pill" data-postab="ALL" onclick="setPosTab('ALL')">${esc(tUI("posTabAll"))} (${patterns.length})</button>
        <button class="pill" data-postab="counter" onclick="setPosTab('counter')">${esc(tUI("posTabCounter"))} (${cntCounter})</button>
        <button class="pill" data-postab="set19_mechanic" onclick="setPosTab('set19_mechanic')">${esc(tUI("posTabMech"))} (${cntMech})</button>
        ${liveTips.length ? `<button class="pill" data-postab="LIVE" onclick="setPosTab('LIVE')">${esc(tUI("posTabLive"))} (${liveTips.length})</button>` : ""}
      </div>
      <div id="pageBody"></div>
    `;
  }
  pv.querySelectorAll("#posTabs .pill").forEach(b=>b.classList.toggle("active", b.dataset.postab === activePosTab));
  $("#pageBody").innerHTML = bodyHtml;
}

function renderGeneralTipsPage(){
  const allTips = POS_DATA.general_tips || [];
  const typeOrder = ["augment", "item", "unit", "trait", "position", "other"];
  const typeCounts = {};
  for(const tp of typeOrder){
    typeCounts[tp] = allTips.filter(t => (t.types||[]).some(x => x.toLowerCase() === tp)).length;
  }
  const q = query.trim().toLowerCase();
  const filtered = allTips.filter(lt => {
    if(activeTipType !== "ALL" && !(lt.types||[]).some(x => x.toLowerCase() === activeTipType)) return false;
    if(!q) return true;
    const blob = [
      lt.description, lt.description_vi,
      ...(lt.types||[]),
      ...(lt.labels||[]).map(l => `${l.name} ${tEnt("champions", l.name)} ${tEnt("items", l.name)} ${tEnt("augments", l.name)} ${tEnt("traits", l.name)}`),
      ...(lt.matched_comps||[]).map(c => c.name)
    ].join(" ").toLowerCase();
    return blob.includes(q);
  });

  $("#status").textContent = tUI("tipsCount")(filtered.length, allTips.length);
  const typeMap = tUI("tipTypes") || {};

  const pv = $("#pageView");
  if(pv.dataset.page !== "tips" || pv.dataset.lang !== lang || !$("#pageBody")){
    pv.dataset.page = "tips";
    pv.dataset.lang = lang;
    pv.innerHTML = `
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn" onclick="setPage('comps')">${ICO.back}<span>${esc(tUI("backToComps"))}</span></button>
            <h1>${esc(tUI("genTipsTitle"))}</h1>
          </div>
          <div class="sub" style="margin-top:6px">${esc(tUI("genTipsSub"))}</div>
        </div>
      </div>
      <div class="tiers" id="tipTabs">
        <button class="pill" data-tiptype="ALL" onclick="setTipType('ALL')">${esc(typeMap.ALL || "All")} (${allTips.length})</button>
        ${typeOrder.filter(tp => typeCounts[tp] > 0).map(tp => `
          <button class="pill" data-tiptype="${tp}" onclick="setTipType('${tp}')">${esc(typeMap[tp] || tp)} (${typeCounts[tp]})</button>
        `).join("")}
      </div>
      <div id="pageBody"></div>
    `;
  }
  pv.querySelectorAll("#tipTabs .pill").forEach(b=>b.classList.toggle("active", b.dataset.tiptype === activeTipType));
  $("#pageBody").innerHTML = filtered.length
    ? `<div class="tips-grid">${filtered.map(lt => renderTipCardHtml(lt, true)).join("")}</div>`
    : `<div class="empty">${esc(tUI("emptyTips"))}</div>`;
}


function renderCompRefChips(list){
  return list.map(ch => `
    <button type="button" class="comp-ref-chip" onclick="openModal('${esc(ch.slug)}')">
      <span class="comp-ref-tier tier-${esc(ch.tier)}">${esc(ch.tier)}${ch.tier==="X"&&ch.sub_tier?`·${esc(ch.sub_tier)}`:""}</span>
      ${ch.icon ? `<img src="${esc(ch.icon)}" alt="" loading="lazy">` : ""}
      <span>${esc(compChipName(ch.slug, ch.name))}</span>
    </button>
  `).join("");
}

