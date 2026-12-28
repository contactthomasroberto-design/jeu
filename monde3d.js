// La tour en 3D : décor, caméra, ennemis et effets.
const Monde = (() => {
  const T = THREE, { g, toon, glow, piece, pivot } = Perso3D, D = document;
  const LONG = 8, NB = 9, ZH = 1.2, ZE = -2.5; // longueur d'un segment, nombre, positions du héros et de l'ennemi
  const AMB = [ // brume, façade, fenêtres, enseignes, lumière, sol
    ['#6e2418', '#2c1317', ['#ff8a4a', '#ffc27a'], ['#ff5a3c', '#ffc23c'], '#ffd0a8', '#2a1216'],
    ['#7a1c48', '#2a1024', ['#ff6fa8', '#ffd0dc'], ['#ff4f96', '#5fe0e8'], '#ffc4dc', '#2a0f20'],
    ['#1d5560', '#0f262d', ['#ffe0a0', '#8adfe8'], ['#58d8ff', '#ff7a4a'], '#c8f0ff', '#0f2529'],
    ['#a86a1c', '#33220f', ['#ffe08a', '#fff4d0'], ['#ffd23c', '#ff5a3c'], '#fff0c0', '#2e1f10'],
    ['#4f8a5a', '#17301f', ['#f4ffd0', '#b8f0a0'], ['#d8ff7a', '#ff8ab4'], '#f0ffd8', '#1c3322'],
    ['#d8cfe0', '#8d84a0', ['#ffffff', '#fff0c8'], ['#ffffff', '#c8a8ff'], '#ffffff', '#a59cb4'],
    ['#0d3a34', '#06110f', ['#7dffd0', '#c8fff0'], ['#7dffd0', '#ffffff'], '#c8fff0', '#081a17'],
  ];
  const MOTS = ['NOUILLES', 'SUTURE', 'HÔTEL 9', 'DETTES', 'CHROME', 'ORGANES', 'OUVERT', 'DORMIR', 'PLAFOND', 'RÊVES', 'PRÊTS', 'ÉTAGE +'];
  let R, sc, cam, W = 1, H = 1, heros, ennemi, hemi, dir, sol, fond, segs = [], zoneActu = -1, bas = 0, haut = 0, temps = 0;
  let vue = 'titre', parleur = null, defile = 0, tremble = 0, angle = .35, lookH, optH, clone = {};
  const cp = new T.Vector3(1, 2, 6), ct = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), pool = {}, anim = { frappe: -1, pouvoir: 0, esquive: 0, blesse: 0, eFrappe: -1, eBlesse: 0, eEsq: 0 };
  const M = { ralenti: 0, doux: matchMedia('(prefers-reduced-motion:reduce)').matches };

  const toile = (w, h, f) => { const c = D.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const additif = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  const u = l => l[Math.floor(Math.random() * l.length)], al = (a, b) => a + Math.random() * (b - a);

  // ---- Décor ----
  const facade = A => toile(256, 512, (x, w, h) => {
    x.fillStyle = A[1]; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, j * 32 + 27, w, 4); for (let i = 0; i < 8; i++) { const on = Math.random(); x.fillStyle = on > .62 ? u(A[2]) : 'rgba(0,0,0,.35)'; x.globalAlpha = on > .62 ? al(.45, 1) : 1; const l = Math.random() > .8 ? 25 : 17; x.fillRect(i * 32 + 6, j * 32 + 7, l, 16); if (on > .62 && on < .75) { x.fillStyle = A[1]; x.fillRect(i * 32 + 6, j * 32 + 7, l, 8); } x.globalAlpha = 1; } }
  });
  const enseigne = (mot, c, vert) => toile(vert ? 64 : 256, vert ? 256 : 64, (x, w, h) => {
    x.fillStyle = Math.random() > .5 ? '#140a0e' : c; const plein = x.fillStyle === c; x.fillRect(0, 0, w, h); x.strokeStyle = plein ? '#140a0e' : c; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = plein ? '#140a0e' : c; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (vert) { const s = Math.min(42, 226 / mot.length); x.font = `700 ${s * 1.05}px "Saira Condensed",sans-serif`; [...mot].forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (mot.length - 1) / 2) * s)); }
    else { x.font = '700 44px "Saira Condensed",sans-serif'; x.fillText(mot, w / 2, h / 2 + 3, w - 24); }
  });
  let jetables = [];
  const decor = z => {
    zoneActu = z; const A = AMB[z]; segs.forEach(s => s.removeFromParent()); segs = []; jetables.forEach(x => x.dispose()); jetables = [];
    const garde = x => (jetables.push(x), x), basic = (o) => garde(new T.MeshBasicMaterial(o));
    sc.background = new T.Color(A[0]); sc.fog = new T.Fog(A[0], 9, 46); hemi.color.set(A[4]); hemi.groundColor.set(A[1]);
    const fa = [0, 1, 2].map(() => { const t = garde(facade(A)); return basic({ map: t }); }), sombre = basic({ color: new T.Color(A[1]).multiplyScalar(.6) }), nb = basic({ color: A[1] }), neon = A[3].map(c => basic({ color: c }));
    const tr = garde(toile(256, 256, (x) => {
      x.fillStyle = A[5]; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.strokeRect(i * 64, -4, 64, 264); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); }
      for (let i = 0; i < 16; i++) { const gx = al(0, 240), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'transparent'); gr.addColorStop(.5, u(A[3])); gr.addColorStop(1, 'transparent'); x.globalAlpha = al(.06, .3); x.fillStyle = gr; x.fillRect(gx, 0, al(4, 18), 256); } x.globalAlpha = 1;
    })); tr.repeat.set(2, 18);
    sol.material.map = tr; sol.material.needsUpdate = true;
    const mots = Array.from({ length: 10 }, (_, i) => { const v = i % 3 > 0, t = garde(enseigne(u(MOTS), u(A[3]), v)); return [v, basic({ map: t, side: T.DoubleSide })]; });
    const vitrines = [0, 1, 2].map(() => { const t = garde(toile(256, 128, x => {
      const c = u(A[2]), gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, c); gr.addColorStop(1, A[0]); x.fillStyle = gr; x.fillRect(0, 0, 256, 128); x.fillStyle = A[1];
      for (const y of [44, 82]) { x.fillRect(0, y, 256, 5); for (let i = 4; i < 250; i += al(12, 26)) { const h = al(8, 26); x.globalAlpha = al(.45, .9); x.fillRect(i, y - h, al(6, 14), h); } } x.globalAlpha = 1;
      const px = al(40, 200); x.beginPath(); x.arc(px, 66, 14, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, 118, 27, 38, 0, 0, 7); x.fill();
      for (let i = 0; i <= 256; i += 64) x.fillRect(i - 3, 0, 6, 128); x.fillRect(0, 0, 256, 6); x.fillRect(0, 116, 256, 12);
    })); return basic({ map: t }); });
    for (let i = 0; i < NB; i++) {
      const s = new T.Group();
      for (const d of [-1, 1]) {
        const rec = al(0, 1.1), h = al(13, 26), b = new T.Mesh(g('Box', 6, 20, LONG - .3), [d < 0 ? fa[i % 3] : sombre, d > 0 ? fa[(i + 1) % 3] : sombre, sombre, sombre, fa[2], sombre]); b.position.set(d * (7.2 + rec), h / 2 - 1, 0); b.scale.y = h / 20; s.add(b);
        const px = d * (4.2 + rec); // rez-de-chaussée : boutique, auvent, tuyaux, balcon, enseignes
        const bt = new T.Mesh(g('Box', .5, 2.7, 4.6), nb); bt.position.set(px, 1.35, al(-1, 1)); s.add(bt);
        const vi = new T.Mesh(g('Box', .06, 1.5, 3), u(vitrines)); vi.position.set(px - d * .26, 1.35, bt.position.z); s.add(vi);
        const au = new T.Mesh(g('Box', 1.3, .09, 4.8), sombre); au.position.set(px - d * .5, 2.75, bt.position.z); au.rotation.z = d * .16; s.add(au);
        const li = new T.Mesh(g('Box', .06, .07, 4.8), u(neon)); li.position.set(px - d * 1.12, 2.63, bt.position.z); s.add(li);
        const tu = new T.Mesh(g('Cylinder', .1, .1, 14, 8), nb); tu.position.set(d * (4.1 + rec), 7, al(2.6, 3.6)); s.add(tu);
        for (let k = 0; k < 2; k++) { const [v, m] = u(mots), e = new T.Mesh(v ? g('Plane', .85, 3.4) : g('Plane', 2.6, .65), m); e.position.set(d * (3.7 + rec), al(3.8, 5.2) + k * 3.1, al(-3, 3)); e.rotation.y = v ? 0 : -d * .7; s.add(e); }
      }
      if (i % 2) { const p = new T.Mesh(g('Box', 12, .5, 1.5), sombre); p.position.y = al(8.5, 13); s.add(p); const l = new T.Mesh(g('Box', 12, .07, .07), u(neon)); l.position.set(0, p.position.y - .28, .76); s.add(l); }
      for (let k = 0; k < 2; k++) { const c = new T.Mesh(g('Torus', 4.6, .018, 4, 18, Math.PI), nb); c.position.set(0, al(9, 12), al(-3, 3)); c.rotation.z = Math.PI; c.scale.y = al(.3, .7); s.add(c); }
      s.position.z = 14 - i * LONG; sc.add(s); segs.push(s);
    }
    // Au bout de la rue : la tige lumineuse au cœur de la tour
    fond.clear(); const c = new T.Color(z === 5 ? '#ffffff' : A[4]);
    const ti = new T.Mesh(g('Cylinder', 1.5, 2.6, 60, 14, 1, true), additif(c, .5)); fond.add(ti); const t2 = new T.Mesh(g('Cylinder', 4.5, 6.5, 60, 14, 1, true), additif(c, .13)); fond.add(t2);
    for (let i = 0; i < 5; i++) { const a = new T.Mesh(g('Torus', 5 + i % 2 * 2, .13, 5, 32), additif(c, .35)); a.position.y = 3 + i * 5; a.rotation.x = 1.45; fond.add(a); }
  };

  // ---- Ennemis ----
  const drone = L => {
    const r = new T.Group(), c = pivot(r, 0, 1.5, 0), jete = []; piece(c, g('Sphere', .34, 18, 14), toon(L.c1), 0, 0, 0, [1.15, .8, 1]); piece(c, g('Torus', .36, .05, 8, 24), toon('#a9b0bc'), 0, 0, 0, [1.15, 1, 1], [1.57, 0, 0]);
    piece(c, g('Sphere', .16, 14, 10), toon('#1c1720'), 0, -.02, .24); piece(c, g('Sphere', .09, 12, 8), glow(L.bug), 0, -.02, .35);
    for (const d of [-1, 1]) { piece(c, g('Box', .5, .05, .1), toon(L.c2), d * .55, .08, 0, null, [0, 0, d * .25]); piece(c, g('Cylinder', .24, .24, .03, 16), glow(L.bug), d * .82, .2, 0); piece(c, g('Cylinder', .04, .05, .4, 8), toon('#a9b0bc'), d * .2, -.27, .2, null, [1.4, 0, 0]); }
    Perso3D.alleger(r, jete);
    return { racine: r, haut: 1.9, coup() {}, detruire() { jete.forEach(x => x.dispose()); r.removeFromParent(); }, animer(t, dt, e) { const k = Math.min(1, dt * 9); c.position.y += ((e.mort ? .3 : 1.5 + Math.sin(t * 3) * .1 + (e.alerte ? .35 : 0)) - c.position.y) * k; c.rotation.x += ((e.mort ? 1.2 : e.alerte ? -.5 : e.frappe >= 0 ? .7 : 0) - c.rotation.x) * k; c.rotation.z = Math.sin(t * 2) * .1 + (e.blesse > 0 ? .3 : 0); c.position.z = e.frappe >= 0 ? Math.sin(e.frappe * 3.1) * .8 : 0; } };
  };
  const chien = L => {
    const r = new T.Group(), c = pivot(r, 0, .72, 0), jete = [], pa = []; piece(c, g('Box', .36, .34, .95), toon(L.c1)); piece(c, g('Box', .4, .16, .5), toon('#a9b0bc'), 0, .16, .1); piece(c, g('Box', .03, .05, .8), glow(L.bug), 0, .26, 0);
    const t = pivot(c, 0, .24, .55); piece(t, g('Box', .27, .26, .32), toon(L.c2)); piece(t, g('Box', .2, .1, .34), toon('#a9b0bc'), 0, -.02, .28); piece(t, g('Box', .2, .035, .02), glow(L.bug), 0, .05, .17); const m = pivot(t, 0, -.08, .1); piece(m, g('Box', .18, .06, .34), toon('#a9b0bc'), 0, -.05, .16); for (const d of [-1, 1]) piece(t, g('Cone', .05, .2, 4), toon(L.c1), d * .1, .2, -.06);
    for (const [x, z] of [[-.2, .38], [.2, .38], [-.2, -.38], [.2, -.38]]) { const p = pivot(c, x, -.08, z), q = pivot(p, 0, -.32, 0); piece(p, g('Box', .11, .34, .15), toon(L.c2), 0, -.15, 0); piece(q, g('Box', .08, .32, .09), toon('#a9b0bc'), 0, -.15, .02); pa.push([p, q]); }
    Perso3D.alleger(r, jete);
    return { racine: r, haut: 1.3, coup() {}, detruire() { jete.forEach(x => x.dispose()); r.removeFromParent(); }, animer(ti, dt, e) { const k = Math.min(1, dt * 12), s = Math.sin(ti * 11); pa.forEach(([p, q], i) => { p.rotation.x += ((e.course ? s * (i % 3 ? .8 : -.8) : .25) - p.rotation.x) * k; q.rotation.x += ((e.course ? -.5 : -.5) - q.rotation.x) * k; }); c.rotation.x += ((e.alerte ? -.4 : e.frappe >= 0 ? -.2 : 0) - c.rotation.x) * k; c.rotation.z += ((e.mort ? 1.5 : 0) - c.rotation.z) * k; c.position.y += ((e.mort ? .25 : e.frappe >= 0 ? 1.05 : .72 + Math.sin(ti * 3) * .015) - c.position.y) * k; m.rotation.x = e.alerte || e.frappe >= 0 ? .7 : .1; t.rotation.y = Math.sin(ti * 1.3) * .2; } };
  };
  const TENUES = ['debardeur', 'blouson', 'capuche', 'armure', 'kimono', 'armure', 'manteau'];
  const looksZone = (z, type) => {
    const A = AMB[z], L = Perso3D.auHasard(); L.bug = L.yeux = A[3][0]; L.c1 = z === 5 ? '#f0ecf4' : u([A[0], '#4a3a40', '#5a5a62', A[3][1]]); L.c2 = z === 5 ? '#8a7bb0' : u(['#241c22', '#3a3038']); if (type !== 4) L.tenue = u([TENUES[z], 'blouson', 'debardeur']); L.accessoire = u(['aucun', 'casque', 'epaulieres', 'aucun']); return L;
  };
  const NOMS = ['Voyou', 'Drone', 'Molosse', 'Exo', 'Coupe-gorge', 'Tireur'];
  const creerE = (z, type) => {
    const L = looksZone(z, type); if (type === 1) return drone(L); if (type === 2) return chien(L);
    const p = type === 3 ? Perso3D.creer({ ...L, carrure: 2, tenue: 'armure', chrome: 'tout', visage: 'visiere', accessoire: 'epaulieres' }, { arme: 'briseur', taille: 1.18 }) : Perso3D.creer({ ...L, visage: u(['masque', 'visiere', 'aucun', 'bandeau']) }, { arme: ['lame', , , , 'fantome', 'traqueur'][type] });
    p.haut = type === 3 ? 2.25 : 1.95; return p;
  };
  const prendre = (cle, f) => pool[cle] || (pool[cle] = f());
  const vider = garder => { for (const k in pool) if (!garder(k)) { pool[k].detruire(); delete pool[k]; } };
  M.ennemi = (E, S) => {
    if (ennemi) ennemi.racine.visible = false; const z = E.boss ? Jeu.zone(E.etage) : Jeu.zone(E.etage);
    if (E.reflet) { vider(k => k !== 'reflet'); ennemi = prendre('reflet', () => { const p = Perso3D.creer(S.look, { arme: S.arch, rang: S.rang + 1, sombre: true }); p.haut = 2; return p; }); M.nomE = 'Ton reflet'; }
    else if (E.boss) { const b = Histoire.boss(E.etage), Q = Histoire.PERSONNAGES[b]; ennemi = prendre('p' + b, () => { const p = Perso3D.creer(Q.look, { arme: Q.arme, taille: Q.taille }); p.haut = 1.85 * Q.taille; return p; }); M.nomE = Q.boss || Q.nom; }
    else { vider(k => k[0] === 'p' || k.startsWith(z + '-') || k === 'reflet'); ennemi = prendre(z + '-' + E.type, () => creerE(z, E.type)); M.nomE = NOMS[E.type]; }
    if (!ennemi.racine.parent) sc.add(ennemi.racine); ennemi.racine.visible = true; ennemi.racine.position.set(0, 0, ZE - 7); ennemi.racine.rotation.set(0, 0, 0); if (ennemi.corps) ennemi.corps.rotation.x = 0; anim.eFrappe = -1; anim.eBlesse = 0;
    if (z !== zoneActu) decor(z);
  };
  M.heros = (look, opt) => { const r = heros && heros.racine.rotation.y; if (heros) heros.detruire(); if (pool.reflet) { pool.reflet.detruire(); if (ennemi === pool.reflet) ennemi = null; delete pool.reflet; } lookH = { ...Perso3D.LOOK, ...look }; optH = opt; heros = Perso3D.creer(lookH, opt); heros.racine.position.z = ZH; heros.racine.rotation.y = r === undefined ? Math.PI : r; sc.add(heros.racine); aura(); for (const m of colores) m.color.set(lookH.bug); };

  // ---- Effets ----
  const colores = []; let arcs = [], ondes = [], traits = [], colonne, grains, auraM, ombreH, ombreE, cible, dgs = [], idg = 0;
  const pts = { p: new Float32Array(240 * 3), v: new Float32Array(240 * 3), l: new Float32Array(240), c: new Float32Array(240 * 3), i: 0 };
  const eclater = (x, y, z, n, c, f = 3) => { const k = new T.Color(c); for (let q = 0; q < n; q++) { const i = pts.i++ % 240; pts.p.set([x, y, z], i * 3); pts.v.set([al(-f, f), al(-f * .3, f * 1.2), al(-f, f)], i * 3); pts.l[i] = al(.3, .8); pts.c.set([k.r, k.g, k.b], i * 3); } };
  const colorer = m => { colores.push(m); return m; };
  const effets = () => {
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(g('Ring', .85, 1.2, 28, 1, 0, 2.5), colorer(additif('#fff', 0))); m.visible = false; sc.add(m); arcs.push({ m, t: 0 }); }
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(g('Ring', .82, 1, 48), colorer(additif('#fff', 0))); m.rotation.x = -Math.PI / 2; m.position.y = .03; m.visible = false; sc.add(m); ondes.push({ m, t: 0 }); }
    for (let i = 0; i < 5; i++) { const m = new T.Mesh(g('Box', .05, .05, 1), colorer(additif('#fff', 0))); m.visible = false; sc.add(m); traits.push({ m, t: 0 }); }
    colonne = new T.Mesh(g('Cylinder', .75, .9, 14, 24, 1, true), colorer(additif('#fff', 0))); colonne.position.set(0, 7, ZH); colonne.t = 0; sc.add(colonne);
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(pts.p, 3)); ge.setAttribute('color', new T.BufferAttribute(pts.c, 3)); pts.p.fill(-99);
    grains = new T.Points(ge, new T.PointsMaterial({ size: .075, vertexColors: true, transparent: true, depthWrite: false, fog: false })); grains.frustumCulled = false; sc.add(grains);
    const om = () => { const m = new T.Mesh(g('Circle', .5, 24), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .45, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .015; sc.add(m); return m; }; ombreH = om(); ombreE = om();
    cible = new T.Mesh(g('Torus', 1, .03, 6, 48), new T.MeshBasicMaterial({ color: '#ff3a2c', fog: false })); cible.visible = false; sc.add(cible);
    dgs = Array.from({ length: 18 }, () => { const e = D.createElement('span'); D.getElementById('chiffres').append(e); return e; });
  };
  const aura = () => {
    if (auraM) { auraM.removeFromParent(); auraM.material.dispose(); auraM.dispose(); }
    const f = { cendres: ['Box', .035, .035, .035], eclats: ['Tetrahedron', .05, 0], anneaux: ['Torus', .5, .008, 5, 32], petales: ['Sphere', .055, 8, 5] }[lookH.aura] || ['Box', .035, .035, .035];
    auraM = new T.InstancedMesh(g(...f), new T.MeshBasicMaterial({ color: lookH.bug, fog: false }), 22); auraM.frustumCulled = false; sc.add(auraM);
  };
  M.chiffre = (txt, cl, x = 0, y = 1.6, z = ZE) => { v3.set(x + al(-.45, .45), y + al(-.2, .3), z).project(cam); const e = dgs[idg++ % dgs.length]; e.textContent = txt; e.className = ''; void e.offsetWidth; e.className = 'on ' + cl; e.style.left = Math.max(12, Math.min(88, (v3.x + 1) * 50)) + '%'; e.style.top = Math.max(15, (1 - v3.y) * 50) + '%'; };
  const hautE = () => ennemi ? ennemi.haut || 1.9 : 1.9;
  M.coup = (src, crit) => {
    const y = hautE() * .6; anim.eBlesse = .16; eclater(0, y, ZE + .2, crit ? 16 : 6, crit ? '#ffffff' : lookH.bug, crit ? 4 : 2.6);
    if (src !== 'pouvoir') { anim.frappe = 0; heros.coup(); }
    if (optH.arme === 'traqueur' || optH.arme === 'pirate') { const q = traits.find(a => a.t <= 0) || traits[0]; q.t = .1; q.m.visible = true; q.m.position.set(.2, 1.35, (ZH + ZE) / 2); q.m.scale.set(optH.arme === 'pirate' ? 2.5 : 1, optH.arme === 'pirate' ? 2.5 : 1, ZH - ZE - 1); }
    else { const a = arcs.find(q => q.t <= 0) || arcs[0]; a.t = .2; a.m.visible = true; a.m.position.set(0, y + al(-.1, .2), ZE + .6); a.m.rotation.set(al(-.5, .2), al(-.4, .4), al(0, 6.3)); a.k = crit ? 1.35 : 1; }
    if (crit) tremble = Math.max(tremble, .07);
  };
  M.onde = (z, k = 1) => { const o = ondes.find(q => q.t <= 0) || ondes[0]; o.t = .6; o.k = k; o.m.visible = true; o.m.position.z = z; };
  M.pouvoir = graine => { anim.pouvoir = .3; tremble = .16; M.onde(ZE, graine ? 5 : 2.6); eclater(0, 1, ZE, 40, lookH.bug, 5); if (graine) { colonne.t = 1; M.onde(ZH, 7); } };
  M.niveau = grand => { colonne.t = grand ? 1.1 : .45; M.onde(ZH, grand ? 5 : 2); eclater(0, .3, ZH, grand ? 50 : 12, lookH.bug, grand ? 5 : 2.5); if (grand) tremble = .12; };
  M.mort = boss => { eclater(0, 1, ZE, boss ? 90 : 14, '#ff7a4a', boss ? 7 : 3); if (boss) { M.ralenti = .7; tremble = .3; M.onde(ZE, 6); } };
  M.esquive = () => { anim.esquive = .42; };
  M.parfaite = () => { M.ralenti = .3; M.onde(ZH, 2.2); };
  M.blesse = () => { anim.eFrappe = 0; ennemi && ennemi.coup(); anim.blesse = .22; tremble = .14; eclater(0, 1.2, ZH, 10, '#ff3a2c', 3); };
  M.raté = () => { anim.eFrappe = 0; ennemi && ennemi.coup(); };

  // ---- Vues ----
  M.vue = (n, qui) => { vue = n; parleur = null; for (const k in clone) clone[k].racine.visible = false;
    if (qui && Histoire.PERSONNAGES[qui]) { const Q = Histoire.PERSONNAGES[qui]; parleur = clone[qui] || (clone[qui] = Perso3D.creer(Q.look, { arme: Q.arme })); if (!parleur.racine.parent) sc.add(parleur.racine); parleur.racine.position.set(0, 0, ZE); parleur.racine.visible = true; }
    if (n === 'jeu') for (const k in clone) { clone[k].detruire(); delete clone[k]; } };
  M.zoneVue = z => { if (z !== zoneActu) decor(z); };
  M.tourner = d => { angle += d; };
  M.bas = (px, h = 0) => { bas = px; haut = h; };
  M.taille = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); };

  M.init = c => {
    R = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); sc = new T.Scene(); cam = new T.PerspectiveCamera(46, 1, .1, 90);
    hemi = new T.HemisphereLight('#fff', '#333', 1.7); dir = new T.DirectionalLight('#fff', 2.3); dir.position.set(3, 5, 5); sc.add(hemi, dir);
    sol = new T.Mesh(g('Plane', 14, 90), new T.MeshBasicMaterial({ color: '#fff' })); sol.rotation.x = -Math.PI / 2; sol.position.z = -28; sc.add(sol); fond = new T.Group(); fond.position.set(0, 0, -44); sc.add(fond);
    effets(); M.taille(); addEventListener('resize', M.taille);
  };
  const lissage = (o, x, y, z, k) => { o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.z += (z - o.z) * k; };

  // F : état du combat ; dt déjà ralenti ; reel : temps réel
  M.maj = (F, dt, reel) => {
    temps += dt; M.ralenti = Math.max(0, M.ralenti - reel); const jeu = vue === 'jeu' && F, E = jeu && F.E;
    const course = jeu && !F.mort && (E.arrive > 0 || E.pv <= 0);
    if (course) { const p = dt * (E.fuit ? 11 : 7); defile += p; for (const s of segs) { s.position.z += p; if (s.position.z > 14 + LONG / 2) s.position.z -= LONG * NB; } sol.material.map && (sol.material.map.offset.y = defile / 5); }
    for (const k of ['pouvoir', 'esquive', 'blesse', 'eBlesse']) anim[k] = Math.max(0, anim[k] - dt);
    for (const k of ['frappe', 'eFrappe']) if (anim[k] >= 0) { anim[k] += dt * (k === 'frappe' ? 4.5 : 3); if (anim[k] > 1) anim[k] = -1; }
    if (heros) {
      heros.racine.visible = !parleur; const but = vue === 'jeu' ? Math.PI : vue === 'dialogue' ? -.15 : angle; heros.racine.rotation.y += (but - heros.racine.rotation.y) * Math.min(1, reel * 9);
      const avance = jeu && anim.frappe >= 0 && optH.arme !== 'traqueur' && optH.arme !== 'pirate' ? Math.sin(anim.frappe * Math.PI) * 1.5 : 0;
      heros.racine.position.set(jeu ? Math.sin(Math.min(1, anim.esquive / .42) * Math.PI) * 1.05 : 0, 0, ZH - avance); ombreH.position.set(heros.racine.position.x, .015, heros.racine.position.z); ombreH.visible = heros.racine.visible;
      heros.animer(temps, dt, vue === 'jeu' ? { course, frappe: anim.frappe, pouvoir: anim.pouvoir, esquive: anim.esquive, blesse: anim.blesse, mort: F.mort > 0 } : { pose: vue === 'atelier' ? 'arme' : 'droit' });
    }
    ombreE.visible = !!parleur; if (parleur) ombreE.position.set(0, .015, ZE);
    if (parleur) parleur.animer(temps, dt, { pose: 'arme' });
    if (ennemi) {
      ennemi.racine.visible = !!jeu;
      if (jeu) {
        const mort = E.pv <= 0, p = ennemi.racine.position, but = mort ? p.z : E.arrive > 0 ? ZE - E.arrive * 9 : ZE + (anim.eFrappe >= 0 ? Math.sin(anim.eFrappe * Math.PI) * 1.4 : 0) - (anim.eBlesse > 0 ? .15 : 0);
        p.z = mort ? p.z + (course ? dt * 7 : 0) : p.z + (but - p.z) * Math.min(1, dt * 16); p.x = E.stun > 0 ? Math.sin(temps * 40) * .03 : 0; if (p.z > 5) ennemi.racine.visible = false;
        ennemi.racine.rotation.y += ((E.fuit ? Math.PI : 0) - ennemi.racine.rotation.y) * Math.min(1, dt * 10);
        ennemi.animer(temps, dt, { course: !mort && (E.arrive > 0 || E.fuit), frappe: anim.eFrappe, alerte: E.arme > 0 && !mort, blesse: anim.eBlesse, mort }); ombreE.position.set(p.x, .015, p.z); ombreE.visible = ennemi.racine.visible;
      }
    }
    cible.visible = !!(E && E.arme > 0 && E.pv > 0 && Jeu.manuel(F)); if (cible.visible) { const q = Math.max(0, E.t) / .8; cible.position.set(0, hautE() * .6, ZE + .5); cible.scale.setScalar(.55 + q * 1.5); }

    for (const a of arcs) if (a.t > 0) { a.t -= dt; a.m.material.opacity = Math.max(0, a.t / .2); a.m.scale.setScalar((1.25 - a.t * 2) * (a.k || 1)); a.m.rotation.z += dt * 9; if (a.t <= 0) a.m.visible = false; }
    for (const o of ondes) if (o.t > 0) { o.t -= dt; const q = 1 - o.t / .6; o.m.scale.setScalar(.3 + o.k * (1 - (1 - q) ** 3)); o.m.material.opacity = Math.max(0, 1 - q) * .9; if (o.t <= 0) o.m.visible = false; }
    for (const a of traits) if (a.t > 0) { a.t -= dt; a.m.material.opacity = Math.max(0, a.t / .1); if (a.t <= 0) a.m.visible = false; }
    colonne.t = Math.max(0, colonne.t - reel); colonne.material.opacity = Math.min(.6, colonne.t * .75); colonne.visible = colonne.t > 0; colonne.scale.x = colonne.scale.z = .5 + colonne.t * .7;
    for (let i = 0; i < 240; i++) if (pts.l[i] > 0) { pts.l[i] -= dt; const j = i * 3; pts.v[j + 1] -= dt * 9; for (let q = 0; q < 3; q++) pts.p[j + q] += pts.v[j + q] * dt; if (pts.p[j + 1] < .03) { pts.p[j + 1] = .03; pts.v[j + 1] *= -.4; } if (pts.l[i] <= 0) pts.p[j + 1] = -99; }
    grains.geometry.attributes.position.needsUpdate = grains.geometry.attributes.color.needsUpdate = true;
    if (auraM && heros) {
      const an = lookH.aura === 'anneaux', n = vue === 'atelier' ? (an ? 4 : 18) : Math.min(22, (an ? 1 : 3) + optH.rang * (an ? 1 : 3) + (jeu && F.crise > 0 ? 9 : 0)), h = heros.racine.position, o = new T.Object3D();
      auraM.count = n; auraM.visible = (vue === 'jeu' || vue === 'atelier') && n > 0; for (let i = 0; i < n; i++) { const q = (temps * (.35 + i % 5 * .07) + i * .37) % 1, a = i * 2.4 + temps * .6; if (an) { o.position.set(h.x, q * 2.1, h.z); o.rotation.set(1.57, 0, 0); o.scale.setScalar(.6 + Math.sin(q * 3.14) * .5); } else { const r = .38 + (i % 4) * .09; o.position.set(h.x + Math.sin(a) * r, q * 2.3, h.z + Math.cos(a) * r); o.rotation.set(a, a * 1.3 + temps, 0); o.scale.set(1, lookH.aura === 'petales' ? .35 : 1, 1).multiplyScalar(Math.sin(q * 3.14) * (i % 3 ? 1 : 1.6)); } o.updateMatrix(); auraM.setMatrixAt(i, o.matrix); } auraM.instanceMatrix.needsUpdate = true;
    }
    // Caméra : la zone libre au-dessus du panneau reste centrée sur l'action
    const libre = Math.max(.3, (H - bas - haut) / H), recul = Math.max(1, .62 / (W / (H * libre)) * .8), k = Math.min(1, reel * 4.5), duel = jeu && Jeu.manuel(F);
    const tE = (parleur ? 1 : 1) * 1.55;
    if (vue === 'jeu') { const l = duel ? .88 : 1, c = Math.sin(temps * .4) * .12; lissage(cp, (2.35 + c) * l, 2.15 * l, ZH + (duel ? 3.1 : 3.4) * recul, k); lissage(ct, -.2, 1.12 + (duel ? .12 : 0), -.7, k); }
    else if (vue === 'dialogue') { const z = parleur ? ZE : ZH; lissage(cp, parleur ? .45 : -.4, tE + .08, z + 1.75, k * 1.6); lissage(ct, 0, tE - .04, z, k * 1.6); }
    else if (vue === 'visage') { lissage(cp, 0, 1.68, ZH + 1.25, k); lissage(ct, 0, 1.6, ZH, k); }
    else if (vue === 'atelier') { lissage(cp, 0, 1.25, ZH + 3.15 * Math.max(1, recul * .8), k); lissage(ct, 0, 1, ZH, k); }
    else { lissage(cp, -1.1, .55, ZH + 2.9, k); lissage(ct, .1, 1.35, ZH - 1, k); }
    cam.position.copy(cp); if (tremble > 0) { tremble = Math.max(0, tremble - reel * .7); if (!M.doux) { cam.position.x += al(-1, 1) * tremble * .5; cam.position.y += al(-1, 1) * tremble * .5; } }
    cam.lookAt(ct); cam.aspect = W / H; cam.fov = 2 * Math.atan(Math.tan(23 * Math.PI / 180) / libre) * 180 / Math.PI; cam.setViewOffset(W, H, 0, (bas - haut) / 2, W, H); cam.updateProjectionMatrix();
    R.render(sc, cam); M.info = R.info.render;
  };
  return M;
})();
