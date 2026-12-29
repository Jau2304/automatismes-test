// Test automatique de tous les automatismes, tels qu'ils sont réglés dans chaque classe.
// Usage, depuis le dossier de l'app :   node dev/test-classes.js        (N=300 par défaut)
//                                        N=1000 node dev/test-classes.js
// Vérifie pour chaque question : textes sans trou ni NaN, réponse attendue acceptée par
// le vérificateur, erreurs reconnues bien formées et différentes de la bonne réponse.
// Teste chaque automatisme tel qu'il est réglé dans chaque classe
const fs = require('fs'); const vm = require('vm');
const ctx = {}; vm.createContext(ctx);
// Les fichiers chargés par l'app, lus dans index.html (même ordre)
const html = fs.readFileSync('index.html', 'utf8');
const L = ['config.js'].concat(JSON.parse('[' + /\[\s*("maths\.js"[\s\S]*?)\]\.forEach/.exec(html)[1] + ']').filter(f => f !== 'app.js'));
vm.runInContext(L.map(f => fs.readFileSync(f, 'utf8')).join('\n') + ';this.M=M;this.C=CLASSES;this.prep=preparerQuestion;this.SB=sansBalises;this.JR=joliReponse;this.SA=SAISIE;this.IX=italiqueX;', ctx);
const { M, C, prep, SB, JR, SA } = ctx;
const sansB = h => String(h).replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'($1)/($2)').replace(/u<sub>n\+1<\/sub>/g,'U').replace(/u<sub>n<\/sub>/g,'u').replace(/<sup>(.*?)<\/sup>/g,(m,c)=>/^[0-9n]+$/.test(c)?'^'+c:'^('+c+')').replace(/<[^>]+>/g,'');
const versSaisie = s => sansB(s).replace(/[  ]/g,'').replace(/\s*(€|abonnés|habitants|visiteurs)$/,'').replace(/\s+/g,'').replace(/−/g,'-').replace(/×/g,'*');
const N = Number(process.env.N || 300);
let pb = 0, total = 0;

// Saisie et signalements corrigés, rejoués à chaque test (v0.12.6)
const explicite = (a, k, p) => ({ type: 'expression', lettres: ['n'], egalite: 'u', touches: ['^'], reponseFonction: e => a * Math.pow(k, e.n - p) });
const rejouer = (nom, obtenu, attendu) => { if (obtenu !== attendu) { pb++; console.log('SIGNALEMENT', nom, ': obtenu', obtenu, 'au lieu de', attendu); } };
// Une suite de touches (sans espace ; F = touche fraction ; ◀ ▶ ⌫ ▲ ▼), comme sur le clavier de l'app
const DEPL = { '◀': 'gauche', '▶': 'droite', '▲': 'haut', '▼': 'bas' };
const frappe = (seq) => { let s = '', p = 0; for (const k of SA.signes(seq)) { if (DEPL[k]) p = SA.deplacer(s, p, DEPL[k]); else { const r = k === '⌫' ? SA.effacer(s, p) : SA.taper(s, p, k === 'F' ? 'frac' : k); s = r.s; p = r.p; } } return s; };
const lu = seq => { const r = SA.lineariser(frappe(seq)); return r.probleme ? '!' : r.texte; };
for (const [seq, att] of [
  ['3/4', '3/4'], ['F3▶4', '3/4'], ['-F3▶4', '-3/4'], ['F-3▶4', '-3/4'], ['2*F3▶4', '2*3/4'], ['F1▶2▶x+3', '(1/2)x+3'], ['F2x+1▶x-3', '(2x+1)/(x-3)'], ['(2x+1)/(x-3)', '(2x+1)/(x-3)'], ['1+F2▶3', '1+2/3'],
  ['2F3▶4', '2(3/4)'], ['3/F1▶2', '3/(1/2)'], ['F1▶2▶/3', '(1/2)/3'], ['FF1▶2▶▶3', '(1/2)/3'], ['F1▶F2▶3', '1/(2/3)'],
  ['F3▶4;F1▶2', '3/4;1/2'], [']F1▶2;3[', ']1/2;3['], ['x<F1▶2 ou x>3', 'x<1/2 ou x>3'],
  ['2^n-2', '2^(n-2)'], ['2^n▶-2', '2^n-2'], ['2^n▶^-2', '2^(n-2)'], ['x^2▶+1', 'x^2+1'], ['x²^', 'x^2'], ['10^-3', '10^-3'], ['10^2▶5', '10^(2)5'], ['x^2▶²', 'x^2'],
  ['Fx▶2▶^2', '(x/2)^2'], ['F5▶2^3', '5/(2^3)'], ['5/2^3', '5/2^3'],
  ['√20', '√20'], ['2√5', '2√5'], ['√20▶²', '(√20)²'], ['√x+1▶+2', '√(x+1)+2'], ['F√5▶+1▶2', '(√5+1)/2'], ['√5▶3', '(√5)3'], ['√', '!'], ['√5⌫⌫', ''],
  ['2+^3', '2+3'], ['2*²', '2*'], ['²', ''], ['(^2', '(2'], ['(x+1)^2', '(x+1)^2'], ['x²', 'x²'],
  ['_n+1▶=_n▶+3', 'U=u+3'], ['_n+1=2*_n*3', 'U=2*u*3'], ['_n-1▶', '!'],
  ['F3', '!'], ['F▶3', '!'], ['2^', '!'], ['^2', '2'], ['F3▶4⌫⌫⌫', ''], ['2^3⌫⌫', '2'], ['F3▶4⌫5', '3/5'], ['F3▶4▶⌫⌫5', '3/5'], ['F3▶4▲⌫7', '7/4'], ['F3▶4▲▼⌫9', '3/9'], ['3/4⌫5', '3/5'], ['123◀◀⌫5', '523'], ['123◀◀4', '1423']
]) rejouer('touches ' + seq, lu(seq), att);
// aucune suite de touches ne doit casser les boîtes, et tout doit pouvoir s'effacer
{ const K = '0,1,2,n,x,+,-,*,(,),/,F,F,^,^,²,_,=,;,√,⌫,⌫,◀,▶,▲,▼, ou '.split(',');
  for (let i = 0; i < 20000; i++) {
    let s = '', p = 0;
    for (let k = 0; k < 14; k++) {
      const t = M.choix(K); if (DEPL[t]) p = SA.deplacer(s, p, DEPL[t]); else { const r = t === '⌫' ? SA.effacer(s, p) : SA.taper(s, p, t === 'F' ? 'frac' : t); s = r.s; p = r.p; }
      let prof = 0, casse = p < 0 || p > SA.signes(s).length; for (const c of s) { if ('\uE000\uE002\uE003\uE005'.includes(c)) prof++; if (c === '\uE004') prof--; if (prof < 0) casse = true; }
      if (casse || prof) { pb++; console.log('BOÎTES CASSÉES', JSON.stringify(s)); break; }
    }
    SA.lineariser(s); SA.html(s, { curseur: p, reperes: true });
    p = SA.signes(s).length; for (let k = 0; k < 200 && s; k++) { const r = SA.effacer(s, p); s = r.s; p = r.p; }
    if (s) { pb++; console.log('EFFACEMENT BLOQUÉ', JSON.stringify(s)); }
  } }
