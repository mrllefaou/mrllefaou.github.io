/* ===== Style « cahier » : titre surligné + post-it dans le bandeau du haut =====
   Le post-it reprend les chiffres du sous-titre (« 9 chapitres », « 10 questions »…)
   ou le texte de l'attribut data-postit du bandeau (« 12 chapitres | 36 QCM »). */
(function () {
  function demarrer() {
    var hero = document.querySelector('body.cahier .hero');
    if (!hero || hero.querySelector('.postit')) return;

    /* Couleur : celle du bandeau d'origine (1re couleur du dégradé), sinon celle de la rubrique */
    var defauts = { snt: '#2563eb', maths: '#ea580c', orientation: '#0d9488', jeu: '#db2777' };
    var m = (hero.getAttribute('style') || '').match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/);
    var rubrique = (location.pathname.match(/\/(snt|maths|orientation|jeu)\//) || [])[1];
    var couleur = m ? m[0] : defauts[rubrique];
    if (couleur) hero.style.setProperty('--hero-c', couleur);

    /* Surligneur sur le titre */
    var h1 = hero.querySelector('h1');
    if (h1 && !h1.querySelector('.surligne')) {
      var span = document.createElement('span');
      span.className = 'surligne';
      while (h1.firstChild) span.appendChild(h1.firstChild);
      h1.appendChild(span);
    }

    /* Contenu du post-it */
    var lignes = [];
    var attr = hero.getAttribute('data-postit');
    var meta = hero.querySelector('.meta');
    if (attr) {
      lignes = attr.split('|');
    } else if (meta) {
      var morceaux = meta.textContent.split('·');
      var garde = [];
      morceaux.forEach(function (t) {
        t = t.trim();
        if (/^\d/.test(t) && lignes.length < 2 && t.length <= 22) lignes.push(t);
        else if (t) garde.push(t);
      });
      if (lignes.length && garde.length) meta.textContent = garde.join(' · ');
      else if (lignes.length && !garde.length) meta.textContent = '';
    }
    if (hero.hasAttribute('data-postit-jeux')) {
      var n = document.querySelectorAll('.jeu-card').length;
      if (n) lignes = [n + ' jeux', document.querySelectorAll('.rayon').length + ' notions'];
    }
    lignes = lignes.map(function (t) { return t.trim(); }).filter(Boolean);
    if (meta && !meta.textContent.trim()) meta.remove();
    if (!lignes.length) return;

    var postit = document.createElement('p');
    postit.className = 'postit';
    lignes.forEach(function (t, i) {
      var l = document.createElement('span');
      l.className = i === 0 ? 'gros' : 'petit';
      l.textContent = t;
      postit.appendChild(l);
    });
    var angles = ['-2.5deg', '2deg', '-1.5deg', '2.5deg'];
    postit.style.setProperty('--postit-angle', angles[(location.pathname.length) % angles.length]);
    hero.appendChild(postit);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
