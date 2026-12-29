"use strict";

/* ============================================================
   BANQUE : SECOND DEGRÉ (1re technologique)
   Formes ax² + c et a(x − x₁)(x − x₂), sans discriminant
   ni formule du sommet (hors programme).
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SECOND_DEGRE_TECHNO = (function () {
  const { entier, choix, nombre, melanger } = M;
  const { tirerVariante, fabriquer, rel, poly, termes, fonctionPoly, affine, nz, INF, CF, SVG_CF, F, fracHTML,
          ensembleSigne, complement, SYMB, substitution, valeursTermes, evalPoly } = OUTILS;

  // Un facteur (x − r), ou x si r = 0
  function facteur(r) { return r === 0 ? "x" : "(" + affine(1, -r) + ")"; }
  function coefDevant(a) { return a === 1 ? "" : a === -1 ? "−" : nombre(a); }
  // a(x − r1)(x − r2), a(x − r)² si les deux racines sont égales
  function fact(a, r1, r2) {
    return coefDevant(a) + (r1 === r2 ? facteur(r1) + "²" : r2 === 0 ? facteur(r2) + facteur(r1) : facteur(r1) + facteur(r2));
  }
  // coefficients [c, b, a] de a(x − r1)(x − r2)
  function depuisRacines(a, r1, r2) { return [a * r1 * r2, -a * (r1 + r2), a]; }
  function txt(x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); }
  function deuxRacines(m) { let r1, r2; do { r1 = nz(-m, m); r2 = nz(-m, m); } while (r1 === r2); return [r1, r2]; }

  // Petite parabole pour une fiche (repère de −5 à 5), avec des points mis en valeur
  function miniParabole(co, points, legende) {
    const X = function (x) { return 48 + x * 9.2; }, Y = function (y) { return 48 - y * 9.2; };
    let d = "";
    for (let k = -50; k <= 50; k++) { const x = k / 10, y = evalPoly(co, x); if (Math.abs(y) <= 5.2) d += (d ? " L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1); }
    const pts = (points || []).map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.6" fill="#c0392b"/>'; }).join("");
    return '<figure><svg viewBox="0 0 96 96" aria-hidden="true"><rect x="0" y="0" width="96" height="96" fill="#fff" stroke="#d5dbe3"/>' +
      '<line x1="2" y1="48" x2="94" y2="48" stroke="#6b7685"/><line x1="48" y1="2" x2="48" y2="94" stroke="#6b7685"/>' +
      '<path d="' + d + '" fill="none" stroke="#1f4e79" stroke-width="2.4"/>' + pts + '</svg>' + legende + '</figure>';
  }
  // valeur tapée au clavier : « -5/2 », « 3 »
  function saisieFraction(n, d) { const g = M.pgcd(Math.abs(n), Math.abs(d)) || 1; if (d < 0) { n = -n; d = -d; } n /= g; d /= g; return (n < 0 ? "-" : "") + Math.abs(n) + (d === 1 ? "" : "/" + d); }

  return [

    /* ---------- 0. Identifier a, b et c ---------- */
    {
      id: "sdt-coefficients",
      titre: "Identifier a, b et c",
      fiche: `
        <p>Une fonction polynôme de degré 2 s'écrit f(x) = <strong>ax² + bx + c</strong>, avec a ≠ 0. Les nombres a, b et c sont ses <strong>coefficients</strong>.</p>
        <div class="formule">a devant x² · b devant x · c le nombre seul</div>
        <p>On range d'abord les termes dans l'ordre x², puis x, puis le nombre seul. Chaque coefficient se lit <strong>avec son signe</strong>. Un terme absent a pour coefficient 0. Si f(x) est factorisée, on la développe d'abord.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 4 − x² + 3x<br>
          On range les termes : f(x) = −x² + 3x + 4.<br>
          a = −1, b = 3 et c = 4.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = x(x − 5)<br>
          On développe : f(x) = x² − 5x.<br>
          Il n'y a pas de nombre seul : a = 1, b = −5 et c = 0.</div>`,
      modele: {
        valeurs: {
          coefs: { role: "a, b et c", liste: ["a parmi −3, −2, −1, 1, 2, 3, 4, 5", "b et c de −9 à 9, non nuls (sauf variante « terme absent »)"] }
        },
        calculs: ["lecture des coefficients, après avoir rangé ou développé"],
        trous: { f: "l'expression de f", range: "la ligne où les termes sont rangés ou développés", a: "a", b: "b", c: "c" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Donner les coefficients a, b et c de f(x) = ax² + bx + c."],
        consigne: "Remplis les trois cases (un coefficient peut être 0, négatif ou une fraction).",
        reponse: "a = {a} ; b = {b} ; c = {c}",
        corrige: "{range}Donc a = <strong>{a}</strong>, b = <strong>{b}</strong> et c = <strong>{c}</strong>.",
        variantes: [
          { nom: "ax² + bx + c", cle: "standard", poids: 2 },
          { nom: "Termes dans le désordre", cle: "desordre", poids: 3 },
          { nom: "Un terme absent (b = 0 ou c = 0)", cle: "absent", poids: 3 },
          { nom: "Coefficient fractionnaire (x²/2)", cle: "fraction" },
          { nom: "Forme factorisée à développer", cle: "factorisee", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a = choix([-3, -2, -1, 1, 2, 3, 4, 5]), b = nz(-9, 9), c = nz(-9, 9), f, range = "", aT, aS;
        if (v === "standard") f = poly([c, b, a]);
        else if (v === "desordre") {
          f = choix([termes([[c, 0], [b, 1], [a, 2]]), termes([[b, 1], [a, 2], [c, 0]]), termes([[c, 0], [a, 2], [b, 1]])]);
          range = "On range les termes : f(x) = " + poly([c, b, a]) + ".<br>";
        } else if (v === "absent") {
          if (Math.random() < 0.5) { b = 0; f = choix([termes([[c, 0], [a, 2]]), poly([c, 0, a])]); range = "Il n'y a pas de terme en x" + (f.indexOf("x²") > 1 ? " ; on range les termes : f(x) = " + poly([c, 0, a]) : "") + ".<br>"; }
          else { c = 0; f = choix([termes([[b, 1], [a, 2]]), poly([0, b, a])]); range = "Il n'y a pas de nombre seul" + (f.indexOf("x²") > 1 ? " ; on range les termes : f(x) = " + poly([0, b, a]) : "") + ".<br>"; }
        } else if (v === "fraction") {
          const k = choix([2, 3, 4]), s = choix([1, -1]);
          aT = (s < 0 ? "−" : "") + F(1, k); aS = (s < 0 ? "-" : "") + "1/" + k;
          f = '<span class="nowrap">' + (s < 0 ? "−" : "") + F("x²", k) + (b < 0 ? " − " : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "x" + (c < 0 ? " − " : " + ") + Math.abs(c) + '</span>';
          range = (s < 0 ? "−" : "") + F("x²", k) + " = " + aT + " x² : le coefficient de x² est une fraction.<br>";
          a = s / k;
        } else {
          // x(x + k) ou (x − p)(x − q)
          if (Math.random() < 0.4) { const k = nz(-9, 9); a = 1; b = k; c = 0; f = "x(" + affine(1, k) + ")"; }
          else { let p, q; do { p = nz(-6, 6); q = nz(-6, 6); } while (p === q || p + q === 0); a = 1; b = -(p + q); c = p * q; f = "(" + affine(1, -p) + ")(" + affine(1, -q) + ")"; }
          range = "On développe : f(x) = " + poly([c, b, a]) + (c === 0 ? " (pas de nombre seul)" : "") + ".<br>";
        }
        const ecr = function (n) { return nombre(n); };
        const parties = [
          { titre: "a", type: "nombre", reponse: a, erreurs: [[-a, "Le coefficient a se lit avec son signe."]], aide: "a est le nombre devant x²." },
          { titre: "b", type: "nombre", reponse: b, erreurs: b ? [[-b, "Le coefficient b se lit avec son signe."]] : [[1, "Il n'y a pas de terme en x : b = 0."]], aide: "b est le nombre devant x (0 s'il n'y a pas de terme en x)." },
          { titre: "c", type: "nombre", reponse: c, erreurs: c ? [[-c, "Le coefficient c se lit avec son signe."]] : [[1, "Il n'y a pas de nombre seul : c = 0."]], aide: "c est le nombre seul, sans x (0 s'il n'y en a pas)." }
        ];
        parties.forEach(function (p) { p.erreurs = p.erreurs.filter(function (e) { return !M.proche(e[0], p.reponse); }); });
        return fabriquer(t.V, opts, { f: f, range: range, a: aT || ecr(a), b: ecr(b), c: ecr(c) },
          { type: "etapes", parties: parties, choix: [], touches: v === "fraction" ? ["/"] : [], saisieAttendue: (aS || String(a)) + "|" + b + "|" + c });
      }
    },

    /* ---------- 1. Racines d'une forme factorisée ---------- */
    {
      id: "sdt-racines",
      titre: "Racines d'une forme factorisée",
      fiche: `
        <p>Les <strong>racines</strong> de f sont les solutions de l'équation f(x) = 0.</p>
        <div class="formule">a(x − x<sub>1</sub>)(x − x<sub>2</sub>) a pour racines x<sub>1</sub> et x<sub>2</sub></div>
        <p>Un produit est nul quand l'un de ses facteurs est nul : on cherche la valeur de x qui annule chaque parenthèse. Le nombre a n'est pas nul, il ne donne pas de racine.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 3(x − 2)(x + 5)<br>
          x − 2 = 0 donne x = 2.<br>
          x + 5 = 0 donne x = −5.<br>
          Les racines de f sont −5 et 2.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −2x(x − 4)<br>
          x = 0 est une première solution.<br>
          x − 4 = 0 donne x = 4.<br>
          Les racines de f sont 0 et 4.</div>`,
      modele: {
        valeurs: {
          racines: { role: "les racines", liste: ["entiers de −7 à 7, non nuls et différents (une racine nulle en variante 2, une racine double en variante 3)"] },
          a: { role: "le coefficient a", liste: ["1, 2, 3, 4, 5, −1, −2 ou −3"] }
        },
        calculs: ["lecture des racines dans chaque parenthèse"],
        trous: { f: "la forme factorisée", f1: "première parenthèse", f2: "seconde parenthèse", r1: "valeur qui annule la première", r2: "valeur qui annule la seconde", sol: "les racines" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer les racines de f.", "Résoudre l'équation {f} = 0."],
        consigne: "Donne toutes les valeurs, séparées par « ; ».",
        reponse: "{sol}",
        variantes: [
          { nom: "a(x − x₁)(x − x₂)", cle: "deux", poids: 5,
            corrige: "Un produit est nul quand l'un de ses facteurs est nul.<br>{f1} = 0 donne x = {r1}.<br>{f2} = 0 donne x = {r2}.<br>Les racines sont <strong>{sol}</strong>.",
            erreurs: [{ si: "les opposés des racines", message: "Attention au signe : {f1} = 0 donne x = {r1}, et non son opposé." },
                      { si: "a compté comme racine", message: "Le coefficient a n'est pas une racine : il ne s'annule jamais." }] },
          { nom: "ax(x − x₁)", cle: "zero",
            corrige: "Un produit est nul quand l'un de ses facteurs est nul.<br>Le facteur x s'annule en 0.<br>{f1} = 0 donne x = {r1}.<br>Les racines sont <strong>{sol}</strong>.",
            erreurs: [{ si: "0 oublié", message: "Le facteur x s'annule aussi : 0 est une racine." },
                      { si: "l'opposé de la racine non nulle", message: "Attention au signe : {f1} = 0 donne x = {r1}, et non son opposé." }] },
          { nom: "a(x − x₁)²", cle: "double",
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer la ou les racines de f.", "Résoudre l'équation {f} = 0."],
            corrige: "Un carré est nul quand le nombre mis au carré est nul.<br>{f1} = 0 donne x = {r1}.<br>Il y a une seule racine : <strong>{sol}</strong>.",
            erreurs: [{ si: "l'opposé", message: "Attention au signe : {f1} = 0 donne x = {r1}, et non son opposé." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = choix([1, 2, 3, 4, 5, -1, -2, -3]);
        if (v === "double") {
          const r = nz(-7, 7);
          return fabriquer(t.V, opts, { f: fact(a, r, r), f1: affine(1, -r), r1: nombre(r), sol: nombre(r) },
            { type: "solutions", reponse: [r], erreurs: [[-r]] });
        }
        if (v === "zero") {
          const r = nz(-7, 7);
          return fabriquer(t.V, opts, { f: fact(a, r, 0), f1: affine(1, -r), r1: nombre(r), sol: [0, r].sort(function (x, y) { return x - y; }).map(nombre).join(" ; ") },
            { type: "solutions", reponse: [0, r], erreurs: [[r], [0, -r]] });
        }
        const R = deuxRacines(7), r1 = R[0], r2 = R[1];
        return fabriquer(t.V, opts, { f: fact(a, r1, r2), f1: affine(1, -r1), f2: affine(1, -r2), r1: nombre(r1), r2: nombre(r2),
            sol: [r1, r2].sort(function (x, y) { return x - y; }).map(nombre).join(" ; ") },
          { type: "solutions", reponse: [r1, r2], erreurs: [[-r1, -r2], a !== 1 ? [a, r1, r2] : null] });
      }
    },

    /* ---------- 2. Forme factorisée → forme développée ---------- */
    {
      id: "sdt-developper",
      titre: "Passage à la forme développée",
      fiche: `
        <p>On développe d'abord le <strong>produit des deux parenthèses</strong> (double distributivité), on réduit, puis on multiplie <strong>tous les termes</strong> par a.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = (x − 2)(x + 5)<br>
          f(x) = x² + 5x − 2x − 10<br>
          f(x) = x² + 3x − 10</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −2(x − 1)(x − 3)<br>
          f(x) = −2(x² − 3x − x + 3)<br>
          f(x) = −2(x² − 4x + 3)<br>
          f(x) = −2x² + 8x − 6</div>
        <p class="calcul"><strong>Vérifier sa réponse</strong><br>
          On calcule f(0) avec les deux formes. Exemple 2 : −2 × (−1) × (−3) = −6, et la forme développée donne bien −6.</p>`,
      modele: {
        valeurs: {
          racines: { role: "les racines", liste: ["entiers de −6 à 6, non nuls et différents"] },
          a: { role: "le coefficient a", liste: ["1 (variante 1)", "2, 3, −1 ou −2 (variante 2)"] }
        },
        calculs: ["double distributivité, puis produit par a"],
        trous: { f: "la forme factorisée", etapes: "les lignes de calcul", res: "la forme développée", p: "produit des deux constantes" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Donner la forme développée et réduite de f(x)."],
        reponse: "{res}",
        corrige: "f(x) = {f}<br>{etapes}f(x) = <strong>{res}</strong>",
        variantes: [
          { nom: "a = 1", cle: "unitaire", poids: 2,
            erreurs: [{ si: "terme en x de signe contraire", message: "Vérifie les signes du terme en x : il vient de la somme de deux produits." },
                      { si: "terme en x oublié", message: "Il manque le terme en x : la double distributivité donne quatre produits." }] },
          { nom: "a ≠ 1", cle: "coefficient", poids: 3,
            erreurs: [{ si: "a oublié", message: "N'oublie pas de multiplier par le coefficient a." },
                      { si: "a multiplie seulement x²", message: "Le coefficient a multiplie tous les termes de la parenthèse." },
                      { si: "a distribué dans les deux parenthèses", message: "On ne multiplie par a qu'une seule fois, pas dans chaque parenthèse." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), un = t.V.cle === "unitaire";
        const a = un ? 1 : choix([2, 3, -1, -2]);
        let r1, r2; do { const R = deuxRacines(6); r1 = R[0]; r2 = R[1]; } while (un && r1 === -r2);
        const co = depuisRacines(a, r1, r2), s = depuisRacines(1, r1, r2);
        // x² − r2·x − r1·x + r1·r2
        const quatre = "x²" + [[-r2, "x"], [-r1, "x"], [r1 * r2, ""]].map(function (e) {
          const abs = Math.abs(e[0]); return (e[0] < 0 ? " − " : " + ") + (abs === 1 && e[1] ? "" : abs) + e[1]; }).join("");
        const etapes = un ? "f(x) = " + quatre + "<br>" : "f(x) = " + coefDevant(a) + "(" + quatre + ")<br>f(x) = " + coefDevant(a) + "(" + poly(s) + ")<br>";
        return fabriquer(t.V, opts, { f: fact(a, r1, r2), etapes: etapes, res: poly(co) }, {
          type: "expression", forme: "developpee", reponseFonction: fonctionPoly(co),
          erreurs: un ? [fonctionPoly([co[0], -co[1], 1]), fonctionPoly([co[0], 0, 1])]
            : [fonctionPoly(s), fonctionPoly([s[0], s[1], a]), fonctionPoly([a * a * s[0], a * a * s[1], a * a])]
        });
      }
    },

    /* ---------- 3. Vérifier une racine ---------- */
    {
      id: "sdt-verifier",
      titre: "Vérifier une racine",
      fiche: `
        <p>Un nombre r est une <strong>racine</strong> de f quand <strong>f(r) = 0</strong>.</p>
        <p>Pour le vérifier, on calcule l'image de r : on remplace x par r, entre parenthèses si r est négatif.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = x² − 5x + 6 ; 2 est-il une racine ?<br>
          f(2) = 2² − 5 × 2 + 6<br>
          f(2) = 4 − 10 + 6 = 0<br>
          f(2) = 0, donc 2 est une racine de f.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = 2x² + x − 3 ; −1 est-il une racine ?<br>
          f(−1) = 2 × (−1)² + (−1) − 3<br>
          f(−1) = 2 − 1 − 3 = −2<br>
          f(−1) ≠ 0, donc −1 n'est pas une racine de f.</div>`,
      modele: {
        valeurs: {
          f: { role: "f(x) = ax² + bx + c", liste: ["construite à partir de deux racines entières de −5 à 5, non nulles", "a = 1, parfois 2 ou −1"] },
          x0: { role: "le nombre testé", liste: ["variante 1 : une racine", "variante 2 : l'opposé d'une racine, ou une racine après avoir modifié c de 1 à 3"] }
        },
        calculs: ["f(x0) calculé directement"],
        trous: { f: "la forme développée", x0: "le nombre testé", x0Rel: "le même entre parenthèses s'il est négatif", x0c: "son carré", subst: "x remplacé par x0", valeurs: "les termes calculés", r: "f(x0)", conclusion: "la conclusion", rep: "les deux réponses" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Calculer f({x0}), puis dire si {x0} est une racine de f."],
        consigne: "Remplis la case, puis choisis oui ou non.",
        reponse: "{rep}",
        corrige: "f({x0}) = {subst}<br>f({x0}) = {valeurs} = <strong>{r}</strong><br>{conclusion}",
        erreurs: [{ si: "bon calcul mais mauvaise conclusion", message: "Ton calcul est juste. Un nombre est une racine de f quand son image est égale à 0, et seulement dans ce cas." }],
        variantes: [
          { nom: "Le nombre est une racine", cle: "oui", poids: 3 },
          { nom: "Le nombre n'est pas une racine", cle: "non", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), oui = t.V.cle === "oui";
        let a, co, x0, r;
        do {
          a = t.rares ? choix([2, -1]) : 1;
          const R = deuxRacines(t.rares ? 4 : 5);
          co = depuisRacines(a, R[0], R[1]); x0 = R[0];
          if (!oui) { if (Math.random() < 0.5) x0 = -x0; else co[0] += nz(-3, 3); }
          r = evalPoly(co, x0);
        } while (co[0] === 0 || co[1] === 0 || (!oui && r === 0) || Math.abs(r) > 60);
        const n = nombre(x0), faux = co[0] + co[1] * x0 - co[2] * x0 * x0;
        const erreurs = [];
        if (x0 < 0) {
          erreurs.push([faux, "Attention : (" + n + ")² = " + x0 * x0 + ". Le carré d'un nombre négatif est positif."]);
          erreurs.push([co[0] - co[1] * x0 + co[2] * x0 * x0, "Attention au signe du terme en x quand x est négatif."]);
        }
        return fabriquer(t.V, opts, { f: poly(co), x0: n, x0Rel: rel(x0), x0c: String(x0 * x0), subst: substitution(co, x0), valeurs: valeursTermes(co, x0), r: nombre(r),
            conclusion: r === 0 ? "f(" + n + ") = 0, donc " + n + " <strong>est une racine</strong> de f." : "f(" + n + ") ≠ 0, donc " + n + " <strong>n'est pas une racine</strong> de f.",
            rep: "f(" + n + ") = " + nombre(r) + " ; " + (r === 0 ? "oui" : "non") },
          { type: "etapes", parties: [{ titre: "f(" + n + ")", type: "nombre", reponse: r, erreurs: erreurs, aide: "Reprends le calcul de f(" + n + ") : le carré d'abord, puis les multiplications, puis les additions." }],
            titreChoix: n + " est-il une racine de f ?", choix: ["oui", "non"], reponse: r === 0 ? "oui" : "non",
            saisieAttendue: r + "|" + (r === 0 ? "oui" : "non"), erreurs: [r === 0 ? "non" : "oui"] });
      }
    },

    /* ---------- 4. Signe d'une forme factorisée ---------- */
    {
      id: "sdt-signe",
      titre: "Signe d'une forme factorisée",
      get fiche() {
        const tab = function (r1, r2, s) { return tableauHTML({ type: "signes", x: ["−∞", r1, r2, "+∞"], signes: s, zeros: [false, true, true, false] }); };
        return `
        <div class="formule">a(x − x<sub>1</sub>)(x − x<sub>2</sub>) est du signe de a à l'extérieur des racines, et du signe contraire entre les racines</div>
        <p>On cherche les deux racines (les valeurs qui annulent chaque parenthèse), on les range dans l'ordre croissant dans la ligne des x, puis on regarde le signe de a.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = (x − 4)(x + 1)<br>
          x − 4 = 0 donne x = 4 ; x + 1 = 0 donne x = −1.<br>
          Rangées dans l'ordre : −1 puis 4.<br>
          a = 1 est positif : f(x) est positif à l'extérieur des racines et négatif entre elles.` + tab("−1", "4", ["+", "−", "+"]) + `</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −2(x − 3)(x − 1)<br>
          Les racines sont 3 et 1, rangées dans l'ordre : 1 puis 3.<br>
          a = −2 est négatif : f(x) est négatif à l'extérieur des racines et positif entre elles.` + tab("1", "3", ["−", "+", "−"]) + `</div>
        <div class="calcul"><strong>Résoudre une inéquation avec le tableau</strong><br>
          −2(x − 3)(x − 1) ≤ 0 : on lit les intervalles où il y a « − », racines comprises. L'ensemble des solutions est ]−∞ ; 1] ∪ [3 ; +∞[.<br>
          &lt; ou &gt; : crochets ouverts aux racines · ≤ ou ≥ : crochets fermés · toujours ouverts du côté de ∞.</div>`;
      },
      modele: {
        valeurs: {
          racines: { role: "les racines", liste: ["entiers de −6 à 6, différents"] },
          a: { role: "le coefficient a", liste: ["1 (variantes « a = 1 »)", "2, 3, 5 (variantes « a positif »)", "−1, −2, −3 (variantes « a négatif »)"] },
          produit: { role: "variante produit : (ax + b)(cx + d)", liste: ["a et c parmi −3, −2, −1, 1, 2, 3", "b et d de −9 à 9 ; valeurs qui annulent différentes"] }
        },
        calculs: ["signe de a à l'extérieur des racines, signe contraire entre elles"],
        trous: { f: "la forme factorisée", lignes: "le calcul des racines", r1: "la plus petite racine", r2: "la plus grande", a: "a", signeA: "« positif » ou « négatif »", ext: "signe à l'extérieur", int: "signe entre les racines", signes: "les signes attendus" },
        enonces: ["Compléter le tableau de signes de f(x) = {f}."],
        reponse: "valeurs {r1} et {r2} ; signes {signes}",
        corrige: "{lignes}a = {a} est {signeA} : f(x) est {ext} à l'extérieur des racines et {int} entre elles.",
        variantes: [
          { nom: "Tableau à trous, a = 1", cle: "tab-unitaire", poids: 3,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape les deux racines dans l'ordre croissant, puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeurs {r1} et {r2} ; signes {signes}",
            corrige: "{lignes}a = {a} est {signeA} : f(x) est {ext} à l'extérieur des racines et {int} entre elles.", erreurs: [] },
          { nom: "Tableau à trous, a positif (a ≠ 1)", cle: "tab-positif", poids: 2,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape les deux racines dans l'ordre croissant, puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeurs {r1} et {r2} ; signes {signes}",
            corrige: "{lignes}a = {a} est {signeA} : f(x) est {ext} à l'extérieur des racines et {int} entre elles.", erreurs: [] },
          { nom: "Tableau à trous, a négatif", cle: "tab-negatif", poids: 2,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape les deux racines dans l'ordre croissant, puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeurs {r1} et {r2} ; signes {signes}",
            corrige: "{lignes}a = {a} est {signeA} : f(x) est {ext} à l'extérieur des racines et {int} entre elles.", erreurs: [] },
          { nom: "Tableau à trous, produit de deux facteurs affines", cle: "tab-produit", poids: 2,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape les deux valeurs qui annulent f(x), dans l'ordre croissant (une fraction si besoin), puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeurs {r1} et {r2} ; signes {signes}",
            corrige: "{lignes}", erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle.replace("tab-", "");
        const mot = function (x) { return x > 0 ? "positif" : "négatif"; }, sgn = function (w) { return w > 0 ? "+" : "−"; };
        const errs = function (r, autre, texte) {
          const e = [[autre, "Range les deux valeurs dans l'ordre croissant : la plus petite à gauche."]];
          if (!M.proche(-r, r) && !M.proche(-r, autre)) e.push([-r, "Attention au signe : " + texte + "."]);
          return e;
        };
        if (v === "produit") {
          // (ax + b)(cx + d), un facteur parfois écrit « d + cx »
          let a, b, c, d;
          do { a = choix([-3, -2, -1, 1, 2, 3]); b = entier(-9, 9); c = choix([-3, -2, -1, 1, 2, 3]); d = nz(-9, 9); }
          while (b * c === a * d || (Math.abs(a) === 1 && Math.abs(c) === 1 && Math.random() < 0.5));
          const z1 = -b / a, z2 = -d / c, f1 = affine(a, b), f2 = Math.random() < 0.3 ? termes([[d, 0], [c, 1]]) : affine(c, d);
          const r1 = Math.min(z1, z2), r2 = Math.max(z1, z2), s = Math.sign(a * c);
          const T = function (n, dd) { return fracHTML(n, dd); }, S = function (n, dd) { return saisieFraction(n, dd); };
          const zT1 = T(-b, a), zT2 = T(-d, c), petit = z1 < z2;
          const sg = [s, -s, s].map(sgn);
          // ligne par ligne : chaque facteur, puis le produit sur chaque intervalle
          const fs = [[f1, z1, Math.sign(a)], [f2, z2, Math.sign(c)]];
          const iv = ["]−∞ ; " + (petit ? zT1 : zT2) + "[", "]" + (petit ? zT1 : zT2) + " ; " + (petit ? zT2 : zT1) + "[", "]" + (petit ? zT2 : zT1) + " ; +∞["];
          const milieu = [r1 - 1, (r1 + r2) / 2, r2 + 1];
          let lignes = f1 + " = 0 donne x = " + zT1 + " ; " + f2 + " = 0 donne x = " + zT2 + ".<br>";
          lignes += "Chaque facteur a le signe de son coefficient de x après sa valeur d'annulation, le signe contraire avant.<br>";
          milieu.forEach(function (x, k) {
            const s1 = Math.sign(fs[0][2] * (x - fs[0][1])), s2 = Math.sign(fs[1][2] * (x - fs[1][1]));
            lignes += "Sur " + iv[k] + " : " + f1 + " est " + mot(s1) + ", " + f2 + " est " + mot(s2) + ", donc f(x) est " + mot(s1 * s2) + ".<br>";
          });
          const base = { f: "(" + f1 + ")(" + f2 + ")", lignes: lignes, r1: petit ? zT1 : zT2, r2: petit ? zT2 : zT1, signes: sg[0] + " 0 " + sg[1] + " 0 " + sg[2] };
          const tx = function (x) { return x === z1 ? zT1 : zT2; };
          return fabriquer(t.V, opts, base, {
            type: "etapes", touches: ["/"],
            parties: [{ titre: "", type: "nombre", reponse: r1, erreurs: errs(r1, r2, "chaque facteur s'annule en la solution de « facteur = 0 »"), aide: "Les valeurs à placer sont les solutions de " + f1 + " = 0 et de " + f2 + " = 0." },
                      { titre: "", type: "nombre", reponse: r2, erreurs: errs(r2, r1, "chaque facteur s'annule en la solution de « facteur = 0 »"), aide: "Les valeurs à placer sont les solutions de " + f1 + " = 0 et de " + f2 + " = 0." }],
            tableauTrous: { x: ["−∞", 0, 1, "+∞"], zeros: [false, true, true, false] }, signesAttendus: sg, erreurs: [],
            erreursSignes: [[sg.map(function (w) { return w === "+" ? "−" : "+"; }).join(""), "Les signes sont inversés : sur chaque intervalle, regarde le signe de chacun des deux facteurs, puis applique la règle des signes."]],
            aideSignes: "Sur chaque intervalle, cherche le signe de chaque facteur, puis celui du produit (règle des signes).",
            saisieAttendue: (petit ? S(-b, a) : S(-d, c)) + "|" + (petit ? S(-d, c) : S(-b, a)) + "|" + sg.join(""),
            tableauCorrige: { type: "signes", x: ["−∞", tx(r1), tx(r2), "+∞"], signes: sg, zeros: [false, true, true, false] }
          });
        }
        const a = v === "unitaire" ? 1 : v === "positif" ? choix([2, 3, 5]) : choix([-1, -2, -3]);
        let p, q; do { p = entier(-6, 6); q = entier(-6, 6); } while (p === q);
        const r1 = Math.min(p, q), r2 = Math.max(p, q), s = Math.sign(a);
        const ligne = function (r) { return r === 0 ? "x = 0 donne x = 0" : affine(1, -r) + " = 0 donne x = " + nombre(r); };
        const lignes = ligne(p) + " ; " + ligne(q) + ".<br>" + (p > q ? "Rangées dans l'ordre : " + nombre(r1) + " puis " + nombre(r2) + ".<br>" : "");
        const sg = [s, -s, s].map(sgn);
        const base = { f: fact(a, p, q), lignes: lignes, r1: nombre(r1), r2: nombre(r2), a: nombre(a), signeA: mot(s), ext: mot(s), int: mot(-s), signes: sg[0] + " 0 " + sg[1] + " 0 " + sg[2] };
        const err = function (r, autre) { return errs(r, autre, (r === 0 ? "x" : affine(1, -r)) + " s'annule en " + nombre(r)); };
        return fabriquer(t.V, opts, base, {
          type: "etapes", parties: [{ titre: "", type: "nombre", reponse: r1, erreurs: err(r1, r2), aide: "Les valeurs à placer sont les racines, qui annulent chaque parenthèse." },
                                    { titre: "", type: "nombre", reponse: r2, erreurs: err(r2, r1), aide: "Les valeurs à placer sont les racines, qui annulent chaque parenthèse." }],
          tableauTrous: { x: ["−∞", 0, 1, "+∞"], zeros: [false, true, true, false] }, signesAttendus: sg, erreurs: [],
          erreursSignes: [[sg.map(function (w) { return w === "+" ? "−" : "+"; }).join(""), "Les signes sont inversés : a = " + nombre(a) + " est " + mot(s) + ", donc f(x) est " + mot(s) + " à l'extérieur des racines."]],
          aideSignes: "f(x) a le signe de a à l'extérieur des racines (aux deux bouts), et le signe contraire entre elles.",
          saisieAttendue: r1 + "|" + r2 + "|" + sg.join(""),
          tableauCorrige: { type: "signes", x: ["−∞", nombre(r1), nombre(r2), "+∞"], signes: sg, zeros: [false, true, true, false] }
        });
      }
    },

    /* ---------- 4 bis. Associer un tableau de signes à une expression ---------- */
    {
      id: "sdt-associer-tableau",
      titre: "Associer un tableau de signes",
      fiche: `
        <p>Pour retrouver l'expression qui correspond à un tableau de signes, on contrôle deux choses :</p>
        <p class="exemple">· les <strong>valeurs où f(x) s'annule</strong> (les 0 du tableau) : ce sont les racines ;<br>
          · le <strong>signe aux deux bouts</strong> du tableau : c'est le signe de a (pour ax + b, c'est le signe à droite).</p>
        <div class="exemple"><strong>Exemple 1</strong> : le tableau s'annule en −4 et 2, avec + 0 − 0 +.<br>
          Les racines sont −4 et 2 : les parenthèses sont (x + 4) et (x − 2).<br>
          Les bouts sont « + » : a est positif.<br>
          L'expression est 5(x − 2)(x + 4), et pas −(x − 2)(x + 4) ni 5(x + 2)(x − 4).</div>
        <div class="exemple"><strong>Exemple 2</strong> : le tableau s'annule en 2, avec + 0 −.<br>
          La seule valeur d'annulation est 2 : c'est une expression ax + b, nulle en 2.<br>
          Elle est négative à droite : a est négatif.<br>
          L'expression est −2x + 4.</div>`,
      modele: {
        valeurs: {
          produit: { role: "variante 1", liste: ["a(x − x₁)(x − x₂), a parmi −3, −2, −1, 1, 2, 3, 5", "racines entières de −5 à 5, non opposées"] },
          affine: { role: "variante 2", liste: ["ax + b, a de −4 à 4, valeur d'annulation entière de −5 à 5, non nulle"] }
        },
        calculs: ["les trois autres expressions changent le signe de a, le signe des racines, ou les deux"],
        trous: { rep: "la bonne expression", zeros: "les valeurs où f(x) s'annule", bouts: "le signe aux bouts (ou à droite)", signeA: "« positif » ou « négatif »" },
        enonces: ["Voici le tableau de signes d'une fonction f définie sur ℝ. Parmi les expressions proposées, laquelle est f(x) ?"],
        reponse: "{rep}",
        variantes: [
          { nom: "Produit de deux facteurs", cle: "produit", poids: 2,
            corrige: "Le tableau s'annule en {zeros} : ce sont les racines.<br>Le signe aux deux bouts est « {bouts} » : a est {signeA}.<br>f(x) = <strong>{rep}</strong>",
            erreurs: [{ si: "mauvais signe de a", message: "Les bonnes racines, mais regarde le signe aux deux bouts du tableau : il donne le signe de a." },
                      { si: "racines opposées", message: "Le bon signe, mais vérifie les racines : x − p s'annule en p." },
                      { si: "les deux", message: "Regarde où f(x) s'annule (les racines), puis le signe aux deux bouts (le signe de a)." }] },
          { nom: "Expression ax + b", cle: "affine",
            corrige: "Le tableau s'annule seulement en {zeros} : c'est une expression ax + b, nulle en {zeros}.<br>Le signe à droite est « {bouts} » : a est {signeA}.<br>f(x) = <strong>{rep}</strong>",
            erreurs: [{ si: "mauvais signe de a", message: "La bonne valeur d'annulation, mais regarde le signe à droite : c'est le signe de a." },
                      { si: "valeur d'annulation opposée", message: "Vérifie la valeur d'annulation : résous ax + b = 0." },
                      { si: "les deux", message: "Regarde où f(x) s'annule, puis le signe à droite du tableau (signe de a)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let liste, tab, zeros, a;
        if (v === "produit") {
          let p, q; a = choix([-3, -2, -1, 1, 2, 3, 5]);
          do { p = nz(-5, 5); q = nz(-5, 5); } while (p >= q || p === -q);
          liste = [[a, p, q], [-a, p, q], [a, -p, -q], [-a, -p, -q]].map(function (e) { return fact(e[0], e[1], e[2]); });
          const s = Math.sign(a), sg = [s, -s, s].map(function (w) { return w > 0 ? "+" : "−"; });
          tab = { type: "signes", x: ["−∞", nombre(p), nombre(q), "+∞"], signes: sg, zeros: [false, true, true, false] };
          zeros = nombre(p) + " et " + nombre(q);
        } else {
          a = nz(-4, 4); const z = nz(-5, 5);
          liste = [affine(a, -a * z), affine(-a, a * z), affine(a, a * z), affine(-a, -a * z)];
          const sg = a > 0 ? ["−", "+"] : ["+", "−"];
          tab = { type: "signes", x: ["−∞", nombre(z), "+∞"], signes: sg, zeros: [false, true, false] };
          zeros = nombre(z);
        }
        return fabriquer(t.V, opts, { rep: liste[0], zeros: zeros, bouts: a > 0 ? "+" : "−", signeA: a > 0 ? "positif" : "négatif" },
          { tableau: tab, type: "choix", choix: melanger(liste), reponse: liste[0], saisieAttendue: liste[0], erreurs: liste.slice(1) });
      }
    },

    /* ---------- 5. Reconnaître une parabole ---------- */
    {
      id: "sdt-parabole",
      titre: "Reconnaître une parabole",
      get fiche() {
        return `
        <p>La courbe d'une fonction polynôme de degré 2 est une <strong>parabole</strong>. Trois informations se lisent sur elle.</p>
        <p><strong>1. Le signe de a donne le sens de la parabole.</strong> Si a &gt; 0, elle est tournée vers le haut ; si a &lt; 0, vers le bas. C'est vrai pour toutes les écritures de f(x).</p>
        <div class="mini-courbes">` + miniParabole([-2, 0, 1], [], "a &gt; 0") + miniParabole([2, 0, -1], [], "a &lt; 0") + `</div>
        <p><strong>2. Le nombre c donne l'intersection avec l'axe des ordonnées.</strong> Pour f(x) = ax² + bx + c, on a f(0) = c : la parabole coupe l'axe des ordonnées au point (0 ; c). Pour f(x) = ax² + c, ce point est aussi le sommet.</p>
        <div class="mini-courbes">` + miniParabole([-3, -2, 1], [[0, -3]], "x² − 2x − 3") + miniParabole([2, 0, -1], [[0, 2]], "−x² + 2") + `</div>
        <p><strong>3. Les racines donnent les intersections avec l'axe des abscisses.</strong> Pour f(x) = a(x − x<sub>1</sub>)(x − x<sub>2</sub>), la parabole coupe l'axe des abscisses en x<sub>1</sub> et en x<sub>2</sub>. C'est l'information utile pour une forme factorisée.</p>
        <div class="mini-courbes">` + miniParabole([-3, -2, 1], [[-1, 0], [3, 0]], "(x + 1)(x − 3)") + `</div>
        <div class="calcul"><strong>Stratégie</strong><br>
          On regarde d'abord le sens de la parabole (signe de a). Puis : avec une forme développée, le point d'intersection avec l'axe des ordonnées (c) ; avec une forme factorisée, les points d'intersection avec l'axe des abscisses (les racines).</div>
        <div class="exemple"><strong>Exemple 1</strong> : la parabole est tournée vers le bas et coupe l'axe des ordonnées au point (0 ; 3). On hésite entre x² + 3, −x² + 3, x² − 3 et −x² − 3.<br>
          Tournée vers le bas : a est négatif.<br>
          Elle coupe l'axe des ordonnées en (0 ; 3) : c = 3.<br>
          Donc f(x) = −x² + 3.</div>
        <div class="exemple"><strong>Exemple 2</strong> : la parabole est tournée vers le haut et coupe l'axe des abscisses en −1 et 3. On hésite entre (x + 1)(x − 3), (x − 1)(x + 3), −(x + 1)(x − 3) et −(x − 1)(x + 3).<br>
          Tournée vers le haut : a est positif.<br>
          Ses racines sont −1 et 3 : les parenthèses sont x + 1 et x − 3.<br>
          Donc f(x) = (x + 1)(x − 3).</div>`;
      },
      modele: {
        valeurs: {
          carre: { role: "variante ax² + c", liste: ["a parmi 1, 2, −1, −2", "c de −4 à 4, non nul"] },
          developpee: { role: "variante ax² + bx + c", liste: ["a parmi 1, −1, 2, −2 ; b non nul", "c de −4 à 4, non nul ; sommet dans le cadre"] },
          factorisee: { role: "variante a(x − x₁)(x − x₂)", liste: ["racines entières de −4 à 4, non opposées", "sommet visible dans le cadre"] }
        },
        calculs: ["les trois autres expressions proposées changent le signe de a, le signe de c (ou des racines), ou les deux"],
        trous: { rep: "la bonne expression", haut: "« le haut » ou « le bas »", signeA: "« positif » ou « négatif »", c: "c", r1: "première racine", r2: "seconde racine" },
        enonces: ["La parabole " + CF + " ci-dessous représente une fonction f. Quelle est l'expression de f(x) ?"],
        reponse: "{rep}",
        variantes: [
          { nom: "ax² + c", cle: "carre",
            corrige: "La parabole est tournée vers {haut} : a est {signeA}.<br>Elle coupe l'axe des ordonnées au point (0 ; {c}) : c = {c}.<br>f(x) = <strong>{rep}</strong>",
            erreurs: [{ si: "mauvais signe de a", message: "La parabole est tournée vers {haut} : a est {signeA}." },
                      { si: "mauvais signe de c", message: "La parabole coupe l'axe des ordonnées au point (0 ; {c}) : c'est la valeur de c." },
                      { si: "mauvais signes de a et de c", message: "Regarde vers où la parabole est tournée (signe de a), puis où elle coupe l'axe des ordonnées (valeur de c)." }] },
          { nom: "ax² + bx + c", cle: "developpee", poids: 2,
            corrige: "La parabole est tournée vers {haut} : a est {signeA}.<br>Elle coupe l'axe des ordonnées au point (0 ; {c}) : c = {c}.<br>f(x) = <strong>{rep}</strong>",
            erreurs: [{ si: "mauvais signe de a", message: "La parabole est tournée vers {haut} : a est {signeA}." },
                      { si: "mauvais signe de c", message: "La parabole coupe l'axe des ordonnées au point (0 ; {c}) : f(0) = c, donc c = {c}." },
                      { si: "mauvais signes de a et de c", message: "Regarde vers où la parabole est tournée (signe de a), puis où elle coupe l'axe des ordonnées (valeur de c)." }] },
          { nom: "a(x − x₁)(x − x₂)", cle: "factorisee", poids: 2,
            corrige: "La parabole est tournée vers {haut} : a est {signeA}.<br>Elle coupe l'axe des abscisses en {r1} et {r2} : ce sont les racines.<br>f(x) = <strong>{rep}</strong>",
            erreurs: [{ si: "mauvais signe de a", message: "La parabole est tournée vers {haut} : a est {signeA}." },
                      { si: "racines opposées", message: "Attention au signe : x − x<sub>1</sub> s'annule en x<sub>1</sub>. Les racines sont {r1} et {r2}." },
                      { si: "mauvais signe de a et racines opposées", message: "Regarde vers où la parabole est tournée (signe de a), puis où elle coupe l'axe des abscisses (racines {r1} et {r2})." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, co, liste, vals;
        if (v === "carre") {
          let c; a = choix([1, 2, -1, -2]);
          do { c = nz(-4, 4); } while (Math.abs(c) === 4 && c * a > 0);   // sommet près du bord : parabole trop petite
          co = [c, 0, a];
          liste = [[a, c], [-a, c], [a, -c], [-a, -c]].map(function (e) { return poly([e[1], 0, e[0]]); });
          vals = { c: nombre(c) };
        } else if (v === "developpee") {
          let b, c, h, k;
          do { a = choix([1, -1, 2, -2]); h = choix([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]); b = -2 * a * h; c = nz(-4, 4); k = c - a * h * h; }
          while (!Number.isInteger(b) || Math.abs(k) > 4.5 || Math.abs(k - c) < 0.9 || Math.abs(a * 9 + Math.abs(b) * 3) < 3);
          co = [c, b, a];
          liste = [[a, c], [-a, c], [a, -c], [-a, -c]].map(function (e) { return poly([e[1], b, e[0]]); });
          vals = { c: nombre(c) };
        } else {
          let r1, r2, h;
          do { a = choix([1, -1, 2, -2]); r1 = nz(-4, 4); r2 = nz(-4, 4); h = Math.abs(a) * Math.pow((r2 - r1) / 2, 2); } while (r1 >= r2 || r1 === -r2 || h > 4.5 || h < 1);
          co = depuisRacines(a, r1, r2);
          liste = [[a, r1, r2], [-a, r1, r2], [a, -r1, -r2], [-a, -r1, -r2]].map(function (e) { return fact(e[0], e[1], e[2]); });
          vals = { r1: nombre(r1), r2: nombre(r2) };
        }
        const noeuds = [];
        for (let k = -20; k <= 20; k++) { const x = k / 4, y = evalPoly(co, x); if (Math.abs(y) < 14) noeuds.push([x, y]); }
        // étiquette : sur la branche de droite, dans le cadre
        // (ou sur celle de gauche si elle serait collée à l'axe des ordonnées)
        const visibles = noeuds.filter(function (p) { return Math.abs(p[1]) <= 4 && Math.abs(p[0]) <= 4.25; }), der = visibles[visibles.length - 1];
        const bord = der[0] < 0.6 && der[0] > -1 ? visibles[0] : der;
        return fabriquer(t.V, opts, Object.assign(vals, { rep: liste[0], haut: a > 0 ? "le haut" : "le bas", signeA: a > 0 ? "positif" : "négatif" }),
          { graphique: { x: [-5, 5], y: [-5, 5], courbes: [{ noeuds: noeuds, nom: SVG_CF, infinie: true, etiquette: bord }] },
            type: "choix", choix: melanger(liste), reponse: liste[0], saisieAttendue: liste[0], erreurs: liste.slice(1) });
      }
    },

    /* ---------- 6. Variations et extremum de ax² + c ---------- */
    {
      id: "sdt-variations",
      titre: "Variations et extremum de ax² + c",
      fiche: `
        <p>La fonction f(x) = ax² + c change de sens de variation en <strong>0</strong>, où elle vaut f(0) = c.</p>
        <p class="exemple">· Si a &gt; 0 : f est décroissante sur ]−∞ ; 0], puis croissante sur [0 ; +∞[. Elle admet un <strong>minimum</strong> égal à c.<br>
          · Si a &lt; 0 : f est croissante sur ]−∞ ; 0], puis décroissante sur [0 ; +∞[. Elle admet un <strong>maximum</strong> égal à c.</p>
        <p>On regarde donc le signe de a : il dit si la parabole est tournée vers le haut ou vers le bas.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 3x² − 5<br>
          a = 3 est positif : la parabole est tournée vers le haut.<br>
          f est décroissante sur ]−∞ ; 0], puis croissante sur [0 ; +∞[.<br>
          Son minimum est −5, atteint en 0.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −x² + 4<br>
          a = −1 est négatif : la parabole est tournée vers le bas.<br>
          f est croissante sur ]−∞ ; 0], puis décroissante sur [0 ; +∞[.<br>
          Son maximum est 4, atteint en 0.</div>`,
      modele: {
        valeurs: {
          a: { role: "le coefficient a", liste: ["de −5 à 5, non nul"] },
          c: { role: "la constante c", liste: ["de −9 à 9, non nulle (0 environ une fois sur cinq)"] }
        },
        calculs: ["sens de variation selon le signe de a"],
        trous: { f: "l'expression de f", a: "a", c: "c", signeA: "« positif » ou « négatif »", haut: "« le haut » ou « le bas »", ext: "« minimum » ou « maximum »", ordre: "« décroissante puis croissante » ou l'inverse", I: "l'intervalle donné", sens: "le sens de variation", sol: "l'intervalle cherché" },
        variantes: [
          { nom: "Valeur et nature de l'extremum", cle: "extremum", poids: 3,
            enonces: ["Soit f la fonction définie sur ℝ par f(x) = {f}. Donner la valeur de son extremum, puis préciser sa nature."],
            consigne: "Remplis la case, puis choisis.",
            reponse: "{c} ; {ext}",
            corrige: "a = {a} est {signeA} : la parabole est tournée vers {haut}, donc f admet un {ext}.<br>Il est atteint en 0 : f(0) = {c}.<br>f admet un <strong>{ext}</strong> égal à <strong>{c}</strong>.",
            erreurs: [{ si: "mauvaise nature", message: "La valeur est bonne, mais a = {a} est {signeA} : la parabole est tournée vers {haut}." }] },
          { nom: "Sens de variation sur un intervalle", cle: "sens", poids: 2,
            enonces: ["Soit f la fonction définie sur ℝ par f(x) = {f}. Quel est le sens de variation de f sur {I} ?"],
            reponse: "{sens}",
            corrige: "a = {a} est {signeA} : f est {ordre}, avec un changement de sens en 0.<br>Sur {I}, f est <strong>{sens}</strong>.",
            erreurs: [{ si: "l'inverse", message: "C'est l'inverse : a = {a} est {signeA}, donc f est {ordre}." }] },
          { nom: "Intervalle où f est croissante ou décroissante", cle: "intervalle", poids: 2,
            enonces: ["Soit f la fonction définie sur ℝ par f(x) = {f}. Sur quel intervalle f est-elle {sens} ?"],
            reponse: "{sol}",
            corrige: "a = {a} est {signeA} : f est {ordre}, avec un changement de sens en 0.<br>f est {sens} sur <strong>{sol}</strong>.",
            erreurs: [{ si: "l'autre intervalle", message: "C'est l'autre intervalle : a = {a} est {signeA}, donc f est {ordre}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = nz(-5, 5), c = t.rares ? 0 : nz(-9, 9), haut = a > 0;
        const ext = haut ? "minimum" : "maximum";
        const base = { f: poly([c, 0, a]), a: nombre(a), c: nombre(c), signeA: haut ? "positif" : "négatif", haut: haut ? "le haut" : "le bas", ext: ext,
                       ordre: haut ? "décroissante puis croissante" : "croissante puis décroissante" };
        const tab = { type: "variations", x: ["−∞", "0", "+∞"], y: [null, c, null], fleches: haut ? ["↘", "↗"] : ["↗", "↘"] };
        const gauche = { a: -INF, b: 0, fa: false, fb: true }, droite = { a: 0, b: INF, fa: true, fb: false };
        if (v === "extremum") {
          const err = [[a, "C'est la valeur de a. L'extremum est atteint en 0 : il vaut f(0)."]];
          if (c !== 0) err.push([0, "0 est la valeur de x où l'extremum est atteint. L'extremum est f(0)."]);
          return fabriquer(t.V, opts, base, { type: "etapes", parties: [{ titre: "Valeur de l'extremum", type: "nombre", reponse: c, erreurs: err.filter(function (e) { return e[0] !== c; }), aide: "L'extremum est atteint en 0 : il vaut f(0)." }],
            titreChoix: "C'est…", choix: ["un minimum", "un maximum"], reponse: "un " + ext, saisieAttendue: c + "|un " + ext, tableauCorrige: tab, erreurs: ["un " + (haut ? "maximum" : "minimum")] });
        }
        const sens = choix(["croissante", "décroissante"]), autreSens = sens === "croissante" ? "décroissante" : "croissante";
        const bon = (sens === "croissante") === haut ? droite : gauche, autre = bon === gauche ? droite : gauche;
        if (v === "sens") return fabriquer(t.V, opts, Object.assign(base, { I: M.texteIntervalles([bon]), sens: sens }),
          { type: "choix", choix: ["croissante", "décroissante"], reponse: sens, tableauCorrige: tab, erreurs: [autreSens] });
        return fabriquer(t.V, opts, Object.assign(base, { sens: sens, sol: M.texteIntervalles([bon]) }),
          { type: "intervalle", souple: true, reponse: [bon], tableauCorrige: tab, erreurs: [[autre]] });
      }
    }
  ];
})();
