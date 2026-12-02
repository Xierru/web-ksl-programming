/* ============================================================
   GSAP MOTION — DIVISI PROGRAMMING KSL UNG
   Lapisan animasi. Interaksi utama tetap ada di js/app.js.
   ============================================================ */

(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  const hasSplitText = typeof window.SplitText !== "undefined";
  const hasScrollTo = typeof window.ScrollToPlugin !== "undefined";
  const hasFlip = typeof window.Flip !== "undefined";
  const hasObserver = typeof window.Observer !== "undefined";
  const hasScramble = typeof window.ScrambleTextPlugin !== "undefined";

  const showReveals = () => {
    $$(".reveal").forEach((element) => element.classList.add("is-in"));
  };

  if (!hasGSAP) {
    showReveals();
    return;
  }

  const gsap = window.gsap;

  const plugins = [
    window.ScrollTrigger,
    window.SplitText,
    window.ScrollToPlugin,
    window.Flip,
    window.Observer,
    window.ScrambleTextPlugin,
  ].filter(Boolean);

  if (plugins.length) gsap.registerPlugin(...plugins);

  if (reduced) {
    showReveals();
    root.classList.add("reduced-motion");
    return;
  }

  root.classList.add("gsap");

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ----------------------------------------------------------
     Tunggu boot screen selesai sebelum hero masuk.
     ---------------------------------------------------------- */
  const whenBooted = (callback) => {
    if (root.dataset.booted === "1" || !$("#boot")) {
      callback();
      return;
    }

    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      window.removeEventListener("prg:booted", run);
      callback();
    };

    window.addEventListener("prg:booted", run);
    window.setTimeout(run, 3600);
  };

  /* ----------------------------------------------------------
     Hero
     ---------------------------------------------------------- */
  function heroMotion() {
    const hero = $(".hero");
    if (!hero) return;

    const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

    timeline
      .from(".nav__brand, .nav__links, .nav__actions", {
        y: -18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
      }, 0)
      .from(".eyebrow", { y: 16, opacity: 0, duration: 0.6 }, 0.1)
      .from(".hero__line", {
        yPercent: 55,
        opacity: 0,
        rotateX: -8,
        duration: 0.95,
        stagger: 0.12,
      }, 0.2)
      .from(".lede", { y: 22, opacity: 0, duration: 0.7 }, 0.42)
      .from(".hero .actions .btn", {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
      }, 0.52)
      .from(".hero__meta .stat", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
      }, 0.66)
      .from(".photo-frame", {
        clipPath: "inset(0 0 100% 0)",
        duration: 1.05,
        ease: "power4.inOut",
      }, 0.25)
      .from(".terminal", { y: 30, opacity: 0, duration: 0.75 }, 0.7)
      .from(".scroll-cue", { y: 12, opacity: 0, duration: 0.5 }, 0.95);

    gsap.from(".photo-frame__img img", {
      scale: 1.07,
      duration: 1.5,
      ease: "power3.out",
    }, 0.3);

    gsap.to(".scroll-cue i", {
      scaleY: 1.45,
      opacity: 0.45,
      transformOrigin: "top center",
      repeat: -1,
      yoyo: true,
      duration: 1.15,
      ease: "sine.inOut",
    });

    if (window.matchMedia("(min-width: 768px)").matches) {
      gsap.to(".hero__visual", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero__copy", {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero__ghost", {
        yPercent: -14,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }
  }

  /* ----------------------------------------------------------
     Ticker: loop GSAP + reaksi kecepatan scroll.
     ---------------------------------------------------------- */
  function tickerMotion() {
    const track = $(".ticker__track");
    if (!track || !hasScrollTrigger) return;

    track.classList.add("is-gsap");
    const tween = gsap.to(track, {
      xPercent: -50,
      duration: 34,
      ease: "none",
      repeat: -1,
    });

    const ticker = track.closest(".ticker");
    if (ticker && finePointer) {
      ticker.addEventListener("pointerenter", () => {
        gsap.to(tween, { timeScale: 0.22, duration: 0.4, overwrite: true });
      });
      ticker.addEventListener("pointerleave", () => {
        gsap.to(tween, { timeScale: 1, duration: 0.5, overwrite: true });
      });
    }

    let settleTimer = 0;

    window.ScrollTrigger.create({
      onUpdate: (self) => {
        const boost = Math.min(Math.abs(self.getVelocity()) / 900, 2.4);
        gsap.to(tween, { timeScale: 1 + boost, duration: 0.2, overwrite: true });
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => {
          gsap.to(tween, { timeScale: 1, duration: 0.7, overwrite: true });
        }, 140);
      },
    });
  }

  /* ----------------------------------------------------------
     Reveal semua elemen .reveal saat masuk viewport.
     ---------------------------------------------------------- */
  function revealMotion() {
    if (!hasScrollTrigger) {
      gsap.from(".reveal", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
      });
      return;
    }

    gsap.set(".reveal", { y: 32, opacity: 0 });

    window.ScrollTrigger.batch(".reveal", {
      start: "top 88%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          overwrite: true,
        });
      },
    });

    // Jaga-jaga kalau ada elemen yang sudah kelihatan sebelum trigger siap.
    window.setTimeout(() => {
      $$(".reveal").forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          gsap.to(element, { y: 0, opacity: 1, duration: 0.6, overwrite: true });
        }
      });
    }, 500);
  }

  /* ----------------------------------------------------------
     Anchor halus dengan ScrollToPlugin.
     ---------------------------------------------------------- */
  function smoothAnchors() {
    if (!hasScrollTo) return;

    const nav = $("#nav");

    const scrollToTarget = (target) => {
      const isTop = target.id === "top";
      const offset = nav ? nav.offsetHeight + 12 : 12;
      const y = isTop
        ? 0
        : Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
      const distance = Math.abs(y - window.scrollY);

      gsap.to(window, {
        duration: gsap.utils.clamp(0.45, 1.15, distance / 2200),
        ease: "power3.inOut",
        overwrite: "auto",
        scrollTo: { y, autoKill: true },
      });
    };

    document.addEventListener("click", (event) => {
      if (
        event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      ) return;

      const link = event.target.closest('a[href^="#"]');
      if (!link || link.classList.contains("skip-link")) return;

      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", hash);
      }
      scrollToTarget(target);
    });
  }

  /* ----------------------------------------------------------
     Menu seluler: stagger saat dibuka.
     ---------------------------------------------------------- */
  function menuMotion() {
    const menu = $("#menu");
    if (!menu) return;

    window.addEventListener("prg:menu-toggle", (event) => {
      if (!event.detail || !event.detail.open) return;
      const items = $$(".menu__inner > .label, .menu__links a, .menu .btn, .menu__foot", menu);
      if (!items.length) return;

      gsap.fromTo(items, { y: 18, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.055,
        delay: 0.04,
        ease: "power3.out",
        overwrite: true,
      });
    });
  }

  /* ----------------------------------------------------------
     Detail per section.
     ---------------------------------------------------------- */
  function sectionMotion() {
    if ($(".stamp svg")) {
      gsap.to(".stamp svg", {
        rotation: 360,
        duration: 30,
        repeat: -1,
        ease: "none",
        transformOrigin: "50% 50%",
      });
    }

    if ($(".quote__mark")) {
      gsap.to(".quote__mark", {
        y: -10,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    const joinTitle = $(".join__title");
    const animateJoinTitle = () => {
      if (!joinTitle) return;

      if (hasSplitText) {
        window.SplitText.create(joinTitle, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              duration: 1,
              stagger: 0.12,
              ease: "power4.out",
              scrollTrigger: {
                trigger: joinTitle,
                start: "top 86%",
                once: true,
              },
            });
          },
        });
        return;
      }

      if (hasScrollTrigger) {
        gsap.from(joinTitle, {
          y: 34,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: joinTitle,
            start: "top 86%",
            once: true,
          },
        });
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(animateJoinTitle);
    } else {
      animateJoinTitle();
    }

    if (hasScrollTrigger) {
      gsap.from(".footer__brand, .footer__nav", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".footer",
          start: "top 90%",
          once: true,
        },
      });

      gsap.from(".footer__credit-label, .footer__credit-card, .footer__share", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".footer__credit",
          start: "top 92%",
          once: true,
        },
      });

      gsap.from(".footer__bottom span", {
        y: 12,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".footer__bottom",
          start: "top 96%",
          once: true,
        },
      });
    }

    $$(".faq-item").forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        const content = item.querySelector("p");
        if (!content) return;
        gsap.fromTo(content, { y: -6, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
        });
      });
    });
  }

  /* ----------------------------------------------------------
     Parallax desktop saja.
     ---------------------------------------------------------- */
  function parallaxMotion() {
    if (!hasScrollTrigger) return;

    gsap.matchMedia().add("(min-width: 768px)", () => {
      const aboutPhoto = $(".about__photo img");
      if (aboutPhoto) {
        gsap.to(aboutPhoto, {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: ".about__photo",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      $$(".gallery__media img").forEach((image) => {
        gsap.to(image, {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: image.closest("figure"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      const joinDots = $(".join__dots");
      if (joinDots) {
        gsap.to(joinDots, {
          yPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: ".join",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
  }

  /* ----------------------------------------------------------
     Quiz: transisi tiap render + feedback jawaban.
     ---------------------------------------------------------- */
  function quizMotion() {
    const initialCard = $("#quiz-stage .quiz-card");
    if (initialCard) {
      gsap.from(initialCard, {
        y: 18,
        opacity: 0,
        duration: 0.6,
        delay: 0.15,
        ease: "power3.out",
      });
    }

    window.addEventListener("prg:quiz-render", () => {
      const stage = $("#quiz-stage");
      if (!stage) return;

      const card = $(".quiz-card", stage);
      if (!card) return;

      gsap.fromTo(card, { y: 24, opacity: 0, scale: 0.985 }, {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.55,
        ease: "power3.out",
        overwrite: true,
      });

      const items = $$(".quiz-start > *, .quiz-opt, .quiz-result > *", stage);
      if (items.length) {
        gsap.fromTo(items, { y: 12, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          delay: 0.08,
          ease: "power2.out",
          overwrite: true,
        });
      }
    });

    window.addEventListener("prg:quiz-answer", (event) => {
      const feedback = $("#quiz-feedback");
      if (feedback) {
        gsap.fromTo(feedback, { y: 10, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
        });
      }

      const correct = event.detail && event.detail.correct;
      const target = $(".quiz-opt.is-correct") || $(".quiz-opt.is-wrong");
      if (target) {
        gsap.fromTo(target, { scale: 0.97 }, {
          scale: 1,
          duration: 0.45,
          ease: correct ? "back.out(2)" : "elastic.out(1, 0.45)",
        });
      }
    });
  }

  /* ----------------------------------------------------------
     Modal anggota + lightbox.
     ---------------------------------------------------------- */
  function overlayMotion() {
    window.addEventListener("prg:member-open", () => {
      const modal = $("#member-modal");
      if (!modal) return;

      const info = $$(".modal__info > *", modal);
      if (info.length) {
        gsap.fromTo(info, { y: 14, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: true,
        });
      }

      const image = $("#modal-img", modal);
      if (image) {
        gsap.fromTo(image, { scale: 1.06 }, {
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          overwrite: true,
        });
      }
    });

    window.addEventListener("prg:lightbox-open", () => {
      const panel = $("#gallery-modal .lightbox__panel");
      if (!panel) return;
      gsap.fromTo(panel, { y: 18, scale: 0.97, opacity: 0 }, {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    });

    window.addEventListener("prg:lightbox-change", () => {
      const image = $("#lightbox-img");
      if (!image) return;
      gsap.fromTo(image, { opacity: 0.35, scale: 0.985 }, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: "power2.out",
        overwrite: true,
      });
    });
  }

  /* ----------------------------------------------------------
     Filter roster: FLIP untuk pergeseran layout.
     ---------------------------------------------------------- */
  let rosterState = null;
  let rosterRefreshTimer = 0;

  function scheduleRosterRefresh() {
    window.clearTimeout(rosterRefreshTimer);
    rosterRefreshTimer = window.setTimeout(refreshScrollTriggers, 340);
  }

  function rosterMotion() {
    window.addEventListener("prg:roster-before-filter", (event) => {
      rosterState = null;
      if (!hasFlip || (event.detail && event.detail.initial)) return;

      const cards = $$("#leads .lead-card:not(.is-hidden), #member-grid .m-card:not(.is-hidden)");
      if (!cards.length) return;
      rosterState = window.Flip.getState(cards, { props: "opacity" });
    });

    window.addEventListener("prg:roster-filter", (event) => {
      if (event.detail && event.detail.initial) {
        rosterState = null;
        return;
      }

      const cards = $$("#leads .lead-card:not(.is-hidden), #member-grid .m-card:not(.is-hidden)");
      if (!cards.length) {
        rosterState = null;
        scheduleRosterRefresh();
        return;
      }

      if (rosterState && hasFlip) {
        const state = rosterState;
        rosterState = null;

        window.Flip.from(state, {
          targets: cards,
          duration: 0.55,
          ease: "power3.inOut",
          absolute: true,
          scale: true,
          onEnter: (elements) => {
            if (!elements.length) return;
            gsap.fromTo(elements, { opacity: 0 }, {
              opacity: 1,
              duration: 0.42,
              stagger: 0.035,
              ease: "power2.out",
              overwrite: true,
            });
          },
          onComplete: scheduleRosterRefresh,
        });
        return;
      }

      gsap.fromTo(cards, { y: 16, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.035,
        ease: "power2.out",
        overwrite: true,
      });
      scheduleRosterRefresh();
    });
  }

  /* ----------------------------------------------------------
     Swipe overlay pakai Observer.
     ---------------------------------------------------------- */
  function swipeMotion() {
    if (!hasObserver) return;

    const bindSwipe = (target, tolerance, ignore, nextSelector, prevSelector) => {
      if (!target) return;

      let consumed = false;

      window.Observer.create({
        target,
        type: "touch",
        tolerance,
        ignore,
        onPress: () => {
          consumed = false;
        },
        onLeft: () => {
          if (consumed) return;
          consumed = true;
          const next = $(nextSelector, target);
          if (next) next.click();
        },
        onRight: () => {
          if (consumed) return;
          consumed = true;
          const prev = $(prevSelector, target);
          if (prev) prev.click();
        },
      });
    };

    bindSwipe(
      $("#gallery-modal"),
      52,
      ".lightbox__nav, .lightbox__close",
      "#lightbox-next",
      "#lightbox-prev"
    );

    bindSwipe(
      $("#member-modal"),
      64,
      ".modal__nav-btn, .modal__close",
      "#modal-next",
      "#modal-prev"
    );
  }

  /* ----------------------------------------------------------
     Easter egg Gifar: creator mode.
     ---------------------------------------------------------- */
  function eggMotion() {
    const egg = $("#gifar-egg");
    if (!egg) return;

    const title = $("#egg-title", egg);
    const titleText = title ? title.textContent.trim() : "GIFAR";
    let eggTimeline = null;
    let rainTweens = [];

    const buildRain = () => {
      const rain = $("#egg-rain", egg);
      if (!rain || rain.children.length) return;

      const columns = window.matchMedia("(max-width: 700px)").matches ? 9 : 16;
      for (let index = 0; index < columns; index += 1) {
        const column = document.createElement("span");
        let text = "";
        for (let line = 0; line < 46; line += 1) {
          text += Math.random() > 0.5 ? "1" : "0";
        }
        column.textContent = text;
        column.style.left = `${(index / columns) * 100}%`;
        rain.appendChild(column);
      }
    };

    const stopRain = () => {
      rainTweens.forEach((tween) => tween.kill());
      rainTweens = [];
      $$("#egg-rain span", egg).forEach((column) => {
        gsap.set(column, { clearProps: "transform" });
      });
    };

    const startRain = () => {
      buildRain();
      const columns = $$("#egg-rain span", egg);
      rainTweens = columns.map((column) => gsap.fromTo(column, {
        yPercent: -100,
      }, {
        yPercent: 100,
        duration: gsap.utils.random(9, 19),
        delay: gsap.utils.random(0, 3),
        repeat: -1,
        ease: "none",
      }));
    };

    const resetEgg = () => {
      if (eggTimeline) {
        eggTimeline.kill();
        eggTimeline = null;
      }
      stopRain();

      const animated = $$(
        ".egg__panel, .egg__portrait, .egg__kicker, .egg__lede, .egg__stamp, .egg__hint, .egg__log span, .egg__badge, .egg__actions",
        egg
      );
      if (animated.length) gsap.set(animated, { clearProps: "all" });

      if (title) {
        title.textContent = titleText;
        gsap.set(title, { clearProps: "all" });
      }
    };

    window.addEventListener("prg:egg-open", () => {
      resetEgg();
      startRain();

      eggTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      eggTimeline
        .from(".egg__panel", { y: 26, opacity: 0, duration: 0.55 }, 0)
        .from(".egg__portrait", { scale: 0.82, rotate: -6, opacity: 0, duration: 0.7 }, 0.08)
        .from(".egg__kicker", { y: 14, opacity: 0, duration: 0.45 }, 0.2)
        .from(".egg__lede", { y: 14, opacity: 0, duration: 0.5 }, 0.28)
        .from(".egg__stamp", { scale: 1.45, opacity: 0, duration: 0.45, ease: "back.out(2)" }, 0.55)
        .from(".egg__hint", { y: 10, opacity: 0, duration: 0.4 }, 0.4)
        .fromTo(".egg__log span", { x: -8, opacity: 0 }, {
          x: 0,
          opacity: 1,
          duration: 0.28,
          stagger: 0.1,
        }, 0.42)
        .from(".egg__badge", {
          scale: 1.28,
          rotate: -10,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(1.8)",
        }, 0.9)
        .from(".egg__actions", { y: 12, opacity: 0, duration: 0.4 }, 1);

      if (title && hasScramble) {
        eggTimeline.fromTo(title, { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.15);
        eggTimeline.to(title, {
          duration: 1.15,
          ease: "none",
          scrambleText: {
            text: titleText,
            chars: "01<>_/\\",
            revealDelay: 0.25,
            speed: 0.7,
          },
        }, 0.18);
      } else if (title) {
        eggTimeline.from(title, { y: 18, opacity: 0, duration: 0.5 }, 0.18);
      }
    });

    window.addEventListener("prg:egg-close", resetEgg);
  }

  /* ----------------------------------------------------------
     Tombol magnetik (desktop).
     ---------------------------------------------------------- */
  function magneticButtons() {
    if (!finePointer) return;

    $$(".btn").forEach((button) => {
      const xTo = gsap.quickTo(button, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(button, "y", { duration: 0.35, ease: "power3.out" });

      button.addEventListener("pointermove", (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        const rect = button.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.08);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.08);
      });

      const reset = () => {
        xTo(0);
        yTo(0);
      };

      button.addEventListener("pointerleave", reset);
      button.addEventListener("blur", reset);
    });
  }

  function refreshScrollTriggers() {
    if (hasScrollTrigger) window.ScrollTrigger.refresh();
  }

  whenBooted(heroMotion);

  tickerMotion();
  revealMotion();
  smoothAnchors();
  menuMotion();
  sectionMotion();
  parallaxMotion();
  quizMotion();
  overlayMotion();
  swipeMotion();
  rosterMotion();
  eggMotion();
  magneticButtons();

  window.addEventListener("load", refreshScrollTriggers);
  window.setTimeout(refreshScrollTriggers, 900);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refreshScrollTriggers, 220);
  });
})();
