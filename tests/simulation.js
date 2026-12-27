// Simule des parties entières pour régler l'équilibrage : node tests/simulation.js
const J = require('../logic.js');
const partie = (minutes, arch) => {
  const S = J.neuf(); J.debuter(S, arch); const F = J.combat(S), dt = 1 / 30, out = [], n = { boss: 0, chutes: 0, duels: 0 };
  let t = 0, dodge = false, essai = 0, avant = 0;
  const emit = (e, d) => { if (e === 'boss') n.boss++; if (e === 'chute' && d.duel) n.chutes++; if (e === 'alerte') dodge = Math.random() < .75; };
  const jalons = [1, 3, 5, 10, 20, 30, 60, 120, 240, 480].filter(x => x <= minutes);
  while (t < minutes * 60) {
    t += dt; J.pas(S, F, dt, emit);
    if (J.manuel(F)) { essai = t;
      if (Math.random() < 5 * dt) J.frapper(S, F, emit);
      if (F.E.arme && F.E.t < .25 && dodge) J.esquiver(S, F, emit);
      for (let i = 0; i < 4; i++) J.lancer(S, F, i, emit);
    } else if (Math.floor(t) !== Math.floor(t - dt)) {
      for (const k in S.inst) J.ameliorer(S, k);
      if (Math.floor(t) % 60 === 0) { S.offresT = 0; J.boutique(S).forEach((o, i) => { const a = S.inst[J.IMPLANTS[o.id].slot]; if (!a || a.rar < o.rar) J.poser(S, i); }); }
      if (t - essai > (n.chutes > avant ? 150 : 5)) { avant = n.chutes; J.lancerDuel(S, F, J.eveilPret(S) ? 'epreuve' : 'boss'); }
    }
    for (const v of [S.credits, S.xp, F.pv]) if (!Number.isFinite(v)) throw new Error('valeur invalide');
    if (t >= jalons[0] * 60) out.push({ arch, min: jalons.shift(), niv: S.niv, rang: J.RANGS[S.rang][1], etage: S.etage, 'duels perdus': n.chutes, hum: J.humanite(S), mait: S.maitrise[arch].n, puissance: J.puissance(S).toExponential(1) });
  }
  return out;
};
console.table(partie(480, 'lame'));
console.table(Object.keys(J.ARCHETYPES).map(a => partie(60, a).pop()));
