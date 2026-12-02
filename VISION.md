# Le Labo de Gabriel le Professionnel

Jeu iPad (PWA, Safari 12 / iOS 12.5, iPad Air 1) : un banc d'essai électrique futuriste.
Gabriel pose des composants sur une grille et les relie avec des fils rouges (+) et bleus (−).
Le courant est calculé pour de vrai (loi d'Ohm, analyse nodale) : boucle fermée, série/parallèle, sens du moteur, court-circuit.
Jeu séparé de l'Atelier de Gabriel, avec son propre style (néon, sombre) et son robot assistant **Volt**.

## v1.0 (2026-11-21)
- 10 missions en 4 chapitres : La lumière, Les commandes, Le mouvement, Les circuits.
- Composants : pile, ampoule, interrupteur, bouton-poussoir, sonnette, ventilateur, moteur.
- Atelier libre, ouvert après la mission 2.
- Badges de chapitre, étoiles, indices automatiques (25 s) ou avec 💡, conseils quand c'est presque bon.
- Court-circuit : la pile fume et Volt rappelle qu'on ne fait jamais ça en vrai.
- Espace parents (appui long) : voix, sons, choix de la voix, vitesse, ouvrir toutes les missions, effacer.

## v1.1 (2026-11-21) : chapitres 5 et 6 ouverts
- **Chapitre 5, Les inventions** : 5-1 La LED (sens unique), 5-2 Le panneau solaire (soleil à glisser), 5-3 Le feu tricolore (3 LED, 3 interrupteurs).
- **Chapitre 6, Les robots** : 6-1 La veilleuse (capteur nuit), 6-2 L'alarme (capteur aimant), 6-3 La voiture robot (marche avant/arrière + aimant).
- Nouveaux composants : LED rouge/orange/verte, panneau solaire, soleil, capteur nuit, capteur aimant, aimant, voiture.
- Soleil et aimant : pièces sans bornes (`role: 'deco'`). Portée soleil 3,2 cases, aimant 2,4 cases (entre centres), dans `jeu.js` (`majCapteurs`).
- Atelier libre : la barre d'objets passe en pages (bouton ▶).

## v1.2 : chapitre 7 « Les mesures » (2026-11-25)
- Nouveau composant **RÉSISTANCE** (2 Ω, anneaux rouge-noir-or) : elle freine le courant, l'ampoule faiblit.
- Nouveau composant **COMPTEUR** (ampèremètre) : il se branche comme un fil et affiche le courant en A. Rôle `mesure` dans `circuit.js`.
- Missions 7-1 La résistance, 7-2 Le compteur (2 ampoules à la suite), 7-3 Le bon réglage (garder sous 0,4 A).
- Les deux composants sont aussi dans l'atelier libre. 19 missions en 7 chapitres.

## v1.3 : chapitre 8 « La sécurité » (2026-11-25)
- Nouveau composant **FUSIBLE** (calibre 1,2 A) et **GROS FUSIBLE** (3 A). Rôle `fusible` : fil tant qu'il n'a pas fondu, puis coupure (`p.grille`). Le fondu se teste dans `calculer` (`fusiblesFondent`, `jeu.js`).
- Un fusible grillé reste en place jusqu'à ce qu'on le remplace.
- Missions 8-1 Le fusible (2 ampoules fondent le petit), 8-2 Le bon calibre (3 ampoules, il faut le gros), 8-3 Le gardien (fusible + interrupteur).
- 22 missions en 8 chapitres.

## v1.4 : chapitre 9 « Les réparations » (mode réparateur, 2026-11-25)
- Le circuit démarre en panne (`fils` et `grille` posés au départ). Gabriel doit réparer.
- Pannes : fil coupé (9-1), LED à l'envers (9-2), fusible grillé (9-3), interrupteur oublié (9-4), deux pannes (9-5).
- Indice en deux temps : le bouton ampoule donne d'abord la **zone** (`zone`), puis l'**action** (`aide`). Géré dans `montrerIndice` (`jeu.js`).
- 27 missions en 9 chapitres.

## Idées pour la suite
- Deux piles à la suite (plus fort), résistance/variateur, buzzer musical.
- Mode « réparateur » : un circuit en panne à corriger.

## Architecture
- `js/sons.js` : sons WebAudio et voix française.
- `js/circuit.js` : calcul du courant (`L.resoudre`).
- `js/composants.js` : catalogue `L.types`, dessins néon, robot Volt.
- `js/niveaux.js` : chapitres et missions. **C'est ici qu'on ajoute des missions.**
- `js/jeu.js` : écrans, plateau, fils, missions, atelier libre, espace parents.
- Sauvegarde : localStorage `labo-gabriel-v1`.
- Mise à jour : changer `VERSION` dans `sw.js` et `L.VERSION` dans `jeu.js`.

## Lancer
- PC : configuration `labo-gabriel` (port 4201) dans `E:\Projets\.claude\launch.json`.
- iPad en wifi : `python -m http.server 4201 --bind 192.168.0.50 --directory "E:\Projets\01_Projets\Labo Gabriel"`, puis `http://192.168.0.50:4201` dans Safari.
