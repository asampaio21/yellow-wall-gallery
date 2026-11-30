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
  /* saves the picks; if the vote service can't be reached the picks go back to
     what they were, so the page never claims a vote that wasn't counted */
  function setMine(next) {
    var prev = mine();
    write(KEY, next);
    renderPoty();
    return window.TPVotes.cast(next).then(loadTally, function (err) {
      write(KEY, prev);
      renderPoty();
      throw err || new Error("vote");
    });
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
      var was = current;
      btn.disabled = true;
      setMine(m).then(function () {
        btn.disabled = false; sync();
        btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
      }, function () {
        btn.disabled = false; sync();
        if (current === was) btn.textContent = "Couldn’t send your pick. Try again";
      });
      sync();
      btn.textContent = "Sending…";
    });
    new MutationObserver(sync).observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    sync();
  }

  /* floating "Vote" pill: small and quiet. It only shows after the gallery,
     steps aside while you scroll down, near the vote section and the footer,
     and whenever it would sit on top of text or a photo. */
  function setupPill() {
    var pill = document.createElement("a");
    pill.className = "yw-votepill"; pill.href = "vote.html";
    pill.innerHTML = '<span class="star" aria-hidden="true">★</span> Vote';
    pill.setAttribute("aria-label", "Vote for photo of the year");
    pill.tabIndex = -1;
    document.body.appendChild(pill);
    var root = document.documentElement;
    var sec = document.getElementById("vote"), gal = document.getElementById("gallery");
    var foot = document.querySelector(".yw-footer");
    var ticking = false, lastY = window.scrollY, down = false, idle = 0;
    var CONTENT = "img, video, p, h1, h2, h3, figcaption, li, a, button, .yw-ltrs, .yw-marquee__item, .yw-poty__print";
    // is anything readable under the pill's spot? (the pill itself is ignored)
    function covers() {
      var r = pill.getBoundingClientRect();
      if (!r.width || !document.elementsFromPoint) return false;
      var xs = [r.left + 4, r.left + r.width / 2, r.right - 4], ys = [r.top + 4, r.bottom - 4];
      for (var i = 0; i < xs.length; i++) for (var j = 0; j < ys.length; j++) {
        var hits = document.elementsFromPoint(xs[i], ys[j]);
        for (var k = 0; k < hits.length; k++) {
          var h = hits[k];
          if (h === pill || pill.contains(h) || h.closest(".yw-corner, .yw-ring, .yw-pointer")) continue;
          if (h.closest(CONTENT)) return true;
          break;
        }
      }
      return false;
    }
    function update() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (Math.abs(y - lastY) > 4) { down = y > lastY; lastY = y; }
      var g = gal && gal.getBoundingClientRect();
      var after = !root.classList.contains("yw-autoplay") && (g ? g.bottom < vh * 0.6 : y > vh * 3);
      var r = sec && sec.getBoundingClientRect();
      var atVote = r && r.top < vh && r.bottom > 0;
      var nearFoot = foot && foot.getBoundingClientRect().top < vh * 1.15;
      var on = after && !atVote && !nearFoot && !down && !covers();
      pill.classList.toggle("is-on", on);
      pill.tabIndex = on ? 0 : -1;
    }
    function soon() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", function () {
      soon();
      // stopped scrolling: it may come back if nothing is underneath
      clearTimeout(idle);
      idle = setTimeout(function () { down = false; soon(); }, 700);
    }, { passive: true });
    window.addEventListener("resize", soon);
    // things can move without a scroll (the sideways strip settling, photos loading)
    setInterval(soon, 600);
    update();
  }

  function start() { renderPoty(); setupViewer(); setupPill(); loadTally(); setInterval(loadTally, 15000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.addEventListener("storage", renderPoty);

})();
