"use strict";

/* ============================================================
   THÈME : FONCTIONS AFFINES ET DROITES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_FONCTIONS_AFFINES = (function () {
  const { entier, choix, nombre, arrondi } = M;
  const { tirerVariante, fabriquer, F, simplifier, fracTexte, fracHTML, rel, termes, poly, fonctionPoly, affine, nz, INF,
          ensembleSigne, complement, SYMB, FICHE_COEF, FICHE_ORDONNEE } = OUTILS;

  function plusB(b) { return b >= 0 ? " + " + b : " − " + (-b); }
  function coefX(a) { return a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x"; }

  return [

    /* ---------- 1. Identifier a et b ---------- */
    {
      id: "aff-coefficients",
      titre: "Identifier les coefficients",
      fiche: `
        <p>Une fonction affine s'écrit f(x) = ax + b :</p>
        <p class="exemple">a est le <strong>coefficient directeur</strong> (le nombre devant x) ;<br>
          b est l'<strong>ordonnée à l'origine</strong> (le nombre seul).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          f(x) = 3 − 2x = −2x + 3 : a = −2 et b = 3<br>
          f(x) = x/2 + 1 : a = 1/2 = 0,5 et b = 1<br>
          f(x) = −x : a = −1 et b = 0 · f(x) = 4 : a = 0 et b = 4</p>
        <p class="piege"><strong>Pièges</strong> : l'ordre des termes peut changer, et le signe fait partie du coefficient.</p>`,
      modele: {
        valeurs: {
          ab: { role: "coefficients", liste: ["a de −9 à 9, non nul (sauf variantes 5 et 6)", "b de −9 à 9, non nul (b = 0 en variante 3)"] },
          k: { role: "dénominateur (variante 4)", liste: ["2, 3 ou 4"] },
          question: { role: "ce qui est demandé", liste: ["a (55 % des cas)", "b (45 % des cas)"] }
        },
        calculs: ["aucun : la réponse est lue dans l'écriture"],
        trous: { ecriture: "l'expression de f telle qu'écrite dans l'énoncé", forme: "la même, réécrite sous la forme ax + b", a: "a", b: "b",
                 nom: "« a (coefficient directeur) » ou « b (ordonnée à l'origine) »", r: "la valeur demandée", k: "le dénominateur", autre: "« b (le nombre seul) » ou « a (le coefficient de x) »" },
        enonces: ["f est la fonction affine définie par f(x) = {ecriture}. On l'écrit sous la forme f(x) = ax + b. Quelle est la valeur de {nom} ?"],
        reponse: "{r}",
        corrige: "On réécrit f(x) = {forme} : a = {a} (le coefficient de x) et b = {b} (le nombre seul). Réponse : <strong>{r}</strong>.",
        erreurs: [{ si: "l'autre coefficient", message: "C'est {autre}." },
                  { si: "l'opposé", message: "Le signe fait partie du coefficient." }],
        variantes: [
          { nom: "ax + b", cle: "standard", poids: 3 },
          { nom: "b + ax (ordre inversé)", cle: "inverse", poids: 6 },
          { nom: "ax (b = 0)", cle: "lineaire", poids: 3 },
          { nom: "x/k + b", cle: "demi", astuce: F("x", "{k}") + " = " + F(1, "{k}") + " × x." },
          { nom: "constante (a = 0)", cle: "constante" },
          { nom: "b − x", cle: "moinsx", astuce: "−x = −1 × x : a = −1." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, ecriture, k = 0;
        if (v === "standard") { a = nz(-9, 9); b = nz(-9, 9); ecriture = affine(a, b); }
        else if (v === "inverse") { a = nz(-9, 9); b = nz(-9, 9); ecriture = termes([[b, 0], [a, 1]]); }
        else if (v === "lineaire") { a = nz(-9, 9); b = 0; ecriture = termes([[a, 1]]); }
        else if (v === "demi") { k = choix([2, 3, 4]); a = 1 / k; b = nz(-9, 9); ecriture = F("x", k) + plusB(b); }
        else if (v === "constante") { a = 0; b = nz(-9, 9); ecriture = nombre(b); }
        else { a = -1; b = nz(-9, 9); ecriture = termes([[b, 0], [-1, 1]]); }
        const demandeA = Math.random() < 0.55;
        const aT = v === "demi" ? fracTexte(1, k) : nombre(a);
        const forme = v === "demi" ? F("1", k) + "x" + plusB(b) : a === 0 ? "0x + " + rel(b) : affine(a, b);
        return fabriquer(t.V, opts, {
          ecriture: ecriture, forme: forme, a: aT, b: nombre(b), k: String(k), r: demandeA ? aT : nombre(b),
          nom: demandeA ? "a (coefficient directeur)" : "b (ordonnée à l'origine)",
          autre: demandeA ? "b (le nombre seul). a est le coefficient de x" : "a (le coefficient de x). b est le nombre seul"
        }, { type: "nombre", reponse: demandeA ? a : b, erreurs: [demandeA ? b : a, demandeA ? -a : -b] });
      }
    },

    /* ---------- 2. Coefficient directeur à partir de deux points ---------- */
    {
      id: "aff-coef-directeur",
      titre: "Coefficient directeur à partir de deux points",
      fiche: FICHE_COEF + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 100) et B(4 ; 106) : a = (106 − 100) ÷ (4 − 1) = 6 ÷ 3 = 2.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Mets les nombres négatifs entre parenthèses : 3 − (−2) = 5.<br>
          Garde le même ordre en haut et en bas (B puis A).</p>
        <p class="piege"><strong>Piège</strong> : c'est la différence des ordonnées (y) divisée par celle des abscisses (x), pas l'inverse.</p>`,
      modele: {
        valeurs: {
          repere: { role: "variantes 1 et 2", liste: ["x_A de −5 à 4, x_B de −4 à 5, différents", "y_A de −5 à 5", "variante 1 : a de −4 à 4, non nul", "variante 2 : a = 0,5, −0,5 ou 1,5 (x_B − x_A pair)"] },
          contexte: { role: "variante 3 (grands nombres)", liste: ["x_A de 1 à 5, x_B = x_A + 2 à 5", "y_A parmi 100, 150, 200, 250, 300", "a parmi −20, −10, −5, 2, 5, 10, 20, 50"] }
        },
        calculs: ["y_B = y_A + a × (x_B − x_A)"],
        trous: { xa: "x_A", ya: "y_A", xb: "x_B", yb: "y_B", yaRel: "y_A entre parenthèses si négatif", xaRel: "x_A entre parenthèses si négatif",
                 dy: "y_B − y_A", dx: "x_B − x_A", a: "le coefficient directeur", frac1: "la formule", frac2: "la formule avec les nombres", frac3: "la fraction calculée",
                 exemple: "l'une des deux soustractions avec un négatif" },
        enonces: ["Calculer le coefficient directeur de la droite (AB), avec A({xa} ; {ya}) et B({xb} ; {yb})."],
        reponse: "{a}",
        corrige: "a = {frac1} = {frac2} = {frac3} = <strong>{a}</strong>.",
        astuces: { selon: "la présence de coordonnées négatives pour A", carte: [
          { cle: "negatif", quand: "x_A ou y_A négatif", texte: "Soustraire un nombre négatif revient à ajouter son opposé : {exemple}." },
          { cle: "autre", quand: "sinon", texte: null }] },
        erreurs: [{ si: "(x_B − x_A) ÷ (y_B − y_A)", message: "Tu as inversé : c'est la différence des y divisée par la différence des x." },
                  { si: "−a", message: "Attention à l'ordre : on soustrait dans le même ordre en haut et en bas (B − A)." },
                  { si: "y_B − y_A", message: "Il reste à diviser par la différence des abscisses, {dx}." }],
        variantes: [
          { nom: "Coefficient entier", cle: "entier", poids: 8 },
          { nom: "Coefficient décimal (0,5 ; −0,5 ; 1,5)", cle: "decimal" },
          { nom: "Grands nombres (contexte)", cle: "grand" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let xa, ya, xb, yb, a;
        if (v === "grand") {
          xa = entier(1, 5); xb = xa + entier(2, 5); a = choix([-20, -10, -5, 2, 5, 10, 20, 50]);
          ya = choix([100, 150, 200, 250, 300]); yb = ya + a * (xb - xa);
        } else {
          a = v === "decimal" ? choix([0.5, -0.5, 1.5]) : nz(-4, 4);
          do { xa = entier(-5, 4); xb = entier(-4, 5); } while (xa === xb || (v === "decimal" && (xb - xa) % 2 !== 0));
          ya = entier(-5, 5); yb = arrondi(ya + a * (xb - xa));
        }
        return fabriquer(t.V, opts, {
          xa: nombre(xa), ya: nombre(ya), xb: nombre(xb), yb: nombre(yb), a: nombre(a), dx: nombre(xb - xa),
          frac1: F("y<sub>B</sub> − y<sub>A</sub>", "x<sub>B</sub> − x<sub>A</sub>"), frac2: F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)),
          frac3: F(nombre(arrondi(yb - ya)), nombre(xb - xa)),
          exemple: ya < 0 ? nombre(yb) + " − " + rel(ya) + " = " + nombre(arrondi(yb - ya)) : nombre(xb) + " − " + rel(xa) + " = " + nombre(xb - xa)
        }, { type: "nombre", reponse: a, astuce: { cle: xa < 0 || ya < 0 ? "negatif" : "autre" },
             erreurs: [arrondi((xb - xa) / (yb - ya)), -a, arrondi(yb - ya)] });
      }
    },

    /* ---------- 3. Lire l'équation d'une droite ---------- */
    {
      id: "aff-lire-equation",
      titre: "Lire l'équation réduite d'une droite",
      fiche: `
        <p>Une droite non verticale a une équation de la forme y = ax + b.</p>
        <p class="exemple"><strong>b</strong> : l'ordonnée du point où la droite coupe l'axe des ordonnées (vertical).<br>
          <strong>a</strong> : quand x augmente de 1, y varie de a (on monte si a &gt; 0, on descend si a &lt; 0).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Repère deux points de la droite sur des nœuds du quadrillage. Si, de l'un à l'autre, x augmente de 2 et y de 1, alors a = 1 ÷ 2 = 0,5.</p>
        <p class="piege"><strong>Piège</strong> : une droite qui descend a un coefficient directeur négatif.</p>`,
      modele: {
        valeurs: {
          droite: { role: "la droite tracée dans un repère de −5 à 5", liste: ["a parmi −3, −2, −1, 1, 2, 3 (4 fois sur 5) ou −1,5, −0,5, 0,5, 1,5 (1 fois sur 5)", "b de −3 à 3"] },
          question: { role: "ce qui est demandé", liste: ["l'équation (une fois sur deux)", "a seul (une fois sur quatre)", "b seul (une fois sur quatre)"] }
        },
        calculs: ["pas = 1 si a est entier, 2 sinon (pour lire sur des points du quadrillage)"],
        trous: { b: "b", a: "a", pas: "le pas horizontal", sens: "« augmente » ou « diminue »", dy: "la variation de y sur un pas", calculA: "« dy ÷ 2 = » si pas = 2",
                 eq: "l'équation réduite", monte: "« monte » ou « descend »" },
        variantes: [
          { nom: "Équation réduite", cle: "equation", poids: 2,
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Donner son équation réduite."],
            reponse: "y = {eq}",
            corrige: "La droite coupe l'axe des ordonnées au point (0 ; {b}), donc b = {b}. En partant de ce point, quand x augmente de {pas}, y {sens} de {dy}, donc a = {calculA}{a}. Donc <strong>y = {eq}</strong>.",
            erreurs: [{ si: "a et b inversés", message: "Tu as inversé a et b : b se lit sur l'axe des ordonnées, a est la pente." },
                      { si: "signe de a faux", message: "Attention au signe de a : la droite {monte}." }] },
          { nom: "Coefficient directeur a", cle: "a",
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Quel est son coefficient directeur a ?"], reponse: "{a}",
            corrige: "En partant du point (0 ; {b}), quand x augmente de {pas}, y {sens} de {dy}, donc a = {calculA}<strong>{a}</strong>.",
            erreurs: [{ si: "−a", message: "Attention au signe : la droite {monte}." },
                      { si: "b", message: "C'est b. a est la pente." }] },
          { nom: "Ordonnée à l'origine b", cle: "b",
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Quelle est son ordonnée à l'origine b ?"], reponse: "{b}",
            corrige: "La droite coupe l'axe des ordonnées au point (0 ; {b}), donc b = <strong>{b}</strong>.",
            erreurs: [{ si: "a", message: "C'est la pente a. b se lit sur l'axe des ordonnées." },
                      { si: "−b", message: "Lis bien le signe de l'ordonnée." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = t.rares ? choix([0.5, -0.5, 1.5, -1.5]) : choix([-3, -2, -1, 1, 2, 3]), b = entier(-3, 3);
        const pas = Number.isInteger(a) ? 1 : 2;
        const d = { graphique: { x: [-5, 5], y: [-5, 5], droites: [{ a: a, b: b, nom: '<tspan font-style="italic">d</tspan>' }] } };
        const vals = { b: nombre(b), a: nombre(a), pas: String(pas), sens: a > 0 ? "augmente" : "diminue", dy: nombre(Math.abs(a * pas)),
                       calculA: pas > 1 ? nombre(a * pas) + " ÷ " + pas + " = " : "", eq: poly([b, a, 0]), monte: a > 0 ? "monte" : "descend" };
        if (v === "equation") return fabriquer(t.V, opts, vals, Object.assign(d, {
          type: "expression", lettres: ["x"], egalite: "y", reponseFonction: fonctionPoly([b, a, 0]), erreurs: [fonctionPoly([a, b, 0]), fonctionPoly([b, -a, 0])] }));
        return fabriquer(t.V, opts, vals, Object.assign(d, { type: "nombre", reponse: v === "a" ? a : b, erreurs: v === "a" ? [-a, b] : [a, -b] }));
      }
    },

    /* ---------- 4. Ordonnée à l'origine connaissant a et un point ---------- */
    {
      id: "aff-ordonnee-origine",
      titre: "Ordonnée à l'origine connaissant a et un point",
      fiche: FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          Droite de coefficient directeur 2 passant par A(1 ; 5) : b = 5 − 2 × 1 = 3, donc y = 2x + 3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Calcule d'abord a × x<sub>A</sub>, puis soustrais-le de y<sub>A</sub> (attention aux signes).</p>
        <p class="piege"><strong>Piège</strong> : b = y<sub>A</sub> − a × x<sub>A</sub>, et non y<sub>A</sub> + a × x<sub>A</sub>.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1", liste: ["a de 1 à 5, négatif une fois sur trois", "x_A de 1 à 5"] },
          difficile: { role: "variante 2", liste: ["a de −5 à 5, non nul", "x_A de −5 à 5, non nul"] },
          b: { role: "commun", liste: ["b de −8 à 8"] }
        },
        calculs: ["y_A = a × x_A + b"],
        trous: { a: "a", xa: "x_A", ya: "y_A", xaRel: "x_A entre parenthèses si négatif", axa: "a × x_A", axaRel: "a × x_A entre parenthèses si négatif", b: "b" },
        enonces: ["Une droite a pour coefficient directeur {a} et passe par le point A({xa} ; {ya}). Quelle est son ordonnée à l'origine b ?"],
        reponse: "{b}",
        corrige: "A est sur la droite, donc {ya} = {a} × {xaRel} + b, d'où b = {ya} − {axaRel} = <strong>{b}</strong>.",
        astuce: "On calcule d'abord {a} × {xaRel} = {axa}.",
        erreurs: [{ si: "y_A + a × x_A", message: "b = y<sub>A</sub> − a × x<sub>A</sub> : on soustrait {axa}." },
                  { si: "y_A", message: "C'est l'ordonnée de A, pas l'ordonnée à l'origine." }],
        variantes: [
          { nom: "Point d'abscisse positive", cle: "facile", poids: 4 },
          { nom: "Signes quelconques", cle: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), dif = t.V.cle === "difficile";
        const a = dif ? nz(-5, 5) : nz(1, 5) * choix([1, 1, -1]), xa = dif ? nz(-5, 5) : entier(1, 5), b = entier(-8, 8), ya = a * xa + b;
        return fabriquer(t.V, opts, { a: nombre(a), xa: nombre(xa), ya: nombre(ya), xaRel: rel(xa), axa: nombre(a * xa), axaRel: rel(a * xa), b: nombre(b) },
          { type: "nombre", reponse: b, erreurs: [ya + a * xa, ya] });
      }
    },

    /* ---------- 5. Équation d'une droite passant par deux points ---------- */
    {
      id: "aff-equation-2-points",
      titre: "Équation d'une droite passant par deux points",
      fiche: `
        <p>Pour trouver l'équation réduite y = ax + b de la droite (AB), on procède en deux étapes.</p>
        <p><strong>1. Le coefficient directeur</strong></p>` + FICHE_COEF + `
        <p><strong>2. L'ordonnée à l'origine</strong>, avec le point A</p>` + FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 3) et B(3 ; 7) : a = (7 − 3) ÷ (3 − 1) = 2, puis b = 3 − 2 × 1 = 1. Donc y = 2x + 1.</p>
        <p class="calcul"><strong>Vérifier</strong><br>
          Remplace x par x<sub>B</sub> : on doit retrouver y<sub>B</sub> (2 × 3 + 1 = 7 ✔).</p>
        <p class="piege"><strong>Piège</strong> : faire les deux étapes dans l'ordre : a d'abord, b ensuite.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1", liste: ["a de 1 à 4, négatif une fois sur trois", "x_A de 0 à 4, x_B de 1 à 6 (x_A < x_B)"] },
          difficile: { role: "variante 2", liste: ["a de −5 à 5, non nul", "x_A et x_B de −4 à 5, différents (rangés dans l'ordre)"] },
          b: { role: "commun", liste: ["b de −6 à 6"] }
        },
        calculs: ["y_A = a × x_A + b et y_B = a × x_B + b"],
        trous: { xa: "x_A", ya: "y_A", xb: "x_B", yb: "y_B", fracA: "le calcul de a", a: "a", aRel: "a entre parenthèses", xaRel: "x_A entre parenthèses", xbRel: "x_B entre parenthèses",
                 b: "b", plusB: "« + b » ou « − |b| »", eq: "l'équation réduite" },
        enonces: ["Déterminer l'équation réduite de la droite (AB), avec A({xa} ; {ya}) et B({xb} ; {yb})."],
        reponse: "y = {eq}",
        corrige: "1. a = {fracA} = {a}.<br>2. b = y<sub>A</sub> − a × x<sub>A</sub> = {ya} − {aRel} × {xaRel} = {b}.<br>Donc <strong>y = {eq}</strong>.",
        astuce: "Vérifie avec B : {a} × {xbRel}{plusB} = {yb}.",
        erreurs: [{ si: "a juste, b = y_A + a × x_A", message: "Le coefficient a est juste, mais b = y<sub>A</sub> − a × x<sub>A</sub>." },
                  { si: "−a", message: "Attention au signe du coefficient directeur." },
                  { si: "calcul de a inversé (Δx ÷ Δy)", message: "Tu as inversé le calcul de a : c'est (y<sub>B</sub> − y<sub>A</sub>) ÷ (x<sub>B</sub> − x<sub>A</sub>)." }],
        variantes: [
          { nom: "Petits nombres positifs", cle: "facile", poids: 4 },
          { nom: "Signes quelconques", cle: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), dif = t.V.cle === "difficile";
        const a = dif ? nz(-5, 5) : nz(1, 4) * choix([1, 1, -1]), b = entier(-6, 6);
        let xa, xb;
        do { xa = dif ? entier(-4, 4) : entier(0, 4); xb = dif ? entier(-4, 5) : entier(1, 6); } while (xa === xb);
        if (xa > xb) { const s = xa; xa = xb; xb = s; }
        const ya = a * xa + b, yb = a * xb + b;
        return fabriquer(t.V, opts, {
          xa: nombre(xa), ya: nombre(ya), xb: nombre(xb), yb: nombre(yb), a: nombre(a), aRel: rel(a), xaRel: rel(xa), xbRel: rel(xb), b: nombre(b), plusB: plusB(b),
          fracA: F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)) + " = " + F(nombre(yb - ya), nombre(xb - xa)), eq: poly([b, a, 0])
        }, { type: "expression", lettres: ["x"], egalite: "y", reponseFonction: fonctionPoly([b, a, 0]),
             erreurs: [fonctionPoly([ya + a * xa, a, 0]), fonctionPoly([b, -a, 0]), fonctionPoly([ya - xa / a, 1 / a, 0])] });
      }
    },

    /* ---------- 6. Coordonnée manquante ---------- */
    {
      id: "aff-coordonnee",
      titre: "Coordonnée manquante d'un point d'une droite",
      fiche: `
        <p>Un point est sur la droite d'équation y = ax + b si ses coordonnées vérifient l'équation.</p>
        <p class="exemple"><strong>On connaît x</strong> : on calcule y = ax + b.<br>
          y = 2x − 3 et A(4 ; ?) : y = 2 × 4 − 3 = 5.</p>
        <p class="exemple"><strong>On connaît y</strong> : on résout ax + b = y.<br>
          y = 2x − 3 et B(? ; 7) : 2x − 3 = 7 → 2x = 10 → x = 5.</p>
        <p class="piege"><strong>Piège</strong> : bien repérer quelle coordonnée est donnée (la première est l'abscisse x).</p>`,
      modele: {
        valeurs: { droite: { role: "la droite y = ax + b et le point", liste: ["a de −5 à 5, non nul", "b de −9 à 9, non nul", "abscisse du point de −6 à 6, non nulle"] } },
        calculs: ["ordonnée du point = a × abscisse + b"],
        trous: { eq: "l'équation de la droite", x0: "l'abscisse", x0Rel: "l'abscisse entre parenthèses", y0: "l'ordonnée", a: "a", aRel: "a entre parenthèses",
                 plusB: "« + b » ou « − |b| »", f: "ax + b", y0b: "y − b", opB: "« soustrait b » ou « ajoute |b| »", ax0: "a × abscisse", b: "b" },
        variantes: [
          { nom: "On connaît x, on cherche y", cle: "y",
            enonces: ["Le point A({x0} ; ?) appartient à la droite d'équation {eq}. Quelle est son ordonnée ?"], reponse: "{y0}",
            corrige: "On remplace x par {x0Rel} : y = {a} × {x0Rel}{plusB} = <strong>{y0}</strong>.",
            astuces: { selon: "le signe de x", carte: [
              { cle: "negatif", quand: "x < 0", texte: "Règle des signes : {a} × {x0Rel} = {ax0}." },
              { cle: "autre", quand: "x > 0", texte: null }] },
            erreurs: [{ si: "résolution de ax + b = x (rôles inversés)", message: "Tu as résolu ax + b = {x0} : ici {x0} est l'abscisse, on calcule y." }] },
          { nom: "On connaît y, on cherche x", cle: "x",
            enonces: ["Le point B(? ; {y0}) appartient à la droite d'équation {eq}. Quelle est son abscisse ?"], reponse: "{x0}",
            consigne: "Donne la valeur de x.",
            corrige: "On résout {f} = {y0} : {a}x = {y0b}, donc x = {y0b} ÷ {aRel} = <strong>{x0}</strong>.",
            astuce: "Vérifie : {a} × {x0Rel}{plusB} = {y0}.",
            erreurs: [{ si: "a × y + b (image de y)", message: "Tu as calculé l'image de {y0}. Ici {y0} est l'ordonnée : on cherche x." },
                      { si: "(y + b) ÷ a", message: "Pour isoler le terme en x, on {opB} aux deux membres." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        const a = nz(-5, 5), b = nz(-9, 9), x0 = nz(-6, 6), y0 = a * x0 + b;
        const vals = { eq: "y = " + affine(a, b), f: affine(a, b), x0: nombre(x0), x0Rel: rel(x0), y0: nombre(y0), a: nombre(a), aRel: rel(a), plusB: plusB(b),
                       opB: b > 0 ? "soustrait " + b : "ajoute " + (-b), y0b: nombre(y0 - b), ax0: nombre(a * x0), b: nombre(b) };
        if (t.V.cle === "y") return fabriquer(t.V, opts, vals, { type: "nombre", reponse: y0, astuce: { cle: x0 < 0 ? "negatif" : "autre" }, erreurs: [arrondi((x0 - b) / a)] });
        return fabriquer(t.V, opts, vals, { type: "fraction", reponse: x0, erreurs: [a * y0 + b, arrondi((y0 + b) / a)] });
      }
    },

    /* ---------- 6 bis. Variations d'une fonction affine ---------- */
    {
      id: "aff-variations",
      titre: "Variations d'une fonction affine",
      fiche: `
        <div class="formule">f(x) = ax + b</div>
        <p class="exemple">· Si a &gt; 0, f est <strong>croissante</strong> sur ℝ.<br>
          · Si a &lt; 0, f est <strong>décroissante</strong> sur ℝ.<br>
          · Si a = 0, f est <strong>constante</strong>.</p>
        <p>On repère donc a, le nombre qui multiplie x, et on regarde son signe. Le nombre b ne joue aucun rôle.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 5 − 2x<br>
          Le nombre qui multiplie x est a = −2.<br>
          a est négatif : f est décroissante sur ℝ.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = 3x − 7 ; comparer f(1) et f(4).<br>
          a = 3 est positif : f est croissante sur ℝ.<br>
          1 &lt; 4, et une fonction croissante conserve l'ordre.<br>
          Donc f(1) &lt; f(4).</div>`,
      modele: {
        valeurs: {
          a: { role: "le coefficient a", liste: ["de −6 à 6, non nul (0 pour la variante « constante », fraction 1/2 à 3/4 pour la variante 3)"] },
          b: { role: "la constante b", liste: ["de −9 à 9, non nulle"] }
        },
        calculs: ["signe de a"],
        trous: { f: "l'expression de f", a: "a", signeA: "« positif », « négatif » ou « nul »", sens: "le sens de variation", contexte: "la situation", nomF: "le nom de la fonction", var: "la variable", sensConcret: "le sens concret de a", u: "le plus petit nombre", v: "le plus grand", ordre: "« conserve » ou « inverse »", rep: "la comparaison" },
        enonces: ["Soit f la fonction définie sur ℝ par f(x) = {f}. Quel est le sens de variation de f ?"],
        reponse: "{sens}",
        corrige: "Le nombre qui multiplie x est a = {a}.<br>a est {signeA} : f est <strong>{sens}</strong> sur ℝ.",
        erreurs: [{ si: "l'inverse", message: "Regarde le signe du nombre qui multiplie x : a = {a}." }, { si: "constante", message: "f est constante seulement si a = 0. Ici a = {a}." }],
        variantes: [
          { nom: "ax + b", cle: "standard", poids: 3 },
          { nom: "b + ax (ordre inversé)", cle: "inverse", poids: 3 },
          { nom: "a fractionnaire", cle: "fraction" },
          { nom: "Constante (a = 0)", cle: "constante",
            corrige: "f(x) ne dépend pas de x : a = 0.<br>f est <strong>constante</strong> sur ℝ.",
            erreurs: [{ si: "croissante", message: "Il n'y a pas de terme en x : a = 0." }, { si: "décroissante", message: "Il n'y a pas de terme en x : a = 0." }] },
          { nom: "En contexte (stock, prix…)", cle: "contexte", poids: 2,
            enonces: ["{contexte} Quel est le sens de variation de {nomF} ?"],
            corrige: "{nomF}({var}) = {f} est de la forme a{var} + b, avec a = {a}.<br>a est {signeA} : {nomF} est <strong>{sens}</strong>.<br>{sensConcret}",
            erreurs: [{ si: "l'inverse", message: "Regarde le signe du nombre qui multiplie {var} : a = {a}." }, { si: "constante", message: "{nomF} est constante seulement si le nombre qui multiplie {var} est 0. Ici a = {a}." }] },
          { nom: "Comparer deux images", cle: "comparer", poids: 2,
            enonces: ["Soit f la fonction définie sur ℝ par f(x) = {f}. Sans calculer les images, comparer f({u}) et f({v})."],
            reponse: "{rep}",
            corrige: "a = {a} est {signeA} : f est {sens} sur ℝ.<br>{u} &lt; {v}, et une fonction {sens} {ordre} l'ordre.<br>Donc <strong>{rep}</strong>.",
            erreurs: [{ si: "l'ordre contraire", message: "a = {a} est {signeA} : f est {sens}, donc elle {ordre} l'ordre." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const SENS = ["croissante", "décroissante", "constante"], b = nz(-9, 9);
        if (v === "constante") return fabriquer(t.V, opts, { f: nombre(b), a: "0", signeA: "nul", sens: "constante" },
          { type: "choix", choix: SENS, reponse: "constante", erreurs: ["croissante", "décroissante"] });
        if (v === "contexte") {
          const C = choix([
            function () { const s0 = choix([600, 800, 1000, 1200, 1500]), r = choix([20, 40, 50, 60, 80]);
              return { contexte: "Le stock de sacs de ciment d'un entrepôt, t jours après une livraison, est modélisé par S(t) = " + s0 + " − " + r + "t.", nomF: "S", var: "t", a: -r, f: s0 + " − " + r + "t", sensConcret: "Le stock baisse de " + r + " sacs par jour." }; },
            function () { const p = choix([2, 3, 4, 5]), k = choix([1, 1.5, 2, 2.5]);
              return { contexte: "Une course en taxi de d kilomètres coûte P(d) = " + p + " + " + nombre(k) + "d euros.", nomF: "P", var: "d", a: k, f: p + " + " + (k === 1 ? "" : nombre(k)) + "d", sensConcret: "Chaque kilomètre de plus coûte " + nombre(k) + " € de plus." }; },
            function () { const t0 = choix([180, 200, 220, 240]), r = choix([5, 10, 15, 20]);
              return { contexte: "Un four refroidit : sa température, t minutes après l'arrêt, est T(t) = " + t0 + " − " + r + "t (en °C).", nomF: "T", var: "t", a: -r, f: t0 + " − " + r + "t", sensConcret: "La température baisse de " + r + " °C par minute." }; },
            function () { const e0 = choix([50, 80, 100, 150]), r = choix([10, 15, 20, 25]);
              return { contexte: "Léa a " + e0 + " € et en économise " + r + " chaque mois. Au bout de n mois, elle a E(n) = " + e0 + " + " + r + "n euros.", nomF: "E", var: "n", a: r, f: e0 + " + " + r + "n", sensConcret: "Son épargne augmente de " + r + " € par mois." }; }
          ])();
          const sens = C.a > 0 ? "croissante" : "décroissante";
          return fabriquer(t.V, opts, Object.assign(C, { a: nombre(C.a), signeA: C.a > 0 ? "positif" : "négatif", sens: sens }),
            { type: "choix", choix: SENS, reponse: sens, erreurs: [C.a > 0 ? "décroissante" : "croissante", "constante"] });
        }
        let a = nz(-6, 6), aT = nombre(a), f = v === "inverse" ? termes([[b, 0], [a, 1]]) : affine(a, b);
        if (v === "fraction") {
          const fr = choix([[1, 2], [1, 3], [2, 3], [3, 4]]), s = choix([1, -1]);
          a = s * fr[0] / fr[1]; aT = fracHTML(s * fr[0], fr[1]);
          f = Math.random() < 0.5 ? aT + "x" + plusB(b) : nombre(b) + (s > 0 ? " + " : " − ") + F(fr[0], fr[1]) + "x";
        }
        const sens = a > 0 ? "croissante" : "décroissante", base = { f: f, a: aT, signeA: a > 0 ? "positif" : "négatif", sens: sens };
        if (v === "comparer") {
          const u = entier(-6, 5), w = u + entier(1, 5), ec = function (s) { return "f(" + nombre(u) + ") " + s + " f(" + nombre(w) + ")"; };
          const inf = ec("<"), sup = ec(">"), rep = a > 0 ? inf : sup;
          return fabriquer(t.V, opts, Object.assign(base, { u: nombre(u), v: nombre(w), ordre: a > 0 ? "conserve" : "inverse", rep: rep.replace("<", "&lt;").replace(">", "&gt;") }),
            { type: "choix", choix: [inf, sup], reponse: rep, saisieAttendue: rep, erreurs: [a > 0 ? sup : inf] });
        }
        return fabriquer(t.V, opts, base, { type: "choix", choix: SENS, reponse: sens, erreurs: [a > 0 ? "décroissante" : "croissante", "constante"] });
      }
    },

    /* ---------- 7. Signe de ax + b ---------- */
    {
      id: "aff-signe",
      titre: "Signe de ax + b",
      // fiche calculée à l'affichage : elle contient des tableaux (tableauHTML, dans rendu.js)
      get fiche() {
        const tab = function (z, s) { return tableauHTML({ type: "signes", x: ["−∞", z, "+∞"], signes: s, zeros: [false, true, false] }); };
        return `
        <p>ax + b s'annule pour une seule valeur de x, la solution de l'équation ax + b = 0. Son signe change en cette valeur :</p>
        <div class="formule">a &gt; 0 : − puis + &nbsp;·&nbsp; a &lt; 0 : + puis −</div>
        <p>Pour dresser le tableau de signes, on résout ax + b = 0, on place la solution dans la ligne des x, puis on met le <strong>signe de a à droite</strong> de cette valeur et le signe contraire à gauche.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 2x − 6<br>
          2x − 6 = 0<br>
          2x = 6 &nbsp;(on ajoute 6 aux deux membres)<br>
          x = 3 &nbsp;(on divise les deux membres par 2)<br>
          a = 2 est positif : f(x) est négatif avant 3 et positif après.` + tab("3", ["−", "+"]) + `</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −3x + 15<br>
          −3x + 15 = 0<br>
          −3x = −15 &nbsp;(on soustrait 15 aux deux membres)<br>
          x = 5 &nbsp;(on divise les deux membres par −3)<br>
          a = −3 est négatif : f(x) est positif avant 5 et négatif après.` + tab("5", ["+", "−"]) + `</div>
        <div class="calcul"><strong>Résoudre une inéquation avec le tableau</strong><br>
          2x − 6 &gt; 0 : on lit les intervalles où il y a « + ». L'ensemble des solutions est ]3 ; +∞[.<br>
          Avec ≥ ou ≤, le crochet est fermé en la valeur qui annule ; il est toujours ouvert du côté de ∞.</div>`;
      },
      modele: {
        valeurs: {
          facile: { role: "variantes « valeur entière »", liste: ["a de −5 à 5, non nul", "valeur qui annule de −6 à 6, non nulle ; b = −a × valeur"] },
          difficile: { role: "variantes « valeur fractionnaire »", liste: ["a de −5 à 5, non nul", "b de −9 à 9, non nul, non multiple de a"] },
        },
        calculs: ["valeur qui annule = −b ÷ a ; signe de a à droite de cette valeur"],
        trous: { f: "ax + b", z: "la valeur qui annule (texte)", zHTML: "la même sur deux étages", a: "a", resol: "la résolution de ax + b = 0, ligne par ligne",
                 signeA: "« positif » ou « négatif »", avant: "signe avant la valeur", apres: "signe après", signes: "les signes attendus" },
        enonces: ["Compléter le tableau de signes de f(x) = {f}."],
        reponse: "valeur {z} ; signes {signes}",
        corrige: "{resol}a = {a} est {signeA} : f(x) est {avant} avant {zHTML} et {apres} après.",
        variantes: [
          { nom: "Tableau à trous, valeur entière", cle: "tab-entier", poids: 4,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape la valeur qui annule f(x), puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeur {z} ; signes {signes}",
            corrige: "{resol}a = {a} est {signeA} : f(x) est {avant} avant {zHTML} et {apres} après.",
            erreurs: [{ si: "signes inversés", message: "Les signes sont inversés : a = {a} est {signeA}, donc f(x) est {apres} à droite de la valeur qui annule." }] },
          { nom: "Tableau à trous, valeur fractionnaire", cle: "tab-fraction", poids: 2,
            enonces: ["Compléter le tableau de signes de f(x) = {f}."],
            consigne: "Tape la valeur qui annule f(x) (une fraction si besoin), puis touche chaque case de signe pour choisir + ou −.",
            reponse: "valeur {z} ; signes {signes}",
            corrige: "{resol}a = {a} est {signeA} : f(x) est {avant} avant {zHTML} et {apres} après.",
            erreurs: [{ si: "signes inversés", message: "Les signes sont inversés : a = {a} est {signeA}, donc f(x) est {apres} à droite de la valeur qui annule." }] },
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle, frac = v === "tab-fraction";
        let a, b, z;
        if (!frac) { a = nz(-5, 5); z = nz(-6, 6); b = -a * z; }
        else { do { a = nz(-5, 5); b = nz(-9, 9); } while (b % a === 0); z = -b / a; }
        const zT = fracTexte(-b, a), zH = fracHTML(-b, a), plus = a > 0;
        // résolution de ax + b = 0, ligne par ligne
        let resol = affine(a, b) + " = 0<br>" + nombre(a).replace(/^1$/, "").replace(/^−1$/, "−") + "x = " + nombre(-b) +
          " &nbsp;(on " + (b > 0 ? "soustrait " + nombre(b) : "ajoute " + nombre(-b)) + " aux deux membres)<br>";
        if (a !== 1) resol += "x = " + zH + " &nbsp;(on divise les deux membres par " + nombre(a) + ")<br>";
        const signes = plus ? ["−", "+"] : ["+", "−"];
        const base = { f: affine(a, b), z: zT, zHTML: zH, a: nombre(a), resol: resol, signeA: plus ? "positif" : "négatif",
                       avant: plus ? "négatif" : "positif", apres: plus ? "positif" : "négatif", signes: signes[0] + " 0 " + signes[1] };
        const tabCorrige = { type: "signes", x: ["−∞", zH, "+∞"], signes: signes, zeros: [false, true, false] };
        {
          const sz = simplifier(-b, a), saisieZ = (sz[0] < 0 ? "-" : "") + Math.abs(sz[0]) + (sz[1] === 1 ? "" : "/" + sz[1]);
          const err = [[-z, "Attention au signe : on résout " + affine(a, b) + " = 0, la solution est " + zT + "."]];
          if (a !== 1 && a !== -1) err.push([-b * a, "Pour isoler x, on divise par " + nombre(a) + " (on ne multiplie pas)."]);
          return fabriquer(t.V, opts, base, {
            type: "etapes", touches: frac ? ["/"] : [],
            parties: [{ titre: "", type: "nombre", reponse: z, erreurs: err.filter(function (e) { return !M.proche(e[0], z); }), aide: "La valeur à placer est la solution de l'équation " + affine(a, b) + " = 0." }],
            tableauTrous: { x: ["−∞", 0, "+∞"], zeros: [false, true, false] }, signesAttendus: signes,
            erreurs: [], erreursSignes: [[signes.slice().reverse().join(""), "Les signes sont inversés : a = " + nombre(a) + " est " + base.signeA + ", donc f(x) est " + base.apres + " à droite de " + zT + "."]],
            aideSignes: "À droite de la valeur qui annule, f(x) a le signe de a ; à gauche, le signe contraire.",
            saisieAttendue: saisieZ + "|" + signes.join(""), tableauCorrige: tabCorrige
          });
        }
      }
    },
    /* ---------- 8. Reconnaître une droite d'après son équation ---------- */
    {
      id: "aff-quelle-droite",
      titre: "Reconnaître une droite d'après son équation",
      fiche: `
        <p>Pour reconnaître la droite d'équation y = ax + b :</p>
        <p class="exemple">1. <strong>b</strong> : elle coupe l'axe des ordonnées au point (0 ; b) ;<br>
          2. <strong>a</strong> : en avançant de 1 vers la droite, elle monte de a (si a &gt; 0) ou descend de |a| (si a &lt; 0).</p>
        <p class="exemple"><strong>Exemple</strong> : y = −2x + 3 passe par (0 ; 3), puis (1 ; 1) : elle descend.</p>
        <p><strong>Avec un point et le coefficient directeur</strong> : on place le point, puis on avance de 1 et on monte de a.</p>
        <p class="piege"><strong>Piège</strong> : deux droites qui coupent l'axe au même point se distinguent par leur pente ; deux droites parallèles, par leur ordonnée à l'origine.</p>`,
      modele: {
        valeurs: {
          droites: { role: "les trois droites", liste: ["y = ax + b, a parmi −3, −2, −1, −0,5, 0,5, 1, 2, 3 et b de −3 à 3", "variante 1 : trois pentes et trois ordonnées à l'origine différentes", "variante 2 : même ordonnée à l'origine ou droites parallèles", "variante 3 : la droite est donnée par un point à coordonnées entières et son coefficient directeur"] }
        },
        calculs: ["l'une des trois droites est celle de l'énoncé"],
        trous: { eq: "l'équation", n: "le numéro de la bonne droite", a: "a", b: "b", point: "le point donné", explic: "comment la reconnaître" },
        reponse: "{n}",
        consigne: "Réponds par le numéro de la droite (1, 2 ou 3).",
        corrige: "{explic} : c'est la droite <strong>d<sub>{n}</sub></strong>.",
        erreurs: [{ si: "la droite de pente opposée", message: "Cette droite a la bonne ordonnée à l'origine, mais pas le bon sens : vérifie le signe de a." },
                  { si: "la droite parallèle", message: "Cette droite a la bonne pente, mais elle ne coupe pas l'axe des ordonnées au bon endroit." }],
        variantes: [
          { nom: "Trois droites bien différentes", cle: "differentes", poids: 8,
            enonces: ["Parmi les droites tracées ci-dessous, laquelle a pour équation y = {eq} ?"] },
          { nom: "Droites proches (même b ou parallèles)", cle: "proches",
            enonces: ["Parmi les droites tracées ci-dessous, laquelle a pour équation y = {eq} ?"] },
          { nom: "Un point et le coefficient directeur", cle: "point",
            enonces: ["Parmi les droites tracées ci-dessous, laquelle passe par le point {point} et a pour coefficient directeur {a} ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const PENTES = [-3, -2, -1, -0.5, 0.5, 1, 2, 3];
        for (let essai = 0; essai < 200; essai++) {
          const bonne = { a: choix(PENTES), b: entier(-3, 3) };
          let autres;
          if (v === "proches") {
            const opp = { a: -bonne.a, b: bonne.b };
            let par; do { par = { a: bonne.a, b: entier(-3, 3) }; } while (par.b === bonne.b);
            autres = [opp, par];
          } else {
            autres = [];
            while (autres.length < 2) {
              const d = { a: choix(PENTES), b: entier(-3, 3) };
              if ([bonne].concat(autres).some(function (e) { return e.a === d.a || e.b === d.b; })) continue;
              autres.push(d);
            }
          }
          const liste = M.melanger([bonne].concat(autres));
          const n = liste.indexOf(bonne) + 1;
          const nom = function (i) { return '<tspan font-style="italic">d</tspan><tspan font-size="9" dy="3">' + i + '</tspan>'; };
          const g = { x: [-5, 5], y: [-5, 5], droites: liste.map(function (d, i) { return { a: d.a, b: d.b, nom: nom(i + 1) }; }) };
          let px = 0;
          if (v === "point") { px = choix([-2, -1, 1, 2]); if (!Number.isInteger(bonne.a * px)) px *= 2; }
          const py = bonne.a * px + bonne.b;
          if (Math.abs(py) > 4) continue;
          const idx = function (pred) { const k = liste.findIndex(pred); return k < 0 ? null : k + 1; };
          const explic = v === "point"
            ? "On place le point (" + nombre(px) + " ; " + nombre(py) + "), puis on avance de " + (Number.isInteger(bonne.a) ? "1 : on " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(bonne.a)) : "2 : on " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(2 * bonne.a)))
            : "Elle coupe l'axe des ordonnées en " + nombre(bonne.b) + " et elle " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(bonne.a)) + " quand x augmente de 1";
          return fabriquer(t.V, opts, { eq: poly([bonne.b, bonne.a, 0]), n: String(n), a: nombre(bonne.a), b: nombre(bonne.b), point: "(" + nombre(px) + " ; " + nombre(py) + ")", explic: explic },
            { graphique: g, type: "nombre", reponse: n,
              erreurs: [idx(function (d) { return d.a === -bonne.a && d.b === bonne.b; }), idx(function (d) { return d.a === bonne.a && d.b !== bonne.b; })] });
        }
      }
    }
  ];
})();
