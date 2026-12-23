'use strict';
/* ---------- Les mondes du jeu : un monde par grand thème du brevet ---------- */
const MONDES = [
  { n: 'Les Plaines de Fonctia', th: 'Les fonctions', d: 'Images, antécédents, tableaux et lecture graphique', ouvert: 1, m: MONDE1 },
  { n: 'Les Monts Triangles', th: 'Les triangles', d: 'Thalès, sa réciproque et la trigonométrie' },
  { n: 'Le Désert des Inconnues', th: 'Le calcul littéral', d: 'Développer, factoriser, résoudre des équations' },
  { n: 'Les Îles aux Solides', th: 'L’espace et les transformations', d: 'Volumes, sections, homothéties, rotations, pavages' },
  { n: 'Les Grottes des Puissances', th: 'Les puissances', d: 'Calculs de puissances et écriture scientifique' },
  { n: 'La Cité des Droites', th: 'Fonctions affines et linéaires', d: 'Avec des rappels sur les fonctions' },
  { n: 'La Fête du Hasard', th: 'Statistiques et probabilités', d: 'Moyenne, médiane, étendue, chances' },
  { n: 'Le Palais du Brevet', th: 'Toute l’année', d: 'Le grand défi final' }
];
const VUES = [ // petits paysages : [ciel haut, ciel bas, formes]
  ['#58b6f5', '#d8f5ff', '<path d="M0 74q40-26 90-8t110-10v44H0z" fill="#a5e874"/><path d="M0 86q60-16 110-4t90-6v24H0z" fill="#6cc452"/><path d="M14 70Q50 8 86 62T170 34" fill="none" stroke="#e8384f" stroke-width="5" stroke-linecap="round"/><circle cx="86" cy="62" r="6" fill="#fff" stroke="#e8384f" stroke-width="3"/>'],
  ['#7fa8e8', '#f0f6ff', '<path d="M-10 100L50 22l60 78z" fill="#6f86c4"/><path d="M50 22l18 24-12 6-8-6-14 4z" fill="#fff"/><path d="M80 100l56-66 60 66z" fill="#8fa6dd"/><path d="M136 34l16 18-14 4-8-4-10 2z" fill="#fff"/><path d="M0 100l28-24 40 24z" fill="#51689f"/>'],
  ['#ffb35c', '#ffe9b8', '<circle cx="152" cy="30" r="15" fill="#fff3c0"/><path d="M0 76q50-24 100-4t100-8v36H0z" fill="#f0b25a"/><path d="M0 90q70-20 200-2v12H0z" fill="#d98f3e"/><path d="M40 76V46m0 14H28V50m12 18h12V54" stroke="#3f9a55" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['#8a9cf5', '#ffe0f0', '<ellipse cx="54" cy="62" rx="36" ry="9" fill="#7fd86c"/><path d="M20 64q34 40 68 0z" fill="#a5784f"/><circle cx="54" cy="42" r="15" fill="#ff8a7a"/><ellipse cx="140" cy="48" rx="34" ry="8" fill="#7fd86c"/><path d="M108 50q32 38 64 0z" fill="#a5784f"/><path d="M128 20h22v22h-22z" fill="#5aa8f0"/><path d="M128 20l8-7h22l-8 7zM150 20l8-7v22l-8 7z" fill="#2f78c9"/>'],
  ['#1f1740', '#4a2f86', '<path d="M0 0h200v18l-18 16-14-14-20 26-18-24-24 14-22-20-20 30-20-28-22 12L0 20z" fill="#140d2e"/><path d="M0 100V78l200 4v18z" fill="#140d2e"/><path d="M40 82l8-26 9 26zM60 82l10-42 12 42zM86 82l14-60 16 60z" fill="#4fe0f0"/><path d="M100 22l16 60h-14z" fill="#1fa3d0"/>'],
  ['#5fd0c0', '#eafff6', '<path d="M12 100V54h22v46zM44 100V38h20v62zM150 100V46h26v54z" fill="#3a6fb8"/><path d="M80 100V60h24v40zM118 100V30h20v70z" fill="#5a92dd"/><path d="M0 92L200 22" stroke="#ff7a4f" stroke-width="6"/><path d="M0 98L200 98" stroke="#2b4a80" stroke-width="6"/>'],
  ['#3a2a7a', '#f0689a', '<circle cx="66" cy="50" r="32" fill="none" stroke="#ffe066" stroke-width="5"/><path d="M34 50h64M66 18v64M43 27l46 46M89 27L43 73" stroke="#ffe066" stroke-width="3"/><path d="M50 100l16-50 16 50" fill="none" stroke="#fff" stroke-width="5"/><path d="M122 58h34v34h-34z" fill="#fff"/><circle cx="131" cy="67" r="4"/><circle cx="147" cy="83" r="4"/><circle cx="139" cy="75" r="4"/>'],
  ['#14184a', '#6a5ad0', '<circle cx="24" cy="20" r="2" fill="#fff"/><circle cx="170" cy="16" r="2.5" fill="#fff"/><circle cx="150" cy="44" r="1.6" fill="#fff"/><circle cx="50" cy="40" r="1.6" fill="#fff"/><path d="M50 100V60h16v40zM134 100V60h16v40zM76 100V44h48v56z" fill="#fff0c0"/><path d="M46 62l12-22 12 22zM130 62l12-22 12 22zM70 46l30-34 30 34z" fill="#ffc53a"/><path d="M92 100V80q8-10 16 0v20z" fill="#7a4ac0"/>']
];
async function carteMondes() {
  const w = $('mondes'); w.innerHTML = '<div><h2>La carte des mondes</h2><p>Huit mondes à libérer, un par thème du brevet.</p></div>'; const g = el('div', 'grille', '', w.firstChild);
  g.innerHTML = MONDES.map((m, i) => `<article class="${m.ouvert ? 'ouvert' : ''}"><svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ci${i}" x2="0" y2="1"><stop stop-color="${VUES[i][0]}"/><stop offset="1" stop-color="${VUES[i][1]}"/></linearGradient></defs><rect width="200" height="100" fill="url(#ci${i})"/>${VUES[i][2]}</svg><div><h3>${i + 1}. ${m.n}</h3><b>${m.th}</b><p>${m.d}</p>${m.ouvert ? '' : '<em>Bientôt</em>'}</div></article>`).join('');
  const l = el('div', 'list', '', w.firstChild); w.classList.add('on'); await choose(l, [{ html: 'Retour' }]); w.classList.remove('on');
}
