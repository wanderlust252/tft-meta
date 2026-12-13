$("#modalBg").addEventListener("click", e=>{ if(e.target.id==="modalBg") closeModal(); });
document.addEventListener("keydown", e=>{
  if(e.key==="Escape"){ closeModal(); closeAdvDropdown(); }
  if(e.key==="/" && document.activeElement.tagName!=="INPUT"){ e.preventDefault(); $("#q").focus(); }
});
document.addEventListener("click", e=>{
  if(!e.target.closest("#advDrop")) closeAdvDropdown();
});

function buildFilters(){
  const tierOrder = ["S+","S","A","B","C","D","X"];
  const tiersPresent = [...new Set(ALL_COMPS.map(c=>c.tier).filter(Boolean))].sort((a,b)=>(tierOrder.indexOf(a)+1||99)-(tierOrder.indexOf(b)+1||99));
  $("#tiers").innerHTML = `<button class="pill ${activeTier==="ALL"?"active":""}" data-tier="ALL">${esc(tUI("all"))} (${ALL_COMPS.length})</button>` +
    tiersPresent.map(t=>{
      const cnt = ALL_COMPS.filter(c=>c.tier===t).length;
      return `<button class="pill ${activeTier===t?"active":""}" data-tier="${esc(t)}" ${t==="X"?`title="${esc(tUI("tierXTitle"))}"`:""}>${esc(t)} (${cnt})</button>`;
    }).join("");
  const styles = [...new Set(ALL_COMPS.map(c=>c.style).filter(Boolean))].sort();
  $("#style").innerHTML = `<option value="ALL">${esc(tUI("allStyles"))}</option>` + styles.map(s=>`<option value="${esc(s)}" ${activeStyle===s?"selected":""}>${esc(tMap("styles",s))}</option>`).join("");
}

function syncLangUI(){
  document.documentElement.lang = lang;
  const rl = $("#reloadLbl");
  if(rl) rl.textContent = tUI("reload");
  const el = $("#expBtnLbl");
  if(el) el.textContent = tUI("expBtn");
  const pl = $("#patchBtnLbl");
  if(pl) pl.textContent = tUI("patchBtn");
  const pvb = $("#patchVerBadge");
  if(pvb && typeof PATCH_ARTICLES !== "undefined" && PATCH_ARTICLES[0]) pvb.textContent = PATCH_ARTICLES[0].version;
  const ec = $("#expCnt");
  if(ec && typeof EXPERIMENT_ARTICLES !== "undefined") ec.textContent = EXPERIMENT_ARTICLES.length;
  const al = $("#advBtnLbl");
  if(al) al.textContent = tUI("advBtn");
  const dpt = $("#ddPosTitle"); if(dpt) dpt.textContent = tUI("ddPosTitle");
  const dps = $("#ddPosSub"); if(dps) dps.textContent = tUI("ddPosSub");
  const dgt = $("#ddGenTitle"); if(dgt) dgt.textContent = tUI("ddGenTitle");
  const dgs = $("#ddGenSub"); if(dgs) dgs.textContent = tUI("ddGenSub");
  const bh = $("#brandHome"); if(bh) bh.title = tUI("backToComps");
  syncPageChrome();
  document.querySelectorAll("#langSw button").forEach(b=>b.classList.toggle("active", b.dataset.lang===lang));
}

async function setLang(next){
  lang = next === "vi" ? "vi" : "en";
  localStorage.setItem("tft_lang", lang);
  if(lang === "vi") await ensureViData();
  gridBuilt = false;
  syncLangUI();
  buildFilters();
  renderActivePage();
  if($("#modalBg").classList.contains("open") && currentView) renderCurrentModal();
}

