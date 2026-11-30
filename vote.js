/* Photo of the year: voting inside the site.
   Votes are live, shared through the vote service in votes-api.js. */
(function () {
  "use strict";
  var site = window.SITE || {};
  var KEY = "tompics-vote", LOCAL = "tompics-vote-tally", MAX = 3;

  // every photo once, by id
  var byId = {};
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (typeof o.src === "string") {
      var m = o.src.match(/(photo-\d+)\.jpg$/);
      if (m && !byId[m[1]]) byId[m[1]] = o;
    }
    Object.keys(o).forEach(function (k) { walk(o[k]); });
  })(site);

  function read(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function mine() { var m = read(KEY, []); return Array.isArray(m) ? m : [m]; }
  var tally = {};
  function setMine(next) {
    write(KEY, next);
    window.TPVotes.cast(next).then(loadTally, function () {});
    renderPoty();
  }
  function loadTally() {
    return window.TPVotes.results().then(function (t) {
      if (JSON.stringify(t) === JSON.stringify(tally)) return;   // nothing new, leave it alone
      tally = t; renderPoty();
    }, function () {});
  }

  /* ---------- "Photo of the year" section ---------- */
  function renderPoty() {
    var box = document.querySelector("[data-poty]");
    if (!box) return;
    var t = tally, best = null, total = 0;
    Object.keys(t).forEach(function (id) {
      total += t[id];
      if (byId[id] && t[id] > 0 && (!best || t[id] > t[best])) best = id;
    });
    var cta = '<a class="yw-poty__cta" href="vote.html">' + (mine().length ? "Change your picks" : "Vote for your favourites") + ' →</a>';
    if (!best) {
      box.innerHTML = '<p class="yw-poty__lead">Voting is open. Pick up to three favourite photos and the winner goes up here.</p>' + cta;
      return;
    }
    var p = byId[best];
    box.innerHTML =
      '<figure class="yw-poty__print"><img src="' + p.src + '" alt="' + (p.alt || "") + '"></figure>' +
      '<div class="yw-poty__text"><p class="yw-poty__tag">Leading the vote</p>' +
      '<p class="yw-poty__place">' + (p.place || "") + '</p>' +
      '<p class="yw-poty__votes">' + t[best] + ' of ' + total + ' votes · ' + (p.date || "") + '</p>' + cta + '</div>';
  }

  /* ---------- "Pick" button in the full-screen viewer ---------- */
  function setupViewer() {
    var lb = document.querySelector(".yw-lb"), cap = lb && lb.querySelector(".yw-lb__caption");
    var stage = lb && lb.querySelector(".yw-lb__stage");
    if (!cap || !stage) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "yw-pick";
    cap.appendChild(btn);
    var current = null;
    function sync() {
      var img = stage.querySelector("img");
      var m = img && (img.currentSrc || img.src || "").match(/(photo-\d+)\.(jpg|webp)/);
      current = m ? m[1] : null;
      btn.hidden = !current;
      if (!current) return;
      var picked = mine().indexOf(current) > -1;
      btn.classList.toggle("is-on", picked);
      btn.setAttribute("aria-pressed", picked ? "true" : "false");
      btn.textContent = picked ? "★ Picked" : (mine().length >= MAX ? "☆ 3 picked already" : "☆ Pick for photo of the year");
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!current) return;
      var m = mine(), i = m.indexOf(current);
      if (i > -1) m.splice(i, 1);
      else if (m.length < MAX) m.push(current);
      else return;
      setMine(m); sync();
      btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
    });
    new MutationObserver(sync).observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    sync();
  }

  /* floating "Vote" pill: appears after the intro, steps aside at the vote section */
  function setupPill() {
    var pill = document.createElement("a");
    pill.className = "yw-votepill"; pill.href = "vote.html";
    pill.innerHTML = '<span class="star" aria-hidden="true">★</span> Vote for photo of the year';
    document.body.appendChild(pill);
    var sec = document.getElementById("vote"), ticking = false;
    function update() {
      ticking = false;
      var intro = document.querySelector(".yw-intro");
      var past = !document.documentElement.classList.contains("yw-autoplay") &&
        (intro ? intro.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 1.2);
      var r = sec && sec.getBoundingClientRect();
      var atVote = r && r.top < window.innerHeight * 0.8 && r.bottom > 0;
      var on = past && !atVote;
      pill.classList.toggle("is-on", on);
      pill.tabIndex = on ? 0 : -1;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function start() { renderPoty(); setupViewer(); setupPill(); loadTally(); setInterval(loadTally, 15000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.addEventListener("storage", renderPoty);

})();
