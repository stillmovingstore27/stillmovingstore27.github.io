// MODIFIEZ les réponses ici : [question affichée, mots-clés, réponse]
const FAQ=[
 ["Comment commander ?",/command|chri|talab|كيفاش/i,"Ouvrez Produits, choisissez la taille et la couleur, ajoutez au panier puis remplissez le formulaire."],
 ["Tailles et couleurs",/taille|size|lon|couleur|قياس/i,"Les tailles et couleurs disponibles sont sur la fiche de chaque produit."],
 ["Prix",/prix|taman|ch7al|chhal|ثمن/i,"Le prix est affiché sur chaque produit, en DH."],
 ["Livraison",/livr|tawsil|توصيل/i,"Contactez-nous pour le délai et le prix de livraison dans votre ville."],
 ["Parler à l’équipe",/contact|whats|wtsp|num/i,'<a href="contact.html">Ouvrir la page Contact</a>']
];
(()=>{
  const el=(t,css,html)=>{const e=document.createElement(t);e.style.cssText=css;e.innerHTML=html||"";return e};
  const open=el("button","position:fixed;right:24px;bottom:20px;z-index:5;border:2px solid #fff;box-shadow:0 6px 20px rgba(0,0,0,.35);padding:12px 20px","💬 Aide");
  const box=el("div","position:fixed;right:16px;bottom:84px;z-index:5;width:min(340px,90vw);background:#fff;color:#000;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.3);padding:16px;display:none");
  const log=el("div","max-height:220px;overflow:auto;margin-bottom:8px","<p>Salam 👋 Comment vous aider ?</p>");
  const chips=el("div","display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px");
  const form=el("form","",'<input placeholder="Votre question" maxlength="200" aria-label="Votre question">');
  const say=(q,a)=>{const p=el("p","font-weight:700");p.textContent=q;log.append(p,el("p","",a));log.scrollTop=log.scrollHeight};
  FAQ.forEach(([q,,a])=>{const b=el("button","font-size:13px;padding:4px 10px",q);b.onclick=()=>say(q,a);chips.append(b)});
  form.onsubmit=e=>{e.preventDefault();const i=form.firstChild,q=i.value.trim();if(!q)return;
    const f=FAQ.find(x=>x[1].test(q));say(q,f?f[2]:'Je n’ai pas la réponse. <a href="contact.html">Contactez-nous</a>.');i.value=""};
  open.onclick=()=>{const c=box.style.display==="none";box.style.display=c?"block":"none";open.textContent=c?"✕ Fermer":"💬 Aide"};
  box.append(log,chips,form);document.body.append(box,open);
})();

// numéro WhatsApp du pied de page, réglé dans l'admin
db.from("settings").select("whatsapp").eq("id",1).maybeSingle().then(({data})=>{
  let n=(data?.whatsapp||"").replace(/\D/g,"").replace(/^00/,""); if(n.startsWith("0"))n="212"+n.slice(1);
  const a=document.getElementById("fwa"); if(a&&n){a.href="https://wa.me/"+n;a.target="_blank";a.rel="noopener"}
});
