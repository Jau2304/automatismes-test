"use strict";

/* ============================================================
   BANQUE : SYSTÈMES DE DEUX ÉQUATIONS À DEUX INCONNUES (2de)
   Méthode privilégiée : la combinaison ; la substitution quand une
   équation donne déjà y en fonction de x.
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SYSTEMES = (function () {
  const { entier, choix, nombre, pgcd } = M;
  const { tirerVariante, fabriquer, nz } = OUTILS;

  // « 2x − 3y » ; lettres au choix
  function lin(a, b, lx, ly) {
    lx = lx || "x"; ly = ly || "y";
    const m = function (c, l, premier) {
      if (c === 0) return "";
      const abs = Math.abs(c), s = c < 0 ? (premier ? "−" : " − ") : (premier ? "" : " + ");
      return s + (abs === 1 ? "" : nombre(abs)) + l;
    };
    const x = m(a, lx, true);
    return x + m(b, ly, !x) || "0";
  }
  const R = function (n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); };
  // un système affiché avec son accolade
  function systeme(e1, e2) { return '<span class="systeme"><span>' + e1 + '</span><span>' + e2 + '</span></span>'; }
  function eq(e, lx, ly) { return lin(e[0], e[1], lx, ly) + " = " + nombre(e[2]); }

  // Résolution par combinaison (élimination de y), ligne par ligne. e = [a, b, c] pour ax + by = c
  function combinaison(e1, e2, lx, ly) {
    lx = lx || "x"; ly = ly || "y";
    const L = Math.abs(e1[1] * e2[1]) / pgcd(Math.abs(e1[1]), Math.abs(e2[1]));
    const m1 = L / Math.abs(e1[1]), m2 = L / Math.abs(e2[1]);
    const f1 = e1.map(function (c) { return c * m1; }), f2 = e2.map(function (c) { return c * m2; });
    let lignes = "";
    if (m1 !== 1) lignes += "On multiplie la première équation par " + m1 + " : " + eq(f1, lx, ly) + ".<br>";
    if (m2 !== 1) lignes += "On multiplie la seconde équation par " + m2 + " : " + eq(f2, lx, ly) + ".<br>";
    const ajout = Math.sign(f1[1]) !== Math.sign(f2[1]);
    const g = ajout ? [f1[0] + f2[0], 0, f1[2] + f2[2]] : [f1[0] - f2[0], 0, f1[2] - f2[2]];
    lignes += "On " + (ajout ? "additionne" : "soustrait") + " les deux équations pour éliminer " + ly + " : (" + lin(f1[0], f1[1], lx, ly) + ")" + (ajout ? " + " : " − ") + "(" + lin(f2[0], f2[1], lx, ly) + ") = " +
      nombre(f1[2]) + (ajout ? " + " : " − ") + R(f2[2]) + ", donc " + lin(g[0], 0, lx, ly) + " = " + nombre(g[2]);
    const x = g[2] / g[0];
    lignes += (g[0] !== 1 ? ", donc " + lx + " = " + nombre(x) : "") + ".<br>";
    // on remplace dans l'équation où y a le plus petit coefficient
    const e = Math.abs(e1[1]) <= Math.abs(e2[1]) ? e1 : e2, nom = e === e1 ? "la première" : "la seconde";
    const reste = e[2] - e[0] * x, y = reste / e[1];
    lignes += "On remplace " + lx + " par " + nombre(x) + " dans " + nom + " équation : " + (e[0] === 1 ? "" : e[0] === -1 ? "−" : nombre(e[0]) + " × ") + R(x) + (e[1] < 0 ? " − " : " + ") +
      (Math.abs(e[1]) === 1 ? "" : Math.abs(e[1])) + ly + " = " + nombre(e[2]) + ", donc " + lin(0, e[1], lx, ly) + " = " + nombre(reste) + (e[1] !== 1 ? ", donc " + ly + " = " + nombre(y) : "") + ".<br>";
    return { lignes: lignes, x: x, y: y };
  }

  const FICHE = `
        <p>Résoudre un système de deux équations à deux inconnues, c'est trouver le couple (x ; y) qui vérifie <strong>les deux équations à la fois</strong>.</p>
        <div class="formule">Combinaison : on multiplie les équations pour que y ait des coefficients opposés (ou égaux), puis on les additionne (ou on les soustrait) pour éliminer y</div>
        <p>On trouve ainsi x, puis on remplace x par sa valeur dans une équation pour trouver y. Quand une équation donne déjà y = …, on peut aussi <strong>substituer</strong> : on remplace y par cette expression dans l'autre équation.</p>
        <div class="exemple"><strong>Exemple 1</strong> : ` + systeme("2x + y = 7", "3x − y = 8") + `<br>
          On additionne les deux équations : 5x = 15, donc x = 3.<br>
          On remplace x par 3 dans la première : 6 + y = 7, donc y = 1.<br>
          La solution est le couple (3 ; 1).</div>
        <div class="exemple"><strong>Exemple 2</strong> : ` + systeme("x + 2y = 7", "3x + y = 11") + `<br>
          On multiplie la seconde équation par 2 : 6x + 2y = 22.<br>
          On soustrait la première : 5x = 15, donc x = 3.<br>
          On remplace x par 3 dans la seconde : 9 + y = 11, donc y = 2.<br>
          La solution est le couple (3 ; 2).</div>
        <div class="calcul"><strong>Vérifier sa solution</strong><br>
          On remplace x et y dans les deux équations : chacune doit être vraie. Exemple 2 : 3 + 2 × 2 = 7 et 3 × 3 + 2 = 11.</div>`;

  return [

    /* ---------- 1. Résoudre un système ---------- */
    {
      id: "sys-resoudre",
      titre: "Résoudre un système",
      fiche: FICHE,
      modele: {
        valeurs: {
          solution: { role: "le couple solution", liste: ["x et y entiers de −5 à 5"] },
          coefs: { role: "les coefficients", liste: ["de −5 à 5, non nuls", "variante 1 : coefficients de y opposés", "variante 2 : une équation à multiplier", "variante 3 : les deux équations à multiplier", "variante 4 : une équation de la forme y = ax + b"] }
        },
        calculs: ["combinaison (ou substitution) ; les seconds membres sont calculés à partir de la solution"],
        trous: { sys: "le système", lignes: "la résolution", sol: "le couple solution" },
        enonces: ["Résoudre le système {sys}"],
        consigne: "Écris le couple solution (x ; y).",
        reponse: "{sol}",
        corrige: "{lignes}La solution est le couple <strong>{sol}</strong>.",
        erreurs: [{ si: "x et y inversés", message: "Le couple s'écrit (x ; y) : la valeur de x d'abord." },
                  { si: "mauvais signe de y", message: "Vérifie le calcul de y en remplaçant x dans une équation." }],
        variantes: [
          { nom: "Coefficients de y opposés", cle: "opposes", poids: 3 },
          { nom: "Une équation à multiplier", cle: "multiplier", poids: 3 },
          { nom: "Deux équations à multiplier", cle: "deux" },
          { nom: "Substitution (y = ax + b)", cle: "substitution", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        for (;;) {
          const x = entier(-5, 5), y = entier(-5, 5);
          if (v === "substitution") {
            const a = nz(-3, 3), b = y - a * x, p = nz(-4, 4), q = nz(-3, 3);
            if (Math.abs(b) > 9 || p + q * a === 0) continue;
            const c = p * x + q * y;
            const yx = (a === 1 ? "" : a === -1 ? "−" : nombre(a)) + "x" + (b ? (b < 0 ? " − " : " + ") + Math.abs(b) : "");
            const k = p + q * a, cte = c - q * b;
            const lignes = "La première équation donne y. On remplace y par " + yx + " dans la seconde : " + lin(p, 0) + (q < 0 ? " − " : " + ") + (Math.abs(q) === 1 ? "" : Math.abs(q)) + "(" + yx + ") = " + nombre(c) +
              ", donc " + lin(k, 0) + (q * b ? (q * b < 0 ? " − " : " + ") + Math.abs(q * b) : "") + " = " + nombre(c) + ", donc " + lin(k, 0) + " = " + nombre(cte) + (k !== 1 ? ", donc x = " + nombre(x) : "") + ".<br>" +
              "Puis y = " + (a === 1 ? "" : a === -1 ? "−" : nombre(a) + " × ") + R(x) + (b ? (b < 0 ? " − " : " + ") + Math.abs(b) : "") + " = " + nombre(y) + ".<br>";
            return fabriquer(t.V, opts, { sys: systeme("y = " + yx, eq([p, q, c])), lignes: lignes, sol: "(" + nombre(x) + " ; " + nombre(y) + ")" },
              { type: "couple", reponse: [x, y], erreurs: [x === y ? null : [y, x], y === 0 ? null : [x, -y]] });
          }
          let a1 = nz(-5, 5), b1 = nz(-4, 4), a2 = nz(-5, 5), b2 = nz(-4, 4);
          if (v === "opposes") b2 = -b1;
          if (v === "multiplier") { b1 = choix([1, -1]) * entier(1, 2); b2 = b1 * choix([2, 3, -2, -3]); if (Math.random() < 0.5) { const tmp = b1; b1 = b2; b2 = tmp; } }
          if (v === "deux") { const p = choix([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3]]); b1 = p[0] * choix([1, -1]); b2 = p[1] * choix([1, -1]); }
          if (a1 * b2 - a2 * b1 === 0 || (v === "opposes" && Math.abs(b1) > 3)) continue;
          if (v === "multiplier" && (Math.abs(a1) === Math.abs(a2))) continue;
          const e1 = [a1, b1, a1 * x + b1 * y], e2 = [a2, b2, a2 * x + b2 * y];
          if (Math.abs(e1[2]) > 30 || Math.abs(e2[2]) > 30) continue;
          const r = combinaison(e1, e2);
          return fabriquer(t.V, opts, { sys: systeme(eq(e1), eq(e2)), lignes: r.lignes, sol: "(" + nombre(x) + " ; " + nombre(y) + ")" },
            { type: "couple", reponse: [x, y], erreurs: [x === y ? null : [y, x], y === 0 ? null : [x, -y]] });
        }
      }
    },

    /* ---------- 2. Problème menant à un système ---------- */
    {
      id: "sys-probleme",
      titre: "Problème et système",
      fiche: `
        <p>Pour résoudre un problème à deux inconnues :</p>
        <p class="exemple">1. on nomme les deux inconnues x et y ;<br>
          2. on traduit chaque information de l'énoncé par une équation ;<br>
          3. on résout le système, de préférence par combinaison ;<br>
          4. on répond à la question, avec les unités.</p>
        <div class="exemple"><strong>Exemple</strong> : 3 cahiers et 2 stylos coûtent 11 € ; 2 cahiers et 4 stylos coûtent 10 €.<br>
          On note x le prix d'un cahier et y le prix d'un stylo : ` + systeme("3x + 2y = 11", "2x + 4y = 10") + `<br>
          On multiplie la première équation par 2 : 6x + 4y = 22.<br>
          On soustrait la seconde : 4x = 12, donc x = 3.<br>
          On remplace x par 3 dans la première : 9 + 2y = 11, donc y = 1.<br>
          Un cahier coûte 3 € et un stylo 1 €.</div>
        <div class="calcul"><strong>Vérifier sa solution</strong><br>
          On reprend l'énoncé avec les valeurs trouvées : 2 × 3 + 4 × 1 = 10 €. C'est bien le prix annoncé.</div>`,
      modele: {
        valeurs: {
          situations: { role: "les situations", liste: ["deux achats (prix entiers de 1 à 9 €)", "un groupe d'adultes et d'enfants (nombre de personnes et prix total)", "des pièces de 1 € et de 2 € (nombre de pièces et montant)"] }
        },
        calculs: ["les données sont calculées à partir de la solution"],
        trous: { enonce: "le problème", inconnues: "le choix des inconnues", sys: "le système", lignes: "la résolution", conclusion: "la réponse", rep: "les deux réponses" },
        enonces: ["{enonce}"],
        consigne: "Remplis les deux cases.",
        reponse: "{rep}",
        corrige: "{inconnues} : {sys}<br>{lignes}{conclusion}",
        variantes: [
          { nom: "Deux achats", cle: "achats", poids: 2 },
          { nom: "Adultes et enfants", cle: "groupe", poids: 2 },
          { nom: "Pièces de monnaie", cle: "pieces" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        for (;;) {
          let e1, e2, x, y, enonce, inconnues, titres, conclusion, lx = "x", ly = "y";
          if (v === "achats") {
            const o = choix([["cahiers", "stylos", "cahier", "stylo"], ["croissants", "pains au chocolat", "croissant", "pain au chocolat"], ["cafés", "jus de fruits", "café", "jus de fruits"]]);
            x = entier(1, 6); y = entier(1, 6); if (x === y) continue;
            const a1 = entier(1, 4), b1 = entier(1, 4), a2 = entier(1, 4), b2 = entier(1, 4);
            if (a1 * b2 - a2 * b1 === 0) continue;
            e1 = [a1, b1, a1 * x + b1 * y]; e2 = [a2, b2, a2 * x + b2 * y];
            const art = function (n, pl, sg) { return n + " " + (n > 1 ? pl : sg); };
            enonce = art(a1, o[0], o[2]) + " et " + art(b1, o[1], o[3]) + " coûtent " + e1[2] + " €. " + art(a2, o[0], o[2]).replace(/^./, function (c) { return c.toUpperCase(); }) + " et " + art(b2, o[1], o[3]) + " coûtent " + e2[2] + " €. Quel est le prix d'un " + o[2] + ", et celui d'un " + o[3] + " ?";
            inconnues = "On note x le prix d'un " + o[2] + " et y celui d'un " + o[3] + ", en euros";
            titres = ["Prix d'un " + o[2] + " (€)", "Prix d'un " + o[3] + " (€)"];
            conclusion = "Un " + o[2] + " coûte <strong>" + x + " €</strong> et un " + o[3] + " <strong>" + y + " €</strong>.";
          } else if (v === "groupe") {
            const pa = choix([12, 14, 15, 16, 18, 20]), pe = choix([6, 8, 9, 10]);
            x = entier(2, 9); y = entier(2, 9); const n = x + y;
            e1 = [1, 1, n]; e2 = [pa, pe, pa * x + pe * y];
            enonce = "Au musée, l'entrée coûte " + pa + " € pour un adulte et " + pe + " € pour un enfant. Un groupe de " + n + " personnes paie " + e2[2] + " €. Combien y a-t-il d'adultes, et d'enfants ?";
            inconnues = "On note x le nombre d'adultes et y le nombre d'enfants";
            titres = ["Adultes", "Enfants"];
            conclusion = "Il y a <strong>" + x + " adultes</strong> et <strong>" + y + " enfants</strong>.";
          } else {
            x = entier(2, 12); y = entier(2, 12); if (x === y) continue;
            e1 = [1, 1, x + y]; e2 = [1, 2, x + 2 * y];
            enonce = "Une tirelire contient " + (x + y) + " pièces, des pièces de 1 € et de 2 €, pour un montant de " + e2[2] + " €. Combien y a-t-il de pièces de 1 €, et de pièces de 2 € ?";
            inconnues = "On note x le nombre de pièces de 1 € et y le nombre de pièces de 2 €";
            titres = ["Pièces de 1 €", "Pièces de 2 €"];
            conclusion = "Il y a <strong>" + x + " pièces de 1 €</strong> et <strong>" + y + " pièces de 2 €</strong>.";
          }
          const r = combinaison(e1, e2, lx, ly);
          return fabriquer(t.V, opts, { enonce: enonce, inconnues: inconnues, sys: systeme(eq(e1), eq(e2)), lignes: r.lignes, conclusion: conclusion, rep: titres[0] + " : " + x + " ; " + titres[1] + " : " + y },
            { type: "etapes", choix: [], parties: [
                { titre: titres[0], type: "nombre", reponse: x, erreurs: [[y, "Tu as inversé les deux réponses."]].filter(function (e) { return e[0] !== x; }), aide: "Traduis chaque information par une équation, puis résous le système." },
                { titre: titres[1], type: "nombre", reponse: y, erreurs: [[x, "Tu as inversé les deux réponses."]].filter(function (e) { return e[0] !== y; }), aide: "Remplace la première valeur trouvée dans une équation pour trouver la seconde." }],
              saisieAttendue: x + "|" + y });
        }
      }
    }
  ];
})();
