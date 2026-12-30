// Moteur du jeu, sans affichage : temps, économie, armées, sièges, batailles, diplomatie, cour.
const Moteur = (() => {
  const C = typeof CARTE !== 'undefined' ? CARTE : require('./carte.js'), D = typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js');
  const MOI = 'FRA', PR = C.prov, NB = PR.length, al = Math.random, u = l => l[Math.floor(al() * l.length)], borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const idx = {}; PR.forEach((p, i) => { idx[p.ville] = i; });
  const T0 = Date.UTC(1661, 2, 10), MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const date = S => new Date(T0 + S.jour * 864e5), annee = S => date(S).getUTCFullYear(), mois = S => date(S).getUTCMonth(), hiver = S => [11, 0, 1].includes(mois(S)), saison = S => Math.floor(((mois(S) + 10) % 12) / 3); // 0 printemps … 3 hiver
  const dateTexte = S => { const d = date(S), j = d.getUTCDate(); return (j === 1 ? '1er' : j) + ' ' + MOIS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  const age = S => { const d = date(S), n = S.roi.nais; return d.getUTCFullYear() - n[0] - (d.getUTCMonth() < n[1] || (d.getUTCMonth() === n[1] && d.getUTCDate() < n[2]) ? 1 : 0); };
  const nom = n => n === 'REB' ? 'les rebelles' : D.NATIONS[n][1], Nom = n => { const s = nom(n); return s[0].toUpperCase() + s.slice(1); };
  const total = a => a.inf + a.cav + a.art * .3;

  // ---- Création ----
  const neuf = () => {
    const S = { v: 1, jour: 0, idA: 1, P: PR.map(p => ({ o: p.n, occ: null, fort: p.f, loy: 100, pol: null, siege: null, ravage: 0, bat: {}, trav: null })), N: {}, A: [], G: [],
      autorite: 40, gloire: 10, menace: 5, culture: 10, impot: 1, ref: [], marins: 0,
      roi: { nom: 'Louis XIV', nais: [1638, 8, 5], num: 14, trait: 'soleil', princes: 0, dauphin: null }, mariages: [],
      cour: { versailles: 0, chantier: null, faveurs: 2, gens: {}, postes: { finances: 'fouquet', guerre: 'letellier', etranger: 'lionne', marine: 'beaufort', ingenieur: 'clerville' }, maisons: {}, complot: null, noir: 0 },
      passages: {}, revend: {}, forge: null, espions: {}, habits: [0, 0, 0, 0], traites: [], faits: {}, file: [], chron: [], stats: { batailles: 0, victoires: 0, annexions: [], morts: 0, trahisons: 0 }, fini: false };
    for (const n in D.NATIONS) { const d = D.NATIONS[n]; S.N[n] = { or: 3, rec: 0, flotte: d[4], rel: d[5], treve: {}, allies: [], vassal: null, haine: 0, use: 0, neutre: 0, vivant: true }; }
    S.N.FRA.or = 8; for (const [a, b] of D.ALLIANCES) { S.N[a].allies.push(b); S.N[b].allies.push(a); }
    for (const n in S.N) S.N[n].rec = recMax(S, n) * .7;
    for (const k in D.GENS) { const g = D.GENS[k]; S.cour.gens[k] = { loy: g[4], fav: g[5], ren: g[1] === 'general' ? 40 : 20, etat: 'libre' }; }
    for (const k in D.MAISONS) S.cour.maisons[k] = { fid: D.MAISONS[k][2], puis: D.MAISONS[k][1] };
    creerArmee(S, 'FRA', idx.Paris, 14, 5, 2, 'turenne', 'Armée du Roi'); creerArmee(S, 'FRA', idx.Reims, 9, 3, 1, 'crequy', 'Armée de Champagne');
    for (const n in S.N) if (n !== MOI) { const f = force(S, n) * .55, c = idx[D.CAPITALE[n]]; creerArmee(S, n, c, f * .7, f * .24, f * .06, null); }
    for (const [a, b] of D.GUERRES) S.G.push(guerre(S, a, b, true));
    noter(S, 'Mazarin est mort. Tu annonces au Conseil que tu gouverneras seul.', 'roi'); return S;
  };
  const creerArmee = (S, n, p, inf, cav, art, gen, nomA) => { const a = { id: S.idA++, n, p, inf, cav, art, moral: 90, vivres: 100, gen: gen || null, tal: n === MOI ? 4 : n === 'REB' ? 3 : D.NATIONS[n][7][1], route: [], t: 0, nom: nomA || (n === MOI ? 'Armée de ' + PR[p].nom : ''), siege: 'tranchees', creu: 0 }; S.A.push(a); if (gen) S.cour.gens[gen].etat = 'armee'; return a; };
  const guerre = (S, a, d, ancien) => ({ id: S.idA++, a: [a], d: [d], debut: S.jour - (ancien ? 700 : 0), bat: 0, but: null, nom: '' });
  const accorder = t => t.replace(/ à le /g, ' au ').replace(/ à les /g, ' aux ').replace(/ de le /g, ' du ').replace(/ de les /g, ' des ');
  const noter = (S, t, type = '') => { t = accorder(t); S.chron.push([S.jour, t, type]); if (S.chron.length > 400) S.chron.splice(0, 60); };

  // ---- Requêtes ----
  const provs = (S, n) => { const l = []; for (let i = 0; i < NB; i++) if (S.P[i].o === n) l.push(i); return l; };
  const maitre = (S, i) => S.P[i].occ || S.P[i].o;
  const enGuerre = (S, a, b) => { if (a === b) return false; if (a === 'REB' || b === 'REB') return a === MOI || b === MOI; return S.G.some(g => (g.a.includes(a) && g.d.includes(b)) || (g.d.includes(a) && g.a.includes(b))); };
  const guerres = (S, n) => S.G.filter(g => g.a.includes(n) || g.d.includes(n));
  const camps = (g, n) => g.a.includes(n) ? [g.a, g.d] : [g.d, g.a];
  const ennemis = (S, n) => n === 'REB' ? [MOI] : [...new Set(guerres(S, n).flatMap(g => camps(g, n)[1]))];
  const ami = (S, a, b) => a === b || (a !== 'REB' && b !== 'REB' && (S.N[a].vassal === b || S.N[b].vassal === a || S.N[a].allies.includes(b) || guerres(S, a).some(g => camps(g, a)[0].includes(b))));
  const richesse = (S, i) => { const p = S.P[i]; return PR[i].r * (1 - p.ravage) * (1 + (p.bat.manufacture ? (p.o === MOI && a(S, 'gobelins') ? .52 : .35) : 0) + (p.bat.route ? .12 : 0)); };
  const a = (S, r) => S.ref.includes(r);
  const taux = (S, i) => { const p = S.P[i]; if (p.occ) return 0; return p.pol === 'assimiler' ? .5 : p.pol === 'autonomie' ? .67 : p.pol ? .6 : 1; };
  const force = (S, n) => provs(S, n).reduce((s, i) => s + PR[i].r, 0) * .62 * (n === MOI ? 1 : .55 + D.NATIONS[n][6] * .5) + 4;
  const recMax = (S, n) => provs(S, n).reduce((s, i) => s + PR[i].r * (S.P[i].pol === 'autonomie' ? .3 : 1) * (S.P[i].loy / 100), 0) * .9 + 2;
  const troupes = (S, n) => S.A.filter(x => x.n === n).reduce((s, x) => s + total(x), 0);
  const ministre = (S, poste) => { const k = S.cour.postes[poste]; return k ? { k, tal: D.GENS[k][2], amb: D.GENS[k][3], ...S.cour.gens[k] } : { k: null, tal: 3, amb: 0, loy: 50, fav: 0 }; };
  const COUT = { inf: .06, cav: .14, art: .22 }, SOLDE = .042;
  const budget = S => {
    const m = ministre(S, 'finances'), g = ministre(S, 'guerre'), ps = provs(S, MOI), base = ps.reduce((s, i) => s + richesse(S, i) * taux(S, i) * (.5 + S.P[i].loy / 200), 0) * .056;
    const mult = (.78 + m.tal * .035) * [.72, 1, 1.32][S.impot] * (1 + (a(S, 'intendants') ? .08 : 0) + (a(S, 'tarif') ? .1 : 0)), vole = m.k === 'fouquet' ? .14 : m.loy < 35 ? .1 : 0;
    const brut = base * mult, vass = Object.keys(S.N).filter(n => S.N[n].vassal === MOI).reduce((s, n) => s + provs(S, n).reduce((q, i) => q + PR[i].r, 0) * .014, 0), indes = a(S, 'compagnies') ? S.N.FRA.flotte * .25 : 0;
    const arm = troupes(S, MOI) * SOLDE * (1.15 - g.tal * .03) * (a(S, 'magasins') ? .95 : 1), cour = .9 + S.cour.versailles * .16, etat = 1.6 + ps.length * .05 + Math.max(0, S.N.FRA.or - 25) * .05, flotte = S.N.FRA.flotte * .05;
    return { impots: brut, vole: brut * vole, vassaux: vass, indes, armee: arm, cour, etat, flotte, net: brut * (1 - vole) + vass + indes - arm - cour - etat - flotte };
  };
  const distance = (i, j) => Math.hypot(PR[i].x - PR[j].x, PR[i].y - PR[j].y);
  const passe = (S, n, i) => { const m = maitre(S, i), o = S.P[i].o; return n === 'REB' ? o === MOI : ami(S, n, m) || enGuerre(S, n, m) || enGuerre(S, n, o) || (n === MOI && S.passages[m] > S.jour); };
  const flotteCamp = (S, n) => n === 'REB' ? 0 : S.N[n].flotte + S.N[n].allies.reduce((s, x) => s + S.N[x].flotte * .5, 0);
  const merLibre = (S, n) => { const f = flotteCamp(S, n) + .5; return ennemis(S, n).every(e => e === 'REB' || S.N[e].flotte <= f * 1.35); };
  const chemin = (S, n, de, vers) => { // plus court chemin autorisé
    const d = { [de]: 0 }, av = {}, fait = new Set(), mer = merLibre(S, n);
    for (;;) { let c = -1; for (const k in d) if (!fait.has(+k) && (c < 0 || d[k] < d[c])) c = +k; if (c < 0) return null; if (c === vers) break; fait.add(c);
      const voir = (v, k) => { if (v !== vers ? !passe(S, n, v) : !passe(S, n, v)) return; const q = d[c] + distance(c, v) * k / D.TERRAINS[PR[v].t][1]; if (d[v] === undefined || q < d[v]) { d[v] = q; av[v] = c; } };
      PR[c].v.forEach(v => voir(v, 1)); if (mer) PR[c].m.forEach(v => voir(v, 1.3)); }
    const l = []; for (let c = vers; c !== de; c = av[c]) l.unshift(c); return l;
  };
  const ordonner = (S, ar, vers) => { if (vers === ar.p) { ar.route = []; ar.t = 0; return true; } const c = chemin(S, ar.n, ar.p, vers); if (!c || !c.length) return false; if (ar.route[0] !== c[0]) ar.t = 0; ar.route = c;
    if (ar.n === MOI && c.some(i => enGuerre(S, MOI, maitre(S, i))) && !ar.camp) { ar.camp = true; S.habits[saison(S)]++; } if (ar.n === MOI && !c.some(i => enGuerre(S, MOI, maitre(S, i)))) ar.camp = false; return true; };
  const vitesse = (S, ar) => { const i = ar.route[0], mer = !PR[ar.p].v.includes(i); return (mer ? 7 : 3.1 * D.TERRAINS[PR[i].t][1] * (S.P[i].bat.route ? 1.3 : 1)) * (hiver(S) ? .6 : 1) * (ar.vivres < 15 ? .7 : 1); };
  const talent = (S, ar) => ar.gen ? D.GENS[ar.gen][2] : ar.tal;
  const valeur = (S, ar, defense) => { const t = D.TERRAINS[PR[ar.p].t]; return (ar.inf * (ar.n === MOI && a(S, 'baionnette') ? 1.15 : 1) + ar.cav * 1.7 * t[2] + ar.art * 2.4 * t[3]) * (.45 + ar.moral / 180) * (1 + talent(S, ar) * .055) * (.7 + ar.vivres / 330) * (defense ? t[4] : 1); };

  // ---- Guerre et paix ----
  const appeler = (S, g, n, cote) => { for (const x of [...S.N[n].allies, ...Object.keys(S.N).filter(k => S.N[k].vassal === n)]) { if (!S.N[x].vivant || g.a.includes(x) || g.d.includes(x) || x === MOI) continue; const adv = cote === g.a ? g.d : g.a; if (adv.some(e => ami(S, x, e) || S.N[x].treve[e] > S.jour)) continue; if (S.N[x].vassal === n || (n === MOI ? S.N[x].rel > 35 && al() < .85 : al() < (cote === g.d ? .75 : .4))) { cote.push(x); if (g.a.includes(MOI) || g.d.includes(MOI)) noter(S, `${Nom(x)} entre en guerre aux côtés de ${nom(n)}.`, 'guerre'); } } };
  const rompre = (S, x, y) => { S.N[x].allies = S.N[x].allies.filter(k => k !== y); S.N[y].allies = S.N[y].allies.filter(k => k !== x); };
  const declarer = (S, x, y, but) => {
    if (x === y || enGuerre(S, x, y)) return null; const g = guerre(S, x, y); g.but = but || null;
    if (x === MOI) { const tr = S.N[y].treve[MOI] > S.jour, al2 = S.N.FRA.allies.includes(y), juste = Object.keys(S.revend).some(i => S.revend[i] && S.P[i].o === y); if (tr || al2) { S.stats.trahisons++; S.menace += 18; for (const n in S.N) if (n !== MOI) S.N[n].rel -= 12; noter(S, `Tu romps ta parole envers ${nom(y)}. L’Europe s’en souviendra.`, 'mal'); } else if (!juste) { S.menace += 6; S.autorite = Math.max(0, S.autorite - 8); } rompre(S, MOI, y); S.N[y].rel = Math.min(S.N[y].rel, -40); if (S.N[y].vassal === MOI) S.N[y].vassal = null; }
    else rompre(S, x, y);
    S.G.push(g); if (x === MOI || y === MOI) noter(S, `${Nom(x)} déclare la guerre à ${nom(y)}.`, 'guerre'); appeler(S, g, y, g.d); appeler(S, g, x, g.a); return g;
  };
  const poids = i => PR[i].r + PR[i].f * 1.5 + 2;
  // Score de guerre vu par n, de -100 à 100
  const score = (S, g, n) => { const [nous, eux] = camps(g, n); let p = 0, q = 0, tp = 0, tq = 0; for (let i = 0; i < NB; i++) { const s = S.P[i], w = poids(i); if (eux.includes(s.o)) { tp += w; if (nous.includes(s.occ)) p += w; } if (nous.includes(s.o)) { tq += w; if (eux.includes(s.occ)) q += w; } } const chef = eux[0], cap = idx[D.CAPITALE[chef]], cle = S.P[cap].o === chef && nous.includes(S.P[cap].occ) ? 18 : 0; return borne((tp ? p / tp * 130 : 0) - (tq ? q / tq * 130 : 0) + cle + (g.a.includes(n) ? g.bat : -g.bat), -100, 100); };
  const prixPaix = (S, g, x, dem) => { const tot = provs(S, x).reduce((s, i) => s + poids(i), 0) || 1; let c = 0; for (const i of dem.provs) c += poids(i) / tot * 105 * (S.revend[i] ? .75 : 1); if (dem.or) c += dem.or * 3; if (dem.vassal) c += 45 + tot * .12; if (dem.rupture) c += 10; return c; };
  const accepte = (S, g, x, dem) => { const tout = provs(S, x).every(i => S.P[i].occ && !camps(g, x)[0].includes(S.P[i].occ)); return tout ? 999 : score(S, g, MOI) + S.N[x].use + 4 - prixPaix(S, g, x, dem); };
  const quitterGuerre = (S, x) => { for (const g of [...S.G]) { g.a = g.a.filter(k => k !== x); g.d = g.d.filter(k => k !== x); if (!g.a.length || !g.d.length) S.G.splice(S.G.indexOf(g), 1); } };
  const liberer = (S) => { for (let i = 0; i < NB; i++) { const p = S.P[i]; if (p.occ && p.occ !== 'REB' && !enGuerre(S, p.occ, p.o)) p.occ = null; if (p.siege) { const ar = S.A.find(z => z.id === p.siege.par); if (!ar || !hostile(S, ar.n, i)) p.siege = null; } } };
  const hostile = (S, n, i) => enGuerre(S, n, maitre(S, i));
  const rentrer = S => { for (const ar of S.A) if (!passe(S, ar.n, ar.p)) { const l = provs(S, ar.n).filter(i => !S.P[i].occ); if (l.length) { ar.p = l.reduce((m, i) => distance(i, ar.p) < distance(m, ar.p) ? i : m); ar.route = []; ar.t = 0; } } };
  const donner = (S, i, n) => { const p = S.P[i], av = p.o; p.o = n; p.occ = null; p.siege = null; p.trav = null; if (n === MOI) { const chez = PR[i].n === MOI; p.loy = chez ? 80 : S.revend[i] ? 35 : 22; p.pol = chez ? null : 'occupation'; S.stats.annexions.push([S.jour, i, av]); } else { p.loy = 100; p.pol = null; } delete S.revend[i]; if (!provs(S, av).length) disparaitre(S, av); };
  const disparaitre = (S, n) => { S.N[n].vivant = false; S.N[n].vassal = null; S.A = S.A.filter(x => x.n !== n); for (const k in S.N) rompre(S, n, k); quitterGuerre(S, n); noter(S, `${Nom(n)} disparaît de la carte.`, 'guerre'); if (n === MOI) S.fini = 'defaite'; };
  const paix = (S, g, x, dem) => { // paix entre la France et x
    let r = 0; for (const i of dem.provs) { r += PR[i].r * (S.revend[i] ? .5 : 1); donner(S, i, MOI); } const N = S.N[x];
    if (dem.or) { S.N.FRA.or += dem.or; N.or -= dem.or; } if (dem.vassal && N.vivant) { N.vassal = MOI; N.allies = []; for (const k in S.N) S.N[k].allies = S.N[k].allies.filter(z => z !== x); S.menace += 9; N.rel = Math.max(N.rel, 10); } if (dem.rupture) for (const k of [...N.allies]) rompre(S, x, k);
    S.menace += r * .85; S.gloire += r * .8 + (dem.vassal ? 10 : 0); N.haine = borne(N.haine + r * 2.2, 0, 100); N.treve[MOI] = S.jour + 365 * 5; N.use = 0; const v = PR[idx[D.CAPITALE[x]]].ville, lieu = u([v, 'Nimègue', 'Aix-la-Chapelle', 'Ryswick', 'Utrecht', 'Ratisbonne', 'Münster']), t = `Traité ${/^[AEIOU]/.test(lieu) ? 'd’' : 'de '}${lieu}`;
    S.traites.push([S.jour, t, x, dem.provs.slice(), dem.vassal ? 1 : 0]); noter(S, `${t} avec ${nom(x)} : ${dem.provs.length ? dem.provs.map(i => PR[i].nom).join(', ') + ' à la France' : 'retour aux frontières d’avant'}${dem.vassal ? ', et vassalité' : ''}${dem.or ? `, ${dem.or} millions` : ''}.`, 'paix');
    const chef = camps(g, x)[0][0] === x, eux = camps(g, x)[0].slice(); if (g.a.includes(MOI) || g.d.includes(MOI)) { if (chef) for (const k of eux) { if (N.treve) S.N[k].treve[MOI] = S.jour + 365 * 4; retirer(S, g, k); } else retirer(S, g, x); } liberer(S); rentrer(S);
  };
  const retirer = (S, g, x) => { g.a = g.a.filter(k => k !== x); g.d = g.d.filter(k => k !== x); if (!g.a.length || !g.d.length) { const i = S.G.indexOf(g); if (i >= 0) S.G.splice(i, 1); } };
  // Paix imposée à la France : ce que l'ennemi demande
  const exigences = (S, g) => { const e = camps(g, MOI)[1], l = provs(S, MOI).filter(i => e.includes(S.P[i].occ)); let b = -score(S, g, MOI) * .8; const pr = [], tot = provs(S, MOI).reduce((s, i) => s + poids(i), 0); for (const i of l.sort((p, q) => PR[q].r - PR[p].r)) { const c = poids(i) / tot * 105; if (c <= b) { b -= c; pr.push(i); } } return { provs: pr, or: Math.max(0, Math.round(Math.min(b / 3, 8))) }; };
  const ceder = (S, g) => { const x = exigences(S, g), chef = camps(g, MOI)[1][0]; for (const i of x.provs) donner(S, i, S.P[i].occ && S.P[i].occ !== 'REB' ? S.P[i].occ : chef); S.N.FRA.or -= x.or; S.gloire = Math.max(0, S.gloire - 12 - x.provs.length * 5); S.autorite = Math.max(0, S.autorite - 12); for (const k of camps(g, MOI)[1].slice()) { S.N[k].treve[MOI] = S.jour + 365 * 5; } S.menace *= .6; retirer(S, g, MOI); noter(S, `Paix humiliante avec ${nom(chef)}${x.provs.length ? ' : ' + x.provs.map(i => PR[i].nom).join(', ') + ' perdues' : ''}.`, 'mal'); liberer(S); rentrer(S); };

  // ---- Batailles ----
  const OR = Object.keys(D.ORDRES), bat = (x, y) => { const d = (OR.indexOf(y) - OR.indexOf(x) + 5) % 5; return d === 0 ? 0 : d <= 2 ? 1 : -1; };
  const preparer = (S, nous, eux, attaque) => { const b = { p: nous.p, moi: nous.id, lui: eux.id, attaque, phase: 0, coh: [100, 100], journal: [], usage: S.faits.ordres || {}, reserve: true, fin: null, v0: [total(nous), total(eux)] }; prevoir(S, b); return b; };
  const A = (S, id) => S.A.find(x => x.id === id);
  const prevoir = (S, b) => { // l'ennemi choisit selon ses troupes, et selon tes habitudes s'il les connaît
    const e = A(S, b.lui), n = A(S, b.moi), t = total(e), us = b.usage, tu = OR.reduce((s, o) => s + (us[o] || 0), 0), w = OR.map(o => { const ty = D.ORDRES[o][1]; let v = ty === 'cav' ? e.cav / t * 3.2 : ty === 'art' ? e.art / t * 7 : e.inf / t * 1.1; if (tu >= 5) for (const m of OR) v += (bat(o, m) === 1 ? (us[m] || 0) / tu * talent(S, e) * .16 : 0); return Math.max(.05, v) * (.5 + al()); });
    let s = al() * w.reduce((p, q) => p + q, 0); b.ord = OR[4]; for (let i = 0; i < 5; i++) if ((s -= w[i]) <= 0) { b.ord = OR[i]; break; }
    const sur = borne(.42 + talent(S, n) * .035 + (n.cav > e.cav ? .1 : 0) - talent(S, e) * .02, .3, .9), vrai = al() < sur; b.sur = sur; b.indice = vrai ? b.ord : u(OR.filter(o => o !== b.ord));
  };
  const jouer = (S, b, o, reserve) => {
    const n = A(S, b.moi), e = A(S, b.lui), vn = valeur(S, n, !b.attaque), ve = valeur(S, e, b.attaque), r = bat(o, b.ord), part = (x, k) => { const ty = D.ORDRES[k][1], t = total(x), q = x[ty] / t; return ty === 'inf' ? .75 + q * .4 : ty === 'cav' ? .55 + Math.min(1.1, q * 2.4) : .55 + Math.min(1.1, q * 5.5); };
    const rap = Math.pow(vn / ve, .75), f = r === 1 ? 1.55 : r ? .6 : 1, g = r === 1 ? .6 : r ? 1.55 : 1, res = reserve && b.reserve ? 1.45 : 1; if (res > 1) b.reserve = false;
    const d1 = borne(27 * rap * f * part(n, o) * res * (.88 + al() * .24), 4, 75), d0 = borne(27 / rap * g * part(e, b.ord) * (.88 + al() * .24), 4, 75);
    b.coh[1] = Math.max(0, b.coh[1] - d1); b.coh[0] = Math.max(0, b.coh[0] - d0); b.usage[o] = (b.usage[o] || 0) + 1; S.faits.ordres = b.usage; b.journal.push([o, b.ord, r, Math.round(d1), Math.round(d0)]); b.phase++;
    if (b.phase >= 3 || b.coh[0] <= 0 || b.coh[1] <= 0) { b.fin = b.coh[0] >= b.coh[1] ? 'victoire' : 'defaite'; conclure(S, b); } else prevoir(S, b); return b;
  };
  const pertes = (S, x, q) => { const t = total(x); x.inf *= 1 - q; x.cav *= 1 - q * .85; x.art *= 1 - q * .5; return t - total(x); };
  const reculer = (S, x, art = 0) => { x.art *= 1 - art; x.moral = Math.max(12, x.moral - 32); x.route = []; x.t = 0; x.camp = false; const v = [...PR[x.p].v, ...(merLibre(S, x.n) ? PR[x.p].m : [])].filter(i => ami(S, x.n, maitre(S, i)) && !S.A.some(y => y.p === i && enGuerre(S, y.n, x.n))); if (v.length) x.p = v.reduce((m, i) => S.P[i].fort > S.P[m].fort ? i : m); else { pertes(S, x, .45); const l = provs(S, x.n).filter(i => !S.P[i].occ); if (l.length) x.p = l.reduce((m, i) => distance(i, x.p) < distance(m, x.p) ? i : m); } if (total(x) < 1.2) dissoudre(S, x); };
  const dissoudre = (S, x) => { S.A = S.A.filter(y => y !== x); if (x.gen && S.cour.gens[x.gen].etat === 'armee') S.cour.gens[x.gen].etat = 'libre'; for (const p of S.P) if (p.siege && p.siege.par === x.id) p.siege = null; };
  const marquer = (S, x, y, n) => { const g = S.G.find(q => (q.a.includes(x) && q.d.includes(y)) || (q.d.includes(x) && q.a.includes(y))); if (g) g.bat = borne(g.bat + (g.a.includes(x) ? n : -n), -35, 35); if (y !== 'REB') S.N[y].use += n * .5; };
  const conclure = (S, b) => {
    const n = A(S, b.moi), e = A(S, b.lui), g = b.fin === 'victoire', pn = pertes(S, n, (100 - b.coh[0]) / 100 * (g ? .2 : .34)), pe = pertes(S, e, (100 - b.coh[1]) / 100 * (g ? .36 : .2)), lieu = PR[b.p].ville, eux = e.n, ampleur = borne((b.v0[0] + b.v0[1]) / 7, 2, 14);
    b.pertes = [pn, pe]; b.eux = eux; b.gen = n.gen; S.stats.batailles++; S.stats.morts += pn + pe;
    if (g) { S.stats.victoires++; n.moral = Math.min(100, n.moral + 12); S.gloire += ampleur * .7; S.autorite = Math.min(100, S.autorite + 3); marquer(S, MOI, eux, ampleur); if (n.gen) { const q = S.cour.gens[n.gen]; q.ren = Math.min(100, q.ren + 8); } reculer(S, e, .35); } else { S.gloire = Math.max(0, S.gloire - 3); marquer(S, eux, MOI, ampleur); reculer(S, n, .35); }
    noter(S, `${g ? 'Victoire' : 'Défaite'} de ${lieu} contre ${nom(eux)}${n.gen ? ', ' + D.GENS[n.gen][0] + ' commandant' : ''}.`, g ? 'bien' : 'mal');
  };
  const autoBataille = (S, x, y) => { const v = valeur(S, x) * (.8 + al() * .4), w = valeur(S, y, true) * (.8 + al() * .4), g = v > w ? x : y, p = g === x ? y : x, r = Math.min(v, w) / Math.max(v, w); pertes(S, g, .05 + r * .1); pertes(S, p, .16 + (1 - r) * .2); if (g.n !== 'REB' && p.n !== 'REB') marquer(S, g.n, p.n, 6); if (g.n === MOI || p.n === MOI) { S.stats.batailles++; if (g.n === MOI) { S.stats.victoires++; S.gloire += 3; } noter(S, `${g.n === MOI ? 'Victoire' : 'Défaite'} de ${PR[x.p].ville} contre ${nom(g.n === MOI ? p.n : g.n)}.`, g.n === MOI ? 'bien' : 'mal'); } reculer(S, p, .3); return g; };

  // ---- Sièges ----
  const digues = (S, i) => PR[i].n === 'HOL' && S.P[i].o === 'HOL' && !hiver(S) && maitre(S, i) === 'HOL';
  const rythme = (S, ar, i) => { const f = S.P[i].fort + (S.P[i].veille > S.jour ? 1 : 0), mode = ar.siege, ing = ar.n === MOI ? ministre(S, 'ingenieur').tal * .055 : .28, tr = Math.min(1.6, total(ar) / (4 + f * 4)); let v = f ? (mode === 'blocus' ? 1.1 : mode === 'bombardement' ? .5 + Math.min(3, ar.art * .75) : 1.35 + Math.min(1, ar.art * .25)) * (1 + ing) * tr / (f * .85 + .3) : 14 * Math.min(1, total(ar) / 3); if (digues(S, i)) v *= .12; if (S.espions[i] > S.jour) v *= 1.5; return v * (hiver(S) && !digues(S, i) && PR[i].n !== 'HOL' ? .6 : 1); };
  const prendre = (S, ar, i, emit) => { const p = S.P[i]; p.siege = null; const o = p.o, lib = ami(S, ar.n, o) && ar.n !== 'REB'; p.occ = lib && (ar.n === o || o !== maitre(S, i)) ? null : ar.n; if (p.occ === p.o) p.occ = null; p.prise = S.jour; p.par = ar.vient; if (ar.siege === 'bombardement') p.ravage = Math.min(.7, p.ravage + .3); if (o !== 'REB' && !lib) S.N[o].use += 2; if (ar.n === MOI && !lib) { S.gloire += 1 + p.fort; noter(S, `${PR[i].ville} capitule.`, 'bien'); } else if (o === MOI) noter(S, lib ? `${PR[i].ville} est libérée.` : `${PR[i].ville} tombe aux mains de ${ar.n === 'REB' ? 'rebelles' : nom(ar.n)}.`, lib ? 'bien' : 'mal'); emit('prise', { i, n: ar.n }); };
  const assaut = (S, ar, emit) => { const i = ar.p, p = S.P[i]; if (!p.siege || p.siege.par !== ar.id) return null; const c = chanceAssaut(S, ar), ok = al() < c; S.stats.morts += pertes(S, ar, ok ? .07 + p.fort * .02 : .12 + p.fort * .035); ar.moral -= ok ? 5 : 22; if (ok) { p.ravage = Math.min(.7, p.ravage + .15); prendre(S, ar, i, emit); } else { p.siege.prog = Math.max(0, p.siege.prog - 8); noter(S, `Assaut repoussé devant ${PR[i].ville}.`, 'mal'); } if (total(ar) < 1) dissoudre(S, ar); return ok; };
  const chanceAssaut = (S, ar) => { const p = S.P[ar.p]; return p.siege ? borne(p.siege.prog / 100 * 1.05 + (ar.moral - 60) / 250 + Math.min(.2, total(ar) / 200) - p.fort * .07 - (digues(S, ar.p) ? .5 : 0), .02, .95) : 0; };

  // ---- Un jour passe ----
  const jour = (S, emit) => {
    S.jour++; const d = date(S).getUTCDate();
    for (const ar of [...S.A]) { if (!S.A.includes(ar)) continue;
      if (ar.route.length) { const i = ar.route[0]; if (!passe(S, ar.n, i) || (!PR[ar.p].v.includes(i) && !merLibre(S, ar.n))) { ar.route = []; ar.t = 0; } else { ar.t += vitesse(S, ar) / distance(ar.p, i); if (ar.t >= 1) { ar.vient = ar.p; if (S.P[ar.p].siege && S.P[ar.p].siege.par === ar.id) S.P[ar.p].siege = null; ar.p = i; ar.t = 0; ar.route.shift(); ar.att = true; } } }
      if (ar.t > 0) continue;
      const adv = S.A.find(y => y.p === ar.p && y !== ar && enGuerre(S, ar.n, y.n) && !(y.t > .35));
      if (adv) { const m = ar.n === MOI ? ar : adv.n === MOI ? adv : null; if (m) { emit('bataille', { moi: m.id, lui: (m === ar ? adv : ar).id, attaque: m === ar && !!ar.att }); break; } autoBataille(S, ar, adv); continue; }
      const i = ar.p, p = S.P[i], h = hostile(S, ar.n, i), chez = ami(S, ar.n, maitre(S, i));
      if (!ar.route.length && h) { if (!p.siege || !S.A.some(y => y.id === p.siege.par && y.p === i)) p.siege = { par: ar.id, prog: 0, n: ar.n, de: ar.vient }; if (p.siege.par === ar.id || ami(S, ar.n, p.siege.n)) { p.siege.prog += rythme(S, ar, i) * (p.siege.par === ar.id ? 1 : .6); if (ar.siege === 'tranchees' && p.fort) pertes(S, ar, .0008 * p.fort); if (ar.siege === 'bombardement') p.ravage = Math.min(.7, p.ravage + .004); if (p.siege.prog >= 100) prendre(S, A(S, p.siege.par) || ar, i, emit); } }
      // ravitaillement
      const t = total(ar); if (chez) { ar.vivres = Math.min(100, ar.vivres + 3.5); ar.moral = Math.min(95, ar.moral + .35); if (p.o !== ar.n && ar.n !== 'REB') p.ravage = Math.min(.6, p.ravage + .0005); } else { const lien = PR[i].v.some(v => ami(S, ar.n, maitre(S, v))) || (PR[i].m.some(v => maitre(S, v) === ar.n) && merLibre(S, ar.n)); ar.vivres = Math.max(0, ar.vivres - (.35 + t * .018) * (lien ? .55 : 1.9) * (hiver(S) ? 1.9 : 1) * (1 + p.ravage) * (ar.n === MOI && a(S, 'magasins') ? .5 : 1)); }
      if (ar.vivres <= 0) { S.stats.morts += pertes(S, ar, .012); ar.moral = Math.max(8, ar.moral - .8); if (ar.n === MOI && !ar.faim) { ar.faim = true; noter(S, `${ar.nom} meurt de faim devant ${PR[i].ville}.`, 'mal'); emit('faim', { a: ar }); } } else if (ar.vivres > 40) ar.faim = false; if (total(ar) < .8) dissoudre(S, ar);
    }
    if (S.jour % 6 === 0) for (const n in S.N) if (n !== MOI && S.N[n].vivant) ia(S, n);
    if (S.jour % 6 === 3) for (const x of S.A.filter(q => q.n === 'REB')) if (!x.route.length && !hostile(S, 'REB', x.p)) { const v = PR[x.p].v.filter(i => maitre(S, i) === MOI && S.P[i].o === MOI); if (v.length) x.route = [u(v)]; }
    if (d === 1) moisPasse(S, emit);
  };

  // ---- Les autres puissances ----
  const ia = (S, n) => {
    const N = S.N[n], en = ennemis(S, n).filter(e => e !== 'REB'), mes = S.A.filter(x => x.n === n), cap = idx[D.CAPITALE[n]], base = S.P[cap].o === n && !S.P[cap].occ ? cap : provs(S, n).filter(i => !S.P[i].occ).sort((p, q) => PR[q].r - PR[p].r)[0]; if (base === undefined) return;
    const but = force(S, n) * (en.length ? 1.15 : .6), t = mes.reduce((s, x) => s + total(x), 0);
    if (t < but && N.rec > 1.5 && N.or > .4) { const q = Math.min(3 + but * .06, N.rec, N.or / .09, but - t); let c = mes.find(x => x.p === base && !x.route.length); if (!c && mes.length < 1 + Math.min(4, Math.floor(but / 16))) { c = creerArmee(S, n, base, 0, 0, 0); } if (c) { c.inf += q * .7; c.cav += q * .24; c.art += q * .06; N.rec -= q; N.or -= q * .09; } }
    if (!en.length) { for (const x of mes) if (x.p !== base && !x.route.length) ordonner(S, x, base); return; }
    const menacees = provs(S, n).filter(i => (S.P[i].occ && en.includes(S.P[i].occ)) || S.A.some(y => y.p === i && en.includes(y.n)));
    for (const x of mes) { if (x.route.length && al() < .8) continue; const f = valeur(S, x), siege = S.P[x.p].siege; if (siege && siege.par === x.id && x.vivres > 12) { x.siege = x.art > 2 ? 'bombardement' : 'tranchees'; continue; }
      if (x.vivres < 14 || x.moral < 58 || total(x) < but * .13) { if (x.p !== base) ordonner(S, x, base); continue; }
      let m = null, mv = -1e9; const voir = (i, bonus) => { if (i === x.p && !hostile(S, n, i)) return; const def = S.A.filter(y => y.p === i && en.includes(y.n)).reduce((s, y) => s + valeur(S, y, true), 0); if (def > f * 1.1) return; const v = bonus + PR[i].r * 1.3 - distance(x.p, i) * .22 - S.P[i].fort * 3 - (digues(S, i) ? 30 : 0) - mes.filter(y => y !== x && (y.route.at(-1) ?? y.p) === i).length * 14 + al() * 5; if (v > mv) { mv = v; m = i; } };
      for (const i of menacees) voir(i, 26); for (let i = 0; i < NB; i++) if (en.includes(maitre(S, i)) && distance(x.p, i) < 190 && [...PR[i].v, ...PR[i].m].some(v => ami(S, n, maitre(S, v)))) voir(i, 0);
      if (m !== null) ordonner(S, x, m); }
  };
  const iaPolitique = (S, emit) => {
    for (const g of [...S.G]) { if (g.a.includes(MOI) || g.d.includes(MOI)) continue; const dur = (S.jour - g.debut) / 365, sc = score(S, g, g.a[0]); if (dur > 1.5 && (Math.abs(sc) > 45 || al() < .015 * dur)) { const v = sc > 0 ? g.a : g.d, p = sc > 0 ? g.d : g.a, l = p.flatMap(x => provs(S, x)).filter(i => v.includes(S.P[i].occ)).sort((x, y) => PR[y].r - PR[x].r).slice(0, Math.min(3, Math.ceil(Math.abs(sc) / 30))); const x = v[0], y = p[0]; for (const i of l) donner(S, i, S.P[i].occ); for (const q of g.a) for (const r of g.d) { S.N[q].treve[r] = S.N[r].treve[q] = S.jour + 1800; } const k = S.G.indexOf(g); if (k >= 0) S.G.splice(k, 1); liberer(S); rentrer(S); noter(S, `${Nom(x)} et ${nom(y)} font la paix${l.length ? ' : ' + l.map(i => PR[i].nom).join(', ') + ' change' + (l.length > 1 ? 'nt' : '') + ' de mains' : ''}.`, 'paix'); } }
    for (const [x, y] of D.RIVAUX) { if (al() > .007 || !S.N[x].vivant || !S.N[y].vivant || enGuerre(S, x, y) || S.N[x].treve[y] > S.jour || guerres(S, x).length || S.N[x].vassal || S.N[y].vassal || S.N[x].allies.includes(y)) continue; const [p, q] = force(S, x) * D.NATIONS[x][6] > force(S, y) * D.NATIONS[y][6] ? [x, y] : [y, x]; declarer(S, p, q); noter(S, `${Nom(p)} attaque ${nom(q)}.`, 'guerre'); }
    // Coalition contre la France
    if (S.menace > 55 && !S.faits.coalition && al() < (S.menace - 45) / 160) { const l = Object.keys(S.N).filter(n => n !== MOI && S.N[n].vivant && !S.N[n].vassal && !ami(S, n, MOI) && !enGuerre(S, n, MOI) && !(S.N[n].neutre > S.jour) && !(S.N[n].treve[MOI] > S.jour) && S.N[n].rel < 25).sort((x, y) => force(S, y) - S.N[y].rel * .3 - force(S, x) + S.N[x].rel * .3).slice(0, 4 + (S.menace > 90 ? 2 : 0)); if (l.length > 1) { S.faits.coalition = S.jour; const g = declarer(S, l[0], MOI); for (const n of l.slice(1)) if (!g.a.includes(n)) { g.a.push(n); rompre(S, n, MOI); } g.ligue = true; noter(S, `Une ligue se forme contre toi : ${l.map(nom).join(', ')}.`, 'mal'); emit('coalition', { l }); } }
    if (S.faits.coalition && !S.G.some(g => g.ligue) && S.jour - S.faits.coalition > 365 * 4) S.faits.coalition = 0;
    // Un voisin hostile profite d'une faiblesse
    if (al() < .02 && S.jour > 500) { const n = u(Object.keys(S.N).filter(x => x !== MOI && S.N[x].vivant && S.N[x].rel < -45 && !S.N[x].vassal && !enGuerre(S, x, MOI) && !(S.N[x].treve[MOI] > S.jour) && !(S.N[x].neutre > S.jour) && !guerres(S, x).length)); if (n && force(S, n) > troupes(S, MOI) * .6) { declarer(S, n, MOI); emit('attaque', { n }); } }
  };

  // ---- Un mois passe ----
  const moisPasse = (S, emit) => {
    const F = S.N.FRA, c = S.cour, an = annee(S); F.or += budget(S).net; S.stats.net = budget(S).net;
    for (const n in S.N) { const N = S.N[n]; if (!N.vivant) continue; const m = recMax(S, n); N.rec = Math.min(m, N.rec + m / 34); if (n !== MOI) { N.or = Math.min(30, Math.max(-5, N.or + provs(S, n).reduce((s, i) => s + (S.P[i].occ ? 0 : PR[i].r * (1 - S.P[i].ravage)), 0) * .034 - troupes(S, n) * .02)); N.rel += (D.NATIONS[n][5] * .5 - N.haine * .6 - N.rel) * .012 + (a(S, 'francais') ? .5 : 0); if (N.vassal === MOI) N.rel = Math.min(100, N.rel + .4); N.rel = borne(N.rel, -100, 100); N.haine = Math.max(0, N.haine - .06); if (guerres(S, n).length) N.use = Math.min(60, N.use + .7); else N.use = Math.max(0, N.use - 1); } }
    S.menace = Math.max(0, S.menace - .8); S.gloire = Math.max(0, S.gloire - S.gloire * .003); S.autorite = borne(S.autorite + 1.1 + (a(S, 'ordonnance') ? .6 : 0) + c.versailles * .08 - (S.impot === 2 ? .5 : 0) - (F.or < 0 ? 1.5 : 0) + (S.roi.trait === 'batisseur' ? .3 : 0), 0, 100); S.culture = Math.min(100, S.culture + c.versailles * .012);
    if (F.or < 0) { for (const ar of S.A) if (ar.n === MOI) { ar.moral = Math.max(20, ar.moral - 7); pertes(S, ar, .03); } if (!S.faits.ruine) { S.faits.ruine = 1; noter(S, 'Le Trésor est vide. Les soldats désertent.', 'mal'); emit('ruine', {}); } } else S.faits.ruine = 0;
    for (let i = 0; i < NB; i++) { const p = S.P[i]; p.ravage = Math.max(0, p.ravage - .012); if (p.trav && --p.trav.m <= 0) { const k = p.trav.k; if (k === 'citadelle') p.fort = Math.min(4, p.fort + 1); else p.bat[k] = 1; if (k === 'port' && p.o === MOI) F.flotte = Math.min(12, F.flotte + 1); if (p.o === MOI) emit('fini', { i, k }); p.trav = null; }
      if (p.o !== MOI || p.occ) continue; const gar = S.A.some(x => x.p === i && x.n === MOI);
      const but = (PR[i].n === MOI ? [96, 82, 58][S.impot] : 60) , pol = p.pol; if (pol === 'assimiler') { p.loy += .85; if (p.loy >= 80) { p.pol = null; noter(S, `${PR[i].nom} : la province se sent désormais française.`, 'bien'); S.N[PR[i].n] && (S.N[PR[i].n].haine = Math.max(0, S.N[PR[i].n].haine - 5)); } } else if (pol === 'autonomie') p.loy = Math.min(88, p.loy + 1.5); else if (pol === 'occupation') p.loy += gar ? .25 : -.35; else if (!pol) p.loy += (but - p.loy) * .05; p.loy = borne(p.loy, 0, 100);
      if (p.loy < 26 && !gar && al() < (28 - p.loy) * .0035) revolte(S, i, 3 + PR[i].r * .7, emit); }
    if (S.forge && S.jour >= S.forge.fin) { S.revend[S.forge.i] = 1; noter(S, `Tes juristes prouvent que ${PR[S.forge.i].nom} te revient de droit.`, 'roi'); emit('revend', { i: S.forge.i }); S.forge = null; }
    if (c.chantier && --c.chantier <= 0) { c.versailles++; c.chantier = null; S.culture = Math.min(100, S.culture + 3); S.gloire += 4; for (const k in c.maisons) c.maisons[k].fid += 4; emit('versailles', { n: c.versailles }); noter(S, `Versailles s’agrandit (niveau ${c.versailles}).`, 'roi'); }
    c.faveurs = Math.min(4, c.faveurs + 1); if (c.noir > 0) c.noir--;
    for (const k in c.maisons) { const m = c.maisons[k]; m.fid = borne(m.fid + c.versailles * .1 - m.puis * .07 - (S.impot === 2 ? .25 : 0) + (a(S, 'comedie') ? .15 : 0) - (a(S, 'intendants') ? .08 : 0) + (S.gloire > 60 ? .2 : 0) + .15, 0, 100); }
    for (const k in c.gens) { const g = c.gens[k], G = D.GENS[k]; if (g.etat === 'mort' || g.etat === 'disgrace') continue; if (an > G[7]) { g.etat = 'mort'; for (const p in c.postes) if (c.postes[p] === k) c.postes[p] = null; for (const x of S.A) if (x.gen === k) x.gen = null; if (an - G[7] < 2) { noter(S, `Mort de ${G[0]}.`, 'roi'); emit('deces', { k }); } continue; } g.fav = Math.max(0, g.fav - .5); g.loy = borne(g.loy + (g.fav - 35) * .012 - (G[3] > 7 && g.etat === 'libre' ? .25 : 0), 0, 100); }
    comploter(S, emit); if (S.jour > 300) apprendre(S, emit); famille(S, emit); iaPolitique(S, emit); victoire(S, emit); emit('mois', {});
  };
  const revolte = (S, i, f, emit) => { if (S.A.some(x => x.n === 'REB' && x.p === i)) return; creerArmee(S, 'REB', i, f * .85, f * .15, 0, null, 'Rebelles'); noter(S, `${PR[i].nom} se soulève.`, 'mal'); emit('revolte', { i }); };
  const comploter = (S, emit) => {
    const c = S.cour; if (!c.complot) { const l = Object.keys(c.maisons).filter(k => c.maisons[k].fid < 30), t = Object.keys(c.gens).filter(k => c.gens[k].etat === 'armee' && c.gens[k].ren > 75 && c.gens[k].loy < 40); if (t.length && al() < .06) c.complot = { type: 'gens', qui: u(t), f: 10, su: false }; else if (l.length && al() < .09) c.complot = { type: 'maisons', qui: u(l), f: 10, su: false }; if (c.complot) emit('rumeur', {}); return; }
    const x = c.complot; x.f += 6 + al() * 6; if (x.type === 'maisons' && c.maisons[x.qui].fid > 50) { c.complot = null; return; } if (x.f >= 100) { c.complot = null; const i = x.type === 'maisons' ? idx[D.MAISONS[x.qui][3]] : S.A.find(q => q.gen === x.qui)?.p ?? idx.Lyon; S.autorite = Math.max(0, S.autorite - 25); const cible = S.P[i].o === MOI ? i : idx.Lyon; revolte(S, cible, 14, emit); const v = PR[cible].v.filter(j => S.P[j].o === MOI)[0]; if (v !== undefined) revolte(S, v, 9, emit); if (x.type === 'gens') { for (const q of S.A) if (q.gen === x.qui) q.gen = null; c.gens[x.qui].etat = 'disgrace'; } noter(S, `Une nouvelle Fronde éclate, menée par ${x.type === 'maisons' ? 'la ' + D.MAISONS[x.qui][0] : D.GENS[x.qui][0]}.`, 'mal'); emit('fronde', {}); }
  };
  const cabinetNoir = S => { const c = S.cour; if (c.noir || S.N.FRA.or < .3) return null; S.N.FRA.or -= .3; c.noir = 3; const m = Object.keys(c.maisons), g = ministre(S, 'etranger'); if (!c.complot) return { rien: true }; const vrai = al() < (a(S, 'police') ? .95 : .55 + g.tal * .03); c.complot.su = true; return vrai ? { type: c.complot.type, qui: c.complot.qui, sur: a(S, 'police') } : { type: 'maisons', qui: u(m.filter(k => k !== c.complot.qui)), sur: false }; };
  const arreter = (S, type, qui) => { const c = S.cour, bon = c.complot && c.complot.qui === qui; S.autorite = Math.max(0, S.autorite - 12); if (type === 'maisons') c.maisons[qui].fid = bon ? 45 : Math.max(5, c.maisons[qui].fid - 25), c.maisons[qui].puis = Math.max(2, c.maisons[qui].puis - 2); else disgracier(S, qui); if (bon) { c.complot = null; S.autorite = Math.min(100, S.autorite + 22); noter(S, `Complot déjoué : ${type === 'maisons' ? D.MAISONS[qui][0] : D.GENS[qui][0]} était coupable.`, 'bien'); } else { for (const k in c.maisons) c.maisons[k].fid -= 5; noter(S, 'Tu as frappé un innocent. La cour a peur, et se tait.', 'mal'); } return bon; };
  const disgracier = (S, k) => { const c = S.cour; c.gens[k].etat = 'disgrace'; for (const p in c.postes) if (c.postes[p] === k) c.postes[p] = null; for (const x of S.A) if (x.gen === k) x.gen = null; };
  const SAIS = ['au printemps', 'en été', 'en automne', 'en hiver'];
  const apprendre = (S, emit) => { const t = S.habits.reduce((x, y) => x + y, 0), m = Math.max(...S.habits), k = S.habits.indexOf(m), pr = (saison(S) + 1) % 4; if (t >= 3 && m / t > .55 && pr === k && mois(S) % 3 === 1) { const l = ennemis(S, MOI).filter(n => n !== 'REB'); if (!l.length) return; for (const n of l) for (const i of provs(S, n)) if (PR[i].v.some(v => maitre(S, v) === MOI)) S.P[i].veille = S.jour + 150; noter(S, `${Nom(l[0])} a remarqué que tu attaques toujours ${SAIS[k]}. Ses places se préparent.`, 'guerre'); emit('appris', { n: l[0], s: SAIS[k] }); } };
  const famille = (S, emit) => {
    const r = S.roi, an = annee(S), ag = age(S); if (ag > 22 && ag < 45 && al() < .012) { r.princes++; noter(S, 'Naissance à la cour : un enfant de plus à marier en Europe.', 'roi'); emit('naissance', {}); }
    const m = ag < 58 ? 0 : (ag - 56) ** 2 * .000028; if (al() < m) { const an2 = r.nom, tr = u(['guerrier', 'batisseur', 'debauche']); r.num++; r.nom = 'Louis ' + ['XIV', 'XV', 'XVI', 'XVII', 'XVIII'][Math.min(4, r.num - 14)]; r.nais = [an - 20 - Math.floor(al() * 12), 4, 3]; r.trait = tr; S.autorite = 35; for (const k in S.cour.maisons) S.cour.maisons[k].fid -= 12; noter(S, `${an2} est mort. ${r.nom} monte sur le trône.`, 'roi'); emit('succession', { ancien: an2, trait: tr }); }
  };
  const domination = S => { let p = 0, t = 0; for (let i = 0; i < NB; i++) { t += PR[i].r; const o = S.P[i].o; if (o === MOI) p += PR[i].r; else if (S.N[o].vassal === MOI) p += PR[i].r * .6; } return p / t; };
  const couronnes = S => ({ armes: borne(domination(S) / .6, 0, 1), or: borne(budget(S).impots / 22, 0, 1), lit: borne(S.mariages.length / 6, 0, 1), esprit: borne(S.culture / 100, 0, 1), crainte: borne(Object.keys(S.N).filter(n => n !== MOI && (!S.N[n].vivant || S.N[n].vassal === MOI || S.N[n].allies.includes(MOI))).length / 12, 0, 1) });
  const victoire = (S, emit) => { if (S.fini) return; const c = couronnes(S); S.faits.cour = S.faits.cour || {}; for (const k in c) if (c[k] >= 1 && !S.faits.cour[k]) { S.faits.cour[k] = S.jour; S.gloire += 25; noter(S, `Tu ceins la couronne ${{ armes: 'des armes', or: 'de l’or', lit: 'du lit', esprit: 'de l’esprit', crainte: 'de la crainte' }[k]}.`, 'roi'); emit('couronne', { k }); } if (S.faits.cour.armes || Object.keys(S.faits.cour).length >= 3) { S.fini = 'victoire'; emit('victoire', {}); } };

  // ---- Actions du joueur ---- (renvoient true, ou une phrase qui explique le refus)
  const payer = (S, or, aut = 0) => { if (S.N.FRA.or < or) return 'Il manque ' + (or - S.N.FRA.or).toFixed(1).replace('.', ',') + ' million'; if (S.autorite < aut) return `Il faut ${aut} d’autorité`; S.N.FRA.or -= or; S.autorite -= aut; return true; };
  const effet = S => .7 + ministre(S, 'etranger').tal * .06;
  const ACTIONS = {
    lever: (S, i, ty, q) => { const c = q * COUT[ty], h = ty === 'art' ? q * .3 : q; if (S.N.FRA.rec < h) return 'Pas assez de recrues'; const p = S.P[i]; if (p.o !== MOI || p.occ) return 'Il faut une province française'; const r = payer(S, c); if (r !== true) return r; S.N.FRA.rec -= h; let x = S.A.find(z => z.n === MOI && z.p === i && z.t === 0); if (!x) x = creerArmee(S, MOI, i, 0, 0, 0); const t = total(x); x[ty] += q; x.moral = (x.moral * t + 60 * h) / (t + h); return true; },
    general: (S, x, k) => { if (x.gen) S.cour.gens[x.gen].etat = 'libre'; x.gen = null; if (k) { const g = S.cour.gens[k]; for (const y of S.A) if (y.gen === k) y.gen = null; x.gen = k; g.etat = 'armee'; g.fav = Math.min(100, g.fav + 6); } return true; },
    fusionner: (S, x) => { const l = S.A.filter(y => y !== x && y.n === MOI && y.p === x.p && y.t === 0); if (!l.length) return 'Aucune autre armée ici'; for (const y of l) { const t = total(x), q = total(y); x.moral = (x.moral * t + y.moral * q) / (t + q); x.vivres = (x.vivres * t + y.vivres * q) / (t + q); x.inf += y.inf; x.cav += y.cav; x.art += y.art; if (!x.gen && y.gen) { x.gen = y.gen; y.gen = null; } dissoudre(S, y); } return true; },
    diviser: (S, x) => { if (total(x) < 4) return 'Armée trop petite'; const y = creerArmee(S, MOI, x.p, x.inf / 2, x.cav / 2, x.art / 2); y.moral = x.moral; y.vivres = x.vivres; x.inf /= 2; x.cav /= 2; x.art /= 2; return true; },
    batir: (S, i, k) => { const p = S.P[i], b = D.BATIMENTS[k]; if (p.trav) return 'Un chantier est déjà en cours ici'; if (k === 'citadelle' ? p.fort >= 4 : p.bat[k]) return 'Déjà construit'; if (k === 'port' && !PR[i].port) return 'Pas de côte'; const r = payer(S, b[1]); if (r !== true) return r; p.trav = { k, m: k === 'port' ? Math.max(4, b[2] - Math.floor(ministre(S, 'marine').tal / 2)) : b[2] }; return true; },
    politique: (S, i, k) => { const p = S.P[i]; if (k === 'piller') { if (p.pillee) return 'Il n’y a plus rien à prendre'; p.pillee = 1; S.N.FRA.or += PR[i].r * .7; p.ravage = .7; p.loy = Math.max(0, p.loy - 30); S.menace += 5; const n = PR[i].n; if (S.N[n]) S.N[n].haine = Math.min(100, S.N[n].haine + 22); noter(S, `Tes troupes pillent ${PR[i].nom}. On en parlera longtemps.`, 'mal'); p.pol = 'occupation'; return true; } p.pol = k; return true; },
    versailles: S => { const c = S.cour; if (c.chantier) return 'Le chantier avance déjà'; if (c.versailles >= 10) return 'Le palais est achevé'; const r = payer(S, coutVersailles(S)); if (r !== true) return r; c.chantier = 9; return true; },
    honneur: (S, type, k, h) => { const c = S.cour, H = D.HONNEURS[h]; if (c.faveurs < 1) return 'Tu as déjà distribué tes faveurs ce mois-ci'; const r = payer(S, H[1]); if (r !== true) return r; c.faveurs--; if (type === 'maisons') { c.maisons[k].fid = Math.min(100, c.maisons[k].fid + H[2] * (1 + c.versailles * .06)); const j = Object.keys(c.maisons).filter(x => x !== k).sort((x, y) => c.maisons[y].puis - c.maisons[x].puis)[0]; c.maisons[j].fid -= 3; return { jaloux: D.MAISONS[j][0] }; } const g = c.gens[k]; g.fav = Math.min(100, g.fav + H[2] * 1.4); g.loy = Math.min(100, g.loy + H[2] * .6); const j = Object.keys(c.gens).filter(x => x !== k && c.gens[x].etat !== 'mort' && c.gens[x].etat !== 'disgrace' && D.GENS[x][1] === D.GENS[k][1] && annee(S) >= D.GENS[x][6])[0]; if (j) { c.gens[j].loy = Math.max(0, c.gens[j].loy - 4); return { jaloux: D.GENS[j][0] }; } return true; },
    nommer: (S, poste, k) => { const c = S.cour, av = c.postes[poste]; if (av === k) return true; const r = payer(S, 0, 6); if (r !== true) return r; if (av) { c.gens[av].loy = Math.max(0, c.gens[av].loy - 18); c.gens[av].etat = 'libre'; } c.postes[poste] = k; if (k) { c.gens[k].fav = Math.min(100, c.gens[k].fav + 20); c.gens[k].loy = Math.min(100, c.gens[k].loy + 8); } return true; },
    reforme: (S, k) => { const R = D.REFORMES[k]; if (a(S, k)) return 'Déjà en place'; if (R[5] && !a(S, R[5])) return `Il faut d’abord : ${D.REFORMES[R[5]][0]}`; const [au, or] = coutReforme(S, k), r = payer(S, or, au); if (r !== true) return r; S.ref.push(k); if (k === 'intendants') for (const m in S.cour.maisons) S.cour.maisons[m].puis = Math.max(2, S.cour.maisons[m].puis - 1.5); if (k === 'tarif') { S.N.ANG.rel -= 20; S.N.HOL.rel -= 30; } if (k === 'academie' || k === 'comedie') S.culture = Math.min(100, S.culture + 15); if (k === 'francais') S.culture = Math.min(100, S.culture + 20); if (k === 'ceinture') for (const i of provs(S, MOI)) if (PR[i].v.some(v => S.P[v].o !== MOI)) S.P[i].fort = Math.min(4, S.P[i].fort + 1); noter(S, `Réforme : ${R[0]}.`, 'roi'); return true; },
    ambassade: (S, n) => { const N = S.N[n]; if (N.amb > S.jour) return 'Ton ambassadeur est déjà en route'; const r = payer(S, .4); if (r !== true) return r; N.amb = S.jour + 90; N.rel = Math.min(100, N.rel + 9 * effet(S)); return true; },
    subside: (S, n) => { const c = subside(S, n), r = payer(S, c); if (r !== true) return r; S.N[n].neutre = S.jour + 365 * 4; S.N[n].rel = Math.min(100, S.N[n].rel + 12); noter(S, `${Nom(n)} accepte ton or, et regardera ailleurs pendant quatre ans.`, 'roi'); return true; },
    alliance: (S, n) => { const N = S.N[n]; if (enGuerre(S, n, MOI)) return 'Vous êtes en guerre'; if (N.vassal) return 'Ce pays n’est pas libre de ses alliances'; if (S.N.FRA.allies.length >= 4) return 'Quatre alliances au plus'; if (N.rel < 45 || S.menace > 70) return N.rel < 45 ? 'Il faut une relation d’au moins 45' : 'Tu fais trop peur'; const r = payer(S, 0, 8); if (r !== true) return r; N.allies.push(MOI); S.N.FRA.allies.push(n); noter(S, `Alliance avec ${nom(n)}.`, 'paix'); return true; },
    rompreAlliance: (S, n) => { rompre(S, MOI, n); S.N[n].rel -= 30; return true; },
    mariage: (S, n) => { if (S.roi.princes < 1) return 'Aucun prince ni princesse à marier'; if (S.mariages.includes(n)) return 'Vos familles sont déjà unies'; if (['HOL', 'SUI', 'VEN', 'GEN', 'OTT', 'ALG', 'MAR', 'PAP'].includes(n)) return 'Aucun mariage royal possible ici'; if (S.N[n].rel < 15) return 'Il faut une relation d’au moins 15'; const r = payer(S, 1); if (r !== true) return r; S.roi.princes--; S.mariages.push(n); S.N[n].rel = Math.min(100, S.N[n].rel + 30); const i = u(provs(S, n)); if (i !== undefined) S.revend[i] = 1; noter(S, `Mariage royal avec ${nom(n)}.${i !== undefined ? ` La dot ouvre des droits sur ${PR[i].nom}.` : ''}`, 'roi'); return true; },
    passage: (S, n) => { if (S.N[n].rel < -10) return 'Ils refusent : relation trop froide'; const r = payer(S, .5); if (r !== true) return r; S.passages[n] = S.jour + 730; return true; },
    revendiquer: (S, i) => { if (S.forge) return 'Tes juristes travaillent déjà'; if (S.revend[i]) return 'Tu as déjà des droits'; const r = payer(S, .4, 10); if (r !== true) return r; S.forge = { i, fin: S.jour + 150 }; return true; },
    vassaliser: (S, n) => { const N = S.N[n]; if (N.rel < 60) return 'Il faut une relation d’au moins 60'; if (force(S, n) * 3.2 > force(S, MOI)) return 'Ce pays est trop puissant pour plier'; const r = payer(S, 2, 25); if (r !== true) return r; N.vassal = MOI; N.allies = []; for (const k in S.N) S.N[k].allies = S.N[k].allies.filter(z => z !== n); S.menace += 8; noter(S, `${Nom(n)} se place sous ta protection.`, 'paix'); return true; },
    annexer: (S, n) => { const N = S.N[n]; if (N.vassal !== MOI) return 'Ce n’est pas ton vassal'; if (N.rel < 80) return 'Il faut une relation d’au moins 80'; const r = payer(S, 4, 35); if (r !== true) return r; const l = provs(S, n); for (const i of l) { donner(S, i, MOI); S.P[i].loy = 60; S.P[i].pol = 'assimiler'; } S.menace += l.length * 4; return true; },
    espion: (S, i, k) => { const r = payer(S, .6); if (r !== true) return r; const c = .4 + ministre(S, 'etranger').tal * .045, n = S.P[i].o; if (al() > c) { S.N[n].rel -= 15; S.menace += 3; noter(S, `Ton espion est pris à ${PR[i].ville}.`, 'mal'); return { rate: true }; } if (k === 'plans') S.espions[i] = S.jour + 240; else { S.P[i].ravage = Math.min(.6, S.P[i].ravage + .25); S.N[n].use += 5; } return { ok: true }; },
    impot: (S, k) => { S.impot = k; return true; },
  };
  const coutVersailles = S => 3 + S.cour.versailles * 1.8, coutReforme = (S, k) => { const q = a(S, 'academie') ? .85 : 1; return [Math.round(D.REFORMES[k][2] * q), Math.round(D.REFORMES[k][3] * q * 10) / 10]; }, subside = (S, n) => Math.round((1 + force(S, n) * .06 + Math.max(0, -S.N[n].rel) * .03) * 10) / 10;

  // Retour après une absence : seule l'administration a travaillé, aucune guerre n'avance
  const regence = (S, sec) => { const m = Math.min(12, Math.floor(sec / 2400)); if (m < 1) return null; const b = budget(S), f = ministre(S, 'finances'), g = Math.max(0, b.net) * m * .6; S.N.FRA.or += g; for (const k in S.N) S.N[k].rec = Math.min(recMax(S, k), S.N[k].rec + recMax(S, k) / 34 * m * .6); S.autorite = Math.min(100, S.autorite + m); return { m, or: g, qui: f.k, vole: b.vole * m * .6 }; };

  return { MOI, PR, NB, idx, C, D, neuf, date, annee, mois, hiver, saison, dateTexte, age, nom, Nom, total, provs, maitre, enGuerre, guerres, camps, ennemis, ami, force, recMax, troupes, ministre, budget, COUT, distance, passe, merLibre, chemin, ordonner, vitesse, talent, valeur, declarer, score, prixPaix, accepte, paix, exigences, ceder, bat, preparer, jouer, autoBataille, rythme, assaut, chanceAssaut, digues, jour, cabinetNoir, arreter, disgracier, domination, couronnes, ACTIONS, coutVersailles, coutReforme, subside, regence, noter, accorder, belligerants: ennemis, hostile, revolte, creerArmee, donner, quitterGuerre, dissoudre, armee: A, taux, richesse };
})();
if (typeof module !== 'undefined') module.exports = Moteur;
