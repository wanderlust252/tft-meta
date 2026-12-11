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
          <div class="title-row">
            <div class="title">${esc(tc.name)}</div>
            ${c.is_addon?`<span class="addon-badge" title="${esc(tUI("addonHint"))}">${ICO.addon}<span>${esc(tUI("addonBadge"))}</span></span>`:""}
          </div>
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
  const raw = (location.hash || "").replace(/^#/, "");
  const h = raw.toLowerCase();
  if(h === "positioning") return "positioning";
  if(h === "tips" || h.startsWith("tips/")) return "tips";
  if(h === "experiment" || h.startsWith("experiment/")) return "experiment";
  return "comps";
}

function experimentSlugFromHash(){
  const raw = (location.hash || "").replace(/^#/, "");
  if(raw.toLowerCase().startsWith("experiment/")){
    return raw.slice("experiment/".length).trim() || null;
  }
  return null;
}

function tipSlugFromHash(){
  const match = (location.hash || "").match(/^#tips\/(.+)$/i);
  return match ? match[1] : null;
}
function openTipArticle(slug){ setPage("tips", {slug}); }
function setPage(page, opts){
  const next = (page === "positioning" || page === "tips" || page === "experiment") ? page : "comps";
  const nextExpSlug = next === "experiment"
    ? ((opts && "slug" in opts) ? opts.slug : (opts && opts.fromHash ? experimentSlugFromHash() : null))
    : null;
  const nextTipSlug = next === "tips" ? ((opts && "slug" in opts) ? opts.slug : (opts?.fromHash ? tipSlugFromHash() : null)) : null;
  if(activePage === "tips" && !activeTipSlug) tipsListQuery = query;
  const changed = activePage !== next || activeExperimentSlug !== nextExpSlug || activeTipSlug !== nextTipSlug;
  if(activeTipSlug !== nextTipSlug){ addonVersionIndex = 0; addonRewardIndex = 0; }
  activeTipSlug = nextTipSlug;
  activePage = next;
  activeExperimentSlug = nextExpSlug;
  closeAdvDropdown();
  if(changed){
    query = next === "tips" && !nextTipSlug ? tipsListQuery : "";
    const qEl = $("#q");
    if(qEl) qEl.value = query;
  }
  if(!opts || !opts.fromHash){
    const targetHash = next === "comps" ? ""
      : (next === "tips" && nextTipSlug ? `#tips/${nextTipSlug}` : next === "experiment" && nextExpSlug ? `#experiment/${nextExpSlug}` : `#${next}`);
    if(location.hash !== targetHash){
      history.pushState(null, "", targetHash || location.pathname + location.search);
    }
  }
  syncPageChrome();
  renderActivePage();
  if(changed) window.scrollTo({ top: 0, behavior: "instant" });
}

function openExperimentArticle(slug){
  expDecisionTab = "keep";
  expDecisionFilter = "ALL";
  setPage("experiment", { slug });
}

function syncPageChrome(){
  const isComps = activePage === "comps";
  $("#grid").style.display = isComps ? "" : "none";
  $("#pageView").classList.toggle("active", !isComps);
  $("#tiers").style.display = isComps ? "" : "none";
  $("#style").style.display = isComps ? "" : "none";
  const qEl = $("#q");
  const swEl = qEl ? qEl.closest(".search-wrap") : null;
  if(qEl){
    qEl.placeholder = activePage === "tips" ? tUI("searchTipsPh")
      : (activePage === "positioning" ? tUI("searchPosPh")
      : (activePage === "experiment" ? tUI("searchExpPh") : tUI("searchPh")));
  }
  if(swEl){
    swEl.style.display = ((activePage === "experiment" && activeExperimentSlug) || (activePage === "tips" && activeTipSlug)) ? "none" : "";
  }
  const expBtn = $("#expBtn");
  if(expBtn) expBtn.classList.toggle("active", activePage === "experiment");
  document.querySelectorAll("#advMenu .dd-item").forEach(it => {
    it.classList.toggle("active", it.dataset.page === activePage);
  });
}

function renderActivePage(){
  if(activePage === "positioning") renderPositioningPage();
  else if(activePage === "tips") renderGeneralTipsPage();
  else if(activePage === "experiment") renderExperimentPage();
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
  if(activeTipSlug){ renderAddonArticle(); return; }
  const allTips = [...buildAddonTips(), ...(POS_DATA.general_tips || [])];
  const typeOrder = ["addon", "augment", "item", "unit", "trait", "position", "other"];
  const typeCounts = {};
  for(const tp of typeOrder){
    typeCounts[tp] = allTips.filter(t => (t.types||[]).some(x => x.toLowerCase() === tp)).length;
  }
  const q = normalizeTipSearch(query);
  const filtered = allTips.filter(lt => {
    if(activeTipType !== "ALL" && !(lt.types||[]).some(x => x.toLowerCase() === activeTipType)) return false;
    if(!q) return true;
    const blob = [
      lt.title, lt.title_vi, lt.summary, lt.summary_vi, ...(lt.keywords || []), lt.search_text,
      lt.description, lt.description_vi,
      ...(lt.types||[]),
      ...(lt.labels||[]).map(l => `${l.name} ${tEnt("champions", l.name)} ${tEnt("items", l.name)} ${tEnt("augments", l.name)} ${tEnt("traits", l.name)}`),
      ...(lt.matched_comps||[]).map(c => c.name)
    ].join(" ");
    return q.split(/\s+/).every(word => normalizeTipSearch(blob).includes(word));
  });

  $("#status").textContent = tUI("tipsCount")(filtered.length, allTips.length);
  const typeMap = {...(tUI("tipTypes") || {}), addon: "Add-on"};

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
    ? `<div class="tips-grid">${filtered.map(lt => lt.is_addon ? renderAddonTipCardHtml(lt) : renderTipCardHtml(lt, true)).join("")}</div>`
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

function renderExperimentPage(){
  const articles = typeof EXPERIMENT_ARTICLES !== "undefined" ? EXPERIMENT_ARTICLES : [];
  const pv = $("#pageView");
  const article = activeExperimentSlug ? articles.find(a => a.slug === activeExperimentSlug) : null;

  if(article){
    const loc = lang === "vi" ? article.vi : article.en;
    $("#status").textContent = `${tUI("expBtn")} • ${loc.title}`;
    const viewKey = `experiment:${article.slug}`;
    if(pv.dataset.page !== viewKey || pv.dataset.lang !== lang || !$("#pageBody")){
      pv.dataset.page = viewKey;
      pv.dataset.lang = lang;
      pv.innerHTML = `
        <div class="page-head">
          <div style="width:100%">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn" onclick="setPage('experiment', { slug: null })">${ICO.back}<span>${esc(tUI("expBackHub"))}</span></button>
              <div class="exp-tags">${article.tags.map(tg => `<span class="exp-tag">${esc(tg)}</span>`).join("")}</div>
              <span class="exp-meta-item">${esc(tUI("expUpdated"))}: ${esc(article.updated)} • ${esc(tUI("expReadTime")(article.readMinutes))}</span>
            </div>
            <h1 style="margin-top:10px">${esc(loc.title)}</h1>
            <div class="sub" style="margin-top:6px">${esc(loc.summary)}</div>
          </div>
        </div>
        <div id="pageBody">${article.renderBody(article)}</div>
      `;
    }
    return;
  }

  const q = query.trim().toLowerCase();
  const filtered = articles.filter(a => {
    if(!q) return true;
    const loc = lang === "vi" ? a.vi : a.en;
    const blob = [a.slug, loc.title, loc.summary, ...(a.tags||[])].join(" ").toLowerCase();
    return blob.includes(q);
  });
  $("#status").textContent = tUI("expCount")(filtered.length, articles.length);

  if(pv.dataset.page !== "experiment" || pv.dataset.lang !== lang || !$("#pageBody")){
    pv.dataset.page = "experiment";
    pv.dataset.lang = lang;
    pv.innerHTML = `
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn" onclick="setPage('comps')">${ICO.back}<span>${esc(tUI("backToComps"))}</span></button>
            <h1>${esc(tUI("expHubTitle"))}</h1>
          </div>
          <div class="sub" style="margin-top:6px">${esc(tUI("expHubSub"))}</div>
        </div>
      </div>
      <div id="pageBody"></div>
    `;
  }

  $("#pageBody").innerHTML = filtered.length
    ? `<div class="exp-hub-grid">${filtered.map(a => {
        const loc = lang === "vi" ? a.vi : a.en;
        return `
          <article class="exp-hub-card" onclick="openExperimentArticle('${esc(a.slug)}')">
            <div class="exp-hub-card-top">
              <div class="exp-hub-icons">
                ${a.coverIcon ? `<img class="exp-hub-ico" src="${esc(a.coverIcon)}" alt="" loading="lazy">` : ""}
                ${a.secondaryIcon ? `<img class="exp-hub-ico exp-hub-ico-sub" src="${esc(a.secondaryIcon)}" alt="" loading="lazy">` : ""}
              </div>
              <div class="exp-tags">${a.tags.map(tg => `<span class="exp-tag">${esc(tg)}</span>`).join("")}</div>
            </div>
            <h2 class="exp-hub-title">${esc(loc.title)}</h2>
            <p class="exp-hub-summary">${esc(loc.summary)}</p>
            <div class="exp-hub-foot">
              <span>${esc(tUI("expUpdated"))}: ${esc(a.updated)}</span>
              <span>•</span>
              <span>${esc(tUI("expReadTime")(a.readMinutes))}</span>
              <span class="exp-hub-cta">${lang === "vi" ? "Đọc bài" : "Read"} ${ICO.chev}</span>
            </div>
          </article>`;
      }).join("")}</div>`
    : `<div class="empty">${esc(tUI("expEmpty"))}</div>`;
}


// Editorial tips are independent of scraped tips; numerical facts stay in shared sources.
function normalizeTipSearch(value){
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
}
function buildAddonTips(){
  const d = POS_DATA.mechanics_addon || {};
  return (d.tips || []).filter(t=>t.value_added && t.note_vi && t.note).map(t=>{
    const e = t.kind === "trait" ? (d.traits || []).find(v=>v.id===t.ref)
      : t.kind === "unlock" ? (d.unlocks || []).find(v=>v.champion===t.ref)
      : (d[{quest:"quests",selector:"selectors",loot:"loot"}[t.kind]] || {})[t.ref];
    const group = {augment:"augments",trait:"traits",champion:"champions",item:"items"}[t.ref.split(":")[0]];
    const c = (d[group] || []).find(v=>v.id===t.ref.split(":")[1] || v.name===e?.name);
    const versions = (t.versions || []).map(v=>({...v,
      catalog:(d.augments || []).find(a=>a.id===v.ref.split(":")[1]),
      entity:v.show_rewards ? d.loot?.[v.ref] : null
    }));
    return {...t,versions,is_addon:true,types:["addon",...t.types],entity:e,catalog:c,
      description:c?.description || c?.ability?.desc || e?.description || "",description_vi:c?.description_vi || c?.ability?.desc_vi || e?.description_vi || "",
      search_text:JSON.stringify([t.note_vi,t.note,t.rules_vi,t.rules,e,c,versions,versions.map(v=>addonRewardText(v.entity)),t.ref === "cheat-code" ? d.cheat_codes?.stages : null,addonRewardText(e)])};
  });
}
function addonName(item){
  if(lang !== "vi") return item.name;
  for(const group of ["items","champions","augments","traits"]){const n=tEnt(group,item.name);if(n!==item.name)return n;}
  const names={"Gold Coin":"Vàng","Random Component":"Mảnh trang bị ngẫu nhiên","Random Components":"Mảnh trang bị ngẫu nhiên","Unique Component":"Mảnh trang bị không trùng","Unique Components":"Mảnh trang bị không trùng","Random Completed Item":"Trang bị hoàn chỉnh ngẫu nhiên","Unique Completed Item":"Trang bị hoàn chỉnh không trùng"};
  const match=item.name.match(/^(Random|Unique) (\d+)-cost$/);
  return names[item.name] || (match ? `Tướng ${match[2]} vàng ${match[1]==="Unique"?"không trùng":"ngẫu nhiên"}` : item.name);
}
function addonOutcome(o){
  return o.items?.length ? o.items.map(i=>{
    // The feed mixes copy counts with already-upgraded pools. Do not present
    // these as a verified count of completed 2/3-star units.
    if(i.stars > 1){
      const base = {...i, name:i.name.replace(/\s+\d+-star/g, "").replace(/\s*\(\d+★\)/g, "")};
      return `${addonName(base)} (${i.stars}★; ${lang === "vi" ? "số lượng chưa xác minh" : "quantity unverified"})`;
    }
    return `${i.quantity ?? 1} × ${addonName(i)}`;
  }).join(" + ") : o.summary;
}
function addonRewardText(e){return (e?.tables || []).flatMap(t=>(t.outcomes || []).map(addonOutcome)).join(" ");}
function addonRewardHtml(e){
  return (e?.tables || []).map(t=>{
    const facts=(t.facts || []).map(f=>`${f.row==="CashoutBreakpoints" ? (lang==="vi"?"Mốc đổi thưởng":"Cashout threshold") : f.label}: ${f.value}`).join(" · ");
    const stage=t.api_name?.match(/Stage(\d+)/);
    const title=facts || (stage?`Stage ${stage[1]}${stage[1]==="6"?"+":""}`:t.label);
    return `<section class="addon-reward"><h4>${esc(title || "Rewards")}</h4><ul>${(t.outcomes || []).map(o=>`<li><b>${esc(o.probability_pct || (lang==="vi"?"Chưa có xác suất":"Probability unavailable"))}</b> — ${esc(addonOutcome(o))}</li>`).join("")}</ul></section>`;
  }).join("");
}
function renderAddonTipCardHtml(t){
  const vi=lang==="vi";
  return `<article class="tip-card addon-tip-card">
    <div class="chips"><span class="addon-badge">Add-on</span><span class="tip-type-tag">${esc((tUI("tipTypes") || {})[t.types.find(x=>x!=="addon")] || "")}</span></div>
    <h3>${esc((vi?t.title_vi:t.title).split(" — ")[0])}</h3>
    <p class="addon-card-summary">${esc(vi?t.summary_vi:t.summary)}</p>
    <a class="addon-read-link" href="#tips/${esc(t.id)}" onclick="event.preventDefault();openTipArticle('${esc(t.id)}')">${vi?"Xem chi tiết":"Read tip"} <span aria-hidden="true">↗</span></a>
  </article>`;
}
function setAddonArticleView(kind,index){
  if(kind === "version"){ addonVersionIndex=index;addonRewardIndex=0; }
  else addonRewardIndex=index;
  renderAddonArticleBody();
}
function renderAddonArticle(){
  const t=buildAddonTips().find(t=>t.id===activeTipSlug), vi=lang==="vi";
  const pv=$("#pageView");
  if(!t){pv.innerHTML=`<div class="empty"><h1>${vi?"Không tìm thấy mẹo":"Tip not found"}</h1><a href="#tips">${vi?"Về danh sách mẹo":"Back to tips"}</a></div>`;return;}
  const key=`tip:${t.id}`;
  if(pv.dataset.page!==key || pv.dataset.lang!==lang || !$("#addonArticleBody")){
    pv.dataset.page=key;pv.dataset.lang=lang;
    pv.innerHTML=`<article class="addon-article">
      <nav class="addon-breadcrumb"><a href="#tips" onclick="event.preventDefault();setPage('tips',{slug:null})">← ${vi?"Mẹo nói chung":"General tips"}</a><span>/</span><span>${esc((vi?t.title_vi:t.title).split(" — ")[0])}</span></nav>
      <header class="addon-hero"><div class="addon-eyebrow"><span class="addon-badge">Add-on</span><span>${esc(POS_DATA.mechanics_addon?.patch || "")}</span></div><h1>${esc((vi?t.title_vi:t.title).split(" — ")[0])}</h1><p>${esc(vi?t.summary_vi:t.summary)}</p></header>
      <div id="addonArticleBody"></div>
      <footer class="addon-article-footer"><span>${vi?"Dữ kiện từ catalog & bảng cơ chế":"Facts from catalog & mechanics tables"} · ${esc(POS_DATA.mechanics_addon?.mechanics_synced_at?.slice(0,10) || "")}</span><a href="#tips" onclick="event.preventDefault();setPage('tips',{slug:null})">← ${vi?"Tất cả mẹo":"All tips"}</a></footer>
    </article>`;
  }
  $("#status").textContent=(vi?"Mẹo":"Tip")+" · "+(vi?t.title_vi:t.title).split(" — ")[0];
  renderAddonArticleBody();
}
function addonMilestoneName(table){
  const vi=lang==="vi", fact=(table.facts || []).find(f=>f.kind==="threshold" || f.row==="CashoutBreakpoints" || f.label==="Traits");
  if(fact)return `${fact.label === "Cashout Breakpoints" ? "Bling" : fact.label}: ${fact.value}`;
  const stage=table.api_name?.match(/Stage(\d+)/);
  if(stage)return `Stage ${stage[1]}${stage[1]==="6"?"+":""}${/Special/.test(table.label) ? (vi?" · Đặc biệt":" · Special") : ""}`;
  if(/Booster Pack|Reunion|Reunion Tour/.test(table.label))return vi?"Gói tướng":"Champion packages";
  return table.label || (vi?"Phần thưởng":"Rewards");
}
function renderAddonArticleBody(){
  const host=$("#addonArticleBody"),t=buildAddonTips().find(t=>t.id===activeTipSlug),vi=lang==="vi";
  if(!host || !t)return;
  let content="";
  if(t.kind==="family"){
    content+=t.ref === "cheat-code"
      ? `<div class="addon-tier-strip">${t.versions.map(v=>`<div><b>${esc(v.catalog?.name)}</b><span>${esc(vi ? ({Silver:"Bạc",Gold:"Vàng",Prismatic:"Kim cương"}[v.catalog?.rarity] || v.catalog?.rarity) : v.catalog?.rarity)} · ${esc((v.catalog?.rounds || []).join(", "))}</span></div>`).join("")}</div>`
      : `<section class="addon-section"><h2>${vi?"Khác nhau ở đâu?":"What changes?"}</h2>${addonVersionComparison(t)}</section>`;
    if(t.ref==="cheat-code"){
      content+=`<section class="addon-section"><h2>${vi?"Quà theo Stage":"Rewards by stage"}</h2>${addonCheatComparison(t)}</section>`;
      content+=`<section class="addon-callout"><b>${vi?"Nhập chuỗi đúng cách":"Enter the sequence"}</b><p>${esc(vi?t.rules_vi:t.rules)}</p></section>`;
      const stages=POS_DATA.mechanics_addon?.cheat_codes?.stages || [];
      const i=Math.min(addonRewardIndex,stages.length-1),stage=stages[i];
      content+=`<section class="addon-section"><h2>${vi?"Chuỗi thao tác":"Action sequences"}</h2><div class="addon-tabs" role="group" aria-label="Stage">${stages.map((s,n)=>`<button class="pill ${n===i?"active":""}" aria-pressed="${n===i}" onclick="setAddonArticleView('reward',${n})">${esc(s.stage)}</button>`).join("")}</div><div class="addon-sequences">${(stage?.codes || []).map(c=>`<div class="addon-sequence"><span class="addon-odds">${esc(c.odds_pct)}</span><p>${esc(vi?c.sequence_vi:c.sequence_en)}</p></div>`).join("")}</div></section>`;
    }else{
      const i=Math.min(addonVersionIndex,t.versions.length-1),version=t.versions[i];
      content+=`<section class="addon-section"><h2>${vi?"Các gói có thể nhận":"Possible packages"}</h2><div class="addon-tabs" role="group" aria-label="${vi?"Phiên bản":"Version"}">${t.versions.map((v,n)=>`<button class="pill ${n===i?"active":""}" aria-pressed="${n===i}" onclick="setAddonArticleView('version',${n})">${esc(v.catalog?.name || v.ref)}</button>`).join("")}</div>${version.show_rewards?addonRewardCards(version.entity):`<div class="addon-callout">${vi?"Chưa hiển thị gói thưởng: xác suất của phiên bản này chưa đủ tin cậy.":"Reward packages withheld: this version’s odds are not verified."}</div>`}</section>`;
    }
  }else content+=`<section class="addon-section"><h2>${vi?"Tra phần thưởng":"Explore rewards"}</h2>${addonRewardCards(t.entity)}</section>`;
  host.innerHTML=`<aside class="addon-callout"><span class="addon-eyebrow">${vi?"Góc nhìn chiến thuật":"Tactical inference"}</span><p>${esc(vi?t.action_vi || t.note_vi:t.action || t.note)}</p></aside>${content}`;
}
function addonRewardCards(entity){
  const tables=entity?.tables || [],vi=lang==="vi",i=Math.min(addonRewardIndex,tables.length-1),table=tables[i];
  if(!table)return `<p class="sub">${vi?"Chưa có bảng thưởng":"Rewards unavailable"}</p>`;
  return `${tables.length>1?`<div class="addon-tabs" role="group" aria-label="${vi?"Mốc thưởng":"Reward milestone"}">${tables.map((t,n)=>`<button class="pill ${n===i?"active":""}" aria-pressed="${n===i}" onclick="setAddonArticleView('reward',${n})">${esc(addonMilestoneName(t))}</button>`).join("")}</div>`:""}<div class="addon-reward-heading"><h3>${esc(addonMilestoneName(table))}</h3><span>${table.outcomes?.length || 0} ${vi?"kịch bản":"outcomes"}</span></div><div class="addon-outcomes">${(table.outcomes || []).map(o=>`<div class="addon-outcome"><span class="addon-odds">${esc(o.probability_pct || "—")}</span><ul>${(o.items || []).map(item=>`<li><span class="addon-item-dot" aria-hidden="true">◆</span>${esc(addonOutcome({items:[item]}))}</li>`).join("") || `<li>${esc(o.summary)}</li>`}</ul></div>`).join("")}</div>`;
}

function addonVersionComparison(t){
  const vi=lang==="vi";
  return `<div class="addon-table-wrap"><table class="addon-comparison"><thead><tr><th>${vi?"Phiên bản":"Version"}</th><th>${vi?"Bậc · Vòng":"Tier · Rounds"}</th><th>${vi?"Khác biệt phần thưởng":"Reward differences"}</th></tr></thead><tbody>${(t.versions || []).map(v=>{
    const c=v.catalog || {};
    return `<tr><th>${esc(c.name || v.ref)}${vi && c.name_vi?`<br><small>${esc(c.name_vi)}</small>`:""}</th><td>${esc(c.rarity || "—")}<br>${esc((c.rounds || []).join(", "))}</td><td>${esc(vi ? c.description_vi || c.description : c.description)}</td></tr>`;
  }).join("")}</tbody></table></div>`;
}
function addonCheatComparison(t){
  const vi=lang==="vi";
  const stages=POS_DATA.mechanics_addon?.cheat_codes?.stages || [];
  return `<div class="addon-table-wrap"><table class="addon-comparison addon-cheat-table"><thead><tr><th>Stage</th>${t.versions.map(v=>`<th>${esc(v.catalog?.name || v.ref)}</th>`).join("")}</tr></thead><tbody>${stages.map(s=>`<tr><th>${esc(s.stage)}</th>${t.versions.map(v=>`<td>${(v.entity?.tables?.find(table=>table.api_name?.match(/Stage(\d+)/)?.[1] === s.stage.match(/\d+/)?.[0])?.outcomes || []).map(o=>esc(addonOutcome(o))).join("<br>") || (vi?"Chưa có dữ liệu":"Unavailable")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
