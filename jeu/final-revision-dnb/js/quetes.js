'use strict';
/* ---------- Quêtes annexes du Monde 1 (voir la trame) ----------
   Dans l'aventure : « ! » rouge au-dessus de qui propose une quête, « ? » jaune au-dessus de qui permet d'avancer.
   Dans les dialogues, un passage entre { et } s'écrit en rouge : c'est ce qu'il faut retenir de la mission.
   G.quetes[id] = 1 : terminée · G.quetes['+' + id] = 1 : acceptée, elle est dans l'application Quêtes.
   Pour en ajouter une : une ligne dans QUETES, et un appel à donneQuete('id') dans le dialogue de qui la donne.
     qui   : personnage qui la donne        dispo : quand il la propose
     etape : ce qu'il reste à faire         cibles : personnages ou objets à marquer d'un « ? »
     prix  : la récompense                  suite : texte affiché quand elle continue dans un autre monde */
const PLANQUE = [-39.3, 8.2];
const nbPlumes = () => G.photos.filter(p => p.id.startsWith('plume')).length;
const QUETES = [
  { id: 'brioche', t: 'La brioche clandestine', qui: 'mamie', dispo: () => G.q >= 1, prix: 'Brioche tiède ×2', etape: () => 'Aide {Mamie Clafoutis} à adapter sa recette : {trois calculs de proportionnalité}. Elle est devant la boulangerie.', cibles: () => ['mamie'] },
  { id: 'carnet', t: 'Le carnet d’observation de Fenouil', qui: null, dispo: () => 0, prix: 'Éther ×2', etape: () => `Parle aux habitants qui ont pris de drôles d’habitudes, {dans la rue et à l’hôtel}, pour les photographier : {${nbScenes()} sur 4}.`, cibles: () => G.q >= 6 ? [] : ['colette', 'noe', 'basile', 'hector'].filter(k => !G.photos.some(p => p.id === (k === 'hector' ? 'mur' : k))), suite: () => G.q >= 6 ? 'Les écrans sont revenus en ville. Fenouil continue son carnet {aux Monts Triangles}.' : '' },
  { id: 'poule', t: 'Où est passée la poule royale ?', qui: 't2', dispo: () => aTel(), prix: 'La vérité sur le décret', etape: () => G.m2 >= 1 && nbPlumes() ? 'Une autre plume dorée se cache {au sud des alpages de Thalès}, aux Monts Triangles.' : 'Cherche {une plume dorée} dans {la clairière au nord des plaines}, de l’autre côté du pont, et prends-la en photo.', cibles: () => ['plume', 'plume2'], suite: () => nbPlumes() && (!(G.m2 >= 1) || G.photos.some(p => p.id === 'plume2')) ? `Plumes photographiées : {${nbPlumes()} sur 11}. Il y en a une dans chaque monde, la suite est ${nbPlumes() > 1 ? 'à l’Imprimerie des Lettres' : 'aux Monts Triangles'}.` : '' },
  { id: 'ligue', t: 'La Ligue du Goûter', qui: 'noe', dispo: () => aTel(), prix: 'Potion ×3 et 60 écus', etape: () => 'Trouve {la planque de la Ligue}, sous {la plaque d’égout à l’ouest de la place}, et donne {le mot de passe}.', cibles: () => ['planque'] },
  { id: 'bottes', t: 'Les Bottes à ressort', qui: 'gaspard', dispo: () => G.q >= 6, prix: 'Bottes à ressort ×3', etape: () => (G.mat.ressort || 0) < 3 ? `Bats des Gélous dans les plaines pour trouver {3 ressorts} : {${G.mat.ressort || 0} sur 3}.` : 'Tu as les 3 ressorts. Retourne voir {Gaspard à la forge} pour {un calcul juste}.', cibles: () => (G.mat.ressort || 0) < 3 ? [] : ['gaspard'] },
  { id: 'defi', t: 'Le défi d’Ada Courbe', qui: 'ada2', dispo: () => G.q >= 6, prix: 'Appeler Ada Courbe en combat', etape: () => rangDe('ada') < 2 ? `Entraîne-toi en combat : encore {${Math.max(0, MAITRISE - reussites())} bonnes réponses} sur les fonctions, puis reviens dans {la Salle des profs}.` : 'Réussis {cinq questions} avec Ada, dans {la Salle des profs}, sous la trappe près de la boulangerie.', cibles: () => rangDe('ada') < 2 ? [] : ['ada2'] },
  // Monde 2
  { id: 'carnet2', t: 'Le carnet de Fenouil, tome 2', qui: null, dispo: () => 0, prix: 'Brioche tiède ×3', etape: () => `Photographie les habitants bizarres {du village de Haute-Pente} : {${nbScenes2()} sur 3}.`, cibles: () => G.m2 >= 11 ? [] : Object.keys(SCENES2).filter(k => !G.photos.some(p => p.id === k)), suite: () => G.m2 >= 11 ? 'Les écrans sont revenus à Haute-Pente aussi. La suite {à l’Imprimerie des Lettres}.' : '' },
  { id: 'ligue2', t: 'La planque des Monts', qui: 'lison', dispo: () => G.m2 >= 2, prix: 'Éther ×3 et 150 écus', etape: () => 'Donne {le mot de passe} sous {la plaque ronde, au sud de la gare de Haute-Pente}. Révise {les carrés et les racines carrées}.', cibles: () => ['planque2'] },
  { id: 'luge', t: 'La piste de luge clandestine', qui: 'tartiflette', dispo: () => G.m2 >= 4, prix: 'Luge de poche ×3', etape: () => 'Aide {la duchesse Tartiflette} à calculer {ses vitesses et ses temps de descente}. Elle est devant son manoir.', cibles: () => ['tartiflette'] },
  { id: 'cloture', t: 'La clôture d’équerre', qui: 'eglantine', dispo: () => G.m2 >= 7, prix: 'Écharpe de laine ×3', etape: () => 'Vérifie {trois angles droits} pour {Églantine}, la bergère de la vallée, avec {la réciproque de Pythagore}.', cibles: () => ['eglantine'] },
  { id: 'rails', t: 'La télécabine de Marius', qui: 'marius', dispo: () => G.m2 >= 8, prix: 'La télécabine, pour voyager plus vite', etape: () => 'Prouve que {trois paires de câbles sont parallèles, ou non}, avec {la réciproque de Thalès}. Marius est au village, près de la gare.', cibles: () => ['marius'] },
  { id: 'epee', t: 'L’Épée-équerre', qui: null, dispo: () => 0, prix: 'Épée-équerre', etape: () => (G.mat.corne || 0) < 3 ? `Bats des {Équerriers}, n’importe où dans les Monts : chacun donne {une corne}. Tu en as {${G.mat.corne || 0} sur 3}.` : 'Tu as les 3 cornes. Retourne voir {Gaspard à la forge}, à Croustillac, pour {une lame juste}.', cibles: () => (G.mat.corne || 0) < 3 ? [] : ['gaspard'] },
  { id: 'defi2', t: 'Le défi de Théo Rhème', qui: 'theo2', dispo: () => G.m2 >= 11, prix: 'Appeler Théo Rhème en combat', etape: () => rangDe('theo') < 2 ? `Entraîne-toi : encore {${resteMaitrise('theo')} bonnes réponses} sur les triangles, puis reviens dans {la Salle des profs}.` : 'Réussis {six questions} avec Théo, dans {la Salle des profs}.', cibles: () => rangDe('theo') < 2 ? [] : ['theo2'] }
];
const FINIE = { bottes: () => G.gear.includes('bottes'), defi: () => rangDe('ada') > 2, defi2: () => rangDe('theo') > 2, epee: () => G.gear.includes('epeequerre') };
const quete = id => QUETES.find(q => q.id === id);
const queteFinie = q => !!G.quetes[q.id] || !!(FINIE[q.id] && FINIE[q.id]());
const quetePrise = q => !!G.quetes['+' + q.id] || queteFinie(q);
const queteEnPause = q => !!(q.suite && q.suite());
const rouge = t => t.replace(/\{/g, '<b class="mission">').replace(/\}/g, '</b>');

