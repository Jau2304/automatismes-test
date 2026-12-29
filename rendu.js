"use strict";

/* ============================================================
   Rendu partagé entre l'app (app.js) et la page de relecture
   (relecture.html) : mise en forme des questions, corrigés,
   graphiques et tableaux.
   ============================================================ */

function echapper(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function sansBalises(html) {
  return html
    .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, function (m, a, b) {
      // numérateur ou dénominateur composé : entre parenthèses, (2x+1)/(x−3)
      const p = function (h) { const x = h.replace(/<[^>]+>/g, ""); return /.[+−×-]/.test(x) ? "(" + h + ")" : h; };
      return p(a) + "/" + p(b);
    })
    // exposant composé entre parenthèses : 0,5^(n−2), pas 0,5^n−2
    .replace(/<sup>(.*?)<\/sup>/g, function (m, c) { return /.[+−-]/.test(c) && !/^\(.*\)$/.test(c) ? "^(" + c + ")" : "^" + c; })
    .replace(/\s*<li>/g, " · ").replace(/<\/ul>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&");
}


// Racine carrée dont la barre couvre tout le contenu. compose : contenu à plusieurs signes ;
// les parenthèses, invisibles, restent dans le texte des signalements : √(x+1)
function racineHTML(contenu, compose) {
  return '<i class="rac"><b>√</b><u>' + (compose ? '<small class="par">(</small>' + contenu + '<small class="par">)</small>' : contenu) + '</u></i>';
}
// « √20 », « √x », « √(x + 1) » dans un texte
function radicaux(html) {
  let r = "", i = 0;
  while (i < html.length) {
    const k = html.indexOf("√", i);
    if (k < 0) return r + html.slice(i);
    r += html.slice(i, k);
    const reste = html.slice(k + 1), m = /^(\d+(,\d+)?|[A-Za-zΔ](?![A-Za-zÀ-ÿ]))/.exec(reste);
    if (m) { r += racineHTML(m[1], false); i = k + 1 + m[1].length; continue; }
    if (reste[0] === "(") {
      let prof = 0, j = 0, balise = false;
      for (; j < reste.length; j++) {
        const c = reste[j];
        if (c === "<") balise = true; else if (c === ">") balise = false;
        else if (!balise && c === "(") prof++;
        else if (!balise && c === ")" && --prof === 0) break;
      }
      if (j < reste.length) { r += racineHTML(radicaux(reste.slice(1, j)), true); i = k + 1 + j + 1; continue; }
    }
    r += "√"; i = k + 1;
  }
  return r;
}

// Mise en forme du texte : racines, guillemets jamais seuls en bout de ligne, et variables x et y
// dans une police mathématique (différente du signe ×).
// On ne touche qu'au texte, jamais à l'intérieur des balises.
function italiqueX(html) {
  if (!html) return html;
  return radicaux(String(html)).split(/(<[^>]+>)/).map(function (morceau) {
    if (morceau.charAt(0) === "<") return morceau;
    return morceau
      .replace(/(^|[^A-Za-zÀ-ÿ&#])x(?![A-Za-zÀ-ÿ])/g, '$1<span class="vx">x</span>')
      // « ax », « kx »… : une lettre de coefficient collée à x
      .replace(/(^|[^A-Za-zÀ-ÿ&#])([abckmpq])x(?![A-Za-zÀ-ÿ])/g, '$1$2<span class="vx">x</span>')
      // y, sauf le mot (« il y a », « on y trouve », « n'y »)
      .replace(/(^|[^A-Za-zÀ-ÿ&#])y(?![A-Za-zÀ-ÿ])/g, function (m, avant, pos, tout) {
        const g = tout.slice(0, pos) + avant, d = tout.slice(pos + m.length);
        return /(\b(il|on|elle|ils|vous|tu|qui)[\s\u00a0]|['’])$/i.test(g) || /^[\s\u00a0-](a|en|avait|aura|arrive|compris)\b/.test(d) ? m : avant + '<span class="vx">y</span>';
      })
      .replace(/«[ \u00a0\u202f]/g, "«\u00a0").replace(/[ \u00a0\u202f]»/g, "\u00a0»");
  }).join("");
}

// Complète une question produite par un générateur
function preparerQuestion(q, theme, auto) {
  q.autoId = auto.id;
  q.themeId = theme.id;
  q.saisie = "";
  // Réponse en deux cases (par ex. valeurs interdites, puis solutions)
  if (q.type === "etapes" && q.tableauTrous) q.signesEleve = q.signesAttendus.map(function () { return ""; });
  if (q.type === "deux" || q.type === "code" || q.type === "etapes") { q.choisi = ""; q.saisies = q.parties.map(function () { return ""; }); q.actif = 0; }
  // tableau dont l'élève choisit d'abord le nombre de valeurs (0, 1 ou 2) : q.nombre = le bon nombre
  if (q.nombre !== undefined) { q.nbChoisi = null; q.saisies = []; q.signesEleve = []; }
  if (q.type === "nature") { q.saisies = [""]; q.actif = 0; q.nat = null; }
  q.reponseEleve = null;
  q.ok = false;
  q.corrigee = false;
  // On ne garde que les erreurs fréquentes différentes de la bonne réponse
  q.erreurs = (q.erreurs || []).filter(function (e) {
    if (q.type === "intervalle") return !M.memeIntervalles(e[0], q.reponse, false);
    if (typeof e[0] === "number" && typeof q.reponse === "number") return !M.proche(e[0], q.reponse);
    if (q.type === "couple") return !(M.proche(e[0][0], q.reponse[0]) && M.proche(e[0][1], q.reponse[1]));
    if (Array.isArray(e[0]) && Array.isArray(q.reponse)) return !M.memeListe(e[0], q.reponse);
    if (typeof e[0] === "function" && q.reponseFonction) return !M.memeFonction(e[0], q.reponseFonction, q.lettres);
    if (typeof e[0] === "string") return e[0] !== q.reponse;
    return true;
  });
  ["enonce", "reponseAffichee", "explication", "astuce", "attention", "consigne"].forEach(function (k) {
    if (typeof q[k] === "string") q[k] = italiqueX(q[k]);
  });
  q.erreurs.forEach(function (e) { e[1] = italiqueX(e[1]); });
  return q;
}

// Touches spéciales : U = uₙ₊₁, u = uₙ (suites)
const LIBELLE_TOUCHE = { U: "u<sub>n+1</sub>", u: "u<sub>n</sub>", x: '<span class="vx">x</span>', y: '<span class="vx">y</span>' };

function joli(saisie) { return SAISIE.html(saisie); }

// Ce que l'élève est en train de taper : curseur (si la case est active) et boîtes visibles
function afficherSaisie(q, s, curseur) {
  return SAISIE.html(s, q.corrigee ? { simple: q.type === "code" } : { simple: q.type === "code", curseur: curseur, reperes: true });
}

// Réponse de l'élève mise en forme (deux cases : « Titre : … · Titre : … »)
function joliReponse(q, saisie) {
  if (q.type === "nature") {
    const m = String(saisie).split("|");
    return echapper(m[0]) + (m[0] !== q.choix[2] && m[1] ? ", raison " + joli(m[1]) : "");
  }
  if (q.type === "code") return String(saisie).split("|").map(function (x, i) { return (q.parties.length > 1 ? "case " + (i + 1) + "&nbsp;: " : "") + "<code>" + echapper(x) + "</code>"; }).join(" · ");
  if (q.type === "choix") return italiqueX(echapper(saisie));
  if (q.type !== "deux" && q.type !== "etapes") return joli(saisie);
  const m = String(saisie).split("|");
  if (q.nombre !== undefined) {
    const v = m.slice(0, -1);
    return (v.length ? v.length + " valeur" + (v.length > 1 ? "s" : "") + "&nbsp;: " + v.map(joli).join(" et ") : "aucune valeur") + " · signes&nbsp;: " + echapper(Array.from(m[m.length - 1]).join(" "));
  }
  if (q.type === "etapes") {
    const fin = m.slice(q.parties.length).join("|");
    const finTexte = q.tableauTrous ? "signes&nbsp;: " + echapper(Array.from(fin).join(" ")) : q.multi ? echapper(fin.split("+").join(", ")) : echapper(fin);
    return q.parties.map(function (pa, i) { return echapper(pa.titre) + "&nbsp;: " + joli(m[i] || ""); }).concat(fin ? [finTexte] : []).join(" · ");
  }
  return q.parties.map(function (pa, i) { return echapper(pa.titre) + "&nbsp;: " + joli(m[i] || ""); }).join(" · ");
}

function blocCorrection(q) {
  return '<div class="explication">' + q.explication + '</div>' +
    (q.tableauCorrige ? tableauHTML(q.tableauCorrige) : "") +
    (q.attention ? '<div class="astuce attention"><strong>⚠️ Attention au zéro</strong><br>' + q.attention + '</div>' : "") +
    (q.astuce ? '<div class="astuce"><strong>🧮 Calcul sans calculatrice</strong><br>' + q.astuce + '</div>' : "") +
    '<button class="lien" data-action="fiche" data-auto="' + q.autoId + '">📘 Revoir la méthode</button>';
}

function consigne(q) {
  if (q.consigne) return q.consigne;
  switch (q.type) {
    case "pourcentage": return "Réponse en %.";
    case "fraction": return "Réponse sous forme d'entier ou de fraction irréductible (touche fraction).";
    case "solutions": return "Sépare les solutions par « ; ».";
    case "expression": return q.egalite ? "Écris l'égalité complète." : "Utilise la touche x pour la lettre x.";
    case "intervalle": return "Réponse sous forme d'intervalle, par exemple [−2 ; 3] ou ]−∞ ; 4[ (∪ pour une réunion).";
  }
  if (q.forme === "decimal") return "Réponse en écriture décimale.";
  return "";
}

/* ============================================================
   Graphiques et tableaux (dessinés à partir de la question)
   ============================================================ */

// Diagramme de Venn : v = { a, b, ab, hors (effectifs, ou "?"), nomA, nomB, nomE }
function svgVenn(v) {
  const t = function (x, y, val) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2430">' + val + '</text>'; };
  return '<svg class="graphique venn" viewBox="0 0 340 200" role="img" aria-label="Diagramme de Venn">' +
    '<rect x="6" y="6" width="328" height="188" rx="10" fill="#f4f6f9" stroke="#5b6473" stroke-width="1.5"/>' +
    '<text x="18" y="28" font-size="14" font-style="italic" fill="#5b6473">' + (v.nomE || "E") + '</text>' +
    '<circle cx="135" cy="105" r="70" fill="rgba(31,78,121,.12)" stroke="#1f4e79" stroke-width="2"/>' +
    '<circle cx="210" cy="105" r="70" fill="rgba(217,72,15,.10)" stroke="#d9480f" stroke-width="2"/>' +
    '<text x="88" y="42" font-size="15" font-weight="700" fill="#1f4e79">' + (v.nomA || "A") + '</text>' +
    '<text x="245" y="42" font-size="15" font-weight="700" fill="#d9480f">' + (v.nomB || "B") + '</text>' +
    t(105, 111, v.a) + t(172, 111, v.ab) + t(242, 111, v.b) + t(305, 180, v.hors) + '</svg>';
}

function illustration(q) {
  return (q.graphique ? svgGraphique(q.graphique) : "") + (q.tableau ? tableauHTML(q.tableau) : "") + (q.venn ? svgVenn(q.venn) : "") +
    (q.droite ? OUTILS.svgDroite(q.droite) : "");
}

let numeroGraphique = 0;

// g = { x: [xmin, xmax], y: [ymin, ymax], pasX, pasY,
//       courbes: [{ noeuds: [[x, y], …], nom, couleur }], droites: [{ a, b, nom, couleur }],
//       points: [[x, y], …] }
function svgGraphique(g) {
  const px = g.pasX || 1, py = g.pasY || 1;
  const x0 = g.x[0], x1 = g.x[1], y0 = g.y[0], y1 = g.y[1];
  const marge = 22, L = 340;
  const ux = (L - 2 * marge) / (x1 - x0);
  const uy = g.uy || ux * px / py;
  const H = Math.round(2 * marge + (y1 - y0) * uy);
  const X = function (x) { return +(marge + (x - x0) * ux).toFixed(2); };
  const Y = function (y) { return +(H - marge - (y - y0) * uy).toFixed(2); };
  const id = "cadre" + (++numeroGraphique);
  let s = '<svg class="graphique" viewBox="0 0 ' + L + ' ' + H + '" role="img" aria-label="Graphique">' +
    '<defs><clipPath id="' + id + '"><rect x="' + X(x0) + '" y="' + Y(y1) + '" width="' + (X(x1) - X(x0)) +
    '" height="' + (Y(y0) - Y(y1)) + '"/></clipPath>' +
    '<marker id="fl' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
    '<path d="M0 0L10 5L0 10z" fill="#5b6473"/></marker></defs>';
  // Quadrillage
  s += '<g stroke="#dde3ea" stroke-width="1">';
  for (let x = Math.ceil(x0 / px) * px; x <= x1 + 1e-9; x += px) s += '<line x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '"/>';
  for (let y = Math.ceil(y0 / py) * py; y <= y1 + 1e-9; y += py) s += '<line x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '"/>';
  s += '</g>';
  // Axes et graduations
  const axeY = Math.min(Math.max(0, y0), y1), axeX = Math.min(Math.max(0, x0), x1);
  s += '<g stroke="#5b6473" stroke-width="1.3">' +
    '<line x1="' + X(x0) + '" y1="' + Y(axeY) + '" x2="' + (X(x1) + 10) + '" y2="' + Y(axeY) + '" marker-end="url(#fl' + id + ')"/>' +
    '<line x1="' + X(axeX) + '" y1="' + Y(y0) + '" x2="' + X(axeX) + '" y2="' + (Y(y1) - 10) + '" marker-end="url(#fl' + id + ')"/></g>';
  s += '<g font-size="9.5" fill="#5b6473" font-family="system-ui, sans-serif">';
  const etiqX = g.etiquettesX || px, etiqY = g.etiquettesY || py;
  for (let x = Math.ceil(x0 / etiqX) * etiqX; x <= x1 + 1e-9; x += etiqX) {
    if (Math.abs(x) < 1e-9) continue;
    s += '<text x="' + X(x) + '" y="' + (Y(axeY) + 11) + '" text-anchor="middle">' + M.nombre(x) + '</text>';
  }
  for (let y = Math.ceil(y0 / etiqY) * etiqY; y <= y1 + 1e-9; y += etiqY) {
    if (Math.abs(y) < 1e-9) continue;
    s += '<text x="' + (X(axeX) - 4) + '" y="' + (Y(y) + 3.2) + '" text-anchor="end">' + M.nombre(y) + '</text>';
  }
  s += '<text x="' + (X(axeX) - 4) + '" y="' + (Y(axeY) + 11) + '" text-anchor="end">0</text>';
  s += '<text x="' + (X(x1) + 6) + '" y="' + (Y(axeY) - 5) + '" font-size="13" font-family="Maths Automaths, serif" font-style="italic">' + (g.nomX || "x") + '</text>';
  s += '<text x="' + (X(axeX) + 5) + '" y="' + (Y(y1) - 4) + '" font-size="13" font-family="Maths Automaths, serif" font-style="italic">' + (g.nomY || "y") + '</text>';
  s += '</g>';
  // Courbes
  const couleurs = ["#1f4e79", "#d9480f", "#2b8a3e"];
  (g.courbes || []).forEach(function (c, i) {
    const f = M.interpolation(c.noeuds);
    const a = c.noeuds[0][0], b = c.noeuds[c.noeuds.length - 1][0];
    let d = "";
    for (let k = 0; k <= 240; k++) {
      const x = a + (b - a) * k / 240;
      d += (k ? "L" : "M") + X(x) + " " + Y(f(x));
    }
    const coul = c.couleur || couleurs[i];
    s += '<path d="' + d + '" fill="none" stroke="' + coul + '" stroke-width="2.4" clip-path="url(#' + id + ')"/>';
    // c.infinie : la courbe continue hors du cadre (pas de point aux extrémités)
    if (!c.infinie) s += '<circle cx="' + X(a) + '" cy="' + Y(c.noeuds[0][1]) + '" r="2.6" fill="' + coul + '"/>' +
         '<circle cx="' + X(b) + '" cy="' + Y(c.noeuds[c.noeuds.length - 1][1]) + '" r="2.6" fill="' + coul + '"/>';
    if (c.nom) {
      const pos = c.etiquette || [b, c.noeuds[c.noeuds.length - 1][1]];
      s += '<text x="' + (X(pos[0]) + 4) + '" y="' + (Y(pos[1]) - 6) + '" font-size="12" font-weight="700" fill="' + coul +
        '" font-family="system-ui, sans-serif">' + c.nom + '</text>';
    }
  });
  // Droites
  (g.droites || []).forEach(function (dr, i) {
    const coul = dr.couleur || couleurs[(g.courbes || []).length + i];
    s += '<line x1="' + X(x0) + '" y1="' + Y(dr.a * x0 + dr.b) + '" x2="' + X(x1) + '" y2="' + Y(dr.a * x1 + dr.b) +
      '" stroke="' + coul + '" stroke-width="2.4" clip-path="url(#' + id + ')"/>';
    if (dr.nom) {
      // étiquette près du bord droit, à l'intérieur du cadre
      let xe = x1 - 0.6 * px, ye = dr.a * xe + dr.b;
      if (ye > y1 - 0.4 * py || ye < y0 + 0.4 * py) { ye = ye > y1 ? y1 - 0.6 * py : y0 + 0.6 * py; xe = dr.a ? (ye - dr.b) / dr.a : xe; }
      s += '<text x="' + (X(xe) + 5) + '" y="' + (Y(ye) - 6) + '" font-size="12" font-weight="700" fill="' + coul +
        '" font-family="system-ui, sans-serif">' + dr.nom + '</text>';
    }
  });
  // Points (suites, repérage) ; p[2] = nom facultatif
  (g.points || []).forEach(function (p) {
    if (p[2]) s += '<text x="' + (X(p[0]) + 6) + '" y="' + (Y(p[1]) - 6) + '" font-size="13" font-weight="700" fill="#1f4e79" font-family="system-ui, sans-serif">' + p[2] + '</text>';
    s += '<g stroke="#1f4e79" stroke-width="2"><line x1="' + (X(p[0]) - 4) + '" y1="' + (Y(p[1]) - 4) + '" x2="' + (X(p[0]) + 4) +
      '" y2="' + (Y(p[1]) + 4) + '"/><line x1="' + (X(p[0]) - 4) + '" y1="' + (Y(p[1]) + 4) + '" x2="' + (X(p[0]) + 4) +
      '" y2="' + (Y(p[1]) - 4) + '"/></g>';
  });
  return s + '</svg>';
}

// Flèche d'un tableau de variations (dessinée : le caractère ↗ devient un emoji sur certains téléphones)
function flecheSVG(monte) {
  return '<svg viewBox="0 0 64 44" role="img" aria-label="' + (monte ? "croissante" : "décroissante") + '"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"' +
    (monte ? '' : ' transform="matrix(1 0 0 -1 0 44)"') + '><path d="M5 39L58 6"/><path d="M45.5 6.2L58 6L52 17"/></g></svg>';
}

// t = { type: "signes", x: [libellés], signes: ["+", "−", …], zeros: [bool par valeur de x], nom }
//   ou { type: "variations", x: [libellés], y: [nombres], nom }
function tableauHTML(t) {
  const n = t.x.length, cols = 2 * n - 1;
  let h = '<div class="tableau" style="grid-template-columns: ' + (t.type === "signes" ? "3.2em repeat(" + cols + ", 1fr)"
    : "2.4em " + t.x.map(function () { return "minmax(0, 1fr)"; }).join(" minmax(0, 1.7fr) ")) + '">';
  h += '<div class="tb-tete"><span class="vx">x</span></div>';
  for (let i = 0; i < n; i++) {
    h += '<div class="tb-x">' + t.x[i] + '</div>';
    if (i < n - 1) h += '<div class="tb-x"></div>';
  }
  if (t.type === "signes") {
    h += '<div class="tb-tete">' + italiqueX(t.nom || "f(x)") + '</div>';
    for (let i = 0; i < n; i++) {
      h += '<div class="tb-val' + (t.zeros[i] ? " tb-zero" : "") + '">' + (t.zeros[i] ? "<span>0</span>" : "") + '</div>';
      if (i < n - 1) h += '<div class="tb-signe">' + t.signes[i] + '</div>';
    }
  } else {
    h += '<div class="tb-tete tb-haute">' + (t.nom || "f") + '</div>';
    // t.fleches (facultatif) : "↗" ou "↘" pour chaque intervalle ; une valeur y vaut null aux bornes infinies
    const fleche = function (i) { return t.fleches ? t.fleches[i] : (t.y[i + 1] > t.y[i] ? "↗" : "↘"); };
    for (let i = 0; i < n; i++) {
      let haut;
      if (i < n - 1) haut = fleche(i) === "↘";
      else haut = fleche(i - 1) === "↗";
      h += '<div class="tb-var ' + (haut ? "haut" : "bas") + '">' + (t.y[i] === null ? "" : M.nombre(t.y[i])) + '</div>';
      if (i < n - 1) h += '<div class="tb-fleche">' + flecheSVG(fleche(i) === "↗") + '</div>';
    }
  }
  return h + '</div>';
}

