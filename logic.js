// Règles du jeu, sans affichage : testables avec node (voir tests/).
const Jeu = (() => {
  const ZONES = ['Les Fonds', 'Marché Suture', 'Cité-dortoir', 'Usines Halo', 'Jardins suspendus', 'La Couronne', 'Au-dessus'];
  const RANGS = [
    [0, 'Plafonné', ''],
    [100, 'Germe', 'Deuxième pouvoir. Tes veines s’allument.'],
    [400, 'Tige', 'Troisième pouvoir. Des ronces sortent de ton dos.'],
    [1200, 'Ronce', 'Floraison, le pouvoir de la graine.'],
    [3500, 'Canopée', 'Tes ennemis fuient avant le combat.'],
    [10000, 'Couronne', 'La graine te couronne.'],
    [30000, 'Divinité', 'Il n’y a plus de plafond.'],
  ];
  // Pouvoir : mult × n coups, sur = secondes de double vitesse, stun = retarde l'ennemi, soin = part des PV.
  const ARCHETYPES = {
    lame: { nom: 'Bretteur', arme: 'Sabre', desc: 'Équilibré et tranchant. Idéal pour débuter.', passif: '+10 % de chance critique, combo qui monte plus haut',
      dg: 1, vit: 1, pv: 1, crit: .1, combo: 60, jauges: [3, 3, 3],
      pouvoirs: [{ nom: 'Lame nulle', cd: 6, mult: 5 }, { nom: 'Surtension', cd: 18, sur: 6 }, { nom: 'Mille coupes', cd: 25, mult: 2.4, n: 7 }] },
    briseur: { nom: 'Briseur', arme: 'Masse', desc: 'Lent, énorme, impossible à ignorer.', passif: 'Ses pouvoirs étourdissent l’ennemi',
      dg: 1.5, vit: .72, pv: 1.4, jauges: [5, 1, 5],
      pouvoirs: [{ nom: 'Écrasement', cd: 7, mult: 5, stun: 1.2 }, { nom: 'Blindage', cd: 18, soin: .4, stun: .6 }, { nom: 'Séisme', cd: 26, mult: 17, stun: 2.5 }] },
    fantome: { nom: 'Fantôme', arme: 'Deux dagues', desc: 'Vit dans l’instant juste avant le coup.', passif: 'Esquive plus facile, contre deux fois plus fort',
      dg: .72, vit: 1.45, pv: .85, esq: .14, contre: 2, jauges: [2, 5, 2],
      pouvoirs: [{ nom: 'Double entaille', cd: 5, mult: 2.4, n: 2 }, { nom: 'Hors du temps', cd: 16, sur: 5, stun: 1.5 }, { nom: 'Exécution', cd: 24, mult: 17 }] },
    traqueur: { nom: 'Traqueur', arme: 'Pistolet lourd', desc: 'Un tir, un trou, une facture.', passif: '+70 % de dégâts critiques, ennemis plus lents à frapper',
      dg: .95, vit: .95, pv: .9, crit: .04, critDg: .7, lent: .35, jauges: [4, 3, 2],
      pouvoirs: [{ nom: 'Rafale', cd: 6, mult: 1.1, n: 5 }, { nom: 'Chargeur vif', cd: 18, sur: 6 }, { nom: 'Balle unique', cd: 26, mult: 18 }] },
    pirate: { nom: 'Pirate', arme: 'Noyau flottant', desc: 'Pourquoi frapper quand on peut supprimer ?', passif: 'Pouvoirs 30 % plus rapides et 30 % plus forts',
      dg: .85, vit: 1, pv: .9, cd: .7, pouvoir: 1.3, jauges: [2, 3, 2],
      pouvoirs: [{ nom: 'Injection', cd: 5, mult: 4.5 }, { nom: 'Gel système', cd: 16, mult: 3, stun: 2 }, { nom: 'Crash', cd: 25, mult: 16 }] },
    dompteur: { nom: 'Dompteur', arme: 'Fouet de câbles', desc: 'La graine lui obéit mieux qu’aux autres.', passif: 'Chaque coup soigne, crises deux fois plus longues',
      dg: .95, vit: 1.05, pv: 1.1, siphon: .012, crise: 2, jauges: [3, 3, 4],
      pouvoirs: [{ nom: 'Morsure', cd: 6, mult: 1.6, n: 3 }, { nom: 'Lien vital', cd: 18, soin: .3, sur: 3 }, { nom: 'Curée', cd: 25, mult: 2.6, n: 6 }] },
  };
  const FLORAISON = { nom: 'Floraison', cd: 40, mult: 5, n: 6, soin: .5, stun: 2 };
  const SLOTS = { optique: 'Yeux', cortex: 'Cortex', nerfs: 'Nerfs', os: 'Squelette', bras: 'Bras', mains: 'Mains', coeur: 'Cœur', jambes: 'Jambes' };
  const RARETES = ['Récup', 'Série', 'Militaire', 'Proto', 'Interdit'];
  // eff : valeur de base de chaque effet ; hum : humanité perdue
  const IMPLANTS = {
    rapace: { slot: 'optique', nom: 'Œil de rapace', eff: { crit: .04 }, hum: 6 },
    retine: { slot: 'optique', nom: 'Rétine fantôme', eff: { critDg: .25 }, hum: 7 },
    pensee: { slot: 'cortex', nom: 'Seconde pensée', eff: { cd: .05 }, hum: 11 },
    douleur: { slot: 'cortex', nom: 'Banque de douleur', eff: { pouvoir: .25 }, hum: 12 },
    horloge: { slot: 'nerfs', nom: 'Fil d’horloge', eff: { vit: .1 }, hum: 9 },
    synapse: { slot: 'nerfs', nom: 'Synapse volée', eff: { dg: .12, vit: .04 }, hum: 9 },
    grue: { slot: 'os', nom: 'Ossature de grue', eff: { pv: .35 }, hum: 8 },
    cage: { slot: 'os', nom: 'Cage creuse', eff: { vit: .06, dg: .1 }, hum: 8 },
    lames: { slot: 'bras', nom: 'Lames repliées', eff: { dg: .3 }, hum: 10 },
    pistons: { slot: 'bras', nom: 'Pistons de chantier', eff: { dg: .2, pv: .15 }, hum: 10 },
    paume: { slot: 'mains', nom: 'Paume magnétique', eff: { cred: .3 }, hum: 5 },
    doigts: { slot: 'mains', nom: 'Doigts mémoire', eff: { xp: .25 }, hum: 5 },
    second: { slot: 'coeur', nom: 'Second cœur', eff: { pv: .4 }, hum: 9 },
    pompe: { slot: 'coeur', nom: 'Pompe noire', eff: { siphon: .005, pv: .1 }, hum: 11 },
    ressort: { slot: 'jambes', nom: 'Mollets à ressort', eff: { vit: .08 }, hum: 7 },
    muettes: { slot: 'jambes', nom: 'Semelles muettes', eff: { esq: .03, critDg: .12 }, hum: 7 },
  };
  const EFFETS = { dg: 'dégâts', pv: 'points de vie', vit: 'vitesse', crit: 'chance critique', critDg: 'dégâts critiques', cd: 'recharge des pouvoirs', pouvoir: 'force des pouvoirs', siphon: 'vie rendue par coup', cred: 'crédits', xp: 'XP', esq: 'fenêtre d’esquive' };
  const MUTATIONS = {
    vorace: ['Vorace', '+60 % de dégâts', { dg: .6 }], dentee: ['Dentée', 'Chaque coup rend de la vie', { siphon: .01 }],
    bourgeon: ['Bourgeonnante', '+50 % d’XP', { xp: .5 }], doree: ['Dorée', '+60 % de crédits', { cred: .6 }],
    murmure: ['Murmurante', '+50 % de force des pouvoirs', { pouvoir: .5 }], creuse: ['Creuse', 'Ne coûte plus d’humanité', {}],
    double: ['Dédoublée', 'Effets de l’implant doublés', {}],
  };
  const KILLS = 10, BOSS_TEMPS = 60, ABSENCE_MAX = 8 * 3600, MAITRISE_CLE = 10;

  const neuf = () => ({
    v: 2, niv: 1, xp: 0, rang: 0, credits: 0, seve: 0, etage: 1, kills: 0, bossPret: false, recul: 0, totalKills: 0,
    arch: 'lame', archs: ['lame'], cles: 0, maitrise: { lame: { n: 0, x: 0 } },
    inst: {}, offres: null, offresT: 0, lus: [], nom: '', look: null, son: true, cree: false, vu: Date.now(),
  });
  const charger = o => {
    const n = neuf();
    if (!o || typeof o !== 'object' || o.v !== 2 || !(o.niv >= 1)) return n;
    return { ...n, ...o, archs: (o.archs || ['lame']).filter(a => ARCHETYPES[a]), arch: ARCHETYPES[o.arch] ? o.arch : 'lame' };
  };

  const base = n => Math.pow(1 + .1 * n, 1.5);
  const xpMax = n => 9 * Math.pow(1 + .1 * n, 1.75);
  const zone = e => Math.min(ZONES.length - 1, Math.floor((e - 1) / 10));
  // Étage où l'on farme : l'étage atteint, moins le repli après des défaites (jamais un étage de boss).
  const farm = S => { const e = Math.max(1, S.etage - S.recul); return e > 1 && e % 5 === 0 ? e - 1 : e; };
  const estBoss = e => e % 5 === 0;
  const pvE = e => 14 * Math.pow(1.75, e - 1), dgE = e => 3 * Math.pow(1.68, e - 1);
  const xpE = e => 9 * Math.pow(1.42, e - 1), crE = e => 5 * Math.pow(1.36, e - 1);
  const arch = S => ARCHETYPES[S.arch];
  const pouvoirs = S => [...arch(S).pouvoirs, FLORAISON];

  const effImp = (o) => { const m = IMPLANTS[o.id], k = (1 + o.rar * .7) * (1 + .2 * o.niv) * (o.mut === 'double' ? 2 : 1), r = {}; for (const e in m.eff) r[e] = m.eff[e] * k; return r; };
  const humImp = o => o.mut === 'creuse' ? 0 : IMPLANTS[o.id].hum + Math.round(o.rar * 1.2);
  const humanite = S => Math.max(0, 100 - Object.values(S.inst).reduce((a, o) => a + humImp(o), 0));
  const bonus = S => {
    const b = {}; for (const e in EFFETS) b[e] = 0;
    for (const o of Object.values(S.inst)) { const r = effImp(o), m = o.mut ? MUTATIONS[o.mut][2] : {}; for (const e in r) b[e] += r[e]; for (const e in m) b[e] += m[e]; }
    return b;
  };
  const perso = S => {
    const A = arch(S), b = bonus(S), c = base(S.niv) * Math.pow(3, S.rang), h = humanite(S);
    const mt = Object.values(S.maitrise).reduce((a, m) => a + m.n, 0);
    return {
      atk: 6 * c * A.dg * (1 + b.dg) * (1 + .04 * mt) * (1 + (100 - h) / 100), pv: 60 * c * A.pv * (1 + b.pv),
      vit: Math.min(5, 1.5 * A.vit * (1 + b.vit)), crit: Math.min(.8, .05 + (A.crit || 0) + b.crit), critDg: 2 + (A.critDg || 0) + b.critDg,
      cd: (A.cd || 1) * Math.max(.45, 1 - b.cd), pouvoir: (A.pouvoir || 1) * (1 + b.pouvoir), siphon: Math.min(.05, (A.siphon || 0) + b.siphon),
      cred: 1 + b.cred, xp: 1 + b.xp, esq: Math.min(.3, (A.esq || 0) + b.esq), hum: h,
    };
  };
  const dps = P => P.atk * P.vit * (1 + P.crit * (P.critDg - 1));
  const puissance = S => { const P = perso(S); return Math.round(dps(P) * 4 + P.pv); };

  // ---- Implants ----
  const coutAmel = (S, slot) => { const o = S.inst[slot]; return Math.round(40 * (1 + o.rar) * Math.pow(1.7, o.niv)); };
  const ameliorer = (S, slot) => { const c = coutAmel(S, slot); if (S.credits < c) return false; S.credits -= c; S.inst[slot].niv++; return true; };
  const retirer = (S, slot) => { delete S.inst[slot]; };
  const coutMut = (S, slot) => S.inst[slot].mut ? 2 : 1;
  const muter = (S, slot) => {
    const o = S.inst[slot], c = coutMut(S, slot); if (S.seve < c) return null;
    const l = Object.keys(MUTATIONS).filter(k => k !== o.mut); S.seve -= c; return o.mut = l[Math.floor(Math.random() * l.length)];
  };
  const tirer = S => {
    const ids = Object.keys(IMPLANTS).map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);
    const max = Math.min(4, S.etage / 9);
    S.offres = ids.map(id => { const rar = Math.max(0, Math.min(4, Math.floor(max - Math.random() * 1.6 + .8))); return { id, rar, prix: Math.round(60 * Math.pow(14, rar) * (.8 + Math.random() * .4)) }; });
    S.offresT = Date.now();
  };
  const OFFRES_MS = 5 * 60000;
  const boutique = S => { if (!S.offres || Date.now() - S.offresT > OFFRES_MS) tirer(S); return S.offres; };
  const coutTirage = S => Math.round(crE(S.etage) * 25);
  const retirage = S => { const c = coutTirage(S); if (S.credits < c) return false; S.credits -= c; tirer(S); return true; };
  // La pose garde la moitié des améliorations de l'implant remplacé.
  const poser = (S, i) => {
    const o = S.offres && S.offres[i]; if (!o || o.vendu || S.credits < o.prix) return false;
    const sl = IMPLANTS[o.id].slot, a = S.inst[sl]; S.credits -= o.prix; o.vendu = true;
    S.inst[sl] = { id: o.id, rar: o.rar, niv: a ? Math.floor(a.niv / 2) : 0 }; return true;
  };

  // ---- Archétypes ----
  const maitMax = n => Math.round(15 * Math.pow(1.22, n));
  const gagnerMaitrise = (S, n, emit) => {
    const m = S.maitrise[S.arch] || (S.maitrise[S.arch] = { n: 0, x: 0 }); m.x += n;
    while (m.x >= maitMax(m.n)) { m.x -= maitMax(m.n); m.n++; if (m.n === MAITRISE_CLE) { S.cles++; emit && emit('cle', {}); } }
  };
  const debloquer = (S, a) => { if (S.archs.includes(a) || S.cles < 1 || !ARCHETYPES[a]) return false; S.cles--; S.archs.push(a); S.maitrise[a] = { n: 0, x: 0 }; return true; };
  const changer = (S, a) => { if (!S.archs.includes(a)) return false; S.arch = a; return true; };
  const debuter = (S, a) => { S.arch = a; S.archs = [a]; S.maitrise = { [a]: { n: 0, x: 0 } }; };

  const gagnerXp = (S, x, emit) => {
    const avant = S.niv; S.xp += x; let k = 0;
    while (S.xp >= xpMax(S.niv) && k++ < 1e5) { S.xp -= xpMax(S.niv); S.niv++; }
    if (S.niv > avant && emit) emit('niveau', { avant, niv: S.niv });
    return S.niv - avant;
  };
  const eveilPret = S => !!RANGS[S.rang + 1] && S.niv >= RANGS[S.rang + 1][0];

  const absence = (S, sec) => {
    sec = Math.min(sec, ABSENCE_MAX);
    // Hors ligne, le héros farme l'étage le plus rentable parmi ceux qu'il a atteints.
    const P = perso(S), rythme = e => .5 / (pvE(e) / dps(P) + 1.3); let e = 1;
    for (let k = 1; k <= farm(S); k++) if (!estBoss(k) && xpE(k) * rythme(k) > xpE(e) * rythme(e)) e = k;
    const n = Math.floor(sec * rythme(e)), avant = S.niv, cr = n * crE(e) * P.cred;
    S.credits += cr; S.totalKills += n; gagnerXp(S, n * xpE(e) * P.xp); gagnerMaitrise(S, n);
    return { sec, n, cr, avant, niv: S.niv };
  };

  // ---- Combat ---- phase : 'grind' (auto), 'boss' ou 'epreuve' (à la main)
  const combat = S => { const F = { phase: 'grind', pv: perso(S).pv, tFrappe: 0, tTap: 0, combo: 0, tCombo: 0, esq: 0, esqCd: 0, cds: [0, 0, 0, 0], sur: 0, serie: 0, mort: 0, crise: 0, tCrise: 14 }; apparaitre(S, F); return F; };
  const ennemi = (pv, dg, x) => ({ pv, max: pv, dg, t: 1.8, arme: 0, arrive: .7, stun: 0, temps: BOSS_TEMPS, ...x });
  const apparaitre = (S, F) => {
    const e = F.phase === 'grind' ? farm(S) : S.etage, P = perso(S);
    if (F.phase === 'boss') F.E = ennemi(pvE(e + 1) * ((e + 1) % 10 ? 14 : 22), dgE(e + 1) * 2, { boss: true, etage: e + 1, arrive: 1.2, t: 2.2 });
    else if (F.phase === 'epreuve') F.E = ennemi(dps(P) * 34, P.pv * .24, { boss: true, reflet: true, etage: e, arrive: 1.4, t: 2.2 });
    else F.E = ennemi(pvE(e), dgE(e), { type: Math.floor(Math.random() * 6), etage: e, fuit: S.rang >= 4 || pvE(e) < P.atk * .4 });
    if (F.E.fuit) F.E.arrive = .35;
  };
  const manuel = F => F.phase !== 'grind';
  const actif = F => !F.mort && F.E.arrive <= 0 && F.E.pv > 0;
  const comboMult = (S, F) => 1 + Math.min(F.combo, arch(S).combo || 40) * .02;
  const lancerDuel = (S, F, phase) => {
    if (F.phase !== 'grind' || F.mort || (phase === 'boss' ? !S.bossPret : !eveilPret(S))) return false;
    Object.assign(F, { phase, pv: perso(S).pv, combo: 0, esq: 0, esqCd: 0, cds: [0, 0, 0, 0], sur: 0, crise: 0, tCrise: 14 }); apparaitre(S, F); return true;
  };
  const quitter = (S, F) => { F.phase = 'grind'; F.pv = perso(S).pv; F.mort = 0; F.combo = 0; apparaitre(S, F); };

  const blesser = (S, F, P, mult, src, emit) => {
    const E = F.E, crit = Math.random() < P.crit;
    const d = P.atk * mult * (crit ? P.critDg : 1) * (F.crise > 0 ? 2.5 : 1) * (.92 + Math.random() * .16);
    E.pv -= d;
    if (P.siphon) F.pv = Math.min(P.pv, F.pv + P.pv * P.siphon * (src === 'tap' ? .35 : 1));
    emit('coup', { d, crit, src });
    if (E.pv <= 0) tuer(S, F, P, emit);
  };
  const tuer = (S, F, P, emit) => {
    const E = F.E, e = E.etage; E.pv = 0; F.suite = E.fuit ? .25 : .5; S.totalKills++;
    if (E.reflet) { S.rang++; F.phase = 'grind'; F.pv = perso(S).pv; F.suite = 1.2; emit('eveil', { rang: S.rang }); return; }
    const cr = crE(e) * P.cred * (E.boss ? 25 : 1); S.credits += cr;
    emit('mort', { boss: E.boss, cr }); gagnerMaitrise(S, E.boss ? 10 : 1, emit);
    F.pv = Math.min(P.pv, F.pv + P.pv * .12);
    if (E.boss) {
      const s = e % 10 ? 1 : 2; S.seve += s; S.etage = e + 1; S.kills = 0; S.recul = 0; S.bossPret = false; F.phase = 'grind'; F.suite = 1.4; emit('boss', { etage: e, seve: s });
    } else if (S.recul > 0) { if (++F.serie >= 15) { F.serie = 0; S.recul--; } }
    else if (!S.bossPret && ++S.kills >= KILLS) {
      if (estBoss(S.etage + 1)) { S.bossPret = true; emit('bossPret', {}); } else { S.etage++; S.kills = 0; emit('etage', {}); }
    }
    if (gagnerXp(S, xpE(e) * P.xp * (E.boss ? 20 : 1), emit)) F.pv = perso(S).pv;
  };
  const tomber = (S, F, emit, cause) => { F.mort = 2; F.combo = 0; F.E.arme = 0; emit('chute', { cause, duel: manuel(F) }); if (!manuel(F)) { F.serie = 0; if (S.etage - S.recul > 1) S.recul++; } };

  const frapper = (S, F, emit) => {
    if (!manuel(F) || !actif(F) || F.tTap > 0 || F.esq > 0) return false;
    const P = perso(S); F.tTap = .12; F.combo++; F.tCombo = 1.6;
    blesser(S, F, P, .26 * P.vit * comboMult(S, F) * (F.sur > 0 ? 2 : 1), 'tap', emit); return true;
  };
  const esquiver = (S, F, emit) => { if (!manuel(F) || F.mort || F.esqCd > 0) return false; F.esq = .42 + perso(S).esq; F.esqCd = .9; emit('esquive', {}); return true; };
  const lancer = (S, F, i, emit, auto) => {
    const k = pouvoirs(S)[i]; if (S.rang < i || F.cds[i] > 0 || !actif(F)) return false;
    const P = perso(S); F.cds[i] = k.cd * P.cd * (auto ? 1.5 : 1); emit('pouvoir', { i, nom: k.nom, graine: i === 3 });
    if (k.sur) F.sur = k.sur;
    if (k.stun) { F.E.t = Math.max(F.E.t, 1.2) + k.stun; F.E.arme = 0; F.E.stun = k.stun; }
    if (k.soin) F.pv = Math.min(P.pv, F.pv + P.pv * k.soin);
    const m = (k.mult || 0) * P.pouvoir * (auto ? 1 : comboMult(S, F));
    for (let c = 0; m && c < (k.n || 1) && F.E.pv > 0; c++) blesser(S, F, P, m, 'pouvoir', emit);
    return true;
  };

  const pas = (S, F, dt, emit) => {
    const P = perso(S), E = F.E, duel = manuel(F);
    F.tTap -= dt; F.esq -= dt; F.esqCd -= dt; F.sur -= dt; for (let i = 0; i < 4; i++) F.cds[i] = Math.max(0, F.cds[i] - dt);
    if ((F.tCombo -= dt) < 0) F.combo = 0;
    if (F.mort > 0) { if ((F.mort -= dt) <= 0) quitter(S, F); return; }
    if (E.pv <= 0) { if ((F.suite -= dt) <= 0) apparaitre(S, F); return; }
    if (E.arrive > 0) { E.arrive -= dt; return; }
    if (duel && (E.temps -= dt) <= 0) return tomber(S, F, emit, 'temps');
    if (F.crise > 0) F.crise -= dt;
    else if (P.hum < 50 && (F.tCrise -= dt) <= 0) { F.tCrise = 12 + P.hum * .3; F.crise = 4 * (arch(S).crise || 1); emit('crise', {}); }
    if (!duel) {
      for (let i = 0; i < 4; i++) if (!E.fuit && lancer(S, F, i, emit, true) && E.pv <= 0) return;
      if ((F.tFrappe -= dt) <= 0) { F.tFrappe = 1 / (P.vit * (F.sur > 0 ? 2 : 1)); blesser(S, F, P, 1, 'auto', emit); if (E.pv <= 0) return; }
    }
    if (E.fuit) return;
    E.stun = Math.max(0, E.stun - dt); E.t -= dt;
    if (E.t < .8 && !E.arme) { E.arme = .8; emit('alerte', {}); }
    if (E.t <= 0) {
      E.t = (duel ? 1.7 : 2.4) + Math.random() * .7 + (arch(S).lent || 0); E.arme = 0;
      if (F.esq > 0) { F.combo += 5; F.tCombo = 2.2; F.esqCd = 0; emit('parfaite', {}); blesser(S, F, P, 3 * (arch(S).contre || 1) * comboMult(S, F), 'contre', emit); }
      else { const d = E.dg * (F.crise > 0 ? 1.6 : 1); F.pv -= d; F.combo = 0; emit('blesse', { d }); if (F.pv <= 0) { F.pv = 0; tomber(S, F, emit, 'ko'); } }
    }
  };

  return { ZONES, RANGS, ARCHETYPES, SLOTS, RARETES, IMPLANTS, EFFETS, MUTATIONS, KILLS, BOSS_TEMPS, OFFRES_MS, MAITRISE_CLE, neuf, charger, xpMax, zone, farm, estBoss, arch, pouvoirs, effImp, humImp, humanite, perso, puissance,
    coutAmel, ameliorer, retirer, coutMut, muter, boutique, coutTirage, retirage, poser, maitMax, debloquer, changer, debuter, eveilPret, absence, combat, manuel, lancerDuel, quitter, frapper, esquiver, lancer, pas, comboMult };
})();
if (typeof module !== 'undefined') module.exports = Jeu;
