const ETATS=["Nouvelle","Confirmée","Envoyée","Livrée","Annulée"];
let O=[],P=[];
const say=t=>$("info").textContent=t;
const champs=p=>`<input name="name" placeholder="Nom" value="${esc(p.name)}" required><input name="price" type="number" min="0" placeholder="Prix DH" value="${esc(p.price)}" required><textarea name="details" placeholder="Détails">${esc(p.details)}</textarea><input name="sizes" placeholder="Tailles" value="${esc(p.sizes??"S,M,L,XL")}" required><input name="colors" placeholder="Couleurs" value="${esc(p.colors??"Noir,Blanc")}" required><label>Photos devant<input type="file" data-k="image" accept="image/*" multiple></label><label>Photos de dos<input type="file" data-k="image_back" accept="image/*" multiple></label><button>Enregistrer</button>`;
async function enregistrer(form,old){
  const row=Object.fromEntries(new FormData(form));
  for(const i of form.querySelectorAll("[data-k]")){
    if(!i.files.length)continue;
    const list=[];
    for(const [n,f] of [...i.files].entries()){
      say("Envoi des photos...");
      const path=Date.now()+"-"+i.dataset.k+n+"."+f.name.split(".").pop();
      const up=await db.storage.from("photos").upload(path,f);
      if(up.error)return say(up.error.message);
      list.push(db.storage.from("photos").getPublicUrl(path).data.publicUrl);
    }
    row[i.dataset.k]=list.join(" ");
  }
  const t=db.from("products");
  const {error}=old?await t.update(row).eq("id",old.id):await t.insert(row);
  say(error?error.message:"Produit enregistré.");
  if(!error){form.reset();load()}
}
const del=(t,id)=>`<button data-del="${t}" data-id="${id}">Supprimer</button>`;
function commandes(){
  const q=$("q").value.toLowerCase(),f=$("filtre").value;
  const L=O.filter(o=>(!f||o.status===f)&&(o.name+o.phone+o.city).toLowerCase().includes(q));
  $("orders").innerHTML=L.map(o=>{
    const n=o.phone.replace(/\D/g,"").replace(/^0/,"212");
    const t=encodeURIComponent(`Salam ${o.name}, hna Still Moving. Twaslna b la commande dyalk (${o.total} DH). Wach nconfirmiwha?`);
    return `<div class="card"><b>#${o.id} ${esc(o.name)}</b><br>${esc(o.phone)}, ${esc(o.city)}<br>${esc(o.address)}<hr>${o.items.map(i=>`${esc(i.name)} (${esc(i.size)}, ${esc(i.color)})`).join("<br>")}<p><b>${o.total} DH</b> ${new Date(o.created_at).toLocaleString("fr")}</p><select data-st="${o.id}">${ETATS.map(e=>`<option ${o.status===e?"selected":""}>${e}</option>`).join("")}</select><a class="pbtn" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${t}">WhatsApp</a> ${del("orders",o.id)}</div>`}).join("")||"Aucune commande.";
}
function kpi(){
  const livre=O.filter(o=>o.status==="Livrée").reduce((s,o)=>s+o.total,0);
  $("kpi").innerHTML=[["Nouvelles",O.filter(o=>o.status==="Nouvelle").length],["Commandes",O.length],["Total livré",livre+" DH"],["Produits",P.length]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join("");
}
async function load(){
  const get=t=>db.from(t).select("*").order("id",{ascending:false});
  const [o,p,r]=await Promise.all([get("orders"),get("products"),get("reviews")]);
  const err=o.error||p.error||r.error; if(err)say(err.message);
  O=o.data||[];P=p.data||[];commandes();kpi();
  $("products").innerHTML=P.map(x=>`<div class="card">${x.image?`<img src="${esc(x.image.split(" ")[0])}" alt="">`:""}<b>${esc(x.name)}</b><br>${x.price} DH<details><summary>Modifier</summary><form data-p="${x.id}">${champs(x)}</form></details>${del("products",x.id)}</div>`).join("")||"Aucun produit.";
  $("reviews").innerHTML=(r.data||[]).map(x=>`<div class="card"><b>${esc(x.name)}</b> ${"★".repeat(x.stars)}<p>${esc(x.comment)}</p>${del("reviews",x.id)}</div>`).join("")||"Aucun avis.";
  const {data}=await db.from("settings").select("*").eq("id",1).maybeSingle();
  if(data)for(const k of ["whatsapp","tiktok","instagram"])$("set").elements[k].value=data[k]||"";
}
function onglet(id){
  document.querySelectorAll("#panel section").forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===id));
}
async function start(){
  const {data:{session}}=await db.auth.getSession();
  const ok=session?(await db.rpc("is_admin")).data===true:false;
  $("login").hidden=ok;$("panel").hidden=!ok;$("out").hidden=!session;
  if(ok)load();else if(session)$("msg").textContent="Ce compte n’est pas admin.";
}
$("add").innerHTML=champs({});
ETATS.forEach(e=>$("filtre").add(new Option(e,e)));
onglet("t-orders");
$("login").onsubmit=async e=>{e.preventDefault();const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("pw").value});$("msg").textContent=error?"Email ou mot de passe incorrect.":"";start()};
$("out").onclick=async()=>{await db.auth.signOut();location.reload()};
$("q").oninput=$("filtre").onchange=commandes;
$("refresh").onclick=load;
$("csv").onclick=()=>{
  const c=v=>'"'+String(v??"").replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const rows=[["N°","Date","Nom","Téléphone","Ville","Adresse","Articles","Total","Statut"],...O.map(o=>[o.id,o.created_at,o.name,o.phone,o.city,o.address,o.items.map(i=>`${i.name} ${i.size} ${i.color}`).join(" + "),o.total,o.status])];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(c).join(";")).join("\n")],{type:"text/csv"}));a.download="commandes.csv";a.click();
};
$("set").onsubmit=async e=>{e.preventDefault();const {error}=await db.from("settings").update(Object.fromEntries(new FormData(e.target))).eq("id",1);say(error?error.message:"Enregistré.")};
document.addEventListener("submit",e=>{const f=e.target;if(f.id==="add"){e.preventDefault();enregistrer(f)}else if(f.dataset.p){e.preventDefault();enregistrer(f,P.find(x=>x.id==f.dataset.p))}});
document.addEventListener("change",async e=>{const s=e.target;if(!s.dataset.st)return;
  const {error}=await db.from("orders").update({status:s.value}).eq("id",s.dataset.st);
  say(error?error.message:"Statut enregistré.");load()});
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.t)return onglet(b.dataset.t);
  if(!b.dataset.del)return;
  if(b.textContent!=="Sûr ?"){b.textContent="Sûr ?";return}
  const {error}=await db.from(b.dataset.del).delete().eq("id",b.dataset.id);say(error?error.message:"Supprimé.");load()});
start();