for (const [s, a, k, p, ok] of [
  ['u=2*0,5^n-2', 2, 0.5, 2, true], ['u=4*0,9^n-1', 4, 0.9, 1, true], ['u=1*1,1^n-2', 1, 1.1, 2, true], ['u=5*3^n-3', 5, 3, 3, true], ['_n=5*3^n▶^-3', 5, 3, 3, true],
  ['u=5*3^(n-3)', 5, 3, 3, true], ['u=5*3^n▶-3', 5, 3, 3, false], ['u=5*3^n-2', 5, 3, 3, false], ['u=5*3^n', 5, 3, 3, false], ['u=8-0,9^n-1', 8, 0.9, 1, false]
]) { const r = M.verifier(frappe(s), explicite(a, k, p)); rejouer(s, r.valide && r.ok, ok); }
// les puissances ordinaires gardent leur sens
for (const [s, v] of [['2^3^2', 512], ['2^-1', 0.5], ['-2^2', -4], ['2*10^-2', 0.02], ['(2^3)^-1', 0.125], ['2^(3-1)', 4], ['2^3-1', 7]]) rejouer(s, M.proche(M.analyser(s, [])({}), v), true);
// texte envoyé dans un signalement : exposant composé entre parenthèses, < et > lisibles
rejouer('texte exposant', SB('0,5<sup>n−2</sup>'), '0,5^(n−2)');
rejouer('texte exposant simple', SB('3<sup>n</sup> + 2<sup>−3</sup>'), '3^n + 2^−3');
rejouer('texte fraction', SB(JR({ type: 'expression' }, frappe('F2x+1▶x-3'))), '(2x+1)/(x−3)');
rejouer('texte exposant tapé', SB(JR({ type: 'expression' }, frappe('2*0,5^n-2'))), '2×0,5^(n−2)');
rejouer('texte racine', SB(ctx.IX('AB = √20 et √(x + 1)/2')), 'AB = √20 et √(x + 1)/2');
rejouer('guillemets', ctx.IX('« oui » ; il y a 2y = x'), '«\u00a0oui\u00a0» ; il y a 2<span class="vx">y</span> = <span class="vx">x</span>');
{ const q = { type: 'expression', lettres: ['x'], forme: 'canonique', reponseFonction: e => 2 * (e.x - 3) * (e.x - 3) + 1 };
  for (const [s, ok] of [['2(x-3)²+1', true], ['1+2(x-3)^2', true], ['2(-3+x)²+1', true], ['2x²-12x+19', false], ['2(x-3)(x-3)+1', false]]) { const x = M.verifier(s, q); rejouer('canonique ' + s, !!(x.valide && x.ok), ok); } }
