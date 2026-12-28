# Bible du jeu (titre de travail : Sans plafond)

Document de référence. ✅ = choisi par toi. ✏️ = proposition à valider ou à changer.

## Fondations ✅

| Sujet | Choix |
|---|---|
| Genre | RPG de grind mobile, idle, avec boss et épreuves joués à la main |
| Univers | Cyberpunk, forte inspiration Cyberpunk 2077, avec noms, personnages et visuels originaux |
| Cadre | Une ville-tour : monter dans la tour, c'est monter en puissance |
| Échelle | De la rue au divin, pluie de niveaux |
| Secret | Le Bug vient d'ailleurs, et le héros est sa graine |
| Motivation | Survivre |
| Antagonistes | Des élus sans plafond, qui éliminent tout rival |
| Ton | Mystère et complot |
| Récit | Chapitres dialogués, histoire fixe, passé du héros fixe, nom et apparence libres |
| Éveils | Le corps change, épreuve solo, nouveau pouvoir, le monde réagit |
| Archétypes | Un au départ, tous déblocables par le grind |
| Farm | Implants, posés par une chirurgienne clandestine et mutés par la graine |
| Prix | L'humanité baisse avec les implants : plus fort, plus instable |
| Visuel | 3D stylisée |
| Argent | Décidé plus tard |

## Le monde ✏️

**La Verticale.** Une tour habitée par quarante millions de gens. Personne n'en a vu le pied ni le sommet.
À la naissance, le Système pose un implant et fixe un **plafond** : le niveau maximum que tu atteindras.
Ton plafond décide de ton étage, de ton métier et de tes médecins. La version officielle parle d'équilibre.

**Zones** (10 étages chacune) : Les Fonds, Marché Suture, Cité-dortoir, Usines Halo, Jardins suspendus, La Couronne, puis Au-dessus.

## La vérité ✏️

1. Le Système n'a pas été inventé. On l'a trouvé en creusant les fondations, et la tour a été bâtie autour.
2. Ce n'est pas une machine mais une **cosse**. Elle sème des graines dans des corps et attend que l'un d'eux grandisse assez.
3. Les premiers à l'avoir compris ont inventé les plafonds : un humain bridé ne peut pas faire éclore une graine.
4. Cinq d'entre eux ont taillé leur propre graine pour garder la puissance sans l'éclosion. Ce sont les **Sans-plafond**.
5. Ils se nourrissent des graines des autres. Ils te traquent par faim autant que par peur.
6. Au dernier niveau, la chose doit naître en toi.

**Fin.** Le héros ne la tue pas et ne la laisse pas naître : il prend sa place. Il devient le plafond, assis seul en haut de la tour, pour que personne n'ait plus à en porter un.

## Personnages ✏️

- **Toi.** Livreur des Fonds, plafond 1. Ta mère disait que tu étais né deux fois. Tu croyais à une façon de parler.
- **Maille.** Chirurgienne clandestine. Elle a taillé les graines des Sans-plafond et cherche à réparer ce qu'elle a fait, sans te le dire.
- **La Voix.** Elle dit « nous ». Elle est polie, curieuse, et n'a jamais menti. C'est ce qui devrait t'inquiéter.
- **Orso Kade** (étage 10). Collecteur de dettes, règne sur les Fonds.
- **Ismène Vaal** (20). Vend des organes et des souvenirs.
- **Tarn** (30). Deux frères dans un seul corps.
- **Séraphin Roque** (40). Fabrique les implants de plafond.
- **L'Aînée** (50). La première. Elle n'a plus rien d'humain, sauf le regret.
- **La Cosse** (60). Ce qu'on a trouvé dans les fondations.

## Systèmes

- **Grind automatique.** 10 ennemis par étage. Boss tous les 5 étages, toujours à la main, lancé par le joueur.
- **Rangs.** Plafonné, Germe (100), Tige (400), Ronce (1 200), Canopée (3 500), Couronne (10 000), Divinité (30 000). Chaque éveil triple la puissance et se gagne en battant son propre reflet.
- **Implants.** 8 emplacements, 2 modèles chacun, 5 raretés. Améliorés en crédits, mutés avec la **sève** des boss.
- **Humanité.** De 100 à 0. Chaque point perdu donne +1 % de dégâts. Sous 50, des crises : dégâts ×2,5 donnés, ×1,6 subis.
- **Maîtrise.** Chaque archétype monte séparément et laisse un bonus permanent. La maîtrise 10 ouvre un nouvel archétype.

## État du prototype

Jouable : `index.html` (servir le dossier avec un petit serveur web). Aucun outil de compilation.

| Fichier | Rôle |
|---|---|
| `logic.js` | Règles et équilibrage, sans affichage |
| `histoire.js` | Chapitres, personnages, boss |
| `perso3d.js` | Personnages 3D et apparence |
| `monde3d.js` | Tour, caméra, effets |
| `app.js`, `style.css` | Interface, son, sauvegarde |
| `tests/simulation.js` | Parties simulées : `node tests/simulation.js` |

La partie est enregistrée sur l'appareil seulement. Reste à faire : application installable pour les stores, sauvegarde en ligne, musique, argent.
