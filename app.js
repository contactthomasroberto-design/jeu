// Interface, son, sauvegarde et boucle de jeu.
{
  const $ = i => document.getElementById(i), CLE = 'sans-plafond-2', J = Jeu, H = Histoire, P3 = Perso3D, body = document.body;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const SUF = ['', ' k', ' M', ' Md', ' Bn', ' Bd', ' Tn', ' Td'];
  const fmt = n => { n = Math.floor(n); if (n < 1000) return String(n); if (n < 1e4) return n.toLocaleString('fr-FR'); const i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3)), v = n / 1000 ** i; if (v >= 1000) return n.toExponential(1).replace('.', ',').replace('e+', 'e'); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0)).replace('.', ',') + SUF[i]; };
  const pct = x => Math.round(x * 100) + ' %';
  let S, F, mode = 'titre', onglet = 'tour', avertir = '', dial = null, maintien = false, tMaintien = 0, tNiv = 0, tSauve = 0, tPan = 0, prochain = 0, atelTab = 'arch', brouillon, appui = false, supprimer = false;

  // ---- Son (synthèse, démarre au premier toucher) ----
  let ac, sortie, tick = 0;
  const son = (f, d, type = 'square', v = .06, f2 = f, q = 0) => { if (!S.son || !ac || ac.state !== 'running') return; const t = ac.currentTime + q, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(sortie); o.start(t); o.stop(t + d + .02); };
  const reveiller = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = ac.createGain(); sortie.gain.value = .7; sortie.connect(ac.destination); } if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } };
  const vibre = m => { try { if (S.son && navigator.vibrate) navigator.vibrate(m); } catch (e) {} };

  // ---- Sauvegarde ----
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch (e) { return null; } };
  const sauver = () => { if (!S || !S.cree) return; S.vu = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
  const heros = () => { M.heros(S.look, { arme: S.arch, rang: S.rang }); document.documentElement.style.setProperty('--bug', S.look.bug); };
  const M = Monde;

  // ---- Annonces ----
  const annoncer = (t, cl = '') => { $('annonce').innerHTML = `<b class="${cl}">${esc(t)}</b>`; };
  const modale = (html, cl = '') => { $('modale').className = cl; $('modale').innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; $('modale').hidden = false; };

  // ---- Événements du combat ----
  let dernE = null;
  const emit = (n, d) => {
    if (n === 'coup') { M.coup(d.src, d.crit); M.chiffre(fmt(d.d), d.crit ? 'crit' : d.src === 'pouvoir' || d.src === 'contre' ? 'pouvoir' : '');
      if (J.manuel(F) || onglet === 'tour') d.crit ? son(220, .1, 'square', .05, 90) : son(150, .05, 'triangle', .07, 70); }
    if (n === 'mort') { M.mort(d.boss); if (onglet === 'tour') M.chiffre('+' + fmt(d.cr), 'cr', .5, 1); }
    if (n === 'niveau') niveau(d);
    if (n === 'alerte' && J.manuel(F)) { son(740, .09, 'square', .05); vibre(18); }
    if (n === 'esquive') { M.esquive(); son(300, .13, 'sine', .08, 700); }
    if (n === 'parfaite') { M.parfaite(); annoncer('Esquive parfaite', 'p'); son(880, .25, 'sine', .1, 1760); vibre(30); }
    if (n === 'blesse') { M.blesse(); M.chiffre('-' + fmt(d.d), 'mal', 0, 1.7, 1.2); if (J.manuel(F)) { son(110, .2, 'sawtooth', .08, 45); vibre(50); } }
    if (n === 'pouvoir') { M.pouvoir(d.graine); if (J.manuel(F)) annoncer(d.nom, 'p'); if (J.manuel(F) || onglet === 'tour') son(90, .4, 'sawtooth', .07, 480); }
    if (n === 'crise') { annoncer('Elle prend la main', 'p'); son(60, 1, 'sawtooth', .07, 130); }
    if (n === 'chute') { annoncer(d.cause === 'temps' ? 'Trop tard' : 'À terre', 'r'); son(200, .7, 'sawtooth', .08, 40); }
    if (n === 'etage') annoncer('Étage ' + S.etage);
    if (n === 'bossPret') { const b = H.PERSONNAGES[H.boss(S.etage + 1)]; annoncer(b.boss || b.nom, 'r'); son(70, .8, 'sawtooth', .08, 50); }
    if (n === 'cle') { annoncer('Nouvelle voie disponible', 'p'); }
    if (n === 'boss') { annoncer('Vaincu'); son(130, .5, 'triangle', .12, 520); const c = H.trouver(S, 'apres', d.etage); prochain = setTimeout(() => { M.zoneVue(J.zone(S.etage)); if (c) lireChapitre(c); }, 1900); sauver(); }
    if (n === 'eveil') eveil(d.rang);
  };
  const JALONS = [10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750];
  const niveau = d => {
    const g = d.niv - d.avant, jal = JALONS.findLast(j => d.avant < j && d.niv >= j) || (Math.floor(d.niv / 1000) > Math.floor(d.avant / 1000) ? Math.floor(d.niv / 1000) * 1000 : 0);
    M.chiffre('+' + fmt(g) + ' niv', 'niv', 0, 2, 1.2);
    if (jal) { M.niveau(true); annoncer('Niveau ' + fmt(jal)); [523, 659, 784, 1047].forEach((f, i) => son(f, .28, 'triangle', .1, f, i * .07)); vibre([20, 30, 60]); }
    else if (performance.now() - tNiv > 700) { tNiv = performance.now(); M.niveau(false); tick = (tick + 1) % 8; if (onglet === 'tour') son(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][tick] / 12), .16, 'triangle', .07); }
  };
  const eveil = r => {
    heros(); M.niveau(true); M.ralenti = 1; sauver(); [196, 262, 330, 392, 523, 784].forEach((f, i) => son(f, .9, 'triangle', .09, f, i * .11)); vibre([40, 40, 40, 40, 160]);
    const [, nom, txt] = J.RANGS[r], p = r <= 3 ? J.pouvoirs(S)[r] : null;
    setTimeout(() => modale(`<small>Le reflet est tombé. C’est toi qui te relèves.</small><div class="geant">${esc(nom)}</div><p><b>Puissance ×3.</b> ${esc(txt)}</p>${p ? `<p>Pouvoir débloqué : <b class="mut">${esc(p.nom)}</b></p>` : ''}<button class="gros bug" data-a="finEveil">Se relever</button>`, 'eveil'), 900);
  };

  // ---- Dialogues ----
  const lireChapitre = (c, fin, relire) => { dial = { c, i: 0, fin, n: 0, relire }; mode = 'dialogue'; ecran(); ligne(); };
  const ligne = () => {
    const [qui, txt] = dial.c.lignes[dial.i], p = H.PERSONNAGES[qui]; dial.txt = txt.replace('{nom}', S.nom || 'Livreur'); dial.n = 0; dial.qui = qui; M.vue('dialogue', p ? qui : '');
    $('dialogue').innerHTML = `<h3>${esc(dial.c.titre)}</h3><button data-a="passer">Passer</button><div class="bulle ${qui}"><h2>${esc(p ? p.nom : qui === 'voix' ? 'La Voix' : S.nom || 'Toi')}</h2><p id="texte"></p><small>Touche l’écran pour continuer</small></div>`;
    M.bas($('dialogue').querySelector('.bulle').offsetHeight * .8); if (qui === 'voix') son(98, .7, 'sine', .1, 147);
  };
  const avancer = () => { if (dial.n < dial.txt.length) { dial.n = dial.txt.length; $('texte').textContent = dial.txt; return; } if (++dial.i < dial.c.lignes.length) ligne(); else finDialogue(); };
  const finDialogue = () => { const d = dial; dial = null; if (!S.lus.includes(d.c.id)) S.lus.push(d.c.id); mode = 'jeu'; dernE = null; ecran(); sauver(); d.fin && d.fin(); };

  // ---- Écrans ----
  const ecran = () => {
    const duel = mode === 'jeu' && J.manuel(F); body.classList.toggle('duel', duel);
    $('titre').hidden = mode !== 'titre'; $('haut').hidden = $('bas').hidden = $('annonce').hidden = mode !== 'jeu'; $('atelier').hidden = mode !== 'atelier'; $('dialogue').hidden = mode !== 'dialogue';
    $('panneau').hidden = duel || onglet === 'tour'; $('nav').hidden = duel; if (mode !== 'jeu') $('annonce').innerHTML = '';
    if (mode === 'jeu') { M.vue('jeu'); construire(); peindre(true); } mesurer();
  };
  const mesurer = () => { if (mode === 'jeu') M.bas($('bas').offsetHeight, $('haut').offsetHeight * .75); if (mode === 'atelier') M.bas($('atelier').offsetHeight); if (mode === 'titre') M.bas(0); };

  let sigDock = '';
  const construire = () => { // structure du haut, du dock et de la navigation
    $('haut').innerHTML = `<div class="niv hors"><span id="hNiv"></span><small id="hRang"></small></div><div class="id hors"><span>${esc(S.nom)}</span><small id="hPuis"></small></div><div class="sous hors"><div class="cr" id="hCr"></div><div class="sv" id="hSv"></div></div><div class="barre xp hors"><i id="hXp"></i></div><div class="lieu"><span id="hLieu"></span><span id="hProg"></span></div><div class="ennemi"><span class="nomE" id="hNomE"></span><div class="barre"><i id="hPvE"></i></div></div>`;
    $('nav').innerHTML = [['tour', 'Tour'], ['corps', 'Corps'], ['maille', 'Maille'], ['voies', 'Voies'], ['moi', 'Moi']].map(([k, n]) => `<button data-a="onglet" data-v="${k}" class="${onglet === k ? 'on' : ''}" ${onglet === k ? 'aria-current="page"' : ''}>${n}</button>`).join(''); sigDock = '';
  };
  const barre = (id, v) => { const e = $(id); if (e) e.style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; };
  const texte = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; };
  const majHaut = () => {
    const E = F.E, duel = J.manuel(F), f = J.farm(S);
    texte('hNiv', fmt(S.niv)); texte('hRang', J.RANGS[S.rang][1]); texte('hPuis', 'Puissance ' + fmt(J.puissance(S))); texte('hCr', fmt(S.credits) + ' cr'); texte('hSv', S.seve + ' sève'); barre('hXp', S.xp / J.xpMax(S.niv));
    texte('hLieu', duel ? 'Étage ' + E.etage : `Étage ${S.etage} · ${J.ZONES[J.zone(S.etage)]}`); texte('hProg', duel ? Math.ceil(E.temps) + ' s' : S.recul ? 'Repli à l’étage ' + f : S.bossPret ? 'Boss en vue' : S.kills + ' / ' + J.KILLS);
    texte('hNomE', M.nomE || ''); barre('hPvE', E.pv / E.max);
  };
  const majDock = () => {
    const duel = J.manuel(F), P = J.perso(S), po = J.pouvoirs(S), ev = J.eveilPret(S), b = S.bossPret && H.PERSONNAGES[H.boss(S.etage + 1)];
    const visible = duel || onglet === 'tour', sig = [duel, visible, ev, S.bossPret, S.etage, S.rang, S.arch].join();
    if (sig !== sigDock) {
      sigDock = sig; $('dock').hidden = !visible;
      $('dock').innerHTML = `<div class="pv"><span id="dPv"></span><div class="barre"><i id="dPvB"></i></div><span id="dCombo"></span></div><div class="pouvoirs">${po.map((k, i) => S.rang < i ? `<button class="clos" disabled><span>${J.RANGS[i][1]}</span></button>` : `<button data-a="pouvoir" data-v="${i}" id="p${i}"><i id="pc${i}"></i><span>${esc(k.nom)}</span></button>`).join('')}</div>` +
        (duel ? `<div class="touches"><button class="esq" id="esq" data-p="esquive">Esquiver<small>au cercle rouge</small></button><button class="frap" data-p="frappe">Frapper<small>maintenir ou marteler</small></button></div><button class="fuir" data-a="fuir">Abandonner le duel</button>`
          : `<div class="actions">${ev ? `<button class="bug" data-a="epreuve">S’éveiller<small>${J.RANGS[S.rang + 1][1]} · affronte ton reflet</small></button>` : ''}${b ? `<button class="boss" data-a="boss">Affronter ${esc(b.boss || b.nom)}<small>étage ${S.etage + 1} · à la main</small></button>` : ''}</div>`);
      mesurer();
    }
    if (!visible) return;
    texte('dPv', fmt(F.pv) + ' PV'); barre('dPvB', F.pv / P.pv); texte('dCombo', F.combo > 2 ? 'Combo ' + F.combo : '');
    for (let i = 0; i <= Math.min(3, S.rang); i++) { const q = F.cds[i] / (po[i].cd * P.cd * (duel ? 1 : 1.5)), e = $('p' + i); $('pc' + i).style.transform = `scaleY(${Math.min(1, q)})`; e.classList.toggle('pret', duel && q <= 0); }
    if (duel) $('esq').classList.toggle('vite', F.E.arme > 0 && F.E.pv > 0);
  };

  // ---- Panneaux ----
  const effTxt = o => { const r = J.effImp(o); return Object.entries(r).map(([k, v]) => '+' + (k === 'esq' ? Math.round(v * 1000) + ' ms' : (v < .1 ? (v * 100).toFixed(1).replace('.', ',') : Math.round(v * 100)) + ' %') + ' ' + J.EFFETS[k]).join(', '); };
  const nomImp = o => `<span class="r${o.rar}">${esc(J.IMPLANTS[o.id].nom)}</span>`;
  const PAN = {
    corps: () => {
      const h = J.humanite(S);
      return `<div class="hum"><div style="display:flex;justify-content:space-between;align-items:end"><h2>Humanité</h2><b>${h}</b></div><div class="barre"><i style="transform:scaleX(${h / 100});background:${h < 50 ? 'var(--bug)' : 'var(--ink)'}"></i></div><p>${h < 50 ? 'La graine prend la main par crises : dégâts ×2,5 donnés, ×1,6 reçus.' : 'Sous 50, la graine prendra la main par crises.'} Bonus actuel : +${100 - h} % de dégâts.</p></div>` +
        Object.entries(J.SLOTS).map(([k, n]) => { const o = S.inst[k]; if (!o) return `<div class="l vide"><h3>${n}</h3><small>Vide · Maille peut poser</small></div>`;
          const c = J.coutAmel(S, k), m = J.coutMut(S, k), mu = o.mut && J.MUTATIONS[o.mut];
          return `<div class="l"><div><small>${n} · ${J.RARETES[o.rar]}</small><h3>${nomImp(o)} +${o.niv}</h3></div><small>−${J.humImp(o)} humanité</small><p style="grid-column:1/-1">${effTxt(o)}${mu ? `<br><span class="mut">Mutation ${mu[0].toLowerCase()} : ${mu[1]}</span>` : ''}</p><div class="btns"><button data-a="ameliorer" data-v="${k}" class="${S.credits < c ? 'non' : ''}">Améliorer · ${fmt(c)} cr</button><button data-a="muter" data-v="${k}" class="${S.seve < m ? 'non' : 'bug'}">${mu ? 'Remuter' : 'Muter'} · ${m} sève</button><button data-a="retirer" data-v="${k}" class="non">Retirer</button></div></div>`; }).join('');
    },
    maille: () => {
      const l = J.boutique(S), s = Math.max(0, Math.ceil((J.OFFRES_MS - Date.now() + S.offresT) / 60000)), c = J.coutTirage(S);
      return `<div class="tete"><div><h2>Chez Maille</h2><small>« Rien n’est volé. Enfin, rien n’est réclamé. »</small></div><small>Nouveau stock<br>dans ${s} min</small></div>` +
        l.map((o, i) => { const m = J.IMPLANTS[o.id], a = S.inst[m.slot]; return `<div class="l"><div><small>${J.SLOTS[m.slot]} · ${J.RARETES[o.rar]}</small><h3>${nomImp(o)}</h3></div><small>−${J.humImp(o)} humanité</small><p style="grid-column:1/-1">${effTxt({ ...o, niv: a ? Math.floor(a.niv / 2) : 0 })}${a ? `<br>Remplace ${esc(J.IMPLANTS[a.id].nom)} (${J.RARETES[a.rar]} +${a.niv}). ${a.mut ? 'Sa mutation sera perdue. ' : ''}La moitié des améliorations est gardée.` : ''}</p><div class="btns"><button data-a="poser" data-v="${i}" class="${o.vendu || S.credits < o.prix ? 'non' : ''}" ${o.vendu ? 'disabled' : ''}>${o.vendu ? 'Posé' : 'Poser · ' + fmt(o.prix) + ' cr'}</button></div></div>`; }).join('') +
        `<button data-a="retirage" class="${S.credits < c ? 'non' : ''}" style="width:100%">Voir autre chose · ${fmt(c)} cr</button>`;
    },
    voies: () => `<div class="tete"><h2>Éveils</h2><small>${J.RANGS[S.rang + 1] ? `Prochain au niveau ${fmt(J.RANGS[S.rang + 1][0])}` : 'Il n’y a plus de plafond'}</small></div><div class="rangs">${J.RANGS.map(([n, m], i) => `<span class="${i <= S.rang ? 'fait' : ''}">${m}</span>`).join('')}</div>
      <div class="tete"><h2>Voies</h2><small>${S.cles ? S.cles + ' à débloquer' : 'La maîtrise 10 ouvre une nouvelle voie'}</small></div>` +
      Object.entries(J.ARCHETYPES).map(([k, a]) => { const ok = S.archs.includes(k), m = S.maitrise[k]; return `<div class="l ${S.arch === k ? 'act' : ''}"><div><h3>${a.nom}</h3><small>${a.arme}</small></div>${ok ? (S.arch === k ? '<b class="mut">Active</b>' : `<button data-a="voie" data-v="${k}">Prendre</button>`) : `<button data-a="debloquer" data-v="${k}" class="${S.cles ? 'bug' : 'non'}">${S.cles ? 'Débloquer' : 'Fermée'}</button>`}<p style="grid-column:1/-1">${a.passif}. ${ok ? `<br>Maîtrise ${m.n} : +${m.n * 4} % de dégâts, gardés avec toutes les voies.` : ''}</p>${ok ? `<div class="barre" style="grid-column:1/-1"><i style="transform:scaleX(${(m.x / J.maitMax(m.n)).toFixed(2)})"></i></div>` : ''}</div>`; }).join(''),
    moi: () => `<div class="tete"><h2>${esc(S.nom)}</h2><small>${fmt(S.totalKills)} ennemis vaincus</small></div><button class="gros" data-a="atelier" style="margin-bottom:12px">Changer d’apparence</button>
      <div class="l"><h3>Son et vibrations</h3><button data-a="son">${S.son ? 'Activés' : 'Coupés'}</button></div><div class="tete"><h2>Chapitres</h2><small>${S.lus.length} sur ${H.CHAPITRES.length}</small></div>` +
      H.CHAPITRES.map(c => S.lus.includes(c.id) ? `<div class="l"><h3>${esc(c.titre)}</h3><button data-a="relire" data-v="${c.id}">Relire</button></div>` : '').join('') +
      `<div class="l vide" style="margin-top:18px"><p>${supprimer ? 'Tout sera effacé : niveaux, implants, personnage.' : 'La partie est enregistrée sur cet appareil.'}</p><button data-a="effacer" class="non">${supprimer ? 'Confirmer l’effacement' : 'Effacer la partie'}</button></div>`,
  };
  let htmlPan = '';
  const majPan = force => { if (onglet === 'tour' || J.manuel(F) || mode !== 'jeu' || (appui && !force)) return; const h = PAN[onglet](); if (h === htmlPan && !force) return; htmlPan = h; const e = $('panneau'), y = e.scrollTop; e.innerHTML = h; e.scrollTop = y; };
  const pastilles = () => { const peut = Object.keys(S.inst).some(k => S.credits >= J.coutAmel(S, k) || S.seve >= J.coutMut(S, k)), off = J.boutique(S).some(o => { const a = S.inst[J.IMPLANTS[o.id].slot]; return !o.vendu && S.credits >= o.prix && (!a || o.rar > a.rar); }); for (const b of $('nav').children) b.classList.toggle('pt', { tour: S.bossPret || J.eveilPret(S), corps: peut, maille: off, voies: S.cles > 0 }[b.dataset.v] || false); };
  const peindre = f => { majHaut(); majDock(); majPan(f); pastilles(); };

  // ---- Atelier ----
  const TABS = { arch: 'Archétype', corps: 'Corps', visage: 'Visage', cheveux: 'Cheveux', tenue: 'Tenue', graine: 'Graine' };
  const CHAMPS = { corps: ['carrure', 'taille', '#peau', 'chrome'], visage: ['#yeux', 'visage', 'marque'], cheveux: ['cheveux', '#cCheveux'], tenue: ['tenue', '#c1', '#c2', 'accessoire'], graine: ['#bug', 'aura'] };
  const ouvrirAtelier = () => { brouillon = { look: { ...P3.LOOK, ...S.look }, arch: S.arch, nom: S.nom }; atelTab = S.cree ? 'visage' : 'arch'; mode = 'atelier'; atelier(); ecran(); apercu(); };
  const apercu = () => { M.heros(brouillon.look, { arme: brouillon.arch, rang: S.rang }); document.documentElement.style.setProperty('--bug', brouillon.look.bug); M.vue(atelTab === 'visage' || atelTab === 'cheveux' ? 'visage' : 'atelier'); };
  const atelier = () => {
    const L = brouillon.look, jau = a => ['Force', 'Vitesse', 'Résistance'].map((n, i) => `<span class="jauge">${n}${[1, 2, 3, 4, 5].map(k => `<i class="${k <= a.jauges[i] ? 'on' : ''}"></i>`).join('')}</span>`).join('');
    const champ = k => { if (k[0] === '#') { k = k.slice(1); const [n, l] = P3.COULEURS[k]; return `<h3>${n}</h3><div class="choix pastilles">${l.map(c => `<button data-a="look" data-k="${k}" data-v="${c}" class="${L[k] === c ? 'on' : ''}" style="background:${c}" aria-label="${n} ${c}"></button>`).join('')}<label class="libre"><input type="color" id="coul-${k}" data-k="${k}" value="${L[k]}">Libre</label></div>`; } const [n, l] = P3.OPTIONS[k]; return `<h3>${n}</h3><div class="choix">${l.map(([v, t]) => `<button data-a="look" data-k="${k}" data-v="${v}" class="${L[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`; };
    const y = $('atelier').querySelector('.options')?.scrollTop || 0, x = $('atelier').querySelector('.onglets')?.scrollLeft || 0;
    $('atelier').innerHTML = `<div class="onglets">${Object.entries(TABS).filter(([k]) => k !== 'arch' || !S.cree).map(([k, n]) => `<button data-a="atelTab" data-v="${k}" class="${atelTab === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="options">${atelTab === 'arch' ? `<h3>Ton nom</h3><input id="nom" maxlength="14" placeholder="Livreur" autocomplete="off" value="${esc(brouillon.nom)}"><h3 style="margin-bottom:8px">Ta première voie</h3>` + Object.entries(J.ARCHETYPES).map(([k, a]) => `<button class="arch ${brouillon.arch === k ? 'on' : ''}" data-a="arch" data-v="${k}"><h3>${a.nom}<small>${a.arme}</small></h3><p>${a.desc}</p>${brouillon.arch === k ? `<p><b>${a.passif}.</b></p><p>Pouvoirs : ${a.pouvoirs.map(p => p.nom).join(', ')}</p>` : ''}</button>`).join('') + '<small>Les autres voies se débloquent en jouant.</small>' : CHAMPS[atelTab].map(champ).join('')}</div><div class="pied"><button data-a="hasard">Au hasard</button><button data-a="valider" class="bug">${S.cree ? 'C’est moi' : 'Entrer dans la tour'}</button></div>`;
    $('atelier').querySelector('.options').scrollTop = y; $('atelier').querySelector('.onglets').scrollLeft = x;
  };

  // ---- Actions ----
  const duel = ph => { clearTimeout(prochain); const go = () => { onglet = 'tour'; if (J.lancerDuel(S, F, ph)) { son(65, 1, 'sawtooth', .1, 180); ecran(); annoncer(ph === 'epreuve' ? 'Ton reflet' : 'À toi', 'r'); } }; const c = ph === 'boss' && H.trouver(S, 'avant', S.etage + 1); c ? lireChapitre(c, go) : go(); };
  const ACT = {
    commencer: () => { if (S.cree) { mode = 'jeu'; entrer(); } else ouvrirAtelier(); },
    onglet: v => { onglet = v; supprimer = false; $('panneau').scrollTop = 0; htmlPan = ''; ecran(); },
    boss: () => duel('boss'), epreuve: () => duel('epreuve'), fuir: () => { J.quitter(S, F); ecran(); },
    pouvoir: v => { if (J.manuel(F)) J.lancer(S, F, +v, emit); },
    ameliorer: v => { if (J.ameliorer(S, v)) son(440, .12, 'square', .05, 880); }, retirer: v => { J.retirer(S, v); son(200, .15, 'square', .05, 90); },
    muter: v => { const m = J.muter(S, v); if (m) { son(80, .7, 'sawtooth', .08, 640); modale(`<small>${esc(J.IMPLANTS[S.inst[v].id].nom)}</small><h2 class="mut">Mutation ${J.MUTATIONS[m][0].toLowerCase()}</h2><p>${J.MUTATIONS[m][1]}</p><button class="bug" data-a="fermer">D’accord</button>`); } },
    poser: v => { if (J.poser(S, +v)) { son(330, .2, 'square', .06, 1100); vibre(40); } }, retirage: () => J.retirage(S),
    voie: v => { if (J.changer(S, v)) { heros(); son(260, .3, 'triangle', .1, 520); } }, debloquer: v => { if (J.debloquer(S, v)) { J.changer(S, v); heros(); annoncer(J.ARCHETYPES[v].nom); } },
    atelier: ouvrirAtelier, son: () => { S.son = !S.son; }, relire: v => lireChapitre(H.CHAPITRES.find(c => c.id === v), null, true),
    effacer: () => { if (!supprimer) { supprimer = true; return; } try { localStorage.removeItem(CLE); } catch (e) {} S = J.neuf(); S.look = { ...P3.LOOK }; F = J.combat(S); onglet = 'tour'; supprimer = false; mode = 'titre'; heros(); M.zoneVue(0); M.vue('titre'); bouton(); ecran(); },
    fermer: () => { $('modale').hidden = true; }, finEveil: () => { $('modale').hidden = true; const c = H.trouver(S, 'rang', S.rang); ecran(); if (c) lireChapitre(c); },
    passer: () => finDialogue(),
    atelTab: v => { atelTab = v; $('atelier').querySelector('.options').scrollTop = 0; atelier(); apercu(); }, arch: v => { brouillon.arch = v; atelier(); apercu(); },
    look: (v, k) => { brouillon.look[k] = k === 'carrure' || k === 'taille' ? +v : v; atelier(); apercu(); son(500, .05, 'square', .03); },
    hasard: () => { brouillon.look = P3.auHasard(); atelier(); apercu(); son(300, .12, 'square', .04, 900); },
    valider: () => { S.look = brouillon.look; if (!S.cree) { S.nom = brouillon.nom.trim() || 'Livreur'; J.debuter(S, brouillon.arch); S.cree = true; F = J.combat(S); } heros(); mode = 'jeu'; onglet = 'tour'; dernE = null; const c = H.trouver(S, 'debut'); sauver(); c ? lireChapitre(c) : ecran(); },
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (b && !b.disabled) { ACT[b.dataset.a](b.dataset.v, b.dataset.k); if (mode === 'jeu') peindre(true); e.stopPropagation(); return; }
    if (mode === 'dialogue' && e.target.closest('#dialogue')) avancer();
  });
  document.addEventListener('input', e => { if (e.target.id === 'nom') brouillon.nom = e.target.value; if (e.target.type === 'color') { brouillon.look[e.target.dataset.k] = e.target.value; apercu(); } });
  document.addEventListener('pointerdown', e => {
    appui = true; reveiller(); const p = e.target.closest('[data-p]'), duelEnCours = mode === 'jeu' && F && J.manuel(F);
    if (duelEnCours && p && p.dataset.p === 'esquive') J.esquiver(S, F, emit);
    else if (duelEnCours && (p || e.target.id === 'vue3d')) { maintien = true; tMaintien = .24; J.frapper(S, F, emit); }
    if (e.target.id === 'vue3d') glisse = e.clientX;
  });
  let glisse = null;
  addEventListener('pointermove', e => { if (glisse !== null && mode === 'atelier') { M.tourner((e.clientX - glisse) * .012); glisse = e.clientX; } });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { appui = maintien = false; glisse = null; });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.repeat) return; reveiller();
    if (mode === 'dialogue' && (e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); return avancer(); }
    if (mode !== 'jeu' || !J.manuel(F)) return;
    if (e.key === ' ') { e.preventDefault(); maintien = true; tMaintien = .24; J.frapper(S, F, emit); } if (e.key === 'Shift') J.esquiver(S, F, emit); if ('1234'.includes(e.key)) J.lancer(S, F, e.key - 1, emit);
  });
  addEventListener('keyup', e => { if (e.key === ' ') maintien = false; });
  addEventListener('contextmenu', e => e.preventDefault());

  // ---- Absence ----
  const retour = () => {
    const s = (Date.now() - S.vu) / 1000; S.vu = Date.now(); if (!S.cree || s < 60) return; const r = J.absence(S, s); if (!r.n) return; sauver();
    const h = Math.floor(r.sec / 3600), m = Math.floor(r.sec % 3600 / 60);
    modale(`<h2>Pendant ton absence</h2><p>${h ? h + ' h ' : ''}${m} min dans la tour, ${fmt(r.n)} ennemis vaincus.</p>${r.niv > r.avant ? `<div class="geant">+${fmt(r.niv - r.avant)}</div><p>niveaux : ${fmt(r.avant)} → ${fmt(r.niv)}</p>` : ''}<p style="color:var(--or)">+${fmt(r.cr)} crédits</p><button class="gros bug" data-a="fermer">Reprendre</button>`);
  };
  const entrer = () => { dernE = null; ecran(); retour(); const c = H.trouver(S, 'debut'); if (c) lireChapitre(c); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) sauver(); else if (mode !== 'titre') retour(); });
  addEventListener('pagehide', sauver);

  // ---- Boucle ----
  let av = performance.now(), etaitDuel = false;
  const boucle = t => {
    requestAnimationFrame(boucle); const reel = Math.min(.05, Math.max(0, (t - av) / 1000)); av = t; const dt = reel * (M.ralenti > 0 ? .22 : 1), actif = mode === 'jeu' && $('modale').hidden;
    if (actif) {
      if (maintien && J.manuel(F) && (tMaintien -= reel) <= 0) { tMaintien = .22; J.frapper(S, F, emit); }
      J.pas(S, F, dt, emit);
      if (mode === 'jeu') {
        if (F.E !== dernE) { dernE = F.E; M.ennemi(F.E, S); }
        if (J.manuel(F) !== etaitDuel) { etaitDuel = J.manuel(F); maintien = false; ecran(); }
        body.classList.toggle('crise', F.crise > 0); majHaut(); majDock(); if ((tPan += reel) > .3) { tPan = 0; majPan(); pastilles(); }
      }
      if ((tSauve += reel) > 10) { tSauve = 0; sauver(); }
    }
    if (dial && dial.n < dial.txt.length) { dial.n = Math.min(dial.txt.length, dial.n + reel * 48); $('texte').textContent = dial.txt.slice(0, Math.floor(dial.n)); }
    M.maj(F, dt, reel);
  };
  addEventListener('resize', mesurer);
  const bouton = () => { const b = $('titre').querySelector('button'); b.disabled = false; b.textContent = S.cree ? 'Reprendre l’ascension' : 'Commencer'; };
  const lancer = d => {
    S = J.charger(d && d.S || lire()); S.look = { ...P3.LOOK, ...S.look }; F = J.combat(S);
    try { M.init($('vue3d')); } catch (e) { $('titre').querySelector('p').textContent = 'La 3D n’est pas disponible dans ce navigateur. Essaie avec un navigateur à jour.'; $('titre').querySelector('button').textContent = '3D indisponible'; return; }
    heros(); M.zoneVue(J.zone(S.etage)); M.vue('titre'); bouton(); ecran(); if (d && d.S && S.cree) { mode = 'jeu'; entrer(); } requestAnimationFrame(boucle);
  };
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { S.vu = Date.now(); return { S: S.cree ? S : null }; });
  const pret = d => { let f = 0; const go = () => { if (!f++) lancer(d); }; if (document.fonts && document.fonts.load) { document.fonts.load('700 40px "Saira Condensed"').then(go, go); setTimeout(go, 1500); } else go(); };
  if (typeof THREE === 'undefined') { $('titre').querySelector('button').textContent = 'Connexion impossible, recharge la page'; }
  else if (hot && hot.ready) hot.ready(pret); else pret(hot && hot.data);
}
