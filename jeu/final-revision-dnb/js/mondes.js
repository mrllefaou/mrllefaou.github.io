'use strict';
/* ---------- Les mondes du jeu : un monde par grand thème du brevet, une mécanique de combat par monde (k) ---------- */
const MONDES = [
  { n: 'Les Plaines de Fonctia', th: 'Les fonctions', d: 'Images, antécédents, tableaux et lecture graphique', ouvert: 1, m: MONDE1, k: ['La barrière', 'Chaque bonne réponse brise une gemme du dôme'] },
  { n: 'Les Monts Triangles', th: 'Les triangles', d: 'Pythagore, Thalès et leurs réciproques', ouvert: 1, m: MONDE2, k: ['Le contre', 'La bonne réponse renvoie le gros coup de l’ennemi'] },
  { n: 'L’Imprimerie des Lettres', th: 'Le calcul littéral', d: 'Développer, factoriser, réduire', ouvert: 1, m: MONDE3, k: ['La fusion', 'Factoriser unit les attaques, développer partage un sort'] },
  { n: 'L’Observatoire des Angles', th: 'La trigonométrie', d: 'Cosinus, sinus et tangente', ouvert: 1, m: MONDE4, k: ['Le grappin', 'Le bon angle fait descendre un ennemi perché'] },
  { n: 'Le Bazar de Statistia', th: 'Statistiques et pourcentages', d: 'Moyenne, médiane, étendue, évolutions', ouvert: 1, m: MONDE5, k: ['L’analyse', 'Un calcul juste protège l’équipe ou dégonfle un ennemi'] },
  { n: 'Les Îles aux Solides', th: 'La géométrie dans l’espace', d: 'Volumes, sections et repérage', k: ['Le point faible', 'La bonne section montre où frapper'] },
  { n: 'Le Désert des Inconnues', th: 'Les équations', d: 'Résoudre et mettre un problème en équation', k: ['La balance', 'Résoudre l’équation libère un allié prisonnier'] },
  { n: 'La Fête du Hasard', th: 'Les probabilités', d: 'Chances, tirages, arbres', k: ['Le pari', 'Calcule tes chances avant de choisir ton attaque'] },
  { n: 'La Cité des Droites', th: 'Fonctions affines et linéaires', d: 'Droites, coefficients et proportionnalité', k: ['Le tir', 'Règle la droite pour toucher plusieurs ennemis'] },
  { n: 'La Galerie des Reflets', th: 'Les transformations', d: 'Symétries, translations, rotations, homothéties', k: ['Le déplacement', 'La bonne image te place hors de portée des coups'] },
  { n: 'Les Grottes des Puissances', th: 'Les puissances', d: 'Calculs de puissances et écriture scientifique', k: ['La surcharge', 'Chaque réponse multiplie le coup : frapper ou continuer ?'] },
  { n: 'Le Palais du Brevet', th: 'Toute l’année', d: 'Le grand défi final', k: ['Le mélange', 'Toutes les mécaniques, dans un même combat'] }
];
/* La mécanique d'un combat vient du monde où il a lieu */
const MECA_BIOME = {}; // arènes à part : { nom: mécanique }
const mecaDe = biome => MECA_BIOME[biome] ? MECA_BIOME[biome] : Suite.mecaDe(biome) ? Suite.mecaDe(biome) : ['souk', 'criee', 'gazette', 'chambre'].includes(biome) ? 'analyse' : ['lunettes', 'girouettes', 'belvedere', 'coupole'].includes(biome) ? 'grappin' : ['rue', 'affiches', 'port', 'presse'].includes(biome) ? 'fusion' : ['alpage', 'dore', 'col', 'fort'].includes(biome) ? 'contre' : 'barriere';
