"use strict";

/* ============================================================
   BANQUE : SECOND DEGRÉ
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SECOND_DEGRE = (function () {
  const { entier, choix, nombre, arrondi, pgcd } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, poly, fonctionPoly, affine, nz, signeProduit, termes, INF, ensembleSigne, complement, SYMB } = OUTILS;

  // a(x − α)² + β
  function canon(a, al, be) {
    const carre = al === 0 ? "x²" : "(" + affine(1, -al) + ")²";
    const debut = a === 1 ? carre : a === -1 ? "−" + carre : nombre(a) + (al === 0 ? "x²" : carre);
    return debut + (be > 0 ? " + " + nombre(be) : be < 0 ? " − " + nombre(-be) : "");
  }
  // a(x − r1)(x − r2)
  function fact(a, r1, r2) {
    const f = function (r) { return r === 0 ? "x" : "(" + affine(1, -r) + ")"; };
    const prod = r1 === r2 ? (r1 === 0 ? "x²" : f(r1) + "²") : f(r1) + f(r2);
    return (a === 1 ? "" : a === -1 ? "−" : nombre(a)) + prod;
  }
  // coefficients [c, b, a] de a(x − r1)(x − r2)
  function depuisRacines(a, r1, r2) { return [a * r1 * r2, -a * (r1 + r2), a]; }
  // Δ = b² − 4ac détaillé
  function detailDelta(c) {
    const a = c[2], b = c[1], cc = c[0], d = b * b - 4 * a * cc;
    const p = 4 * a * cc;
    return "Δ = " + rel(b) + "² − 4 × " + rel(a) + " × " + rel(cc) + " = " + nombre(b * b) + (p >= 0 ? " − " + nombre(p) : " + " + nombre(-p)) + " = " + nombre(d);
  }
  const txt = function (x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); };

  return [

    /* ---------- 1. Discriminant ---------- */
    {
      id: "sd-discriminant",
      titre: "Calculer un discriminant",
      fiche: `
        <p>Pour le trinôme ax² + bx + c (avec a ≠ 0), le <strong>discriminant</strong> est :</p>
        <div class="formule">Δ = b² − 4ac</div>
        <p class="exemple"><strong>Exemples</strong><br>
          x² + 3x − 4 : Δ = 3² − 4 × 1 × (−4) = 9 + 16 = 25<br>
          2x² − 5x + 3 : Δ = (−5)² − 4 × 2 × 3 = 25 − 24 = 1<br>
          x² − 9 : b = 0, donc Δ = 0 − 4 × 1 × (−9) = 36</p>
        <p class="calcul"><strong>Les signes</strong><br>
          b² est toujours positif : (−5)² = 25.<br>
          Si a et c sont de signes contraires, − 4ac est positif : on ajoute.</p>
        <p class="piege"><strong>Pièges</strong> : écrire (−5)² = −25 ; oublier qu'un terme absent a un coefficient nul (x² − 9 : b = 0).</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1", liste: ["a = 1", "b de −8 à 8, c de −9 à 9"] },
          difficile: { role: "variantes 2 et 3", liste: ["a de −3 à 3 non nul, b de −9 à 9, c de −9 à 9", "variante 3 : b = 0 ou c = 0"] }
        },
        calculs: ["Δ = b² − 4ac"],
        trous: { f: "le trinôme", detail: "le calcul de Δ", d: "Δ", b: "b", bRel: "b entre parenthèses", b2: "b²" },
        enonces: ["Calculer le discriminant du trinôme {f}.", "On considère l'équation {f} = 0. Calculer son discriminant Δ."],
        reponse: "{d}",
        corrige: "a, b et c se lisent dans l'écriture : {detail}. Donc Δ = <strong>{d}</strong>.",
        astuces: { selon: "les signes", carte: [
          { cle: "b-negatif", quand: "b < 0", texte: "{bRel}² = {b2} : un carré est toujours positif." },
          { cle: "ac-negatif", quand: "a et c de signes contraires", texte: "a × c est négatif, donc − 4ac est positif : on ajoute." },
          { cle: "autre", quand: "sinon", texte: null }] },
        erreurs: [{ si: "b² + 4ac", message: "C'est b² MOINS 4ac. Attention au signe devant 4ac." },
                  { si: "−b² − 4ac (carré de b négatif)", message: "{bRel}² = {b2} : le carré d'un nombre négatif est positif." },
                  { si: "b − 4ac (carré oublié)", message: "N'oublie pas le carré : b² = {b2}." }],
        variantes: [
          { nom: "a = 1", cle: "unitaire", poids: 11 },
          { nom: "a quelconque", cle: "quelconque", poids: 2 },
          { nom: "Un terme absent (b = 0 ou c = 0)", cle: "absent",
            astuce: "Un terme absent a un coefficient nul : dans {f}, {manquant} = 0." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, c, manquant = "";
        if (v === "unitaire") { a = 1; b = nz(-8, 8); c = nz(-9, 9); }
        else if (v === "quelconque") { a = nz(-3, 3); b = nz(-9, 9); c = nz(-9, 9); }
        else { a = nz(-3, 3); if (Math.random() < 0.5) { b = 0; c = nz(-9, 9); manquant = "b"; } else { b = nz(-9, 9); c = 0; manquant = "c"; } }
        const co = [c, b, a], d = b * b - 4 * a * c;
        return fabriquer(t.V, opts, { f: poly(co), detail: detailDelta(co), d: nombre(d), b: nombre(b), bRel: rel(b), b2: nombre(b * b), manquant: manquant }, {
          type: "nombre", reponse: d,
          astuce: { cle: b < 0 ? "b-negatif" : a * c < 0 ? "ac-negatif" : "autre" },
          erreurs: [b * b + 4 * a * c, b < 0 ? -b * b - 4 * a * c : null, b ? b - 4 * a * c : null]
        });
      }
    },

    /* ---------- 2. Nombre de solutions ---------- */
    {
      id: "sd-nb-solutions",
      titre: "Nombre de solutions selon Δ",
      fiche: `
        <p>Pour l'équation ax² + bx + c = 0, on calcule Δ = b² − 4ac :</p>
        <div class="formule">Δ &gt; 0 : deux solutions · Δ = 0 : une solution · Δ &lt; 0 : aucune solution réelle</div>
        <p class="exemple"><strong>Exemples</strong><br>
          x² + x + 1 = 0 : Δ = 1 − 4 = −3 &lt; 0 → aucune solution<br>
          x² − 6x + 9 = 0 : Δ = 36 − 36 = 0 → une solution (x = 3)<br>
          x² − 5x + 4 = 0 : Δ = 25 − 16 = 9 &gt; 0 → deux solutions</p>
        <p class="calcul"><strong>Le lien avec la courbe</strong><br>
          Le nombre de solutions est le nombre de points où la parabole coupe l'axe des abscisses.</p>
        <p class="piege"><strong>Piège</strong> : Δ &lt; 0 ne veut pas dire « solutions négatives » : il n'y a pas de solution.</p>`,
      modele: {
        valeurs: {
          delta: { role: "variante 1", liste: ["Δ donné : négatif (de −50 à −1), nul, ou positif (de 1 à 50)"] },
          trinome: { role: "variante 2", liste: ["trinôme à coefficients entiers, a de −3 à 3, b de −8 à 8, c de −9 à 9", "un tiers des cas : Δ = 0 (carré parfait développé)"] }
        },
        calculs: ["signe de Δ"],
        trous: { d: "Δ", f: "le trinôme", detail: "le calcul de Δ", r: "le nombre de solutions", regle: "la règle utilisée" },
        reponse: "{r}",
        consigne: "Donne le nombre de solutions (0, 1 ou 2).",
        corrige: "{regle} : <strong>{r}</strong> solution{s}.",
        erreurs: [{ si: "2 quand Δ < 0", message: "Quand Δ est négatif, l'équation n'a aucune solution réelle." },
                  { si: "2 quand Δ = 0", message: "Quand Δ = 0, il y a une seule solution." },
                  { si: "1 quand Δ > 0", message: "Quand Δ est positif, il y a deux solutions." }],
        variantes: [
          { nom: "Δ donné", cle: "delta", poids: 4,
            enonces: ["Le discriminant d'un trinôme du second degré vaut {d}. Combien l'équation f(x) = 0 a-t-elle de solutions ?"] },
          { nom: "Trinôme donné", cle: "trinome",
            enonces: ["Combien l'équation {f} = 0 a-t-elle de solutions réelles ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        let d, co = null, regle;
        if (t.V.cle === "delta") d = choix([-entier(1, 50), 0, entier(1, 50)]);
        else {
          if (Math.random() < 0.33) { const r = nz(-6, 6), a = choix([1, 1, 2, -1]); co = [a * r * r, -2 * a * r, a]; }
          else { co = [nz(-9, 9), nz(-8, 8), nz(-3, 3)]; }
          d = co[1] * co[1] - 4 * co[2] * co[0];
        }
        const r = d > 0 ? 2 : d === 0 ? 1 : 0;
        regle = (co ? detailDelta(co) + " ; " : "") + "Δ " + (d > 0 ? "&gt; 0" : d === 0 ? "= 0" : "&lt; 0");
        return fabriquer(t.V, opts, { d: nombre(d), f: co ? poly(co) : "", r: String(r), s: r > 1 ? "s" : "", regle: regle },
          { type: "nombre", reponse: r, erreurs: [d < 0 ? 2 : null, d === 0 ? 2 : null, d > 0 ? 1 : null] });
      }
    },

    /* ---------- 3. Racines ---------- */
    {
      id: "sd-racines",
      titre: "Résoudre une équation du second degré",
      fiche: `
        <p>Si Δ = b² − 4ac &gt; 0, l'équation ax² + bx + c = 0 a deux solutions :</p>
        <div class="formule">x<sub>1</sub> = <span class="frac"><span>−b − √Δ</span><span>2a</span></span> &nbsp; et &nbsp; x<sub>2</sub> = <span class="frac"><span>−b + √Δ</span><span>2a</span></span></div>
        <p>Si Δ = 0, une seule solution : x<sub>0</sub> = <span class="frac"><span>−b</span><span>2a</span></span>.</p>
        <p class="exemple"><strong>Exemple</strong> : x² − 5x + 4 = 0<br>
          Δ = 25 − 16 = 9, √Δ = 3 ; x<sub>1</sub> = <span class="frac"><span>5 − 3</span><span>2</span></span> = 1 et x<sub>2</sub> = <span class="frac"><span>5 + 3</span><span>2</span></span> = 4.</p>
        <p><strong>Forme factorisée</strong> : a(x − x<sub>1</sub>)(x − x<sub>2</sub>) = 0 a pour solutions x<sub>1</sub> et x<sub>2</sub>, directement.</p>
        <p class="piege"><strong>Piège</strong> : −b change le signe de b : pour b = −5, −b = 5.</p>`,
      modele: {
        valeurs: {
          racines: { role: "les solutions", liste: ["entiers de −7 à 7 (de −5 à 5 si a ≠ 1), distincts"] },
          a: { role: "coefficient a", liste: ["variante 1 : a = 1", "variante 2 : a = 2, 3, −1 ou −2", "variante 3 : forme factorisée a(x − x₁)(x − x₂), a de −3 à 4", "variante 4 : solution double, a = 1"] }
        },
        calculs: ["le trinôme est construit à partir des solutions"],
        trous: { f: "le trinôme (ou sa forme factorisée)", detail: "le calcul de Δ", rd: "√Δ", mb: "−b", a2: "2a", x1: "première solution", x2: "seconde solution", sol: "les solutions" },
        reponse: "{sol}",
        enonces: ["Résoudre dans ℝ l'équation {f} = 0."],
        variantes: [
          { nom: "a = 1", cle: "unitaire", poids: 6,
            corrige: "{detail}, donc √Δ = {rd}. x<sub>1</sub> = " + F("{mb} − {rd}", "{a2}") + " = {x1} et x<sub>2</sub> = " + F("{mb} + {rd}", "{a2}") + " = {x2}. S = <strong>{sol}</strong>.",
            erreurs: [{ si: "les opposés (−b oublié)", message: "Attention : la formule commence par −b, ici {mb}." }] },
          { nom: "a quelconque", cle: "quelconque",
            corrige: "{detail}, donc √Δ = {rd}. x<sub>1</sub> = " + F("{mb} − {rd}", "{a2}") + " = {x1} et x<sub>2</sub> = " + F("{mb} + {rd}", "{a2}") + " = {x2}. S = <strong>{sol}</strong>.",
            erreurs: [{ si: "les opposés (−b oublié)", message: "Attention : la formule commence par −b, ici {mb}." },
                      { si: "division par a au lieu de 2a", message: "Le dénominateur est 2a = {a2}." }] },
          { nom: "Forme factorisée", cle: "factorisee", poids: 3,
            corrige: "Un produit est nul si l'un des facteurs est nul : x = {x1} ou x = {x2}. S = <strong>{sol}</strong>.",
            astuce: "Pas besoin de Δ : la forme factorisée donne directement les solutions.",
            erreurs: [{ si: "les opposés", message: "x − {x1} = 0 donne x = {x1} (et non son opposé)." }] },
          { nom: "Solution double", cle: "double",
            corrige: "{detail} : une seule solution, x<sub>0</sub> = " + F("{mb}", "{a2}") + " = <strong>{x1}</strong>.",
            astuce: "Δ = 0 : on reconnaît aussi une identité remarquable, {f} = {carre}.",
            erreurs: [{ si: "l'opposé", message: "x<sub>0</sub> = −b ÷ 2a : attention au signe." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "double") {
          const r = nz(-6, 6), co = depuisRacines(1, r, r);
          return fabriquer(t.V, opts, { f: poly(co), detail: detailDelta(co), mb: nombre(-co[1]), a2: "2", x1: nombre(r), sol: nombre(r), carre: fact(1, r, r) },
            { type: "solutions", reponse: [r], erreurs: [[-r]] });
        }
        const a = v === "unitaire" ? 1 : v === "quelconque" ? choix([2, 3, -1, -2]) : choix([1, 2, 3, 4, -1, -2, -3]);
        const m = a === 1 ? 7 : 5;
        let r1, r2; do { r1 = entier(-m, m); r2 = entier(-m, m); } while (r1 === r2 || (v === "factorisee" && (r1 === 0 || r2 === 0)));
        const co = depuisRacines(a, r1, r2), d = co[1] * co[1] - 4 * co[2] * co[0], rd = Math.sqrt(d);
        let x1 = (-co[1] - rd) / (2 * a), x2 = (-co[1] + rd) / (2 * a);
        return fabriquer(t.V, opts, {
          f: v === "factorisee" ? fact(a, r1, r2) : poly(co), detail: detailDelta(co), rd: nombre(rd), mb: nombre(-co[1]), a2: nombre(2 * a),
          x1: nombre(v === "factorisee" ? r1 : x1), x2: nombre(v === "factorisee" ? r2 : x2), sol: nombre(Math.min(r1, r2)) + " ; " + nombre(Math.max(r1, r2))
        }, { type: "solutions", reponse: [r1, r2], erreurs: [[-r1, -r2], v === "quelconque" ? [2 * r1, 2 * r2] : null] });
      }
    },

    /* ---------- 4. Racine évidente, somme et produit ---------- */
    {
      id: "sd-racine-evidente",
      titre: "Relations entre coefficients et racines",
      fiche: `
        <p>Si x<sub>1</sub> et x<sub>2</sub> sont les solutions de ax² + bx + c = 0 :</p>
        <div class="formule">x<sub>1</sub> + x<sub>2</sub> = −<span class="frac"><span>b</span><span>a</span></span> &nbsp;·&nbsp; x<sub>1</sub> × x<sub>2</sub> = <span class="frac"><span>c</span><span>a</span></span></div>
        <p><strong>Racine évidente</strong> : on teste 1, −1, 2… Si a + b + c = 0, alors 1 est solution.</p>
        <p class="exemple"><strong>Exemple</strong> : 2x² + 3x − 5 = 0<br>
          2 + 3 − 5 = 0, donc 1 est solution. Le produit vaut <span class="frac"><span>−5</span><span>2</span></span>, donc 1 × x<sub>2</sub> = <span class="frac"><span>−5</span><span>2</span></span> : x<sub>2</sub> = <span class="frac"><span>−5</span><span>2</span></span>.</p>
        <p class="exemple"><strong>Somme et produit</strong> : deux nombres de somme 7 et de produit 12 sont les solutions de x² − 7x + 12 = 0, soit 3 et 4.</p>
        <p class="piege"><strong>Piège</strong> : la somme vaut −b/a (avec un signe moins), le produit c/a (sans).</p>`,
      modele: {
        valeurs: {
          evidente: { role: "variantes 1 à 3", liste: ["racine évidente 1 ou −1 (ou 1, −1, 2 en variante 3)", "a de 1 à 3, autre racine m/a avec m de −9 à 9"] },
          somme: { role: "variante 4", liste: ["deux entiers de −6 à 9, distincts, non nuls"] }
        },
        calculs: ["le trinôme est construit à partir des racines"],
        trous: { f: "le trinôme", r0: "la racine évidente", c: "c", a: "a", r: "l'autre racine (texte)", rHTML: "l'autre racine (fraction)", verif: "la vérification",
                 S: "la somme", P: "le produit", sol: "les deux nombres" },
        variantes: [
          { nom: "1 est racine : trouver l'autre", cle: "un", poids: 6,
            enonces: ["Le nombre 1 est solution de l'équation {f} = 0. Déterminer l'autre solution."], reponse: "{r}",
            consigne: "Donne un entier ou une fraction irréductible.",
            corrige: "Le produit des solutions vaut " + F("c", "a") + " = " + F("{c}", "{a}") + ". Comme 1 × x<sub>2</sub> = " + F("{c}", "{a}") + ", x<sub>2</sub> = <strong>{rHTML}</strong>.",
            astuce: "Pour cette question, utiliser le produit est plus rapide que Δ.",
            erreurs: [{ si: "−c/a", message: "Le produit des racines vaut c/a (sans signe moins)." },
                      { si: "−b/a (la somme)", message: "C'est la somme des deux racines. Ici, utilise le produit c/a." }] },
          { nom: "−1 est racine : trouver l'autre", cle: "moins-un",
            enonces: ["Le nombre −1 est solution de l'équation {f} = 0. Déterminer l'autre solution."], reponse: "{r}",
            consigne: "Donne un entier ou une fraction irréductible.",
            corrige: "Le produit des solutions vaut " + F("c", "a") + " = " + F("{c}", "{a}") + ". Comme (−1) × x<sub>2</sub> = " + F("{c}", "{a}") + ", x<sub>2</sub> = <strong>{rHTML}</strong>.",
            erreurs: [{ si: "c/a (signe oublié)", message: "(−1) × x<sub>2</sub> = c/a, donc x<sub>2</sub> = −c/a." }] },
          { nom: "Trouver la racine évidente", cle: "trouver", poids: 3,
            enonces: ["L'équation {f} = 0 a une racine évidente parmi 1, −1 et 2. Laquelle ?"], reponse: "{r0}",
            corrige: "On teste : {verif}. La racine évidente est <strong>{r0}</strong>.",
            astuce: "Pour tester 1, il suffit de calculer a + b + c.",
            erreurs: [] },
          { nom: "Deux nombres de somme et produit donnés", cle: "somme-produit",
            enonces: ["Trouver deux nombres dont la somme vaut {S} et le produit vaut {P}."], reponse: "{sol}",
            consigne: "Donne les deux nombres, séparés par « ; ».",
            corrige: "Ce sont les solutions de x² − {S}x + {P} = 0 (on peut aussi les deviner de tête : {verif}). Réponse : <strong>{sol}</strong>.",
            erreurs: [{ si: "les opposés", message: "Vérifie la somme : elle doit valoir {S}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "somme-produit") {
          let x1, x2; do { x1 = nz(-6, 9); x2 = nz(-6, 9); } while (x1 === x2);
          const S = x1 + x2, P = x1 * x2;
          return fabriquer(t.V, opts, { S: nombre(S), P: nombre(P), sol: nombre(Math.min(x1, x2)) + " ; " + nombre(Math.max(x1, x2)),
              verif: nombre(x1) + " + " + rel(x2) + " = " + nombre(S) + " et " + nombre(x1) + " × " + rel(x2) + " = " + nombre(P) },
            { type: "solutions", reponse: [x1, x2], erreurs: [[-x1, -x2]] });
        }
        const a = choix([1, 1, 2, 3]);
        let m, r0;
        if (v === "trouver") {
          r0 = choix([1, -1, 2]);
          let r2; do { r2 = nz(-6, 6); } while ([1, -1, 2].indexOf(r2) >= 0);
          const co = depuisRacines(a, r0, r2);
          const ev = function (x) { return co[2] * x * x + co[1] * x + co[0]; };
          return fabriquer(t.V, opts, { f: poly(co), r0: nombre(r0),
              verif: [1, -1, 2].map(function (x) { return "f(" + nombre(x) + ") = " + nombre(ev(x)); }).join(", ") },
            { type: "nombre", reponse: r0, erreurs: [] });
        }
        r0 = v === "un" ? 1 : -1;
        let r2; do { m = nz(-9, 9); r2 = m / a; } while (r2 === r0 || r2 === -r0 || (a > 1 && pgcd(m, a) === a));
        const co = [a * r0 * r2, -a * (r0 + r2), a].map(function (x) { return arrondi(x, 9); });
        const c = co[0];
        return fabriquer(t.V, opts, { f: poly(co), c: nombre(c), a: nombre(a), r: fracTexte(m, a), rHTML: fracHTML(m, a) }, {
          type: "fraction", reponse: r2,
          erreurs: v === "un" ? [-r2, arrondi(-co[1] / a, 9)] : [-r2]
        });
      }
    },

    /* ---------- 5. Sommet, extremum ---------- */
    {
      id: "sd-sommet",
      titre: "Sommet de la parabole et extremum",
      fiche: `
        <p>Pour f(x) = a(x − α)² + β (<strong>forme canonique</strong>), le sommet de la parabole est S(α ; β) :</p>
        <p class="exemple">· si a &gt; 0, f admet un <strong>minimum</strong> β, atteint en x = α ;<br>
          · si a &lt; 0, f admet un <strong>maximum</strong> β, atteint en x = α.</p>
        <p>Pour f(x) = ax² + bx + c (forme développée) :</p>
        <div class="formule">α = −<span class="frac"><span>b</span><span>2a</span></span> &nbsp; et &nbsp; β = f(α)</div>
        <p class="exemple"><strong>Exemples</strong><br>
          f(x) = 2(x − 3)² + 5 : sommet (3 ; 5), minimum 5 (car 2 &gt; 0)<br>
          f(x) = −x² + 4x + 1 : α = −<span class="frac"><span>4</span><span>−2</span></span> = 2, β = f(2) = −4 + 8 + 1 = 5 : maximum 5</p>
        <p class="piege"><strong>Piège</strong> : dans (x − 3)², α = 3 ; dans (x + 3)², α = −3.</p>`,
      modele: {
        valeurs: {
          canonique: { role: "variantes 1 à 3", liste: ["a parmi 1, 2, 3, −1, −2, −3", "α de −6 à 6, β de −9 à 9"] },
          developpee: { role: "variantes 4 et 5", liste: ["a parmi 1, −1, 2, −2 ; α entier de −5 à 5 ; β de −9 à 9", "b = −2aα et c = aα² + β"] }
        },
        calculs: ["sommet (α ; β)"],
        trous: { sens: "« le haut » ou « le bas »", f: "l'expression de f", al: "α", be: "β", a: "a", ext: "« minimum » ou « maximum »", signe: "« positif » ou « négatif »", b: "b", a2: "2a", calculBeta: "le calcul de f(α)" },
        variantes: [
          { nom: "Maximum ou minimum ?", cle: "nature", poids: 3,
            enonces: ["Soit f(x) = {f}. La fonction f admet-elle un maximum ou un minimum ?"], reponse: "un {ext}",
            corrige: "Le coefficient a = {a} est {signe} : la parabole est tournée vers {sens}, donc f admet un <strong>{ext}</strong>.",
            erreurs: [{ si: "l'inverse", message: "C'est le signe de a qui décide : a &gt; 0 donne un minimum, a &lt; 0 un maximum." }] },
          { nom: "α sur la forme canonique", cle: "alpha-canon", poids: 6,
            enonces: ["Soit f(x) = {f}. En quelle valeur de x f atteint-elle son {ext} ?", "Quelle est l'abscisse du sommet de la parabole représentant f(x) = {f} ?"], reponse: "{al}",
            corrige: "f est sous forme canonique a(x − α)² + β avec α = {al} : le sommet a pour abscisse <strong>{al}</strong>.",
            erreurs: [{ si: "−α", message: "Attention au signe : (x − α)² ; ici α = {al}." },
                      { si: "β", message: "C'est la valeur de l'extremum (β). On demande l'abscisse α." }] },
          { nom: "β sur la forme canonique", cle: "beta-canon", poids: 6,
            enonces: ["Soit f(x) = {f}. Quelle est la valeur du {ext} de f ?"], reponse: "{be}",
            corrige: "f est sous forme canonique avec β = {be} : le {ext} de f vaut <strong>{be}</strong> (atteint en x = {al}).",
            erreurs: [{ si: "α", message: "C'est l'abscisse où l'extremum est atteint. Sa valeur est β = {be}." }] },
          { nom: "α sur la forme développée", cle: "alpha-dev", poids: 2,
            enonces: ["Soit f(x) = {f}. En quelle valeur de x f atteint-elle son {ext} ?"], reponse: "{al}",
            corrige: "α = −" + F("b", "2a") + " = −" + F("{b}", "{a2}") + " = <strong>{al}</strong>.",
            erreurs: [{ si: "b/(2a) (signe oublié)", message: "α = −b ÷ (2a) : n'oublie pas le signe moins." },
                      { si: "−b/a", message: "Le dénominateur est 2a = {a2}." }] },
          { nom: "β sur la forme développée", cle: "beta-dev", poids: 2,
            enonces: ["Soit f(x) = {f}. Quelle est la valeur du {ext} de f ?"], reponse: "{be}",
            corrige: "α = −" + F("{b}", "{a2}") + " = {al}, puis β = f({al}) = {calculBeta} = <strong>{be}</strong>.",
            erreurs: [{ si: "α", message: "C'est l'abscisse α. La valeur de l'extremum est f(α)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const dev = v.indexOf("dev") > 0;
        const a = dev ? choix([1, -1, 2, -2]) : choix([1, 2, 3, -1, -2, -3]), al = dev ? nz(-5, 5) : nz(-6, 6), be = nz(-9, 9);
        const co = [a * al * al + be, -2 * a * al, a];
        const ext = a > 0 ? "minimum" : "maximum";
        const calculBeta = OUTILS.substitution(co, al) + " = " + OUTILS.valeursTermes(co, al);
        return fabriquer(t.V, opts, { f: dev ? poly(co) : canon(a, al, be), al: nombre(al), be: nombre(be), a: nombre(a), ext: ext, signe: a > 0 ? "positif" : "négatif",
            sens: a > 0 ? "le haut" : "le bas", b: nombre(co[1]), a2: nombre(2 * a), calculBeta: calculBeta }, v === "nature"
          ? { type: "choix", choix: ["un maximum", "un minimum"], reponse: "un " + ext, erreurs: ["un " + (a > 0 ? "maximum" : "minimum")] }
          : { type: dev ? "fraction" : "nombre", reponse: v.indexOf("alpha") === 0 ? al : be,
              erreurs: v === "alpha-canon" ? [-al, be] : v === "beta-canon" ? [al] : v === "alpha-dev" ? [-al, 2 * al] : [al] });
      }
    },

    /* ---------- 6. Formes d'écriture ---------- */
    {
      id: "sd-developper",   // ancien titre « Forme canonique ou factorisée → forme développée »
      titre: "Formes d'écriture",
      fiche: `
        <p>Un trinôme f(x) peut s'écrire sous trois formes :</p>
        <p class="exemple">· <strong>développée</strong> : ax² + bx + c ;<br>
          · <strong>factorisée</strong>, s'il a des racines : a(x − x<sub>1</sub>)(x − x<sub>2</sub>), ou a(x − x<sub>0</sub>)² si la racine est double ;<br>
          · <strong>canonique</strong> : a(x − α)² + β, où (α ; β) est le sommet de la parabole.</p>
        <p>Le nombre <strong>a est le même dans les trois formes</strong>. Pour revenir à la forme développée, on développe : d'abord le carré ou le produit des parenthèses, puis on multiplie par a, puis on ajoute β. Pour écrire la forme factorisée ou canonique, on lit a sur la forme développée, puis on place les racines ou les coordonnées du sommet.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 2(x − 3)² + 1<br>
          f(x) = 2(x² − 6x + 9) + 1<br>
          f(x) = 2x² − 12x + 18 + 1<br>
          f(x) = 2x² − 12x + 19</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = −2x² + 2x + 12 a pour racines −2 et 3.<br>
          a = −2, donc f(x) = −2(x − (−2))(x − 3)<br>
          f(x) = −2(x + 2)(x − 3)</div>
        <div class="exemple"><strong>Exemple 3</strong> : f(x) = 3x² + 6x − 1 ; le sommet de la parabole est S(−1 ; −4).<br>
          a = 3, donc f(x) = 3(x − (−1))² + (−4)<br>
          f(x) = 3(x + 1)² − 4</div>`,
      modele: {
        valeurs: {
          canonique: { role: "vers la forme développée, depuis la forme canonique", liste: ["a parmi 1, 2, 3, −1, −2 ; α de −5 à 5 ; β de −9 à 9"] },
          factorisee: { role: "vers la forme développée, depuis la forme factorisée", liste: ["a parmi 1, 2, −1, −2, 3 ; racines de −6 à 6"] },
          racines: { role: "vers la forme factorisée", liste: ["a parmi 1, 2, −1, −2, 3 ; racines données, de −6 à 6 ; racine double une fois sur quatre"] },
          sommet: { role: "vers la forme canonique", liste: ["a parmi 1, 2, 3, −1, −2 ; sommet donné, α de −5 à 5 et β de −9 à 9, non nuls"] }
        },
        calculs: ["développement complet, ou lecture de a puis des racines ou du sommet"],
        trous: { f: "la forme donnée", etape: "l'étape intermédiaire", res: "la forme demandée", donnee: "les racines données", al: "α", be: "β", a: "a" },
        enonces: ["Écrire f(x) = {f} sous forme développée réduite."],
        reponse: "{res}",
        corrige: "f(x) = {etape} = <strong>{res}</strong>.",
        variantes: [
          { nom: "Canonique → développée", cle: "canonique", poids: 2,
            erreurs: [{ si: "(x − α)² développé en x² − α²", message: "(x − α)² = x² − 2αx + α² : il ne faut pas oublier le double produit." },
                      { si: "a ne multiplie pas tous les termes", message: "Le facteur a multiplie tous les termes du carré développé." }] },
          { nom: "Factorisée → développée", cle: "factorisee", poids: 2,
            erreurs: [{ si: "a oublié", message: "N'oublie pas de multiplier par le facteur a." }] },
          { nom: "Développée → factorisée (racines données)", cle: "vers-factorisee", poids: 3,
            enonces: ["Le trinôme f(x) = {f} a pour {donnee}. Écrire f(x) sous forme factorisée."],
            consigne: "Écris seulement l'expression, sans « f(x) = ».",
            corrige: "a = {a} et f(x) a pour {donnee} :<br>f(x) = {etape} = <strong>{res}</strong>.",
            erreurs: [{ si: "a oublié", message: "Il manque le coefficient a = {a} : la forme factorisée commence par a." },
                      { si: "signes des racines inversés", message: "Attention aux signes : une racine r donne le facteur (x − r)." }] },
          { nom: "Développée → canonique (sommet donné)", cle: "vers-canonique", poids: 3,
            enonces: ["Soit f(x) = {f}. Sa parabole a pour sommet S({al} ; {be}). Écrire f(x) sous forme canonique."],
            consigne: "Écris seulement l'expression, sans « f(x) = ».",
            corrige: "a = {a}, α = {al} et β = {be} :<br>f(x) = a(x − α)² + β = <strong>{res}</strong>.",
            erreurs: [{ si: "a oublié", message: "Il manque le coefficient a = {a} devant le carré." },
                      { si: "signe de α inversé", message: "Attention au signe : la forme canonique contient (x − α)², avec α = {al}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "canonique" || v === "vers-canonique") {
          const a = choix([1, 2, 3, -1, -2]), al = nz(-5, 5), be = nz(-9, 9);
          const co = [a * al * al + be, -2 * a * al, a];
          if (v === "vers-canonique") {
            const g = function (k, r) { return fonctionPoly([k * r * r + be, -2 * k * r, k]); };
            return fabriquer(t.V, opts, { f: poly(co), a: nombre(a), al: nombre(al), be: nombre(be), res: canon(a, al, be) },
              { type: "expression", forme: "canonique", reponseFonction: fonctionPoly(co), erreurs: [a !== 1 ? g(1, al) : null, g(a, -al)] });
          }
          const carre = poly([al * al, -2 * al, 1]);
          const etape = (a === 1 ? carre : (a === -1 ? "−" : nombre(a)) + "(" + carre + ")") + (be > 0 ? " + " + be : " − " + (-be));
          return fabriquer(t.V, opts, { f: canon(a, al, be), etape: etape, res: poly(co) }, {
            type: "expression", forme: "developpee", reponseFonction: fonctionPoly(co),
            erreurs: [fonctionPoly([-a * al * al + be, 0, a]), a !== 1 ? fonctionPoly([al * al + be, -2 * al, a]) : null]
          });
        }
        const a = choix([1, 2, -1, -2, 3]);
        let r1, r2; do { r1 = nz(-6, 6); r2 = nz(-6, 6); } while (r1 === r2);
        if (v === "vers-factorisee") {
          if (Math.random() < 0.25) r2 = r1;
          if (r1 > r2) { const x = r1; r1 = r2; r2 = x; }
          const co = depuisRacines(a, r1, r2), k = a === 1 ? "" : a === -1 ? "−" : nombre(a);
          const etape = r1 === r2 ? k + "(x − " + rel(r1) + ")²" : k + "(x − " + rel(r1) + ")(x − " + rel(r2) + ")", res = fact(a, r1, r2);
          return fabriquer(Object.assign({}, t.V, etape === res ? { corrige: "a = {a} et f(x) a pour {donnee} :<br>f(x) = <strong>{res}</strong>." } : {}), opts,
            { f: poly(co), a: nombre(a), etape: etape, res: res, donnee: r1 === r2 ? "racine double " + nombre(r1) : "racines " + nombre(r1) + " et " + nombre(r2) },
            { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(co), erreurs: [a !== 1 ? fonctionPoly(depuisRacines(1, r1, r2)) : null, r1 === -r2 ? null : fonctionPoly(depuisRacines(a, -r1, -r2))] });
        }
        const co = depuisRacines(a, r1, r2), sansA = depuisRacines(1, r1, r2);
        const etape = a === 1 ? poly(sansA) : (a === -1 ? "−" : nombre(a)) + "(" + poly(sansA) + ")";
        return fabriquer(t.V, opts, { f: fact(a, r1, r2), etape: etape, res: poly(co) }, {
          type: "expression", forme: "developpee", reponseFonction: fonctionPoly(co), erreurs: [a !== 1 ? fonctionPoly(sansA) : null]
        });
      }
    },

    /* ---------- 6. Variations d'un trinôme ---------- */
    {
      id: "sd-variations",
      titre: "Variations d'un trinôme",
      fiche: `
        <p>Pour f(x) = ax² + bx + c, de sommet d'abscisse α = −<span class="frac"><span>b</span><span>2a</span></span> :</p>
        <p class="exemple">· si a &gt; 0 : f est <strong>décroissante</strong> sur ]−∞ ; α] puis <strong>croissante</strong> sur [α ; +∞[ (minimum en α) ;<br>
          · si a &lt; 0 : f est <strong>croissante</strong> sur ]−∞ ; α] puis <strong>décroissante</strong> sur [α ; +∞[ (maximum en α).</p>
        <p class="exemple"><strong>Exemple</strong> : f(x) = −2(x − 1)² + 3<br>
          a = −2 &lt; 0 et α = 1 : f est croissante sur ]−∞ ; 1] et décroissante sur [1 ; +∞[, avec un maximum f(1) = 3.</p>
        <p class="calcul"><strong>Pour s'en souvenir</strong><br>
          a &gt; 0 : la parabole est un « sourire » ∪, elle descend puis monte. a &lt; 0 : elle est à l'envers ∩, elle monte puis descend.</p>`,
      modele: {
        valeurs: {
          canonique: { role: "variantes 1 et 2", liste: ["f(x) = a(x − α)² + β, a parmi ±1, ±2, ±3, α de −6 à 6, β de −9 à 9"] },
          developpee: { role: "variante 3", liste: ["même chose écrit ax² + bx + c, a parmi ±1, ±2, α de −5 à 5"] }
        },
        calculs: ["sens de variation selon le signe de a, de part et d'autre de α"],
        trous: { f: "l'expression de f", al: "α", a: "a", sens: "croissante / décroissante", I: "l'intervalle donné", sol: "l'intervalle cherché", calculAlpha: "le calcul de α si besoin", ordre: "« décroissante puis croissante » ou l'inverse" },
        variantes: [
          { nom: "Sens de variation sur un intervalle", cle: "sens", poids: 2,
            enonces: ["Soit f(x) = {f}. Quel est le sens de variation de f sur {I} ?"], reponse: "{sens}",
            corrige: "a = {a}, et le sommet a pour abscisse α = {al} : f est {ordre}. Sur {I}, f est <strong>{sens}</strong>.",
            erreurs: [{ si: "l'inverse", message: "C'est l'inverse : regarde le signe de a et de quel côté de α se trouve l'intervalle." }] },
          { nom: "Intervalle de croissance ou décroissance (forme canonique)", cle: "intervalle-canon", poids: 2,
            enonces: ["Soit f(x) = {f}. Sur quel intervalle f est-elle {sens} ?"], reponse: "{sol}",
            corrige: "a = {a}, α = {al} : f est {ordre}. Donc f est {sens} sur <strong>{sol}</strong>.",
            erreurs: [{ si: "l'autre intervalle", message: "C'est l'autre intervalle : avec a = {a}, f est {ordre}." }] },
          { nom: "Intervalle de croissance ou décroissance (forme développée)", cle: "intervalle-dev",
            enonces: ["Soit f(x) = {f}. Sur quel intervalle f est-elle {sens} ?"], reponse: "{sol}",
            corrige: "{calculAlpha} ; a = {a} : f est {ordre}. Donc f est {sens} sur <strong>{sol}</strong>.",
            erreurs: [{ si: "l'autre intervalle", message: "C'est l'autre intervalle : avec a = {a}, f est {ordre}." },
                      { si: "α de signe faux", message: "α = −b ÷ (2a) : vérifie le signe." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const dev = v === "intervalle-dev";
        const a = dev ? choix([1, -1, 2, -2]) : choix([1, 2, 3, -1, -2, -3]), al = dev ? nz(-5, 5) : nz(-6, 6), be = entier(-9, 9);
        const co = [a * al * al + be, -2 * a * al, a];
        const gauche = { a: -INF, b: al, fa: false, fb: true }, droite = { a: al, b: INF, fa: true, fb: false };
        const ordre = a > 0 ? "décroissante puis croissante" : "croissante puis décroissante";
        const tab = { type: "variations", x: ["−∞", nombre(al), "+∞"], y: [null, be, null], fleches: a > 0 ? ["↘", "↗"] : ["↗", "↘"] };
        const base = { f: dev ? poly(co) : canon(a, al, be), al: nombre(al), a: nombre(a), ordre: ordre,
          calculAlpha: "α = −" + F(nombre(co[1]), nombre(2 * a)) + " = " + nombre(al) };
        if (v === "sens") {
          const cote = Math.random() < 0.5 ? gauche : droite;
          const sens = (cote === gauche) === (a > 0) ? "décroissante" : "croissante";
          return fabriquer(t.V, opts, Object.assign(base, { I: M.texteIntervalles([cote]), sens: sens }),
            { type: "choix", choix: ["croissante", "décroissante"], reponse: sens, tableauCorrige: tab, erreurs: [sens === "croissante" ? "décroissante" : "croissante"] });
        }
        const sens = choix(["croissante", "décroissante"]);
        const bon = (sens === "croissante") === (a > 0) ? droite : gauche, autre = bon === gauche ? droite : gauche;
        const faux = bon === gauche ? { a: -INF, b: -al, fa: false, fb: true } : { a: -al, b: INF, fa: true, fb: false };
        return fabriquer(t.V, opts, Object.assign(base, { sens: sens, sol: M.texteIntervalles([bon]) }),
          { type: "intervalle", souple: true, reponse: [bon], tableauCorrige: tab, erreurs: [[autre], dev ? [faux] : null] });
      }
    },

    /* ---------- 7. Signe d'un trinôme ---------- */
    {
      id: "sd-signe-tableau",
      titre: "Signe d'un trinôme",
      get fiche() {
        const tab = function (x, s, z) { return tableauHTML({ type: "signes", nom: "P(x)", x: x, signes: s, zeros: z }); };
        return `
        <div class="formule">ax² + bx + c est du signe de a, sauf entre ses racines (s'il en a deux)</div>
        <p>On calcule Δ = b² − 4ac, puis :</p>
        <p class="exemple">· Δ &gt; 0 : deux racines x<sub>1</sub> &lt; x<sub>2</sub> ; signe de a à l'extérieur des racines, signe contraire entre elles ;<br>
          · Δ = 0 : une racine double x<sub>0</sub> = −b ÷ (2a) ; signe de a partout, nul en x<sub>0</sub> ;<br>
          · Δ &lt; 0 : pas de racine ; signe de a partout.</p>
        <div class="exemple"><strong>Exemple 1</strong> : P(x) = −x² + x + 6<br>
          Δ = 1² − 4 × (−1) × 6 = 25, donc deux racines.<br>
          x<sub>1</sub> = <span class="frac"><span>−1 − 5</span><span>−2</span></span> = 3 et x<sub>2</sub> = <span class="frac"><span>−1 + 5</span><span>−2</span></span> = −2.<br>
          a = −1 est négatif : P(x) est négatif à l'extérieur des racines, positif entre elles.` + tab(["−∞", "−2", "3", "+∞"], ["−", "+", "−"], [false, true, true, false]) + `</div>
        <div class="exemple"><strong>Exemple 2</strong> : P(x) = 2x² − 4x + 5<br>
          Δ = (−4)² − 4 × 2 × 5 = −24 : pas de racine.<br>
          a = 2 est positif : P(x) est positif pour tout x.` + tab(["−∞", "+∞"], ["+"], [false, false]) + `</div>
        <p><strong>Si P(x) est déjà factorisé</strong>, on ne développe pas : les valeurs qui annulent chaque facteur sont les racines. Pour a(x − x<sub>1</sub>)(x − x<sub>2</sub>), le signe de a donne la règle ci-dessus. Pour (ax + b)(cx + d), on cherche le signe de chaque facteur, puis celui du produit.</p>
        <div class="exemple"><strong>Exemple 3</strong> : P(x) = (2x − 6)(1 − x)<br>
          2x − 6 = 0 donne x = 3 ; 1 − x = 0 donne x = 1.<br>
          Entre 1 et 3 : 2x − 6 est négatif et 1 − x est négatif, donc P(x) est positif.<br>
          Ailleurs, les deux facteurs sont de signes contraires : P(x) est négatif.` + tab(["−∞", "1", "3", "+∞"], ["−", "+", "−"], [false, true, true, false]) + `</div>
        <div class="calcul"><strong>Plus grand ensemble où P(x) est positif</strong><br>
          On lit les intervalles du tableau où il y a « + » : avec « strictement », sans les racines (crochets ouverts) ; avec « ou nul », racines comprises (crochets fermés). Exemple 1 : P(x) ≥ 0 sur [−2 ; 3].</div>`;
      },
      modele: {
        valeurs: {
          deux: { role: "Δ > 0", liste: ["racines entières de −6 à 6, distinctes", "a parmi 1, −1, 2, −2"] },
          double: { role: "Δ = 0", liste: ["a(x − x₀)² développé, x₀ de −5 à 5"] },
          sans: { role: "Δ < 0", liste: ["a(x − α)² + β développé, aβ > 0"] },
          factorisee: { role: "formes factorisées", liste: ["a(x − x₁)(x − x₂) ou a(x − x₀)², a parmi −3, −2, −1, 1, 2, 3", "(ax + b)(cx + d), a et c de −3 à 3, b et d de −9 à 9"] }
        },
        calculs: ["Δ, racines, puis signe de a à l'extérieur des racines"],
        trous: { f: "le trinôme", detail: "le calcul de Δ et des racines", a: "a", signeA: "« positif » ou « négatif »", regle: "la règle de signe appliquée", x1: "petite racine", x2: "grande racine", x0: "racine double", signes: "les signes attendus", quoi: "« strictement positif »…", sol: "l'ensemble cherché" },
        enonces: ["Dresser le tableau de signes de P(x) = {f}."],
        consigne: "Choisis le nombre de valeurs, puis complète le tableau : les valeurs dans l'ordre croissant, et chaque case de signe en la touchant.",
        corrige: "{detail}<br>a = {a} est {signeA} : {regle}",
        variantes: [
          { nom: "Tableau, deux racines", cle: "tab-deux", poids: 3, reponse: "valeurs {x1} et {x2} ; signes {signes}" },
          { nom: "Tableau, racine double", cle: "tab-double", reponse: "valeur {x0} ; signes {signes}" },
          { nom: "Tableau, pas de racine", cle: "tab-sans", reponse: "aucune valeur ; signe {signes}" },
          { nom: "Tableau, forme a(x − x₁)(x − x₂)", cle: "fact-racines", poids: 2, reponse: "valeurs {x1} et {x2} ; signes {signes}",
            corrige: "{lignes}a = {a} est {signeA} : {regle}" },
          { nom: "Tableau, forme a(x − x₀)²", cle: "fact-double", reponse: "valeur {x0} ; signes {signes}",
            corrige: "{lignes}a = {a} est {signeA} : {regle}" },
          { nom: "Tableau, produit de deux facteurs affines", cle: "fact-produit", poids: 2, reponse: "valeurs {r1} et {r2} ; signes {signes}",
            corrige: "{lignes}" },
          { nom: "Plus grand ensemble où P(x) est positif ou négatif", cle: "ensemble", poids: 3,
            enonces: ["Quel est le plus grand ensemble sur lequel le trinôme P(x) = {f} est {quoi} ?"],
            consigne: "Réponds par un intervalle ou une réunion d'intervalles.",
            reponse: "{sol}",
            corrige: "{detail}<br>a = {a} est {signeA} : {regle}<br>P(x) est {quoi} sur <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : a = {a} est {signeA}, donc P(x) est {signeA} à l'extérieur des racines." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = choix([1, 1, -1, 2, -2]), s = Math.sign(a), sgn = function (w) { return w > 0 ? "+" : "−"; };
        const mot = function (w) { return w > 0 ? "positif" : "négatif"; };
        // l'élève choisit d'abord le nombre de valeurs, puis complète le tableau correspondant
        const question = function (V, vals, nb, aideNombre, d) {
          d.nombre = nb; d.titreNombre = "Combien de valeurs annulent P(x) ?"; d.aideNombre = aideNombre;
          d.tableauTrous.nom = "P(x)"; d.tableauCorrige.nom = "P(x)";
          return fabriquer(V, opts, vals, d);
        };
        if (v === "fact-produit") {
          const P = signeProduit("P(x)");
          return question(t.V, P.vals, 2, "Chaque facteur s'annule en une valeur : deux valeurs annulent P(x).", P.d);
        }
        if (v === "tab-sans") {
          const al = entier(-4, 4), be = s * entier(1, 6), co = [a * al * al + be, -2 * a * al, a];
          return question(t.V, { f: poly(co), detail: detailDelta(co) + " &lt; 0 : pas de racine.", a: nombre(a), signeA: mot(s), regle: "P(x) est " + mot(s) + " pour tout x.", signes: sgn(s) },
            0, detailDelta(co) + " est négatif : aucune valeur n'annule P(x).",
            { type: "etapes", parties: [], choix: [], tableauTrous: { x: ["−∞", "+∞"], zeros: [false, false] }, signesAttendus: [sgn(s)], erreurs: [],
              erreursSignes: [[sgn(-s), "Δ &lt; 0 : P(x) a le signe de a = " + nombre(a) + " pour tout x."]], aideSignes: "Calcule Δ : s'il est négatif, P(x) a toujours le signe de a.",
              saisieAttendue: sgn(s), tableauCorrige: { type: "signes", x: ["−∞", "+∞"], signes: [sgn(s)], zeros: [false, false] } });
        }
        if (v === "tab-double" || v === "fact-double") {
          const x0 = nz(-5, 5), co = depuisRacines(a, x0, x0), factorise = v === "fact-double", fx = affine(1, -x0);
          return question(t.V, { f: factorise ? fact(a, x0, x0) : poly(co), lignes: fx + " = 0 donne x = " + nombre(x0) + " : une seule valeur annule P(x).<br>Le carré (" + fx + ")² est positif ou nul.<br>", detail: detailDelta(co) + " : une racine double x<sub>0</sub> = " + F(rel(-co[1]).replace(/^\((.*)\)$/, "$1"), "2 × " + rel(a)) + " = " + nombre(x0) + ".",
              a: nombre(a), signeA: mot(s), regle: "P(x) est " + mot(s) + " pour tout x, et nul en " + nombre(x0) + ".", x0: nombre(x0), signes: sgn(s) + " 0 " + sgn(s) },
            1, factorise ? "Le facteur " + fx + " est au carré : une seule valeur annule P(x)." : detailDelta(co) + " : le trinôme a une racine double, donc une seule valeur annule P(x).",
            { type: "etapes", choix: [], parties: [{ titre: "", type: "nombre", reponse: x0, erreurs: [[-x0, factorise ? "Attention au signe : " + fx + " s'annule en " + nombre(x0) + "." : "Attention au signe : x<sub>0</sub> = −b ÷ (2a)."]], aide: factorise ? "Résous " + fx + " = 0." : "Δ = 0 : la racine double est x<sub>0</sub> = −b ÷ (2a)." }],
              tableauTrous: { x: ["−∞", 0, "+∞"], zeros: [false, true, false] }, signesAttendus: [sgn(s), sgn(s)], erreurs: [],
              erreursSignes: [[sgn(-s) + sgn(-s), "Δ = 0 : P(x) a le signe de a = " + nombre(a) + " des deux côtés de la racine."], [sgn(-s) + sgn(s), "Δ = 0 : P(x) ne change pas de signe ; il a le signe de a des deux côtés."], [sgn(s) + sgn(-s), "Δ = 0 : P(x) ne change pas de signe ; il a le signe de a des deux côtés."]],
              saisieAttendue: x0 + "|" + sgn(s) + sgn(s), tableauCorrige: { type: "signes", x: ["−∞", nombre(x0), "+∞"], signes: [sgn(s), sgn(s)], zeros: [false, true, false] } });
        }
        let r1, r2; do { r1 = entier(-6, 6); r2 = entier(-6, 6); } while (r1 >= r2);
        const co = depuisRacines(a, r1, r2), d = co[1] * co[1] - 4 * a * co[0], rd = Math.sqrt(d);
        const ra = function (signe) { return F(nombre(-co[1]) + (signe < 0 ? " − " : " + ") + nombre(rd), nombre(2 * a)); };
        const xa = (-co[1] - rd) / (2 * a), xb = (-co[1] + rd) / (2 * a);
        const detail = detailDelta(co) + ", √Δ = " + nombre(rd) + ".<br>x<sub>1</sub> = " + ra(-1) + " = " + nombre(xa) + " et x<sub>2</sub> = " + ra(1) + " = " + nombre(xb) + ".";
        const ss = [s, -s, s], sg = ss.map(sgn), regle = "P(x) est " + mot(s) + " à l'extérieur des racines et " + mot(-s) + " entre elles.";
        const xs = [-INF, r1, r2, INF], sp = [s, 0, 0, s];
        const factorise = v === "fact-racines", eg = function (r) { return (r === 0 ? "x" : affine(1, -r)) + " = 0 donne x = " + nombre(r); };
        const base = { f: factorise ? (Math.random() < 0.5 ? fact(a, r1, r2) : r1 === 0 ? fact(a, r1, r2) : fact(a, r2, r1)) : poly(co), lignes: eg(r1) + " ; " + eg(r2) + ".<br>", detail: detail, a: nombre(a), signeA: mot(s), regle: regle, x1: nombre(r1), x2: nombre(r2), signes: sg[0] + " 0 " + sg[1] + " 0 " + sg[2] };
        if (v === "ensemble") {
          const op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(xs, sp, ss, op);
          const quoi = { ">": "strictement positif", ">=": "positif ou nul", "<": "strictement négatif", "<=": "négatif ou nul" }[op];
          return fabriquer(t.V, opts, Object.assign(base, { quoi: quoi, sol: M.texteIntervalles(sol) }),
            { type: "intervalle", reponse: sol, erreurs: [ensembleSigne(xs, sp, ss, complement(op))],
              tableauCorrige: { type: "signes", nom: "P(x)", x: xs.map(txt), signes: sg, zeros: [false, true, true, false] } });
        }
        const err = function (r, autre) { const e = [[autre, "Range les deux racines dans l'ordre croissant : la plus petite à gauche."]]; if (-r !== r && -r !== autre) e.push([-r, factorise ? "Attention au signe : (x − r) s'annule en r, et (x + r) en −r." : "Attention au signe : vérifie le calcul des racines avec −b ± √Δ."]); return e; };
        const aideX = factorise ? "Les valeurs à placer annulent chacune un facteur." : "Les valeurs à placer sont les racines : calcule Δ, puis (−b ± √Δ) ÷ (2a).";
        return question(t.V, base, 2, factorise ? "Chaque facteur s'annule en une valeur : deux valeurs annulent P(x)." : detailDelta(co) + " est positif : le trinôme a deux racines, donc deux valeurs annulent P(x).", {
          type: "etapes", choix: [], parties: [{ titre: "", type: "nombre", reponse: r1, erreurs: err(r1, r2), aide: aideX },
                                               { titre: "", type: "nombre", reponse: r2, erreurs: err(r2, r1), aide: aideX }],
          tableauTrous: { x: ["−∞", 0, 1, "+∞"], zeros: [false, true, true, false] }, signesAttendus: sg, erreurs: [],
          erreursSignes: [[sg.map(function (w) { return w === "+" ? "−" : "+"; }).join(""), "Les signes sont inversés : a = " + nombre(a) + " est " + mot(s) + ", donc P(x) est " + mot(s) + " à l'extérieur des racines."]],
          aideSignes: "P(x) a le signe de a à l'extérieur des racines (aux deux bouts), et le signe contraire entre elles.",
          saisieAttendue: r1 + "|" + r2 + "|" + sg.join(""), tableauCorrige: { type: "signes", x: xs.map(txt), signes: sg, zeros: [false, true, true, false] }
        });
      }
    },

    /* ---------- 7 bis. Inéquations du second degré ---------- */
    {
      id: "sd-signe",   // ancien titre « Signe d'un trinôme » : l'id reste, les stats suivent
      titre: "Inéquations du second degré",
      fiche: `
        <p>Le trinôme ax² + bx + c est <strong>du signe de a, sauf entre ses racines</strong> (s'il en a).</p>
        <p class="exemple">· Δ &gt; 0, racines x<sub>1</sub> &lt; x<sub>2</sub> : signe de a à l'extérieur de [x<sub>1</sub> ; x<sub>2</sub>], signe contraire entre les racines ;<br>
          · Δ = 0 : signe de a partout, nul en x<sub>0</sub> ;<br>
          · Δ &lt; 0 : signe de a partout.</p>
        <p>Pour résoudre une inéquation du second degré, on ramène d'abord <strong>tous les termes dans le membre de gauche</strong> (on soustrait les termes du membre de droite aux deux membres), pour comparer un trinôme à 0. Puis on étudie le signe du trinôme.</p>
        <div class="exemple"><strong>Exemple 1</strong> : x² − x − 6 &lt; 0<br>
          Δ = (−1)² − 4 × 1 × (−6) = 25 ; racines −2 et 3.<br>
          a = 1 est positif : le trinôme est négatif entre les racines.<br>
          L'ensemble des solutions est ]−2 ; 3[.</div>
        <div class="exemple"><strong>Exemple 2</strong> : x² + 3x ≥ 10<br>
          x² + 3x − 10 ≥ 0 &nbsp;(on soustrait 10 aux deux membres)<br>
          Δ = 3² − 4 × 1 × (−10) = 49 ; racines −5 et 2.<br>
          a = 1 est positif : le trinôme est positif à l'extérieur des racines.<br>
          L'ensemble des solutions est ]−∞ ; −5] ∪ [2 ; +∞[.</div>
        <div class="exemple"><strong>Exemple 3</strong> : (x − 2)(x + 3) ≤ 0, déjà factorisée : on ne développe pas.<br>
          x − 2 s'annule en 2 et x + 3 en −3 ; le coefficient de x² est positif.<br>
          Le produit est négatif entre −3 et 2.<br>
          L'ensemble des solutions est [−3 ; 2].</div>
        <p class="calcul"><strong>Pour s'en souvenir</strong><br>
          a &gt; 0 : parabole ∪, sous l'axe entre les racines. a &lt; 0 : parabole ∩, au-dessus de l'axe entre les racines.</p>`,
      modele: {
        valeurs: {
          racines: { role: "variantes 1 et 2", liste: ["racines entières de −6 à 6, distinctes", "a parmi 1, −1, 2, −2"] },
          sansRacine: { role: "variante 3", liste: ["Δ < 0 : a(x − α)² + β développé, aβ > 0", "inégalité choisie pour que la réponse soit ℝ"] },
          op: { role: "symbole", liste: ["<", "≤", ">", "≥"] }
        },
        calculs: ["signe de a à l'extérieur des racines, signe contraire entre elles"],
        trous: { f: "le trinôme", ineq: "l'inéquation donnée (variante « gauche »)", operation: "l'opération faite aux deux membres", op: "symbole", x1: "petite racine", x2: "grande racine", a: "a", sol: "l'ensemble des solutions", detail: "calcul de Δ et des racines",
                 ext: "signe à l'extérieur", int: "signe entre les racines" },
        enonces: ["Résoudre l'inéquation {f} {op} 0."],
        reponse: "{sol}",
        variantes: [
          { nom: "Racines données", cle: "donnees", poids: 8,
            enonces: ["Le trinôme {f} a pour racines {x1} et {x2}. Résoudre l'inéquation {f} {op} 0."],
            corrige: "a = {a} : le trinôme est {ext} à l'extérieur des racines et {int} entre elles. Donc S = <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : avec a = {a}, le trinôme est {ext} à l'extérieur des racines." }] },
          { nom: "Racines à trouver", cle: "calcul",
            corrige: "{detail}. a = {a} : le trinôme est {ext} à l'extérieur des racines et {int} entre elles. Donc S = <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : avec a = {a}, le trinôme est {ext} à l'extérieur des racines." }] },
          { nom: "Termes à ramener dans le membre de gauche", cle: "gauche", poids: 4,
            enonces: ["Résoudre l'inéquation {ineq}."],
            corrige: "On ramène tout dans le membre de gauche : {f} {op} 0 &nbsp;({operation}).<br>{detail}.<br>a = {a} : le trinôme est {ext} à l'extérieur des racines et {int} entre elles.<br>L'ensemble des solutions est <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : avec a = {a}, le trinôme est {ext} à l'extérieur des racines." }] },
          { nom: "Expression factorisée", cle: "factorisee", poids: 4,
            corrige: "{f1} s'annule en {x1} et {f2} en {x2}.<br>Avec le signe de chaque facteur, le produit est {ext} à l'extérieur de ces valeurs et {int} entre elles.<br>L'ensemble des solutions est <strong>{sol}</strong>.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : le produit est {ext} à l'extérieur des valeurs qui l'annulent." },
                      { si: "valeurs opposées", message: "Attention : {f1} s'annule en {x1} (et non en son opposé)." }] },
          { nom: "Pas de racine", cle: "sans",
            corrige: "{detail} &lt; 0 : pas de racine, le trinôme a toujours le signe de a = {a}. Donc S = <strong>{sol}</strong>.",
            astuce: "Quand Δ &lt; 0, le trinôme ne change jamais de signe.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = choix([1, 1, -1, 2, -2]);
        if (v === "sans") {
          const al = entier(-4, 4), be = Math.sign(a) * entier(1, 6), co = [a * al * al + be, -2 * a * al, a];
          const op = a > 0 ? choix([">", ">="]) : choix(["<", "<="]);
          const sol = [{ a: -INF, b: INF, fa: false, fb: false }];
          return fabriquer(t.V, opts, { f: poly(co), op: SYMB[op], a: nombre(a), sol: M.texteIntervalles(sol), detail: detailDelta(co) },
            { type: "intervalle", reponse: sol, erreurs: [] });
        }
        if (v === "factorisee") {
          // (x − p)(x − q), x(x − p), (p − x)(x − q) ou (ax − ap)(x − q)
          const g = choix(["simple", "simple", "x", "oppose", "coef"]);
          let p, q; do { p = g === "x" ? 0 : nz(-6, 6); q = nz(-6, 6); } while (p === q);
          const k = g === "oppose" ? -1 : g === "coef" ? choix([2, 3]) : 1, f1 = g === "oppose" ? termes([[p, 0], [-1, 1]]) : affine(k, -k * p), f2 = affine(1, -q);
          const s = Math.sign(k), ss = [s, -s, s], sp = [s, 0, 0, s], op = choix(["<", "<=", ">", ">="]);
          const xs = function (u, w) { return [-INF, Math.min(u, w), Math.max(u, w), INF]; }, mot = function (w) { return w > 0 ? "positif" : "négatif"; };
          const sol = ensembleSigne(xs(p, q), sp, ss, op);
          return fabriquer(t.V, opts, { f: (g === "x" ? "x" : "(" + f1 + ")") + "(" + f2 + ")", op: SYMB[op], f1: f1, f2: f2, x1: nombre(p), x2: nombre(q), ext: mot(s), int: mot(-s), sol: M.texteIntervalles(sol) }, {
            type: "intervalle", reponse: sol,
            tableauCorrige: { type: "signes", x: xs(p, q).map(txt), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: [false, true, true, false], nom: "produit" },
            erreurs: [ensembleSigne(xs(p, q), sp, ss, complement(op)), p === -q ? null : ensembleSigne(xs(-p, -q), sp, ss, op)]
          });
        }
        let r1, r2; do { r1 = entier(-6, 6); r2 = entier(-6, 6); } while (r1 >= r2);
        const co = depuisRacines(a, r1, r2), op = choix(["<", "<=", ">", ">="]);
        let ineq = "", operation = "", fauxGauche = null;
        if (v === "gauche") {
          // P(x) = gauche − droite ; on montre « gauche op droite »
          const c0 = co[0], c1 = co[1], c2 = co[2];
          const formes = [];
          if (c0) formes.push([[c0 === 0 ? 0 : 0, c1, c2], [-c0, 0, 0]]);
          if (c1) formes.push([[c0, 0, c2], [0, -c1, 0]]);
          if (c1) formes.push([[0, 0, c2], [-c0, -c1, 0]]);
          const k = choix([1, 2]); formes.push([[c0, c1, c2 + k], [0, 0, k]]);
          const fo = choix(formes), G = fo[0], D = fo[1];
          ineq = poly(G) + " " + SYMB[op].replace("<", "&lt;").replace(">", "&gt;") + " " + poly(D);
          const sous = poly(D);
          operation = "on soustrait " + (sous.indexOf(" ") > 0 ? "(" + sous + ")" : sous) + " aux deux membres";
        }
        const xs = [-INF, r1, r2, INF], ss = [Math.sign(a), -Math.sign(a), Math.sign(a)], sp = [ss[0], 0, 0, ss[2]];
        const sol = ensembleSigne(xs, sp, ss, op);
        const d = co[1] * co[1] - 4 * a * co[0];
        return fabriquer(t.V, opts, {
          f: poly(co), op: SYMB[op], ineq: ineq, operation: operation, x1: nombre(r1), x2: nombre(r2), a: nombre(a), sol: M.texteIntervalles(sol),
          ext: a > 0 ? "positif" : "négatif", int: a > 0 ? "négatif" : "positif",
          detail: detailDelta(co) + ", √Δ = " + nombre(Math.sqrt(d)) + ", racines " + nombre(r1) + " et " + nombre(r2)
        }, {
          type: "intervalle", reponse: sol,
          tableauCorrige: { type: "signes", x: xs.map(txt), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: [false, true, true, false] },
          erreurs: [ensembleSigne(xs, sp, ss, complement(op))]
        });
      }
    }
  ];
})();