rejouer('texte < et >', SB(JR({ type: 'inegalite' }, 'x>1 ou 8≤x<9')), 'x>1 ou 8≤x<9');

// Somme « a + b + c + … + z » : « … » doit remplacer au moins un terme
const sommeDegeneree = h => {
  const s = sansB(h.replace(/u<sub>(\d+)<\/sub>/g, '$1')).replace(/[\s\u00a0\u202f]/g, '').replace(/,/g, '.').replace(/−/g, '-');
  const m = /((?:-?[\d.^]+\+){2,})…\+(-?[\d.^]*\d)/.exec(s);
  if (!m) return false;
  const val = x => { const y = x.split('^'); return y.length > 1 ? Math.pow(Number(y[0]), Number(y[1])) : Number(x); };
  const l = m[1].split('+').filter(Boolean).map(val), z = val(m[2]), d = l[l.length - 1], e = l[l.length - 2], f = l[l.length - 3];
  const suivant = f !== undefined && M.proche(d * e, 0) === false && M.proche(d / e, e / f) ? d * d / e : 2 * d - e;
  return l.some(x => M.proche(x, z)) || M.proche(z, suivant);
};
for (const [s, v] of [['3 + 9 + 27 + … + 27', true], ['3 + 9 + 27 + … + 81', true], ['3 + 9 + 27 + … + 243', false], ['1 + 2 + 4 + … + 2<sup>3</sup>', true], ['u<sub>1</sub> + u<sub>2</sub> + … + u<sub>3</sub>', true], ['1 + 2 + 3 + … + 9', false]]) rejouer('somme ' + s, sommeDegeneree(s), v);
for (const c of C) { let n = 0; c.themes.forEach(t => n += t.automatismes.length); console.log(c.id, c.themes.length, 'thèmes,', n, 'automatismes'); }
for (const c of C) for (const th of c.themes) for (const a of th.automatismes) {
  if (a.actif === false || a.bientot) continue;
  for (let i = 0; i < N; i++) {
    let q;
    try { q = prep(a.generer(), th, a); } catch (e) { pb++; console.log('EXCEPTION', c.id, a.id, e.message); break; }
    total++;
    if (!q.variante) { pb++; if (pb < 20) console.log('SANS VARIANTE', c.id, a.id); }
    const txt = q.enonce + q.explication + (q.astuce || '') + q.reponseAffichee + (q.consigne || '') + (q.attention || '') + q.erreurs.map(e => e[1]).join('');
    if (/NaN|undefined|Infinity|\bnull\b|\{\w+\}/.test(txt)) { pb++; if (pb < 20) console.log('TEXTE', c.id, a.id, sansB(txt).slice(0, 200)); }
    if (sommeDegeneree(q.enonce)) { pb++; if (pb < 20) console.log('SOMME DÉGÉNÉRÉE', c.id, a.id, sansB(q.enonce)); }
    // suites géométriques : au moins 5 termes, et pas de puissance de 3 au-delà de 3^6
    if (a.id === 'sg-somme') {
      const m = /u<sub>(\d+)<\/sub> \+ u.*… \+ u<sub>(\d+)<\/sub>/.exec(q.enonce.replace(/[\u00a0\u202f]/g, ' '));
      if (m && m[2] - m[1] < 4 || /3<sup>([7-9]|\d\d)/.test(q.explication)) { pb++; if (pb < 20) console.log('SOMME', sansB(q.enonce)); }
    }
    const s = q.saisieAttendue !== undefined ? q.saisieAttendue : q.type === 'choix' ? sansB(q.reponseAffichee) : versSaisie(q.reponseAffichee);
    const r = M.verifier(s, q);
    if (!r.valide || !r.ok) { pb++; if (pb < 20) console.log('REFUS', c.id, a.id, JSON.stringify(s), r.message || ''); }
    // forme des erreurs reconnues
    for (const e of q.erreurs) {
      const okForme = q.type === 'couple' ? Array.isArray(e[0]) && e[0].length === 2 && e[0].every(x => typeof x === 'number')
        : q.type === 'solutions' ? Array.isArray(e[0]) && e[0].every(x => typeof x === 'number')
        : q.type === 'deux' ? Array.isArray(e[0]) && e[0].length === 2 && e[0].every(l => l === null || (Array.isArray(l) && l.every(x => typeof x === 'number')))
        : q.type === 'expression' ? typeof e[0] === 'function'
        : q.type === 'etapes' && q.multi ? typeof e[0] === 'string' && (e[0].match(/[+-][^+-]+/g) || []).every(c => q.choix.indexOf(c.slice(1)) >= 0)
        : q.type === 'choix' || q.type === 'nature' || q.type === 'etapes' ? q.choix.indexOf(e[0]) >= 0
        : q.type === 'intervalle' || q.type === 'inegalite' ? Array.isArray(e[0]) : typeof e[0] === 'number';
      if (!okForme) { pb++; if (pb < 20) console.log('FORME ERREUR', c.id, a.id, JSON.stringify(e[0])); }
    }
    // nombre de valeurs à choisir : un autre nombre donne une réponse valide, mais fausse
    if (q.nombre !== undefined) for (const faux of ['+', '5|++', '5|6|+-+'.replace('-', '−')]) if (faux.split('|').length - 1 !== q.nombre) { const x = M.verifier(faux, q); if (!x.valide || x.ok || x.nombreFaux === undefined) { pb++; console.log('NOMBRE FAUX ACCEPTÉ', a.id); } }
    // réponse en étapes : textes des cases, et une case fausse ou un mauvais choix doivent être refusés
    if (q.type === 'etapes') {
      const ts = q.parties.map(p => p.titre + (p.aide || '') + (p.erreurs || []).map(e => e[1]).join('')).join('') + (q.titreChoix || '');
      if (/NaN|undefined|Infinity|\bnull\b|\{\w+\}/.test(ts)) { pb++; console.log('TEXTE CASE', c.id, a.id, ts.slice(0, 150)); }
      const m = s.split('|');
      for (let k = 0; k < q.parties.length; k++) { const f = m.slice(); f[k] = q.parties[k].type === 'couple' ? '77;77' : '777'; const x = M.verifier(f.join('|'), q); if (!x.valide || x.ok || x.parties[k].ok) { pb++; console.log('CASE FAUSSE ACCEPTÉE', a.id); } }
      const n = q.parties.length, essai = fin => M.verifier(m.slice(0, n).concat([fin]).join('|'), q);
      if (q.tableauTrous) {
        if (!q.signesAttendus.every(c => c === '+' || c === '−') || q.tableauTrous.x.filter(c => typeof c === 'number').length !== n) { pb++; console.log('TABLEAU MAL FORMÉ', a.id); }
        for (let k = 0; k < q.signesAttendus.length; k++) { const sg = q.signesAttendus.slice(); sg[k] = sg[k] === '+' ? '−' : '+'; const x = essai(sg.join('')); if (!x.valide || x.ok) { pb++; console.log('SIGNE FAUX ACCEPTÉ', a.id); } }
        if (essai('').valide) { pb++; console.log('SIGNES VIDES ACCEPTÉS', a.id); }
        for (const e of q.erreursSignes || []) if (e[0] === q.signesAttendus.join('')) { pb++; console.log('ERREUR SIGNES = RÉPONSE', a.id); }
      } else if (q.multi) {
        // toutes les combinaisons de cases autres que la bonne doivent être refusées
        for (let b = 1; b < (1 << q.choix.length); b++) { const l = q.choix.filter((c, k) => b & (1 << k)).join('+'); if (l === q.reponse) continue; const x = essai(l); if (!x.valide || x.ok) { pb++; console.log('COMBINAISON FAUSSE ACCEPTÉE', a.id, l); } }
        if (q.reponse.split('+').some(c => q.choix.indexOf(c) < 0)) { pb++; console.log('RÉPONSE HORS CHOIX', a.id); }
      } else if (q.choix && q.choix.length) {
        for (const ch of q.choix) if (ch !== q.reponse) { const x = essai(ch); if (!x.valide || x.ok) { pb++; console.log('CHOIX FAUX ACCEPTÉ', a.id); } }
      }
      for (const p of q.parties) for (const e of p.erreurs || []) if (JSON.stringify(e[0]) === JSON.stringify(p.reponse)) { pb++; console.log('ERREUR = RÉPONSE', a.id, p.titre); }
    }
    // une erreur reconnue ne doit jamais être acceptée comme juste
    for (const e of q.erreurs) {
      if (q.type === 'nombre' && typeof e[0] === 'number' && M.proche(e[0], q.reponse) && !q.marge) { pb++; console.log('ERREUR = RÉPONSE', a.id); }
    }
  }
}
console.log('questions :', total, '· problèmes :', pb);
