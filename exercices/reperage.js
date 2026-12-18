"use strict";

/* ============================================================
   BANQUE : REPÉRAGE DANS LE PLAN (repère orthonormé)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_REPERAGE = (function () {
  const { entier, choix, nombre, melanger } = M;
  const { tirerVariante, fabriquer, F, nz } = OUTILS;

  const pt = function (nom, p) { return nom + "(" + nombre(p[0]) + "\u00a0;\u00a0" + nombre(p[1]) + ")"; };   // espaces insécables
  const co = function (p) { return "(" + nombre(p[0]) + " ; " + nombre(p[1]) + ")"; };
  const R = function (n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); };
  const d2 = function (P, Q) { return Math.pow(Q[0] - P[0], 2) + Math.pow(Q[1] - P[1], 2); };
  const detailD2 = function (n1, P, n2, Q) {
    return n1 + n2 + "² = (" + nombre(Q[0]) + " − " + R(P[0]) + ")² + (" + nombre(Q[1]) + " − " + R(P[1]) + ")² = " + R(Q[0] - P[0]) + "² + " + R(Q[1] - P[1]) + "² = " + d2(P, Q);
  };
  // √n simplifié en k√m
  const racine = function (n) { let k = 1, m = n; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return [k, m]; };
  const ecrRacine = function (n) { const r = racine(n); return r[1] === 1 ? String(r[0]) : (r[0] === 1 ? "" : r[0]) + "√" + r[1]; };
  const exact = function (val, avecRacine) {
    return { type: "expression", lettres: [], forme: "racine", touches: ["√"], avecRacine: avecRacine, reponseFonction: function () { return val; } };
  };

  // √26, ou √20 = 2√5 quand la racine se simplifie, ou 5
  const ecrLongueur = function (n) { const r = racine(n); return r[1] === 1 ? "√" + n + " = " + r[0] : r[0] === 1 ? "√" + n : "√" + n + " = " + ecrRacine(n); };
  // Une case « longueur » d'une réponse en étapes
  const longueur = function (nom, carre) {
    return { titre: nom, type: "longueur", carre: carre, reponse: Math.sqrt(carre), aide: "Reprends le calcul de " + nom + " : " + nom + "² = (différence des abscisses)² + (différence des ordonnées)².",
      erreurs: [[carre, carre + ", c'est " + nom + "². Il reste à prendre la racine carrée."]] };
  };

  return [

    /* ---------- 1. Lire des coordonnées ---------- */
    {
      id: "rep-coordonnees",
      titre: "Lire les coordonnées d'un point",
      fiche: `
        <p>Les coordonnées d'un point s'écrivent (x ; y) :</p>
        <p class="exemple">· x, l'<strong>abscisse</strong>, se lit sur l'axe horizontal ;<br>
          · y, l'<strong>ordonnée</strong>, se lit sur l'axe vertical.</p>
        <p class="exemple"><strong>Exemple</strong> : un point situé 3 carreaux à droite de l'origine et 2 carreaux en dessous a pour coordonnées (3 ; −2).</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          (3;−2) : parenthèses, puis « ; » entre les deux nombres.</p>
        <p class="piege"><strong>Piège</strong> : on écrit toujours l'abscisse en premier.</p>`,
      modele: {
        valeurs: {
          points: { role: "les points A, B, C", liste: ["coordonnées entières de −4 à 4 (variante 1)", "coordonnées à 0,5 près (variante 2)"] }
        },
        calculs: ["lecture"],
        trous: { nom: "le point demandé", sol: "ses coordonnées" },
        enonces: ["Lire les coordonnées du point {nom} dans le repère ci-dessous."],
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        corrige: "On lit l'abscisse sur l'axe horizontal, puis l'ordonnée sur l'axe vertical : {nom}<strong>{sol}</strong>.",
        erreurs: [],
        variantes: [
          { nom: "Coordonnées entières", cle: "entiers", poids: 4 },
          { nom: "Coordonnées à 0,5 près", cle: "demis" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const pas = v === "demis" ? 0.5 : 1;
        const pts = [];
        while (pts.length < 3) {
          const p = [entier(-8, 8) * pas / (pas === 1 ? 2 : 1), entier(-8, 8) * pas / (pas === 1 ? 2 : 1)].map(function (x) { return pas === 1 ? Math.round(x) : x; });
          if (Math.abs(p[0]) > 4.5 || Math.abs(p[1]) > 4.5 || (p[0] === 0 && p[1] === 0) || p[0] === p[1]) continue;
          if (v === "demis" && pts.length === 0 && Number.isInteger(p[0]) && Number.isInteger(p[1])) continue;
          if (pts.some(function (q) { return q[0] === p[0] && q[1] === p[1]; })) continue;
          pts.push(p);
        }
        const noms = ["A", "B", "C"], i = v === "demis" ? 0 : entier(0, 2);
        const g = { x: [-5, 5], y: [-5, 5], points: pts.map(function (p, k) { return [p[0], p[1], noms[k]]; }) };
        return fabriquer(t.V, opts, { nom: noms[i], sol: co(pts[i]) }, { graphique: g, type: "couple", reponse: pts[i], erreurs: [] });
      }
    },

    /* ---------- 2. Milieu ---------- */
    {
      id: "rep-milieu",
      titre: "Coordonnées du milieu d'un segment",
      fiche: `
        <p>Le milieu I du segment [AB] a pour coordonnées :</p>
        <div class="formule">x<sub>I</sub> = <span class="frac"><span>x<sub>A</sub> + x<sub>B</sub></span><span>2</span></span> &nbsp; et &nbsp; y<sub>I</sub> = <span class="frac"><span>y<sub>A</sub> + y<sub>B</sub></span><span>2</span></span></div>
        <p class="exemple"><strong>Exemple</strong> : A(−1 ; 4) et B(5 ; 1) : I(<span class="frac"><span>−1 + 5</span><span>2</span></span> ; <span class="frac"><span>4 + 1</span><span>2</span></span>) = I(2 ; 2,5)</p>
        <p class="calcul"><strong>Symétrique</strong><br>
          Si I est le milieu de [AB], alors x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub> et y<sub>B</sub> = 2y<sub>I</sub> − y<sub>A</sub>.</p>
        <p class="piege"><strong>Piège</strong> : c'est une somme divisée par 2, pas une différence.</p>`,
      modele: {
        valeurs: {
          points: { role: "A et B", liste: ["coordonnées entières de −9 à 9", "variante 1 : sommes paires (milieu à coordonnées entières)", "variante 3 : on donne A et le milieu I, on cherche B"] }
        },
        calculs: ["moyenne des abscisses et des ordonnées"],
        trous: { A: "le point A", B: "le point B", I: "le milieu", calcul: "le calcul", sol: "les coordonnées cherchées" },
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        variantes: [
          { nom: "Milieu à coordonnées entières", cle: "entier", poids: 8,
            enonces: ["Soit {A} et {B}. Calculer les coordonnées du milieu I de [AB]."],
            corrige: "{calcul}, donc I<strong>{sol}</strong>.",
            erreurs: [{ si: "demi-différence au lieu de demi-somme", message: "Le milieu se calcule avec la somme des coordonnées, divisée par 2." }] },
          { nom: "Milieu à coordonnées décimales", cle: "decimal",
            enonces: ["Soit {A} et {B}. Calculer les coordonnées du milieu I de [AB]."],
            corrige: "{calcul}, donc I<strong>{sol}</strong>.",
            erreurs: [{ si: "demi-différence au lieu de demi-somme", message: "Le milieu se calcule avec la somme des coordonnées, divisée par 2." }] },
          { nom: "Retrouver une extrémité", cle: "symetrique",
            enonces: ["Soit {A} et {I}. I est le milieu de [AB] : calculer les coordonnées de B."],
            corrige: "x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub> et y<sub>B</sub> = 2y<sub>I</sub> − y<sub>A</sub> : {calcul}, donc B<strong>{sol}</strong>.",
            erreurs: [{ si: "milieu de [AI] calculé", message: "I est le milieu de [AB] : B est « de l'autre côté » de I, x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub>." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let A, B;
        do { A = [entier(-9, 9), entier(-9, 9)]; B = [entier(-9, 9), entier(-9, 9)]; }
        while ((A[0] === B[0] && A[1] === B[1]) || (v === "entier" && ((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)) || (v === "decimal" && !((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)));
        const I = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        if (v === "symetrique") {
          return fabriquer(t.V, opts, { A: pt("A", A), I: pt("I", I), sol: co(B),
              calcul: "x<sub>B</sub> = 2 × " + R(I[0]) + " − " + R(A[0]) + " = " + nombre(B[0]) + " et y<sub>B</sub> = 2 × " + R(I[1]) + " − " + R(A[1]) + " = " + nombre(B[1]) },
            { type: "couple", reponse: B, erreurs: [[(A[0] + I[0]) / 2, (A[1] + I[1]) / 2]] });
        }
        return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), sol: co(I),
            calcul: "x<sub>I</sub> = " + F(nombre(A[0]) + " + " + R(B[0]), 2) + " = " + nombre(I[0]) + " et y<sub>I</sub> = " + F(nombre(A[1]) + " + " + R(B[1]), 2) + " = " + nombre(I[1]) },
          { type: "couple", reponse: I, erreurs: [[(B[0] - A[0]) / 2, (B[1] - A[1]) / 2]] });
      }
    },

    /* ---------- 3. Distance ---------- */
    {
      id: "rep-distance",
      titre: "Distance entre deux points",
      fiche: `
        <p>Dans un repère orthonormé :</p>
        <div class="formule">AB = √((x<sub>B</sub> − x<sub>A</sub>)² + (y<sub>B</sub> − y<sub>A</sub>)²)</div>
        <p class="exemple"><strong>Exemple</strong> : A(1 ; 2) et B(4 ; 6) : AB = √(3² + 4²) = √25 = 5<br>
          A(−1 ; 0) et B(3 ; 2) : AB = √(4² + 2²) = √20 = 2√5</p>
        <p class="calcul"><strong>Astuce</strong><br>
          On calcule souvent AB² d'abord (sans racine), puis on prend la racine à la fin.</p>
        <p class="piege"><strong>Piège</strong> : √(16 + 4) n'est pas 4 + 2.</p>`,
      modele: {
        valeurs: {
          points: { role: "A et B", liste: ["coordonnées entières de −6 à 6", "variante 1 : AB² seulement", "variante 2 : écarts (3 ; 4), (6 ; 8), (5 ; 12)… : AB entier", "variante 3 : AB = k√m à simplifier"] }
        },
        calculs: ["AB² = Δx² + Δy², puis racine simplifiée"],
        trous: { A: "A", B: "B", detail: "le calcul de AB²", ab2: "AB²", r: "le résultat" },
        reponse: "{r}",
        variantes: [
          { nom: "Calculer AB²", cle: "carre", poids: 4,
            enonces: ["Soit {A} et {B}. Calculer AB²."],
            corrige: "{detail} : AB² = <strong>{r}</strong>.",
            erreurs: [{ si: "carrés oubliés", message: "Il faut élever chaque écart au carré." }] },
          { nom: "AB entier", cle: "entier", poids: 8,
            enonces: ["Soit {A} et {B}. Calculer la distance AB."],
            corrige: "{detail}, donc AB = √{ab2} = <strong>{r}</strong>.",
            erreurs: [{ si: "AB² au lieu de AB", message: "C'est AB². Il reste à prendre la racine carrée." }] },
          { nom: "AB = k√m", cle: "racine", poids: 3,
            enonces: ["Soit {A} et {B}. Calculer la distance AB (valeur exacte simplifiée)."],
            consigne: "Utilise la touche √.",
            corrige: "{detail}, donc AB = √{ab2} = <strong>{r}</strong>.",
            erreurs: [{ si: "AB² au lieu de AB", message: "C'est AB². Il reste à prendre la racine carrée." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let dx, dy;
        if (v === "entier") { const c = choix([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [0, 5], [6, 0]]); dx = c[0] * choix([1, -1]); dy = c[1] * choix([1, -1]); }
        else { do { dx = entier(-6, 6); dy = entier(-6, 6); } while (dx === 0 || dy === 0 || (v === "racine" && racine(dx * dx + dy * dy)[1] === 1)); }
        const A = [entier(-6, 6), entier(-6, 6)], B = [A[0] + dx, A[1] + dy], s = dx * dx + dy * dy;
        const base = { A: pt("A", A), B: pt("B", B), detail: detailD2("A", A, "B", B), ab2: String(s) };
        if (v === "carre") return fabriquer(t.V, opts, Object.assign(base, { r: String(s) }), { type: "nombre", reponse: s, erreurs: [Math.abs(dx) + Math.abs(dy)] });
        const val = Math.sqrt(s), ir = racine(s)[1] !== 1;
        const d = exact(val, ir);
        d.erreurs = [function () { return s; }];
        return fabriquer(t.V, opts, Object.assign(base, { r: ecrRacine(s) }), d);
      }
    },

    /* ---------- 4. Nature d'un triangle ---------- */
    {
      id: "rep-triangle",
      reinit: 1,   // refait en v0.12.2 : longueurs à calculer, puis nature
      titre: "Nature d'un triangle",
      fiche: `
        <p>On calcule les <strong>trois longueurs</strong>, puis on répond à deux questions :</p>
        <p class="exemple">· deux longueurs sont-elles égales ? Si oui, le triangle est <strong>isocèle</strong> ;<br>
          · le carré du plus grand côté est-il égal à la somme des carrés des deux autres ? Si oui, le triangle est <strong>rectangle</strong> (réciproque du théorème de Pythagore).</p>
        <p>Un dessin donne une idée, mais il ne prouve rien : seul le calcul permet de conclure.</p>
        <div class="exemple"><strong>Exemple 1</strong> : A(0 ; 0), B(4 ; 2), C(−1 ; 2)<br>
          AB = √(4² + 2²) = √20<br>
          AC = √((−1)² + 2²) = √5<br>
          BC = √((−5)² + 0²) = 5<br>
          Les trois longueurs sont différentes. Le plus grand côté est [BC] : BC² = 25 et AB² + AC² = 20 + 5 = 25.<br>
          ABC est rectangle en A.</div>
        <div class="exemple"><strong>Exemple 2</strong> : A(0 ; 0), B(5 ; 0), C(1 ; 5)<br>
          AB = 5<br>
          AC = √(1² + 5²) = √26<br>
          BC = √((−4)² + 5²) = √41<br>
          Les trois longueurs sont différentes (5 = √25, et non √26). BC² = 41 et AB² + AC² = 25 + 26 = 51.<br>
          ABC est quelconque, même s'il paraît isocèle sur un dessin.</div>`,
      modele: {
        valeurs: {
          triangles: { role: "les triangles", liste: ["coordonnées entières de −5 à 6", "variante 3 : presque isocèle (deux longueurs qui diffèrent de moins de 0,3) ou presque rectangle (écart de 1 ou 2 dans l'égalité de Pythagore)"] }
        },
        calculs: ["AB, AC, BC (valeurs exactes), puis comparaison"],
        trous: { A: "A", B: "B", C: "C", longueurs: "le calcul des trois longueurs", iso: "la phrase sur les longueurs égales", pyth: "le test de Pythagore", rep: "la nature", conclusion: "la conclusion", tout: "les réponses attendues" },
        enonces: ["Soit {A}, {B} et {C} dans un repère orthonormé. Calculer AB, AC et BC, puis donner la nature du triangle ABC."],
        consigne: "Valeurs exactes, avec la touche √ si besoin (√20 ou 2√5 : les deux sont acceptés).",
        reponse: "{tout}",
        corrige: "{longueurs}{iso}<br>{pyth}<br>ABC est <strong>{conclusion}</strong>.",
        erreurs: [{ si: "bonnes longueurs, mauvaise nature", message: "Tes longueurs sont justes. {iso} {pyth}" }],
        variantes: [
          { nom: "Isocèle ou rectangle", cle: "simple", poids: 4 },
          { nom: "Isocèle rectangle ou quelconque", cle: "complet", poids: 2 },
          { nom: "Triangle trompeur (presque isocèle ou presque rectangle)", cle: "piege", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["isocèle", "rectangle", "isocèle rectangle", "quelconque"];
        const cible = v === "simple" ? choix(["isocèle", "rectangle"]) : v === "complet" ? choix(["isocèle rectangle", "quelconque"]) : choix(["presque isocèle", "presque rectangle"]);
        for (;;) {
          const A = [entier(-4, 4), entier(-4, 4)];
          let u = [entier(-5, 5), entier(-5, 5)], w = [entier(-5, 5), entier(-5, 5)];
          if (cible === "isocèle rectangle") w = [-u[1], u[0]];
          else if (cible === "rectangle") { const k = choix([0.5, 2, 3, 1 / 3, 1.5]); w = [-u[1] * k, u[0] * k]; if (!Number.isInteger(w[0]) || !Number.isInteger(w[1])) continue; }
          else if (cible === "isocèle") w = choix([[u[1], u[0]], [-u[0], u[1]], [u[0], -u[1]], [-u[1], -u[0]]]);
          const pts = melanger([A, [A[0] + u[0], A[1] + u[1]], [A[0] + w[0], A[1] + w[1]]]);
          if (pts.some(function (p) { return p[0] < -5 || p[0] > 6 || p[1] < -5 || p[1] > 6; })) continue;
          const P = pts[0], Q = pts[1], S = pts[2];
          const cotes = [{ n: "AB", c: d2(P, Q), face: "C", calc: detailD2("A", P, "B", Q) }, { n: "AC", c: d2(P, S), face: "B", calc: detailD2("A", P, "C", S) }, { n: "BC", c: d2(Q, S), face: "A", calc: detailD2("B", Q, "C", S) }];
          if (u[0] * w[1] - u[1] * w[0] === 0) continue;   // alignés
          const l = cotes.slice().sort(function (x, y) { return x.c - y.c; });
          if (l[0].c < 4) continue;
          const egal = l[0].c === l[1].c ? [l[0], l[1]] : l[1].c === l[2].c ? [l[1], l[2]] : null;
          const ecart = l[0].c + l[1].c - l[2].c, rect = ecart === 0;
          const nature = egal && rect ? "isocèle rectangle" : egal ? "isocèle" : rect ? "rectangle" : "quelconque";
          const R0 = function (x) { return Math.sqrt(x.c); };
          if (cible === "presque isocèle") { if (egal || rect || l[0].c < 10 || Math.min(R0(l[1]) - R0(l[0]), R0(l[2]) - R0(l[1])) > 0.3) continue; }
          else if (cible === "presque rectangle") { if (rect || l[0].c < 8 || Math.abs(ecart) > 2) continue; }
          else if (nature !== cible) continue;
          const commun = function (x, y) { return ["A", "B", "C"].find(function (s) { return x.n.indexOf(s) >= 0 && y.n.indexOf(s) >= 0; }); };
          // au plus grand côté, les deux autres (rangés par nom)
          const gd = l[2], pt2 = [l[0], l[1]].sort(function (x, y) { return x.n < y.n ? -1 : 1; });
          const iso = egal ? egal.map(function (x) { return x.n; }).sort().join(" = ") + " : deux longueurs sont égales." : "Les trois longueurs sont différentes.";
          const somme = pt2[0].c + pt2[1].c;
          const pyth = (l[1].c === l[2].c ? "Un plus grand côté est [" : "Le plus grand côté est [") + gd.n + "] : " + gd.n + "² = " + gd.c + " et " + pt2[0].n + "² + " + pt2[1].n + "² = " + pt2[0].c + " + " + pt2[1].c + " = " + somme +
            (rect ? ". L'égalité de Pythagore est vérifiée." : ". Les deux résultats sont différents : le triangle n'est pas rectangle.");
          const sommet = rect ? gd.face : egal ? commun(egal[0], egal[1]) : "";
          const L = cotes.map(function (x) { return x.calc + ", donc " + x.n + " = " + ecrLongueur(x.c) + "<br>"; }).join("");
          const courts = cotes.map(function (x) { return x.n + " = " + ecrRacine(x.c); }).join(" ; ");
          const premier = melanger(CH.filter(function (c) { return c !== nature; }));
          return fabriquer(Object.assign({}, t.V, { erreurs: premier.map(function () { return t.V.erreurs[0]; }) }), opts,
            { A: pt("A", P), B: pt("B", Q), C: pt("C", S), longueurs: L, iso: iso, pyth: pyth, rep: nature, conclusion: nature + (sommet ? " en " + sommet : ""), tout: courts + " ; " + nature },
            { type: "etapes", touches: ["√"], parties: cotes.map(function (x) { return longueur(x.n, x.c); }),
              titreChoix: "Le triangle ABC est…", choix: CH, reponse: nature, erreurs: premier,
              saisieAttendue: cotes.map(function (x) { return ecrRacine(x.c); }).join("|") + "|" + nature });
        }
      }
    },

    /* ---------- 5. Parallélogramme, rectangle, losange ---------- */
    {
      id: "rep-quadrilatere",
      reinit: 1,   // refait en v0.12.2 : une question par figure, avec les calculs
      titre: "Parallélogramme, rectangle, losange",
      fiche: `
        <p class="exemple">· Les diagonales [AC] et [BD] ont le <strong>même milieu</strong> : ABCD est un <strong>parallélogramme</strong>.<br>
          · Un parallélogramme dont les <strong>diagonales ont la même longueur</strong> (AC = BD) est un <strong>rectangle</strong>.<br>
          · Un parallélogramme dont <strong>deux côtés consécutifs ont la même longueur</strong> (AB = BC) est un <strong>losange</strong>.</p>
        <p>On calcule les deux milieux ou les deux longueurs, puis on compare. Un dessin ne suffit pas pour conclure.</p>
        <div class="exemple"><strong>Exemple 1</strong> : A(0 ; 0), B(3 ; 1), C(4 ; 4), D(1 ; 3). ABCD est-il un parallélogramme ?<br>
          Milieu de [AC] : (2 ; 2).<br>
          Milieu de [BD] : (2 ; 2).<br>
          Les diagonales ont le même milieu : ABCD est un parallélogramme.</div>
        <div class="exemple"><strong>Exemple 2</strong> : le parallélogramme de l'exemple 1 est-il un losange ?<br>
          AB = √(3² + 1²) = √10<br>
          BC = √(1² + 3²) = √10<br>
          AB = BC : ABCD est un losange.</div>`,
      modele: {
        valeurs: {
          points: { role: "ABCD", liste: ["coordonnées entières de −6 à 7", "réponse « oui » une fois sur deux", "sinon, figure trompeuse : D déplacé d'un carreau, ou deux longueurs qui diffèrent de moins de 0,8"] }
        },
        calculs: ["deux milieux ou deux longueurs, puis comparaison"],
        trous: { A: "A", B: "B", C: "C", D: "D", calculs: "les calculs", conclusion: "la conclusion", tout: "les réponses attendues" },
        reponse: "{tout}",
        corrige: "{calculs}{conclusion}",
        variantes: [
          { nom: "Parallélogramme ou non (milieux)", cle: "parallelogramme", poids: 2,
            enonces: ["Soit {A}, {B}, {C} et {D}. Calculer les coordonnées des milieux de [AC] et de [BD], puis dire si ABCD est un parallélogramme."],
            consigne: "Écris chaque milieu sous la forme (x ; y).",
            erreurs: [{ si: "mauvaise conclusion", message: "Tes milieux sont justes. ABCD est un parallélogramme quand les deux milieux sont le même point, et seulement dans ce cas." }] },
          { nom: "Rectangle ou non (diagonales)", cle: "rectangle", poids: 2,
            enonces: ["ABCD est un parallélogramme, avec {A}, {B}, {C} et {D} dans un repère orthonormé. Calculer AC et BD, puis dire si ABCD est un rectangle."],
            consigne: "Valeurs exactes, avec la touche √ si besoin (√20 ou 2√5 : les deux sont acceptés).",
            erreurs: [{ si: "mauvaise conclusion", message: "Tes longueurs sont justes. Un parallélogramme est un rectangle quand ses diagonales ont la même longueur, et seulement dans ce cas." }] },
          { nom: "Losange ou non (côtés consécutifs)", cle: "losange", poids: 2,
            enonces: ["ABCD est un parallélogramme, avec {A}, {B}, {C} et {D} dans un repère orthonormé. Calculer AB et BC, puis dire si ABCD est un losange."],
            consigne: "Valeurs exactes, avec la touche √ si besoin (√20 ou 2√5 : les deux sont acceptés).",
            erreurs: [{ si: "mauvaise conclusion", message: "Tes longueurs sont justes. Un parallélogramme est un losange quand deux côtés consécutifs ont la même longueur, et seulement dans ce cas." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle, oui = Math.random() < 0.5;
        for (;;) {
          const A = [entier(-5, 4), entier(-5, 4)], u = [entier(1, 6), entier(-4, 4)];
          let w = [entier(-5, 5), entier(1, 6)];
          if (oui && v === "rectangle") { const k = choix([0.5, 1, 1.5, 2, 3]); w = [-u[1] * k, u[0] * k]; if (!Number.isInteger(w[0]) || !Number.isInteger(w[1])) continue; }
          if (oui && v === "losange") w = choix([[u[1], u[0]], [-u[1], u[0]], [-u[0], Math.abs(u[1])]]);
          const B = [A[0] + u[0], A[1] + u[1]], C = [B[0] + w[0], B[1] + w[1]], D = [A[0] + w[0], A[1] + w[1]];
          if (v === "parallelogramme" && !oui) D[entier(0, 1)] += choix([1, -1]);
          if ([A, B, C, D].some(function (p) { return p[0] < -6 || p[0] > 7 || p[1] < -6 || p[1] > 7; })) continue;
          if (Math.abs(u[0] * w[1] - u[1] * w[0]) < 5) continue;   // figure trop aplatie
          const pts = { A: pt("A", A), B: pt("B", B), C: pt("C", C), D: pt("D", D) }, rep = oui ? "oui" : "non";
          if (v === "parallelogramme") {
            const m1 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], m2 = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2];
            const calc = function (n, P, Q, m) { return "Milieu de [" + n + "] : (" + F(nombre(P[0]) + " + " + R(Q[0]), 2) + " ; " + F(nombre(P[1]) + " + " + R(Q[1]), 2) + ") = " + co(m) + "<br>"; };
            const partie = function (n, P, Q, m) {
              return { titre: "Milieu de [" + n + "]", type: "couple", reponse: m, aide: "Le milieu se calcule avec la demi-somme des abscisses et la demi-somme des ordonnées.",
                erreurs: [[[(Q[0] - P[0]) / 2, (Q[1] - P[1]) / 2], "Le milieu se calcule avec la somme des coordonnées, divisée par 2 (pas la différence)."],
                          [[m[1], m[0]], "Tu as inversé l'abscisse et l'ordonnée : on écrit (x ; y)."]].filter(function (e) { return e[0][0] !== m[0] || e[0][1] !== m[1]; }) };
            };
            return fabriquer(t.V, opts, Object.assign(pts, { calculs: calc("AC", A, C, m1) + calc("BD", B, D, m2),
                conclusion: oui ? "Les diagonales ont le même milieu : ABCD <strong>est un parallélogramme</strong>." : "Les diagonales n'ont pas le même milieu : ABCD <strong>n'est pas un parallélogramme</strong>.",
                tout: co(m1) + ", " + co(m2) + ", " + rep }),
              { type: "etapes", parties: [partie("AC", A, C, m1), partie("BD", B, D, m2)], titreChoix: "ABCD est-il un parallélogramme ?", choix: ["oui", "non"], reponse: rep,
                erreurs: [oui ? "non" : "oui"], saisieAttendue: m1.join(";") + "|" + m2.join(";") + "|" + rep });
          }
          const rect = v === "rectangle";
          const n1 = rect ? "AC" : "AB", n2 = rect ? "BD" : "BC", c1 = rect ? d2(A, C) : d2(A, B), c2 = rect ? d2(B, D) : d2(B, C);
          if ((c1 === c2) !== oui || (!oui && Math.abs(Math.sqrt(c1) - Math.sqrt(c2)) > 0.8) || c1 < 5) continue;
          const calc = (rect ? detailD2("A", A, "C", C) : detailD2("A", A, "B", B)) + ", donc " + n1 + " = " + ecrLongueur(c1) + "<br>" +
            (rect ? detailD2("B", B, "D", D) : detailD2("B", B, "C", C)) + ", donc " + n2 + " = " + ecrLongueur(c2) + "<br>";
          const fig = rect ? "un rectangle" : "un losange", quoi = rect ? "les diagonales " + (oui ? "ont" : "n'ont pas") + " la même longueur" : "deux côtés consécutifs " + (oui ? "ont" : "n'ont pas") + " la même longueur";
          return fabriquer(t.V, opts, Object.assign(pts, { calculs: calc,
              conclusion: n1 + (oui ? " = " : " ≠ ") + n2 + " : " + quoi + ", donc le parallélogramme ABCD <strong>" + (oui ? "est " : "n'est pas ") + fig + "</strong>.",
              tout: n1 + " = " + ecrRacine(c1) + " ; " + n2 + " = " + ecrRacine(c2) + " ; " + rep }),
            { type: "etapes", touches: ["√"], parties: [longueur(n1, c1), longueur(n2, c2)], titreChoix: "ABCD est-il " + fig + " ?", choix: ["oui", "non"], reponse: rep,
              erreurs: [oui ? "non" : "oui"], saisieAttendue: ecrRacine(c1) + "|" + ecrRacine(c2) + "|" + rep });
        }
      }
    },

    /* ---------- 6. Quatrième sommet d'un parallélogramme ---------- */
    {
      id: "rep-parallelogramme",
      titre: "Quatrième sommet d'un parallélogramme",
      fiche: `
        <p>ABCD est un parallélogramme si et seulement si ses diagonales [AC] et [BD] ont le <strong>même milieu</strong>.</p>
        <p>Pour trouver D, on écrit que le milieu de [BD] est celui de [AC] :</p>
        <div class="formule">x<sub>D</sub> = x<sub>A</sub> + x<sub>C</sub> − x<sub>B</sub> &nbsp; et &nbsp; y<sub>D</sub> = y<sub>A</sub> + y<sub>C</sub> − y<sub>B</sub></div>
        <p class="exemple"><strong>Exemple</strong> : A(1 ; 1), B(4 ; 2), C(5 ; 5) : D(1 + 5 − 4 ; 1 + 5 − 2) = D(2 ; 4)</p>
        <p class="piege"><strong>Piège</strong> : l'ordre des lettres compte : dans ABCD, A et C sont opposés (diagonale [AC]).</p>`,
      modele: {
        valeurs: {
          points: { role: "A, B, C", liste: ["coordonnées entières de −6 à 6, non alignés"] }
        },
        calculs: ["D = A + C − B (coordonnée par coordonnée)"],
        trous: { A: "A", B: "B", C: "C", calcul: "le calcul", sol: "les coordonnées de D" },
        enonces: ["Soit {A}, {B} et {C}. Calculer les coordonnées du point D tel que ABCD soit un parallélogramme."],
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        corrige: "Le milieu de [BD] doit être celui de [AC] : {calcul}, donc D<strong>{sol}</strong>.",
        erreurs: [{ si: "B + C − A (mauvais ordre)", message: "Dans ABCD, les sommets opposés sont A et C, puis B et D : D = A + C − B." },
                  { si: "A + B − C", message: "Dans ABCD, les sommets opposés sont A et C, puis B et D : D = A + C − B." }],
        variantes: [
          { nom: "ABCD", cle: "abcd", poids: 4 },
          { nom: "Avec des négatifs", cle: "negatifs" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const m = v === "negatifs" ? [-6, 6] : [0, 7];
        let A, B, C;
        do { A = [entier(m[0], m[1]), entier(m[0], m[1])]; B = [entier(m[0], m[1]), entier(m[0], m[1])]; C = [entier(m[0], m[1]), entier(m[0], m[1])]; }
        while ((B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0]) || (v === "negatifs" && ![A, B, C].some(function (p) { return p[0] < 0 || p[1] < 0; })));
        const D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
        return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), C: pt("C", C), sol: co(D),
            calcul: "x<sub>D</sub> = " + nombre(A[0]) + " + " + R(C[0]) + " − " + R(B[0]) + " = " + nombre(D[0]) + " et y<sub>D</sub> = " + nombre(A[1]) + " + " + R(C[1]) + " − " + R(B[1]) + " = " + nombre(D[1]) },
          { type: "couple", reponse: D, erreurs: [[B[0] + C[0] - A[0], B[1] + C[1] - A[1]], [A[0] + B[0] - C[0], A[1] + B[1] - C[1]]] });
      }
    }
  ];
})();