/* Ajoute une quête à l'application Quêtes, une seule fois */
function donneQuete(id) {
  const q = quete(id); if (quetePrise(q)) return false; G.quetes['+' + id] = 1; (G.quetes.neuves = G.quetes.neuves || []).push(id); Son.joue('niveau'); toast(`Nouvelle quête : <b>${q.t}</b><br>${rouge(q.etape())}`, 4.2); majTel(); save(); return true;
}
/* Le carnet de Fenouil commence avec le téléphone : personne ne le donne dans la rue */
function verifieQuetes() { if (aTel() && G.q < 6 && !quetePrise(quete('carnet'))) { donneQuete('carnet'); } if (nbPlumes() && !quetePrise(quete('poule'))) donneQuete('poule'); }

/* ----- Repères au-dessus des têtes ----- */
const signe = (t, f, c) => canvasTex(96, 112, k => { k.fillStyle = '#fff'; k.beginPath(); k.arc(48, 46, 42, 0, 7); k.moveTo(30, 76); k.lineTo(48, 110); k.lineTo(66, 76); k.fill(); k.fillStyle = f; k.beginPath(); k.arc(48, 46, 35, 0, 7); k.fill(); k.fillStyle = c; k.font = '700 60px Fredoka,sans-serif'; k.textAlign = 'center'; k.fillText(t, 48, 67); });
const SIGNES = {}, Marques = { sprites: new Map(), points: [], t: 0, etat: new Map() };
/* id → '!' ou '?' pour tout le monde 1 ; une porte prend le repère de qui se trouve derrière */
Marques.calcule = function () {
  const E = this.etat = new Map(); for (const q of QUETES) { if (queteFinie(q)) continue; if (!quetePrise(q)) { if (q.qui && q.dispo()) E.set(q.qui, '!'); } else if (!queteEnPause(q)) for (const c of q.cibles()) if (!E.has(c)) E.set(c, '?'); }
  const Z = {}; for (const n of npcs) if (n.id && E.has(n.id) && !dehors(n.zone) && (!n.on || n.on())) Z[n.zone] = Z[n.zone] === '!' ? '!' : E.get(n.id); this.zones = Z;
};
Marques.maj = function (dt) {
  if ((this.t -= dt) < 0) { this.t = .4; this.calcule(); } this.points = []; for (const n of npcs) {
    const s = n.zone === G.zone && (!n.on || n.on()) && !G.busy ? (n.id && this.etat.get(n.id)) || (n.dest && this.zones && this.zones[n.dest]) : null; let m = this.sprites.get(n); if (!s) { if (m) m.visible = false; continue; }
    if (!m) { m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); m.renderOrder = 9; m.scale.set(.62, .72, 1); scene.add(m); this.sprites.set(n, m); } if (m.signe !== s) { m.signe = s; m.material.map = SIGNES[s] = SIGNES[s] || (s === '!' ? signe('!', '#d8304a', '#fff') : signe('?', '#ffcf3f', '#3a2a10')); m.material.needsUpdate = true; }
    m.visible = near !== n; m.position.set(n.x, heightAt(n.x, n.z) + (n.up || 0) + (n.h || 2) + .42 + Math.sin(TIME.value * 3.4) * .07, n.z); if (dehors(n.zone)) this.points.push([n.x, n.z, s]);
  }
};
Marques.cache = function () { this.sprites.forEach(m => { m.visible = false; }); };

