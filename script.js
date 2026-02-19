const $ = (id) => document.getElementById(id);

const state = {
  apps: [],
  q: "",
  tag: "",
  sort: "new"
};

function uniq(arr){ return [...new Set(arr)]; }

function normalize(s){
  return (s ?? "").toString().toLowerCase().trim();
}

function apply(){
  const q = normalize(state.q);
  const tag = state.tag;

  let items = [...state.apps];

  if (tag){
    items = items.filter(a => (a.tags || []).includes(tag));
  }

  if (q){
    items = items.filter(a => {
      const blob = [
        a.title, a.desc, (a.tags||[]).join(" ")
      ].map(normalize).join(" ");
      return blob.includes(q);
    });
  }

  if (state.sort === "new"){
    items.sort((a,b)=>(b.year||0)-(a.year||0));
  } else if (state.sort === "old"){
    items.sort((a,b)=>(a.year||0)-(b.year||0));
  } else if (state.sort === "az"){
    items.sort((a,b)=>normalize(a.title).localeCompare(normalize(b.title)));
  }

  render(items);
}

function card(a){
  const tags = (a.tags||[]).map(t => `<span class="chip">${escapeHtml(t)}</span>`).join("");
  const demo = a.demo ? `<a class="btn primary" href="${a.demo}" target="_blank" rel="noreferrer">Demo</a>` : "";
  const repo = a.repo ? `<a class="btn" href="${a.repo}" target="_blank" rel="noreferrer">Repo</a>` : "";

  return `
  <article class="card">
    <img class="thumb" src="${a.thumb || ""}" alt="${escapeHtml(a.title)} thumbnail" loading="lazy" />
    <div class="card-body">
      <div class="title-row">
        <div class="title">${escapeHtml(a.title)}</div>
        <div class="year">${a.year ?? ""}</div>
      </div>
      <div class="desc">${escapeHtml(a.desc || "")}</div>
      <div class="tags">${tags}</div>
      <div class="actions">${demo}${repo}</div>
    </div>
  </article>`;
}

function render(items){
  const grid = $("grid");
  const empty = $("empty");

  if (!items.length){
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  grid.innerHTML = items.map(card).join("");
}

function escapeHtml(str){
  return (str ?? "").toString()
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

async function init(){
  $("yy").textContent = new Date().getFullYear();

  const res = await fetch("apps.json", { cache: "no-store" });
  state.apps = await res.json();

  // 태그 드롭다운 구성
  const tags = uniq(state.apps.flatMap(a => a.tags || [])).sort((a,b)=>a.localeCompare(b));
  const tagSel = $("tag");
  tags.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t; opt.textContent = t;
    tagSel.appendChild(opt);
  });

  $("q").addEventListener("input", (e)=>{ state.q = e.target.value; apply(); });
  $("tag").addEventListener("change", (e)=>{ state.tag = e.target.value; apply(); });
  $("sort").addEventListener("change", (e)=>{ state.sort = e.target.value; apply(); });

  apply();
}

init().catch(err => {
  console.error(err);
  $("empty").classList.remove("hidden");
  $("empty").textContent = "apps.json 로딩 실패";
});
