/* Le Labo de Gabriel — les missions.
   Pour ajouter une mission : copier un bloc. Texte : MAJUSCULES = mots-clés en couleur.
   pieces : posées au départ (fixe = ne bouge pas). biblio : ce qu'on peut prendre (leurre = pas utile).
   etapes : test(J) vrai = étape réussie. conseil(J) = phrase si l'enfant est presque bon. */
window.L = window.L || {};
(function (L) {
  'use strict';

  L.chapitres = [
    { nom: 'LA LUMIÈRE', emo: '💡', badge: 'Pro de la lumière' },
    { nom: 'LES COMMANDES', emo: '🔘', badge: 'Pro des commandes' },
    { nom: 'LE MOUVEMENT', emo: '🌀', badge: 'Pro des moteurs' },
    { nom: 'LES CIRCUITS', emo: '🔀', badge: 'Pro des circuits' },
    { nom: 'LES INVENTIONS', emo: '🚦', badge: 'Pro des inventions' },
    { nom: 'LES ROBOTS', emo: '🤖', badge: 'Pro des robots' },
    { nom: 'LES MESURES', emo: '📏', badge: 'Pro des mesures' },
    { nom: 'LA SÉCURITÉ', emo: '🧯', badge: 'Pro de la sécurité' },
    { nom: 'LES RÉPARATIONS', emo: '🔧', badge: 'Pro des réparations' }
  ];
  L.bientot = [];

  function signe(x) { return x > 0 ? 1 : -1; }
  var S = 0.25;

  L.niveaux = [
    /* ---------- Chapitre 1 : la lumière ---------- */
    { id: '1-1', chap: 0, titre: 'Allume la lumière',
      pieces: [{ id: 'A', type: 'ampoule', x: 8, y: 2, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }],
      etapes: [{
        texte: "Prends la PILE et relie-la à l'AMPOULE avec deux FILS.",
        aide: "Glisse la pile sur la table. Ensuite, tire un fil depuis le plus rouge de la pile jusqu'à l'ampoule. Puis un autre fil depuis le moins bleu.",
        test: function (J) { return J.allume('ampoule'); }
      }],
      fin: "Le courant sort de la pile, traverse l'ampoule et revient dans la pile. C'est une boucle !" },

    { id: '1-2', chap: 0, titre: 'La boucle',
      pieces: [{ id: 'P', type: 'pile', x: 2, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 8, y: 2, fixe: true }],
      fils: [{ a: 'P:p', b: 'A:p', c: 'r' }, { a: 'P:n', b: 'A:n', c: 'b' }],
      biblio: [],
      etapes: [
        { texte: "Touche un FIL pour le COUPER. Que se passe-t-il ?", aide: "Touche un des deux fils avec ton doigt.",
          test: function (J) { return J.eteint('ampoule') && !J.court; } },
        { texte: "La boucle est ouverte : plus de lumière ! REMETS le fil.", aide: "Tire un fil depuis la borne libre de la pile jusqu'à la borne libre de l'ampoule.",
          test: function (J) { return J.allume('ampoule'); } }
      ],
      fin: "Sans boucle fermée, le courant ne passe pas. Avec la boucle, la lumière revient !" },

    /* ---------- Chapitre 2 : les commandes ---------- */
    { id: '2-1', chap: 1, titre: "L'interrupteur",
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'interrupteur', n: 1 }],
      etapes: [
        { texte: "Fais une boucle avec la PILE, l'INTERRUPTEUR et l'AMPOULE.",
          aide: "Le courant doit passer par l'interrupteur : pile, puis interrupteur, puis ampoule, puis retour à la pile.",
          test: function (J) { return J.controle('interrupteur', 'ampoule'); },
          conseil: function (J) { if (J.allume('ampoule')) return "La lumière marche ! Mais l'interrupteur doit être dans la boucle."; } },
        { texte: "Touche l'INTERRUPTEUR pour ALLUMER.", aide: "Touche le levier de l'interrupteur.",
          test: function (J) { return J.allume('ampoule'); } },
        { texte: "Maintenant, ÉTEINS avec l'INTERRUPTEUR.", aide: "Touche encore le levier.",
          test: function (J) { return J.eteint('ampoule'); } }
      ],
      fin: "L'interrupteur ouvre et ferme la boucle. Comme dans ta chambre !" },

    { id: '2-2', chap: 1, titre: 'La sonnette',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'S', type: 'sonnette', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'bouton', n: 1 }, { type: 'interrupteur', n: 1, leurre: true }],
      etapes: [
        { texte: "Fabrique une SONNETTE qui marche avec le BOUTON.",
          aide: "Mets le bouton dans la boucle : pile, bouton, sonnette, puis retour à la pile.",
          test: function (J) { return J.controle('bouton', 'sonnette'); },
          conseil: function (J) { if (J.allume('sonnette')) return "Ça sonne tout le temps ! Utilise le bouton rose dans la boucle."; } },
        { texte: "APPUIE sur le BOUTON pour sonner !", aide: "Garde ton doigt sur le bouton rose.",
          test: function (J) { return J.allume('sonnette'); } }
      ],
      fin: "Le bouton ferme la boucle seulement quand on appuie. Dring !" },

    /* ---------- Chapitre 3 : le mouvement ---------- */
    { id: '3-1', chap: 2, titre: 'Le ventilateur',
      pieces: [{ id: 'V', type: 'ventilateur', x: 8, y: 2, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }, { type: 'interrupteur', n: 1 }, { type: 'ampoule', n: 1, leurre: true }],
      etapes: [
        { texte: "Fais TOURNER le VENTILATEUR.", aide: "Il lui faut une pile et deux fils, comme l'ampoule.",
          test: function (J) { return J.allume('ventilateur'); } },
        { texte: "Ajoute l'INTERRUPTEUR dans la boucle pour pouvoir l'arrêter.", aide: "Coupe un fil, puis passe par l'interrupteur.",
          test: function (J) { return J.controle('interrupteur', 'ventilateur'); } },
        { texte: "ARRÊTE le ventilateur avec l'INTERRUPTEUR.", aide: "Touche le levier de l'interrupteur.",
          test: function (J) { return J.eteint('ventilateur'); } }
      ],
      fin: "L'électricité peut faire bouger les choses. Quel bon vent !" },

    { id: '3-2', chap: 2, titre: 'Le moteur',
      pieces: [{ id: 'M', type: 'moteur', x: 8, y: 2, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }],
      etapes: [
        { texte: "Fais tourner le MOTEUR.", aide: "Une pile et deux fils.",
          test: function (J) { var i = J.courants('moteur')[0] || 0; if (Math.abs(i) > S) { J.mem.sens = signe(i); return true; } return false; } },
        { texte: "Regarde la flèche. Fais tourner le moteur dans l'AUTRE SENS !",
          aide: "Échange les fils : coupe-les, puis branche le plus de la pile sur l'autre borne du moteur.",
          test: function (J) { var i = J.courants('moteur')[0] || 0; return Math.abs(i) > S && signe(i) !== J.mem.sens; } }
      ],
      fin: "Quand on inverse le plus et le moins, le moteur tourne à l'envers. Pratique pour reculer !" },

    /* ---------- Chapitre 4 : les circuits ---------- */
    { id: '4-1', chap: 3, titre: 'À la suite',
      pieces: [{ id: 'A1', type: 'ampoule', x: 4, y: 1, fixe: true }, { id: 'A2', type: 'ampoule', x: 9, y: 1, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }],
      etapes: [{
        texte: "Allume les DEUX ampoules À LA SUITE : le courant passe dans l'une, PUIS dans l'autre.",
        aide: "Plus de la pile vers la première ampoule. Première ampoule vers la deuxième. Deuxième ampoule vers le moins de la pile.",
        test: function (J) { var c = J.courants('ampoule'); return J.allume('ampoule') && Math.abs(c[0]) < 0.7 && Math.abs(c[1]) < 0.7; },
        conseil: function (J) { if (J.allume('ampoule')) return "Elles brillent fort : elles sont côte à côte. Essaie l'une après l'autre !"; }
      }],
      fin: "À la suite, les ampoules se partagent le courant : elles brillent moins fort." },

    { id: '4-2', chap: 3, titre: 'Côte à côte',
      pieces: [{ id: 'A1', type: 'ampoule', x: 4, y: 1, fixe: true }, { id: 'A2', type: 'ampoule', x: 9, y: 1, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }],
      etapes: [{
        texte: "Maintenant, donne à CHAQUE ampoule son propre chemin vers la pile. Elles doivent briller FORT !",
        aide: "Chaque ampoule a un fil vers le plus de la pile, et un fil vers le moins de la pile.",
        test: function (J) { var c = J.courants('ampoule'); return J.allume('ampoule') && Math.abs(c[0]) > 0.7 && Math.abs(c[1]) > 0.7; },
        conseil: function (J) { if (J.allume('ampoule')) return "Elles brillent un peu faiblement : elles sont à la suite. Relie chacune directement à la pile !"; }
      }],
      fin: "Côte à côte, chaque ampoule a son chemin : elles brillent fort toutes les deux !" },

    { id: '4-3', chap: 3, titre: 'Lumière et vent',
      pieces: [{ id: 'A', type: 'ampoule', x: 3, y: 1, fixe: true }, { id: 'V', type: 'ventilateur', x: 9, y: 1, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }, { type: 'interrupteur', n: 1 }],
      etapes: [
        { texte: "Un seul INTERRUPTEUR doit commander l'AMPOULE et le VENTILATEUR.",
          aide: "Le courant de la pile passe d'abord par l'interrupteur, puis va vers l'ampoule et vers le ventilateur.",
          test: function (J) { return J.controle('interrupteur', 'ampoule') && J.controle('interrupteur', 'ventilateur'); } },
        { texte: "ALLUME tout !", aide: "Touche l'interrupteur.",
          test: function (J) { return J.allume('ampoule') && J.allume('ventilateur'); } },
        { texte: "ÉTEINS tout !", aide: "Touche encore l'interrupteur.",
          test: function (J) { return J.eteint('ampoule') && J.eteint('ventilateur'); } }
      ],
      fin: "Un seul interrupteur pour toute la machine. Tu es un vrai ingénieur !" },

    { id: '4-4', chap: 3, titre: 'La grande machine',
      pieces: [{ id: 'V', type: 'ventilateur', x: 2, y: 1, fixe: true }, { id: 'S', type: 'sonnette', x: 10, y: 1, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }, { type: 'interrupteur', n: 1 }, { type: 'bouton', n: 1 }, { type: 'moteur', n: 1, leurre: true }],
      etapes: [
        { texte: "Une seule PILE : l'INTERRUPTEUR commande le VENTILATEUR, et le BOUTON commande la SONNETTE.",
          aide: "Fais deux chemins depuis la pile : un avec l'interrupteur et le ventilateur, un autre avec le bouton et la sonnette.",
          test: function (J) { return J.controle('interrupteur', 'ventilateur') && J.controle('bouton', 'sonnette'); } },
        { texte: "ALLUME le VENTILATEUR.", aide: "Touche l'interrupteur.",
          test: function (J) { return J.allume('ventilateur'); } },
        { texte: "Et maintenant, fais SONNER !", aide: "Appuie sur le bouton rose.",
          test: function (J) { return J.allume('sonnette'); } }
      ],
      fin: "Deux machines avec une seule pile. Bravo, Gabriel le Professionnel !" },

    /* ---------- Chapitre 5 : les inventions ---------- */
    { id: '5-1', chap: 4, titre: 'La LED',
      pieces: [{ id: 'D', type: 'ledR', x: 8, y: 2, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }],
      etapes: [
        { texte: "Allume la LED ROUGE. Attention : elle a un côté PLUS et un côté MOINS !",
          aide: "Relie le plus rouge de la pile au plus de la LED, et le moins bleu de la pile au moins de la LED.",
          test: function (J) { return J.allume('ledR'); },
          conseil: function (J) { if (J.branche('ledR') && J.branche('pile') && !J.court) return "La LED reste éteinte : elle est branchée à l'envers ! Le plus de la pile va sur le plus de la LED."; } },
        { texte: "Bravo ! Maintenant, branche-la à l'ENVERS pour voir.",
          aide: "Coupe les deux fils. Ensuite relie le plus de la pile au moins de la LED, et le moins de la pile au plus de la LED.",
          test: function (J) { return J.eteint('ledR') && J.branche('ledR') && J.branche('pile'); } }
      ],
      fin: "La LED est une lumière à sens unique : le courant n'entre que par son côté plus. Et elle consomme très peu !" },

    { id: '5-2', chap: 4, titre: 'Le panneau solaire',
      pieces: [{ id: 'S', type: 'solaire', x: 2, y: 4, fixe: true }, { id: 'V', type: 'ventilateur', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'soleil', n: 1 }],
      etapes: [
        { texte: "Relie le PANNEAU SOLAIRE au VENTILATEUR avec deux FILS.",
          aide: "Un fil du plus du panneau au plus du ventilateur, un fil du moins du panneau au moins du ventilateur.",
          test: function (J) { return J.branche('solaire') && J.branche('ventilateur'); } },
        { texte: "Rien ne tourne : il fait nuit ! Pose le SOLEIL près du PANNEAU.",
          aide: "Prends le soleil en bas et pose-le juste au-dessus du panneau solaire.",
          test: function (J) { return J.allume('ventilateur'); },
          conseil: function (J) { if (J.nb('soleil') > 0) return "Le soleil est trop loin. Approche-le du panneau !"; } },
        { texte: "Maintenant, ÉLOIGNE le SOLEIL. Que se passe-t-il ?",
          aide: "Fais glisser le soleil loin du panneau, ou range-le dans la barre du bas.",
          test: function (J) { return J.eteint('ventilateur'); } }
      ],
      fin: "Le panneau solaire transforme la lumière du soleil en électricité. Sans soleil, pas de courant !" },

    { id: '5-3', chap: 4, titre: 'Le feu tricolore',
      pieces: [{ id: 'R', type: 'ledR', x: 3, y: 0, fixe: true }, { id: 'O', type: 'ledJ', x: 6, y: 0, fixe: true }, { id: 'G', type: 'ledV', x: 9, y: 0, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }, { type: 'interrupteur', n: 3 }],
      etapes: [
        { texte: "Fabrique un FEU TRICOLORE : chaque LED a son propre INTERRUPTEUR.",
          aide: "Pour chaque LED : le plus de la pile va à un interrupteur, l'interrupteur va au plus de la LED, et le moins de la LED revient au moins de la pile.",
          test: function (J) {
            return J.seul('interrupteur', 'ledR', ['ledJ', 'ledV']) && J.seul('interrupteur', 'ledJ', ['ledR', 'ledV']) && J.seul('interrupteur', 'ledV', ['ledR', 'ledJ']);
          } },
        { texte: "Feu VERT : les voitures passent ! Allume SEULEMENT la LED VERTE.", aide: "Ferme l'interrupteur de la LED verte. Les autres doivent être ouverts.",
          test: function (J) { return J.allume('ledV') && J.eteint('ledJ') && J.eteint('ledR'); } },
        { texte: "Feu ORANGE : attention ! Allume SEULEMENT la LED ORANGE.", aide: "Éteins la verte, allume l'orange.",
          test: function (J) { return J.allume('ledJ') && J.eteint('ledV') && J.eteint('ledR'); } },
        { texte: "Feu ROUGE : tout le monde s'arrête ! Allume SEULEMENT la LED ROUGE.", aide: "Éteins l'orange, allume la rouge.",
          test: function (J) { return J.allume('ledR') && J.eteint('ledV') && J.eteint('ledJ'); } }
      ],
      fin: "Tu as construit un vrai feu tricolore, comme au carrefour ! Vert, orange, rouge." },

    /* ---------- Chapitre 6 : les robots ---------- */
    { id: '6-1', chap: 5, titre: 'La veilleuse',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 6, fixe: true }, { id: 'A', type: 'ampoule', x: 10, y: 3, fixe: true }, { id: 'SO', type: 'soleil', x: 5, y: 0 }],
      biblio: [{ type: 'capteur', n: 1 }, { type: 'soleil', n: 0 }],
      etapes: [
        { texte: "Fais une boucle avec la PILE, le CAPTEUR NUIT et l'AMPOULE. Pose le capteur près du SOLEIL.",
          aide: "Pose le capteur à côté du soleil. Ensuite : pile, capteur, ampoule, et retour à la pile.",
          test: function (J) { return J.controle('capteur', 'ampoule'); },
          conseil: function (J) { if (J.allume('ampoule')) return "La lampe brille en plein jour ! Le capteur de nuit doit être dans la boucle, près du soleil."; } },
        { texte: "Il fait jour : la lampe dort. Fais la NUIT : range le SOLEIL dans la barre du bas !",
          aide: "Fais glisser le soleil tout en bas de l'écran.",
          test: function (J) { return J.allume('ampoule') && J.nb('soleil') === 0; } },
        { texte: "La lampe s'allume toute seule ! Fais revenir le JOUR : remets le SOLEIL près du capteur.",
          aide: "Reprends le soleil en bas et pose-le à côté du capteur.",
          test: function (J) { return J.eteint('ampoule') && J.nb('soleil') > 0; },
          conseil: function (J) { if (J.nb('soleil') > 0) return "Le soleil est trop loin du capteur. Approche-le !"; } }
      ],
      fin: "Le capteur de nuit allume la lampe tout seul quand il fait noir. Comme les lampadaires de la rue !" },

    { id: '6-2', chap: 5, titre: "L'alarme",
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 6, fixe: true }, { id: 'S', type: 'sonnette', x: 10, y: 1, fixe: true }, { id: 'AI', type: 'aimant', x: 11, y: 7 }],
      biblio: [{ type: 'reed', n: 1 }, { type: 'aimant', n: 0 }, { type: 'interrupteur', n: 1, leurre: true }],
      etapes: [
        { texte: "Fabrique une ALARME : mets le CAPTEUR AIMANT dans la boucle de la SONNETTE.",
          aide: "Pile, capteur aimant, sonnette, puis retour à la pile. Garde le capteur loin de l'aimant pour l'instant.",
          test: function (J) { return J.controle('reed', 'sonnette'); },
          conseil: function (J) { if (J.allume('sonnette')) return "Ça sonne tout le temps ! Utilise le capteur aimant dans la boucle."; } },
        { texte: "Un voleur ouvre la porte ! APPROCHE l'AIMANT du capteur.",
          aide: "Fais glisser l'aimant juste à côté du capteur aimant.",
          test: function (J) { return J.allume('sonnette'); } },
        { texte: "ÉLOIGNE l'AIMANT pour arrêter l'alarme.",
          aide: "Fais glisser l'aimant loin du capteur.",
          test: function (J) { return J.eteint('sonnette'); } }
      ],
      fin: "Quand l'aimant s'approche, les lames du capteur se touchent et ferment la boucle. Les alarmes des portes marchent comme ça !" },

    { id: '6-3', chap: 5, titre: 'La voiture robot',
      pieces: [{ id: 'VO', type: 'voiture', x: 9, y: 1, fixe: true }],
      biblio: [{ type: 'pile', n: 1 }, { type: 'reed', n: 1 }, { type: 'aimant', n: 1 }],
      etapes: [
        { texte: "Fais ROULER la VOITURE ROBOT.", aide: "Une pile et deux fils, comme le moteur.",
          test: function (J) { var i = J.courants('voiture')[0] || 0; if (Math.abs(i) > S) { J.mem.sens = signe(i); return true; } return false; } },
        { texte: "Fais-la RECULER : elle doit rouler dans l'AUTRE SENS !",
          aide: "Échange les fils : le plus de la pile va sur l'autre borne de la voiture.",
          test: function (J) { var i = J.courants('voiture')[0] || 0; return Math.abs(i) > S && signe(i) !== J.mem.sens; } },
        { texte: "Mets le CAPTEUR AIMANT dans la boucle : la voiture ne roulera que si l'AIMANT est tout près.",
          aide: "Coupe un fil, puis fais passer le courant par le capteur aimant. Garde l'aimant loin pour l'instant.",
          test: function (J) { return J.controle('reed', 'voiture'); } },
        { texte: "Approche l'AIMANT du capteur : en route !", aide: "Pose l'aimant juste à côté du capteur aimant.",
          test: function (J) { return J.allume('voiture'); } }
      ],
      fin: "Ta voiture robot démarre toute seule avec l'aimant. Tu es un vrai inventeur de robots, Gabriel le Professionnel !" },

    /* ---------- Chapitre 7 : les mesures ---------- */
    { id: '7-1', chap: 6, titre: 'La résistance',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'resistance', n: 1 }],
      etapes: [
        { texte: "Mets la RÉSISTANCE dans la boucle, entre la pile et l'ampoule.",
          aide: "Pose la résistance, puis relie : pile, résistance, ampoule, et retour à la pile.",
          test: function (J) { var c = J.courants('ampoule')[0] || 0; return J.branche('resistance') && J.allume('ampoule') && c < 0.6; },
          conseil: function (J) { if (J.nb('resistance') && J.allume('ampoule') && (J.courants('ampoule')[0] || 0) >= 0.6) return "L'ampoule brille fort : la résistance n'est pas dans la boucle. Fais passer le courant par elle !"; } },
        { texte: "Enlève la résistance (glisse-la dans la barre du bas) et relie directement la pile à l'ampoule. Elle brille plus fort !",
          aide: "Fais glisser la résistance en bas. Ensuite, un fil du plus de la pile vers l'ampoule, et un fil de l'ampoule vers le moins.",
          test: function (J) { return J.nb('resistance') === 0 && (J.courants('ampoule')[0] || 0) > 0.7; } }
      ],
      fin: "La résistance freine le courant : il passe moins fort, et l'ampoule brille moins. On s'en sert pour protéger les petites lampes et les LED !" },

    { id: '7-2', chap: 6, titre: 'Le compteur',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'compteur', n: 1 }, { type: 'ampoule', n: 1 }],
      etapes: [
        { texte: "Mets le COMPTEUR dans la boucle : il va afficher le courant qui passe.",
          aide: "Pile, compteur, ampoule, puis retour à la pile. Le compteur se branche comme un fil.",
          test: function (J) { return J.branche('compteur') && J.allume('ampoule') && (J.courants('compteur')[0] || 0) > 0.25 && !J.court; } },
        { texte: "Ajoute une deuxième AMPOULE à la suite dans la boucle. Le chiffre du compteur baisse !",
          aide: "Prends une ampoule dans la barre du bas. Place-la dans la boucle, après la première : le courant passe dans l'une, puis dans l'autre.",
          test: function (J) { var c = J.courants('compteur')[0] || 0; return J.nb('ampoule') === 2 && J.allume('ampoule') && c > 0.25 && c < 0.6 && !J.court; } }
      ],
      fin: "Le compteur mesure le courant en ampères. Plus il y a de lampes à la suite, moins il passe de courant !" },

    { id: '7-3', chap: 6, titre: 'Le bon réglage',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'compteur', n: 1 }, { type: 'resistance', n: 1 }],
      etapes: [
        { texte: "Cette petite lampe ne doit pas recevoir plus de 0,4 A. Mets le COMPTEUR et la RÉSISTANCE dans la boucle pour surveiller et freiner.",
          aide: "Pile, compteur, résistance, ampoule, puis retour à la pile : tout se suit sur le même fil.",
          test: function (J) { return J.branche('compteur') && J.branche('resistance') && J.allume('ampoule') && !J.court; } },
        { texte: "Fais en sorte que le compteur affiche MOINS de 0,4 A, et que la lampe reste allumée.",
          aide: "La résistance freine le courant. Si le chiffre est trop haut, ajoute-la dans la boucle ou choisis un autre fil.",
          test: function (J) { var c = J.courants('compteur')[0] || 0; return J.allume('ampoule') && c > 0.25 && c < 0.4 && !J.court; },
          conseil: function (J) { var c = J.courants('compteur')[0] || 0; if (c >= 0.4) return "Le compteur affiche trop : la résistance doit être dans la boucle pour freiner le courant !"; } }
      ],
      fin: "Avec le compteur, tu vois le courant. Avec la résistance, tu le règles. Un vrai électricien fait ça tous les jours !" },

    /* ---------- Chapitre 8 : la sécurité ---------- */
    { id: '8-1', chap: 7, titre: 'Le fusible',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'fusible', n: 2 }, { type: 'ampoule', n: 1 }],
      etapes: [
        { texte: "Mets le FUSIBLE dans la boucle : il laisse passer le courant, et il te protège.",
          aide: "Pile, fusible, ampoule, puis retour à la pile.",
          test: function (J) { return J.branche('fusible') && J.allume('ampoule') && J.intact('fusible'); } },
        { texte: "Ajoute une deuxième AMPOULE à côté de la première. Trop de courant ! Que se passe-t-il ?",
          aide: "Relie la deuxième ampoule à la pile, à côté de la première : chacune a son fil du plus et son fil du moins.",
          test: function (J) { return J.fondu('fusible'); } },
        { texte: "Remplace le fusible grillé par un neuf, et enlève une ampoule pour que le courant reste faible.",
          aide: "Glisse le fusible grillé dans la barre du bas, prends-en un neuf. Enlève une ampoule en la glissant aussi vers le bas.",
          test: function (J) { return J.intact('fusible') && J.allume('ampoule') && J.nb('ampoule') === 1; } }
      ],
      fin: "Le fusible a fondu pour protéger les fils. Mieux vaut un fusible grillé qu'un fil qui chauffe. Il ne sert qu'une fois, on le remplace !" },

    { id: '8-2', chap: 7, titre: 'Le bon calibre',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 1, fixe: true }],
      biblio: [{ type: 'ampoule', n: 2 }, { type: 'fusible', n: 1, leurre: true }, { type: 'fusibleGros', n: 1 }],
      etapes: [
        { texte: "Fais briller les 3 AMPOULES en même temps, côte à côte, avec la pile.",
          aide: "Chaque ampoule a son fil du plus et son fil du moins, comme dans la mission 4-2.",
          test: function (J) { return J.nb('ampoule') === 3 && J.allume('ampoule') && (J.courants('pile')[0] || 0) > 1.5; },
          conseil: function (J) { if (J.nb('ampoule') === 3 && J.allume('ampoule')) return "Elles brillent moins fort : elles sont à la suite. Mets-les côte à côte !"; } },
        { texte: "Ajoute un fusible dans la boucle. Le petit fond : choisis le GROS fusible !",
          aide: "Le petit fusible fond au-dessus de 1,2 A. Le gros tient jusqu'à 3 A.",
          test: function (J) { return J.branche('fusibleGros') && J.allume('ampoule') && J.intact('fusibleGros'); },
          conseil: function (J) { if (J.fondu('fusible')) return "Le petit fusible a fondu : trois lampes demandent plus de courant. Prends le GROS fusible !"; } }
      ],
      fin: "Le gros fusible tient 3 A : il laisse passer le courant des trois lampes. Le bon fusible, c'est celui qui est adapté au courant !" },

    { id: '8-3', chap: 7, titre: 'Le gardien',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      biblio: [{ type: 'fusible', n: 1 }, { type: 'interrupteur', n: 1 }],
      etapes: [
        { texte: "Mets le FUSIBLE et l'INTERRUPTEUR dans la boucle : le fusible protège, l'interrupteur commande.",
          aide: "Pile, fusible, interrupteur, ampoule, puis retour à la pile.",
          test: function (J) { return J.branche('fusible') && J.controle('interrupteur', 'ampoule') && J.intact('fusible'); } },
        { texte: "Allume l'ampoule avec l'INTERRUPTEUR. Le fusible doit rester intact.",
          aide: "Touche le levier de l'interrupteur.",
          test: function (J) { return J.allume('ampoule') && J.intact('fusible'); } }
      ],
      fin: "Le fusible est un gardien : il ne fait rien quand tout va bien, mais il coupe le courant en cas de danger. Les maisons ont des fusibles ou des disjoncteurs qui font ce travail !" },

    /* ---------- Chapitre 9 : les réparations (mode réparateur) ---------- */
    /* Le circuit démarre déjà en panne. zone = premier indice (où chercher), aide = l'action à faire. */
    { id: '9-1', chap: 8, titre: 'Le fil coupé',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }],
      fils: [{ a: 'P:p', b: 'A:p', c: 'r' }],
      biblio: [],
      etapes: [{
        texte: "La lampe ne s'allume plus. Répare-la !",
        zone: "Regarde les deux bornes de l'ampoule : il manque un fil.",
        aide: "Il manque le fil du moins : relie le moins bleu de la pile à l'autre borne de l'ampoule.",
        test: function (J) { return J.allume('ampoule'); }
      }],
      fin: "Un circuit doit former une boucle complète. Il suffit d'un seul fil coupé pour que tout s'arrête !" },

    { id: '9-2', chap: 8, titre: 'La LED à l\'envers',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'D', type: 'ledR', x: 8, y: 2, fixe: true }],
      fils: [{ a: 'P:p', b: 'D:n', c: 'r' }, { a: 'D:p', b: 'P:n', c: 'b' }],
      biblio: [],
      etapes: [{
        texte: "La LED rouge ne s'allume pas. Trouve pourquoi et répare-la !",
        zone: "Regarde les deux pattes de la LED : elles sont branchées à l'envers.",
        aide: "Refais les deux fils : le plus rouge de la pile va sur le plus de la LED.",
        test: function (J) { return J.allume('ledR'); }
      }],
      fin: "Une LED ne laisse passer le courant que dans un sens. Le plus doit aller sur le plus !" },

    { id: '9-3', chap: 8, titre: 'Le fusible grillé',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }, { id: 'F', type: 'fusible', x: 5, y: 5, grille: true }],
      fils: [{ a: 'P:p', b: 'F:a', c: 'r' }, { a: 'F:b', b: 'A:p', c: 'r' }, { a: 'A:n', b: 'P:n', c: 'b' }],
      biblio: [{ type: 'fusible', n: 1 }],
      etapes: [{
        texte: "La lampe est éteinte. Un objet est cassé dans le circuit. Répare-le !",
        zone: "Regarde le petit objet au milieu : il est noir et cassé.",
        aide: "Glisse le fusible grillé dans la barre du bas. Prends un fusible neuf et branche-le à sa place, avec deux fils.",
        test: function (J) { return J.intact('fusible') && J.allume('ampoule'); }
      }],
      fin: "Le fusible grillé a coupé le courant pour protéger le circuit. Tu l'as remplacé, et la lumière revient !" },

    { id: '9-4', chap: 8, titre: "L'interrupteur oublié",
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }, { id: 'I', type: 'interrupteur', x: 5, y: 1 }],
      fils: [{ a: 'P:p', b: 'A:p', c: 'r' }, { a: 'A:n', b: 'P:n', c: 'b' }],
      biblio: [],
      etapes: [
        { texte: "La lampe brille tout le temps. Elle doit s'éteindre avec l'INTERRUPTEUR. Répare le circuit !",
          zone: "L'interrupteur est posé, mais aucun fil ne le touche. Le courant ne passe pas par lui.",
          aide: "Coupe le fil entre la pile et l'ampoule (touche-le). Puis relie : pile, interrupteur, ampoule.",
          test: function (J) { return J.controle('interrupteur', 'ampoule'); } },
        { texte: "Bien ! Maintenant, touche l'INTERRUPTEUR pour allumer la lampe.",
          aide: "Touche le levier de l'interrupteur.",
          test: function (J) { return J.allume('ampoule'); } },
        { texte: "Et maintenant, éteins la lampe avec l'INTERRUPTEUR.",
          aide: "Touche encore le levier.",
          test: function (J) { return J.eteint('ampoule'); } }
      ],
      fin: "L'interrupteur ouvre et ferme la boucle. Sans lui, la lampe ne peut plus s'éteindre !" },

    { id: '9-5', chap: 8, titre: 'Deux pannes',
      pieces: [{ id: 'P', type: 'pile', x: 1, y: 5, fixe: true }, { id: 'A', type: 'ampoule', x: 9, y: 2, fixe: true }, { id: 'F', type: 'fusible', x: 5, y: 5, grille: true }],
      fils: [{ a: 'P:p', b: 'F:a', c: 'r' }, { a: 'F:b', b: 'A:p', c: 'r' }],
      biblio: [{ type: 'fusible', n: 1 }],
      etapes: [{
        texte: "Deux pannes ! Le circuit est cassé à deux endroits. Trouve-les et répare-les toutes les deux !",
        zone: "Il y a un objet grillé au milieu, et un fil qui manque quelque part.",
        aide: "Remplace le fusible grillé par un neuf, puis relie le moins de la pile à l'autre borne de la lampe.",
        test: function (J) { return J.intact('fusible') && J.allume('ampoule'); }
      }],
      fin: "Deux pannes, deux réparations ! Un bon électricien vérifie tout le circuit, pas seulement un seul endroit." }
  ];
})(window.L);