async function loadData(){
  const t0 = performance.now();
  activePage = pageFromHash();
  activeTipSlug = activePage === "tips" ? tipSlugFromHash() : null;
  activeExperimentSlug = activePage === "experiment" ? experimentSlugFromHash() : null;
  activePatchSlug = activePage === "patch" ? patchSlugFromHash() : null;
  syncLangUI();
  if(lang === "vi") await ensureViData();
  let [res, pRes] = await Promise.all([
    fetch("/api/comps").catch(()=>null),
    fetch("/api/positioning").catch(()=>null)
  ]);
  if(!res || !res.ok) res = await fetch("/comps.json");
  if(!pRes || !pRes.ok) pRes = await fetch("/positioning.json").catch(()=>null);
  const data = await res.json();
  ALL_COMPS = data.comps || [];
  gridBuilt = false;
  const pv = $("#pageView");
  if(pv){ pv.dataset.page = ""; pv.dataset.lang = ""; }
  if(pRes && pRes.ok){
    POS_DATA = await pRes.json();
    const dpc = $("#ddPosCnt");
    if(dpc) dpc.textContent = (POS_DATA.patterns || []).length;
    const dgc = $("#ddGenCnt");
    if(dgc) dgc.textContent = (POS_DATA.general_tips || []).length + (POS_DATA.mechanics_addon?.tips || []).length;
  }
  buildFilters();
  syncPageChrome();
  renderActivePage();
  const deepSlug = compSlugFromUrl();
  if(deepSlug){
    const targetComp = ALL_COMPS.find(c => c.slug === deepSlug);
    if(targetComp) openModal(targetComp.slug, { fromUrl: true });
  }
  const dt = (performance.now()-t0).toFixed(1);
  $("#status").textContent += ` • ${dt}ms`;
}

$("#brandHome").addEventListener("click", ()=>setPage("comps"));
$("#patchBtn").addEventListener("click", ()=>setPage("patch", { slug: null }));
$("#expBtn").addEventListener("click", ()=>setPage("experiment", { slug: null }));
$("#advBtn").addEventListener("click", toggleAdvDropdown);
$("#advMenu").addEventListener("click", e=>{
  const item = e.target.closest(".dd-item[data-page]");
  if(item) setPage(item.dataset.page);
});
window.addEventListener("hashchange", ()=>{
  setPage(pageFromHash(), { fromHash: true });
});
window.addEventListener("popstate", ()=>{
  const targetPage = pageFromHash();
  if(targetPage !== activePage || (targetPage === "tips" && tipSlugFromHash() !== activeTipSlug) || (targetPage === "experiment" && experimentSlugFromHash() !== activeExperimentSlug) || (targetPage === "patch" && patchSlugFromHash() !== activePatchSlug)) setPage(targetPage, { fromHash: true });
  const deepSlug = compSlugFromUrl();
  if(deepSlug){
    const targetComp = ALL_COMPS.find(c => c.slug === deepSlug);
    if(targetComp){
      if(!currentView || currentView.kind !== "comp" || currentView.slug !== targetComp.slug){
        openModal(targetComp.slug, { fromUrl: true });
      }
      return;
    }
  }
  if($("#modalBg").classList.contains("open")) closeModal({ fromUrl: true });
});

$("#langSw").addEventListener("click", e=>{
  const btn = e.target.closest("button[data-lang]");
  if(btn && btn.dataset.lang !== lang) setLang(btn.dataset.lang);
});
$("#q").addEventListener("input", e=>{
  query = e.target.value;
  clearTimeout(searchTimer);
  const delay = activePage === "comps" ? 30 : 80;
  searchTimer = setTimeout(renderActivePage, delay);
});
$("#style").addEventListener("change", e=>{ activeStyle=e.target.value; render(); });
$("#tiers").addEventListener("click", e=>{
  const btn = e.target.closest(".pill");
  if(!btn) return;
  const picked = btn.dataset.tier;
  activeTier = (picked !== "ALL" && activeTier === picked) ? "ALL" : picked;
  document.querySelectorAll("#tiers .pill").forEach(p=>p.classList.toggle("active", p.dataset.tier === activeTier));
  render();
});
$("#reload").addEventListener("click", async ()=>{
  const btn = $("#reload");
  btn.innerHTML = `${ICO.reload}<span>${esc(tUI("reloading"))}</span>`;
  await fetch("/api/reload", {method:"POST"}).catch(()=>null);
  VI_DATA = null;
  await loadData();
  btn.innerHTML = `${ICO.reload}<span id="reloadLbl">${esc(tUI("reload"))}</span>`;
  showToast(tUI("reloaded"));
});

loadData();
