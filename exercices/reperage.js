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
  // Une longueur donnée dans un énoncé : 5, √20 ou 2√5 (forme simplifiée une fois sur deux quand elle existe :
  // le carré est alors moins visible, ou la racine est à simplifier avant d'additionner)
  const ecrDonnee = function (n) { const r = racine(n); return r[1] === 1 ? String(r[0]) : r[0] > 1 && Math.random() < 0.5 ? ecrRacine(n) : "√" + n; };
  // Une case « longueur » d'une réponse en étapes
  const longueur = function (nom, carre) {
    return { titre: nom, type: "longueur", carre: carre, reponse: Math.sqrt(carre), aide: "Reprends le calcul de " + nom + " : " + nom + "² = (différence des abscisses)² + (différence des ordonnées)².",
      erreurs: carre > 1 ? [[carre, carre + ", c'est " + nom + "². Il reste à prendre la racine carrée."]] : [] };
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
        <p class="piege"><strong>Piège</strong> : c'est une somme divisée par 2, pas une différence.</p>`,
      modele: {
        valeurs: {
          points: { role: "A et B", liste: ["coordonnées entières de −9 à 9", "variante 1 : sommes paires (milieu à coordonnées entières)"] }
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
            erreurs: [{ si: "demi-différence au lieu de demi-somme", message: "Le milieu se calcule avec la somme des coordonnées, divisée par 2." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let A, B;
        do { A = [entier(-9, 9), entier(-9, 9)]; B = [entier(-9, 9), entier(-9, 9)]; }
        while ((A[0] === B[0] && A[1] === B[1]) || (v === "entier" && ((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)) || (v === "decimal" && !((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)));
        const I = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), sol: co(I),
            calcul: "x<sub>I</sub> = " + F(nombre(A[0]) + " + " + R(B[0]), 2) + " = " + nombre(I[0]) + " et y<sub>I</sub> = " + F(nombre(A[1]) + " + " + R(B[1]), 2) + " = " + nombre(I[1]) },
          { type: "couple", reponse: I, erreurs: [[(B[0] - A[0]) / 2, (B[1] - A[1]) / 2]] });
      }
    },

    /* ---------- 3. Extrémité d'un segment ---------- */
    {
      id: "rep-extremite",
      titre: "Extrémité d'un segment",
      fiche: `
        <p>Si M est le milieu de [AB], ses coordonnées vérifient :</p>
        <div class="formule">x<sub>M</sub> = <span class="frac"><span>x<sub>A</sub> + x<sub>B</sub></span><span>2</span></span> &nbsp; et &nbsp; y<sub>M</sub> = <span class="frac"><span>y<sub>A</sub> + y<sub>B</sub></span><span>2</span></span></div>
        <p>Pour retrouver B, on écrit ces deux égalités avec les nombres connus, puis on résout chaque équation : on multiplie les deux membres par 2, puis on soustrait la coordonnée de A.</p>
        <div class="exemple"><strong>Exemple 1</strong> : A(1 ; 3) et M(4 ; 5).<br>
          <span class="frac"><span>1 + x<sub>B</sub></span><span>2</span></span> = 4, donc 1 + x<sub>B</sub> = 8, donc x<sub>B</sub> = 7.<br>
          <span class="frac"><span>3 + y<sub>B</sub></span><span>2</span></span> = 5, donc 3 + y<sub>B</sub> = 10, donc y<sub>B</sub> = 7.<br>
          B a pour coordonnées (7 ; 7).</div>
        <div class="exemple"><strong>Exemple 2</strong> : A(5 ; −1) et M(2 ; 3).<br>
          <span class="frac"><span>5 + x<sub>B</sub></span><span>2</span></span> = 2, donc 5 + x<sub>B</sub> = 4, donc x<sub>B</sub> = −1.<br>
          <span class="frac"><span>−1 + y<sub>B</sub></span><span>2</span></span> = 3, donc −1 + y<sub>B</sub> = 6, donc y<sub>B</sub> = 7.<br>
          B a pour coordonnées (−1 ; 7).</div>
        <div class="calcul"><strong>Vérifier sa réponse</strong><br>
          On calcule le milieu de [AB] avec le point B trouvé : on doit retrouver M.</div>`,
      modele: {
        valeurs: {
          points: { role: "A et M", liste: ["coordonnées entières de −6 à 6 pour A", "variante 1 : M à coordonnées entières", "variante 2 : M avec une coordonnée à 0,5 près"] }
        },
        calculs: ["x_B = 2x_M − x_A et y_B = 2y_M − y_A"],
        trous: { A: "A", M: "M", lignes: "la résolution des deux équations", sol: "les coordonnées de B" },
        enonces: ["Soit {A} et {M}. Le point M est le milieu du segment [AB]. Calculer les coordonnées du point B."],
        consigne: "Écris (x ; y).",
        reponse: "{sol}",
        corrige: "{lignes}B a pour coordonnées <strong>{sol}</strong>.",
        erreurs: [{ si: "milieu de [AM] calculé", message: "M est le milieu de [AB] : B est de l'autre côté de M. On résout (x<sub>A</sub> + x<sub>B</sub>) ÷ 2 = x<sub>M</sub>." },
                  { si: "2M + A au lieu de 2M − A", message: "Après avoir multiplié par 2, on soustrait la coordonnée de A (on ne l'ajoute pas)." },
                  { si: "M − A", message: "On multiplie d'abord par 2 : x<sub>A</sub> + x<sub>B</sub> = 2x<sub>M</sub>." }],
        variantes: [
          { nom: "Milieu à coordonnées entières", cle: "entier", poids: 3 },
          { nom: "Milieu à coordonnées décimales", cle: "decimal" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let A, B;
        do { A = [entier(-6, 6), entier(-6, 6)]; B = [entier(-7, 7), entier(-7, 7)]; }
        while ((A[0] === B[0] && A[1] === B[1]) || (v === "entier" && ((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)) || (v === "decimal" && !((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)));
        const Mi = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        const ligne = function (k, nom) {
          return F(nombre(A[k]) + " + " + nom, 2) + " = " + nombre(Mi[k]) + ", donc " + nombre(A[k]) + " + " + nom + " = " + nombre(2 * Mi[k]) + ", donc " + nom + " = " + nombre(B[k]) + ".<br>";
        };
        const errs = [[(A[0] + Mi[0]) / 2, (A[1] + Mi[1]) / 2], [2 * Mi[0] + A[0], 2 * Mi[1] + A[1]], [Mi[0] - A[0], Mi[1] - A[1]]];
        return fabriquer(t.V, opts, { A: pt("A", A), M: pt("M", Mi), sol: co(B), lignes: ligne(0, "x<sub>B</sub>") + ligne(1, "y<sub>B</sub>") },
          { type: "couple", reponse: B, erreurs: errs.map(function (e) { return e[0] === B[0] && e[1] === B[1] ? null : e; }) });
      }
    },

    /* ---------- 4. Quatrième sommet d'un parallélogramme ---------- */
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
    },

    /* ---------- 5. Distance ---------- */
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

    /* ---------- 6. Nature d'un triangle ---------- */
    {
      id: "rep-triangle",
      reinit: 1,   // refait en v0.12.2 : une longueur à calculer, puis la nature
      titre: "Nature d'un triangle",
      fiche: `
        <p>Pour trouver la nature d'un triangle ABC, on compare ses <strong>trois longueurs</strong> :</p>
        <p class="exemple">· deux longueurs égales : le triangle est <strong>isocèle</strong> ;<br>
          · le carré du plus grand côté égal à la somme des carrés des deux autres : le triangle est <strong>rectangle</strong> (réciproque du théorème de Pythagore) ;<br>
          · les deux à la fois : il est <strong>isocèle rectangle</strong> ; aucun des deux : il est <strong>quelconque</strong>.</p>
        <p>Ici, deux longueurs sont données : on calcule la troisième, on regarde si deux longueurs sont égales, puis on teste l'égalité de Pythagore avec les carrés des longueurs. Un dessin ne suffit pas pour conclure.</p>
        <div class="exemple"><strong>Exemple 1</strong> : A(0 ; 0), B(4 ; 2), C(−1 ; 2), avec AB = √20 et AC = √5.<br>
          BC² = (−1 − 4)² + (2 − 2)² = 25, donc BC = 5.<br>
          Les trois longueurs sont différentes.<br>
          Le plus grand côté est [BC] : BC² = 25 et AB² + AC² = 20 + 5 = 25.<br>
          ABC est rectangle en A.</div>
        <div class="exemple"><strong>Exemple 2</strong> : A(0 ; 0), B(5 ; 0), C(1 ; 5), avec AB = 5 et BC = √41.<br>
          AC² = (1 − 0)² + (5 − 0)² = 26, donc AC = √26.<br>
          Les trois longueurs sont différentes (5 = √25, et non √26).<br>
          Le plus grand côté est [BC] : BC² = 41 et AB² + AC² = 25 + 26 = 51.<br>
          ABC est quelconque, même s'il paraît isocèle sur un dessin.</div>`,
      modele: {
        valeurs: {
          triangles: { role: "les triangles", liste: ["coordonnées entières de −5 à 6", "les deux longueurs données sont différentes : seule la troisième permet de conclure", "variante 3 : presque isocèle (deux longueurs qui diffèrent de moins de 0,3) ou presque rectangle (écart de 1 ou 2 dans l'égalité de Pythagore)"] }
        },
        calculs: ["la longueur demandée (valeur exacte), puis comparaison des trois"],
        trous: { A: "A", B: "B", C: "C", donnees: "les deux longueurs données", n: "la longueur demandée", calcul: "son calcul", iso: "la phrase sur les longueurs égales", pyth: "le test de Pythagore", conclusion: "la conclusion", tout: "les réponses attendues" },
        enonces: ["Soit {A}, {B} et {C} dans un repère orthonormé. On sait que {donnees}. Calculer {n}, puis donner la nature du triangle ABC."],
        consigne: "Valeur exacte, avec la touche √ si besoin (√20 ou 2√5 : les deux sont acceptés).",
        reponse: "{tout}",
        corrige: "{calcul}{iso}<br>{pyth}<br>ABC est <strong>{conclusion}</strong>.",
        erreurs: [{ si: "bonne longueur, mauvaise nature", message: "Ta longueur est juste. {iso} {pyth}" }],
        variantes: [
          { nom: "Isocèle ou rectangle", cle: "simple", poids: 4 },
          { nom: "Isocèle rectangle ou quelconque", cle: "complet", poids: 2 },
          { nom: "Triangle trompeur (presque isocèle ou presque rectangle)", cle: "piege", poids: 2 },
          { nom: "Les trois longueurs sont données", cle: "trois", poids: 4,
            enonces: ["ABC est un triangle tel que {donnees}. Quelle est la nature du triangle ABC ?"],
            consigne: "Il faut simplifier ou comparer les racines, sans autre calcul de longueur.",
            reponse: "{conclusion}",
            corrige: "{simpl}{iso}<br>{pyth}<br>ABC est <strong>{conclusion}</strong>.",
            erreurs: [{ si: "mauvaise nature", message: "{iso} {pyth}" }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["isocèle", "rectangle", "isocèle rectangle", "quelconque"];
        const cible = v === "simple" ? choix(["isocèle", "rectangle"]) : v === "complet" ? choix(["isocèle rectangle", "quelconque"]) : v === "trois" ? choix(CH) : choix(["presque isocèle", "presque rectangle"]);
        for (;;) {
          const A = [entier(-4, 4), entier(-4, 4)];
          let u = [entier(-5, 5), entier(-5, 5)], w = [entier(-5, 5), entier(-5, 5)];
          if (cible === "isocèle rectangle") w = [-u[1], u[0]];
          else if (cible === "rectangle") { const k = choix([0.5, 2, 3, 1 / 3, 1.5]); w = [-u[1] * k, u[0] * k]; if (!Number.isInteger(w[0]) || !Number.isInteger(w[1])) continue; }
          else if (cible === "isocèle") w = choix([[u[1], u[0]], [-u[0], u[1]], [u[0], -u[1]], [-u[1], -u[0]]]);
          const pts = melanger([A, [A[0] + u[0], A[1] + u[1]], [A[0] + w[0], A[1] + w[1]]]);
          if (pts.some(function (p) { return p[0] < -5 || p[0] > 6 || p[1] < -5 || p[1] > 6; })) continue;
          if (u[0] * w[1] - u[1] * w[0] === 0) continue;   // alignés
          const P = pts[0], Q = pts[1], S = pts[2];
          const cotes = [{ n: "AB", c: d2(P, Q), face: "C", calc: detailD2("A", P, "B", Q) }, { n: "AC", c: d2(P, S), face: "B", calc: detailD2("A", P, "C", S) }, { n: "BC", c: d2(Q, S), face: "A", calc: detailD2("B", Q, "C", S) }];
          const l = cotes.slice().sort(function (x, y) { return x.c - y.c; });
          if (l[0].c < 4) continue;
          const egal = l[0].c === l[1].c ? [l[0], l[1]] : l[1].c === l[2].c ? [l[1], l[2]] : null;
          const ecart = l[0].c + l[1].c - l[2].c, rect = ecart === 0;
          const nature = egal && rect ? "isocèle rectangle" : egal ? "isocèle" : rect ? "rectangle" : "quelconque";
          const R0 = function (x) { return Math.sqrt(x.c); };
          if (cible === "presque isocèle") { if (egal || rect || l[0].c < 10 || Math.min(R0(l[1]) - R0(l[0]), R0(l[2]) - R0(l[1])) > 0.3) continue; }
          else if (cible === "presque rectangle") { if (rect || l[0].c < 8 || Math.abs(ecart) > 2) continue; }
          else if (nature !== cible) continue;
          // trois longueurs données : au moins une racine à simplifier (les deux longueurs égales sont écrites différemment)
          const simplifiable = function (x) { const k = racine(x.c); return k[0] > 1 && k[1] > 1; };
          if (v === "trois" && !(egal ? simplifiable(egal[0]) : cotes.some(simplifiable))) continue;
          // la longueur demandée : les deux longueurs données sont différentes (elles ne suffisent pas pour conclure)
          const possibles = cotes.filter(function (x) { const autres = cotes.filter(function (y) { return y !== x; }); return autres[0].c !== autres[1].c; });
          const dem = choix(possibles), donnees = cotes.filter(function (x) { return x !== dem; });
          const commun = function (x, y) { return ["A", "B", "C"].find(function (s) { return x.n.indexOf(s) >= 0 && y.n.indexOf(s) >= 0; }); };
          const gd = l[2], pt2 = [l[0], l[1]].sort(function (x, y) { return x.n < y.n ? -1 : 1; });
          const iso = egal ? egal.map(function (x) { return x.n; }).sort().join(" = ") + " : deux longueurs sont égales." : "Les trois longueurs sont différentes.";
          const somme = pt2[0].c + pt2[1].c;
          const pyth = (l[1].c === l[2].c ? "Un plus grand côté est [" : "Le plus grand côté est [") + gd.n + "] : " + gd.n + "² = " + gd.c + " et " + pt2[0].n + "² + " + pt2[1].n + "² = " + pt2[0].c + " + " + pt2[1].c + " = " + somme +
            (rect ? ". L'égalité de Pythagore est vérifiée." : ". Les deux résultats sont différents : le triangle n'est pas rectangle.");
          const sommet = rect ? gd.face : egal ? commun(egal[0], egal[1]) : "";
          const premier = melanger(CH.filter(function (c) { return c !== nature; }));
          if (v === "trois") {
            const brutes = egal ? [choix(egal)] : [];
            const ecr = function (x) { return egal && egal.indexOf(x) >= 0 ? (brutes[0] === x ? "√" + x.c : ecrRacine(x.c)) : simplifiable(x) && !egal ? ecrRacine(x.c) : ecrDonnee(x.c); };
            const D = cotes.map(function (x) { return x.n + "\u00a0=\u00a0" + ecr(x); });
            return fabriquer(Object.assign({}, t.V, { erreurs: premier.map(function () { return t.V.erreurs[0]; }) }), opts,
              { donnees: D[0] + ", " + D[1] + " et " + D[2], simpl: cotes.filter(simplifiable).map(function (x) { return x.n + " = √" + x.c + " = " + ecrRacine(x.c); }).join(" ; ") + ".<br>",
                iso: iso, pyth: pyth, conclusion: nature + (sommet ? " en " + sommet : "") },
              { type: "choix", choix: CH, reponse: nature, saisieAttendue: nature, erreurs: premier });
          }
          return fabriquer(Object.assign({}, t.V, { erreurs: premier.map(function () { return t.V.erreurs[0]; }) }), opts,
            { A: pt("A", P), B: pt("B", Q), C: pt("C", S), n: dem.n, donnees: donnees.map(function (x) { return x.n + "\u00a0=\u00a0" + ecrDonnee(x.c); }).join(" et "),
              calcul: dem.calc + ", donc " + dem.n + " = " + ecrLongueur(dem.c) + ".<br>", iso: iso, pyth: pyth, conclusion: nature + (sommet ? " en " + sommet : ""), tout: dem.n + " = " + ecrRacine(dem.c) + " ; " + nature },
            { type: "etapes", touches: ["√"], parties: [longueur(dem.n, dem.c)],
              titreChoix: "Le triangle ABC est…", choix: CH, reponse: nature, erreurs: premier,
              saisieAttendue: ecrRacine(dem.c) + "|" + nature });
        }
      }
    },

    /* ---------- 7. Points alignés ---------- */
    {
      id: "rep-alignement",
      titre: "Points alignés",
      fiche: `
        <div class="formule">A, B et C sont alignés lorsque la plus grande des trois longueurs est égale à la somme des deux autres</div>
        <p>Par exemple, si AC est la plus grande longueur et AB + BC = AC, le point B est sur le segment [AC] : les trois points sont alignés. Sinon, ils forment un triangle.</p>
        <p>Ici, deux longueurs sont données : on calcule la troisième, on simplifie les racines pour pouvoir les additionner, puis on compare la plus grande à la somme des deux autres.</p>
        <div class="exemple"><strong>Exemple 1</strong> : A(−2 ; 3), B(0 ; 4), C(4 ; 6), avec AB = √5 et BC = √20.<br>
          AC² = (4 − (−2))² + (6 − 3)² = 36 + 9 = 45, donc AC = √45 = 3√5.<br>
          AB + BC = √5 + 2√5 = 3√5 = AC.<br>
          A, B et C sont alignés.</div>
        <div class="exemple"><strong>Exemple 2</strong> : A(0 ; 0), B(2 ; 1), C(1 ; 3), avec AB = √5 et BC = √5.<br>
          AC² = (1 − 0)² + (3 − 0)² = 10, donc AC = √10.<br>
          AB + BC = √5 + √5 = 2√5 = √20, et √20 ≠ √10.<br>
          A, B et C ne sont pas alignés.</div>`,
      modele: {
        valeurs: {
          points: { role: "A, B et C", liste: ["coordonnées entières de −6 à 7", "alignés : écarts multiples d'un même vecteur ; le point du milieu est pris au hasard parmi A, B et C", "non alignés : les deux plus petites longueurs s'écrivent avec la même racine (ou sont entières), pour que leur somme se calcule"] }
        },
        calculs: ["la longueur demandée, puis la somme des deux plus petites comparée à la plus grande"],
        trous: { A: "A", B: "B", C: "C", donnees: "les deux longueurs données", n: "la longueur demandée", calcul: "son calcul", comparaison: "la comparaison", rep: "« oui » ou « non »", conclusion: "la conclusion", tout: "les réponses attendues" },
        enonces: ["Soit {A}, {B} et {C} dans un repère orthonormé. On sait que {donnees}. Calculer {n}, puis dire si les points A, B et C sont alignés."],
        consigne: "Valeur exacte, avec la touche √ si besoin (√20 ou 2√5 : les deux sont acceptés).",
        reponse: "{tout}",
        corrige: "{calcul}{comparaison}<br>{conclusion}",
        erreurs: [{ si: "bonne longueur, mauvaise conclusion", message: "Ta longueur est juste. Compare la plus grande longueur à la somme des deux autres : {comparaison}" }],
        variantes: [
          { nom: "Points alignés", cle: "alignes", poids: 1 },
          { nom: "Points non alignés", cle: "non", poids: 1 },
          { nom: "Les trois longueurs sont données", cle: "trois", poids: 1,
            enonces: ["A, B et C sont trois points du plan tels que {donnees}. Sont-ils alignés ?"],
            consigne: "Simplifie les racines pour comparer les longueurs.",
            reponse: "{rep}",
            corrige: "{simpl}{comparaison}<br>{conclusion}",
            erreurs: [{ si: "mauvaise conclusion", message: "Simplifie les racines, puis compare la plus grande longueur à la somme des deux autres : {comparaison}" }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), trois = t.V.cle === "trois", oui = trois ? Math.random() < 0.5 : t.V.cle === "alignes";
        for (;;) {
          let P, Q, S;
          if (oui) {
            const d = choix([[1, 2], [2, 1], [1, -2], [2, -1], [1, 1], [1, -1], [1, 3], [3, 1], [3, 4], [4, 3], [1, 0], [0, 1]]);
            const k1 = entier(1, 3), k2 = entier(1, 3);
            const P0 = [entier(-6, 4), entier(-6, 4)];
            const pts = [P0, [P0[0] + k1 * d[0], P0[1] + k1 * d[1]], [P0[0] + (k1 + k2) * d[0], P0[1] + (k1 + k2) * d[1]]];
            if (pts.some(function (p) { return p[0] < -6 || p[0] > 7 || p[1] < -6 || p[1] > 7; })) continue;
            const m = melanger(pts); P = m[0]; Q = m[1]; S = m[2];
          } else {
            P = [entier(-5, 5), entier(-5, 5)]; Q = [entier(-5, 6), entier(-5, 6)]; S = [entier(-5, 6), entier(-5, 6)];
            if ((Q[0] - P[0]) * (S[1] - P[1]) === (Q[1] - P[1]) * (S[0] - P[0])) continue;
          }
          const cotes = [{ n: "AB", c: d2(P, Q), calc: detailD2("A", P, "B", Q) }, { n: "AC", c: d2(P, S), calc: detailD2("A", P, "C", S) }, { n: "BC", c: d2(Q, S), calc: detailD2("B", Q, "C", S) }];
          const l = cotes.slice().sort(function (x, y) { return x.c - y.c; });
          if (l[0].c < 2 || l[1].c === l[2].c) continue;
          const r0 = racine(l[0].c), r1 = racine(l[1].c), r2 = racine(l[2].c);
          if (r0[1] !== r1[1]) continue;                       // somme des deux petites calculable
          const sommeK = r0[0] + r1[0], m = r0[1];
          const egal = sommeK * sommeK * m === l[2].c;
          if (egal !== oui) continue;
          if (!oui && (Math.abs(sommeK * Math.sqrt(m) - Math.sqrt(l[2].c)) > 1.2 || l[2].c > 130)) continue;   // non alignés, mais presque
          if (trois && (m === 1 || !cotes.some(function (x) { return racine(x.c)[0] > 1; }))) continue;   // au moins une racine à simplifier
          const dem = choix(cotes), donnees = cotes.filter(function (x) { return x !== dem; });
          const kr = function (k) { return m === 1 ? String(k) : (k === 1 ? "" : k) + "√" + m; };
          const plusGrand = r2[1] === m ? kr(r2[0]) : ecrRacine(l[2].c);
          const sommeTexte = l[0].n + " + " + l[1].n + " = " + kr(r0[0]) + " + " + kr(r1[0]) + " = " + kr(sommeK) + (m === 1 ? "" : " = √" + sommeK * sommeK * m);
          const comparaison = "La plus grande longueur est " + l[2].n + " = " + (plusGrand === "√" + l[2].c || /^\d+$/.test(plusGrand) ? plusGrand : "√" + l[2].c + " = " + plusGrand) + ", et " + sommeTexte + (egal ? " : c'est la même longueur." : " : ce n'est pas la même longueur.");
          const rep = oui ? "oui" : "non";
          if (trois) {
            const D = cotes.map(function (x) { return x.n + "\u00a0=\u00a0√" + x.c; });
            return fabriquer(t.V, opts, { donnees: D[0] + ", " + D[1] + " et " + D[2], rep: rep, comparaison: comparaison,
                simpl: cotes.filter(function (x) { const k = racine(x.c); return k[0] > 1 && k[1] > 1; }).map(function (x) { return x.n + " = √" + x.c + " = " + ecrRacine(x.c); }).join(" ; ") + ".<br>",
                conclusion: egal ? "A, B et C <strong>sont alignés</strong>." : "A, B et C <strong>ne sont pas alignés</strong>." },
              { type: "choix", choix: ["oui", "non"], reponse: rep, saisieAttendue: rep, erreurs: [oui ? "non" : "oui"] });
          }
          return fabriquer(t.V, opts, { A: pt("A", P), B: pt("B", Q), C: pt("C", S), n: dem.n, donnees: donnees.map(function (x) { return x.n + "\u00a0=\u00a0" + ecrDonnee(x.c); }).join(" et "),
              calcul: dem.calc + ", donc " + dem.n + " = " + ecrLongueur(dem.c) + ".<br>", comparaison: comparaison, rep: rep,
              conclusion: egal ? "A, B et C <strong>sont alignés</strong>." : "A, B et C <strong>ne sont pas alignés</strong>.", tout: dem.n + " = " + ecrRacine(dem.c) + " ; " + rep },
            { type: "etapes", touches: ["√"], parties: [longueur(dem.n, dem.c)], titreChoix: "A, B et C sont-ils alignés ?", choix: ["oui", "non"], reponse: rep,
              erreurs: [oui ? "non" : "oui"], saisieAttendue: ecrRacine(dem.c) + "|" + rep });
        }
      }
    },

    /* ---------- 8. Point sur un cercle ---------- */
    {
      id: "rep-cercle",
      titre: "Point sur un cercle",
      fiche: `
        <div class="formule">P appartient au cercle de centre A et de rayon r lorsque AP = r</div>
        <p>On calcule la distance entre le centre et le point, puis on la compare au rayon. Pour comparer une racine à un nombre, on peut comparer les carrés : AP² et r².</p>
        <div class="exemple"><strong>Exemple 1</strong> : cercle de centre A(1 ; −2) et de rayon 5 ; point P(4 ; 2).<br>
          AP² = (4 − 1)² + (2 − (−2))² = 9 + 16 = 25, donc AP = 5.<br>
          AP = 5 est égal au rayon : P appartient au cercle.</div>
        <div class="exemple"><strong>Exemple 2</strong> : même cercle ; point S(−2 ; 3).<br>
          AS² = (−2 − 1)² + (3 − (−2))² = 9 + 25 = 34, donc AS = √34.<br>
          √34 ≠ 5 (car 5 = √25) : S n'appartient pas au cercle.</div>`,
      modele: {
        valeurs: {
          cercle: { role: "le cercle", liste: ["centre à coordonnées entières de −4 à 4", "variante 1 : rayon entier (2 à 5, 10)", "variante 2 : rayon √m (√5, √10, √13…)", "variante 3 : rayon k√m (2√5, 3√2, 2√10…)"] },
          point: { role: "le point P", liste: ["sur le cercle une fois sur deux", "sinon, AP² diffère de r² de 1 à 3 : un dessin ne permet pas de trancher"] }
        },
        calculs: ["AP, puis comparaison avec le rayon"],
        trous: { O: "le centre", r: "le rayon", P: "le point", calcul: "le calcul de AP", conclusion: "la conclusion", rep: "« oui » ou « non »", tout: "les réponses attendues" },
        enonces: ["On considère le cercle 𝒞 de centre {O} et de rayon {r}, dans un repère orthonormé. Calculer AP, puis dire si le point {P} appartient à 𝒞."],
        consigne: "Valeur exacte, avec la touche √ si besoin.",
        reponse: "{tout}",
        corrige: "{calcul}{conclusion}",
        erreurs: [{ si: "bonne distance, mauvaise conclusion", message: "Ta distance est juste. P appartient au cercle quand AP est égal au rayon {r}, et seulement dans ce cas." }],
        variantes: [
          { nom: "Rayon entier", cle: "entier", poids: 2 },
          { nom: "Rayon √m", cle: "racine", poids: 2 },
          { nom: "Rayon k√m (racine simplifiée)", cle: "simplifiee", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), oui = Math.random() < 0.5;
        for (;;) {
          const O = [entier(-4, 4), entier(-4, 4)];
          const r2 = t.V.cle === "entier" ? choix([4, 9, 16, 25, 25, 25, 100]) : t.V.cle === "racine" ? choix([5, 10, 13, 17, 26, 29, 34]) : choix([8, 18, 20, 32, 40, 45, 50, 52]);
          const cible = oui ? r2 : r2 + choix([-3, -2, -1, 1, 2, 3]);
          const vs = [];
          for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) if (a * a + b * b === cible) vs.push([a, b]);
          if (!vs.length || cible < 4) continue;
          const w = choix(vs), P = [O[0] + w[0], O[1] + w[1]];
          if (P.some(function (x) { return x < -9 || x > 9; })) continue;
          if (!oui && (w[0] === 0 || w[1] === 0) && Math.random() < 0.7) continue;   // éviter trop de cas lisibles sur un axe
          const rT = ecrRacine(r2), dT = ecrRacine(cible), rep = oui ? "oui" : "non";
          const conclusion = oui ? "AP = " + dT + " est égal au rayon" + (rT !== dT ? " (" + rT + " = " + dT + ")" : "") + " : P <strong>appartient</strong> au cercle 𝒞."
            : "AP = " + dT + " et le rayon vaut " + rT + " : AP² = " + cible + " et r² = " + r2 + " sont différents, donc P <strong>n'appartient pas</strong> au cercle 𝒞.";
          return fabriquer(t.V, opts, { O: pt("A", O), r: rT, P: pt("P", P), calcul: detailD2("A", O, "P", P) + ", donc AP = " + ecrLongueur(cible) + ".<br>", conclusion: conclusion, rep: rep, tout: "AP = " + dT + " ; " + rep },
            { type: "etapes", touches: ["√"], parties: [longueur("AP", cible)], titreChoix: "P appartient-il au cercle 𝒞 ?", choix: ["oui", "non"], reponse: rep,
              erreurs: [oui ? "non" : "oui"], saisieAttendue: dT + "|" + rep });
        }
      }
    },

    /* ---------- 9. Quadrilatères particuliers ---------- */
    {
      id: "rep-quadrilatere",
      reinit: 1,   // refait en v0.12.2 et v0.12.3 : nature à cocher, sans calcul
      titre: "Quadrilatères particuliers",
      fiche: `
        <p>Pour un quadrilatère ABCD, de diagonales [AC] et [BD] :</p>
        <p class="exemple">· les diagonales ont le <strong>même milieu</strong> : ABCD est un <strong>parallélogramme</strong> ;<br>
          · un parallélogramme dont les diagonales ont la <strong>même longueur</strong> (AC = BD) est un <strong>rectangle</strong> ;<br>
          · un parallélogramme dont deux <strong>côtés consécutifs</strong> ont la même longueur (AB = BC) est un <strong>losange</strong> ;<br>
          · un parallélogramme à la fois rectangle et losange est un <strong>carré</strong>.</p>
        <p>On vérifie d'abord les milieux : si les diagonales n'ont pas le même milieu, ABCD n'est aucun des quatre, quelles que soient les longueurs. Sinon, on compare AC et BD, puis AB et BC. Un rectangle, un losange et un carré sont aussi des parallélogrammes : on coche toutes les natures qui conviennent.</p>
        <div class="exemple"><strong>Exemple 1</strong> : le milieu de [AC] et celui de [BD] sont tous deux le point (2 ; 1) ; AC = BD = 5 ; AB = 3 et BC = 4.<br>
          Même milieu : ABCD est un parallélogramme.<br>
          AC = BD : c'est un rectangle.<br>
          AB ≠ BC : ce n'est pas un losange, donc pas un carré.<br>
          On coche « parallélogramme » et « rectangle ».</div>
        <div class="exemple"><strong>Exemple 2</strong> : le milieu de [AC] est (1 ; 3) et celui de [BD] est (1,5 ; 3) ; AB = BC = √10.<br>
          Les milieux sont différents : ABCD n'est pas un parallélogramme.<br>
          Ce n'est donc ni un rectangle, ni un losange, ni un carré, même si AB = BC.<br>
          On coche « aucun des quatre ».</div>`,
      modele: {
        valeurs: {
          quadrilatere: { role: "ABCD (ses sommets ne sont pas donnés)", liste: ["construit à partir de coordonnées entières", "variante « aucun » : un parallélogramme, un rectangle, un losange ou un carré dont un sommet a été déplacé d'un carreau ; certaines longueurs restent égales (piège)"] }
        },
        calculs: ["aucun : on compare les milieux et les longueurs données"],
        trous: { infos: "les informations données", lignes: "le raisonnement", rep: "la nature" },
        enonces: ["Dans un repère orthonormé, on considère un quadrilatère ABCD tel que {infos} Quelle est la nature de ABCD ?"],
        consigne: "Coche toutes les réponses qui conviennent, puis valide.",
        reponse: "{rep}",
        corrige: "{lignes}",
        erreurs: [
          { si: "pas un parallélogramme, autre réponse cochée", message: "Les diagonales n'ont pas le même milieu : ABCD n'est pas un parallélogramme, donc ni un rectangle, ni un losange, ni un carré." },
          { si: "« aucun » coché pour un parallélogramme", message: "Les diagonales ont le même milieu : ABCD est au moins un parallélogramme." },
          { si: "« parallélogramme » oublié", message: "Un rectangle, un losange ou un carré est aussi un parallélogramme : coche-le aussi." },
          { si: "« rectangle » oublié", message: "AC = BD : les diagonales du parallélogramme ont la même longueur, c'est un rectangle." },
          { si: "« rectangle » en trop", message: "AC ≠ BD : les diagonales n'ont pas la même longueur, ce n'est pas un rectangle." },
          { si: "« losange » oublié", message: "AB = BC : deux côtés consécutifs du parallélogramme ont la même longueur, c'est un losange." },
          { si: "« losange » en trop", message: "AB ≠ BC : deux côtés consécutifs n'ont pas la même longueur, ce n'est pas un losange." },
          { si: "« carré » oublié", message: "C'est à la fois un rectangle et un losange : c'est un carré." }
        ],
        variantes: [
          { nom: "Aucun des quatre (milieux différents)", cle: "aucun", poids: 2 },
          { nom: "Parallélogramme seulement", cle: "parallelogramme", poids: 2 },
          { nom: "Rectangle", cle: "rectangle", poids: 2 },
          { nom: "Losange", cle: "losange", poids: 2 },
          { nom: "Carré", cle: "carre", poids: 1 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["parallélogramme", "rectangle", "losange", "carré", "aucun des quatre"];
        const base = v === "aucun" ? choix(["parallelogramme", "rectangle", "losange", "carre"]) : v;
        for (;;) {
          const A = [entier(-4, 3), entier(-4, 3)], u = [entier(1, 5), entier(-3, 3)];
          let w;
          if (base === "carre") w = [-u[1], u[0]];
          else if (base === "rectangle") { const k = choix([0.5, 1.5, 2, 3]); w = [-u[1] * k, u[0] * k]; if (!Number.isInteger(w[0]) || !Number.isInteger(w[1])) continue; }
          else if (base === "losange") w = choix([[u[1], u[0]], [-u[0], Math.abs(u[1])], [u[1], -u[0]].map(function (x) { return -x; })]);
          else w = [entier(-4, 4), entier(1, 5)];
          if (Math.abs(u[0] * w[1] - u[1] * w[0]) < 4) continue;   // figure trop aplatie
          const B = [A[0] + u[0], A[1] + u[1]], C = [B[0] + w[0], B[1] + w[1]], D = [A[0] + w[0], A[1] + w[1]];
          if (v === "aucun") D[entier(0, 1)] += choix([1, -1]);
          const AB = d2(A, B), BC = d2(B, C), AC = d2(A, C), BD = d2(B, D);
          const rect = AC === BD, los = AB === BC;
          // la nature construite doit être exactement celle voulue
          if (base === "parallelogramme" && (rect || los)) continue;
          if (base === "rectangle" && los) continue;
          if (base === "losange" && rect) continue;
          if (v === "aucun" && !rect && !los && Math.random() < 0.6) continue;   // garder souvent un piège (longueurs égales)
          const m1 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], m2 = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2];
          const para = m1[0] === m2[0] && m1[1] === m2[1];
          const L = function (c) { return ecrRacine(c); };
          const infos = (para ? "les diagonales [AC] et [BD] ont toutes deux pour milieu le point " + co(m1)
            : "le milieu de [AC] est le point " + co(m1) + " et celui de [BD] est le point " + co(m2)) +
            ", AC\u00a0=\u00a0" + L(AC) + ", BD\u00a0=\u00a0" + L(BD) + ", AB\u00a0=\u00a0" + L(AB) + " et BC\u00a0=\u00a0" + L(BC) + ".";
          let rep, lignes;
          if (!para) {
            rep = ["aucun des quatre"];
            lignes = "Les milieux de [AC] et de [BD] sont différents : ABCD n'est pas un parallélogramme.<br>Ce n'est donc ni un rectangle, ni un losange, ni un carré" + (rect || los ? ", même si " + (rect ? "AC = BD" : "AB = BC") : "") + ".<br>Réponse : <strong>aucun des quatre</strong>.";
          } else {
            rep = ["parallélogramme"].concat(rect ? ["rectangle"] : [], los ? ["losange"] : [], rect && los ? ["carré"] : []);
            lignes = "Les diagonales ont le même milieu : ABCD est un parallélogramme.<br>" +
              (rect ? "AC = BD : ses diagonales ont la même longueur, c'est un rectangle." : "AC ≠ BD : ce n'est pas un rectangle.") + "<br>" +
              (los ? "AB = BC : deux côtés consécutifs ont la même longueur, c'est un losange." : "AB ≠ BC : ce n'est pas un losange.") + "<br>" +
              (rect && los ? "Rectangle et losange : c'est un carré.<br>" : "") + "Réponse : <strong>" + rep.join(", ") + "</strong>.";
          }
          const repTxt = rep.join("+");
          const err = !para ? ["-aucun des quatre"]
            : ["+aucun des quatre", "-parallélogramme", rect ? "-rectangle" : "+rectangle", los ? "-losange" : "+losange", rect && los ? "-carré" : "+carré"];
          // une liste de conditions, et les messages dans le même ordre (fabriquer prend les messages du modèle, dans l'ordre)
          const M_ = t.V.erreurs || this.modele.erreurs, msg = function (k) { return M_[k].message; };
          const pairs = !para ? [["-aucun des quatre", msg(0)]]
            : [["+aucun des quatre", msg(1)], ["-parallélogramme", msg(2)], rect ? ["-rectangle", msg(3)] : ["+rectangle", msg(4)], los ? ["-losange", msg(5)] : ["+losange", msg(6)]]
              .concat(rect && los ? [["-carré", msg(7)]] : [["+carré", "Un carré est à la fois un rectangle et un losange : ce n'est pas le cas ici."]]);
          const q = fabriquer(Object.assign({}, t.V, { erreurs: [] }), opts, { infos: infos, lignes: lignes, rep: rep.join(", ") },
            { type: "etapes", parties: [], choix: CH, multi: true, exclusif: "aucun des quatre", reponse: repTxt, saisieAttendue: repTxt });
          q.erreurs = pairs;
          return q;
        }
      }
    }
  ];
})();
