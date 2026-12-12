/* ===== Éditeur Python intégré au site =====
   Remplace les éditeurs extérieurs : tout s'exécute dans le navigateur, sans service tiers.
   - Moteur Python : Skulpt (licence MIT), hébergé sur le site, chargé au premier clic sur « Exécuter ».
   - Éditeur : CodeMirror 5 (licence MIT), hébergé sur le site.
   Utilisation dans une page :
     <div class="pyed"><textarea class="pyed-src">print("Bonjour")</textarea></div>
     <script src="../commun/pyed.js" defer></script>
   Les modifications de l'élève sont gardées dans le navigateur (stockage local) ;
   le bouton « Code de départ » remet le programme d'origine. */
(function () {
  "use strict";
  var script = document.currentScript;
  var BASE = script ? script.src.replace(/pyed\.js(\?.*)?$/, "") + "python/" : "../commun/python/";
  var CLE = "pyed:" + location.pathname + ":";

  function charger(src) {
    return new Promise(function (ok, ko) {
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error("Impossible de charger " + src)); };
      document.head.appendChild(s);
    });
  }
  function css(href) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }

  var moteur = null;
  function chargerMoteur() {
    if (!moteur) moteur = charger(BASE + "skulpt.min.js").then(function () { return charger(BASE + "skulpt-stdlib.js"); }).then(corrigerFlottants);
    return moteur;
  }

  /* Affichage des flottants comme le vrai Python (75.4 et non 75.40000000000001) :
     plus courte écriture qui redonne le même nombre, notation scientifique hors de [1e-4 ; 1e16[. */
  function reprFlottant(x) {
    if (isNaN(x)) return "nan";
    if (!isFinite(x)) return x > 0 ? "inf" : "-inf";
    if (x === 0) return (1 / x < 0) ? "-0.0" : "0.0";
    var ex = x.toExponential(), m = /^(-?)(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(ex);
    var signe = m[1], chiffres = m[2] + (m[3] || ""), e = +m[4];
    if (e >= -4 && e < 16) {
      var s;
      if (e >= 0) {
        if (chiffres.length <= e + 1) s = chiffres + "0".repeat(e + 1 - chiffres.length) + ".0";
        else s = chiffres.slice(0, e + 1) + "." + chiffres.slice(e + 1);
      } else s = "0." + "0".repeat(-e - 1) + chiffres;
      return signe + s;
    }
    var mant = chiffres.length > 1 ? chiffres[0] + "." + chiffres.slice(1) : chiffres;
    return signe + mant + "e" + (e < 0 ? "-" : "+") + String(Math.abs(e)).padStart(2, "0");
  }
  function corrigerFlottants() {
    var P = Sk.builtin.float_.prototype;
    P.$r = function () { return new Sk.builtin.str(reprFlottant(this.v)); };
    if (P.tp$str) P.tp$str = P.$r;
  }

  /* Messages d'erreur expliqués en français */
  function expliquer(msg, code) {
    var m = String(msg), ligne = (m.match(/on line (\d+)/) || [])[1], aide = "";
    if (ligne && code && /bad input/.test(m)) {
      var L = code.split("\n"), avant = (L[ligne - 2] || "").replace(/#.*$/, "").trim(), ici = L[ligne - 1] || "";
      var indAvant = ((L[ligne - 2] || "").match(/^\s*/) || [""])[0].length, indIci = (ici.match(/^\s*/) || [""])[0].length;
      if (/:$/.test(avant) && indIci <= indAvant) m = m.replace(/SyntaxError: bad input/, "IndentationError: bloc non indenté");
      else if (!/:$/.test(avant) && indIci > indAvant && avant) m = m.replace(/SyntaxError: bad input/, "IndentationError: indentation inattendue");
    }
    if (/IndentationError|expected an indented block|unindent/i.test(m)) aide = "Problème d’indentation : après une ligne qui finit par « : » (if, else, while, for, def…), les lignes du bloc doivent être décalées vers la droite (4 espaces ou la touche Tab).";
    else if (/SyntaxError|bad input|invalid syntax|EOF/i.test(m)) aide = "Erreur de syntaxe : vérifie les parenthèses, les guillemets, les deux-points « : » en fin de ligne et l’orthographe des mots-clés.";
    else if (/NameError/.test(m)) { var n = (m.match(/name '([^']+)'/) || [])[1]; aide = "Python ne connaît pas " + (n ? "« " + n + " »" : "ce nom") + " : variable pas encore créée, faute de frappe, ou guillemets oubliés autour d’un texte ?"; }
    else if (/TypeError/.test(m)) aide = "Erreur de type : tu mélanges peut-être du texte et des nombres (pense à int() ou float() après un input()).";
    else if (/ValueError/.test(m)) aide = "Valeur incorrecte : par exemple int() ne peut pas convertir un texte comme « bonjour » ou un nombre à virgule en entier.";
    else if (/ZeroDivisionError/.test(m)) aide = "Division par zéro : c’est impossible, même pour Python !";
    else if (/IndexError/.test(m)) aide = "Indice hors de la liste : les indices commencent à 0 et s’arrêtent à len(liste) − 1.";
    else if (/TimeLimitError|arrêté/i.test(m)) aide = "";
    return { brut: m, ligne: ligne, aide: aide };
  }

  function creer(bloc, index) {
    var src = bloc.querySelector("textarea.pyed-src");
    if (!src) return;
    var depart = src.value.replace(/\s+$/, "") + "\n";
    var id = bloc.dataset.id || String(index), cle = CLE + id, sauve = null;
    try { sauve = localStorage.getItem(cle); } catch (e) {}

    bloc.innerHTML =
      '<div class="pyed-bar">' +
        '<button type="button" class="pyed-run" title="Exécuter (Ctrl + Entrée)">▶ Exécuter</button>' +
        '<button type="button" class="pyed-stop" hidden>■ Arrêter</button>' +
        '<span class="pyed-sp"></span>' +
        '<button type="button" class="pyed-reset" title="Remettre le programme de départ">↺ Code de départ</button>' +
        '<button type="button" class="pyed-dl" title="Télécharger le programme">⬇ .py</button>' +
      "</div>" +
      '<div class="pyed-code"></div>' +
      '<div class="pyed-console" aria-live="polite"><div class="pyed-titre">Console</div><pre class="pyed-out"></pre></div>';
    var zone = bloc.querySelector(".pyed-code"), out = bloc.querySelector(".pyed-out");
    var bRun = bloc.querySelector(".pyed-run"), bStop = bloc.querySelector(".pyed-stop");

    var ed;
    if (window.CodeMirror) {
      ed = CodeMirror(zone, {
        value: sauve !== null ? sauve : depart, mode: "python", lineNumbers: true, indentUnit: 4, tabSize: 4,
        indentWithTabs: false, viewportMargin: Infinity,
        extraKeys: { Tab: function (cm) { if (cm.somethingSelected()) cm.indentSelection("add"); else cm.replaceSelection("    ", "end"); }, "Shift-Tab": "indentLess", "Ctrl-Enter": function () { lancer(); }, "Cmd-Enter": function () { lancer(); } }
      });
    } else {
      var ta = document.createElement("textarea"); ta.className = "pyed-ta"; ta.spellcheck = false; ta.value = sauve !== null ? sauve : depart; zone.appendChild(ta);
      ed = { getValue: function () { return ta.value; }, setValue: function (v) { ta.value = v; }, on: function (e, f) { ta.addEventListener("input", f); } };
    }
    ed.on("change", function () { try { var v = ed.getValue(); if (v === depart) localStorage.removeItem(cle); else localStorage.setItem(cle, v); } catch (e) {} });

    var stop = false, enCours = false;
    function ecrire(t, cls) {
      var s = document.createElement("span"); if (cls) s.className = cls; s.textContent = t; out.appendChild(s);
      if (out.childNodes.length > 4000) out.removeChild(out.firstChild);
      out.scrollTop = out.scrollHeight;
    }
    function demander(invite) {
      return new Promise(function (ok, ko) {
        if (invite) ecrire(String(invite));
        var inp = document.createElement("input"); inp.className = "pyed-in"; inp.setAttribute("aria-label", "Réponse au programme");
        out.appendChild(inp); out.scrollTop = out.scrollHeight; inp.focus();
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { var v = inp.value; out.removeChild(inp); ecrire(v + "\n", "pyed-saisie"); ok(v); }
        });
        attenteInput = function () { if (inp.parentNode) out.removeChild(inp); ko(new Error("Programme arrêté")); };
      });
    }
    var attenteInput = null;

    function lancer() {
      if (enCours) return;
      enCours = true; stop = false; out.textContent = "";
      bRun.disabled = true; bStop.hidden = false;
      ecrire("Chargement de Python…", "pyed-info");
      chargerMoteur().then(function () {
        out.textContent = "";
        Sk.configure({
          output: function (t) { ecrire(t); },
          read: function (f) { if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[f] === undefined) throw new Error("Fichier introuvable : " + f); return Sk.builtinFiles.files[f]; },
          inputfun: demander, inputfunTakesPrompt: true,
          __future__: Sk.python3, killableWhile: true, killableFor: true, yieldLimit: 50, execLimit: null
        });
        return Sk.misceval.asyncToPromise(function () {
          return Sk.importMainWithBody("<stdin>", false, ed.getValue(), true);
        }, { "*": function () { if (stop) throw new Error("Programme arrêté"); } });
      }).then(function () {
        ecrire("\n— Fin du programme —\n", "pyed-info");
      }).catch(function (err) {
        var e = expliquer(err && err.toString ? err.toString() : err, ed.getValue());
        if (/arrêté/.test(e.brut)) ecrire("\n■ Programme arrêté.\n", "pyed-info");
        else {
          ecrire("\n" + e.brut.replace(/ on line \d+/, "") + (e.ligne ? " (ligne " + e.ligne + ")" : "") + "\n", "pyed-err");
          if (e.aide) ecrire("💡 " + e.aide + "\n", "pyed-aide");
        }
      }).then(function () {
        enCours = false; bRun.disabled = false; bStop.hidden = true; attenteInput = null;
      });
    }
    bRun.addEventListener("click", lancer);
    bStop.addEventListener("click", function () { stop = true; if (attenteInput) attenteInput(); });
    bloc.querySelector(".pyed-reset").addEventListener("click", function () {
      if (ed.getValue() === depart) return;
      var b = this;
      if (!b.dataset.arme) { b.dataset.arme = "1"; b.textContent = "Effacer tes modifications ?"; setTimeout(function () { delete b.dataset.arme; b.textContent = "↺ Code de départ"; }, 3000); return; }
      delete b.dataset.arme; b.textContent = "↺ Code de départ"; ed.setValue(depart);
    });
    bloc.querySelector(".pyed-dl").addEventListener("click", function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ed.getValue()], { type: "text/x-python" }));
      a.download = (bloc.dataset.fichier || "programme") + ".py"; document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* Anciens éditeurs create.withcode.uk encore présents dans un contenu ajouté après coup
     (devoirs déverrouillés par mot de passe) : remplacés par l'éditeur intégré, à partir de
     la copie des programmes hébergée sur le site (python/withcode.json). Aucun appel à withcode. */
  function trouver(racine, sel) {
    var l = [].slice.call(racine.querySelectorAll(sel));
    if (racine.matches && racine.matches(sel)) l.unshift(racine);
    return l;
  }
  var RE_WC = /create\.withcode\.uk\/(?:embed|python|run)\/([A-Za-z0-9]+)/;
  var tableWc = null;
  function convertirWithcode(racine) {
    var cadres = trouver(racine, "iframe").filter( function (f) {
      return RE_WC.test(f.getAttribute("src") || f.getAttribute("data-src") || "");
    });
    if (!cadres.length) return Promise.resolve();
    if (!tableWc) tableWc = fetch(BASE + "withcode.json").then(function (r) { return r.json(); }).catch(function () { return {}; });
    return tableWc.then(function (codes) {
      cadres.forEach(function (f) {
        var ident = RE_WC.exec(f.getAttribute("src") || f.getAttribute("data-src"))[1];
        if (!(ident in codes)) {
          /* Programme absent de la copie : l'ancien éditeur est gardé tel quel */
          console.warn("pyed : programme withcode inconnu", ident);
          if (!f.getAttribute("src") && !f.closest(".wc")) f.setAttribute("src", f.getAttribute("data-src"));
          return;
        }
        var cible = f.closest(".wc") || f;
        var bloc = document.createElement("div");
        bloc.className = "pyed"; bloc.dataset.id = ident; bloc.dataset.fichier = ident;
        var ta = document.createElement("textarea");
        ta.className = "pyed-src"; ta.setAttribute("aria-label", "Programme Python"); ta.value = codes[ident];
        bloc.appendChild(ta);
        cible.parentNode.replaceChild(bloc, cible);
      });
    });
  }

  var cmPret = null;
  function init(racine) {
    racine = racine && racine.querySelectorAll ? racine : document;
    return convertirWithcode(racine).then(function () {
      var blocs = trouver(racine, ".pyed").filter( function (b) { return !b.dataset.pyedPret; });
      if (!blocs.length) return;
      blocs.forEach(function (b) { b.dataset.pyedPret = "1"; });
      if (!cmPret) { css(BASE + "codemirror.css"); cmPret = charger(BASE + "codemirror.min.js").catch(function () {}); }
      return cmPret.then(function () { blocs.forEach(creer); });
    });
  }
  window.PyEd = { init: init };

  function demarrer() {
    init(document);
    /* Contenu inséré plus tard (sujet de devoir déchiffré) */
    new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType === 1 && (n.matches(".pyed, iframe") || n.querySelector(".pyed, iframe"))) init(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
