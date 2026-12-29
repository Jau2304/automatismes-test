"use strict";

/* ============================================================
   THÈME : GÉNÉRALITÉS SUR LES FONCTIONS
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_FONCTIONS = (function () {
  const { entier, choix, nombre, arrondi, cap, melanger } = M;
  const { tirerVariante, fabriquer, fracTexte, fracHTML, rel, poly, affine, nz, CF, CG, SVG_CG, INF, intervalleTexte,
          courbeAleatoire, antecedentsNoeuds, toucheSansTraverser, ensembleSigne, signesCourbe, complement, SYMB,
          partiesMonotones, texteSolutions, INTRO_COURBE, graphiqueCourbe, substitution, valeursTermes, evalPoly } = OUTILS;

  const COURBE = { role: "la courbe tracée", liste: [
    "un point à chaque abscisse entière, d'ordonnée entière entre −4 et 6",
    "définie sur [−4 ou −3 ; 4 ou 5]",
    "2 ou 3 parties monotones (montées et descentes) ; entre deux points, la courbe ne fait pas de bosse : toutes les lectures tombent sur des points du quadrillage"] };
  function nouvelleCourbe() { return courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6); }
  function domaine(noeuds) { return intervalleTexte(noeuds[0][0], noeuds[noeuds.length - 1][0]); }
  const TROU_INTRO = "« On a tracé ci-dessous la courbe C<sub>f</sub> d'une fonction f définie sur [a ; b]. »";

  return [

    /* ---------- 0. Image, antécédent, courbe : le vocabulaire ---------- */
    {
      id: "fct-vocabulaire",
      titre: "Image, antécédent : traduire",
      fiche: `
        <p>Une même information sur une fonction f peut s'écrire de plusieurs façons. Si f(3) = −1 :</p>
        <p class="exemple">· −1 est l'<strong>image</strong> de 3 par f (ou : 3 a pour image −1) ;<br>
          · 3 est un <strong>antécédent</strong> de −1 par f ;<br>
          · le point de coordonnées (3 ; −1) est sur la <strong>courbe</strong> de f ;<br>
          · 3 est une <strong>solution</strong> de l'équation f(x) = −1.</p>
        <p>Pour ne pas se tromper, on repère le nombre de départ (celui qu'on met dans f, l'abscisse) et le nombre d'arrivée (le résultat, l'ordonnée). L'image est toujours le nombre d'arrivée ; l'antécédent, le nombre de départ.</p>
        <div class="exemple"><strong>Exemple 1</strong> : « 5 a pour image 0 par g ».<br>
          Le départ est 5, l'arrivée est 0.<br>
          On écrit g(5) = 0 : 5 est un antécédent de 0, et le point (5 ; 0) est sur la courbe de g.</div>
        <div class="exemple"><strong>Exemple 2</strong> : « −3 est une solution de f(x) = −2 ».<br>
          Le départ est −3 (la valeur de x), l'arrivée est −2.<br>
          On écrit f(−3) = −2 : −2 est l'image de −3.</div>`,
      modele: {
        valeurs: {
          nombres: { role: "le départ a et l'arrivée b", liste: ["entiers de −9 à 9, différents"] },
          phrases: { role: "les phrases proposées", liste: ["quatre phrases parmi : f(a) = b, image, « a pour image », antécédent, point de la courbe, solution d'équation", "les fausses échangent a et b ; une à trois phrases justes"] }
        },
        calculs: ["aucun : on repère le départ et l'arrivée"],
        trous: { info: "l'information donnée", a: "le départ", b: "l'arrivée", egalite: "l'égalité f(a) = b", justes: "les phrases justes" },
        enonces: ["On sait que {info}. Coche toutes les phrases qui disent la même chose."],
        consigne: "Plusieurs réponses peuvent être justes.",
        reponse: "{justes}",
        corrige: "Le départ est {a}, l'arrivée est {b} : l'information s'écrit {egalite}.<br>Les phrases justes sont : <strong>{justes}</strong>.",
        variantes: [
          { nom: "Information donnée par une égalité", cle: "egalite" },
          { nom: "Information donnée par une image", cle: "image" },
          { nom: "Information donnée par un antécédent", cle: "antecedent" },
          { nom: "Information donnée par un point de la courbe", cle: "courbe" },
          { nom: "Information donnée par une équation", cle: "equation" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b; do { a = entier(-9, 9); b = entier(-9, 9); } while (a === b);
        const n = nombre, f = choix(["f", "g", "h"]);
        const formes = {
          egalite: function (x, y) { return f + "(" + n(x) + ") = " + n(y); },
          image: function (x, y) { return n(y) + " est l'image de " + n(x) + " par " + f; },
          apourimage: function (x, y) { return n(x) + " a pour image " + n(y) + " par " + f; },
          antecedent: function (x, y) { return n(x) + " est un antécédent de " + n(y) + " par " + f; },
          courbe: function (x, y) { return "le point (" + n(x) + " ; " + n(y) + ") est sur la courbe de " + f; },
          equation: function (x, y) { return n(x) + " est une solution de l'équation " + f + "(x) = " + n(y); }
        };
        const cle = v === "image" ? choix(["image", "apourimage"]) : v;
        const info = "« " + formes[cle](a, b) + " »";
        const autres = Object.keys(formes).filter(function (k) { return k !== cle && !(cle === "image" && k === "apourimage") && !(cle === "apourimage" && k === "image"); });
        const nbJustes = choix([1, 2, 2, 3]);
        // majuscule en début de phrase, sauf devant le nom de la fonction (h(0) = 7)
        const maj = function (p) { return /^le /.test(p) ? cap(p) : p; };
        const justes = melanger(autres).slice(0, nbJustes).map(function (k) { return maj(formes[k](a, b)); });
        const fausses = melanger(Object.keys(formes)).slice(0, 4 - nbJustes).map(function (k) { return maj(formes[k](b, a)); });
        const liste = melanger(justes.concat(fausses));
        const repTxt = liste.filter(function (c) { return justes.indexOf(c) >= 0; });
        const q = fabriquer(Object.assign({}, t.V, { erreurs: [] }), opts,
          { info: info, a: n(a), b: n(b), egalite: f + "(" + n(a) + ") = " + n(b), justes: repTxt.map(function (c) { return "« " + c + " »"; }).join(", ") },
          { type: "etapes", parties: [], choix: liste, multi: true, reponse: repTxt.join("+"), saisieAttendue: repTxt.join("+") });
        // messages : une fausse cochée, puis une juste oubliée
        q.erreurs = fausses.map(function (c) { return ["+" + c, "« " + c + " » échange le départ et l'arrivée : le départ est " + n(a) + ", l'arrivée est " + n(b) + "."]; })
          .concat(justes.map(function (c) { return ["-" + c, "« " + c + " » dit aussi la même chose : " + f + "(" + n(a) + ") = " + n(b) + "."]; }));
        return q;
      }
    },

    /* ---------- 1. Calculer une image ---------- */
    {
      id: "fct-image",
      titre: "Calculer une image avec la formule",
      fiche: `
        <p>L'image de a par f est f(a) : on remplace x par a dans la formule.</p>
        <div class="formule">f(x) = 2x² − 3 &nbsp;→&nbsp; f(−2) = 2 × (−2)² − 3 = 5</div>
        <p>Un point de la courbe de f d'abscisse a a pour ordonnée f(a).</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On remplace x par le nombre <strong>entre parenthèses</strong>, surtout s'il est négatif.<br>
          Priorités : le carré d'abord, puis les multiplications, puis les additions.<br>
          (−2)² = (−2) × (−2) = 4 : le carré d'un nombre négatif est positif.</p>
        <p class="piege"><strong>Piège</strong> : 2 × (−2)² = 2 × 4 = 8, et pas (2 × (−2))² = 16.</p>`,
      modele: {
        valeurs: {
          x0: { role: "le nombre dont on calcule l'image", liste: ["négatif (de −4 à −1) trois fois sur cinq", "sinon de 0 à 5"] },
          coefficients: { role: "coefficients de f", liste: ["nombres de −9 à 9, non nuls (de −6 à 6 pour le coefficient de x en variante 3)", "coefficient de x² : 1, 2, 3, −1 ou −2 (1, 2, −1 ou 3 en variante 3)"] }
        },
        calculs: ["f(x0) calculé directement"],
        trous: { f: "l'expression de f", x0: "x0", x0Rel: "x0 entre parenthèses s'il est négatif", x0c: "x0²",
                 prefixe: "« L'ordonnée de A est f(x0). » avec la formulation 2, rien sinon",
                 subst: "x remplacé par x0 dans la formule", valeurs: "les termes calculés", r: "le résultat" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Calculer f({x0}).",
                  "Soit f la fonction définie par f(x) = {f}. Le point A d'abscisse {x0} appartient à la courbe de f. Quelle est son ordonnée ?"],
        reponse: "{r}",
        corrige: "{prefixe}f({x0}) = {subst} = {valeurs} = <strong>{r}</strong>.",
        astuces: { selon: "x0 et la présence d'un x²", carte: [
          { cle: "carre-negatif", quand: "x0 < 0 et f contient x²", texte: "({x0})² = ({x0}) × ({x0}) = {x0c} : le carré d'un nombre négatif est positif." },
          { cle: "negatif", quand: "x0 < 0 sans x²", texte: "On remplace x par {x0Rel} entre parenthèses, et on applique la règle des signes." },
          { cle: "autre", quand: "x0 ≥ 0", texte: null }] },
        erreurs: [
          { si: "le carré de x0 compté négatif", message: "Attention : ({x0})² = {x0c}. Le carré d'un nombre négatif est positif." },
          { si: "(coefficient × x0)² au lieu de coefficient × x0²", message: "Le carré porte seulement sur x : on calcule {x0Rel}² d'abord, puis on multiplie par le coefficient." },
          { si: "erreur de signe sur le terme en x", message: "Attention au signe du terme en x quand x est négatif." }],
        variantes: [
          { nom: "f affine : ax + b", cle: "affine", poids: 2 },
          { nom: "f(x) = ax² + c", cle: "carre", poids: 2 },
          { nom: "f(x) = ax² + bx + c", cle: "complet" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        const c = cle === "affine" ? [nz(-9, 9), nz(-5, 5), 0] : cle === "carre" ? [nz(-9, 9), 0, choix([1, 2, 3, -1, -2])] : [nz(-9, 9), nz(-6, 6), choix([1, 2, -1, 3])];
        const x0 = Math.random() < 0.6 ? -entier(1, 4) : entier(0, 5), r = evalPoly(c, x0);
        const i = opts.enonce !== undefined ? opts.enonce : (Math.random() < 0.3 ? 1 : 0);
        const v = { f: poly(c), x0: nombre(x0), x0Rel: rel(x0), x0c: String(x0 * x0), prefixe: i === 1 ? "L'ordonnée de A est f(" + nombre(x0) + "). " : "",
                    subst: substitution(c, x0), valeurs: valeursTermes(c, x0), r: nombre(r) };
        return fabriquer(t.V, Object.assign({}, opts, { enonce: i }), v, {
          type: "nombre", reponse: r,
          astuce: { cle: x0 < 0 ? (c[2] ? "carre-negatif" : "negatif") : "autre" },
          erreurs: [c[2] && x0 < 0 ? evalPoly([c[0], c[1], -c[2]], x0) : null,
                    c[2] && Math.abs(c[2]) !== 1 ? c[0] + c[1] * x0 + Math.pow(c[2] * x0, 2) : null,
                    c[1] && x0 < 0 ? c[0] - c[1] * x0 + c[2] * x0 * x0 : null]
        });
      }
    },

    /* ---------- 2. Calculer un antécédent ---------- */
    {
      id: "fct-antecedent",
      titre: "Calculer un antécédent avec la formule",
      fiche: `
        <p>Un antécédent de k par f est un nombre x tel que f(x) = k : on <strong>résout l'équation</strong> f(x) = k.</p>
        <div class="formule">f(x) = 3x − 2 ; antécédent de 10 : 3x − 2 = 10 → 3x = 12 → x = 4</div>
        <p class="exemple"><strong>Avec un carré</strong><br>
          f(x) = x² + 1 ; antécédents de 10 : x² + 1 = 10 → x² = 9 → x = 3 ou x = −3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Vérifie en calculant l'image de ta réponse : f(4) = 3 × 4 − 2 = 10 ✔.</p>
        <p class="piege"><strong>Piège</strong> : ne pas confondre avec l'image. L'image de 10 est f(10) ; un antécédent de 10 est un x tel que f(x) = 10.</p>`,
      modele: {
        valeurs: {
          affine: { role: "f(x) = ax + b (variantes 1 et 2)", liste: ["a de −6 à 6, non nul (2, 3, 4, 5, −2 ou −3 en variante 2)", "b de −9 à 9, non nul", "variante 1 : solution entière de −8 à 8", "variante 2 : k de −15 à 15 choisi pour une solution non entière"] },
          carre: { role: "f(x) = x² + c (variante 3)", liste: ["c de −9 à 9, non nul", "solutions ± s, s de 1 à 7"] }
        },
        calculs: ["k est calculé à partir de la solution choisie"],
        trous: { f: "l'expression de f", k: "le nombre dont on cherche l'antécédent", ax: "le terme en x", kb: "k − b", opB: "« soustrait b » ou « ajoute |b| »", a: "a", aRel: "a entre parenthèses",
                 s: "solution", sHTML: "solution sur deux étages", verif: "vérification « f(s) = … = k »", c: "c avec son signe", s2: "s²", sol: "les deux solutions" },
        variantes: [
          { nom: "f affine, solution entière", cle: "entier", poids: 12,
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer l'antécédent de {k} par f."], reponse: "{s}",
            corrige: "On résout {f} = {k}. {ax} = {k} − {bRel} = {kb}, donc x = {kb} ÷ {aRel} = <strong>{sHTML}</strong>.",
            astuce: "Vérifie : {verif}.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. Un antécédent de {k} est un nombre x tel que f(x) = {k}." },
                      { si: "(k + b) ÷ a", message: "Pour isoler le terme en x, on {opB} aux deux membres." }] },
          { nom: "f affine, solution fractionnaire", cle: "fraction",
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer l'antécédent de {k} par f."], reponse: "{s}",
            corrige: "On résout {f} = {k}. {ax} = {k} − {bRel} = {kb}, donc x = {kb} ÷ {aRel} = <strong>{sHTML}</strong>.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. Un antécédent de {k} est un nombre x tel que f(x) = {k}." },
                      { si: "(k + b) ÷ a", message: "Pour isoler le terme en x, on {opB} aux deux membres." }] },
          { nom: "f(x) = x² + c (deux antécédents)", cle: "carre", poids: 2,
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer les antécédents de {k} par f."], reponse: "{sol}",
            consigne: "Donne tous les antécédents, séparés par « ; ».",
            corrige: "On résout {f} = {k}, soit x² = {s2}. Donc x = {s} ou x = −{s}. Réponse : <strong>{sol}</strong>.",
            astuce: "Vérifie : {s}² {c} = {k} et (−{s})² {c} = {k}.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. On cherche les x tels que f(x) = {k}." },
                      { si: "s seulement", message: "N'oublie pas la solution négative : (−{s})² = {s2} aussi." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "carre") {
          const c = nz(-9, 9), s = entier(1, 7), k = s * s + c;
          return fabriquer(t.V, opts, { f: "x² " + (c > 0 ? "+ " + c : "− " + (-c)), k: nombre(k), s: String(s), s2: String(s * s), c: c > 0 ? "+ " + c : "− " + (-c), sol: s + " ; −" + s },
            { type: "solutions", reponse: [s, -s], erreurs: [[k * k + c], [s]] });
        }
        const a = cle === "fraction" ? choix([2, 3, 4, 5, -2, -3]) : nz(-6, 6), b = nz(-9, 9);
        let s, k;
        if (cle === "entier") { s = nz(-8, 8); k = a * s + b; }
        else { do { k = entier(-15, 15); } while ((k - b) % a === 0); s = (k - b) / a; }
        return fabriquer(t.V, opts, {
          f: affine(a, b), k: nombre(k), ax: a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x", b: nombre(b), opB: b > 0 ? "soustrait " + b : "ajoute " + (-b), bRel: rel(b), kb: nombre(k - b),
          a: nombre(a), aRel: rel(a), s: fracTexte(k - b, a), sHTML: fracHTML(k - b, a),
          verif: Number.isInteger(s) ? "f(" + nombre(s) + ") = " + nombre(a) + " × " + rel(s) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(k) : ""
        }, { type: "fraction", reponse: s, erreurs: [a * k + b, arrondi((k + b) / a)] });
      }
    },

    /* ---------- 2 bis. Un point est-il sur la courbe ? ---------- */
    {
      id: "fct-point-courbe",
      titre: "Un point est-il sur la courbe ?",
      fiche: `
        <div class="formule">Le point A(a ; b) appartient à la courbe de f lorsque f(a) = b</div>
        <p>On calcule l'image de l'abscisse du point avec la formule, puis on compare le résultat à l'ordonnée du point.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = x² − 2x − 3 ; le point A(5 ; 12) est-il sur C<sub>f</sub> ?<br>
          f(5) = 5² − 2 × 5 − 3<br>
          f(5) = 25 − 10 − 3 = 12<br>
          f(5) = 12, l'ordonnée de A : A appartient à C<sub>f</sub>.</div>
        <div class="exemple"><strong>Exemple 2</strong> : même fonction ; le point B(−3 ; 10) est-il sur C<sub>f</sub> ?<br>
          f(−3) = (−3)² − 2 × (−3) − 3<br>
          f(−3) = 9 + 6 − 3 = 12<br>
          f(−3) = 12 ≠ 10 : B n'appartient pas à C<sub>f</sub>.</div>`,
      modele: {
        valeurs: {
          f: { role: "la fonction", liste: ["variante 1 : affine, a et b de −6 à 6", "variante 2 : ax² + bx + c, coefficients de −5 à 5", "variante 3 : (ax + b)/(x + c), valeur entière au point testé"] },
          point: { role: "le point", liste: ["abscisse entière de −5 à 5", "sur la courbe une fois sur deux ; sinon ordonnée décalée de 1 à 3, ou coordonnées échangées"] }
        },
        calculs: ["f(a), comparé à l'ordonnée du point"],
        trous: { f: "l'expression de f", P: "le point", a: "son abscisse", b: "son ordonnée", lignes: "le calcul de f(a)", r: "f(a)", conclusion: "la conclusion", tout: "les réponses attendues" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Calculer f({a}), puis dire si le point {P} appartient à la courbe C<sub>f</sub>."],
        consigne: "Remplis la case, puis choisis oui ou non.",
        reponse: "{tout}",
        corrige: "{lignes}{conclusion}",
        erreurs: [{ si: "bon calcul, mauvaise conclusion", message: "Ton calcul est juste. Le point est sur la courbe quand f(a) est égal à son ordonnée, et seulement dans ce cas." }],
        variantes: [
          { nom: "Fonction affine", cle: "affine", poids: 2 },
          { nom: "Second degré", cle: "carre", poids: 3 },
          { nom: "Quotient", cle: "quotient" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle, oui = Math.random() < 0.5;
        for (;;) {
          const a = entier(-5, 5);
          let fT, r, lignes;
          if (v === "quotient") {
            const p = nz(-4, 4), q = entier(-6, 6), c = nz(-5, 5);
            if (a + c === 0 || (p * a + q) % (a + c) !== 0) continue;
            r = (p * a + q) / (a + c);
            const num = affine(p, q), den = affine(1, c);
            fT = '<span class="frac"><span>' + num + '</span><span>' + den + '</span></span>';
            lignes = "f(" + nombre(a) + ") = " + '<span class="frac"><span>' + (p === 1 ? "" : p === -1 ? "−" : nombre(p) + " × ") + rel(a) + (q ? (q < 0 ? " − " : " + ") + Math.abs(q) : "") + '</span><span>' + nombre(a) + (c < 0 ? " − " : " + ") + Math.abs(c) + '</span></span>' +
              " = " + '<span class="frac"><span>' + nombre(p * a + q) + '</span><span>' + nombre(a + c) + '</span></span>' + " = " + nombre(r) + "<br>";
          } else {
            const co = v === "affine" ? [nz(-6, 6), nz(-6, 6)] : [entier(-5, 5), entier(-5, 5), nz(-3, 3)];
            fT = poly(co); r = evalPoly(co, a);
            if (Math.abs(r) > 60) continue;
            lignes = "f(" + nombre(a) + ") = " + substitution(co, a) + "<br>f(" + nombre(a) + ") = " + valeursTermes(co, a) + " = " + nombre(r) + "<br>";
          }
          let b = r;
          if (!oui) b = a !== r && Math.random() < 0.25 ? a : r + choix([-3, -2, -1, 1, 2, 3]);
          if (!oui && b === r) continue;
          const P = "A(" + nombre(a) + "\u00a0;\u00a0" + nombre(b) + ")", rep = oui ? "oui" : "non";
          const conclusion = oui ? "f(" + nombre(a) + ") = " + nombre(r) + ", l'ordonnée de A : A <strong>appartient</strong> à C<sub>f</sub>."
            : "f(" + nombre(a) + ") = " + nombre(r) + " ≠ " + nombre(b) + " : A <strong>n'appartient pas</strong> à C<sub>f</sub>.";
          const err = r !== b ? [[b, "Tu as donné l'ordonnée du point. Il faut calculer f(" + nombre(a) + ") avec la formule."]] : [];
          if (a < 0 && v !== "quotient") err.push([-r, "Attention aux signes quand x est négatif : mets-le entre parenthèses."]);
          return fabriquer(t.V, opts, { f: fT, P: P, a: nombre(a), b: nombre(b), lignes: lignes, r: nombre(r), conclusion: conclusion, tout: "f(" + nombre(a) + ") = " + nombre(r) + " ; " + rep },
            { type: "etapes", parties: [{ titre: "f(" + nombre(a) + ")", type: "nombre", reponse: r, erreurs: err.filter(function (e) { return e[0] !== r; }), aide: "Remplace x par " + nombre(a) + " dans la formule, entre parenthèses s'il est négatif." }],
              titreChoix: "A appartient-il à la courbe ?", choix: ["oui", "non"], reponse: rep, erreurs: [oui ? "non" : "oui"], saisieAttendue: r + "|" + rep });
        }
      }
    },

    /* ---------- 2 ter. Ensemble de définition ---------- */
    {
      id: "fct-definition",
      titre: "Ensemble de définition",
      fiche: `
        <p>L'<strong>ensemble de définition</strong> d'une fonction f est l'ensemble des nombres x qui ont une image par f.</p>
        <p class="exemple">· Sur une courbe, il se lit sur l'axe des abscisses : de l'abscisse du point le plus à gauche à celle du point le plus à droite.<br>
          · Pour un quotient, une <strong>valeur interdite</strong> est un nombre qui annule le dénominateur : il n'a pas d'image, car on ne divise pas par 0.</p>
        <div class="exemple"><strong>Exemple 1</strong> : la courbe de f va du point (−3 ; 1) au point (5 ; −2).<br>
          Les abscisses vont de −3 à 5, extrémités comprises.<br>
          f est définie sur [−3 ; 5].</div>
        <div class="exemple"><strong>Exemple 2</strong> : g(x) = <span class="frac"><span>x + 4</span><span>x − 2</span></span><br>
          x − 2 = 0<br>
          x = 2 &nbsp;(on ajoute 2 aux deux membres)<br>
          2 est la valeur interdite : g est définie sur ℝ privé de 2.</div>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          quotient: { role: "variante 2 : le quotient", liste: ["(ax + b)/(cx + d), c de 1 à 3, valeur interdite entière ou fractionnaire"] }
        },
        calculs: ["lecture des abscisses extrêmes, ou résolution de « dénominateur = 0 »"],
        trous: { lignes: "le raisonnement", sol: "la réponse", g: "le quotient" },
        reponse: "{sol}",
        variantes: [
          { nom: "Lire l'ensemble de définition sur une courbe", cle: "lecture", poids: 2,
            enonces: ["On a tracé ci-dessous la courbe " + CF + " d'une fonction f. Quel est son ensemble de définition ?"],
            consigne: "Réponds par un intervalle, par exemple [−2 ; 3].",
            corrige: "{lignes}f est définie sur <strong>{sol}</strong>.",
            erreurs: [{ si: "ordonnées lues au lieu des abscisses", message: "L'ensemble de définition se lit sur l'axe des abscisses (horizontal) : ce sont les valeurs de x." }] },
          { nom: "Valeur interdite d'un quotient", cle: "interdite", poids: 2,
            enonces: ["Soit g la fonction définie par g(x) = {g}. Quelle est la valeur interdite ?"],
            consigne: "Donne la valeur (une fraction si besoin).",
            corrige: "{lignes}La valeur interdite est <strong>{sol}</strong>.",
            erreurs: [{ si: "le numérateur annulé", message: "C'est le dénominateur qui ne doit pas être nul (on ne divise pas par 0), pas le numérateur." },
                      { si: "erreur de signe", message: "Attention au signe : résous l'équation « dénominateur = 0 »." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "lecture") {
          const noeuds = nouvelleCourbe(), a = noeuds[0], b = noeuds[noeuds.length - 1];
          const ys = noeuds.map(function (p) { return p[1]; }), mi = Math.min.apply(null, ys), ma = Math.max.apply(null, ys);
          return fabriquer(t.V, opts, { sol: intervalleTexte(a[0], b[0]),
              lignes: "La courbe va du point (" + nombre(a[0]) + " ; " + nombre(a[1]) + ") au point (" + nombre(b[0]) + " ; " + nombre(b[1]) + ") : les abscisses vont de " + nombre(a[0]) + " à " + nombre(b[0]) + ", extrémités comprises.<br>" },
            { graphique: graphiqueCourbe(noeuds), type: "intervalle", reponse: [{ a: a[0], b: b[0], fa: true, fb: true }],
              erreurs: [mi === a[0] && ma === b[0] ? null : [{ a: mi, b: ma, fa: true, fb: true }]] });
        }
        let p, q, c, d;
        do { p = nz(-4, 4); q = entier(-9, 9); c = choix([1, 1, 1, 2, 3]); d = nz(-9, 9); } while (p * d === q * c || (c > 1 && d % c === 0 && Math.random() < 0.5));
        const zN = fracTexte(-d, c), zH = fracHTML(-d, c), z = -d / c;
        const g = '<span class="frac"><span>' + affine(p, q) + '</span><span>' + affine(c, d) + '</span></span>';
        let lignes = affine(c, d) + " = 0<br>" + (c === 1 ? "x" : c + "x") + " = " + nombre(-d) + " &nbsp;(on " + (d > 0 ? "soustrait " + d : "ajoute " + (-d)) + " aux deux membres)<br>";
        if (c !== 1) lignes += "x = " + zH + " &nbsp;(on divise les deux membres par " + c + ")<br>";
        lignes += "Le dénominateur s'annule pour x = " + zH + ".<br>";
        const errs = [-q / p, -z];   // numérateur annulé, erreur de signe
        return fabriquer(t.V, opts, { g: g, lignes: lignes, sol: zN },
          { type: "nombre", reponse: z, erreurs: errs.map(function (e) { return e === null || M.proche(e, z) ? null : e; }) });
      }
    },

    /* ---------- 3. Lire une image ---------- */
    {
      id: "fct-lire-image",
      titre: "Lire une image sur une courbe",
      fiche: `
        <p>Pour lire l'image de a :</p>
        <p class="exemple">1. On place a sur l'axe des <strong>abscisses</strong> (horizontal).<br>
          2. On monte (ou on descend) verticalement jusqu'à la courbe.<br>
          3. On lit l'<strong>ordonnée</strong> du point obtenu sur l'axe vertical : c'est f(a).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Suis une ligne du quadrillage avec le doigt pour ne pas te décaler.</p>
        <p class="piege"><strong>Piège</strong> : l'image se lit sur l'axe vertical. Ne pas confondre avec un antécédent, qui se lit sur l'axe horizontal.</p>`,
      modele: {
        valeurs: { courbe: COURBE, a: { role: "le nombre dont on lit l'image", liste: ["une abscisse entière de la courbe, au hasard"] } },
        calculs: ["l'image est l'ordonnée du point de la courbe d'abscisse a"],
        trous: { intro: TROU_INTRO, a: "le nombre", y: "son image" },
        enonces: ["{intro}Lire graphiquement l'image de {a} par f.", "{intro}Déterminer graphiquement f({a})."],
        reponse: "{y}",
        corrige: "On part de x = {a} sur l'axe des abscisses, on rejoint la courbe verticalement, puis on lit l'ordonnée du point : f({a}) = <strong>{y}</strong>.",
        erreurs: [{ si: "un antécédent de a (lecture à l'envers)", message: "Tu as lu un antécédent de {a} (sur l'axe horizontal). L'image de {a} se lit sur l'axe vertical." }]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), noeuds = nouvelleCourbe(), p = choix(noeuds), a = p[0], y = p[1];
        const ant = noeuds.filter(function (q) { return q[1] === a; });
        return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), a: nombre(a), y: nombre(y) },
          { graphique: graphiqueCourbe(noeuds), type: "nombre", reponse: y, erreurs: [ant.length ? ant[0][0] : null] });
      }
    },

    /* ---------- 4. Lire des antécédents ---------- */
    {
      id: "fct-lire-antecedents",
      titre: "Lire des antécédents sur une courbe",
      fiche: `
        <p>Pour lire les antécédents de k :</p>
        <p class="exemple">1. On place k sur l'axe des <strong>ordonnées</strong> (vertical).<br>
          2. On trace la droite horizontale y = k.<br>
          3. On lit les <strong>abscisses</strong> de tous les points où elle coupe la courbe.</p>
        <p>Il peut y avoir 0, 1, 2 antécédents ou plus.</p>
        <p class="piege"><strong>Piège</strong> : ne pas en oublier ! Parcours toute la courbe, de gauche à droite.</p>`,
      modele: {
        valeurs: { courbe: COURBE, k: { role: "le nombre dont on lit les antécédents", liste: ["une ordonnée d'un point de la courbe", "on garde k si tous ses antécédents sont sur des points du quadrillage, et s'il y en a de 1 à 3"] } },
        calculs: ["les antécédents sont les abscisses des points de la courbe d'ordonnée k"],
        trous: { intro: TROU_INTRO, k: "le nombre", lesOuLe: "« les » s'il y a plusieurs antécédents, sinon « le ou les »", sol: "les antécédents", nb: "leur nombre" },
        enonces: ["{intro}Lire graphiquement {lesOuLe} antécédents de {k} par f."],
        consigne: "Donne tous les antécédents, séparés par « ; ».",
        reponse: "{sol}",
        corrige: "On trace la droite horizontale y = {k} et on lit les abscisses des points d'intersection avec la courbe : <strong>{sol}</strong>.",
        astuces: { selon: "le nombre d'antécédents", carte: [
          { cle: "plusieurs", quand: "au moins deux antécédents", texte: "Il y a {nb} antécédents : parcours toute la courbe de gauche à droite." },
          { cle: "autre", quand: "un seul", texte: null }] },
        erreurs: [{ si: "l'image de k (lecture à l'envers)", message: "Tu as lu l'image de {k}. Les antécédents de {k} se lisent sur l'axe horizontal." }]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        for (let essai = 0; essai < 300; essai++) {
          const noeuds = nouvelleCourbe(), k = choix(noeuds)[1], ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || ant.length > 3) continue;
          const img = noeuds.find(function (q) { return q[0] === k; });
          return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), k: nombre(k), lesOuLe: ant.length > 1 ? "les" : "le ou les", sol: texteSolutions(ant), nb: String(ant.length) },
            { graphique: graphiqueCourbe(noeuds), type: "solutions", reponse: ant, astuce: { cle: ant.length > 1 ? "plusieurs" : "autre" },
              erreurs: [img ? [img[1]] : null] });
        }
      }
    },

    /* ---------- 5. Résoudre graphiquement une équation ---------- */
    {
      id: "fct-resoudre-equation",
      titre: "Résoudre graphiquement une équation",
      fiche: `
        <p><strong>f(x) = k</strong> : les solutions sont les abscisses des points de la courbe d'ordonnée k (on trace la droite y = k).</p>
        <p><strong>f(x) = 0</strong> : les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses.</p>
        <p><strong>f(x) = g(x)</strong> : les solutions sont les abscisses des points d'intersection des deux courbes.</p>
        <p class="piege"><strong>Piège</strong> : les solutions sont des abscisses (lues sur l'axe horizontal), pas des ordonnées.</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          k: { role: "second membre (variante 2)", liste: ["une ordonnée d'un point de la courbe, toutes les solutions sur des points du quadrillage, de 1 à 3 solutions"] },
          g: { role: "droite g (variante 3)", liste: ["g(x) = ax + b, a parmi −2, −1, 1, 2 et b de −3 à 4", "on garde la droite si les intersections (1 à 3) sont toutes sur des points du quadrillage"] }
        },
        calculs: ["les solutions sont les abscisses des points d'intersection"],
        trous: { intro: TROU_INTRO, k: "le second membre", sol: "les solutions" },
        consigne: "Donne toutes les solutions, séparées par « ; ».",
        reponse: "{sol}",
        variantes: [
          { nom: "f(x) = 0", cle: "zero", poids: 5,
            enonces: ["{intro}Résoudre graphiquement l'équation f(x) = 0."],
            corrige: "Les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses : <strong>{sol}</strong>.",
            erreurs: [] },
          { nom: "f(x) = k", cle: "k", poids: 7,
            enonces: ["{intro}Résoudre graphiquement l'équation f(x) = {k}."],
            corrige: "On trace la droite y = {k} ; les solutions sont les abscisses des points d'intersection : <strong>{sol}</strong>.",
            erreurs: [] },
          { nom: "f(x) = g(x)", cle: "g", poids: 3,
            enonces: ["{intro}On a aussi tracé la droite " + CG + " représentant la fonction g. Résoudre graphiquement l'équation f(x) = g(x)."],
            corrige: "Les solutions sont les abscisses des points d'intersection de " + CF + " et " + CG + " : <strong>{sol}</strong>.",
            erreurs: [{ si: "les ordonnées des points d'intersection", message: "Ce sont les ordonnées des points d'intersection. Les solutions sont leurs abscisses." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        for (let essai = 0; essai < 500; essai++) {
          const noeuds = nouvelleCourbe();
          if (cle !== "g") {
            const k = cle === "zero" ? 0 : choix(noeuds)[1], sol = antecedentsNoeuds(noeuds, k);
            if (!sol || !sol.length || sol.length > 3) continue;
            return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), k: nombre(k), sol: texteSolutions(sol) },
              { graphique: graphiqueCourbe(noeuds), type: "solutions", reponse: sol });
          }
          const a = choix([-2, -1, 1, 2]), b = entier(-3, 4), g = function (x) { return a * x + b; };
          const f = M.interpolation(noeuds);
          const sol = noeuds.filter(function (p) { return p[1] === g(p[0]); }).map(function (p) { return p[0]; });
          if (!sol.length || sol.length > 3) continue;
          let propre = true;
          for (let i = 0; i < noeuds.length - 1 && propre; i++) {
            let signe = 0;
            for (let s = 0.03; s < 0.98; s += 0.03) {
              const h = f(noeuds[i][0] + s) - g(noeuds[i][0] + s);
              if (Math.abs(h) < 1e-3 || (signe && Math.sign(h) !== signe)) { propre = false; break; }
              signe = Math.sign(h);
            }
          }
          if (!propre) continue;
          return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), sol: texteSolutions(sol) },
            { graphique: graphiqueCourbe(noeuds, { droites: [{ a: a, b: b, nom: SVG_CG }] }), type: "solutions", reponse: sol, erreurs: [sol.map(g)] });
        }
      }
    },

    /* ---------- 6. Inéquations, signe, tableau de signes ---------- */
    {
      id: "fct-inequations-signe",
      titre: "Lire un signe ou une inéquation",
      fiche: `
        <p><strong>f(x) &lt; k</strong> : on cherche les abscisses des points de la courbe situés <strong>strictement sous</strong> la droite y = k. Pour f(x) ≤ k, on ajoute les points <strong>sur</strong> la droite.</p>
        <p><strong>Signe de f</strong> : f est positive là où la courbe est au-dessus de l'axe des abscisses, négative là où elle est en dessous.</p>
        <p><strong>Tableau de signes</strong> : on lit directement les intervalles où f(x) est positif (+) ou négatif (−) ; f(x) = 0 aux valeurs marquées 0.</p>
        <p class="exemple"><strong>Crochets</strong><br>
          Inégalité stricte (&lt; ou &gt;) : la valeur où f(x) = k est exclue → crochet ouvert.<br>
          Inégalité large (≤ ou ≥) : elle est incluse → crochet fermé.<br>
          Plusieurs morceaux : on les réunit avec ∪.</p>
        <p class="piege"><strong>Piège</strong> : on répond avec des abscisses (axe horizontal).</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          k: { role: "second membre (variante 3)", liste: ["une ordonnée d'un point de la courbe, la courbe la traverse (sans la toucher seulement)"] },
          inegalite: { role: "symbole", liste: [">", "≥", "<", "≤"] },
          tableau: { role: "tableau de signes (variante 1)", liste: ["1 ou 2 valeurs où f s'annule (entiers de −4 à 4)", "signes alternés", "domaine fini 4 fois sur 5, ℝ (de −∞ à +∞) 1 fois sur 5"] }
        },
        calculs: ["l'ensemble des solutions est calculé à partir des signes"],
        trous: { intro: TROU_INTRO, domaine: "l'intervalle de définition (ou ℝ)", op: "le symbole d'inégalité", k: "le second membre", sol: "les solutions (intervalles)",
                 posneg: "« positive » ou « négative »", positifNegatif: "« positif (+) » ou « négatif (−) »", inclusion: "« en incluant / sans les valeurs où f(x) = 0 »",
                 position: "« sous » ou « au-dessus de »", positionAxe: "« au-dessus » ou « en dessous »", stricte: "« ou sur elle » (inégalité large) ou « (strictement) »",
                 zeros: "les abscisses où la courbe coupe la droite (ou l'axe)", inverse: "« négative » ou « positive »", positionInverse: "« au-dessus » ou « en dessous »" },
        reponse: "{sol}",
        format: "intervalle(s), réunis par ∪ ; les crochets sont contrôlés, sauf pour la variante 2 (signe lu sur la courbe)",
        variantes: [
          { nom: "Tableau de signes", cle: "tableau",
            enonces: ["Voici le tableau de signes d'une fonction f définie sur {domaine}. Résoudre l'inéquation f(x) {op} 0."],
            corrige: "On lit les intervalles où f(x) est {positifNegatif}, {inclusion} : S = <strong>{sol}</strong>.",
            astuces: { selon: "le symbole", carte: [
              { cle: "large", quand: "≥ ou ≤", texte: "Inégalité large ({op}) : crochets fermés aux valeurs où f(x) = 0." },
              { cle: "stricte", quand: "> ou <", texte: "Inégalité stricte ({op}) : crochets ouverts aux valeurs où f(x) = 0." }] },
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : on cherche où f(x) {op} 0." }] },
          { nom: "Signe lu sur la courbe", cle: "signe",
            enonces: ["{intro}Sur quel(s) intervalle(s) la fonction f est-elle {posneg} ?"],
            corrige: "f est {posneg} là où la courbe est {positionAxe} de l'axe des abscisses : <strong>{sol}</strong>.",
            astuce: "Repère d'abord les points où la courbe coupe l'axe des abscisses : x = {zeros}.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : là, f est {inverse}." }] },
          { nom: "f(x) ≤ g(x) : comparer deux courbes", cle: "fg",
            enonces: ["{intro}On a aussi tracé la droite " + CG + " représentant la fonction g. Résoudre graphiquement l'inéquation f(x) {op} g(x)."],
            corrige: "Les courbes se coupent en x = {zeros}. On garde les abscisses des points de " + CF + " situés {position} " + CG + "{stricte} : S = <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : ce sont les x où " + CF + " est {positionInverse} de " + CG + "." }] },
          { nom: "Inéquation lue sur la courbe", cle: "courbe",
            enonces: ["{intro}Résoudre graphiquement l'inéquation f(x) {op} {k}."],
            corrige: "On trace la droite y = {k}. On garde les abscisses des points de la courbe situés {position} cette droite{stricte} : S = <strong>{sol}</strong>.",
            astuces: { selon: "le symbole", carte: [
              { cle: "large", quand: "≥ ou ≤", texte: "La courbe coupe la droite y = {k} en x = {zeros}. Inégalité large : crochets fermés en ces valeurs." },
              { cle: "stricte", quand: "> ou <", texte: "La courbe coupe la droite y = {k} en x = {zeros}. Inégalité stricte : crochets ouverts en ces valeurs." }] },
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : ce sont les x où la courbe est {positionInverse}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "tableau") {
          const infini = t.rares, nbZeros = choix([1, 2, 2]);
          let z;
          do { z = [nz(-4, 4), nz(-4, 4)].slice(0, nbZeros).sort(function (u, w) { return u - w; }); } while (nbZeros === 2 && z[0] === z[1]);
          const debut = infini ? -INF : Math.min(z[0] - entier(1, 3), -1), fin = infini ? INF : Math.max(z[z.length - 1] + entier(1, 3), 1);
          const xs = [debut].concat(z, [fin]);
          let s = choix([1, -1]);
          const ss = [];
          for (let i = 0; i < xs.length - 1; i++) { ss.push(s); s = -s; }
          const sp = xs.map(function (x, i) { return i === 0 ? ss[0] : i === xs.length - 1 ? ss[ss.length - 1] : 0; });
          const op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(xs, sp, ss, op);
          const txt = function (x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); };
          return fabriquer(t.V, opts, {
            domaine: infini ? "ℝ" : intervalleTexte(debut, fin), op: SYMB[op], sol: M.texteIntervalles(sol),
            positifNegatif: op[0] === ">" ? "positif (+)" : "négatif (−)",
            inclusion: op.length === 2 ? "en incluant les valeurs où f(x) = 0" : "sans les valeurs où f(x) = 0"
          }, {
            tableau: { type: "signes", x: xs.map(txt), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: sp.map(function (w) { return w === 0; }) },
            type: "intervalle", reponse: sol, astuce: { cle: op.length === 2 ? "large" : "stricte" },
            erreurs: [ensembleSigne(xs, sp, ss, complement(op)) || []]
          });
        }
        if (cle === "fg") {
          for (let essai = 0; essai < 800; essai++) {
            const noeuds = nouvelleCourbe(), a = choix([-2, -1, 1, 2]), b = entier(-3, 4), g = function (x) { return a * x + b; };
            // f − g est affine entre deux nœuds : les points d'intersection doivent être des nœuds
            const diff = noeuds.map(function (p) { return [p[0], p[1] - g(p[0])]; });
            const ant = antecedentsNoeuds(diff, 0);
            if (!ant || !ant.length || ant.length > 3 || toucheSansTraverser(diff, 0)) continue;
            if (noeuds.some(function (p) { return Math.abs(g(p[0])) > 7; })) continue;
            const sg = signesCourbe(diff, 0), op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
            if (!sol || !sol.length) continue;
            const dessous = op[0] === "<";
            return fabriquer(t.V, opts, {
              intro: INTRO_COURBE(noeuds), op: SYMB[op], sol: M.texteIntervalles(sol), zeros: ant.map(nombre).join(" et x = "),
              position: dessous ? "sous" : "au-dessus de", stricte: op.length === 2 ? " ou sur elle" : " (strictement)", positionInverse: dessous ? "au-dessus" : "en dessous"
            }, { graphique: graphiqueCourbe(noeuds, { droites: [{ a: a, b: b, nom: SVG_CG }] }), type: "intervalle", reponse: sol,
                 erreurs: [ensembleSigne(sg.xs, sg.sp, sg.ss, complement(op)) || []] });
          }
        }
        for (let essai = 0; essai < 500; essai++) {
          const noeuds = nouvelleCourbe(), k = cle === "signe" ? 0 : choix(noeuds)[1];
          const ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || toucheSansTraverser(noeuds, k)) continue;
          const sg = signesCourbe(noeuds, k);
          if (cle === "signe") {
            const positive = Math.random() < 0.5, op = positive ? ">=" : "<=";
            const sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
            if (!sol || !sol.length) continue;
            return fabriquer(t.V, opts, {
              intro: INTRO_COURBE(noeuds), posneg: positive ? "positive" : "négative", positionAxe: positive ? "au-dessus" : "en dessous",
              sol: M.texteIntervalles(sol), zeros: ant.map(nombre).join(" et x = "), inverse: positive ? "négative" : "positive"
            }, { graphique: graphiqueCourbe(noeuds), type: "intervalle", souple: true, reponse: sol,
                 erreurs: [ensembleSigne(sg.xs, sg.sp, sg.ss, positive ? "<=" : ">=") || []] });
          }
          const op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
          if (!sol || !sol.length) continue;
          const dessous = op[0] === "<";
          return fabriquer(t.V, opts, {
            intro: INTRO_COURBE(noeuds), op: SYMB[op], k: nombre(k), sol: M.texteIntervalles(sol), zeros: ant.map(nombre).join(" et x = "),
            position: dessous ? "sous" : "au-dessus de", stricte: op.length === 2 ? " ou sur elle" : " (strictement)",
            positionInverse: dessous ? "au-dessus" : "en dessous"
          }, { graphique: graphiqueCourbe(noeuds), type: "intervalle", reponse: sol, astuce: { cle: op.length === 2 ? "large" : "stricte" },
               erreurs: [ensembleSigne(sg.xs, sg.sp, sg.ss, complement(op)) || []] });
        }
      }
    },

    /* ---------- 6 bis. Exploiter un tableau de signes ---------- */
    {
      id: "fct-exploiter-signes",
      titre: "Exploiter un tableau de signes",
      fiche: `
        <p>Un tableau de signes donne, pour chaque valeur de x, le <strong>signe de f(x)</strong> : + (positif), − (négatif) ou 0 (nul). Il ne donne pas les valeurs de f(x).</p>
        <p class="exemple">· Pour le signe de f(k), on repère l'intervalle qui contient k ;<br>
          · f(x) = 0 a pour solutions les valeurs marquées 0 ;<br>
          · on peut comparer f(u) et f(v) seulement si elles sont de signes différents : un nombre positif est plus grand qu'un nombre négatif.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f définie sur [−4 ; 7], avec − 0 + 0 − et des 0 en −1 et 3.<br>
          −3 est dans ]−4 ; −1[ : f(−3) est négatif.<br>
          0 est dans ]−1 ; 3[ : f(0) est positif.</div>
        <div class="exemple"><strong>Exemple 2</strong> : avec le même tableau, comparer f(1) et f(5), puis f(−2) et f(4).<br>
          f(1) est positif et f(5) est négatif : f(1) &gt; f(5).<br>
          f(−2) et f(4) sont tous deux négatifs : on ne peut pas les comparer avec le tableau.</div>`,
      modele: {
        valeurs: {
          tableau: { role: "le tableau de signes", liste: ["f définie sur [a ; b], 1 ou 2 valeurs où f s'annule (entiers de −4 à 4)", "signes alternés"] },
          nombres: { role: "les nombres testés", liste: ["entiers ou demi-entiers du domaine"] }
        },
        calculs: ["lecture du tableau"],
        trous: { domaine: "le domaine", k: "le nombre testé", u: "premier nombre", v: "second nombre", lieu: "l'intervalle qui le contient", sk: "son signe", su: "signe de f(u)", sv: "signe de f(v)", rep: "la réponse", sol: "les solutions" },
        reponse: "{rep}",
        variantes: [
          { nom: "Signe de f(k)", cle: "signe", poids: 2,
            enonces: ["Voici le tableau de signes d'une fonction f définie sur {domaine}. Quel est le signe de f({k}) ?"],
            corrige: "{lieu}f({k}) est <strong>{rep}</strong>.",
            erreurs: [{ si: "autre réponse", message: "Repère dans la ligne des x l'intervalle (ou la valeur) qui contient {k}, puis lis le signe en dessous." }] },
          { nom: "Comparer f(u) et f(v)", cle: "comparer", poids: 2,
            enonces: ["Voici le tableau de signes d'une fonction f définie sur {domaine}. Que peut-on dire de f({u}) et f({v}) ?"],
            corrige: "f({u}) est {su} et f({v}) est {sv}. Réponse : <strong>{rep}</strong>.",
            erreurs: [{ si: "autre réponse", message: "Un nombre positif est plus grand qu'un nombre négatif ; deux nombres de même signe ne se comparent pas avec le tableau." }] },
          { nom: "Résoudre f(x) = 0", cle: "zero",
            enonces: ["Voici le tableau de signes d'une fonction f définie sur {domaine}. Résoudre l'équation f(x) = 0."],
            consigne: "Donne toutes les solutions, séparées par « ; ».",
            reponse: "{sol}",
            corrige: "Les solutions sont les valeurs de x où f(x) vaut 0 dans le tableau : <strong>{sol}</strong>.",
            erreurs: [{ si: "les bornes du domaine", message: "Les bornes du domaine ne sont pas des solutions : on cherche les valeurs marquées 0." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const nbZeros = choix([1, 2, 2]);
        let z;
        do { z = [nz(-4, 4), nz(-4, 4)].slice(0, nbZeros).sort(function (u, w) { return u - w; }); } while (nbZeros === 2 && z[1] - z[0] < 2);
        const debut = Math.min(z[0] - entier(2, 4), -1), fin = Math.max(z[z.length - 1] + entier(2, 4), 1);
        const xs = [debut].concat(z, [fin]);
        let s0 = choix([1, -1]); const ss = [];
        for (let i = 0; i < xs.length - 1; i++) { ss.push(s0); s0 = -s0; }
        const mot = function (w) { return w > 0 ? "positif" : w < 0 ? "négatif" : "nul"; };
        const signeEn = function (x) { if (z.indexOf(x) >= 0) return 0; for (let i = 0; i < xs.length - 1; i++) if (x >= xs[i] && x <= xs[i + 1]) return ss[i]; };
        const iv = function (x) { if (z.indexOf(x) >= 0) return "f(x) vaut 0 en " + nombre(x) + ". "; for (let i = 0; i < xs.length - 1; i++) if (x > xs[i] && x < xs[i + 1] || x === xs[i] && i === 0 || x === xs[i + 1] && i === xs.length - 2) return nombre(x) + " est dans [" + nombre(xs[i]) + " ; " + nombre(xs[i + 1]) + "], où f(x) est " + mot(ss[i]) + ". "; };
        const tab = { type: "signes", x: xs.map(nombre), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: xs.map(function (x, i) { return i > 0 && i < xs.length - 1; }) };
        const domaine = intervalleTexte(debut, fin);
        const tirer = function () { const x = entier(2 * debut, 2 * fin) / 2; return x; };
        if (v === "signe") {
          let k; do { k = tirer(); } while (Math.random() < 0.7 && z.indexOf(k) >= 0);
          const sk = signeEn(k), rep = mot(sk);
          return fabriquer(t.V, opts, { domaine: domaine, k: nombre(k), lieu: iv(k), rep: rep },
            { tableau: tab, type: "choix", choix: ["positif", "négatif", "nul"], reponse: rep, erreurs: [["positif", "négatif", "nul"].filter(function (c) { return c !== rep; })[0]] });
        }
        if (v === "comparer") {
          let u, w; do { u = tirer(); w = tirer(); } while (u === w || z.indexOf(u) >= 0 || z.indexOf(w) >= 0);
          if (u > w) { const tmp = u; u = w; w = tmp; }
          const su = signeEn(u), sw = signeEn(w), U = nombre(u), W = nombre(w);
          const ch = ["f(" + U + ") > f(" + W + ")", "f(" + U + ") < f(" + W + ")", "on ne peut pas savoir"];
          const rep = su === sw ? ch[2] : su > sw ? ch[0] : ch[1];
          return fabriquer(t.V, opts, { domaine: domaine, u: U, v: W, su: mot(su), sv: mot(sw), rep: rep.replace("<", "&lt;").replace(">", "&gt;") },
            { tableau: tab, type: "choix", choix: ch, reponse: rep, saisieAttendue: rep, erreurs: [ch.filter(function (c) { return c !== rep; })[0]] });
        }
        return fabriquer(t.V, opts, { domaine: domaine, sol: texteSolutions(z), rep: texteSolutions(z) },
          { tableau: tab, type: "solutions", reponse: z, erreurs: [[debut, fin]] });
      }
    },

    /* ---------- 7. Extremums et variations ---------- */
    {
      id: "fct-extremums-variations",
      titre: "Lire un extremum ou des variations",
      fiche: `
        <p><strong>Maximum</strong> : la plus grande valeur de f(x), lue sur l'axe des ordonnées (le point le plus haut de la courbe). Il est <strong>atteint</strong> en une valeur de x, lue sur l'axe des abscisses.</p>
        <p><strong>Minimum</strong> : la plus petite valeur de f(x) (le point le plus bas).</p>
        <p><strong>Variations</strong> : f est croissante sur un intervalle si la courbe « monte » de gauche à droite, décroissante si elle « descend ».</p>
        <p class="exemple"><strong>Dans un tableau de variations</strong><br>
          Les flèches ↗ et ↘ donnent les variations ; les valeurs en haut et en bas sont les maximums et minimums.</p>
        <p class="piege"><strong>Piège</strong> : un maximum est une valeur de f(x). « Où est-il atteint ? » demande une valeur de x. Les intervalles de variation se lisent sur l'axe des abscisses.</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          support: { role: "ce qui est montré", liste: ["la courbe (6 fois sur 10)", "le tableau de variations de la même fonction (4 fois sur 10)"] },
          condition: { role: "condition", liste: ["maximum et minimum atteints une seule fois"] }
        },
        calculs: ["maximum, minimum et parties croissantes / décroissantes lus sur les points de la courbe"],
        trous: { intro: TROU_INTRO + " ou « Voici le tableau de variations d'une fonction f définie sur [a ; b]. »", domaine: "l'intervalle de définition",
                 val: "la valeur de l'extremum", x: "l'abscisse où il est atteint", sol: "les intervalles", ouLire: "« la courbe monte / descend de gauche à droite » ou « la flèche monte (↗) / descend (↘) »",
                 inverse: "« décroissante » ou « croissante »" },
        variantes: [
          { nom: "Maximum", cle: "max",
            enonces: ["{intro}Quel est le maximum de f sur {domaine} ?"], reponse: "{val}",
            corrige: "Le maximum est la plus grande valeur de f(x) : <strong>{val}</strong>, atteint en x = {x}.",
            erreurs: [{ si: "l'abscisse où il est atteint", message: "C'est la valeur de x où il est atteint. Le maximum est la valeur de f(x) : {val}." }] },
          { nom: "Minimum", cle: "min",
            enonces: ["{intro}Quel est le minimum de f sur {domaine} ?"], reponse: "{val}",
            corrige: "Le minimum est la plus petite valeur de f(x) : <strong>{val}</strong>, atteint en x = {x}.",
            erreurs: [{ si: "l'abscisse où il est atteint", message: "C'est la valeur de x où il est atteint. Le minimum est la valeur de f(x) : {val}." }] },
          { nom: "Où le maximum est atteint", cle: "xmax",
            enonces: ["{intro}En quelle valeur de x le maximum de f est-il atteint ?"], reponse: "{x}",
            corrige: "Le maximum de f vaut {val} ; il est atteint en x = <strong>{x}</strong>.",
            erreurs: [{ si: "la valeur du maximum", message: "C'est la valeur du maximum (f(x)). On demande la valeur de x où il est atteint." }] },
          { nom: "Où le minimum est atteint", cle: "xmin",
            enonces: ["{intro}En quelle valeur de x le minimum de f est-il atteint ?"], reponse: "{x}",
            corrige: "Le minimum de f vaut {val} ; il est atteint en x = <strong>{x}</strong>.",
            erreurs: [{ si: "la valeur du minimum", message: "C'est la valeur du minimum (f(x)). On demande la valeur de x où il est atteint." }] },
          { nom: "Intervalles où f est croissante", cle: "croissante",
            enonces: ["{intro}Sur quel(s) intervalle(s) f est-elle croissante ?"], reponse: "{sol}",
            corrige: "f est croissante là où {ouLire} : <strong>{sol}</strong>.",
            astuces: { selon: "le nombre d'intervalles", carte: [
              { cle: "plusieurs", quand: "plusieurs intervalles", texte: "Il y a plusieurs intervalles : on les réunit avec ∪." },
              { cle: "autre", quand: "un seul", texte: null }] },
            erreurs: [{ si: "les intervalles où f décroît", message: "C'est l'inverse : sur cet intervalle, f est {inverse}." },
                      { si: "[minimum ; maximum] (lecture sur l'axe vertical)", message: "Les intervalles de variation se lisent sur l'axe des abscisses (valeurs de x)." }] },
          { nom: "Intervalles où f est décroissante", cle: "decroissante",
            enonces: ["{intro}Sur quel(s) intervalle(s) f est-elle décroissante ?"], reponse: "{sol}",
            corrige: "f est décroissante là où {ouLire} : <strong>{sol}</strong>.",
            astuces: { selon: "le nombre d'intervalles", carte: [
              { cle: "plusieurs", quand: "plusieurs intervalles", texte: "Il y a plusieurs intervalles : on les réunit avec ∪." },
              { cle: "autre", quand: "un seul", texte: null }] },
            erreurs: [{ si: "les intervalles où f croît", message: "C'est l'inverse : sur cet intervalle, f est {inverse}." },
                      { si: "[minimum ; maximum] (lecture sur l'axe vertical)", message: "Les intervalles de variation se lisent sur l'axe des abscisses (valeurs de x)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        for (let essai = 0; essai < 300; essai++) {
          const noeuds = nouvelleCourbe(), ys = noeuds.map(function (p) { return p[1]; });
          const max = Math.max.apply(null, ys), min = Math.min.apply(null, ys);
          const xMax = noeuds.filter(function (p) { return p[1] === max; }), xMin = noeuds.filter(function (p) { return p[1] === min; });
          if (xMax.length > 1 || xMin.length > 1) continue;
          const parts = partiesMonotones(noeuds), avecTableau = Math.random() < 0.4, dom = domaine(noeuds);
          const d = { };
          let intro;
          if (avecTableau) {
            const pts = [parts[0].a].concat(parts.map(function (p) { return p.b; }));
            d.tableau = { type: "variations", x: pts.map(nombre), y: pts.map(function (x) { return noeuds.find(function (p) { return p[0] === x; })[1]; }) };
            intro = "Voici le tableau de variations d'une fonction f définie sur " + dom + ". ";
          } else { d.graphique = graphiqueCourbe(noeuds); intro = INTRO_COURBE(noeuds); }
          if (cle === "max" || cle === "min" || cle === "xmax" || cle === "xmin") {
            const estMax = cle.indexOf("max") >= 0, val = estMax ? max : min, x = (estMax ? xMax : xMin)[0][0];
            const demandeX = cle[0] === "x";
            return fabriquer(t.V, opts, { intro: intro, domaine: dom, val: nombre(val), x: nombre(x) }, Object.assign(d, {
              type: "nombre", reponse: demandeX ? x : val, erreurs: [x !== val ? (demandeX ? val : x) : null]
            }));
          }
          const sens = cle === "croissante" ? 1 : -1;
          const sol = parts.filter(function (p) { return p.sens === sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; });
          if (!sol.length) continue;
          return fabriquer(t.V, opts, {
            intro: intro, sol: M.texteIntervalles(sol), inverse: sens > 0 ? "décroissante" : "croissante",
            ouLire: avecTableau ? "la flèche " + (sens > 0 ? "monte (↗)" : "descend (↘)") : "la courbe " + (sens > 0 ? "monte" : "descend") + " de gauche à droite"
          }, Object.assign(d, {
            type: "intervalle", souple: true, reponse: sol, astuce: { cle: sol.length > 1 ? "plusieurs" : "autre" },
            erreurs: [parts.filter(function (p) { return p.sens === -sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; }),
                      [{ a: min, b: max, fa: true, fb: true }]]
          }));
        }
      }
    }
  ];
})();
