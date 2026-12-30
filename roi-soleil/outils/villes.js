// Provinces de 1661 : [ville capitale, longitude, latitude, puissance, richesse 1-10, fort 0-4, terrain, nom de la province]
// Terrain : p plaine, c collines, m montagne, f forêt, u marais, s steppe ou aride. Découpage simplifié pour le jeu.
module.exports = `
Paris,2.35,48.85,FRA,10,2,p,Île-de-France
Rouen,1.1,49.4,FRA,7,1,p,Normandie
Amiens,2.3,49.9,FRA,5,2,p,Picardie
Arras,2.8,50.35,FRA,4,3,p,Artois
Reims,4.2,49.0,FRA,5,2,p,Champagne
Metz,6.1,49.2,FRA,4,3,c,Trois-Évêchés
Colmar,7.35,48.1,FRA,4,2,c,Alsace
Rennes,-1.9,48.15,FRA,5,1,c,Bretagne
Brest,-4.3,48.3,FRA,3,2,c,Basse-Bretagne
Nantes,-1.2,47.2,FRA,6,1,p,Pays nantais
Tours,0.7,47.4,FRA,6,1,p,Touraine
Bourges,2.4,46.9,FRA,4,1,p,Berry
Dijon,4.9,47.2,FRA,5,2,c,Bourgogne
Lyon,4.8,45.8,FRA,8,2,c,Lyonnais
Grenoble,5.7,45.0,FRA,3,2,m,Dauphiné
Aix,5.7,43.6,FRA,6,2,c,Provence
Montpellier,3.8,43.7,FRA,5,2,c,Bas-Languedoc
Toulouse,1.45,43.6,FRA,6,1,p,Haut-Languedoc
Bordeaux,-0.5,44.8,FRA,7,1,p,Guyenne
Pau,-0.4,43.4,FRA,3,2,m,Béarn
Poitiers,0.2,46.4,FRA,4,1,p,Poitou
Clermont,3.0,45.6,FRA,3,1,m,Auvergne
Perpignan,2.75,42.65,FRA,3,3,m,Roussillon
Dunkerque,2.35,50.98,ANG,3,3,u,Flandre maritime
Lille,3.2,50.65,ESP,7,3,p,Flandre
Bruxelles,4.4,50.8,ESP,8,3,p,Brabant
Luxembourg,6.0,49.8,ESP,3,4,f,Luxembourg
Besançon,6.2,47.2,ESP,4,3,c,Franche-Comté
Nancy,6.4,48.6,LOR,4,2,c,Lorraine
Chambéry,6.3,45.6,SAV,3,2,m,Savoie
Turin,7.7,45.0,SAV,6,3,c,Piémont
Nice,7.25,43.9,SAV,3,2,m,Comté de Nice
Berne,7.4,46.8,SUI,5,2,m,Pays de Berne
Zurich,8.7,47.1,SUI,5,2,m,Pays de Zurich
Madrid,-3.7,40.4,ESP,7,1,p,Castille-la-Neuve
Tolède,-3.6,39.2,ESP,4,1,s,La Manche
Burgos,-3.7,42.3,ESP,4,1,c,Vieille-Castille
Salamanque,-5.7,41.1,ESP,4,1,p,Royaume de Léon
La Corogne,-8.2,42.9,ESP,4,2,c,Galice
Oviedo,-5.8,43.3,ESP,3,1,m,Asturies
Bilbao,-2.7,43.1,ESP,4,2,m,Biscaye
Pampelune,-1.6,42.6,ESP,3,3,m,Navarre
Saragosse,-0.7,41.4,ESP,4,1,s,Aragon
Barcelone,1.9,41.7,ESP,7,3,c,Catalogne
Valence,-0.6,39.5,ESP,6,1,p,Valence
Murcie,-1.5,38.1,ESP,3,1,s,Murcie
Grenade,-3.6,37.2,ESP,5,1,m,Grenade
Séville,-5.8,37.4,ESP,8,2,p,Andalousie
Badajoz,-6.4,39.0,ESP,2,3,s,Estrémadure
Palma,2.95,39.6,ESP,3,2,c,Baléares
Lisbonne,-8.9,39.0,POR,8,2,c,Estrémadure portugaise
Porto,-8.2,41.3,POR,5,1,c,Minho
Évora,-8.0,38.0,POR,3,2,p,Alentejo
Londres,-0.1,51.5,ANG,10,2,p,Middlesex
Norwich,1.0,52.6,ANG,6,1,u,Est-Anglie
Bristol,-2.4,51.5,ANG,6,1,c,Ouest anglais
Exeter,-3.8,50.7,ANG,4,1,c,Cornouailles
Cardiff,-3.6,52.2,ANG,3,1,m,Pays de Galles
York,-1.2,53.8,ANG,5,1,c,Yorkshire
Newcastle,-2.2,54.9,ANG,4,1,c,Northumbrie
Édimbourg,-3.4,56.0,ANG,5,2,c,Basses-Terres
Inverness,-4.6,57.4,ANG,1,1,m,Hautes-Terres
Dublin,-6.7,53.3,ANG,4,1,p,Leinster
Cork,-8.6,52.1,ANG,3,1,c,Munster
Belfast,-6.9,54.6,ANG,3,1,c,Ulster
Galway,-8.8,53.6,ANG,2,1,u,Connaught
Amsterdam,4.9,52.5,HOL,10,3,u,Hollande
Rotterdam,4.4,51.7,HOL,8,3,u,Zélande
Utrecht,5.8,52.0,HOL,6,3,p,Gueldre
Groningue,6.5,53.1,HOL,4,2,u,Frise
Copenhague,11.9,55.6,DAN,6,3,p,Seeland
Aarhus,9.5,56.0,DAN,4,1,p,Jutland
Christiania,10.6,60.0,DAN,3,2,f,Norvège orientale
Bergen,6.2,60.4,DAN,3,1,m,Norvège occidentale
Christiansand,7.5,58.6,DAN,2,1,m,Agder
Stockholm,17.6,59.6,SUE,6,2,f,Svealand
Falun,15.0,60.7,SUE,4,1,f,Dalécarlie
Göteborg,12.6,58.0,SUE,4,2,f,Gothie occidentale
Kalmar,15.7,57.1,SUE,3,2,f,Småland
Malmö,13.7,55.8,SUE,4,2,p,Scanie
Åbo,22.8,61.0,SUE,3,1,f,Finlande
Viborg,28.5,60.9,SUE,2,2,f,Carélie
Reval,25.5,59.1,SUE,3,3,f,Estonie
Riga,25.2,57.2,SUE,5,3,f,Livonie
Stettin,14.3,53.8,SUE,4,3,p,Poméranie
Brême,9.0,53.3,SUE,4,2,u,Brême et Verden
Berlin,13.4,52.5,BRA,5,2,p,Brandebourg
Clèves,6.6,51.6,BRA,4,2,p,Clèves
Königsberg,21.0,54.4,BRA,4,2,f,Prusse
Colberg,16.4,54.1,BRA,2,2,f,Poméranie orientale
Dresde,13.7,51.1,SAX,6,2,c,Saxe
Leipzig,12.1,51.4,SAX,6,1,p,Osterland
Munich,11.6,48.2,BAV,6,2,p,Haute-Bavière
Ratisbonne,12.3,49.0,BAV,4,1,f,Haut-Palatinat
Cologne,7.0,50.8,RHI,7,2,c,Cologne
Mayence,8.4,50.1,RHI,6,2,p,Mayence
Heidelberg,8.6,49.2,RHI,5,2,c,Palatinat
Stuttgart,9.3,48.6,RHI,5,1,c,Wurtemberg
Cassel,9.5,51.2,RHI,4,1,f,Hesse
Münster,7.8,52.2,RHI,4,1,p,Westphalie
Hanovre,10.0,52.4,RHI,5,1,p,Brunswick
Nuremberg,10.9,49.7,RHI,6,1,f,Franconie
Lübeck,10.6,53.9,DAN,5,2,p,Holstein
Rostock,12.2,53.8,RHI,3,1,p,Mecklembourg
Vienne,16.2,48.2,AUT,8,3,p,Basse-Autriche
Linz,14.0,48.1,AUT,4,1,c,Haute-Autriche
Innsbruck,11.4,47.1,AUT,3,2,m,Tyrol
Graz,15.3,47.1,AUT,4,2,m,Styrie
Laibach,14.5,46.0,AUT,3,2,m,Carniole
Prague,14.4,50.0,AUT,7,2,c,Bohême
Brünn,16.8,49.3,AUT,4,2,c,Moravie
Breslau,17.0,51.1,AUT,6,2,p,Silésie
Presbourg,18.0,48.4,AUT,4,2,c,Haute-Hongrie
Agram,16.0,45.8,AUT,2,2,f,Croatie
Milan,9.3,45.5,ESP,8,3,p,Milanais
Naples,14.4,41.0,ESP,8,2,c,Naples
Bari,16.5,41.0,ESP,4,1,s,Pouilles
Cosenza,16.3,39.3,ESP,3,1,m,Calabre
Palerme,14.0,37.6,ESP,5,2,c,Sicile
Cagliari,9.0,40.0,ESP,2,1,c,Sardaigne
Gênes,8.9,44.45,GEN,7,3,m,Ligurie
Bastia,9.15,42.2,GEN,1,1,m,Corse
Venise,12.1,45.5,VEN,8,3,u,Vénétie
Brescia,10.4,45.5,VEN,5,2,p,Terre ferme
Zara,16.0,43.9,VEN,2,3,m,Dalmatie
Candie,24.9,35.2,VEN,3,4,m,Crète
Parme,10.4,44.7,TOS,5,1,p,Parme et Modène
Florence,11.2,43.6,TOS,7,1,c,Toscane
Rome,12.5,42.0,PAP,6,2,c,Latium
Bologne,11.7,44.4,PAP,5,1,p,Romagne
Ancône,13.2,43.3,PAP,4,1,c,Marches
Varsovie,21.0,52.2,POL,5,1,p,Mazovie
Cracovie,20.0,50.2,POL,5,2,c,Petite-Pologne
Posen,17.2,52.3,POL,4,1,p,Grande-Pologne
Dantzig,18.6,53.9,POL,7,3,p,Prusse royale
Lublin,22.8,51.0,POL,3,1,p,Lublin
Lemberg,24.2,49.6,POL,4,2,c,Ruthénie
Vilna,25.2,54.5,POL,4,1,f,Lituanie
Mitau,22.8,56.6,POL,3,1,f,Courlande
Brest-Litovsk,25.0,52.2,POL,2,1,u,Polésie
Minsk,27.8,53.6,POL,3,1,f,Russie blanche
Vinnytsia,28.0,48.9,POL,3,1,s,Podolie
Moscou,37.6,55.7,RUS,7,2,f,Moscovie
Novgorod,32.0,58.4,RUS,4,2,f,Novgorod
Pskov,29.0,57.4,RUS,3,3,f,Pskov
Smolensk,32.2,54.7,RUS,3,3,f,Smolensk
Toula,37.4,53.6,RUS,3,1,p,Toula
Iaroslavl,39.8,57.8,RUS,4,1,f,Iaroslavl
Nijni,43.5,56.0,RUS,3,1,f,Nijni-Novgorod
Kiev,31.2,50.6,RUS,4,2,p,Kiev
Kharkov,36.2,50.2,RUS,2,1,s,Slobodie
Voronej,40.0,51.6,RUS,2,1,s,Voronej
Azov,40.0,47.6,OTT,2,3,s,Azov
Constantinople,28.4,41.2,OTT,10,3,c,Constantinople
Andrinople,26.0,41.9,OTT,5,1,p,Thrace
Sofia,23.6,42.8,OTT,4,1,m,Bulgarie
Silistrie,26.8,43.7,OTT,3,2,p,Dobroudja
Salonique,22.9,40.7,OTT,6,1,c,Macédoine
Uskub,21.3,42.0,OTT,3,1,m,Kosovo
Durazzo,20.0,41.0,OTT,2,1,m,Albanie
Ioannina,21.2,39.3,OTT,2,1,m,Épire
Athènes,23.4,38.3,OTT,3,1,c,Attique
Tripolitsa,22.2,37.3,OTT,3,2,m,Morée
Belgrade,20.7,44.4,OTT,4,3,c,Serbie
Sarajevo,17.9,44.2,OTT,3,2,m,Bosnie
Bude,19.0,47.2,OTT,5,3,p,Hongrie
Temesvar,21.3,45.9,OTT,3,2,p,Banat
Klausenbourg,24.0,46.6,OTT,4,2,m,Transylvanie
Bucarest,25.8,44.7,OTT,4,1,p,Valachie
Jassy,27.4,46.8,OTT,3,1,p,Moldavie
Otchakov,31.8,47.4,OTT,1,2,s,Yedisan
Caffa,34.3,45.3,OTT,3,2,s,Crimée
Smyrne,27.9,38.5,OTT,6,1,c,Ionie
Brousse,29.6,39.9,OTT,4,1,c,Bithynie
Angora,32.8,39.8,OTT,3,1,s,Anatolie
Konya,32.4,37.7,OTT,3,1,s,Caramanie
Sinope,34.8,41.2,OTT,2,1,m,Paphlagonie
Trébizonde,39.5,40.6,OTT,3,2,m,Pont
Sivas,37.0,39.3,OTT,2,1,s,Roum
Adana,36.2,37.2,OTT,3,1,c,Cilicie
Nicosie,33.2,35.05,OTT,3,2,c,Chypre
Alger,3.2,36.4,ALG,5,3,c,Alger
Constantine,6.6,36.3,ALG,3,1,c,Constantine
Tlemcen,-0.9,35.2,ALG,2,1,c,Oranais
Tunis,9.6,36.2,ALG,5,2,p,Tunis
Fès,-5.0,34.5,MAR,5,1,c,Fès
`.trim().split('\n').map(l => { const [ville, lon, lat, n, r, f, t, nom] = l.split(','); return { ville, lon: +lon, lat: +lat, n, r: +r, f: +f, t, nom }; });
