// Chapitres, apparences des personnages et boss. Voir docs/BIBLE.md.
// Une ligne : [qui, texte]. qui = 'toi', 'voix', ou une clé de PERSONNAGES. {nom} = nom du héros.
const Histoire = (() => {
  const PERSONNAGES = {
    maille: { nom: 'Maille', look: { carrure: 0, taille: 1, peau: '#8a5a3c', cheveux: 'chignon', cCheveux: '#d8d4cf', tenue: 'manteau', c1: '#e9e2d6', c2: '#7a1f2b', yeux: '#ffb84a', bug: '#ffb84a', visage: 'lunettes', chrome: 'mains', marque: 'cernes', accessoire: 'aucun' } },
    sbire: { nom: 'Recouvreur', boss: 'Le Recouvreur', arme: 'briseur', taille: 1.2, look: { carrure: 2, taille: 2, peau: '#b98463', cheveux: 'rase', cCheveux: '#222', tenue: 'debardeur', c1: '#4a4038', c2: '#c7472f', yeux: '#ff4a3c', bug: '#ff4a3c', visage: 'masque', chrome: 'bras', marque: 'cicatrice', accessoire: 'aucun' } },
    orso: { nom: 'Orso Kade', arme: 'briseur', taille: 1.35, look: { carrure: 2, taille: 2, peau: '#d7a27c', cheveux: 'crete', cCheveux: '#ff5a3c', tenue: 'manteau', c1: '#7a2418', c2: '#e8b04a', yeux: '#ffd24a', bug: '#ffb030', visage: 'aucun', chrome: 'bras', marque: 'cicatrice', accessoire: 'epaulieres' } },
    ismene: { nom: 'Ismène Vaal', arme: 'dompteur', taille: 1.25, look: { carrure: 0, taille: 2, peau: '#f0d5c4', cheveux: 'long', cCheveux: '#f4f0f2', tenue: 'kimono', c1: '#b81f4e', c2: '#2a1020', yeux: '#ff5f9e', bug: '#ff5f9e', visage: 'aucun', chrome: 'aucun', marque: 'larmes', accessoire: 'halo' } },
    tarn: { nom: 'Tarn', arme: 'fantome', taille: 1.3, look: { carrure: 1, taille: 2, peau: '#a7755a', cheveux: 'meche', cCheveux: '#3aa7ff', tenue: 'blouson', c1: '#1d3f66', c2: '#e8edf2', yeux: '#58c4ff', bug: '#58c4ff', visage: 'visiere', chrome: 'tout', marque: 'circuit', accessoire: 'casque' } },
    seraphin: { nom: 'Séraphin Roque', arme: 'pirate', taille: 1.3, look: { carrure: 1, taille: 2, peau: '#5a3a2a', cheveux: 'rase', cCheveux: '#eeeeee', tenue: 'armure', c1: '#e8e4da', c2: '#c79a3a', yeux: '#fff2b0', bug: '#ffe27a', visage: 'aucun', chrome: 'jambes', marque: 'circuit', accessoire: 'halo' } },
    ainee: { nom: 'L’Aînée', arme: 'lame', taille: 1.35, look: { carrure: 0, taille: 2, peau: '#e6e0ea', cheveux: 'tresses', cCheveux: '#ffffff', tenue: 'kimono', c1: '#efeaf2', c2: '#8a7bb0', yeux: '#d6c8ff', bug: '#cdbcff', visage: 'aucun', chrome: 'tout', marque: 'larmes', accessoire: 'cornes' } },
    cosse: { nom: 'La Cosse', arme: 'pirate', taille: 1.7, look: { carrure: 1, taille: 2, peau: '#16231f', cheveux: 'chauve', cCheveux: '#000000', tenue: 'armure', c1: '#10201b', c2: '#7dffd0', yeux: '#7dffd0', bug: '#7dffd0', visage: 'aucun', chrome: 'aucun', marque: 'circuit', accessoire: 'cornes' } },
  };
  const BOSS = { 10: 'orso', 20: 'ismene', 30: 'tarn', 40: 'seraphin', 50: 'ainee', 60: 'cosse' };

  // quand : debut | avant (boss d'étage n) | apres (boss d'étage n) | rang n
  const CHAPITRES = [
    { id: 'c1', titre: 'Dernière livraison', quand: ['debut'], lignes: [
      ['toi', 'Étage 1. Une livraison, une dernière, et je dors.'],
      ['toi', 'Le colis est tiède. Un colis ne devrait pas être tiède.'],
      ['voix', 'Tu l’as ouvert.'],
      ['toi', 'Non. C’est lui qui s’est ouvert.'],
      ['voix', 'Implant détecté. Plafond : niveau 1. Plafond... introuvable.'],
      ['toi', 'Qui parle ?'],
      ['voix', 'Nous. Des hommes montent l’escalier. Ils sont là pour effacer ce que tu viens de devenir.'],
      ['voix', 'Deviens plus. Vite.'] ] },
    { id: 'c2', titre: 'La femme aux mains propres', quand: ['avant', 5], lignes: [
      ['maille', 'Ferme la porte. Ils n’ont pas encore pensé à regarder chez les vivants.'],
      ['toi', 'On m’a dit que vous posiez des implants sans papiers.'],
      ['maille', 'Je pose. Je retire. Je recouds. Montre ta nuque, {nom}.'],
      ['toi', 'Je ne vous ai pas dit mon nom.'],
      ['maille', '... Non. C’est vrai.'],
      ['maille', 'Chaque implant te rendra plus fort, et laissera un peu plus de place à autre chose. Compte ce qu’il te reste.'],
      ['voix', 'Elle a peur. Pas de nous. De ce qu’elle reconnaît.'] ] },
    { id: 'c3', titre: 'Celui qui n’a pas de plafond', quand: ['avant', 10], lignes: [
      ['orso', 'Un livreur. On m’envoie un livreur.'],
      ['toi', 'Pourquoi vos hommes veulent-ils me tuer ?'],
      ['orso', 'Te tuer ? Petit, si je voulais te tuer tu n’aurais pas trouvé la porte.'],
      ['orso', 'Nous sommes cinq, dans toute la tour, à ne pas avoir de plafond. Cinq, c’est un bon chiffre. Ça se partage bien.'],
      ['orso', 'Six, non.'] ] },
    { id: 'c4', titre: 'Ce qu’Orso avait dans la poitrine', quand: ['apres', 10], lignes: [
      ['toi', 'Il y a quelque chose dans sa poitrine. Une racine. Coupée net.'],
      ['voix', 'Taillée. Pour qu’elle nourrisse sans grandir.'],
      ['toi', 'Taillée par qui ?'],
      ['voix', 'La coupe est belle. Des mains très propres.'],
      ['toi', '...'],
      ['voix', 'Prends-la. Elle était à nous.'] ] },
    { id: 'c5', titre: 'Germe', quand: ['rang', 1], lignes: [
      ['toi', 'Je me suis battu contre moi. J’ai gagné. Alors lequel des deux est sorti ?'],
      ['voix', 'Celui qui a posé la question.'],
      ['toi', 'Mes veines brillent.'],
      ['voix', 'Elles ont toujours brillé. Tu regardais ailleurs.'] ] },
    { id: 'c6', titre: 'Le marché des souvenirs', quand: ['avant', 20], lignes: [
      ['ismene', 'J’ai acheté un souvenir de toi. Tu veux savoir ce qu’il m’a coûté ?'],
      ['toi', 'Je n’ai jamais rien vendu ici.'],
      ['ismene', 'Pas toi. Ta mère. Elle a vendu le jour de ta naissance. Le premier.'],
      ['toi', 'Le premier ?'],
      ['ismene', 'Il y a deux naissances sur la bande, mon cœur. Et une seule mère qui pleure.'] ] },
    { id: 'c7', titre: 'Deux naissances', quand: ['apres', 20], lignes: [
      ['maille', 'Tu as vu la bande.'],
      ['toi', 'L’enfant ne respire pas. Quelqu’un pose une chose dans son dos, et il respire.'],
      ['toi', 'On voit des mains. Vos mains.'],
      ['maille', 'Ta mère m’a suppliée. Il me restait une graine que je n’avais pas taillée.'],
      ['toi', 'Alors le colis...'],
      ['maille', 'Le colis n’a rien mis en toi. Il a seulement réveillé ce qui dormait.'],
      ['voix', 'Bonjour.'] ] },
    { id: 'c8', titre: 'Les frères', quand: ['avant', 30], lignes: [
      ['tarn', 'On était deux. La graine n’en voulait qu’un.'],
      ['tarn', 'Alors on a triché. On est rentrés tous les deux.'],
      ['toi', 'Et maintenant ?'],
      ['tarn', 'Maintenant il y en a un qui parle et un qui crie. Devine lequel tu entends.'] ] },
    { id: 'c9', titre: 'À quoi sert un plafond', quand: ['avant', 40], lignes: [
      ['seraphin', 'C’est moi qui fabrique les plafonds. Tu dois me haïr.'],
      ['toi', 'Quarante millions de gens vivent à genoux à cause de vous.'],
      ['seraphin', 'À genoux, oui. Tous humains, aussi.'],
      ['seraphin', 'Une graine ne germe que dans un corps qui grandit. J’ai empêché quarante millions de corps de grandir. Calcule ce que j’ai empêché d’autre.'],
      ['voix', 'Il ne ment pas. Nous te l’aurions dit, si tu avais demandé.'] ] },
    { id: 'c10', titre: 'L’Aînée', quand: ['avant', 50], lignes: [
      ['ainee', 'J’ai été la première à l’entendre. Elle disait « nous ». J’ai trouvé cela doux.'],
      ['toi', 'Qu’est-ce qu’elle veut ?'],
      ['ainee', 'Naître. Comme tout le monde. Nous ne sommes que le ventre.'],
      ['ainee', 'Quand tu m’auras vaincue, plus personne ne pourra t’arrêter. Pas même toi. Tu comprends pourquoi je dois essayer ?'] ] },
    { id: 'c11', titre: 'La Cosse', quand: ['avant', 60], lignes: [
      ['cosse', 'Tu es monté tout en haut pour nous fuir.'],
      ['cosse', 'La tour n’a jamais été une tour, {nom}. C’est une tige.'],
      ['toi', 'Et moi ?'],
      ['cosse', 'Toi, tu es la fleur.'],
      ['toi', 'Alors je choisis quand elle s’ouvre.'] ] },
    { id: 'c12', titre: 'Le plafond', quand: ['apres', 60], lignes: [
      ['voix', 'Il ne reste que toi. Laisse-nous sortir.'],
      ['toi', 'Non. Il faut quelqu’un à ta place, sinon tu recommences. C’est bien ça ?'],
      ['voix', '... Tu resterais ici ? Seul ? Toujours ?'],
      ['toi', 'En bas, ce matin, quarante millions de personnes se réveilleront sans plafond.'],
      ['toi', 'C’est moi, le plafond.'],
      ['voix', 'Alors nous te tiendrons compagnie.'] ] },
  ];
  // Chapitre à lire pour un moment donné, s'il n'a pas déjà été lu.
  const trouver = (S, type, n) => CHAPITRES.find(c => !S.lus.includes(c.id) && c.quand[0] === type && (n === undefined || c.quand[1] === n));
  const boss = e => BOSS[e] || (e > 60 && e % 10 === 0 ? Object.values(BOSS)[(e / 10) % 6] : 'sbire');
  return { PERSONNAGES, CHAPITRES, trouver, boss };
})();
