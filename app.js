const $ = (id) => document.getElementById(id);
const API = "https://www.scento.com/api/perfume/v1";
const money = n => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(Number(n)||0);
let catalogue = [], saved = new Set(JSON.parse(localStorage.getItem("scent-index-saved") || "[]"));
let onlineMatches = [], onlineContinuation = null, currentProfile = null;
const fields = ["search","minPrice","maxPrice","brandFilter","familyFilter","concentrationFilter","genderFilter","noteFilter","longevityFilter","occasionFilter","sort","savedOnly"];
const palette = ["","dark","clear","amber","rose"];
function persistSaved(){localStorage.setItem("scent-index-saved",JSON.stringify([...saved]));$("savedCount").textContent=saved.size}
function unique(key){return [...new Set(catalogue.flatMap(x=>Array.isArray(x[key])?x[key]:[x[key]]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b)))}
function fillSelect(id,values,label){const el=$(id),current=el.value;el.innerHTML=`<option value="">${label}</option>`+values.map(v=>`<option>${escapeHtml(v)}</option>`).join("");el.value=current}
function refreshOptions(){fillSelect("brandFilter",unique("brand"),"All brands");fillSelect("familyFilter",unique("family"),"All scent families");fillSelect("noteFilter",unique("notes"),"Any note");$("heroCount").textContent=catalogue.length}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function matches(f){
 const q=$("search").value.trim().toLowerCase(), min=Number($("minPrice").value||0), max=Number($("maxPrice").value||Infinity);
 const hay=[f.name,f.brand,f.family,...(f.notes||[]),f.description].join(" ").toLowerCase();
 return (!q||hay.includes(q)) && Number(f.price||0)>=min && Number(f.price||0)<=max &&
 (! $("brandFilter").value || f.brand===$("brandFilter").value) &&
 (! $("familyFilter").value || f.family===$("familyFilter").value) &&
 (! $("concentrationFilter").value || f.concentration===$("concentrationFilter").value) &&
 (! $("genderFilter").value || f.gender===$("genderFilter").value) &&
 (! $("noteFilter").value || (f.notes||[]).includes($("noteFilter").value)) &&
 (! $("longevityFilter").value || f.longevity===$("longevityFilter").value) &&
 (! $("occasionFilter").value || (f.occasion||[]).includes($("occasionFilter").value)) &&
 (!$("savedOnly").checked || saved.has(f.id));
}
function cardMarkup(f,i,online=false){
 const price=(f.price!==null && f.price!==undefined && Number.isFinite(Number(f.price)))?`<div class="price">${money(f.price)}<small>${escapeHtml(f.retailer||"Your price")}</small></div>`:`<div class="price muted">Price unavailable<small>Add a verified UK price</small></div>`;
 const image=f.image?`<img class="card-image" src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)} bottle" loading="lazy" onerror="this.remove()">`:"";
 return `<article class="fragrance-card">
 <div class="bottle-art">${image}<div class="bottle ${palette[(i%palette.length)]}"></div><button class="save-btn ${saved.has(f.id)?"saved":""}" data-save="${escapeHtml(f.id)}" aria-label="Save ${escapeHtml(f.name)}">${saved.has(f.id)?"♥":"♡"}</button></div>
 <div class="card-body">${online?'<span class="api-badge">EXTENDED DATABASE</span>':""}<div class="card-brand">${escapeHtml(f.brand)}</div><h3 class="card-name">${escapeHtml(f.name)}</h3><div class="card-meta">${escapeHtml(f.size||"")} ${f.size?"·":""} ${escapeHtml(f.concentration||"")} ${f.gender?"· "+escapeHtml(f.gender):""}</div>
 <div class="card-tags"><span class="tag">${escapeHtml(f.family||"Profile available")}</span>${f.longevity?`<span class="tag">${escapeHtml(f.longevity)} lasting</span>`:""}</div>
 <div class="card-notes">${escapeHtml((f.notes||[]).slice(0,4).join(" · ")||f.description||"Open profile for verified notes and fragrance details")}</div>
 <div class="card-bottom">${price}${f.url?`<a class="card-link" href="${escapeHtml(f.url)}" target="_blank" rel="noopener">SOURCE ↗</a>`:`<span class="card-link">CATALOGUE</span>`}</div>
 <button class="card-detail" data-detail="${escapeHtml(f.id)}" ${online?`data-slug="${escapeHtml(f.slug)}"`:""}>VIEW FULL FRAGRANCE PROFILE →</button></div></article>`;
}
function render(){
 let list=catalogue.filter(matches),sort=$("sort").value;
 if(sort==="price-asc")list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sort==="price-desc")list.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 $("resultCount").textContent=`${list.length} fragrance${list.length===1?"":"s"}`;
 $("cards").innerHTML=list.map((f,i)=>cardMarkup(f,i)).join("");
 $("empty").classList.toggle("hidden",list.length!==0);$("cards").classList.toggle("hidden",list.length===0);
}
function update(){render();$("priceRange").value=Math.min(300,Number($("maxPrice").value||300))}
function reset(){fields.forEach(id=>{if(id==="minPrice")$(id).value=0;else if(id==="maxPrice")$(id).value=300;else if(id==="sort")$(id).value="featured";else if(id==="savedOnly")$(id).checked=false;else $(id).value=""});update()}
function slugFromPage(page){return (page||"").split("/").filter(Boolean).pop()||""}
function detailFromApi(f){const d=f.detail||{};const py=d.pyramid||{};return {id:"api-"+slugFromPage(f.scento_page?.url),name:d.name||"Unknown fragrance",brand:d.house||"Unknown house",family:[d.family,d.subfamily].filter(Boolean).join(" · "),concentration:d.concentration||"",gender:"",notes:[...(py.top||[]),...(py.heart||[]),...(py.base||[]),...(d.notes||[])],description:d.character||f.lede||"",year:d.year,perfumer:d.perfumer,pyramid:py,characterWords:d.character_words||[],wears:d.wears||{},signatureMaterials:d.signature_materials||[],source:f.scento_page?.url||"",cite:f.cite||"Scento Perfume API"}}
function showProfile(data){
 const f=data.detail?detailFromApi(data):data;currentProfile=f;
 $("detailName").textContent=f.name;$("detailHouse").textContent=f.brand+(f.year?" · "+f.year:"")+(f.perfumer?" · Perfumer: "+f.perfumer:"");
 $("detailFamily").textContent=f.family||"Fragrance profile";$("detailCharacter").textContent=f.description||f.character||"No editorial description is available for this entry.";
 $("detailTags").innerHTML=(f.characterWords||[]).map(x=>`<span class="tag">${escapeHtml(x)}</span>`).join("");
 const py=f.pyramid||{};
 const tier=(label,arr)=>`<div class="pyramid-tier"><b>${label}</b><span>${(arr&&arr.length?arr:["Not listed in the source"]).map(escapeHtml).join(" · ")}</span></div>`;
 $("detailPyramid").innerHTML=tier("TOP NOTES",py.top)+tier("HEART NOTES",py.heart)+tier("BASE NOTES",py.base);
 const seasons=f.wears?.seasons||f.season||[],hours=f.wears?.hours||f.occasion||[];
 $("detailWear").innerHTML=`<div class="wear-list">${[...seasons,...hours].map(x=>`<span>${escapeHtml(x)}</span>`).join("")||"<span>Not specified by source</span>"}</div>${f.signatureMaterials?.length?`<p class="guide-note">Signature materials: ${f.signatureMaterials.map(escapeHtml).join(", ")}</p>`:""}`;
 $("detailSource").innerHTML=f.source?`Source profile: <a href="${escapeHtml(f.source)}" target="_blank" rel="noopener">Open source record ↗</a> · ${escapeHtml(f.cite||"")}`:"Personal catalogue entry · details entered by you.";
 $("detailModal").classList.remove("hidden");
}
async function openApiProfile(slug){
 $("apiStatus").textContent="Loading verified fragrance profile…";
 try{const r=await fetch(`${API}/perfumes/${encodeURIComponent(slug)}`);if(!r.ok)throw Error("Profile not found");const data=await r.json();showProfile(data);$("apiStatus").textContent=""}
 catch(e){$("apiStatus").textContent="Could not load this profile right now. Check your internet connection and try again."}
}
async function searchExtended(){
 const q=$("search").value.trim();
 if(!q){$("apiStatus").textContent="Enter a fragrance, brand or note in the search box first.";return}
 $("apiStatus").textContent="Searching the extended fragrance database…";
 try{
  const url=onlineContinuation?`${API}/search?q=${encodeURIComponent(q)}&kind=perfume&continuation=${encodeURIComponent(onlineContinuation)}`:`${API}/search?q=${encodeURIComponent(q)}&kind=perfume`;
  const r=await fetch(url);if(!r.ok)throw Error("Search failed");const data=await r.json();const matches=data.detail?.matches||[];
  onlineContinuation=data.continuation||null;
  onlineMatches=matches.map(m=>({id:"api-"+slugFromPage(m.page),slug:slugFromPage(m.page),name:m.name,brand:m.house,family:m.family,notes:[],price:null,url:m.page,description:"Verified fragrance profile available from the extended database."}));
  const known=new Set(catalogue.map(x=>x.id));const fresh=onlineMatches.filter(x=>!known.has(x.id));
  $("cards").innerHTML=fresh.map((f,i)=>cardMarkup(f,i,true)).join("")||'<p class="empty">No new matches found. Try a broader search term.</p>';
  $("resultCount").textContent=`${data.detail?.total??fresh.length} online matches · showing ${fresh.length} new entries`;
  $("empty").classList.add("hidden");$("cards").classList.remove("hidden");
  $("apiStatus").textContent=`${data.lede||"Search complete"}${onlineContinuation?" · More results may be available from the source.":""}`;
 }catch(e){$("apiStatus").textContent="The extended database could not be reached. The local catalogue remains available."}
}
function download(name,content,type="application/json"){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function init(){
 fetch("./data/fragrances.json").then(r=>{if(!r.ok)throw Error("catalogue");return r.json()}).then(data=>{catalogue=data;refreshOptions();update()}).catch(()=>$("cards").innerHTML="<p>Could not load data/fragrances.json. Open this folder through a local web server.</p>");
 fields.forEach(id=>{const el=$(id);el.addEventListener(el.type==="checkbox"?"change":"input",update);if(el.tagName==="SELECT")el.addEventListener("change",update)});
 $("priceRange").addEventListener("input",e=>{$("maxPrice").value=e.target.value;update()});
 document.querySelectorAll("[data-min]").forEach(b=>b.addEventListener("click",()=>{$("minPrice").value=b.dataset.min;$("maxPrice").value=b.dataset.max;update()}));
 $("resetFilters").onclick=reset;$("emptyReset").onclick=reset;
 $("cards").addEventListener("click",e=>{
  const save=e.target.closest("[data-save]");if(save){const id=save.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);persistSaved();render();return}
  const detail=e.target.closest("[data-detail]");if(detail){if(detail.dataset.slug)openApiProfile(detail.dataset.slug);else{const f=catalogue.find(x=>x.id===detail.dataset.detail);if(f)showProfile(f)}}
 });
 $("onlineSearchBtn").onclick=searchExtended;
 $("search").addEventListener("keydown",e=>{if(e.key==="Enter")searchExtended()});
 $("savedToggle").onclick=()=>{$("savedOnly").checked=!$("savedOnly").checked;update();$("catalogue").scrollIntoView({behavior:"smooth"})};
 $("addOpen").onclick=()=>$("addModal").classList.remove("hidden");$("closeModal").onclick=()=>$("addModal").classList.add("hidden");
 $("closeDetail").onclick=()=>$("detailModal").classList.add("hidden");
 ["addModal","detailModal"].forEach(id=>$(id).addEventListener("click",e=>{if(e.target.id===id)$(id).classList.add("hidden")}));
 $("addForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const item={id:d.brand.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+Date.now(),name:d.name.trim(),brand:d.brand.trim(),price:Number(d.price),size:d.size,concentration:d.concentration,gender:d.gender,family:d.family||"Unclassified",notes:d.notes.split(",").map(x=>x.trim()).filter(Boolean),longevity:"",occasion:[],retailer:d.retailer||"Your price",url:d.url,image:d.image,description:d.description};catalogue.unshift(item);refreshOptions();update();e.target.reset();$("addModal").classList.add("hidden")};
 $("exportBtn").onclick=()=>download("scent-index-catalogue.json",JSON.stringify(catalogue,null,2));
 $("importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data)||data.some(x=>!x.name||!x.brand))throw Error("format");catalogue=data;refreshOptions();update();alert("Catalogue imported for this session. Export JSON to keep a backup.");}catch{alert("That file is not a valid fragrance catalogue JSON.")}e.target.value=""};
 persistSaved();
}
init();