/* ----- L'application Quêtes ----- */
function htmlQuetes() {
  const P = QUETES.filter(quetePrise), N = G.quetes.neuves || [], carte = q => { const f = queteFinie(q), p = !f && queteEnPause(q); return `<article class="${f ? 'fini' : ''}${N.includes(q.id) ? ' neuf' : ''}"><h3>${q.t}<i class="etat ${f ? 'f' : p ? 'p' : ''}">${f ? 'Terminée' : p ? 'À suivre' : 'En cours'}</i></h3>${f ? '' : `<p>${rouge(p ? q.suite() : q.etape())}</p>`}<p class="prix">Récompense : ${q.prix}</p></article>`; };
  const h = `<div class="qs"><article class="p"><h3>${mission()[0]}<i class="etat">Quête principale</i></h3><p>${mission()[1]}</p></article>${[...P.filter(q => !queteFinie(q)), ...P.filter(queteFinie)].map(carte).join('')}</div><p class="desc">Un <b class="mission">!</b> au-dessus d’un habitant ou d’une porte annonce une nouvelle quête.</p>`; G.quetes.neuves = []; return h;
}

/* ----- La Ligue du Goûter : Noé, puis le mot de passe à la plaque d'égout ----- */
async function noeQuete() {
  const n = byId('noe'), A = { noe: n.model, pip: player }; if (!quete('ligue').dispo() || quetePrise(quete('ligue'))) return;
  await talk([['noe', 'Attends. Approche. Tu sais garder un secret ?'], ['noe', 'Je dirige {la Ligue du Goûter}. On cache les consoles, les téléphones et les brioches avant que le Comité les trouve.', 'happy'], ['noe', 'Notre planque est sous {la plaque d’égout, à l’ouest de la place}. Il y a {un mot de passe}, et il change à chaque fois.'], ['pip', 'Un mot de passe comment ?', 'normal'], ['noe', 'Un nombre. À calculer. Comme ça, les Groins restent dehors.', 'happy']], A); donneQuete('ligue');
}
async function planque() {
  const A = { noe: byId('noe').model, pip: player }, q = quete('ligue'); if (!quetePrise(q)) return talk([[null, 'Une plaque d’égout. Ça sent la brioche. C’est curieux.']]); if (queteFinie(q)) return talk([['noe', 'Merci pour ton aide ! Reviens quand tu veux.', 'happy']], A);
  await talk([[null, 'Toc, toc, toc. Une petite voix monte des égouts.'], ['noe', 'Mot de passe ! C’est {l’image du nombre} qu’on te donne. Et parle doucement.']], A); if (await ask('Donner le mot de passe ?', ['Oui, je calcule', 'Plus tard']) !== 0) return;
  await exercices(() => qImage(2), 2, 'Le mot de passe', () => talk([['noe', 'Raté. Heureusement que c’est toi. On change de mot de passe, essaie encore.']], A));
  G.quetes.ligue = 1; G.items.potion = (G.items.potion || 0) + 3; G.gold += 60; Son.joue('coffre'); fx.burst(new V3(PLANQUE[0], .6, PLANQUE[1]), { n: 34, color: ['#ffd75e', '#fff', '#ff8fa8'], shape: 1, s: .4, speed: 4, up: 4 });
  await talk([['noe', 'C’est ça ! Bienvenue dans la Ligue. Voilà ta part du butin.', 'happy'], ['noe', 'On a une planque dans chaque monde. Si tu entends mâcher sous une plaque, c’est nous.']], A); toast('Reçu : <b>Potion ×3</b> et <b>60 écus</b>'); hudTeam(); save();
}
function addQuetes() {
  npcs.push({ x: -34, z: -12.4, zone: 'ext', dest: 'trone', h: 3.2 }); // repère sur la porte du château, sans action
  npcs.push({ id: 'planque', x: PLANQUE[0], z: PLANQUE[1], zone: 'ext', r: 1.5, h: 1, prompt: 'Écouter', talk: planque, on: () => aTel() }); const n = byId('noe'), t = n.talk; n.talk = async () => { await t(); await noeQuete(); };
  const g = byId('t2'), u = g.talk; g.talk = async () => { if (quetePrise(quete('poule')) || !quete('poule').dispo()) return u(); await talk([['garde', 'La poule royale a disparu la nuit où le décret est arrivé. Le roi est très inquiet.'], ['garde', 'Elle a filé vers {les plaines, de l’autre côté du pont}. Si tu trouves {une plume dorée}, on saura par où elle est passée.']], { garde: g.model, pip: player }); donneQuete('poule'); };
}
