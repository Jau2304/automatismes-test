"use strict";

/* ============================================================
   Saisie des réponses : boîtes (fraction, exposant, indice) et curseur
   ------------------------------------------------------------
   Une réponse est une chaîne ordinaire où six marques invisibles
   délimitent les boîtes :
     F numérateur S dénominateur C   fraction
     E exposant C                    exposant
     I indice C                      u avec son indice
     R radicande C                   racine carrée
   Le curseur est une position entre deux signes de la chaîne.
   lineariser() traduit la réponse pour le vérificateur (maths.js) :
   la fraction devient (…)/(…), l'exposant ^(…), sans ambiguïté.
   ============================================================ */

const SAISIE = (function () {
  const F = "\uE000", S = "\uE001", E = "\uE002", I = "\uE003", C = "\uE004", R = "\uE005";
  const MARQUES = F + S + E + I + C + R;
  const LONGUEUR_MAX = 40;
  const ouvre = function (x) { return x === F || x === E || x === I || x === R; };
  const estMarque = function (x) { return x.length === 1 && MARQUES.indexOf(x) >= 0; };

  // Les signes de la réponse (« ou » compte pour un seul)
  function signes(s) { return String(s || "").match(/ ou |[\s\S]/g) || []; }

  // Fermeture C de la boîte ouverte en i, et séparateur S d'une fraction
  function fermeture(t, i) {
    let prof = 0;
    for (let k = i; k < t.length; k++) {
      if (ouvre(t[k])) prof++;
      else if (t[k] === C && --prof === 0) return k;
    }
    return t.length;
  }
  function separateur(t, i) {
    let prof = 0;
    for (let k = i; k < t.length; k++) {
      if (ouvre(t[k])) prof++;
      else if (t[k] === C) prof--;
      else if (t[k] === S && prof === 1) return k;
    }
    return -1;
  }
  function ouverture(t, fin) {
    let prof = 0;
    for (let k = fin; k >= 0; k--) {
      if (t[k] === C) prof++;
      else if (ouvre(t[k]) && --prof === 0) return k;
    }
    return 0;
  }
  // Boîtes qui contiennent la position p, de la plus grande à la plus petite
  function boites(t, p) {
    const pile = [];
    for (let k = 0; k < p; k++) { if (ouvre(t[k])) pile.push(k); else if (t[k] === C) pile.pop(); }
    return pile;
  }
  function estVide(t, i) {
    for (let k = i + 1, f = fermeture(t, i); k < f; k++) if (t[k] !== S) return false;
    return true;
  }
  // Nom de la boîte où se trouve le curseur ("numérateur", "dénominateur", "exposant", "indice", "racine" ou null)
  function boiteCourante(s, p) {
    const t = signes(s), b = boites(t, p);
    if (!b.length) return null;
    const i = b[b.length - 1], x = t[i];
    return x === F ? (p <= separateur(t, i) ? "numérateur" : "dénominateur") : x === E ? "exposant" : x === R ? "racine" : "indice";
  }

  /* ---------- Déplacements ---------- */

  function borner(s, p) { const n = signes(s).length; return p === undefined || p === null ? n : Math.max(0, Math.min(n, p)); }
  function deplacer(s, p, sens) {
    const t = signes(s);
    if (sens === "gauche") return Math.max(0, p - 1);
    if (sens === "droite") return Math.min(t.length, p + 1);
    if (sens === "debut") return 0;
    if (sens === "fin") return t.length;
    // haut, bas : d'un étage à l'autre de la fraction
    const b = boites(t, p).reverse();
    for (const i of b) {
      if (t[i] !== F) continue;
      const m = separateur(t, i);
      if (sens === "haut" && p > m) return m;
      if (sens === "bas" && p <= m) return fermeture(t, i);
    }
    return p;
  }

  // À la fin d'un exposant, d'un indice ou d'un dénominateur : position juste après la boîte
  function sortir(s, p) { return signes(s)[p] === C ? p + 1 : p; }

  /* ---------- Taper et effacer ---------- */

  // Tape une touche ; simple = true : pas de boîtes (programme Python)
  function taper(s, p, touche, simple) {
    const t = signes(s);
    p = borner(s, p);
    const rendre = function (l, q) { return { s: l.join(""), p: q }; };
    const mettre = function (l, avance) { return rendre(t.slice(0, p).concat(l, t.slice(p)), p + (avance === undefined ? l.length : avance)); };
    if (t.filter(function (x) { return !estMarque(x); }).length >= LONGUEUR_MAX) return rendre(t, p);
    if (simple) return mettre(signes(touche));      // « <= » : deux signes

    // un signe qui sépare deux réponses ou deux membres n'est jamais dans une boîte : on en sort
    let b = boites(t, p);
    if (b.length && /^(=|;|<|>|≤|≥|\[|\]|∪|∅| ou )$/.test(touche)) { p = fermeture(t, b[0]) + 1; b = []; }
    // un indice ne contient que n, des chiffres, + et −
    if (b.length && t[b[b.length - 1]] === I && !/^[0-9n+\-]$/.test(touche)) { p = fermeture(t, b[b.length - 1]) + 1; }

    const avant = t[p - 1], apresExposant = avant === C && t[ouverture(t, p - 1)] === E;
    if (touche === "frac") return mettre([F, S, C], 1);                  // deux cases vides, curseur au numérateur
    if (touche === "√") return mettre([R, C], 1);
    // un exposant se met sur un nombre, une lettre, une parenthèse ou une boîte : jamais après un opérateur
    if ((touche === "^" || touche === "²") && !(avant === C || /^[0-9A-Za-zπ)²%]$/.test(avant || ""))) return rendre(t, p);
    if (touche === "^") {
      if (apresExposant) return rendre(t, p - 1);                       // on continue l'exposant déjà écrit
      if (avant === "²") return rendre(t.slice(0, p - 1).concat([E, "2", C], t.slice(p)), p + 1);
      return mettre([E, C], 1);
    }
    if (touche === "²" && (apresExposant || avant === "²")) return rendre(t, p);
    if (touche === "_") return mettre([I, C], 1);
    return mettre([touche]);
  }

  // Efface ce qui précède le curseur. Une boîte remplie n'est jamais effacée d'un coup :
  // le curseur y entre, et elle disparaît quand elle est vide.
  function effacer(s, p) {
    const t = signes(s);
    p = borner(s, p);
    if (p === 0) return { s: t.join(""), p: 0 };
    const c = t[p - 1];
    if (estMarque(c)) {
      const b = boites(t, p), i = c === C ? ouverture(t, p - 1) : b[b.length - 1];
      if (estVide(t, i)) return { s: t.slice(0, i).concat(t.slice(fermeture(t, i) + 1)).join(""), p: i };
      // dénominateur vide : la fraction disparaît, le numérateur reste
      if (c === S && fermeture(t, i) === p) return { s: t.slice(0, i).concat(t.slice(i + 1, p - 1), t.slice(p + 1)).join(""), p: p - 2 };
      return { s: t.join(""), p: p - 1 };
    }
    return { s: t.slice(0, p - 1).concat(t.slice(p)).join(""), p: p - 1 };
  }

  /* ---------- Traduction pour le vérificateur ----------
     Renvoie { texte, probleme } ; probleme : message si la réponse
     n'est pas terminée (boîte vide…), sinon null. */
  function lineariser(s) {
    const t = signes(s);
    let probleme = null;
    if (!t.some(estMarque)) return { texte: t.join(""), probleme: null };
    const signaler = function (m) { if (!probleme) probleme = m; };
    const VIDE = "Il reste une case vide : complète-la, ou efface-la.";

    function lire(a, z) {
      let r = "";
      for (let i = a; i < z; i++) {
        const c = t[i];
        if (!ouvre(c)) {
          if (c === "²" && r.slice(-1) === "²") signaler("Écris un seul exposant.");
          r += c; continue;
        }
        const f = fermeture(t, i), suite = f + 1 < z ? t[f + 1] : "";
        if (c === F) {
          const m = separateur(t, i), num = lire(i + 1, m), den = lire(m + 1, f);
          if (!num || !den) signaler(VIDE);
          const seul = function (x) { return /^(\d+([.,]\d+)?|[a-z])$/.test(x); };
          const debut = r === "" || /[;[\](=<>≤≥|∪]$| ou $/.test(r);
          const n = seul(num) || (debut && /^[-−]\d+$/.test(num)) ? num : "(" + num + ")";
          const q = n + "/" + (seul(den) ? den : "(" + den + ")");
          // collée à un nombre, une lettre, une boîte… : 2 suivi de 3/4 veut dire 2 × (3/4)
          const colle = /[0-9A-Za-z)²%,.√\/]$/.test(r) && !/ ou $/.test(r) || /^[0-9A-Za-z(²%,.√\/]$/.test(suite) || (suite && ouvre(suite));
          r += colle ? "(" + q + ")" : q;
        } else if (c === E) {
          const x = lire(i + 1, f);
          if (!x) signaler(VIDE);
          if (!/[0-9A-Za-z)%]$/.test(r) || / ou $/.test(r)) signaler(/²$/.test(r) ? "Écris un seul exposant." : "Il manque le nombre qui porte l'exposant.");
          if (suite === E || suite === "²") signaler("Écris un seul exposant.");
          r += /^([-−]?\d+|[a-z])$/.test(x) && !/^[0-9,.%]$/.test(suite) ? "^" + x : "^(" + x + ")";
        } else if (c === R) {
          const x = lire(i + 1, f);
          if (!x) signaler(VIDE);
          const y = /^(\d+([.,]\d+)?|[a-z])$/.test(x) ? "√" + x : "√(" + x + ")";
          // (√5)², et (√5)3 : ce qui suit n'est pas sous la racine
          r += suite === E || /^[²0-9,.]$/.test(suite) ? "(" + y + ")" : y;
        } else {
          const x = lire(i + 1, f).replace(/−/g, "-");
          if (!x) signaler(VIDE);
          else if (x === "n") r += "u";
          else if (x === "n+1" || x === "1+n") r += "U";
          else signaler("Cet indice ne convient pas : utilise les termes de l'énoncé.");
        }
        i = f;
      }
      return r;
    }
    const texte = lire(0, t.length);
    return { texte: texte, probleme: probleme };
  }

  /* ---------- Affichage ----------
     o.curseur : position du curseur (ou undefined) ; o.reperes : repères pour
     placer le curseur en touchant la réponse ; o.simple : programme Python. */
  function html(s, o) {
    o = o || {};
    const t = signes(s), cur = o.curseur, b = cur === undefined ? [] : boites(t, cur), ici = b[b.length - 1];
    const barre = '<span class="curseur"></span>';
    const dansNum = ici !== undefined && t[ici] === F && cur <= separateur(t, ici);
    const signe = function (c) {
      if (o.simple) return echapper(c);
      if (c === "*") return "×";
      if (c === "-") return "−";
      if (c === ";" || c === "=") return " " + c + " ";
      return LIBELLE_TOUCHE[c] || echapper(c);
    };
    function suite(a, z) {
      let h = "";
      for (let i = a; i <= z; i++) {
        if (i === cur) h += barre;
        if (i === z) break;
        const c = t[i];
        if (!ouvre(c)) { h += o.reperes ? '<span data-p="' + i + '">' + signe(c) + "</span>" : signe(c); continue; }
        const f = fermeture(t, i);
        if (c === F) {
          const m = separateur(t, i);
          h += '<span class="frac">' + boite(i + 1, m, i === ici && dansNum) + boite(m + 1, f, i === ici && !dansNum) + "</span>";
        } else if (c === E) h += "<sup>" + boite(i + 1, f, i === ici) + "</sup>";
        else if (c === R) h += racineHTML(boite(i + 1, f, i === ici), !o.reperes && !/^(\d+(,\d+)?|[a-z])$/.test(t.slice(i + 1, f).join("")));
        else h += "u<sub>" + boite(i + 1, f, i === ici) + "</sub>";
        i = f;
      }
      return h;
    }
    function boite(a, z, active) {
      const vide = a === z;
      if (!o.reperes) return "<span>" + (vide ? "?" : suite(a, z)) + "</span>";
      return '<span class="boite' + (vide ? " vide" : "") + (active ? " active" : "") + '"' + (vide ? ' data-v="' + a + '"' : "") + ">" + suite(a, z) + "</span>";
    }
    return suite(0, t.length);
  }

  return { signes: signes, borner: borner, deplacer: deplacer, sortir: sortir, taper: taper, effacer: effacer,
           lineariser: lineariser, boiteCourante: boiteCourante, html: html };
})();
