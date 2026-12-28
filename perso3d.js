// Personnages 3D : construction paramétrique (apparence) et animation procédurale.
const Perso3D = (() => {
  const T = THREE, geo = {}, mats = {};
  const LOOK = { carrure: 1, taille: 1, peau: '#c98f6b', cheveux: 'herisse', cCheveux: '#1c1a22', yeux: '#7dffd0', visage: 'aucun', marque: 'aucune', tenue: 'blouson', c1: '#c23b22', c2: '#241c22', chrome: 'aucun', accessoire: 'aucun', aura: 'cendres', bug: '#7dffd0' };
  const OPTIONS = {
    carrure: ['Carrure', [[0, 'Fine'], [1, 'Moyenne'], [2, 'Massive']]],
    taille: ['Taille', [[0, 'Petite'], [1, 'Moyenne'], [2, 'Grande']]],
    visage: ['Équipement du visage', [['aucun', 'Rien'], ['visiere', 'Visière'], ['lunettes', 'Lunettes'], ['masque', 'Masque'], ['oeil', 'Œil optique'], ['bandeau', 'Bandeau']]],
    marque: ['Marques', [['aucune', 'Aucune'], ['cicatrice', 'Cicatrice'], ['circuit', 'Circuits'], ['larmes', 'Larmes'], ['peinture', 'Peinture'], ['cernes', 'Cernes']]],
    cheveux: ['Coiffure', [['herisse', 'Hérissés'], ['court', 'Courts'], ['meche', 'Mèche'], ['carre', 'Carré'], ['long', 'Longs'], ['queue', 'Queue haute'], ['chignon', 'Chignon'], ['tresses', 'Tresses'], ['crete', 'Crête'], ['afro', 'Afro'], ['rase', 'Rasés'], ['chauve', 'Chauve']]],
    tenue: ['Tenue', [['blouson', 'Blouson'], ['manteau', 'Long manteau'], ['capuche', 'Capuche'], ['kimono', 'Kimono'], ['armure', 'Armure'], ['debardeur', 'Débardeur']]],
    chrome: ['Chrome visible', [['aucun', 'Aucun'], ['mains', 'Mains'], ['bras', 'Bras'], ['jambes', 'Jambes'], ['tout', 'Tout']]],
    accessoire: ['Accessoire', [['aucun', 'Aucun'], ['casque', 'Casque audio'], ['echarpe', 'Écharpe'], ['oreilles', 'Oreilles'], ['cornes', 'Cornes'], ['epaulieres', 'Épaulières'], ['halo', 'Halo']]],
    aura: ['Forme de l’aura', [['cendres', 'Cendres'], ['eclats', 'Éclats'], ['anneaux', 'Anneaux'], ['petales', 'Pétales']]],
  };
  const COULEURS = {
    peau: ['Peau', ['#f6d9c6', '#e8b896', '#c98f6b', '#a06a48', '#7a4a30', '#4e2f22', '#b9c4cf', '#8a6fa8']],
    cCheveux: ['Couleur des cheveux', ['#1c1a22', '#5a3220', '#c98a3a', '#f0e6d2', '#e2402e', '#ff7fb0', '#6a5bd8', '#2fa7a0']],
    yeux: ['Yeux', ['#7dffd0', '#58c4ff', '#ffd24a', '#ff5a3c', '#ff5fae', '#b48cff', '#ffffff', '#8adf4a']],
    c1: ['Couleur principale', ['#c23b22', '#e8b04a', '#23655e', '#2a4f8a', '#6b2d6e', '#e9e2d6', '#4a4f57', '#1d1a20']],
    c2: ['Couleur secondaire', ['#241c22', '#e9e2d6', '#8c2f24', '#1f4a46', '#c99a3e', '#5a5f6a', '#3a2a5a', '#d96a8a']],
    bug: ['Lumière de la graine', ['#7dffd0', '#58c4ff', '#ffd24a', '#ff5a3c', '#ff5fae', '#b48cff', '#ffffff', '#b4ff4a']],
  };

  const g = (type, ...a) => geo[type + a] || (geo[type + a] = new T[type + 'Geometry'](...a));
  const degrade = new T.DataTexture(new Uint8Array([95, 170, 255]), 3, 1, T.RedFormat); degrade.minFilter = degrade.magFilter = T.NearestFilter; degrade.needsUpdate = true;
  const toon = (c, dbl) => mats['t' + c + !!dbl] || (mats['t' + c + !!dbl] = new T.MeshToonMaterial({ color: c, gradientMap: degrade, side: dbl ? T.DoubleSide : T.FrontSide }));
  const glow = c => mats['g' + c] || (mats['g' + c] = new T.MeshBasicMaterial({ color: c }));
  const trait = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*.0022*clamp(-p.z,2.,7.);gl_Position=projectionMatrix*p;}', fragmentShader: 'void main(){gl_FragColor=vec4(.05,.025,.04,1.);}' });

  const piece = (parent, ge, mat, x = 0, y = 0, z = 0, s, r) => {
    const m = new T.Mesh(ge, mat); m.position.set(x, y, z); if (s) m.scale.set(...s); if (r) m.rotation.set(...r);
    if (mat.type === 'MeshToonMaterial' && mat.side === T.FrontSide) m.add(new T.Mesh(ge, trait));
    parent.add(m); return m;
  };
  const pivot = (p, x, y, z) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };

  const visage = L => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.lineCap = 'round'; const mir = f => { f(); x.save(); x.translate(256, 0); x.scale(-1, 1); f(); x.restore(); };
    if (L.marque === 'peinture') { x.fillStyle = L.c1; x.fillRect(18, 118, 220, 26); }
    if (L.marque === 'cernes') mir(() => { x.fillStyle = 'rgba(60,15,40,.4)'; x.beginPath(); x.ellipse(82, 142, 25, 12, 0, 0, 7); x.fill(); });
    mir(() => {
      x.fillStyle = '#fff8f0'; x.beginPath(); x.moveTo(54, 124); x.quadraticCurveTo(80, 94, 110, 126); x.quadraticCurveTo(84, 150, 54, 124); x.fill();
      x.fillStyle = L.yeux; x.beginPath(); x.ellipse(85, 122, 13, 16, 0, 0, 7); x.fill();
      x.fillStyle = '#120810'; x.beginPath(); x.ellipse(86, 122, 5, 9, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(80, 114, 4, 0, 7); x.fill();
      x.strokeStyle = '#1a0c12'; x.lineWidth = 8; x.beginPath(); x.moveTo(48, 122); x.quadraticCurveTo(80, 90, 113, 126); x.stroke();
      x.strokeStyle = L.cheveux === 'chauve' ? '#2a1a1c' : L.cCheveux; x.lineWidth = 9; x.beginPath(); x.moveTo(50, 90); x.lineTo(106, 100); x.stroke();
    });
    x.strokeStyle = 'rgba(50,15,20,.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 150); x.lineTo(133, 166); x.lineTo(125, 168); x.stroke();
    x.strokeStyle = '#4a1a1e'; x.lineWidth = 6; x.beginPath(); x.moveTo(108, 197); x.quadraticCurveTo(130, 202, 150, 193); x.stroke();
    if (L.marque === 'cicatrice') { x.strokeStyle = '#8c2f33'; x.lineWidth = 6; x.beginPath(); x.moveTo(152, 82); x.lineTo(190, 176); x.stroke(); }
    if (L.marque === 'circuit') mir(() => { x.strokeStyle = L.bug; x.lineWidth = 5; x.beginPath(); x.moveTo(28, 148); x.lineTo(60, 164); x.lineTo(60, 192); x.lineTo(84, 214); x.stroke(); x.fillStyle = L.bug; x.fillRect(78, 208, 12, 12); });
    if (L.marque === 'larmes') mir(() => { x.fillStyle = L.bug; x.beginPath(); x.moveTo(76, 146); x.lineTo(94, 146); x.lineTo(86, 214); x.fill(); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  };

  const coiffure = (h, L) => {
    const m = toon(L.cCheveux), k = L.cheveux, P = Math.PI, s = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => piece(h, g('Sphere', 1, 14, 10), m, x, y, z, [sx, sy, sz], [rx, ry, rz]);
    const pic = (x, y, z, r, l, rx, rz) => piece(h, g('Cone', 1, 1, 6), m, x, y, z, [r, l, r * .75], [rx, 0, rz]);
    if (k === 'chauve') return;
    const cale = (e, th) => piece(h, g('Sphere', 1, 20, 14, 0, 2 * P, 0, th), m, 0, .012, -.012, [.158 * e, .178 * e, .165 * e], [-.32, 0, 0]);
    if (k === 'rase') return cale(1.05, 1.5);
    if (k === 'crete') { cale(1.05, 1.45); for (let i = 0; i < 7; i++) { const a = 1.05 - i * .42; pic(0, .02 + Math.cos(a) * .2, Math.sin(a) * .19, .036, .17, a, 0); } return; }
    if (k === 'afro') { s(0, .07, -.04, .235, .215, .215); return; }
    cale(1.09, 1.52); // calotte, puis volume arrière
    s(0, -.005, -.062, .158, .155, .125);
    const frange = (n, l, dec = 0) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.9; pic(Math.sin(a) * .142, .098 - Math.abs(a) * .012, Math.cos(a) * .135, .04, l, P - .22, -a * .35 + dec); } };
    if (k === 'herisse') { frange(6, .1); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .35 + (i % 4) * .28; pic(Math.sin(a) * Math.sin(r) * .17, .05 + Math.cos(r) * .175, Math.cos(a) * Math.sin(r) * .16 - .03, .052, .17, Math.cos(a) * r - .25, -Math.sin(a) * r); } }
    if (k === 'court') { frange(7, .065); s(.12, .02, .02, .04, .075, .06); s(-.12, .02, .02, .04, .075, .06); }
    if (k === 'meche') { s(-.05, .13, .09, .13, .05, .085, .4, 0, .3); pic(.09, .07, .13, .06, .2, P - .15, .5); pic(.13, .02, .1, .045, .2, P, .2); pic(.02, .1, .145, .05, .13, P - .2, .5); }
    if (k === 'carre') { frange(7, .085); for (const d of [-1, 1]) s(d * .135, -.055, -.005, .042, .135, .1); s(0, -.07, -.09, .15, .13, .075); }
    if (k === 'long') { frange(5, .09); for (const d of [-1, 1]) s(d * .135, -.12, .02, .036, .2, .06); s(0, -.23, -.12, .15, .31, .06); }
    if (k === 'queue') { frange(5, .09, .15); s(0, .17, -.12, .055, .055, .055); s(0, .04, -.24, .055, .2, .055, .35); s(0, -.16, -.28, .042, .17, .042, .05); }
    if (k === 'chignon') { frange(5, .06, .2); s(0, .19, -.09, .08, .075, .08); piece(h, g('Cylinder', .006, .006, .3, 6), glow(L.bug), 0, .2, -.09, null, [0, 0, 1.1]); }
    if (k === 'tresses') { frange(5, .07); for (const d of [-1, 1]) for (let i = 0; i < 7; i++) s(d * (.14 + i * .004), -.05 - i * .062, .015 + i * .006, .034 - i * .002, .04, .034); }
  };

  const armes = {
    lame: (m, L) => { piece(m, g('Cylinder', .016, .018, .2, 8), toon('#1c1720')); piece(m, g('Box', .1, .022, .05), toon(L.c2), 0, .11, 0); piece(m, g('Box', .012, .92, .05), toon('#d9dde6'), 0, .58, 0); piece(m, g('Box', .015, .92, .014), glow(L.bug), 0, .58, .03); },
    briseur: (m, L) => { piece(m, g('Cylinder', .022, .022, 1, 8), toon('#2a242c'), 0, .32, 0); piece(m, g('Box', .24, .26, .42), toon(L.c2), 0, .86, 0); piece(m, g('Box', .25, .05, .43), glow(L.bug), 0, .86, 0); piece(m, g('Cylinder', .1, .13, .08, 8), toon('#8c929c'), 0, .86, .25, null, [1.57, 0, 0]); },
    fantome: (m, L) => { piece(m, g('Cylinder', .016, .016, .14, 8), toon('#1c1720')); piece(m, g('Cone', .035, .42, 4), toon('#cfd5de'), 0, .29, 0, [1, 1, .35]); piece(m, g('Box', .008, .34, .008), glow(L.bug), .02, .26, 0); },
    traqueur: (m, L) => { piece(m, g('Box', .045, .16, .07), toon('#1c1720')); piece(m, g('Box', .06, .42, .1), toon('#6d737e'), 0, .2, .05); piece(m, g('Box', .064, .3, .02), glow(L.bug), 0, .22, .09); piece(m, g('Cylinder', .022, .022, .12, 8), toon('#1c1720'), 0, .46, .06); },
    pirate: (m, L) => { const n = pivot(m, .1, .5, .15); n.name = 'noyau'; piece(n, g('Icosahedron', .1, 0), glow(L.bug)); for (const r of [0, 1.2, 2.3]) piece(n, g('Torus', .17, .008, 6, 28), toon('#d9dde6'), 0, 0, 0, null, [r, r * 1.4, 0]); },
    dompteur: (m, L) => { piece(m, g('Cylinder', .02, .024, .2, 8), toon('#1c1720')); let p = m, y = .13; for (let i = 0; i < 9; i++) { p = pivot(p, 0, y, 0); p.name = 'maillon'; y = .115; piece(p, g('Cylinder', .014, .016, .1, 6), i % 2 ? glow(L.bug) : toon('#3a323c'), 0, .05, 0); } },
  };

  // Fusionne les pièces de chaque articulation par matière : 3 fois moins d'appels de dessin.
  const fusion = l => {
    const P = [], N = [], v = new T.Vector3(), nm = new T.Matrix3();
    for (const m of l) { m.updateMatrix(); nm.getNormalMatrix(m.matrix); const ge = m.geometry, p = ge.attributes.position, n = ge.attributes.normal, ix = ge.index, c = ix ? ix.count : p.count;
      for (let i = 0; i < c; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, j).applyMatrix4(m.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return o;
  };
  const alleger = (racine, jete) => {
    const groupes = []; racine.traverse(o => o.isGroup && groupes.push(o));
    for (const gr of groupes) {
      const par = new Map(), traits = [];
      for (const m of [...gr.children]) if (m.isMesh && !m.material.transparent) { (par.get(m.material) || par.set(m.material, []).get(m.material)).push(m); if (m.children.length) traits.push(m); gr.remove(m); }
      for (const [mat, l] of par) { const ge = fusion(l); jete.push(ge); gr.add(new T.Mesh(ge, mat)); }
      if (traits.length) { const ge = fusion(traits); jete.push(ge); gr.add(new T.Mesh(ge, trait)); }
    }
  };

  // Construit un personnage. opt : { arme, rang, taille, sombre }
  const creer = (look, opt = {}) => {
    const L = { ...LOOK, ...look }; if (opt.sombre) Object.assign(L, { peau: '#120c12', cCheveux: '#0a070b', c1: '#1c141c', c2: '#120c12', yeux: L.bug });
    const racine = new T.Group(), corps = pivot(racine, 0, 0, 0), b = [.88, 1, 1.2][L.carrure], jete = [];
    const peau = toon(L.peau), c1 = toon(L.c1), c2 = toon(L.c2), acier = toon('#a9b0bc'), lum = glow(L.bug);
    const chr = p => L.chrome === 'tout' || L.chrome === p;
    const hanche = pivot(corps, 0, .93, 0), buste = pivot(hanche, 0, .06, 0), R = opt.rang || 0;

    piece(hanche, g('Cylinder', .125, .14, .17, 12), c2, 0, 0, 0, [b, 1, .72]);
    piece(hanche, g('Cylinder', .132, .132, .045, 12), toon('#3a2a20'), 0, .075, 0, [b, 1, .74]);
    piece(hanche, g('Box', .05, .035, .02), lum, 0, .075, .1);
    const nu = L.tenue === 'debardeur';
    piece(buste, g('Cylinder', .185, .125, .44, 14), nu ? c1 : c2, 0, .24, 0, [b, 1, .66]);
    piece(buste, g('Sphere', .1, 12, 10), nu ? peau : c1, .165 * b, .43, 0, [1, .85, .9]); piece(buste, g('Sphere', .1, 12, 10), nu ? peau : c1, -.165 * b, .43, 0, [1, .85, .9]);
    piece(buste, g('Cylinder', .055, .065, .13, 10), peau, 0, .51, 0);

    const tete = pivot(buste, 0, .7, .015);
    piece(tete, g('Sphere', .15, 22, 18), peau, 0, .02, 0, [.95, 1.08, 1]); piece(tete, g('Sphere', .1, 16, 12), peau, 0, -.085, .032, [.98, .72, 1]);
    for (const d of [-1, 1]) piece(tete, g('Sphere', .03, 8, 8), peau, d * .145, -.01, -.01, [.5, 1.1, .8]);
    const tex = visage(L), mf = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); jete.push(tex, mf);
    const f = new T.Mesh(g('Sphere', .154, 20, 16, Math.PI / 2 - 1, 2, .92, 1.45), mf); f.position.set(0, .012, .004); f.scale.set(.95, 1.08, 1); f.renderOrder = 2; tete.add(f);
    coiffure(tete, L);

    const V = L.visage;
    if (V === 'visiere') piece(tete, g('Cylinder', .162, .158, .07, 20, 1, true, -1.25, 2.5), new T.MeshBasicMaterial({ color: L.bug, side: 2, transparent: true, opacity: .88 }), 0, .012, 0, [.98, 1, 1.02]);
    if (V === 'lunettes') for (const d of [-1, 1]) { piece(tete, g('Torus', .045, .008, 8, 20), acier, d * .058, .008, .146, null, [0, d * .3, 0]); piece(tete, g('Circle', .042, 16), new T.MeshBasicMaterial({ color: L.yeux, transparent: true, opacity: .45 }), d * .058, .008, .148, null, [0, d * .3, 0]); }
    if (V === 'masque') { piece(tete, g('Sphere', .12, 14, 10), c2, 0, -.085, .055, [1, .72, .92]); for (const d of [-1, 1]) piece(tete, g('Cylinder', .034, .034, .05, 10), lum, d * .075, -.1, .125, null, [1.3, 0, d * -.5]); }
    if (V === 'oeil') { piece(tete, g('Cylinder', .042, .048, .045, 12), acier, .06, .01, .14, null, [1.57, 0, -.3]); piece(tete, g('Cylinder', .026, .026, .05, 12), glow('#ff4a3c'), .062, .01, .146, null, [1.57, 0, -.3]); }
    if (V === 'bandeau') { piece(tete, g('Cylinder', .157, .157, .045, 20, 1, true), toon(L.c1, true), 0, .075, 0, [.97, 1, 1.02]); piece(tete, g('Box', .07, .035, .012), acier, 0, .075, .158); }

    const A = L.accessoire;
    if (A === 'casque') { piece(tete, g('Torus', .172, .013, 8, 24, Math.PI), c2, 0, .02, 0); for (const d of [-1, 1]) { piece(tete, g('Cylinder', .055, .055, .045, 14), c1, d * .165, 0, 0, null, [0, 0, 1.57]); piece(tete, g('Torus', .04, .008, 6, 18), lum, d * .19, 0, 0, null, [0, 1.57, 0]); } }
    if (A === 'echarpe') { piece(buste, g('Torus', .1, .045, 8, 18), c1, 0, .5, .01, [1, 1, 1.3], [1.4, 0, 0]); piece(buste, g('Box', .1, .5, .025), c1, -.08, .27, -.17, null, [.25, 0, .1]); }
    if (A === 'oreilles') for (const d of [-1, 1]) { piece(tete, g('Cone', .055, .13, 4), toon(L.cCheveux), d * .095, .2, -.01, [1, 1, .6], [0, 0, -d * .3]); piece(tete, g('Cone', .03, .08, 4), lum, d * .093, .19, .018, [1, 1, .5], [0, 0, -d * .3]); }
    if (A === 'cornes') for (const d of [-1, 1]) { piece(tete, g('Cone', .035, .16, 8), acier, d * .1, .19, .05, null, [.35, 0, -d * .55]); piece(tete, g('Cone', .02, .13, 8), lum, d * .155, .29, .06, null, [.1, 0, d * .1]); }
    if (A === 'epaulieres') for (const d of [-1, 1]) { piece(buste, g('Sphere', .15, 12, 8, 0, 6.3, 0, 1.5), c2, d * .2 * b, .43, 0, [1, .8, 1], [0, 0, -d * .4]); piece(buste, g('Cone', .035, .16, 6), acier, d * .29 * b, .56, 0, null, [0, 0, -d * .6]); }
    const halo = pivot(tete, 0, .06, -.16); if (A === 'halo') { piece(halo, g('Torus', .24, .009, 8, 40), lum); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; piece(halo, g('Box', .012, .06, .01), lum, Math.sin(a) * .28, Math.cos(a) * .28, 0, null, [0, 0, -a]); } }

    // Tenues
    const Te = L.tenue, pan = (y, h, r1, r2, mat, o = .7) => piece(buste, g('Cylinder', r1, r2, h, 18, 1, true, o / 2, Math.PI * 2 - o), toon(mat, true), 0, y, 0, [b, 1, .74]);
    if (Te === 'blouson') { pan(.235, .42, .205, .16, L.c1); piece(buste, g('Torus', .095, .034, 8, 18, 4.9), c1, 0, .475, -.01, [1.1, 1, 1], [1.45, 0, -.88]); piece(buste, g('Box', .2, .02, .01), lum, 0, .33, -.145); piece(buste, g('Box', .12, .02, .01), lum, 0, .28, -.14); }
    if (Te === 'manteau') { pan(.235, .42, .208, .165, L.c1); pan(-.33, .74, .165, .29, L.c1, 1.1); piece(buste, g('Cylinder', .15, .1, .13, 16, 1, true, .6, 5.08), toon(L.c1, true), 0, .53, -.015); pan(-.69, .025, .291, .293, L.bug, 1.1); }
    if (Te === 'capuche') { pan(.235, .46, .205, .172, L.c1, .15); piece(tete, g('Sphere', .2, 20, 14, Math.PI / 2 + .95, Math.PI * 2 - 1.9, 0, 2.5), toon(L.c1, true), 0, .01, -.012, [.98, 1.1, 1.05]); for (const d of [-1, 1]) piece(buste, g('Cylinder', .006, .006, .15, 6), lum, d * .04, .38, .145); }
    if (Te === 'kimono') { pan(.235, .43, .205, .165, L.c1, .5); pan(-.22, .5, .165, .24, L.c1, .9); piece(hanche, g('Cylinder', .15, .15, .12, 14), c2, 0, .12, 0, [b, 1, .78]); piece(hanche, g('Torus', .152, .01, 6, 24), lum, 0, .12, 0, [b, .78, 1], [1.57, 0, 0]); }
    if (Te === 'armure') { piece(buste, g('Cylinder', .2, .15, .3, 6), c1, 0, .32, .012, [b, 1, .72], [0, .52, 0]); piece(buste, g('Octahedron', .045, 0), lum, 0, .35, .155); for (const d of [-1, 1]) { piece(buste, g('Box', .16, .09, .2), c1, d * .22 * b, .47, 0, null, [0, 0, -d * .3]); piece(hanche, g('Box', .1, .17, .05), c1, d * .08 * b, -.06, .085, null, [-.12, 0, d * .08]); } }
    if (nu) { piece(buste, g('Box', .05, .34, .02), c2, .075, .3, .122, null, [-.12, 0, -.1]); piece(buste, g('Box', .05, .34, .02), c2, -.075, .3, .122, null, [-.12, 0, .1]); }

    // Bras et jambes
    const bras = [], jambes = [], mains = [], large = Te === 'kimono' ? 1.7 : Te === 'manteau' || Te === 'capuche' ? 1.25 : 1.1;
    for (const d of [-1, 1]) { // d = 1 : côté gauche du personnage (+x), l'arme est à droite (-x)
      const ch = chr('bras'), e = pivot(buste, d * .215 * b, .42, 0), co = pivot(e, 0, -.27, 0), manche = ch ? acier : nu ? peau : c1;
      piece(e, g('Cylinder', .055, .045, .27, 10), manche, 0, -.135, 0, [ch || nu ? b : b * large, 1, ch || nu ? b : b * large]); piece(co, g('Sphere', .047, 10, 8), ch ? lum : manche, 0, 0, 0, [b, b, b]);
      piece(co, g('Cylinder', .045, .036, .23, 10), ch ? acier : nu ? peau : c1, 0, -.12, 0, [ch || nu ? b : b * large, 1, ch || nu ? b : b * large]);
      if (ch) piece(co, g('Box', .012, .16, .012), lum, d * .045 * b, -.12, 0);
      const ma = pivot(co, 0, -.27, 0), mm = ch || chr('mains') ? acier : peau;
      piece(ma, g('Box', .05, .085, .07), mm, 0, 0, 0); piece(ma, g('Box', .03, .06, .025), mm, -d * .03, .01, .035);
      bras.push([e, co]); mains.push(ma);
      const cj = chr('jambes'), j = pivot(hanche, d * .078 * b, -.05, 0), ge = pivot(j, 0, -.4, 0);
      piece(j, g('Cylinder', .078, .056, .4, 10), cj ? acier : c2, 0, -.2, 0, [b, 1, b]); piece(ge, g('Sphere', .056, 10, 8), cj ? lum : c2, 0, 0, .005, [b, b, b]);
      piece(ge, g('Cylinder', .054, .042, .36, 10), cj ? acier : c2, 0, -.18, 0, [b, 1, b]); if (cj) piece(ge, g('Box', .014, .26, .014), lum, 0, -.18, .055);
      piece(ge, g('Cylinder', .062, .058, .18, 10), c1, 0, -.3, 0, [b, 1, b]); piece(ge, g('Box', .095, .075, .21), toon('#1c1720'), 0, -.405, .035); piece(ge, g('Box', .1, .018, .215), lum, 0, -.435, .035);
      jambes.push([j, ge]);
    }
    const tient = pivot(mains[0], 0, -.01, .03); tient.rotation.x = 1.75; let second;
    if (opt.arme) { armes[opt.arme](tient, L); if (opt.arme === 'fantome') { second = pivot(mains[1], 0, -.01, .03); second.rotation.x = 1.75; armes.fantome(second, L); } }

    // La graine : veines puis ronces, visibles selon le rang
    for (const d of [-1, 1]) {
      if (R >= 1) { piece(buste, g('Box', .01, .15, .01), lum, d * .05, .53, .055, null, [0, 0, d * .4]); piece(mains[d < 0 ? 0 : 1], g('Box', .056, .01, .076), lum, 0, .02, 0); }
      const ronce = (n, x, y, a) => { let p = pivot(buste, d * x, y, -.12); p.rotation.set(-.5, d * .5, d * -a); for (let i = 0; i < n; i++) { piece(p, g('Cylinder', .016, .024, .16, 6), toon('#1d2b26'), 0, .08, 0); piece(p, g('Cone', .013, .07, 4), lum, d * .03, .08, 0, null, [0, 0, -d * 1.1]); p = pivot(p, 0, .15, 0); p.rotation.set(.25, 0, d * -.28); } piece(p, g('Cone', .03, .16, 5), lum, 0, .07, 0); };
      if (R >= 2) ronce(3, .07, .36, .55); if (R >= 3) ronce(4, .1, .22, 1.15); if (R >= 4) ronce(5, .05, .44, .15);
      if (R >= 5) for (let i = 0; i < 3; i++) piece(tete, g('Cone', .016, .15 + i * .04, 5), lum, d * (.04 + i * .045), .23 - i * .012, 0, null, [0, 0, -d * (.1 + i * .22)]);
    }
    if (R >= 6) { const gr = pivot(buste, 0, .5, -.35); gr.name = 'soleil'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; piece(gr, g('Cone', .035, .5, 4), lum, Math.sin(a) * .75, Math.cos(a) * .75, 0, [1, 1, .3], [0, 0, -a]); } piece(gr, g('Torus', .5, .012, 6, 48), lum); }

    racine.scale.setScalar([.93, 1, 1.07][L.taille] * (opt.taille || 1));
    alleger(racine, jete); racine.traverse(o => { o.frustumCulled = false; });
    const noyau = tient.getObjectByName('noyau'), maillons = []; tient.traverse(o => o.name === 'maillon' && maillons.push(o));
    const soleil = buste.getObjectByName('soleil'), v = {}; let cote = 0;
    const vers = (o, ax, val, k) => { o.rotation[ax] += (val - o.rotation[ax]) * k; };

    // etat : { course, frappe 0..1 ou <0, esquive 0..1, blesse 0..1, mort, alerte, pouvoir }
    const animer = (t, dt, e = {}) => {
      const k = Math.min(1, dt * 14), c = Math.sin(t * 10), r = Math.sin(t * 2), combat = !!opt.arme && !e.pose;
      let P = { hy: 0, bx: combat ? .12 : 0, by: combat ? -.25 : 0, tx: 0, g: [combat ? -.7 : .05, combat ? -.9 : -.15, .12], d: [combat ? -.55 : .05, combat ? -.8 : -.15, -.12], jg: [combat ? -.35 : .02, combat ? .35 : 0], jd: [combat ? .3 : -.02, combat ? .35 : 0], hy0: combat ? -.05 : 0 };
      if (e.course) P = { ...P, bx: .32, by: c * .12, g: [c * .9, -1.3, .1], d: [-c * .9, -1.3, -.1], jg: [-c * .95, .55 + c * .45], jd: [c * .95, .55 - c * .45], hy0: Math.abs(c) * .05 - .04 };
      if (e.alerte) P = { ...P, bx: -.18, by: -.6, d: [-2.7, -.7, -.4], g: [-1, -1, .3] };
      if (e.frappe >= 0) {
        const a = e.frappe, s = Math.sin(Math.min(1, a * 1.5) * Math.PI / 2), tir = opt.arme === 'traqueur' || opt.arme === 'pirate';
        if (tir) P = { ...P, by: -.35, bx: 0, d: [-1.55 - (1 - a) * .4, -.05, 0], g: opt.arme === 'pirate' ? [-1.2, -.5, .2] : [-1.35, -.5, -.35] };
        else if (cote) P = { ...P, by: .85 - 1.7 * s, bx: .2, d: [-1.5, -.3, .9 - 1.8 * s], g: [-.9 + s * .6, -1, .5], jg: [-.7, .7], jd: [.55, .2] };
        else P = { ...P, by: -.6 + 1.1 * s, bx: -.1 + .5 * s, d: [-2.9 + 2.4 * s, -.5 + .4 * s, -.1], g: [-.4 - s, -.9, .3], jg: [.35, .3], jd: [-.7, .75] };
        if (opt.arme === 'fantome') P.g = cote ? [-2.6 + 2 * s, -.4, .1] : [-1.4, -.3, -.8 + 1.5 * s];
      }
      if (e.pouvoir > 0) P = { ...P, bx: -.2, g: [-2.5, -.4, .7], d: [-2.5, -.4, -.7], hy0: .12 };
      if (e.esquive > 0) P = { ...P, bx: .6, by: .6, jg: [-1, 1.3], jd: [.4, 1], hy0: -.24 };
      if (e.blesse > 0) P = { ...P, bx: -.45, tx: -.35 };
      if (e.pose) P = { ...P, g: [.04 + r * .02, -.18, .13], d: e.pose === 'arme' ? [-.1, -.3, -.42] : [.04 - r * .02, -.18, -.13] };
      const kf = e.frappe >= 0 ? Math.min(1, dt * 30) : k;
      hanche.position.y += (.93 + P.hy0 + r * .006 - hanche.position.y) * k; vers(buste, 'x', P.bx + r * .015, kf); vers(buste, 'y', P.by, kf); vers(tete, 'y', -P.by * .7 + (e.pose ? Math.sin(t * .6) * .12 : 0), kf); vers(tete, 'x', P.tx - P.bx * .5, kf);
      vers(tient, 'x', e.pose ? 2.75 : 1.75, k); if (second) vers(second, 'x', e.pose ? 2.75 : 1.75, k);
      const m = (o, q) => { vers(o[0], 'x', q[0], kf); vers(o[1], 'x', q[1], kf); if (q.length > 2) vers(o[0], 'z', q[2], kf); };
      m(bras[1], P.g); m(bras[0], P.d); m(jambes[1], P.jg); m(jambes[0], P.jd);
      corps.rotation.x += ((e.mort ? -1.45 : 0) - corps.rotation.x) * Math.min(1, dt * 7); corps.position.y = e.mort ? Math.max(0, -corps.rotation.x * .09) : 0;
      if (noyau) { noyau.rotation.y = t * 2; noyau.rotation.x = t; noyau.position.y = .5 + Math.sin(t * 3) * .04; }
      maillons.forEach((o, i) => { o.rotation.x = e.frappe >= 0 ? -.1 : .33 + Math.sin(t * 4 - i * .6) * .12; });
      halo.rotation.z = t * .4; if (soleil) soleil.rotation.z = t * .15;
    };
    return { racine, corps, tete, buste, look: L, animer, coup: () => { cote ^= 1; }, detruire: () => { racine.removeFromParent(); jete.forEach(x => x.dispose()); } };
  };
  const auHasard = () => { const L = { ...LOOK }, u = l => l[Math.floor(Math.random() * l.length)]; for (const k in OPTIONS) L[k] = u(OPTIONS[k][1])[0]; for (const k in COULEURS) L[k] = u(COULEURS[k][1]); return L; };
  return { LOOK, OPTIONS, COULEURS, creer, auHasard, g, toon, glow, piece, pivot, alleger };
})();
