"use strict";

/* ============================================================
   BANQUE : PROBABILITÉS (révisions de seconde, sans probabilités
   conditionnelles), pour la 1re STMG et la 1re spécialité.
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   Réponses : une fraction (pas forcément simplifiée) ou un décimal.
   ============================================================ */

const AUTOS_PROBABILITES = (function () {
  const { entier, choix, nombre, melanger, pgcd } = M;
  const { tirerVariante, fabriquer, F } = OUTILS;
  // Plusieurs informations dans un énoncé : une par ligne
  const liste = function (l) { return '<ul class="donnees">' + l.map(function (x, i) { return "<li>" + x + (i < l.length - 1 ? " ;" : ".") + "</li>"; }).join("") + "</ul>"; };
  const boules = function (n, coul) { return n + " boule" + (n > 1 ? "s " + coul + "s" : " " + coul); };

  // Fraction simplifiée en affichage, avec sa valeur décimale si elle est courte
  function frac(n, d) {
    const g = pgcd(n, d) || 1, a = n / g, b = d / g;
    if (b === 1) return nombre(a);
    const dec = a / b, court = Math.abs(dec * 1000 - Math.round(dec * 1000)) < 1e-9;
    return F(a, b) + (court ? " = " + nombre(dec) : "");
  }
  // Un tableau de données (énoncé)
  function tableau(lignes, entete) {
    return '<table class="fiche-tableau tableau-proba">' + lignes.map(function (l, i) {
      return "<tr>" + l.map(function (c, j) { const th = (i === 0 && entete) || j === 0; return (th ? "<th>" : "<td>") + c + (th ? "</th>" : "</td>"); }).join("") + "</tr>";
    }).join("") + "</table>";
  }
  // Réponse attendue sous forme tapable : décimal court, sinon fraction irréductible
  function saisie(v) {
    for (let d = 1; d <= 400; d++) {
      const n = Math.round(v * d);
      if (Math.abs(n / d - v) < 1e-9) {
        const court = Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9;
        return court ? String(M.arrondi(v, 3)).replace(".", ",") : n + "/" + d;
      }
    }
    return String(v);
  }
  const CONSIGNE = "Réponds par une fraction ou un nombre décimal.";

  return [

    /* ---------- 1. Équiprobabilité ---------- */
    {
      id: "prob-equiprobabilite",
      titre: "Probabilité et équiprobabilité",
      fiche: `
        <p>Quand toutes les issues ont la même probabilité (on dit qu'il y a <strong>équiprobabilité</strong> : « au hasard », dé ou pièce équilibrés…) :</p>
        <div class="formule">P(A) = <span class="frac"><span>nombre d'issues favorables à A</span><span>nombre total d'issues</span></span></div>
        <p>On compte les issues qui réalisent l'événement, puis on divise par le nombre total d'issues. Une probabilité est toujours comprise entre 0 et 1.</p>
        <div class="exemple"><strong>Exemple 1</strong> : une urne contient 3 boules rouges, 5 bleues et 2 vertes. On tire une boule au hasard.<br>
          Il y a 3 + 5 + 2 = 10 boules, dont 5 bleues.<br>
          P(« bleue ») = <span class="frac"><span>5</span><span>10</span></span> = <span class="frac"><span>1</span><span>2</span></span> = 0,5.</div>
        <div class="exemple"><strong>Exemple 2</strong> : on lance un dé équilibré à 6 faces. A : « obtenir un multiple de 3 ».<br>
          Les issues favorables sont 3 et 6 : il y en a 2 sur 6.<br>
          P(A) = <span class="frac"><span>2</span><span>6</span></span> = <span class="frac"><span>1</span><span>3</span></span>.</div>`,
      modele: {
        valeurs: {
          urne: { role: "urne", liste: ["2 ou 3 couleurs, de 1 à 9 boules chacune"] },
          de: { role: "dé", liste: ["dé à 6 faces (ou 8, 10, 12) ; événements : pair, impair, multiple de 3, supérieur à k, inférieur à k"] },
          cartes: { role: "jeu de 32 cartes", liste: ["4 couleurs (cœur, carreau, pique, trèfle), 8 valeurs de l'as au 7 ; figures : valet, dame, roi"] }
        },
        calculs: ["issues favorables ÷ issues possibles"],
        trous: { enonce: "la situation", favorables: "les issues favorables", nf: "leur nombre", n: "le nombre total d'issues", rep: "la probabilité" },
        enonces: ["{enonce}"],
        consigne: CONSIGNE,
        reponse: "{rep}",
        corrige: "Il y a {n} issues possibles, toutes équiprobables. {favorables}<br>La probabilité est <strong>{rep}</strong>.",
        erreurs: [{ si: "favorables ÷ défavorables", message: "On divise par le nombre total d'issues, pas par le nombre d'issues défavorables." },
                  { si: "le contraire", message: "C'est la probabilité de l'événement contraire : relis l'événement demandé." }],
        variantes: [
          { nom: "Urne", cle: "urne", poids: 2 },
          { nom: "Dé", cle: "de", poids: 2 },
          { nom: "Jeu de 32 cartes", cle: "cartes" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let enonce, nf, n, favorables;
        if (v === "urne") {
          const cs = melanger([["rouges", "rouge"], ["bleues", "bleue"], ["vertes", "verte"], ["jaunes", "jaune"]]).slice(0, choix([2, 3]));
          const nb = cs.map(function () { return entier(1, 9); }), k = entier(0, cs.length - 1);
          n = nb.reduce(function (a, b) { return a + b; }, 0); nf = nb[k];
          enonce = "Une urne contient :" + liste(cs.map(function (c, i) { return boules(nb[i], c[1]); })) + "On tire une boule au hasard. Quelle est la probabilité qu'elle soit " + cs[k][1] + " ?";
          favorables = "Il y a " + nf + " boule" + (nf > 1 ? "s " + cs[k][0] : " " + cs[k][1]) + ".";
        } else if (v === "de") {
          n = choix([6, 6, 6, 8, 10, 12]);
          const evs = [
            ["obtenir un nombre pair", function (x) { return x % 2 === 0; }],
            ["obtenir un nombre impair", function (x) { return x % 2 === 1; }],
            ["obtenir un multiple de 3", function (x) { return x % 3 === 0; }]
          ];
          const k = entier(2, n - 2);
          evs.push(["obtenir un nombre strictement supérieur à " + k, function (x) { return x > k; }], ["obtenir un nombre inférieur ou égal à " + k, function (x) { return x <= k; }]);
          const e = choix(evs), fav = []; for (let x = 1; x <= n; x++) if (e[1](x)) fav.push(x);
          nf = fav.length;
          enonce = "On lance un dé équilibré à " + n + " faces numérotées de 1 à " + n + ". Quelle est la probabilité de l'événement « " + e[0] + " » ?";
          favorables = "Les issues favorables sont " + fav.join(", ") + " : il y en a " + nf + ".";
        } else {
          n = 32;
          const e = choix([["un cœur", 8, "Il y a 8 cœurs (de l'as au 7)."], ["un roi", 4, "Il y a 4 rois, un par couleur."], ["une figure (valet, dame ou roi)", 12, "Il y a 3 figures par couleur, soit 12 figures."],
                           ["un as rouge", 2, "Il y a 2 as rouges (cœur et carreau)."], ["une carte rouge", 16, "Il y a 16 cartes rouges (cœurs et carreaux)."], ["un pique ou un trèfle", 16, "Il y a 8 piques et 8 trèfles."]]);
          nf = e[1];
          enonce = "On tire une carte au hasard dans un jeu de 32 cartes :" + liste(["4 couleurs : cœur, carreau, pique, trèfle", "8 cartes par couleur : as, roi, dame, valet, 10, 9, 8, 7"]) + "Quelle est la probabilité de tirer " + e[0] + " ?";
          favorables = e[2];
        }
        return fabriquer(t.V, opts, { enonce: enonce, favorables: favorables, nf: String(nf), n: String(n), rep: frac(nf, n) },
          { type: "nombre", reponse: nf / n, saisieAttendue: saisie(nf / n), erreurs: [n - nf ? nf / (n - nf) : null, (n - nf) / n === nf / n ? null : (n - nf) / n] });
      }
    },

    /* ---------- 2. Événement contraire ---------- */
    {
      id: "prob-contraire",
      titre: "Événement contraire",
      fiche: `
        <p>L'événement contraire de A, noté Ā (« A barre »), est réalisé quand A ne l'est pas.</p>
        <div class="formule">P(Ā) = 1 − P(A)</div>
        <p>Pour décrire Ā, on nie la phrase de A : « au moins un » devient « aucun », « pair » devient « impair », « supérieur ou égal à 4 » devient « strictement inférieur à 4 ».</p>
        <div class="exemple"><strong>Exemple 1</strong> : P(A) = 0,35.<br>
          P(Ā) = 1 − 0,35 = 0,65.</div>
        <div class="exemple"><strong>Exemple 2</strong> : A : « obtenir au moins un pile en lançant deux pièces ».<br>
          Ā : « n'obtenir aucun pile », c'est-à-dire « obtenir deux faces ».</div>`,
      modele: {
        valeurs: {
          p: { role: "P(A)", liste: ["décimal à deux chiffres, fraction ou pourcentage"] },
          phrases: { role: "variante phrase", liste: ["au moins un, pair, supérieur ou égal, tous…"] }
        },
        calculs: ["1 − P(A)"],
        trous: { enonce: "la situation", calcul: "le calcul", rep: "la réponse" },
        enonces: ["{enonce}"],
        reponse: "{rep}",
        corrige: "{calcul}",
        variantes: [
          { nom: "P(A) décimal", cle: "decimal", poids: 2, consigne: CONSIGNE,
            erreurs: [{ si: "P(A) recopiée", message: "On cherche la probabilité de l'événement contraire : P(Ā) = 1 − P(A)." }] },
          { nom: "P(A) en fraction", cle: "fraction", consigne: CONSIGNE,
            erreurs: [{ si: "P(A) recopiée", message: "On cherche la probabilité de l'événement contraire : P(Ā) = 1 − P(A)." }] },
          { nom: "En contexte (pourcentage)", cle: "contexte", consigne: "Réponds par un nombre décimal (ou une fraction).",
            erreurs: [{ si: "le pourcentage sans le convertir", message: "Une probabilité est comprise entre 0 et 1 : convertis le pourcentage (par exemple 40 % = 0,4)." }] },
          { nom: "Décrire l'événement contraire", cle: "phrase", poids: 2,
            erreurs: [{ si: "mauvaise négation", message: "Le contraire contient toutes les issues qui ne réalisent pas A, et seulement elles." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "phrase") {
          const P = choix([
            ["On lance deux pièces. A : « obtenir au moins un pile ».", "obtenir deux faces", ["obtenir au plus un pile", "obtenir deux piles", "obtenir exactement un face"]],
            ["On lance un dé à 6 faces. A : « obtenir un nombre supérieur ou égal à 4 ».", "obtenir un nombre inférieur ou égal à 3", ["obtenir un nombre inférieur ou égal à 4", "obtenir un nombre strictement supérieur à 4", "obtenir 1 ou 2"]],
            ["On tire une carte. A : « tirer un cœur ou un carreau ».", "tirer un pique ou un trèfle", ["tirer un cœur et un carreau", "tirer une carte noire ou un cœur", "ne pas tirer de cœur"]],
            ["On interroge trois élèves. A : « tous les trois sont externes ».", "au moins un des trois n'est pas externe", ["aucun des trois n'est externe", "exactement un des trois est externe", "au plus deux des trois sont externes et au moins un est externe"]],
            ["On lance un dé à 6 faces. A : « obtenir un nombre pair ».", "obtenir un nombre impair", ["obtenir 1", "obtenir un multiple de 3", "obtenir un nombre pair ou 1"]]
          ]);
          const liste = melanger([P[1]].concat(P[2]));
          return fabriquer(t.V, opts, { enonce: P[0] + " Quel est l'événement contraire de A ?", calcul: "Ā est réalisé exactement quand A ne l'est pas : Ā = « <strong>" + P[1] + "</strong> ».", rep: P[1] },
            { type: "choix", choix: liste, reponse: P[1], saisieAttendue: P[1], erreurs: [P[2][0]] });
        }
        if (v === "fraction") {
          const d = choix([3, 4, 5, 6, 7, 8, 9, 10, 12]); let n; do { n = entier(1, d - 1); } while (pgcd(n, d) !== 1);
          return fabriquer(t.V, opts, { enonce: "On sait que P(A) = " + F(n, d) + ". Calculer P(Ā).", calcul: "P(Ā) = 1 − " + F(n, d) + " = " + F(d, d) + " − " + F(n, d) + " = <strong>" + F(d - n, d) + "</strong>.", rep: F(d - n, d) },
            { type: "nombre", reponse: (d - n) / d, saisieAttendue: saisie((d - n) / d), erreurs: [n / d] });
        }
        if (v === "contexte") {
          const C = choix([["qu'il pleuve demain", "qu'il ne pleuve pas demain"], ["qu'un appareil tombe en panne pendant la garantie", "qu'il ne tombe pas en panne pendant la garantie"], ["qu'un client achète une boisson", "qu'il n'en achète pas"], ["qu'un élève choisi au hasard soit demi-pensionnaire", "qu'il ne le soit pas"]]);
          const p = choix([5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90, 95]);
          return fabriquer(t.V, opts, { enonce: "La probabilité " + C[0] + " est de " + p + " %. Quelle est la probabilité " + C[1] + " ?",
              calcul: p + " % = " + nombre(p / 100) + ". La probabilité cherchée est celle de l'événement contraire : 1 − " + nombre(p / 100) + " = <strong>" + nombre(1 - p / 100) + "</strong>.", rep: nombre(1 - p / 100) },
            { type: "nombre", reponse: 1 - p / 100, saisieAttendue: saisie(1 - p / 100), zero: { t: p, forme: "decimal" }, erreurs: [100 - p] });
        }
        const p = entier(1, 99) / 100;
        return fabriquer(t.V, opts, { enonce: "On sait que P(A) = " + nombre(p) + ". Calculer P(Ā).", calcul: "P(Ā) = 1 − P(A) = 1 − " + nombre(p) + " = <strong>" + nombre(1 - p) + "</strong>.", rep: nombre(M.arrondi(1 - p, 2)) },
          { type: "nombre", reponse: M.arrondi(1 - p, 2), saisieAttendue: saisie(M.arrondi(1 - p, 2)), erreurs: [M.proche(p, 1 - p) ? null : p] });
      }
    },

    /* ---------- 3. Réunion et intersection ---------- */
    {
      id: "prob-union",
      titre: "Réunion et intersection",
      fiche: `
        <p>A ∪ B (« A ou B ») est réalisé quand au moins un des deux l'est ; A ∩ B (« A et B ») quand les deux le sont.</p>
        <div class="formule">P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</div>
        <p>On retire P(A ∩ B) car les issues communes ont été comptées deux fois. Si A et B sont <strong>incompatibles</strong> (A ∩ B = ∅), alors P(A ∪ B) = P(A) + P(B). La formule permet aussi de retrouver une des quatre probabilités quand on connaît les trois autres.</p>
        <div class="exemple"><strong>Exemple 1</strong> : P(A) = 0,5, P(B) = 0,3 et P(A ∩ B) = 0,1.<br>
          P(A ∪ B) = 0,5 + 0,3 − 0,1 = 0,7.</div>
        <div class="exemple"><strong>Exemple 2</strong> : P(A) = 0,4, P(B) = 0,35 et P(A ∪ B) = 0,6.<br>
          0,6 = 0,4 + 0,35 − P(A ∩ B), donc P(A ∩ B) = 0,4 + 0,35 − 0,6 = 0,15.</div>`,
      modele: {
        valeurs: { p: { role: "les probabilités", liste: ["décimaux à deux chiffres, cohérents : P(A ∩ B) ≤ P(A), P(B) et P(A ∪ B) ≤ 1"] } },
        calculs: ["P(A ∪ B) = P(A) + P(B) − P(A ∩ B), dans le sens demandé"],
        trous: { donnees: "les probabilités données", cherche: "la probabilité cherchée", calcul: "le calcul", rep: "la réponse" },
        enonces: ["A et B sont deux événements tels que :{donnees}Calculer {cherche}."],
        consigne: CONSIGNE,
        reponse: "{rep}",
        corrige: "{calcul}",
        variantes: [
          { nom: "Calculer P(A ∪ B)", cle: "union", poids: 2,
            erreurs: [{ si: "P(A ∩ B) oubliée", message: "Les issues de A ∩ B sont comptées deux fois dans P(A) + P(B) : on soustrait P(A ∩ B)." }] },
          { nom: "Calculer P(A ∩ B)", cle: "inter",
            erreurs: [{ si: "signe inversé", message: "P(A ∩ B) = P(A) + P(B) − P(A ∪ B)." }] },
          { nom: "Calculer P(B)", cle: "manquant",
            erreurs: [{ si: "signe inversé", message: "P(B) = P(A ∪ B) − P(A) + P(A ∩ B)." }] },
          { nom: "Événements incompatibles", cle: "incompatibles",
            erreurs: [{ si: "produit au lieu de somme", message: "A et B sont incompatibles : P(A ∩ B) = 0, donc P(A ∪ B) = P(A) + P(B)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, i;
        do { a = entier(10, 70); b = entier(10, 70); i = v === "incompatibles" ? 0 : entier(5, Math.min(a, b) - 5); } while (a + b - i > 95 || (v !== "incompatibles" && Math.min(a, b) < 10));
        const u = a + b - i, n = function (x) { return nombre(x / 100); };
        if (v === "incompatibles") {
          return fabriquer(t.V, opts, { donnees: liste(["P(A) = " + n(a), "P(B) = " + n(b), "A et B sont incompatibles"]), cherche: "P(A ∪ B)",
              calcul: "A et B sont incompatibles : P(A ∩ B) = 0, donc P(A ∪ B) = " + n(a) + " + " + n(b) + " = <strong>" + n(u) + "</strong>.", rep: n(u) },
            { type: "nombre", reponse: u / 100, saisieAttendue: saisie(u / 100), erreurs: [a * b / 10000] });
        }
        if (v === "union") return fabriquer(t.V, opts, { donnees: liste(["P(A) = " + n(a), "P(B) = " + n(b), "P(A ∩ B) = " + n(i)]), cherche: "P(A ∪ B)",
            calcul: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = " + n(a) + " + " + n(b) + " − " + n(i) + " = <strong>" + n(u) + "</strong>.", rep: n(u) },
          { type: "nombre", reponse: u / 100, saisieAttendue: saisie(u / 100), erreurs: [a + b <= 100 ? (a + b) / 100 : null] });
        if (v === "inter") return fabriquer(t.V, opts, { donnees: liste(["P(A) = " + n(a), "P(B) = " + n(b), "P(A ∪ B) = " + n(u)]), cherche: "P(A ∩ B)",
            calcul: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B), donc P(A ∩ B) = P(A) + P(B) − P(A ∪ B) = " + n(a) + " + " + n(b) + " − " + n(u) + " = <strong>" + n(i) + "</strong>.", rep: n(i) },
          { type: "nombre", reponse: i / 100, saisieAttendue: saisie(i / 100), erreurs: [Math.abs(u - a - b) !== i && u - a - b > 0 ? (u - a - b) / 100 : null] });
        return fabriquer(t.V, opts, { donnees: liste(["P(A) = " + n(a), "P(A ∪ B) = " + n(u), "P(A ∩ B) = " + n(i)]), cherche: "P(B)",
            calcul: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B), donc P(B) = P(A ∪ B) − P(A) + P(A ∩ B) = " + n(u) + " − " + n(a) + " + " + n(i) + " = <strong>" + n(b) + "</strong>.", rep: n(b) },
          { type: "nombre", reponse: b / 100, saisieAttendue: saisie(b / 100), erreurs: [u - a - i !== b && u - a - i > 0 ? (u - a - i) / 100 : null] });
      }
    },

    /* ---------- 4. Loi de probabilité ---------- */
    {
      id: "prob-loi",
      titre: "Loi de probabilité",
      fiche: `
        <p>Une <strong>loi de probabilité</strong> donne la probabilité de chaque issue. La somme de toutes ces probabilités vaut toujours 1.</p>
        <div class="formule">p<sub>1</sub> + p<sub>2</sub> + … + p<sub>n</sub> = 1</div>
        <p>Pour une probabilité manquante, on calcule 1 moins la somme des autres. Pour un événement, on additionne les probabilités des issues qui le réalisent.</p>
        <div class="exemple"><strong>Exemple 1</strong> : issues 1, 2, 3, 4 de probabilités 0,1 ; 0,3 ; p ; 0,2.<br>
          p = 1 − (0,1 + 0,3 + 0,2) = 1 − 0,6 = 0,4.</div>
        <div class="exemple"><strong>Exemple 2</strong> : avec la même loi, A : « obtenir au moins 3 ».<br>
          Les issues 3 et 4 réalisent A : P(A) = 0,4 + 0,2 = 0,6.</div>`,
      modele: {
        valeurs: { loi: { role: "la loi", liste: ["4 ou 5 issues (1 à 5), probabilités décimales à deux chiffres (ou fractions de même dénominateur), de somme 1"] } },
        calculs: ["1 − somme des autres, ou somme des issues de l'événement"],
        trous: { tab: "le tableau de la loi", ev: "l'événement", calcul: "le calcul", rep: "la réponse" },
        consigne: CONSIGNE,
        reponse: "{rep}",
        corrige: "{calcul}",
        variantes: [
          { nom: "Probabilité manquante", cle: "manquante", poids: 2,
            enonces: ["Voici la loi de probabilité d'une expérience aléatoire :{tab}Calculer p."],
            erreurs: [{ si: "somme des autres", message: "La somme de toutes les probabilités vaut 1 : p = 1 − (somme des autres)." }] },
          { nom: "Probabilité d'un événement", cle: "evenement", poids: 2,
            enonces: ["Voici la loi de probabilité d'une expérience aléatoire :{tab}Calculer la probabilité de l'événement « {ev} »."],
            erreurs: [{ si: "une issue oubliée ou de trop", message: "Additionne les probabilités de toutes les issues qui réalisent l'événement, et seulement elles." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const k = choix([4, 5]); let p;
        do { p = []; let reste = 100; for (let j = 0; j < k - 1; j++) { const x = 5 * entier(1, 8); p.push(x); reste -= x; } p.push(reste); } while (p[k - 1] < 5);
        p = melanger(p);
        const n = function (x) { return nombre(x / 100); };
        if (v === "manquante") {
          const m = entier(0, k - 1), autres = p.filter(function (_, j) { return j !== m; }), somme = autres.reduce(function (a, b) { return a + b; }, 0);
          const tab = '<div class="tableau-defile">' + tableauProba(p.map(function (x, j) { return j === m ? "p" : n(x); }), k) + '</div>';
          return fabriquer(t.V, opts, { tab: tab, calcul: "La somme des probabilités vaut 1 : p = 1 − (" + autres.map(n).join(" + ") + ") = 1 − " + n(somme) + " = <strong>" + n(p[m]) + "</strong>.", rep: n(p[m]) },
            { type: "nombre", reponse: p[m] / 100, saisieAttendue: saisie(p[m] / 100), erreurs: [somme === p[m] ? null : somme / 100] });
        }
        const seuil = entier(2, k - 1), plus = Math.random() < 0.5;
        const issues = []; for (let j = 1; j <= k; j++) if (plus ? j >= seuil : j <= seuil) issues.push(j);
        const somme = issues.reduce(function (a, j) { return a + p[j - 1]; }, 0);
        const tab = '<div class="tableau-defile">' + tableauProba(p.map(n), k) + '</div>';
        const ev = "obtenir " + (plus ? "au moins " : "au plus ") + seuil;
        const sansBorne = issues.filter(function (j) { return j !== seuil; }).reduce(function (a, j) { return a + p[j - 1]; }, 0);
        return fabriquer(t.V, opts, { tab: tab, ev: ev, calcul: "Les issues " + issues.join(", ") + " réalisent l'événement : P = " + issues.map(function (j) { return n(p[j - 1]); }).join(" + ") + " = <strong>" + n(somme) + "</strong>.", rep: n(somme) },
          { type: "nombre", reponse: somme / 100, saisieAttendue: saisie(somme / 100), erreurs: [sansBorne === somme ? null : sansBorne / 100] });
      }
    },

    /* ---------- 5. Tableau à double entrée ---------- */
    {
      id: "prob-tableau",
      titre: "Tableau à double entrée",
      fiche: `
        <p>Dans un tableau à double entrée, on choisit au hasard une personne parmi l'<strong>effectif total</strong>. Alors :</p>
        <div class="formule">P(A) = <span class="frac"><span>effectif de A</span><span>effectif total</span></span></div>
        <p>« A et B » se lit dans la case au croisement de la ligne et de la colonne. Pour « A ou B », on ajoute les effectifs de A et de B, puis on retire celui de « A et B », compté deux fois.</p>
        <div class="exemple"><strong>Exemple 1</strong> : 200 élèves, dont 80 filles demi-pensionnaires. On choisit un élève au hasard.<br>
          P(« fille et demi-pensionnaire ») = <span class="frac"><span>80</span><span>200</span></span> = 0,4.</div>
        <div class="exemple"><strong>Exemple 2</strong> : avec 110 filles et 130 demi-pensionnaires en tout :<br>
          effectif de « fille ou demi-pensionnaire » : 110 + 130 − 80 = 160.<br>
          P(« fille ou demi-pensionnaire ») = <span class="frac"><span>160</span><span>200</span></span> = 0,8.</div>`,
      modele: {
        valeurs: { tableau: { role: "le tableau", liste: ["deux critères à deux modalités, effectifs entiers, totaux 100, 200, 250, 400 ou 500"] } },
        calculs: ["effectif de l'événement ÷ effectif total"],
        trous: { contexte: "la situation", tab: "le tableau", ev: "l'événement", calcul: "le calcul", rep: "la réponse" },
        enonces: ["{contexte}{tab}On choisit une personne au hasard. Quelle est la probabilité de l'événement « {ev} » ?"],
        consigne: CONSIGNE,
        reponse: "{rep}",
        corrige: "{calcul}",
        variantes: [
          { nom: "Un critère", cle: "simple", poids: 2,
            erreurs: [{ si: "divisé par le total de la ligne ou de la colonne", message: "On choisit au hasard parmi tout le monde : on divise par l'effectif total." }] },
          { nom: "« et » (intersection)", cle: "et", poids: 2,
            erreurs: [{ si: "divisé par le total de la ligne ou de la colonne", message: "On choisit au hasard parmi tout le monde : on divise par l'effectif total." }] },
          { nom: "« ou » (réunion)", cle: "ou", poids: 2,
            erreurs: [{ si: "case commune comptée deux fois", message: "Les personnes qui vérifient les deux critères sont comptées deux fois : retire-les une fois." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const C = choix([
          { c: "Dans un lycée, on a classé les élèves selon leur genre et leur régime.", l: ["Filles", "Garçons"], col: ["Demi-pensionnaires", "Externes"], ln: ["être une fille", "être un garçon"], cn: ["être demi-pensionnaire", "être externe"] },
          { c: "Un magasin a classé ses clients selon leur âge et leur mode de paiement.", l: ["Moins de 30 ans", "30 ans ou plus"], col: ["Carte", "Espèces"], ln: ["avoir moins de 30 ans", "avoir 30 ans ou plus"], cn: ["payer par carte", "payer en espèces"] },
          { c: "Un club de sport a classé ses adhérents selon leur sport et leur niveau.", l: ["Football", "Basket"], col: ["Loisir", "Compétition"], ln: ["faire du football", "faire du basket"], cn: ["être en loisir", "être en compétition"] }
        ]);
        const N = choix([100, 200, 250, 400, 500]), unite = N / 50;
        let x; do { x = [entier(3, 20), entier(3, 20), entier(3, 20)].map(function (k) { return k * unite; }); } while (x[0] + x[1] + x[2] >= N - 2 * unite);
        const m = [[x[0], x[1]], [x[2], N - x[0] - x[1] - x[2]]];
        const L = [m[0][0] + m[0][1], m[1][0] + m[1][1]], Co = [m[0][0] + m[1][0], m[0][1] + m[1][1]];
        const tab = '<div class="tableau-defile">' + tableau([[""].concat(C.col, ["Total"]), [C.l[0], m[0][0], m[0][1], L[0]], [C.l[1], m[1][0], m[1][1], L[1]], ["Total", Co[0], Co[1], N]], true) + '</div>';
        const i = entier(0, 1), j = entier(0, 1);
        let ev, nf, calcul, err = null;
        if (v === "simple") {
          if (Math.random() < 0.5) { ev = C.ln[i]; nf = L[i]; } else { ev = C.cn[j]; nf = Co[j]; }
          calcul = "Effectif de l'événement : " + nf + " ; effectif total : " + N + ".<br>P = " + F(nf, N) + " = <strong>" + nombre(nf / N) + "</strong>.";
        } else if (v === "et") {
          ev = C.ln[i] + " et " + C.cn[j]; nf = m[i][j];
          calcul = "La case au croisement contient " + nf + " personnes, sur " + N + ".<br>P = " + F(nf, N) + " = <strong>" + nombre(nf / N) + "</strong>.";
          err = nf / L[i];
        } else {
          ev = C.ln[i] + " ou " + C.cn[j]; nf = L[i] + Co[j] - m[i][j];
          calcul = "Effectif : " + L[i] + " + " + Co[j] + " − " + m[i][j] + " = " + nf + " (la case commune est comptée une seule fois).<br>P = " + F(nf, N) + " = <strong>" + nombre(nf / N) + "</strong>.";
          err = L[i] + Co[j] <= N ? (L[i] + Co[j]) / N : null;
        }
        return fabriquer(t.V, opts, { contexte: C.c, tab: tab, ev: ev, calcul: calcul, rep: nombre(nf / N) },
          { type: "nombre", reponse: nf / N, saisieAttendue: saisie(nf / N), erreurs: [err !== null && M.proche(err, nf / N) ? null : err] });
      }
    },

    /* ---------- 6. Expérience à deux épreuves ---------- */
    {
      id: "prob-deux-epreuves",
      titre: "Expérience à deux épreuves",
      fiche: `
        <p>Quand on répète deux fois une expérience (deux lancers, deux tirages <strong>avec remise</strong>), on liste toutes les issues avec un <strong>arbre</strong> ou un <strong>tableau</strong>. Si les issues de chaque épreuve sont équiprobables, les issues du couple le sont aussi.</p>
        <div class="formule">Nombre d'issues = (issues de la 1re épreuve) × (issues de la 2e)</div>
        <div class="exemple"><strong>Exemple 1</strong> : on lance deux pièces. Issues : PP, PF, FP, FF (4 issues).<br>
          A : « au moins un pile » : PP, PF, FP, soit 3 issues.<br>
          P(A) = <span class="frac"><span>3</span><span>4</span></span> = 0,75.</div>
        <div class="exemple"><strong>Exemple 2</strong> : on lance deux dés à 6 faces et on additionne. Il y a 6 × 6 = 36 issues.<br>
          Somme 7 : (1 ; 6), (2 ; 5), (3 ; 4), (4 ; 3), (5 ; 2), (6 ; 1), soit 6 issues.<br>
          P(« somme 7 ») = <span class="frac"><span>6</span><span>36</span></span> = <span class="frac"><span>1</span><span>6</span></span>.</div>`,
      modele: {
        valeurs: { exp: { role: "les expériences", liste: ["deux pièces", "deux dés à 6 faces (somme)", "deux tirages avec remise dans une urne à deux couleurs"] } },
        calculs: ["dénombrement des couples d'issues"],
        trous: { enonce: "la situation", calcul: "le dénombrement", rep: "la réponse" },
        enonces: ["{enonce}"],
        consigne: CONSIGNE,
        reponse: "{rep}",
        corrige: "{calcul}",
        erreurs: [{ si: "une seule épreuve comptée", message: "Il y a deux épreuves : le nombre d'issues est le produit des nombres d'issues de chaque épreuve." }],
        variantes: [
          { nom: "Deux pièces", cle: "pieces" },
          { nom: "Deux dés : somme", cle: "des", poids: 2 },
          { nom: "Deux tirages avec remise", cle: "urne", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "pieces") {
          const E = choix([["obtenir deux piles", ["PP"]], ["obtenir au moins un pile", ["PP", "PF", "FP"]], ["obtenir exactement un pile", ["PF", "FP"]], ["obtenir deux faces identiques", ["PP", "FF"]]]);
          const nf = E[1].length;
          return fabriquer(t.V, opts, { enonce: "On lance deux pièces équilibrées. Quelle est la probabilité de l'événement « " + E[0] + " » ?",
              calcul: "Les issues sont PP, PF, FP et FF : 4 issues équiprobables.<br>Issues favorables : " + E[1].join(", ") + ", soit " + nf + ".<br>P = " + F(nf, 4) + " = <strong>" + nombre(nf / 4) + "</strong>.", rep: nombre(nf / 4) },
            { type: "nombre", reponse: nf / 4, saisieAttendue: saisie(nf / 4), erreurs: [nf / 4 === nf / 3 ? null : nf < 3 ? nf / 3 : null] });
        }
        if (v === "des") {
          const s = entier(3, 11), couples = [];
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) couples.push("(" + a + " ; " + b + ")");
          const nf = couples.length;
          return fabriquer(t.V, opts, { enonce: "On lance deux dés équilibrés à 6 faces et on additionne les deux résultats. Quelle est la probabilité d'obtenir une somme égale à " + s + " ?",
              calcul: "Il y a 6 × 6 = 36 issues équiprobables (couples de résultats).<br>Somme " + s + " : " + couples.join(", ") + ", soit " + nf + " issue" + (nf > 1 ? "s" : "") + ".<br>P = " + F(nf, 36) + " = <strong>" + frac(nf, 36) + "</strong>.",
              rep: frac(nf, 36) },
            { type: "nombre", reponse: nf / 36, saisieAttendue: saisie(nf / 36), erreurs: [nf / 11 === nf / 36 ? null : nf / 11] });
        }
        const r = entier(1, 5), b = entier(1, 5), n = r + b, deux = Math.random() < 0.5;
        if (deux) {
          return fabriquer(t.V, opts, { enonce: "Une urne contient :" + liste([boules(r, "rouge"), boules(b, "bleue")]) + "On tire une boule, on note sa couleur, on la remet, puis on tire une seconde boule. Quelle est la probabilité d'obtenir deux boules rouges ?",
              calcul: "Avec remise, il y a " + n + " × " + n + " = " + n * n + " issues équiprobables (couples de boules).<br>Couples de deux rouges : " + r + " × " + r + " = " + r * r + ".<br>P = " + (M.pgcd(r * r, n * n) > 1 ? F(r * r, n * n) + " = " : "") + "<strong>" + frac(r * r, n * n) + "</strong>.", rep: frac(r * r, n * n) },
            { type: "nombre", reponse: r * r / (n * n), saisieAttendue: saisie(r * r / (n * n)), erreurs: [r / n === r * r / (n * n) ? null : r / n] });
        }
        const nf = 2 * r * b;
        return fabriquer(t.V, opts, { enonce: "Une urne contient :" + liste([boules(r, "rouge"), boules(b, "bleue")]) + "On tire une boule, on note sa couleur, on la remet, puis on tire une seconde boule. Quelle est la probabilité d'obtenir deux boules de couleurs différentes ?",
            calcul: "Avec remise, il y a " + n + " × " + n + " = " + n * n + " issues équiprobables.<br>Rouge puis bleue : " + r + " × " + b + " = " + r * b + " ; bleue puis rouge : " + b + " × " + r + " = " + r * b + ". Soit " + nf + " issues.<br>P = " + (M.pgcd(nf, n * n) > 1 ? F(nf, n * n) + " = " : "") + "<strong>" + frac(nf, n * n) + "</strong>.", rep: frac(nf, n * n) },
          { type: "nombre", reponse: nf / (n * n), saisieAttendue: saisie(nf / (n * n)), erreurs: [r * b / (n * n)] });
      }
    }
  ];

  // Tableau d'une loi : issues 1 à k, probabilités p
  function tableauProba(p, k) {
    const iss = []; for (let j = 1; j <= k; j++) iss.push(String(j));
    return tableau([["Issue"].concat(iss), ["Probabilité"].concat(p)], false);
  }
})();
