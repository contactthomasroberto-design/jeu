// Contenu historique : puissances, personnages, réformes, bâtiments, ordres de bataille.
const DONNEES = (() => {
  // nom, article, adjectif, couleur, souverain en 1661, flotte 0-10, relation de départ avec la France, tempérament guerrier 0-1, général [nom, talent]
  const NATIONS = {
    FRA: ['France', 'la France', '#3f63c9', 'Louis XIV', 2, 100, .6, null],
    ESP: ['Espagne', 'l’Espagne', '#e0a83a', 'Philippe IV', 5, -10, .5, ['Don Juan José', 5]],
    POR: ['Portugal', 'le Portugal', '#3d8f6a', 'Alphonse VI', 3, 30, .3, ['Schomberg', 7]],
    ANG: ['Angleterre', 'l’Angleterre', '#c8453c', 'Charles II', 8, 20, .5, ['Monck', 7]],
    HOL: ['Provinces-Unies', 'les Provinces-Unies', '#ef7f34', 'Johan de Witt', 9, 25, .3, ['Jean-Maurice de Nassau', 6]],
    DAN: ['Danemark', 'le Danemark', '#b5627a', 'Frédéric III', 5, 5, .4, ['Schack', 5]],
    SUE: ['Suède', 'la Suède', '#6fa6cf', 'Charles XI', 5, 30, .6, ['Wrangel', 7]],
    BRA: ['Brandebourg', 'le Brandebourg', '#6b7078', 'Frédéric-Guillaume', 1, 5, .5, ['Derfflinger', 7]],
    SAX: ['Saxe', 'la Saxe', '#8fb36a', 'Jean-Georges II', 0, 5, .3, ['Arnim', 5]],
    BAV: ['Bavière', 'la Bavière', '#8fb9e0', 'Ferdinand-Marie', 0, 25, .3, ['Mercy', 5]],
    RHI: ['Ligue du Rhin', 'la Ligue du Rhin', '#b79a74', 'Schönborn', 0, 40, .2, ['Holac', 5]],
    LOR: ['Lorraine', 'la Lorraine', '#d9c04a', 'Charles IV', 0, -15, .3, ['Charles de Lorraine', 7]],
    SAV: ['Savoie', 'la Savoie', '#c97fa0', 'Charles-Emmanuel II', 0, 10, .4, ['Pianezza', 4]],
    SUI: ['Cantons suisses', 'les Cantons suisses', '#a8504a', 'la Diète', 0, 25, .05, ['Werdmüller', 6]],
    AUT: ['Autriche', 'l’Autriche', '#e9e2cf', 'Léopold Ier', 1, -25, .5, ['Montecuccoli', 9]],
    VEN: ['Venise', 'Venise', '#4fa39b', 'le doge Contarini', 7, 15, .3, ['Morosini', 7]],
    TOS: ['Toscane et Parme', 'la Toscane', '#a78bc4', 'Ferdinand II', 2, 10, .1, ['Strozzi', 4]],
    GEN: ['Gênes', 'Gênes', '#d4583f', 'le doge', 4, -5, .1, ['Doria', 4]],
    PAP: ['États du pape', 'le pape', '#f0dc8c', 'Alexandre VII', 1, -5, .1, ['Chigi', 3]],
    POL: ['Pologne', 'la Pologne', '#d98a9a', 'Jean II Casimir', 1, 25, .4, ['Sobieski', 8]],
    RUS: ['Russie', 'la Russie', '#5f8f58', 'Alexis Ier', 0, 0, .6, ['Dolgoroukov', 5]],
    OTT: ['Empire ottoman', 'l’Empire ottoman', '#7f9a4a', 'Mehmed IV', 6, 15, .7, ['Köprülü', 8]],
    ALG: ['Régences barbaresques', 'les Régences', '#b58a4e', 'le dey d’Alger', 4, -20, .4, ['Raïs Mezzo', 5]],
    MAR: ['Maroc', 'le Maroc', '#8f5f4a', 'les princes de Fès', 1, 0, .3, ['Moulay Rachid', 6]],
  };
  const CAPITALE = { FRA: 'Paris', ESP: 'Madrid', POR: 'Lisbonne', ANG: 'Londres', HOL: 'Amsterdam', DAN: 'Copenhague', SUE: 'Stockholm', BRA: 'Berlin', SAX: 'Dresde', BAV: 'Munich', RHI: 'Mayence', LOR: 'Nancy', SAV: 'Turin', SUI: 'Berne', AUT: 'Vienne', VEN: 'Venise', TOS: 'Florence', GEN: 'Gênes', PAP: 'Rome', POL: 'Varsovie', RUS: 'Moscou', OTT: 'Constantinople', ALG: 'Alger', MAR: 'Fès' };
  const ALLIANCES = [['ESP', 'AUT'], ['ANG', 'POR'], ['BRA', 'HOL'], ['POL', 'AUT']];
  const GUERRES = [['ESP', 'POR'], ['RUS', 'POL'], ['OTT', 'VEN']];
  const RIVAUX = [['ESP', 'POR'], ['RUS', 'POL'], ['OTT', 'VEN'], ['OTT', 'AUT'], ['OTT', 'POL'], ['OTT', 'RUS'], ['SUE', 'DAN'], ['SUE', 'BRA'], ['SUE', 'RUS'], ['ANG', 'HOL'], ['ALG', 'ESP'], ['MAR', 'ESP'], ['SAV', 'GEN'], ['ALG', 'VEN'], ['SUE', 'POL']];
  // Terrains : vitesse de marche, efficacité de la cavalerie, de l'artillerie, avantage du défenseur
  const TERRAINS = { p: ['Plaine', 1, 1.25, 1.1, 1], c: ['Collines', .85, 1, 1, 1.08], m: ['Montagne', .55, .55, .7, 1.3], f: ['Forêt', .8, .75, .8, 1.12], u: ['Marais et canaux', .65, .55, .7, 1.2], s: ['Steppe et terres arides', .9, 1.35, 1, 1] };

  const POSTES = { finances: ['Finances', 'Revenus du royaume'], guerre: ['Guerre', 'Coût et moral des troupes'], etranger: ['Affaires étrangères', 'Effet des ambassades, espions'], marine: ['Marine', 'Construction de la flotte'], ingenieur: ['Fortifications', 'Vitesse des sièges'] };
  // clé : nom, poste naturel, talent 1-10, ambition 1-10, loyauté, faveur, première année, dernière année, portrait
  const GENS = {
    fouquet: ['Nicolas Fouquet', 'finances', 8, 9, 55, 50, 1661, 1680, 'Surintendant fastueux. Ses fêtes coûtent plus cher que les tiennes.'],
    colbert: ['Jean-Baptiste Colbert', 'finances', 9, 5, 80, 40, 1661, 1683, 'Froid, infatigable, compte chaque sou. Déteste Fouquet.'],
    letellier: ['Michel Le Tellier', 'guerre', 7, 5, 75, 45, 1661, 1685, 'Prudent organisateur. Prépare la place de son fils.'],
    louvois: ['Louvois', 'guerre', 9, 9, 60, 35, 1662, 1691, 'Brutal et génial. Il lui faut une guerre pour exister.'],
    lionne: ['Hugues de Lionne', 'etranger', 8, 4, 75, 45, 1661, 1671, 'Diplomate brillant, joueur, adoré des ambassades.'],
    pomponne: ['Simon de Pomponne', 'etranger', 7, 3, 80, 35, 1665, 1699, 'Doux et honnête. Trop, disent ses rivaux.'],
    croissy: ['Colbert de Croissy', 'etranger', 7, 6, 65, 35, 1668, 1696, 'Frère de Colbert. Préfère la menace à la révérence.'],
    beaufort: ['Duc de Beaufort', 'marine', 5, 7, 45, 40, 1661, 1669, 'Ancien frondeur, idole des Halles. Courageux, brouillon.'],
    duquesne: ['Abraham Duquesne', 'marine', 8, 3, 75, 25, 1661, 1688, 'Marin de génie, protestant, sans protecteur.'],
    seignelay: ['Seignelay', 'marine', 8, 7, 65, 35, 1669, 1690, 'Fils de Colbert. Veut une flotte plus belle que l’anglaise.'],
    clerville: ['Chevalier de Clerville', 'ingenieur', 5, 5, 65, 40, 1661, 1677, 'Commissaire des fortifications. Vieille école.'],
    vauban: ['Sébastien de Vauban', 'ingenieur', 10, 2, 85, 25, 1662, 1707, '« Ville assiégée par Vauban, ville prise. » Ose dire la vérité.'],
    turenne: ['Turenne', 'general', 9, 4, 75, 45, 1661, 1675, 'Patient, aimé de ses soldats, économe de leur sang.'],
    conde: ['Le Grand Condé', 'general', 10, 9, 35, 30, 1661, 1686, 'A combattu contre toi pendant la Fronde. Le meilleur sabre d’Europe.'],
    luxembourg: ['Maréchal de Luxembourg', 'general', 8, 7, 60, 30, 1661, 1695, 'Bossu, moqueur, foudroyant. Élève de Condé.'],
    crequy: ['Maréchal de Créquy', 'general', 7, 7, 60, 35, 1661, 1687, 'Orgueilleux et rapide.'],
    villars: ['Villars', 'general', 9, 8, 65, 30, 1688, 1734, 'Vantard, et il a raison de l’être.'],
    vendome: ['Duc de Vendôme', 'general', 8, 5, 60, 40, 1688, 1712, 'Paresseux jusqu’au premier coup de canon.'],
  };
  // Grandes maisons : nom, puissance, fidélité, province d'influence
  const MAISONS = { conde: ['Maison de Condé', 9, 40, 'Dijon'], bouillon: ['Maison de Bouillon', 6, 50, 'Clermont'], rohan: ['Maison de Rohan', 6, 45, 'Rennes'], vendome: ['Maison de Vendôme', 5, 42, 'Tours'], epernon: ['Maison d’Épernon', 5, 48, 'Bordeaux'] };
  const HONNEURS = { lever: ['Assister à ton lever', 0, 9], souper: ['Souper à ta table', .02, 12], chasse: ['Chasser avec toi', .05, 14], pension: ['Une pension royale', .4, 24] };

  // clé : nom, branche, coût en autorité, coût en millions, effet affiché, prérequis
  const REFORMES = {
    intendants: ['Intendants dans les provinces', 'État', 25, 1, 'Revenus +8 %, les grandes maisons perdent de l’influence'],
    ordonnance: ['Ordonnance civile', 'État', 30, 1.5, 'Autorité +0,6 par mois', 'intendants'],
    police: ['Lieutenance de police', 'État', 30, 2, 'Le cabinet noir ne se trompe presque plus', 'ordonnance'],
    gobelins: ['Manufactures royales', 'Or', 20, 2, 'Les manufactures rapportent 50 % de plus'],
    tarif: ['Tarif douanier de Colbert', 'Or', 25, 1, 'Revenus +10 %, colère de l’Angleterre et des Provinces-Unies', 'gobelins'],
    compagnies: ['Compagnie des Indes', 'Or', 30, 6, '+0,25 million par mois et par point de flotte', 'tarif'],
    magasins: ['Magasins de Louvois', 'Guerre', 25, 2, 'Tes armées consomment moitié moins de vivres'],
    baionnette: ['Baïonnette à douille', 'Guerre', 30, 3, 'Infanterie +15 % en bataille', 'magasins'],
    ceinture: ['Ceinture de fer', 'Guerre', 35, 6, 'Toutes tes places frontalières : +1 fortification', 'magasins'],
    academie: ['Académie des sciences', 'Esprit', 20, 2, 'Culture +15, réformes 15 % moins chères'],
    comedie: ['Molière, Lully et Racine', 'Esprit', 20, 2, 'Culture +15, la cour devient plus fidèle'],
    francais: ['Le français, langue des rois', 'Esprit', 35, 3, 'Culture +20, relations +0,5 par mois avec tous', 'comedie'],
  };
  const BATIMENTS = { manufacture: ['Manufacture', 1.6, 8, '+35 % de revenus'], route: ['Route royale', .9, 5, '+12 % de revenus, marche plus rapide'], citadelle: ['Citadelle', 1.8, 10, '+1 fortification'], port: ['Arsenal', 2.2, 10, '+1 flotte'] };
  const POLITIQUES = {
    occupation: ['Occupation militaire', 'Rien n’est décidé. La loyauté stagne.'],
    assimiler: ['Assimiler', 'Écoles, lois, langue. Revenus réduits de moitié, loyauté en hausse, puis province à part entière.'],
    autonomie: ['Laisser l’autonomie', 'Elle garde ses lois. Loyauté rapide, mais un tiers des revenus en moins et peu de recrues.'],
    piller: ['Piller', 'Beaucoup d’or tout de suite. La province est ruinée et n’oubliera jamais.'],
  };
  // Ordres : chacun bat les deux suivants de la liste (en boucle)
  const ORDRES = {
    charge: ['Charge de cavalerie', 'cav', 'Balaie les canons et les tireurs', 'Leurs escadrons se massent sur une aile'],
    batterie: ['Grande batterie', 'art', 'Écrase les tireurs et les carrés', 'Ils traînent leurs canons vers l’avant'],
    feu: ['Feu de ligne', 'inf', 'Fauche les carrés et les colonnes', 'Leur ligne s’étire, mousquets chargés'],
    tenir: ['Carrés et piques', 'inf', 'Arrête l’enveloppement et la charge', 'Ils plantent leurs piques et ne bougent plus'],
    flanc: ['Enveloppement', 'cav', 'Prend à revers la charge et les canons', 'Une colonne disparaît derrière la colline'],
  };
  const SIEGES = { blocus: ['Blocus', 'Lent, presque sans pertes'], tranchees: ['Tranchées', 'Parallèles à la Vauban, rythme régulier'], bombardement: ['Bombardement', 'Rapide si tu as des canons, ruine la ville'] };
  return { NATIONS, CAPITALE, ALLIANCES, GUERRES, RIVAUX, TERRAINS, POSTES, GENS, MAISONS, HONNEURS, REFORMES, BATIMENTS, POLITIQUES, ORDRES, SIEGES };
})();
if (typeof module !== 'undefined') module.exports = DONNEES;
