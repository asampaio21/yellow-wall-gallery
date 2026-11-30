(function () {
  var site = window.SITE;
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pad = function (n) {
    return String(n).padStart(2, "0");
  };
  root.classList.add("yw-js");

  /* Motion is additive. It only ever switches on when both GSAP and
     ScrollTrigger are present and the visitor has not asked for less motion. */
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var motion = !reduce && !!gsap && !!ScrollTrigger;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* Photos load after the page is measured, which changes its height. Re-measure
     scroll positions (the Series pin etc.) once loading settles. */
  var refreshTimer = 0;
  function refreshSoon() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      if (window.ScrollTrigger && root.classList.contains("yw-motion")) window.ScrollTrigger.refresh();
    }, 150);
  }

  /* ---------- photo or TEMPLATE square ---------- */
  function photoOrSlot(photo, note, opts) {
    if (photo.src) {
      var img = el("img", "yw-photo is-loading");
      img.alt = photo.alt;
      img.decoding = "async";
      img.loading = opts && opts.eager ? "eager" : "lazy";
      if (opts && opts.eager) img.fetchPriority = "high";
      // reserve the photo's shape before it downloads (no jumping layout)
      if (photo.w && photo.h) {
        img.width = photo.w;
        img.height = photo.h;
      } else img.classList.add("yw-photo--noratio");
      img.draggable = false;
      var done = function () {
        img.classList.remove("is-loading");
        refreshSoon();
      };
      img.addEventListener("load", done);
      img.addEventListener("error", done);
      // Responsive sizes: the browser picks the sharpest copy this screen needs.
      // 1200px JPEG, 1800px WebP for phones, 2400px for big/high-res screens,
      // and the untouched original in the full-screen viewer.
      var srcset = [];
      if (photo.sw) srcset.push(photo.src + " " + photo.sw + "w");
      // a light 1800px WebP in between: sharp on phones without the 2400px weight
      if (photo.sw && photo.src.indexOf("/1200/") > -1)
        srcset.push(photo.src.replace("/1200/", "/1800/").replace(/\.jpe?g$/i, ".webp") + " " + Math.round(photo.sw * 1.5) + "w");
      if (photo.src2x && photo.lw) srcset.push(photo.src2x + " " + photo.lw + "w");
      if (opts && opts.full && photo.full && photo.fw) srcset.push(photo.full + " " + photo.fw + "w");
      if (srcset.length) {
        img.sizes = (opts && opts.sizes) || "(max-width: 720px) 92vw, 540px";
        img.srcset = srcset.join(", ");
      }
      img.src = photo.src;
      if (img.complete) done();
      return img;
    }
    var slot = el("span", "yw-slot");
    slot.appendChild(el("span", "yw-slot__word", "Template"));
    slot.appendChild(el("span", "yw-slot__note", note));
    return slot;
  }

  /* ---------- lightbox groups ---------- */
  var groups = {};
  function addToGroup(name, item) {
    (groups[name] = groups[name] || []).push(item);
    return groups[name].length - 1;
  }

  /* Wraps a photo in a button that opens it full screen. */
  function openable(photo, note, caption, groupName) {
    var index = addToGroup(groupName, { photo: photo, note: note, caption: caption });
    var btn = el("button", "yw-open");
    btn.type = "button";
    btn.setAttribute("aria-label", "View photo: " + (photo.src ? photo.alt : note));
    // smaller display sizes for the collage and the sideways strip
    var sizes = /^series/.test(groupName)
      ? "(max-width: 720px) 45vw, 320px"
      : groupName === "pieces"
        ? "(max-width: 720px) 46vw, 340px"
        : "(max-width: 720px) 92vw, 540px";
    btn.appendChild(photoOrSlot(photo, note, { sizes: sizes }));
    btn.addEventListener("click", function () {
      openLightbox(groupName, index, btn);
    });
    return btn;
  }

  /* ---------- carousel ---------- */
  function carousel(entry, n) {
    var photos = entry.photos;
    var wrap = el("div", "yw-carousel");
    var track = el("div", "yw-carousel__track");
    track.tabIndex = 0;
    track.setAttribute("aria-label", "Photo " + pad(n) + ", " + photos.length + " frames. Use the arrow keys to move.");
    var dots = el("div", "yw-dots");
    var buttons = [];
    var go = function (i) {
      i = Math.max(0, Math.min(photos.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    };
    var current = function () {
      return track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0;
    };
    photos.forEach(function (photo, i) {
      var note = "Photo " + pad(n) + ", " + (i + 1) + " of " + photos.length;
      var slide = el("div", "yw-carousel__slide");
      slide.appendChild(openable(photo, note, entry, "gallery"));
      track.appendChild(slide);
      var dot = el("button", "yw-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", "Show frame " + (i + 1) + " of " + photos.length);
      dot.addEventListener("click", function () {
        go(i);
      });
      buttons.push(dot);
      dots.appendChild(dot);
    });
    var mark = function (active) {
      buttons.forEach(function (b, i) {
        if (i === active) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    };
    mark(0);
    track.addEventListener(
      "scroll",
      function () {
        mark(current());
      },
      { passive: true },
    );
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(current() + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(current() - 1);
      }
    });
    wrap.appendChild(track);
    wrap.appendChild(dots);
    return wrap;
  }

  /* ---------- in-page links ----------
     Smooth-scroll in JS so ScrollTrigger always measures from a still page.
     On phones the solid top bar is 64px, so targets land just below it. */
  document.addEventListener("click", function (e) {
    var a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    var offset = window.innerWidth <= 720 ? 64 : 0;
    var top = id === "top" ? 0 : target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });

  /* ---------- discourage saving photos ----------
     A website can't block screenshots, but it can turn off the easy ways to
     save a photo: right-click "Save image", dragging it off the page, and the
     long-press menu on phones. */
  document.addEventListener("contextmenu", function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (t && t.closest("img, video, .yw-open, .yw-lb__stage")) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target instanceof Element && e.target.closest("img, video")) e.preventDefault();
  });

  /* ---------- fill text ---------- */
  document.querySelectorAll("[data-owner]").forEach(function (n) {
    n.textContent = site.owner;
  });
  document.querySelector("[data-headline]").textContent = site.headline;
  if (site.subline) document.querySelector("[data-subline]").textContent = site.subline;
  document.querySelectorAll("[data-mailto]").forEach(function (n) {
    n.href = "mailto:" + site.email;
  });
  (function () {
    var holder = document.querySelector("[data-email]");
    var link = el("a", "yw-footer__mail", site.email);
    link.href = "mailto:" + site.email;
    holder.textContent = "";
    holder.appendChild(link);
  })();
  document.querySelector("[data-instagram]").href = site.instagram;
  document.querySelector("[data-year]").textContent = site.year;

  /* ---------- gallery ---------- */
  var gallery = document.getElementById("gallery");
  var total = site.gallery.length;
  site.gallery.forEach(function (entry, i) {
    var n = i + 1;
    entry._n = n; // the viewer shows the same "01 / 09" as the caption
    var first = entry.photos[0] || {};
    var land = first.w && first.h && first.w > first.h;
    var fig = el("figure", "yw-entry yw-rise " + (land ? "yw-entry--land" : "yw-entry--port"));
    if (first.w && first.h) fig.style.setProperty("--ar", (first.w / first.h).toFixed(3));
    var frame = el("div", "yw-frame");
    frame.setAttribute("data-ring", "");
    /* a separate shadow layer fades out while the print lands, so nothing
       ever animates box-shadow (transform + opacity only) */
    var shadow = el("span", "yw-pin-shadow");
    shadow.setAttribute("aria-hidden", "true");
    frame.appendChild(shadow);
    frame.appendChild(
      entry.photos.length > 1
        ? carousel(entry, n)
        : openable(entry.photos[0], "Photo " + pad(n), entry, "gallery"),
    );
    var cap = el("figcaption");
    cap.appendChild(el("span", "yw-count", pad(n) + " / " + pad(total)));
    cap.appendChild(el("span", "yw-cap-title", entry.title));
    cap.appendChild(el("span", "yw-cap-detail", entry.detail));
    fig.appendChild(frame);
    fig.appendChild(cap);
    gallery.appendChild(fig);
  });

  /* ---------- pieces ---------- */
  var board = document.querySelector(".yw-pieces__board");
  site.pieces.forEach(function (piece, i) {
    var fig = el("figure", "yw-piece yw-rise");
    fig.setAttribute("data-ring", "");
    fig.style.setProperty("--x", piece.x);
    fig.style.setProperty("--y", piece.y);
    fig.style.setProperty("--w", piece.w);
    fig.style.setProperty("--r", piece.r);
    var inner = el("div", "yw-piece__inner");
    inner.appendChild(openable(piece.photo, piece.label, { title: piece.label, detail: "Moments" }, "pieces"));
    fig.appendChild(inner);
    fig.setAttribute("data-depth", String([0.7, 1.6, 1, 1.9, 0.85, 1.35][i % 6]));
    board.appendChild(fig);
  });

  /* ---------- series ---------- */
  var strip = document.querySelector(".yw-series__track");
  var rail = el("div", "yw-series__rail");
  strip.appendChild(rail);
  site.series.forEach(function (photoSet, s) {
    var art = el("article", "yw-set yw-rise");
    var row = el("div", "yw-set__row");
    row.setAttribute("data-ring", "");
    photoSet.photos.forEach(function (photo, i) {
      row.appendChild(openable(photo, "Series " + (s + 1) + ", " + (i + 1), photoSet, "series-" + s));
    });
    art.appendChild(row);
    art.appendChild(el("h3", null, photoSet.title));
    art.appendChild(el("p", null, photoSet.detail));
    rail.appendChild(art);
  });

  /* ---------- about ---------- */
  document
    .querySelector(".yw-about__photo")
    .appendChild(openable(site.aboutPhoto, "Portrait of " + site.owner, { title: site.owner, detail: "Rio de Janeiro, Brazil" }, "about"));
  var aboutText = document.querySelector(".yw-about__text");
  site.about.forEach(function (line) {
    aboutText.appendChild(el("p", null, line));
  });

  /* ---------- lightbox ---------- */
  var lb = document.querySelector(".yw-lb");
  var lbStage = lb.querySelector(".yw-lb__stage");
  (function () {
    var sx = 0, sy = 0, tracking = false;
    lbStage.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      tracking = true; sx = e.clientX; sy = e.clientY;
    });
    lbStage.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && groups[lbGroup] && groups[lbGroup].length > 1) {
        step(dx < 0 ? 1 : -1);
      } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.3) {
        closeLightbox(); // swipe down to close
      }
    });
    lbStage.addEventListener("pointercancel", function () { tracking = false; });
  })();
  var lbTitle = lb.querySelector(".yw-lb__title");
  var lbDetail = lb.querySelector(".yw-lb__detail");
  var lbCount = lb.querySelector(".yw-lb__count");
  var lbCaption = lb.querySelector(".yw-lb__caption");
  var lbPrev = lb.querySelector("[data-lb-prev]");
  var lbNext = lb.querySelector("[data-lb-next]");
  var lbClose = lb.querySelector("[data-lb-close]");
  var lbGroup = null;
  var lbIndex = 0;
  var lbReturn = null;
  var lbAnim = null;

  function stageMedia() {
    return lbStage.firstElementChild;
  }
  function sourceVisual(btn) {
    return btn ? btn.querySelector(".yw-photo, .yw-slot") : null;
  }

  function renderLightbox() {
    var items = groups[lbGroup];
    var item = items[lbIndex];
    lbStage.textContent = "";
    // load the size the screen can actually show (the original on big screens)
    var ar = item.photo && item.photo.w && item.photo.h ? item.photo.w / item.photo.h : 1;
    var sizes =
      "(max-width: 720px) min(calc(100vw - 24px), calc((100svh - 200px) * " + ar.toFixed(3) + ")), " +
      "min(calc(100vw - 168px), calc((100vh - 160px) * " + ar.toFixed(3) + "))";
    var shown = photoOrSlot(item.photo, item.note, { eager: true, full: true, sizes: sizes });
    lbStage.classList.toggle("is-waiting", shown.tagName === "IMG" && !shown.complete);
    if (shown.tagName === "IMG")
      shown.addEventListener("load", function () { lbStage.classList.remove("is-waiting"); }, { once: true });
    lbStage.appendChild(shown);
    lbTitle.textContent = item.caption.title;
    // each photo's own place and date when known, otherwise the entry's caption
    var ph = item.photo;
    lbDetail.textContent = ph.place || ph.date ? [ph.place, ph.date].filter(Boolean).join(" · ") : item.caption.detail;
    var cap = item.caption || {};
    if (lbGroup === "gallery" && cap._n) {
      // same numbering as the captions on the page: one number per gallery entry
      var k = cap.photos ? cap.photos.indexOf(item.photo) : -1;
      lbCount.textContent = pad(cap._n) + " / " + pad(total) +
        (cap.photos && cap.photos.length > 1 ? " · photo " + (k + 1) + " of " + cap.photos.length : "");
    } else {
      lbCount.textContent = items.length > 1 ? pad(lbIndex + 1) + " / " + pad(items.length) : "";
    }
    lbPrev.hidden = lbNext.hidden = items.length < 2;
    lbCount.hidden = !lbCount.textContent;
  }

  function setBehindInert(on) {
    document.querySelectorAll(".yw-main, .yw-footer, .yw-corner, .yw-marquee").forEach(function (n) {
      n.inert = on;
      if (on) n.setAttribute("aria-hidden", "true");
      else n.removeAttribute("aria-hidden");
    });
  }

  function stopLbAnim() {
    if (lbAnim) {
      lbAnim.kill();
      lbAnim = null;
    }
  }

  function resetLbChrome() {
    if (!motion) return;
    gsap.set([lbClose, lbPrev, lbNext, lbCaption], { clearProps: "opacity,transform" });
    gsap.set(lb, { clearProps: "opacity" });
  }

  function openLightbox(groupName, index, from) {
    stopLbAnim();
    // a close animation may have been cut short: put the old thumbnail back
    var prevSrc = sourceVisual(lbReturn);
    if (prevSrc) prevSrc.style.visibility = "";
    resetLbChrome();
    // the page behind is out of reach while the viewer is open
    setBehindInert(true);
    lb.style.pointerEvents = "";
    if (ring) ring.classList.remove("is-view", "is-link");
    if (dot) dot.classList.remove("is-hidden");
    lbGroup = groupName;
    lbIndex = index;
    lbReturn = from;
    renderLightbox();
    lb.hidden = false;
    root.classList.add("yw-lb-open");

    var media = stageMedia();
    var src = sourceVisual(from);
    var animate = motion && media && src;

    if (animate) {
      var target = media.getBoundingClientRect();
      var start = src.getBoundingClientRect();
      if (target.width && target.height && start.width && start.height) {
        src.style.visibility = "hidden";
        gsap.set(lb, { opacity: 0 });
        gsap.set([lbClose, lbPrev, lbNext, lbCaption], { opacity: 0 });
        gsap.set(media, {
          transformOrigin: "0 0",
          x: start.left - target.left,
          y: start.top - target.top,
          scaleX: start.width / target.width,
          scaleY: start.height / target.height,
        });
        lbAnim = gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to(lb, { opacity: 1, duration: 0.26 }, 0)
          .to(media, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.62, ease: "power3.inOut" }, 0)
          .to([lbClose, lbPrev, lbNext], { opacity: 1, duration: 0.3 }, 0.16)
          .to(lbCaption, { opacity: 1, duration: 0.3 }, 0.24)
          .set(media, { clearProps: "transform,transformOrigin" })
          .add(function () {
            lbAnim = null;
          });
      }
    }
    lbClose.focus();
  }

  function closeLightbox() {
    stopLbAnim();
    // the page is usable again straight away (a quick re-click must work)
    setBehindInert(false);
    lb.style.pointerEvents = "none"; // clicks pass through the fading viewer
    var media = stageMedia();
    var src = sourceVisual(lbReturn);
    var finish = function () {
      setBehindInert(false);
      lb.hidden = true;
      lb.style.pointerEvents = "";
      root.classList.remove("yw-lb-open");
      if (src) src.style.visibility = "";
      resetLbChrome();
      if (lbReturn) lbReturn.focus();
    };

    if (motion && media && !lb.hidden) {
      var target = media.getBoundingClientRect();
      var start = src ? src.getBoundingClientRect() : null;
      var onScreen = start && start.width && start.bottom > 0 && start.top < window.innerHeight;
      var tl = (lbAnim = gsap.timeline({ onComplete: function () { lbAnim = null; finish(); } }));
      if (onScreen && target.width && target.height) {
        src.style.visibility = "hidden";
        gsap.set([lbClose, lbPrev, lbNext, lbCaption], { opacity: 0 });
        tl.to(
          media,
          {
            x: start.left - target.left,
            y: start.top - target.top,
            scaleX: start.width / target.width,
            scaleY: start.height / target.height,
            transformOrigin: "0 0",
            duration: 0.52,
            ease: "power3.inOut",
          },
          0,
        ).to(lb, { opacity: 0, duration: 0.34, ease: "power2.in" }, 0.1);
      } else {
        tl.to(lb, { opacity: 0, duration: 0.26, ease: "power2.in" }, 0).fromTo(
          media,
          { scale: 1 },
          { scale: 0.96, duration: 0.3, ease: "power2.in", transformOrigin: "50% 50%" },
          0,
        );
      }
    } else {
      finish();
    }
  }

  function step(d) {
    var items = groups[lbGroup];
    lbIndex = (lbIndex + d + items.length) % items.length;
    stopLbAnim();
    renderLightbox();
    if (motion && !lb.hidden) {
      gsap.set(lb, { opacity: 1 });
      gsap.set([lbClose, lbPrev, lbNext], { opacity: 1 });
      var media = stageMedia();
      if (media) {
        gsap.fromTo(
          media,
          { x: d * 120, opacity: 0, rotation: d * 2 },
          { x: 0, opacity: 1, rotation: 0, duration: 0.55, ease: "back.out(0.9)", clearProps: "transform" },
        );
      }
      gsap.fromTo(lbCaption, { y: d * 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
    }
  }
  lbPrev.addEventListener("click", function () {
    step(-1);
  });
  lbNext.addEventListener("click", function () {
    step(1);
  });
  lbClose.addEventListener("click", closeLightbox);
  lb.addEventListener("click", function (e) {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Tab") {
      // Keep focus inside the viewer.
      var focusable = Array.prototype.filter.call(lb.querySelectorAll("button"), function (b) {
        return !b.hidden;
      });
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- rise into place as you scroll ----------
     With the motion layer on, GSAP owns the entrances, so every item is
     simply marked "in" and nothing can be left translated. */
  if (motion) {
    document.querySelectorAll(".yw-rise").forEach(function (node) {
      node.classList.add("is-in");
    });
  } else if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll(".yw-rise").forEach(function (node) {
      io.observe(node);
    });
  } else {
    document.querySelectorAll(".yw-rise").forEach(function (node) {
      node.classList.add("is-in");
    });
  }

  /* ---------- camera intro, corner colours, scroll progress ----------
     Scroll timeline for the intro (p = 0..1 through the tall #top section):
       0.00-0.40  camera waits, flash charged
       0.40-0.52  FLASH: a bloom of light grows out of the bulb to fill the screen
       0.50-0.64  the white light settles into the yellow wall
       0.64-1.00  the screen is the yellow wall, the gallery slides in
     Works without GSAP: it only sets CSS variables. */
  var intro = document.getElementById("top");
  var footer = document.getElementById("contact");
  var stageEl = intro.querySelector(".yw-intro__stage");
  var bulb = intro.querySelector(".yw-intro__bulb");
  var clamp01 = function (v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  };
  /* ---------- intro film (made in Higgsfield) ----------
     A short film of the camera turning, charging and firing its flash. Your
     scroll position chooses the frame (like Apple product pages).
     Phones get a lighter file; Data Saver and slow connections (2G/3G) skip
     the film and keep the still camera, which animates with CSS instead. */
  var FILM = {
    desktop: "https://d2ol7oe51mr4n9.cloudfront.net/user_3Dl4mbSrgAOV350vkmAXCGz3UQf/81ba9d4d-b78d-44a4-9f2b-7dec1cb3efeb.mp4",
    mobile: "https://d2ol7oe51mr4n9.cloudfront.net/user_3Dl4mbSrgAOV350vkmAXCGz3UQf/295890d7-7d6c-4ce1-9808-fc0de442dce7.mp4",
  };
  var film = intro.querySelector(".yw-intro__film");
  var filmReady = false, filmDur = 0, filmTarget = 0, filmCur = 0, filmRaf = 0;
  function pickFilm() {
    if (reduce || !film || !window.fetch) return null;
    var c = navigator.connection || {};
    if (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")) return null;
    var small = Math.min(window.innerWidth, window.screen ? window.screen.width : 9999) <= 820;
    return small ? FILM.mobile : FILM.desktop;
  }
  function seekLoop() {
    filmRaf = 0;
    if (!filmReady) return;
    var d = filmTarget - filmCur;
    filmCur = Math.abs(d) < 0.004 ? filmTarget : filmCur + d * 0.2;
    if (!film.seeking) {
      try { film.currentTime = filmCur; } catch (e) {}
    }
    if (filmCur !== filmTarget || film.seeking) filmRaf = requestAnimationFrame(seekLoop);
  }
  /* During the autoplay intro the film PLAYS (smooth, hardware decoded) and its
     speed is nudged to keep up with the page, instead of seeking every frame,
     which is what made slower devices stutter. Scrubbing by hand still seeks. */
  var following = false;
  function followFilm() {
    if (!filmReady) return;
    var d = filmTarget - film.currentTime;
    if (d > 0.04) {
      var rate = Math.max(0.5, Math.min(3, d * 2.2));
      if (Math.abs(film.playbackRate - rate) > 0.05) film.playbackRate = rate;
      if (film.paused) { var pr = film.play(); if (pr && pr.catch) pr.catch(function () {}); }
    } else if (d < -0.3) {
      film.pause(); try { film.currentTime = filmTarget; } catch (e) {}
    } else if (!film.paused && filmTarget >= filmDur - 0.05) {
      film.pause();
    } else if (!film.paused && d <= 0) {
      film.playbackRate = 0.5;
    }
    filmCur = film.currentTime;
  }
  function setFilm(frac) {
    if (!filmReady) return;
    filmTarget = Math.max(0, Math.min(filmDur - 0.04, frac * filmDur));
    if (root.classList.contains("yw-autoplay")) {
      following = true;
      if (filmRaf) { cancelAnimationFrame(filmRaf); filmRaf = 0; }
      followFilm();
      return;
    }
    if (following) { following = false; film.pause(); film.playbackRate = 1; filmCur = film.currentTime; }
    if (!filmRaf) filmRaf = requestAnimationFrame(seekLoop);
  }
  var touched = false, primed = false, lastFF = 0;
  function primeFilm() {
    // iPhones only draw seeked frames after the video has been "played" once
    if (primed || !filmReady) return;
    primed = true;
    var pr = film.play();
    if (pr && pr.then) pr.then(function () { film.pause(); film.currentTime = filmCur; }).catch(function () {});
  }
  window.addEventListener("touchstart", function () {
    touched = true;
    primeFilm();
  }, { passive: true });
  var filmCtrl = null;
  function loadFilm() {
    var src = pickFilm();
    if (!src || src.indexOf("http") !== 0) return;
    // the visitor has already scrolled past the intro: don't spend their data
    if (intro.getBoundingClientRect().bottom < 0) return;
    var ctrl = (filmCtrl = window.AbortController ? new AbortController() : null);
    // slow connection (also on iPhones, which can't report their speed): give up
    // after 9 s and keep the still camera, which animates with CSS
    var giveUp = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
    fetch(src, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error("film");
        return r.blob();
      })
      .then(function (blob) {
        clearTimeout(giveUp);
        filmCtrl = null;
        film.addEventListener(
          "loadeddata",
          function () {
            filmDur = film.duration || 11.25;
            filmReady = true;
            // start at the frame that matches where the visitor already is,
            // then reveal the film only once that frame is drawn (no jump)
            filmCur = filmTarget = Math.max(0, Math.min(filmDur - 0.04, lastFF * filmDur));
            film.addEventListener("seeked", function () {
              root.classList.add("yw-film-on");
              schedule();
            }, { once: true });
            try { film.currentTime = filmCur + 0.001; } catch (e) { root.classList.add("yw-film-on"); }
            if (touched) primeFilm();
          },
          { once: true },
        );
        film.src = URL.createObjectURL(blob);
        film.load();
      })
      .catch(function () { clearTimeout(giveUp); filmCtrl = null; });
  }
  /* ---------- one scroll plays the whole intro ----------
     The first scroll (wheel, swipe or key) starts the camera on its own:
     Frame it → Hold still → Flash, at a pace you can read, then the page
     glides down to the first photo. Scrolling is held until it lands, so the
     intro can't be skipped or rushed. Afterwards the page scrolls normally
     (scrolling back up still scrubs the intro by hand). */
  (function () {
    if (reduce || !intro) return;
    var played = false, playing = false;
    // time (s) -> intro progress. It lingers on each line while it's fully shown.
    var KEYS = [[0, 0], [1.2, 0.18], [2.8, 0.33], [4.4, 0.48], [6.4, 0.86], [7.0, 1]];
    var GLIDE = 1.0; // seconds from the end of the intro to the clock tower
    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    // the last step speeds up into the glide and the glide slows to a stop,
    // so the wall never sits still between the flash and the first photo
    function easeIn(t) { return t * t; }
    function easeOut(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }
    function progressAt(t) {
      for (var i = 1; i < KEYS.length; i++) {
        if (t <= KEYS[i][0]) {
          var a = KEYS[i - 1], b = KEYS[i];
          var f = i === KEYS.length - 1 ? easeIn : ease;
          return a[1] + (b[1] - a[1]) * f((t - a[0]) / (b[0] - a[0]));
        }
      }
      return 1;
    }
    function introEnd() {
      return intro.offsetTop + intro.offsetHeight - window.innerHeight;
    }
    function firstPhotoY() {
      var first = document.querySelector(".yw-gallery .yw-entry");
      if (!first) return introEnd() + window.innerHeight * 0.6;
      var r = first.getBoundingClientRect();
      // centre the photo and its caption (below the top bar on phones)
      var topGap = window.innerWidth <= 720 ? 72 : 16;
      var y = r.top + window.scrollY - Math.max(topGap, (window.innerHeight - r.height) / 2);
      return Math.max(introEnd() + 1, y);
    }
    var KEYS_DOWN = { ArrowDown: 1, PageDown: 1, " ": 1, Spacebar: 1, End: 1 };
    function block(e) {
      if (!playing) return;
      if (e.type === "keydown" && !KEYS_DOWN[e.key] && e.key !== "ArrowUp" && e.key !== "PageUp" && e.key !== "Home") return;
      if (e.cancelable) e.preventDefault();
    }
    function play() {
      if (played || playing) return;
      playing = true;
      root.classList.add("yw-autoplay");
      // load the first photo now, so it is already there when the glide arrives
      [].slice.call(document.querySelectorAll(".yw-gallery .yw-entry img"), 0, 2).forEach(function (im) {
        im.loading = "eager"; im.fetchPriority = "high";
        var pre = new Image(); if (im.srcset) { pre.sizes = im.sizes; pre.srcset = im.srcset; } pre.src = im.currentSrc || im.src;
      });
      var end = introEnd();
      var t0 = performance.now();
      var glideFrom = null, glideTo = 0, g0 = 0, glideLen = GLIDE, done = false;
      function finish() {
        if (done) return;
        done = true; playing = false; played = true;
        root.classList.remove("yw-autoplay");
        clearTimeout(watchdog);
        removeEventListener("pointerdown", skip, true);
      }
      // safety net: whatever happens (slow phone, background tab, an error), the
      // page is never held for more than 12 seconds
      var watchdog = setTimeout(function () {
        if (done) return;
        finish();
        try { window.scrollTo(0, firstPhotoY()); } catch (e) {}
      }, 12000);
      // a tap or click while it plays skips straight to the first photo
      var skipping = false;
      function skip() { skipping = true; }
      addEventListener("pointerdown", skip, true);
      (function frame(now) {
       try {
        if (done) return;
        var t = (now - t0) / 1000;
        if (t < KEYS[KEYS.length - 1][0] && !skipping) {
          window.scrollTo(0, intro.offsetTop + progressAt(t) * (end - intro.offsetTop));
          requestAnimationFrame(frame);
          return;
        }
        if (skipping && glideFrom === null) glideLen = 0.6;
        if (glideFrom === null) {
          glideFrom = window.scrollY;
          glideTo = firstPhotoY();
          g0 = now;
        }
        var k = Math.min(1, (now - g0) / 1000 / glideLen);
        window.scrollTo(0, glideFrom + (glideTo - glideFrom) * easeOut(k));
        if (k < 1) requestAnimationFrame(frame);
        else finish();
       } catch (err) { finish(); }
      })(t0);
    }
    function intent(e) {
      if (played) return;
      if (playing) return block(e);
      // only from the top of the page, and only for a downward move
      if (window.scrollY > 40) { played = true; return; }
      if (e.type === "wheel" && e.deltaY <= 0) return;
      if (e.type === "keydown" && !KEYS_DOWN[e.key]) return;
      if (e.cancelable) e.preventDefault();
      play();
    }
    var startY = 0;
    window.addEventListener("wheel", intent, { passive: false });
    window.addEventListener("keydown", intent);
    window.addEventListener("touchstart", function (e) { startY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (played) return;
      if (playing) return block(e);
      if (window.scrollY > 40) { played = true; return; }
      // iPhone: the very first move of the finger must be held, or Safari
      // commits to a normal scroll and the intro gets dragged by hand
      if (e.cancelable) e.preventDefault();
      if (startY - e.touches[0].clientY > 6) play();
    }, { passive: false });
    // came back to a page that was already scrolled: no autoplay
    window.addEventListener("load", function () { if (window.scrollY > 40) played = true; });
  })();

  if (document.readyState === "complete") setTimeout(loadFilm, 300);
  else window.addEventListener("load", function () { setTimeout(loadFilm, 300); });

  /* ---------- step lines under the camera ---------- */
  var stepsBox = intro.querySelector(".yw-intro__steps");
  var stepEls = (site.introSteps || []).map(function (text) {
    var line = el("p", "yw-step", text);
    stepsBox.appendChild(line);
    return line;
  });

  /* ---------- marquee band ---------- */
  var marquee = document.querySelector(".yw-marquee");
  var mTrack = marquee && marquee.querySelector(".yw-marquee__track");
  var mLean = null;
  if (mTrack) {
    mLean = el("div", "yw-marquee__lean");
    marquee.insertBefore(mLean, mTrack);
    mLean.appendChild(mTrack);
    var words = site.marquee || [];
    for (var half = 0; half < 2; half++)
      for (var rep = 0; rep < 3; rep++)
        words.forEach(function (w) { mTrack.appendChild(el("span", "yw-marquee__item", w)); });
  }
  var lastY = window.scrollY, leanTimer = 0;

  /* ---------- the scroll timeline ----------
     p = 0..1 through the tall intro (about 3.4 screens of scrolling).
       0.02-0.08  headline steps aside
       0.04-0.60  film plays: camera turns, pushes in, bulb warms, flash fires
       0.12-0.24 / 0.27-0.39 / 0.42-0.54  the three step lines, one at a time
       0.56-0.86  the light slowly blooms out from the bulb to fill the screen
       0.80-0.985 the light settles into the yellow wall, gallery follows at once
     Works without GSAP: it only sets CSS variables. All layout is READ first,
     then styles are WRITTEN, so scrolling never forces extra layout work. */
  var raf = 0;
  var hasScrolled = false;
  var STEP_WINDOWS = [[0.12, 0.24], [0.27, 0.39], [0.42, 0.54]];
  var camwrapEl = intro.querySelector(".yw-intro__camwrap");
  var monoEls = document.querySelectorAll(".yw-monogram");
  var halfW = 1;
  function measureMarquee() {
    halfW = mTrack ? mTrack.scrollWidth / 2 || 1 : 1;
  }
  measureMarquee();
  window.addEventListener("resize", measureMarquee);
  window.addEventListener("load", measureMarquee);
  function windowAmount(p, a, b, ramp) {
    return Math.min(clamp01((p - a) / ramp), clamp01((b - p) / ramp));
  }
  function smooth(t) {
    return t * t * (3 - 2 * t);
  }
  function update() {
    raf = 0;
    /* ---- reads ---- */
    var vh = window.innerHeight;
    var y = window.scrollY;
    var r = intro.getBoundingClientRect();
    var footTop = footer.getBoundingClientRect().top;
    var docH = document.documentElement.scrollHeight;
    var introVisible = r.bottom > 0;
    var sr = introVisible && !reduce ? stageEl.getBoundingClientRect() : null;
    var cr = introVisible && !reduce ? camwrapEl.getBoundingClientRect() : null;
    var pReal = clamp01(-r.top / Math.max(1, r.height - vh));
    var p = pReal;

    /* ---- writes ---- */
    // left the intro before the film arrived: stop spending the visitor's data
    if (!introVisible && filmCtrl && y > r.height + vh) { filmCtrl.abort(); filmCtrl = null; }
    if (introVisible) {
      intro.style.setProperty("--p", p.toFixed(4));
    }
    if (!reduce && introVisible) {
      var lead = clamp01((p - 0.02) / 0.06);
      var ff = clamp01((p - 0.04) / 0.56);
      var flash = smooth(clamp01((p - 0.56) / 0.3));
      var wash = clamp01((p - 0.8) / 0.185);
      root.classList.toggle("yw-scrolled", p > 0.02);
      if (p > 0.02) hasScrolled = true;
      stageEl.style.setProperty("--lead", lead.toFixed(3));
      stageEl.style.setProperty("--ff", ff.toFixed(4));
      stageEl.style.setProperty("--film", ff.toFixed(4));
      stageEl.style.setProperty("--bulbfade", (1 - clamp01(ff * 14)).toFixed(3));
      var bulbTop = root.classList.contains("yw-film-on") ? 21.5 + 9.5 * Math.pow(ff, 1.4) : 21.5;
      bulb.style.top = bulbTop.toFixed(2) + "%";
      if (p > 0.02 || flash > 0) stageEl.style.setProperty("--flash", flash.toFixed(3));
      else if (hasScrolled) stageEl.style.setProperty("--flash", "0");
      // the light spreads slowly at first, then rushes to the edges
      stageEl.style.setProperty("--fr", Math.pow(flash, 1.8).toFixed(4));
      stageEl.style.setProperty("--wash", wash.toFixed(3));
      lastFF = ff;
      setFilm(ff);
      // step lines: fade + rise in, fade + rise out, never two at once
      for (var i = 0; i < stepEls.length; i++) {
        var w = STEP_WINDOWS[i] || [2, 2];
        var amt = windowAmount(p, w[0], w[1], 0.03);
        var dir = p < (w[0] + w[1]) / 2 ? 1 : -1;
        stepEls[i].style.opacity = amt.toFixed(3);
        stepEls[i].style.transform = "translateY(calc(-50% + " + ((1 - amt) * 22 * dir).toFixed(1) + "px))";
      }
      // aim the burst at the bulb (worked out from the camera box, no extra layout)
      if (sr && cr && sr.width && cr.width) {
        var bx = cr.left + cr.width * 0.51, by = cr.top + (cr.height * bulbTop) / 100;
        stageEl.style.setProperty("--fx", (((bx - sr.left) / sr.width) * 100).toFixed(2) + "%");
        stageEl.style.setProperty("--fy", (((by - sr.top) / sr.height) * 100).toFixed(2) + "%");
      }
    }
    // marquee: moves with scroll, leans with scroll speed, then straightens
    if (mTrack && !reduce) {
      mTrack.style.setProperty("--mx", (-((y * 0.45) % halfW)).toFixed(1) + "px");
      var vel = y - lastY;
      lastY = y;
      var lean = Math.max(-9, Math.min(9, -vel * 0.05));
      mLean.style.transform = "skewX(" + lean.toFixed(2) + "deg)";
      clearTimeout(leanTimer);
      leanTimer = setTimeout(function () { mLean.style.transform = "skewX(0deg)"; }, 90);
    }
    // corners stay yellow while the studio is dark, and turn ink once the light takes over
    var night = r.bottom > vh * 0.4 && (reduce ? true : p < 0.66);
    if (footTop < vh * 0.6) night = true;
    if (root.dataset.zone !== (night ? "night" : "day")) root.dataset.zone = night ? "night" : "day";
    var sp = Math.min(1, y / Math.max(1, docH - vh)).toFixed(4);
    for (var m = 0; m < monoEls.length; m++) monoEls[m].style.setProperty("--scroll", sp);
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(update);
  }
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  /* ---------- custom cursor (mouse/trackpad only) ----------
     Replaces the system pointer: an exact dot for precise clicks plus a ring
     that trails it. Ring states: over a photo it fills and says "View";
     over a link or button it swells. Fast movement stretches the ring along
     its direction of travel. Touch screens keep normal behaviour. */
  var ring = document.querySelector(".yw-ring");
  var dot = document.querySelector(".yw-pointer");
  if (window.matchMedia("(pointer: fine)").matches && !reduce) {
    root.classList.add("yw-has-ring");
    var ringLabel = ring.querySelector("em");
    var x = -100,
      y = -100,
      tx = -100,
      ty = -100;
    window.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType === "touch") return;
        tx = e.clientX;
        ty = e.clientY;
        dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
        root.classList.add("yw-cursor-in");
        var t = e.target instanceof Element ? e.target : null;
        var view = Boolean(t && t.closest(".yw-open"));
        var link = !view && Boolean(t && t.closest("a, button, [tabindex]"));
        ring.classList.toggle("is-view", view);
        ring.classList.toggle("is-link", link);
        dot.classList.toggle("is-hidden", view);
      },
      { passive: true },
    );
    document.documentElement.addEventListener("mouseleave", function () {
      root.classList.remove("yw-cursor-in");
    });
    window.addEventListener("pointerdown", function () {
      ring.classList.add("is-down");
    });
    window.addEventListener("pointerup", function () {
      ring.classList.remove("is-down");
    });
    var stretch = 0;
    var angle = 0;
    var running = false;
    function wake() {
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    }
    window.addEventListener("pointermove", wake, { passive: true });
    function tick() {
      var px = x,
        py = y;
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      var vx = x - px,
        vy = y - py;
      var speed = Math.sqrt(vx * vx + vy * vy);
      var goal = Math.min(1, speed / 24);
      stretch += (goal - stretch) * 0.16;
      if (speed > 0.4) {
        var a = Math.atan2(vy, vx);
        var da = a - angle;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        angle += da * 0.25;
      }
      if (stretch < 0.015) {
        ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
        ringLabel.style.transform = "translate(-50%, -50%)";
      } else {
        ring.style.transform =
          "translate3d(" +
          x +
          "px," +
          y +
          "px,0) rotate(" +
          angle +
          "rad) scale(" +
          (1 + 0.42 * stretch).toFixed(3) +
          "," +
          (1 - 0.22 * stretch).toFixed(3) +
          ")";
        ringLabel.style.transform = "translate(-50%, -50%) rotate(" + -angle + "rad)";
      }
      // sleep once the ring has caught up, so an idle page uses no CPU
      if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1 && stretch < 0.01) {
        running = false;
        return;
      }
      requestAnimationFrame(tick);
    }
  }

  /* =====================================================================
     Motion layer: GSAP + ScrollTrigger, transform and opacity only
     ===================================================================== */
  if (motion) {
    root.classList.add("yw-motion");
    try {
      initMotion();
    } catch (err) {
      motion = false;
      root.classList.remove("yw-motion");
      undoMotion();
      if (window.console) console.warn("Yellow Wall: motion disabled.", err);
    }
  }

  /* Clear every inline motion state and show the final design. */
  function undoMotion() {
    if (!gsap) return;
    gsap.killTweensOf("*");
    ["transform", "opacity", "visibility"].forEach(function (prop) {
      document
        .querySelectorAll(
          ".yw-intro__cam, .yw-intro__glow, .yw-star, .yw-word__in, .yw-ltr, .yw-frame, .yw-entry figcaption, .yw-pin-shadow, .yw-piece__inner, .yw-about__photo, .yw-about__text p, .yw-lb, .yw-lb__caption, .yw-lb__close, .yw-lb__nav",
        )
        .forEach(function (node) {
          node.style.removeProperty(prop);
        });
    });
  }

  function initMotion() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true }); // page heights use svh, so the address bar can't shift pins
    var all = gsap.utils.toArray;
    var clamp = gsap.utils.clamp;

    /* ---------- 1. camera intro ---------- */
    var introCam = document.querySelector(".yw-intro__cam");
    var glow = document.querySelector(".yw-intro__glow");
    var starLayer = document.querySelector(".yw-intro__stars");
    var sub = document.querySelector(".yw-intro__sub");
    var seeall = document.querySelector(".yw-seeall");
    var h1 = document.querySelector("[data-headline]");
    var stage = document.querySelector(".yw-intro__stage");

    /* headline: word-by-word, each word rising out of its own mask */
    var headline = site.headline;
    h1.textContent = "";
    h1.setAttribute("aria-label", headline);
    var words = headline.split(/\s+/);
    var wordInners = [];
    words.forEach(function (word, i) {
      var outer = el("span", "yw-word");
      outer.setAttribute("aria-hidden", "true");
      var inner = el("span", "yw-word__in", word);
      outer.appendChild(inner);
      h1.appendChild(outer);
      wordInners.push(inner);
      if (i < words.length - 1) h1.appendChild(document.createTextNode(" "));
    });

    /* specks of light drifting in the dark studio */
    var starList = [];
    var starCount = window.innerWidth < 600 ? 18 : 34;
    for (var si = 0; si < starCount; si++) {
      var star = el("span", "yw-star");
      var size = 1 + Math.random() * 2.1;
      star.style.left = (3 + Math.random() * 94).toFixed(2) + "%";
      star.style.top = (3 + Math.random() * 94).toFixed(2) + "%";
      star.style.width = star.style.height = size.toFixed(1) + "px";
      star.style.opacity = (0.2 + Math.random() * 0.5).toFixed(2);
      starLayer.appendChild(star);
      star._depth = 0.35 + Math.random() * 1.5;
      starList.push(star);
    }

    /* entrance: camera drops in with a little swing, words rise, the flash
       charges, then fires ONE gentle "welcome" pop (a single flash only) */
    gsap.set(introCam, { y: -Math.max(window.innerHeight * 0.6, 360), rotation: -9 });
    gsap.set(wordInners, { yPercent: 112 });
    gsap.set([sub, seeall], { y: 16, opacity: 0 });
    var charge = { v: 0 };
    var pop = { v: 0 };
    var setCharge = function () {
      stage.style.setProperty("--charge", charge.v.toFixed(3));
    };
    var setPop = function () {
      // the welcome pop never fights the scroll-driven flash
      if (!root.classList.contains("yw-scrolled")) stage.style.setProperty("--flash", pop.v.toFixed(3));
    };

    var introTl = gsap.timeline({ delay: 0.15 });
    introTl
      .to(introCam, { y: 0, rotation: 0, duration: 1.3, ease: "back.out(1.4)" })
      .to(wordInners, { yPercent: 0, duration: 0.55, stagger: 0.075, ease: "power3.out" }, "-=0.7")
      .to([sub, seeall], { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }, "-=0.3")
      .to(charge, { v: 1, duration: 0.9, ease: "power1.in", onUpdate: setCharge }, "-=0.4")
      .to(pop, { v: 0.7, duration: 0.07, ease: "none", onUpdate: setPop })
      .to(pop, { v: 0, duration: 0.55, ease: "power2.out", onUpdate: setPop })
      .to(charge, { v: 0.35, duration: 0.2, onUpdate: setCharge }, "<")
      .to(charge, { v: 1, duration: 1.4, ease: "power1.in", onUpdate: setCharge });

    starList.forEach(function (s) {
      gsap.to(s, {
        y: -s._depth * 190,
        x: -s._depth * 70,
        ease: "none",
        scrollTrigger: { trigger: intro, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      });
    });
    gsap.to(glow, {
      scale: 1.5,
      ease: "power1.in",
      scrollTrigger: { trigger: intro, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true },
    });

    /* ---------- 2. kinetic headings ---------- */
    all(".yw-h2").forEach(function (heading) {
      var text = heading.textContent.trim();
      heading.setAttribute("aria-label", text);
      heading.textContent = "";
      var wrap = el("span", "yw-ltrs");
      wrap.setAttribute("aria-hidden", "true");
      var letters = [];
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var letter = el("span", "yw-ltr", ch === " " ? "\u00A0" : ch);
        letter._tilt = (Math.random() * 2 - 1) * 16;
        wrap.appendChild(letter);
        letters.push(letter);
      }
      heading.appendChild(wrap);
      gsap.set(letters, {
        willChange: "transform",
        yPercent: -135,
        opacity: 0,
        rotation: function (i2, target) {
          return target._tilt;
        },
      });
      ScrollTrigger.create({
        trigger: heading,
        start: "top 86%",
        once: true,
        onEnter: function () {
          gsap.to(letters, {
            yPercent: 0,
            opacity: 1,
            rotation: 0,
            duration: 0.85,
            ease: "back.out(1.6)",
            stagger: 0.035,
            clearProps: "transform,willChange",
          });
        },
      });
    });

    /* ---------- 3. gallery photos pinned to the wall ---------- */
    all(".yw-entry").forEach(function (fig, i) {
      var frame = fig.querySelector(".yw-frame");
      var cap = fig.querySelector("figcaption");
      var shadow = fig.querySelector(".yw-pin-shadow");
      if (!frame || !cap) return;
      var tilt = (i % 2 ? 1 : -1) * (3.5 + (i % 3) * 0.9);
      gsap.set(frame, { transformOrigin: "50% 10%", rotation: tilt, y: i === 0 ? 16 : 56 + (i % 3) * 8, scale: 0.96 });
      gsap.set(cap, { y: 15, opacity: 0 });
      if (shadow) gsap.set(shadow, { opacity: 0.9 });
      ScrollTrigger.create({
        trigger: fig,
        start: "top 88%",
        once: true,
        onEnter: function () {
          var tl = gsap.timeline();
          tl.to(frame, { rotation: 0, y: 0, scale: 1, duration: 1.05, ease: "back.out(1.55)" }, 0)
            .to(shadow, { opacity: 0, duration: 0.85, ease: "power2.out" }, 0)
            .to(cap, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }, 0.15)
            .set(frame, { clearProps: "transform,transformOrigin" });
        },
      });
    });

    /* ---------- 4. pieces: mouse parallax + drag with spring back ---------- */
    var piecesSection = document.getElementById("pieces");
    var pieceStates = all(".yw-piece").map(function (fig, pieceIndex) {
      var inner = fig.querySelector(".yw-piece__inner");
      var st = {
        fig: fig,
        inner: inner,
        depth: parseFloat(fig.getAttribute("data-depth")) || 1,
        tx: 0,
        ty: 0,
        dragging: false,
        suppress: false,
      };
      st.qx = gsap.quickTo(inner, "x", { duration: 0.55, ease: "power3.out" });
      st.qy = gsap.quickTo(inner, "y", { duration: 0.55, ease: "power3.out" });
      gsap.set(inner, { opacity: 0, scale: 0.93 });
      ScrollTrigger.create({
        trigger: fig,
        start: "top 92%",
        once: true,
        onEnter: function () {
          gsap.to(inner, {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: "back.out(1.5)",
            delay: (pieceIndex % 6) * 0.05,
            clearProps: "opacity,scale",
          });
        },
      });

      var startX = 0,
        startY = 0,
        baseX = 0,
        baseY = 0,
        moved = false;

      var onMove = function (e) {
        if (!st.dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!moved && Math.sqrt(dx * dx + dy * dy) > 4) {
          moved = true;
          fig.classList.add("is-dragging");
          gsap.to(inner, { scale: 1.045, duration: 0.25, ease: "power2.out" });
        }
        if (!moved) return;
        gsap.set(inner, { x: baseX + dx, y: baseY + dy });
        if (e.cancelable) e.preventDefault();
      };
      var onUp = function () {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (!st.dragging) return;
        st.dragging = false;
        fig.classList.remove("is-dragging");
        if (moved) {
          st.suppress = true;
          window.setTimeout(function () {
            st.suppress = false;
          }, 300);
        }
        gsap.to(inner, {
          x: moved ? st.tx : baseX,
          y: moved ? st.ty : baseY,
          scale: 1,
          duration: moved ? 1.1 : 0.4,
          ease: moved ? "elastic.out(1, 0.55)" : "power2.out",
          clearProps: "scale",
        });
      };

      /* No pointer capture: capturing on pointerdown would retarget the click
         away from the photo button and break a plain click. */
      fig.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        st.dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        baseX = Number(gsap.getProperty(inner, "x")) || 0;
        baseY = Number(gsap.getProperty(inner, "y")) || 0;
        gsap.killTweensOf(inner, "x,y");
        window.addEventListener("pointermove", onMove, { passive: false });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
      fig.addEventListener(
        "click",
        function (e) {
          if (st.suppress) {
            e.preventDefault();
            e.stopPropagation();
            st.suppress = false;
          }
        },
        true,
      );
      return st;
    });

    if (piecesSection) {
      var boardRect = function () {
        return board.getBoundingClientRect();
      };
      piecesSection.addEventListener(
        "pointermove",
        function (e) {
          if (e.pointerType === "touch") return;
          var r = boardRect();
          if (!r.width) return;
          var nx = (e.clientX - r.left) / r.width - 0.5;
          var ny = (e.clientY - r.top) / r.height - 0.5;
          pieceStates.forEach(function (st) {
            if (st.dragging) return;
            // a gentle drift: never enough to touch the next print
            st.tx = nx * 12 * st.depth;
            st.ty = ny * 10 * st.depth;
            st.qx(st.tx);
            st.qy(st.ty);
          });
        },
        { passive: true },
      );
      piecesSection.addEventListener("pointerleave", function () {
        pieceStates.forEach(function (st) {
          if (st.dragging) return;
          st.tx = 0;
          st.ty = 0;
          st.qx(0);
          st.qy(0);
        });
      });
    }

    /* ---------- 5. series strip: scroll-linked sideways + speed skew ---------- */
    var seriesSection = document.getElementById("series");
    var track = document.querySelector(".yw-series__track");
    var seriesRail = document.querySelector(".yw-series__rail");
    if (seriesSection && seriesRail) {
      // photos in the sideways strip load before it pins, so it's never blank
      ScrollTrigger.create({
        trigger: seriesSection,
        start: "top 250%",
        once: true,
        onEnter: function () {
          seriesRail.querySelectorAll("img").forEach(function (i) { i.loading = "eager"; });
        },
      });
    }
    if (seriesSection && track && seriesRail) {
      var setEls = Array.prototype.slice.call(seriesRail.querySelectorAll(".yw-set"));
      var skewers = setEls.map(function (set) {
        return gsap.quickTo(set, "skewX", { duration: 0.45, ease: "power2.out" });
      });
      var skewIdle = 0;
      var travel = function () {
        var cs = window.getComputedStyle(track);
        var visible = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return Math.max(0, seriesRail.scrollWidth - visible);
      };
      gsap.to(seriesRail, {
        x: function () {
          return -travel();
        },
        ease: "none",
        scrollTrigger: {
          /* the section holds while the strip travels, so the sideways move
             happens on screen instead of during the section's whole transit */
          trigger: seriesSection,
          start: "center center",
          end: function () {
            return "+=" + Math.min(travel(), window.innerHeight * 1.1);
          },
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var skew = clamp(-5, 5, self.getVelocity() / -850);
            skewers.forEach(function (q2) {
              q2(skew);
            });
            window.clearTimeout(skewIdle);
            skewIdle = window.setTimeout(function () {
              skewers.forEach(function (q2) {
                q2(0);
              });
            }, 120);
          },
        },
      });
    }

    /* keyboard: tabbing to a photo in the strip scrolls the page so it shows */
    if (seriesSection && track && seriesRail) {
      seriesRail.addEventListener("focusin", function (e) {
        var st = ScrollTrigger.getAll().filter(function (t) { return t.pin === seriesSection; })[0];
        if (!st) return;
        var item = e.target.closest(".yw-open") || e.target;
        var max = travel();
        if (!max) return;
        var cs = window.getComputedStyle(track);
        var visible = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        // the photo's left edge inside the strip, then centre it on screen
        var left = item.getBoundingClientRect().left - seriesRail.getBoundingClientRect().left;
        var want = clamp(0, max, left - visible / 2 + item.offsetWidth / 2);
        window.scrollTo(0, st.start + (want / max) * (st.end - st.start));
      });
    }

    /* about: a quiet fade-up, in keeping with the wall */
    gsap.from(".yw-about__photo", {
      y: 46,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: ".yw-about", start: "top 82%", once: true },
    });
    gsap.from(".yw-about__text p", {
      y: 22,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: { trigger: ".yw-about", start: "top 78%", once: true },
    });

    /* ---------- 7. micro details ---------- */
    var logoLink = document.querySelector(".yw-monogram-link");
    var spin = function () {
      if (!logoLink) return;
      gsap.to(logoLink, { rotation: "+=90", duration: 0.75, ease: "back.out(2)", overwrite: "auto" });
    };
    ["gallery", "pieces", "series", "about", "contact"].forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: function (self) {
          if (self.isActive) spin();
        },
      });
    });

    var helloPill = document.querySelector(".yw-hello");
    var wobble = function () {
      if (!helloPill) return;
      gsap
        .timeline()
        .to(helloPill, { rotation: -7, duration: 0.11, ease: "power2.out" })
        .to(helloPill, { rotation: 6, duration: 0.14, ease: "power2.inOut" })
        .to(helloPill, { rotation: -3.5, duration: 0.12, ease: "power2.inOut" })
        .to(helloPill, { rotation: 0, duration: 0.26, ease: "power2.out" })
        .set(helloPill, { clearProps: "rotation" });
    };
    ScrollTrigger.create({
      trigger: footer,
      start: "top 78%",
      onEnter: wobble,
      onEnterBack: wobble,
    });

    /* Keep measurements honest once fonts and photos have settled. */
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }

    /* Safety net: if a trigger somehow never fires, in-view content is
       revealed anyway instead of waiting behind an animation. */
    window.setTimeout(function () {
      var vh = window.innerHeight;
      document
        .querySelectorAll(".yw-word__in, .yw-ltr, .yw-frame, .yw-entry figcaption, .yw-piece__inner, .yw-about__photo")
        .forEach(function (node) {
          var r = node.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          var cs = window.getComputedStyle(node);
          if (parseFloat(cs.opacity) < 0.05) {
            gsap.set(node, { clearProps: "opacity,transform" });
          }
        });
    }, 4000);
  }
})();

/* phones: the bottom menu slides away while reading downwards and comes back
   when scrolling up, so it never sits on top of text for long */
(function () {
  var nav = document.querySelector(".yw-corner--bl.yw-nav");
  var footer = document.querySelector(".yw-footer");
  if (!nav || !footer) return;
  var lastY = window.scrollY, ticking = false;
  function check() {
    ticking = false;
    var y = window.scrollY;
    var dy = y - lastY;
    var inFooter = footer.getBoundingClientRect().top < window.innerHeight * 0.85;
    // the footer has its own menu: never show two menus at once (all screen sizes)
    document.documentElement.classList.toggle("yw-nav-footer", footer.getBoundingClientRect().top < window.innerHeight);
    if (Math.abs(dy) > 6 || inFooter) {
      document.documentElement.classList.toggle("yw-nav-away", (dy > 0 && y > 200) || inFooter);
      lastY = y;
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  }, { passive: true });
})();
