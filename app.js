let historique = JSON.parse(localStorage.getItem("histo") || "[]");
let favoris = JSON.parse(localStorage.getItem("fav") || "[]");
let vitesse = 0.9;

function ouvrirMenu(){document.getElementById("menu").classList.add("open");document.getElementById("overlay").classList.add("show");}
function fermerMenu(){document.getElementById("menu").classList.remove("open");document.getElementById("overlay").classList.remove("show");}
function ouvrirRecherche(){document.getElementById("barreRecherche").style.display="flex";document.getElementById("recherche").focus();cacherSections();document.getElementById("accueil").style.display="none";afficher(dico);}
function fermerRecherche(){document.getElementById("barreRecherche").style.display="none";document.getElementById("accueil").style.display="block";document.getElementById("liste").innerHTML="";}
function effacerRecherche(){document.getElementById("recherche").value="";afficher(dico);}

function cacherSections(){document.querySelectorAll(".section").forEach(s=>s.style.display="none");}
function afficherSection(nom){
  fermerMenu();cacherSections();
  document.getElementById("accueil").style.display="none";
  document.getElementById("liste").innerHTML="";
  if(nom==="historique"){document.getElementById("section-historique").style.display="block";afficherHistorique();}
  if(nom==="favoris"){document.getElementById("section-favoris").style.display="block";afficherFavoris();}
  if(nom==="notes"){document.getElementById("section-notes").style.display="block";document.getElementById("zoneNotes").value=localStorage.getItem("notes")||"";}
  if(nom==="index"){document.getElementById("section-index").style.display="block";creerAlphabet();}
  if(nom==="aleatoire"){document.getElementById("section-aleatoire").style.display="block";motAleatoire();}
  if(nom==="parametres"){document.getElementById("section-parametres").style.display="block";}
  if(nom==="aide"){document.getElementById("section-aide").style.display="block";}
}

function carteMot(w){
  let estFav = favoris.includes(w.mot) ? "⭐" : "☆";
  return `<div class="mot">
  <h2>${w.mot}</h2>
  <div class="nature">${w.nature}</div>
  <div class="def"><span class="label">1. Définition :</span> ${w.definition}</div>
  <div class="def"><span class="label">2. Exemple :</span> <i>${w.exemple}</i></div>
  <div class="def"><span class="label">3. Synonyme :</span> ${w.synonyme}</div>
  <div class="def"><span class="label">4. Contraire :</span> ${w.contraire}</div>
  <div class="def"><span class="label">5. Famille :</span> ${w.famille}</div>
  <button onclick="parler('${w.mot}')">🔊 Écouter</button>
  <button onclick="toggleFav('${w.mot}')">${estFav} Favori</button>
  </div>`;
}
function afficher(liste){
  let html="";liste.forEach(w=>html+=carteMot(w));
  document.getElementById("liste").innerHTML=html;
  document.getElementById("compteur").innerText=liste.length+" mot(s)";
}
function chercher(){
  let q=document.getElementById("recherche").value.toLowerCase().trim();
  if(!q){afficher(dico);return;}
  let f=dico.filter(w=>w.mot.toLowerCase().startsWith(q));
  afficher(f);
  if(f.length===1 && !historique.includes(f[0].mot)){
    historique.unshift(f[0].mot);localStorage.setItem("histo",JSON.stringify(historique));
  }
}
function parler(t){let v=new SpeechSynthesisUtterance(t);v.lang="fr-FR";v.rate=vitesse;speechSynthesis.speak(v);}
function toggleFav(mot){
  if(favoris.includes(mot)){favoris=favoris.filter(f=>f!==mot);}else{favoris.push(mot);}
  localStorage.setItem("fav",JSON.stringify(favoris));
  chercher();afficherFavoris();
}
function afficherHistorique(){
  let h=historique.map(m=>{let w=dico.find(x=>x.mot===m);return w?carteMot(w):"";}).join("");
  document.getElementById("liste-historique").innerHTML=h||"Aucun historique.";
}
function effacerHistorique(){historique=[];localStorage.removeItem("histo");afficherHistorique();}
function afficherFavoris(){
  let f=dico.filter(w=>favoris.includes(w.mot));
  document.getElementById("liste-favoris").innerHTML=f.map(carteMot).join("")||"Aucun favori. Clique sur ☆";
}
function sauverNotes(){localStorage.setItem("notes",document.getElementById("zoneNotes").value);document.getElementById("msgNotes").innerText="✅ Notes enregistrées !";}
function creerAlphabet(){
  let html="";"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(l=>{
    html+=`<button class="lettre" onclick="filtrerLettre('${l}')">${l}</button>`;
  });
  document.getElementById("alphabet").innerHTML=html;
}
function filtrerLettre(l){
  let f=dico.filter(w=>w.mot.toLowerCase().startsWith(l.toLowerCase()));
  document.getElementById("liste-index").innerHTML=f.map(carteMot).join("")||"Aucun mot en "+l;
}
function motAleatoire(){
  let w=dico[Math.floor(Math.random()*dico.length)];
  document.getElementById("mot-aleatoire").innerHTML=carteMot(w);
}
function motDuJour(){
  let jour=new Date().getDate();
  let w=dico[jour % dico.length];
  document.getElementById("motDuJourBox").innerHTML=`<div style="background:#444;padding:15px;border-radius:10px;margin-top:15px"><h3 style="color:#ffeb3b">📅 Mot du jour : ${w.mot}</h3>${carteMot(w)}</div>`;
  document.getElementById("motDuJourBox").scrollIntoView();
}
function changerTaille(t){document.body.style.fontSize=t+"px";}
function changerVitesse(v){vitesse=v;alert("Vitesse changée");}
function sauvegarder(){
  let data={histo:historique,fav:favoris,notes:localStorage.getItem("notes")||""};
  let blob=new Blob([JSON.stringify(data)],{type:"application/json"});
  let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="mbwangi-sauvegarde.json";a.click();
}
function restaurer(){document.getElementById("inputRestaurer").click();}
function lireFichier(e){
  let r=new FileReader();
  r.onload=()=>{let d=JSON.parse(r.result);localStorage.setItem("histo",JSON.stringify(d.histo));localStorage.setItem("fav",JSON.stringify(d.fav));localStorage.setItem("notes",d.notes);alert("✅ Restauré !");location.reload();};
  r.readAsText(e.target.files[0]);
}
function quitter(){if(confirm("Voulez-vous quitter MBWANGI Dictionnaire ?")){window.close();alert("Merci d'avoir utilisé MBWANGI Dictionnaire. À bientôt !");}}