# Sans plafond

RPG de grind en 3D pour mobile, dans une ville-tour cyberpunk.

**[Jouer](https://contactthomasroberto-design.github.io/jeu/)**

- Le héros se bat seul et gagne des niveaux en pluie, même jeu fermé (8 h maximum).
- Les boss et les éveils se jouent à la main : frapper, esquiver au cercle rouge, lancer ses pouvoirs.
- Au clavier : Espace pour frapper, Maj pour esquiver, 1 à 4 pour les pouvoirs.
- La partie est enregistrée sur l'appareil.

Histoire, règles et organisation du code : [docs/BIBLE.md](docs/BIBLE.md) (contient la fin de l'histoire).

# L’État, c’est moi

Jeu de stratégie, indépendant du premier. Louis XIV, 10 mars 1661 : 186 provinces, sièges, batailles, cour, traités.

**[Jouer](https://contactthomasroberto-design.github.io/jeu/roi-soleil/)**

- Touche une armée puis une province pour la faire marcher ; touche une province pour la gérer.
- Au clavier : Espace pour la pause, 1 à 3 pour la vitesse.
- Code dans `roi-soleil/` : `moteur.js` (règles, sans affichage), `donnees.js` et `evenements.js` (contenu), `vue.js` et `images.js` (dessin), `app.js` (interface). `node tests.js 30 1` simule trente ans de règne.
- Carte tirée de Natural Earth (domaine public), générée par `outils/carte.js` ; frontières de 1661 simplifiées.
