/* Bandeau de consentement, meilleur-poele-granules.fr.
   Aucune dependance externe. Consent Mode v2 de Google, tout refuse par defaut.
   GA4 (gtag.js) n'est charge qu'apres un clic sur "Accepter".
   "Refuser" a le meme poids que "Accepter". Le choix est garde 6 mois
   dans le localStorage, puis la question est reposee.
   Le lien "Gerer les cookies" du pied de page rouvre le bandeau. */
(function () {
  "use strict";
  var GA_ID = "G-RPVB4V3FZG";
  var CLE = "consentement_mesure";
  var DUREE = 182 * 24 * 60 * 60 * 1000; /* 6 mois */

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied"
  });

  function lire() {
    try {
      var v = JSON.parse(window.localStorage.getItem(CLE));
      if (!v || typeof v.t !== "number") return null;
      if (Date.now() - v.t > DUREE) return null;
      return v.ok === true ? "oui" : "non";
    } catch (e) { return null; }
  }
  function ecrire(ok) {
    try { window.localStorage.setItem(CLE, JSON.stringify({ ok: ok, t: Date.now() })); } catch (e) {}
  }

  var gaCharge = false;
  function chargerGA() {
    window.gtag("consent", "update", { analytics_storage: "granted" });
    if (gaCharge) return;
    gaCharge = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }

  function effacerCookiesGA() {
    var hote = window.location.hostname;
    var racine = hote.replace(/^www\./, "");
    var domaines = ["", hote, "." + hote, racine, "." + racine];
    document.cookie.split(";").forEach(function (c) {
      var nom = c.split("=")[0].trim();
      if (!/^_ga/.test(nom)) return;
      domaines.forEach(function (d) {
        document.cookie = nom + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  var CSS =
    "#cmb{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#1c1614;color:#ffffff;" +
    "border-top:1px solid rgba(255,255,255,.14);box-shadow:0 -6px 24px rgba(0,0,0,.12);padding:16px 20px;" +
    "font:400 15px/1.5 Inter,system-ui,sans-serif}" +
    "#cmb .cmw{max-width:1100px;margin:0 auto;display:flex;gap:18px;align-items:center;" +
    "justify-content:space-between;flex-wrap:wrap}" +
    "#cmb p{margin:0;max-width:64ch}" +
    "#cmb .cmbt{display:flex;gap:10px}" +
    "#cmb button{font:600 15px/1 Inter,system-ui,sans-serif;padding:12px 22px;min-width:120px;" +
    "border-radius:8px;cursor:pointer;background:#ffffff;color:#1c1614;border:1px solid #ffffff}" +
    "#cmb button:hover{opacity:.88}" +
    "#cmb button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
    "@media(max-width:640px){#cmb .cmbt{width:100%}#cmb button{flex:1 1 0}}";

  function fermer() {
    var b = document.getElementById("cmb");
    if (b) b.parentNode.removeChild(b);
  }

  function afficher() {
    if (document.getElementById("cmb")) return;
    if (!document.getElementById("cmb-css")) {
      var st = document.createElement("style");
      st.id = "cmb-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var d = document.createElement("div");
    d.id = "cmb";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Mesure d'audience");
    d.innerHTML =
      '<div class="cmw"><p>Avec votre accord, ce site mesure son audience avec Google Analytics. ' +
      "Rien n'est déposé tant que vous n'avez pas choisi, et votre choix est gardé six mois.</p>" +
      '<div class="cmbt"><button type="button" data-choix="non">Refuser</button>' +
      '<button type="button" data-choix="oui">Accepter</button></div></div>';
    d.addEventListener("click", function (e) {
      var c = e.target && e.target.getAttribute && e.target.getAttribute("data-choix");
      if (c === "oui") { ecrire(true); chargerGA(); fermer(); }
      else if (c === "non") {
        ecrire(false);
        if (gaCharge) window.gtag("consent", "update", { analytics_storage: "denied" });
        effacerCookiesGA();
        fermer();
      }
    });
    document.body.appendChild(d);
  }

  function lienPied() {
    if (document.querySelector("[data-gerer-cookies]")) return;
    var pieds = document.getElementsByTagName("footer");
    if (!pieds.length) return;
    var pied = pieds[pieds.length - 1];
    var legal = pied.querySelector(".legal");
    var conteneur = document.createElement(legal ? "span" : "p");
    if (!legal) conteneur.style.cssText = "margin:10px 0 0;font-size:.85rem";
    var a = document.createElement("a");
    a.href = "#";
    a.setAttribute("data-gerer-cookies", "");
    a.textContent = "Gérer les cookies";
    conteneur.appendChild(a);
    (legal || pied.querySelector(".wrap") || pied).appendChild(conteneur);
  }

  function demarrer() {
    lienPied();
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("[data-gerer-cookies]")) { e.preventDefault(); afficher(); }
    });
    var choix = lire();
    if (choix === "oui") chargerGA();
    else if (choix === null) afficher();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})();
