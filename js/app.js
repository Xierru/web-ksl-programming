/* ============================================================
   DIVISI PROGRAMMING — KSL UNG / SINERGI 2026
   Interaksi: boot, terminal, roster, modal, quiz, dsb.
   HTML + CSS + JS murni, tanpa library.
   ============================================================ */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));

  const fmt = (value) => esc(value).replace(/`([^`]+)`/g, "<code>$1</code>");
  const pad2 = (value) => String(value).padStart(2, "0");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const site = (typeof SITE !== "undefined" && SITE) || {};
  const members = (typeof MEMBERS !== "undefined" && Array.isArray(MEMBERS)) ? MEMBERS : [];
  const quizData = (typeof QUIZ !== "undefined" && Array.isArray(QUIZ)) ? QUIZ : [];
  const ranks = (typeof RANKS !== "undefined" && Array.isArray(RANKS)) ? RANKS : [];

  function normalizeWhatsAppUrl(value) {
    return String(value || "")
      .trim()
      .replace(/^https?:\/\/wa\.me\/0(\d+)/i, "https://wa.me/62$1")
      .replace(/^https?:\/\/api\.whatsapp\.com\/send\?phone=0(\d+)/i, "https://api.whatsapp.com/send?phone=62$1");
  }

  const groupUrl = normalizeWhatsAppUrl(site.groupUrl);
  const memberById = new Map(members.map((member) => [member.id, member]));
  const numberById = new Map(members.map((member, index) => [member.id, pad2(index + 1)]));

  /* ----------------------------------------------------------
     Util kecil
     ---------------------------------------------------------- */
  const bodyLocks = new Set();

  function setBodyLock(key, on) {
    if (on) bodyLocks.add(key);
    else bodyLocks.delete(key);
    document.body.classList.toggle("is-locked", bodyLocks.size > 0);
  }

  let toastTimer = 0;

  function toast(message) {
    const element = $("#toast");
    if (!element) return;
    element.textContent = message;
    element.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => element.classList.remove("is-on"), 3800);
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swap]] = [copy[swap], copy[index]];
    }
    return copy;
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  /* ----------------------------------------------------------
     Boot screen
     ---------------------------------------------------------- */
  function initBoot() {
    const boot = $("#boot");
    if (!boot) {
      document.documentElement.dataset.booted = "1";
      return;
    }

    let closed = false;

    const onKey = (event) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        finish(false);
      }
    };

    function finish(immediate) {
      if (closed) return;
      closed = true;
      boot.classList.add("is-done");
      setBodyLock("boot", false);
      document.removeEventListener("keydown", onKey);
      try {
        window.sessionStorage.setItem("prg-booted", "1");
      } catch (error) {
        /* storage bisa diblokir saat file:// */
      }
      document.documentElement.dataset.booted = "1";
      window.dispatchEvent(new CustomEvent("prg:booted"));
      if (immediate) boot.remove();
      else window.setTimeout(() => boot.remove(), 560);
    }

    let seen = false;
    try {
      seen = window.sessionStorage.getItem("prg-booted") === "1";
    } catch (error) {
      seen = false;
    }

    if (reduced || seen) {
      finish(true);
      return;
    }

    setBodyLock("boot", true);
    boot.addEventListener("click", () => finish(false));
    document.addEventListener("keydown", onKey);

    const log = $("#boot-log");
    const steps = [
      ["$ mount ./divisi-programming", ""],
      ["[ ok ] samua profil anggota", "ok"],
      ["[ ok ] quiz", "ok"],
      ["[ ok ] siap nerima anggota baru", "ok"],
    ];

    let step = 0;

    const write = () => {
      if (closed) return;
      if (step >= steps.length) {
        window.setTimeout(() => finish(false), 420);
        return;
      }
      const [text, className] = steps[step];
      step += 1;
      if (log) {
        const line = document.createElement("span");
        if (className) line.className = className;
        line.textContent = `${text}\n`;
        log.appendChild(line);
      }
      window.setTimeout(write, 250);
    };

    write();
    window.setTimeout(() => finish(false), 2800);
  }

  /* ----------------------------------------------------------
     Terminal hero
     ---------------------------------------------------------- */
  function initTerminal() {
    const element = $("#hero-term");
    if (!element) return;

    const steps = [
      { command: "whoami", output: "divisi_programming" },
      { command: "ls anggota/", output: `${members.length} nama, 1 divisi` },
      { command: "./kenalan.sh", output: "[ok] siap belajar bareng" },
    ];

    const caret = '<span class="caret"></span>';
    const replay = $("#hero-term-replay");
    let runId = 0;

    const renderStatic = () => {
      element.innerHTML = steps
        .map((step) => `<span class="cmd">$ ${esc(step.command)}</span>\n<span class="dim">${esc(step.output)}</span>`)
        .join("\n") + `\n${caret}`;
    };

    const play = async () => {
      const id = ++runId;
      const lines = [];
      const draw = () => {
        element.innerHTML = `${lines.join("\n")}\n${caret}`;
      };

      if (reduced) {
        renderStatic();
        return;
      }

      element.innerHTML = caret;
      await wait(180);

      for (const step of steps) {
        if (id !== runId) return;
        let line = '<span class="cmd">$ </span>';
        lines.push(line);

        for (const character of step.command) {
          if (id !== runId) return;
          line += esc(character);
          lines[lines.length - 1] = line;
          draw();
          await wait(20);
        }

        await wait(220);
        if (id !== runId) return;
        lines.push(`<span class="dim">${esc(step.output)}</span>`);
        draw();
        await wait(460);
      }
    };

    if (replay) replay.addEventListener("click", play);
    play();
  }

  /* ----------------------------------------------------------
     Angka dinamis
     ---------------------------------------------------------- */
  function initDynamicCopy() {
    const total = members.length;
    const leaders = members.filter((member) => member.lead).length;
    const faceCount = quizData.filter((question) => question.type === "face").length;
    const quizTotal = quizData.length;

    const memberCount = $("#member-count");
    if (memberCount) memberCount.textContent = `${total} ANGGOTA`;

    const joinCount = $("#join-count");
    if (joinCount) joinCount.textContent = String(total);

    const quizSummary = $("#quiz-summary");
    if (quizSummary) {
      quizSummary.innerHTML = `${faceCount} wajah anggota, ${quizTotal - faceCount} soal programming, Linux &amp; divisi. Buktikan kamu sudah kenal tim barumu.`;
    }

    const quizTotalElement = $("#quiz-total");
    if (quizTotalElement) quizTotalElement.textContent = String(quizTotal);

    const description = `Kenalan sama ${total} anggota Divisi Programming KSL UNG. Lihat profil, ikut quiz, lalu gabung.`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute("content", description);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);

    const stats = $$(".hero__meta [data-count]");
    if (stats[0]) stats[0].dataset.count = String(total);
    if (stats[1]) stats[1].dataset.count = String(leaders);

    stats.forEach((element) => {
      const padding = Number(element.dataset.pad) || 0;
      element.textContent = padding ? "0".padStart(padding, "0") : "0";
    });
  }

  function finalCount(element) {
    const target = Number(element.dataset.count) || 0;
    const padding = Number(element.dataset.pad) || 0;
    element.textContent = padding ? String(target).padStart(padding, "0") : String(target);
  }

  function animateCount(element) {
    if (reduced) {
      finalCount(element);
      return;
    }

    const target = Number(element.dataset.count) || 0;
    const padding = Number(element.dataset.pad) || 0;
    const started = performance.now();
    const duration = 1050;

    const tick = (now) => {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = padding ? String(value).padStart(padding, "0") : String(value);
      if (progress < 1) window.requestAnimationFrame(tick);
    };

    window.requestAnimationFrame(tick);
  }

  function initCounts() {
    const elements = $$("[data-count]");
    if (!elements.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      elements.forEach(finalCount);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animateCount(entry.target);
      });
    }, { threshold: 0.5 });

    elements.forEach((element) => observer.observe(element));
  }

  /* ----------------------------------------------------------
     Roster
     ---------------------------------------------------------- */
  function renderTeam() {
    const leadsElement = $("#leads");
    const gridElement = $("#member-grid");
    const leaders = members.filter((member) => member.lead);
    const regular = members.filter((member) => !member.lead);

    if (leadsElement) {
      leadsElement.innerHTML = leaders.map((member, index) => {
        const alt = member.alt || `Foto ${member.name}`;
        const number = numberById.get(member.id) || pad2(index + 1);
        const batch = String(member.batch ?? "").trim();
        const role = `${member.role || "Anggota"}${batch ? ` · B${batch}` : ""}`;
        return `
          <button class="lead-card reveal" type="button" data-member="${esc(member.id)}"
            aria-haspopup="dialog" aria-label="Lihat profil ${esc(member.name)}"
            style="--d:${index * 80}ms">
            <span class="lead-card__media">
              <img src="${esc(member.photo)}" alt="${esc(alt)}" width="600" height="750"
                loading="lazy" decoding="async" />
            </span>
            <span class="lead-card__body">
              <span class="lead-card__index">${number}</span>
              <span class="lead-card__role">${esc(role)}</span>
              <span class="lead-card__name">${esc(member.name)}</span>
              <span class="lead-card__hint">Lihat profil <span aria-hidden="true">↗</span></span>
            </span>
          </button>`;
      }).join("");
    }

    if (gridElement) {
      const cards = regular.map((member, index) => {
        const alt = member.alt || `Foto ${member.name}`;
        const number = numberById.get(member.id) || pad2(index + 3);
        const full = member.full ? esc(member.full) : "Anggota Divisi Programming";
        const fullClass = member.full ? "m-card__full" : "m-card__full m-card__full--muted";
        const batch = String(member.batch ?? "").trim();
        const role = `Anggota${batch ? ` · B${batch}` : ""}`;
        const isCreator = member.name === site.creator;
        return `
          <button class="m-card reveal${isCreator ? " m-card--creator" : ""}" type="button" data-member="${esc(member.id)}"
            aria-haspopup="dialog" aria-label="Lihat profil ${esc(member.name)}"
            style="--d:${Math.min(index * 45, 360)}ms">
            <span class="m-card__media">
              <img src="${esc(member.photo)}" alt="${esc(alt)}" width="480" height="600"
                loading="lazy" decoding="async" />
              <span class="m-card__id">PRG-${number}</span>
              ${isCreator ? '<span class="m-card__creator">★ CREATOR</span>' : ""}
              <span class="m-card__role">${esc(role)}</span>
              <span class="m-card__go" aria-hidden="true">↗</span>
            </span>
            <span class="m-card__body">
              <span class="m-card__name">${esc(member.name)}</span>
              <span class="${fullClass}">${full}</span>
            </span>
          </button>`;
      }).join("");

      const joinCard = `
        <a class="m-card m-card--join reveal" href="#gabung"
          aria-label="Lihat cara gabung Divisi Programming" style="--d:420ms">
          <span class="m-card__join-copy">
            <small>SLOT BERIKUTNYA</small>
            <strong>Kamu,<br />mungkin.</strong>
            <span>Lihat cara gabung di bawah.</span>
          </span>
          <span class="m-card__join-arrow" aria-hidden="true">↓</span>
        </a>`;

      gridElement.innerHTML = cards + joinCard;
    }
  }

  /* ----------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------- */
  function initReveal() {
    const elements = $$(".reveal");
    if (!elements.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    elements.forEach((element) => observer.observe(element));
  }

  /* ----------------------------------------------------------
     Filter + pencarian roster
     ---------------------------------------------------------- */
  function initRosterControls() {
    const search = $("#member-search");
    const filters = $$(".filter-btn");
    const empty = $("#roster-empty");
    const leads = $("#leads");
    const grid = $("#member-grid");
    if (!leads && !grid) return;

    let activeFilter = "all";
    let query = "";
    let searchTimer = 0;

    const apply = (options = {}) => {
      const initial = Boolean(options.initial);
      const normalized = query.trim().toLowerCase();
      let visible = 0;

      window.dispatchEvent(new CustomEvent("prg:roster-before-filter", {
        detail: { initial },
      }));

      $$("#leads [data-member], #member-grid [data-member]").forEach((card) => {
        const member = memberById.get(card.dataset.member);
        if (!member) return;

        const matchesFilter = activeFilter === "all"
          || (activeFilter === "lead" ? Boolean(member.lead) : !member.lead);
        const haystack = `${member.name || ""} ${member.full || ""}`.toLowerCase();
        const matchesQuery = !normalized || haystack.includes(normalized);
        const show = matchesFilter && matchesQuery;

        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      const joinCard = $(".m-card--join", grid || document);
      if (joinCard) {
        joinCard.classList.toggle("is-hidden", Boolean(normalized) || activeFilter !== "all");
      }

      if (leads) {
        leads.classList.toggle("is-hidden", !$$("#leads [data-member]:not(.is-hidden)").length);
      }
      if (grid) {
        grid.classList.toggle("is-hidden", !$$("#member-grid [data-member]:not(.is-hidden)").length);
      }
      if (empty) empty.hidden = visible > 0;

      const count = $("#member-count");
      if (count) {
        count.textContent = (normalized || activeFilter !== "all")
          ? `${visible} / ${members.length} ANGGOTA`
          : `${members.length} ANGGOTA`;
      }

      window.dispatchEvent(new CustomEvent("prg:roster-filter", {
        detail: { visible, filter: activeFilter, query: normalized, initial },
      }));
    };

    filters.forEach((button) => {
      const on = button.classList.contains("is-active");
      button.setAttribute("aria-pressed", String(on));

      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        filters.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        apply();
      });
    });

    if (search) {
      search.addEventListener("input", () => {
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => {
          query = search.value;
          apply();
        }, 120);
      });

      search.addEventListener("search", () => {
        query = search.value;
        apply();
      });
    }

    apply({ initial: true });
  }

  /* ----------------------------------------------------------
     Tilt + spotlight
     ---------------------------------------------------------- */
  function initTilt() {
    if (!finePointer || reduced) return;

    $$(".m-card[data-member], .lead-card").forEach((card) => {
      const strength = 5;

      const move = (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", `${(x * strength).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(-y * strength).toFixed(2)}deg`);
      };

      const reset = () => {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      };

      card.addEventListener("pointermove", move, { passive: true });
      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
      card.addEventListener("blur", reset);
    });
  }

  function initSpotlight() {
    const hero = $(".hero");
    if (!hero || !finePointer || reduced) return;

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x.toFixed(1)}%`);
      hero.style.setProperty("--my", `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     Modal anggota
     ---------------------------------------------------------- */
  function initModal() {
    const modal = $("#member-modal");
    if (!modal) return;

    const image = $("#modal-img", modal);
    const role = $("#modal-role", modal);
    const name = $("#modal-name", modal);
    const full = $("#modal-full", modal);
    const bio   = $("#modal-bio", modal);  
    const meta = $("#modal-meta", modal);
    const closeButton = $(".modal__close", modal);
    const panel = $(".modal__panel", modal);
    const eggBox = $("#modal-egg", modal);
    const eggTrigger = $("#modal-egg-btn", modal);

    let lastFocus = null;
    let closeTimer = 0;
    let currentIndex = -1; 

        const openMember = (id) => {
      const member = memberById.get(id);
      if (!member) return;

      currentIndex = members.findIndex((m) => m.id === id);

      lastFocus = document.activeElement;
      window.clearTimeout(closeTimer);

      if (image) {
        image.src = member.photo;
        image.alt = member.alt || `Foto ${member.name}`;
      }
      if (role) role.textContent = (member.role || "Anggota").toUpperCase();
      if (name) name.textContent = member.name;
      if (full) full.textContent = member.full || "Anggota Divisi Programming";
      if (bio)  bio.textContent  = member.bio  || "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.";
      if (meta) {
        const batch = String(member.batch ?? "").trim();
        meta.textContent = `PRG-${numberById.get(member.id) || "00"} / 2026${batch ? ` · BATCH ${batch}` : ""}`;
      }

      const isCreator = member.name === site.creator;
      if (eggBox) eggBox.hidden = !isCreator;
      modal.classList.toggle("is-creator", isCreator);

      modal.hidden = false;
      if (panel) panel.scrollTop = 0;
      setBodyLock("modal", true);
      window.requestAnimationFrame(() => modal.classList.add("is-open"));
      window.dispatchEvent(new CustomEvent("prg:member-open", { detail: { id: member.id } }));

      window.setTimeout(() => {
        if (closeButton) closeButton.focus({ preventScroll: true });
      }, 70);
    };

    const closeMember = (restoreFocus = true) => {
      if (modal.hidden) return;
      modal.classList.remove("is-open");
      setBodyLock("modal", false);

      const restore = restoreFocus ? lastFocus : null;
      closeTimer = window.setTimeout(() => {
        modal.hidden = true;
        if (restore && document.contains(restore) && restore.offsetParent !== null) {
          restore.focus({ preventScroll: true });
        }
      }, 320);
    };

    const stepMember = (delta) => {
      if (currentIndex < 0) return;
      const next = (currentIndex + delta + members.length) % members.length;
      openMember(members[next].id);
    };

    const prevBtn = $("#modal-prev", modal);
    const nextBtn = $("#modal-next", modal);
    if (prevBtn) prevBtn.addEventListener("click", () => stepMember(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepMember(1));

    const randomButton = $("#random-member");
    if (randomButton && members.length) {
      randomButton.addEventListener("click", () => {
        const pick = members[Math.floor(Math.random() * members.length)];
        if (pick) openMember(pick.id);
      });
    }

    if (eggTrigger) {
      eggTrigger.addEventListener("click", () => {
        window.dispatchEvent(new CustomEvent("prg:egg-open-request"));
      });
    }

    window.addEventListener("prg:close-member-request", () => {
      if (!modal.hidden) closeMember(false);
    });

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-member]");
      if (!trigger) return;
      openMember(trigger.dataset.member);
    });
    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) closeMember();
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMember();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
        .filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ----------------------------------------------------------
     Easter egg Gifar / creator mode
     ---------------------------------------------------------- */
  function initEgg() {
    const egg = $("#gifar-egg");
    if (!egg) return;

    const closeButton = $(".egg__close", egg);
    const panel = $(".egg__panel", egg);
    let lastFocus = null;
    let closeTimer = 0;
    let isOpen = false;
    let keyBuffer = "";
    let lastKeyAt = 0;

    const focusable = () => $$(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      egg
    ).filter((element) => element.offsetParent !== null);

    const openEgg = () => {
      if (isOpen) return;
      isOpen = true;
      lastFocus = document.activeElement;
      window.clearTimeout(closeTimer);
      window.dispatchEvent(new CustomEvent("prg:close-member-request"));

      egg.hidden = false;
      if (panel) panel.scrollTop = 0;
      setBodyLock("egg", true);
      window.requestAnimationFrame(() => {
        egg.classList.add("is-open");
        window.dispatchEvent(new CustomEvent("prg:egg-open"));
      });

      window.setTimeout(() => {
        if (isOpen && closeButton) closeButton.focus({ preventScroll: true });
      }, 90);
    };

    const closeEgg = (restoreFocus = true) => {
      if (!isOpen) return;
      isOpen = false;
      egg.classList.remove("is-open");
      setBodyLock("egg", false);
      window.dispatchEvent(new CustomEvent("prg:egg-close"));

      const restore = restoreFocus ? lastFocus : null;
      closeTimer = window.setTimeout(() => {
        egg.hidden = true;
        if (restore && document.contains(restore) && restore.offsetParent !== null) {
          restore.focus({ preventScroll: true });
          return;
        }
        const fallback = $("#member-search") || $(".nav__brand");
        if (fallback) fallback.focus({ preventScroll: true });
      }, 340);
    };

    egg.addEventListener("click", (event) => {
      if (event.target.closest("[data-egg-close]") || event.target === egg) {
        event.preventDefault();
        closeEgg();
      }
    });

    window.addEventListener("prg:egg-open-request", openEgg);
    window.addEventListener("prg:egg-close-request", () => closeEgg());

    document.addEventListener("keydown", (event) => {
      if (isOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeEgg();
          return;
        }
        if (event.key !== "Tab") return;

        const items = focusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable)) return;
      if (!event.key || event.key.length !== 1) return;

      const now = Date.now();
      if (now - lastKeyAt > 1600) keyBuffer = "";
      lastKeyAt = now;
      keyBuffer = (keyBuffer + event.key.toLowerCase()).slice(-5);

      if (keyBuffer === "gifar") {
        keyBuffer = "";
        openEgg();
      }
    });
  }

  /* ----------------------------------------------------------
     Lightbox galeri
     ---------------------------------------------------------- */
  function initLightbox() {
    const modal = $("#gallery-modal");
    if (!modal) return;

    const figures = $$("[data-gallery]");
    if (!figures.length) return;

    const image = $("#lightbox-img", modal);
    const caption = $("#lightbox-caption", modal);
    const closeButton = $(".lightbox__close", modal);
    const prevButton = $("#lightbox-prev", modal);
    const nextButton = $("#lightbox-next", modal);

    const photos = figures.map((figure) => {
      const img = figure.querySelector("img");
      const figcaption = figure.querySelector("figcaption");
      const title = figcaption ? figcaption.querySelector("span") : null;
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: (title || figcaption)
          ? (title || figcaption).textContent.replace(/\s+/g, " ").trim()
          : "",
      };
    });

    let index = 0;
    let lastFocus = null;
    let closeTimer = 0;

    const render = (nextIndex) => {
      if (!photos.length) return;
      index = (nextIndex + photos.length) % photos.length;
      const photo = photos[index];
      if (image) {
        image.src = photo.src;
        image.alt = photo.alt;
      }
      if (caption) {
        caption.textContent = `${photo.caption} · ${pad2(index + 1)} / ${pad2(photos.length)}`;
      }
      window.dispatchEvent(new CustomEvent("prg:lightbox-change", { detail: { index } }));
    };

    const open = (nextIndex) => {
      lastFocus = document.activeElement;
      window.clearTimeout(closeTimer);
      render(nextIndex);
      modal.hidden = false;
      setBodyLock("lightbox", true);
      window.requestAnimationFrame(() => modal.classList.add("is-open"));
      window.dispatchEvent(new CustomEvent("prg:lightbox-open", { detail: { index } }));
      window.setTimeout(() => {
        if (closeButton) closeButton.focus({ preventScroll: true });
      }, 70);
    };

    const close = () => {
      if (modal.hidden) return;
      modal.classList.remove("is-open");
      setBodyLock("lightbox", false);

      const restore = lastFocus;
      closeTimer = window.setTimeout(() => {
        modal.hidden = true;
        if (restore && document.contains(restore)) restore.focus({ preventScroll: true });
      }, 280);
    };

    figures.forEach((figure, figureIndex) => {
      const trigger = () => open(figureIndex);
      figure.addEventListener("click", trigger);
      figure.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          trigger();
        }
      });
    });

    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-lightbox-close]")) close();
    });

    if (prevButton) prevButton.addEventListener("click", () => render(index - 1));
    if (nextButton) nextButton.addEventListener("click", () => render(index + 1));

    modal.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        render(index - 1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        render(index + 1);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
        .filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ----------------------------------------------------------
     Menu seluler
     ---------------------------------------------------------- */
  function initMenu() {
    const burger = $("#burger");
    const menu = $("#menu");
    if (!burger || !menu) return;

    let open = false;

    const focusableItems = () => {
      const items = [burger, ...$$('a[href], button:not([disabled])', menu)];
      return items.filter((element) => element && (
        element.offsetWidth || element.offsetHeight || element.getClientRects().length
      ));
    };

    const setOpen = (next, restoreFocus = false) => {
      open = next;
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      setBodyLock("menu", open);
      window.dispatchEvent(new CustomEvent("prg:menu-toggle", { detail: { open } }));

      if (open) {
        const firstLink = $(".menu__links a", menu);
        window.setTimeout(() => {
          if (firstLink) firstLink.focus({ preventScroll: true });
        }, 90);
      } else if (restoreFocus) {
        burger.focus({ preventScroll: true });
      }
    };

    burger.addEventListener("click", () => setOpen(!open));

    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false, true);
    });

    document.addEventListener("keydown", (event) => {
      if (!open) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false, true);
        return;
      }

      if (event.key !== "Tab") return;
      const items = focusableItems();
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const media = window.matchMedia("(min-width: 901px)");
    const onChange = (event) => {
      if (event.matches && open) setOpen(false);
    };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  /* ----------------------------------------------------------
     Scroll progress + nav aktif
     ---------------------------------------------------------- */
  function initScroll() {
    const nav = $("#nav");
    const progress = $("#progress");
    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      if (nav) nav.classList.toggle("is-scrolled", scrollTop > 18);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(scrollTop / max, 1) : 0;
        progress.style.transform = `scaleX(${ratio})`;
      }
      const toTop = $("#to-top");
      if (toTop) toTop.classList.toggle("is-on", scrollTop > 520);
      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();

    const toTop = $("#to-top");
    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      });
    }

    const links = new Map($$(".nav__links [data-nav]").map((link) => [link.dataset.nav, link]));
    const sections = ["tentang", "anggota", "quiz", "gabung"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!links.size || !sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.remove("is-active"));
        const active = links.get(entry.target.id);
        if (active) active.classList.add("is-active");
      });
    }, { rootMargin: "-42% 0px -54% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  /* ----------------------------------------------------------
     Link grup WhatsApp
     ---------------------------------------------------------- */
  function syncGroupLinks(root = document) {
    $$("[data-group]", root).forEach((link) => {
      if (groupUrl) {
        link.setAttribute("href", groupUrl);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      } else {
        link.setAttribute("data-group-pending", "true");
      }
    });
  }

  function initGroupLinks() {
    syncGroupLinks(document);

    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-group]");
      if (!link || groupUrl) return;

      event.preventDefault();
      const join = $("#gabung");
      if (join) {
        join.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
      toast("Link grup WhatsApp belum dipasang. Minta pengurus, ya.");
    });
  }

  /* ----------------------------------------------------------
     Bagikan situs
     ---------------------------------------------------------- */
  function initShare() {
    const button = $("#share-site");
    if (!button) return;

    const copyFallback = (text) => {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand("copy");
        toast("Link situs disalin. Tinggal bagikan.");
      } catch (error) {
        toast(`Salin manual: ${text}`);
      }
      helper.remove();
    };

    button.addEventListener("click", async () => {
      const data = {
        title: document.title,
        text: "Kenalan sama Divisi Programming KSL UNG.",
        url: window.location.href,
      };

      try {
        if (navigator.share) {
          await navigator.share(data);
          return;
        }
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(data.url);
          toast("Link situs disalin. Tinggal bagikan.");
          return;
        }
        copyFallback(data.url);
      } catch (error) {
        if (error && error.name === "AbortError") return;
        copyFallback(data.url);
      }
    });
  }

  /* ----------------------------------------------------------
     Quiz
     ---------------------------------------------------------- */
  const quizState = {
    phase: "start",
    index: 0,
    score: 0,
    answered: false,
    name: "",
    questions: [],
    best: 0,
  };

  function emitQuizRender(phase) {
    window.dispatchEvent(new CustomEvent("prg:quiz-render", { detail: { phase } }));
  }

  function loadBest() {
    const max = Math.max(quizData.length, 1);
    try {
      const stored = Number(window.localStorage.getItem("prg-quiz-best"));
      if (!Number.isFinite(stored)) return 0;
      return Math.max(0, Math.min(Math.round(stored), max));
    } catch (error) {
      return 0;
    }
  }

  function saveBest(score) {
    try {
      window.localStorage.setItem("prg-quiz-best", String(score));
    } catch (error) {
      /* localStorage bisa diblokir saat file:// */
    }
  }

  function showBest() {
    const element = $("#quiz-best");
    if (!element) return;

    if (quizState.best > 0) {
      element.hidden = false;
      element.textContent = `REKOR KAMU: ${quizState.best}/${quizData.length}`;
    } else {
      element.hidden = true;
    }
  }

  function buildQuestions() {
    return quizData
      .filter((question) => question.type !== "face" || memberById.has(question.member))
      .map((question) => {
        if (question.type === "face") {
          const member = memberById.get(question.member);
          const avoid = new Set([question.member, ...(Array.isArray(question.avoid) ? question.avoid : [])]);
          let pool = members.filter((candidate) => !avoid.has(candidate.id));
          if (pool.length < 3) {
            pool = members.filter((candidate) => candidate.id !== question.member);
          }
          const options = shuffle([member, ...shuffle(pool).slice(0, 3)])
            .map((candidate) => ({
              label: candidate.name,
              correct: candidate.id === member.id,
            }));
          return { ...question, memberData: member, options };
        }

        const options = shuffle(question.options.map((label, index) => ({
          label,
          correct: index === question.answer,
        })));
        return { ...question, options };
      });
  }

  function renderStart() {
    const stage = $("#quiz-stage");
    if (!stage) return;

    quizState.phase = "start";
    quizState.answered = false;

    const faceCount = quizData.filter((question) => question.type === "face").length;
    const codeCount = quizData.length - faceCount;

    stage.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-card__top">
          <span>QUIZ / SIAP?</span>
          <span>PRG-2026</span>
        </div>
        <div class="quiz-start">
          <p class="quiz-start__kicker">$ ./mulai_quiz.sh</p>
          <h3>Kenalan boleh,<br />hafal jangan.</h3>
          <p>${quizData.length} pertanyaan campuran: ${faceCount} wajah anggota dan ${codeCount} soal programming &amp; Linux. Nama kamu dipakai buat laporan hasil.</p>
          <label for="quiz-name">Nama kamu (opsional)</label>
          <input id="quiz-name" name="name" type="text" maxlength="28" autocomplete="off"
            placeholder="misal: Sobat Baru" value="${esc(quizState.name)}" />
          <button class="btn btn--lime" id="quiz-start-btn" type="button">
            Mulai quiz <span aria-hidden="true">→</span>
          </button>
          <p class="quiz-start__tiny">Tanpa login. Skor terbaik disimpan di browser ini.</p>
        </div>
      </div>`;

    emitQuizRender("start");
  }

  function startQuiz() {
    const stage = $("#quiz-stage");
    if (!stage) return;

    const input = $("#quiz-name", stage);
    quizState.name = input ? input.value.trim().slice(0, 28) : "";
    quizState.questions = buildQuestions();
    quizState.index = 0;
    quizState.score = 0;
    quizState.answered = false;

    if (!quizState.questions.length) {
      stage.innerHTML = '<div class="quiz-card"><div class="quiz-start"><h3>Quiz belum siap.</h3><p>Coba muat ulang halaman ini.</p></div></div>';
      return;
    }

    quizState.phase = "question";
    renderQuestion();
  }

  function codePanel(question) {
    const raw = question.code;
    let code;

    if (raw) {
      code = esc(raw).replace(/^\$ /gm, '<span class="prompt">$ </span>');
    } else {
      code = '<span class="prompt">$</span> ksl --kepanjangan\n\n  ? ? ?\n\n<span class="dim">// pilih jawaban yang benar</span>';
    }

    const file = raw && raw.includes("cout") ? "main.cpp" : "terminal";

    return `
      <div class="codebox">
        <div class="codebox__bar"><i></i><i></i><i></i><em>${file}</em></div>
        <pre>${code}</pre>
      </div>`;
  }

  function renderQuestion() {
    const stage = $("#quiz-stage");
    if (!stage) return;

    const question = quizState.questions[quizState.index];
    if (!question) return;

    quizState.answered = false;

    const total = quizState.questions.length;
    const number = quizState.index + 1;
    const isFace = question.type === "face";
    const member = question.memberData;

    const media = isFace
      ? `<figure class="quiz-photo">
          <img src="${esc(member.photo)}" alt="Foto anggota Divisi Programming. Tebak namanya."
            width="480" height="600" />
          <figcaption>FOTO ${numberById.get(member.id) || pad2(quizState.index + 1)} / DIVISI PROGRAMMING</figcaption>
        </figure>`
      : codePanel(question);

    const options = question.options.map((option, index) => `
      <button class="quiz-opt" type="button" data-opt="${index}">
        <span class="quiz-opt__key">${index + 1}</span>
        <span>${esc(option.label)}</span>
      </button>`).join("");

    stage.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-card__top">
          <span>SOAL ${pad2(number)} / ${pad2(total)}</span>
          <span>${isFace ? "KENALAN" : "KODE"}</span>
        </div>
        <div class="quiz-progress"><i style="width:${(number / total) * 100}%"></i></div>
        <div class="quiz-body">
          <div class="quiz-media">${media}</div>
          <div class="quiz-q">
            <span class="quiz-type">${isFace ? "WAJAH ANGGOTA" : "PROGRAMMING / LINUX"}</span>
            <h3 class="quiz-title">${isFace ? "Ini siapa?" : esc(question.prompt)}</h3>
            <div class="quiz-options">${options}</div>
            <div class="quiz-feedback" id="quiz-feedback" hidden></div>
            <button class="btn btn--lime quiz-next" id="quiz-next" type="button" hidden>
              Soal berikutnya <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>`;

    emitQuizRender("question");
  }

  function answerQuestion(index) {
    const stage = $("#quiz-stage");
    if (!stage || quizState.phase !== "question" || quizState.answered) return;

    const question = quizState.questions[quizState.index];
    if (!question || !question.options[index]) return;

    quizState.answered = true;
    const correct = question.options[index].correct === true;
    if (correct) quizState.score += 1;

    const buttons = $$(".quiz-opt", stage);
    buttons.forEach((button, buttonIndex) => {
      button.disabled = true;
      if (question.options[buttonIndex].correct) button.classList.add("is-correct");
      else if (buttonIndex === index) button.classList.add("is-wrong");
      else button.classList.add("is-dim");
    });

    const feedback = $("#quiz-feedback", stage);
    if (feedback) {
      let detail;

      if (question.type === "face") {
        const face = question.memberData;
        const label = face.full ? `${face.name} — ${face.full}` : face.name;
        detail = correct
          ? `Itu ${esc(label)}.`
          : `Itu ${esc(label)}. Catat di roster, ya.`;
      } else {
        detail = question.explain
          ? fmt(question.explain)
          : (correct ? "Tepat." : "Belum tepat.");
      }

      feedback.innerHTML = `<strong>${correct ? "BENAR" : "BELUM TEPAT"}</strong>${detail}`;
      feedback.classList.toggle("is-wrong", !correct);
      feedback.hidden = false;
    }

    window.dispatchEvent(new CustomEvent("prg:quiz-answer", {
      detail: { correct, index },
    }));

    const next = $("#quiz-next", stage);
    if (next) {
      next.hidden = false;
      next.innerHTML = quizState.index === quizState.questions.length - 1
        ? 'Lihat hasil <span aria-hidden="true">→</span>'
        : 'Soal berikutnya <span aria-hidden="true">→</span>';
      next.focus({ preventScroll: true });
    }
  }

  function nextQuestion() {
    if (quizState.phase !== "question" || !quizState.answered) return;

    if (quizState.index >= quizState.questions.length - 1) {
      renderResult();
      return;
    }

    quizState.index += 1;
    renderQuestion();
  }

  function launchConfetti() {
    if (reduced) return;
    const canvas = $("#confetti");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    context.scale(ratio, ratio);

    const colors = ["#b7ff5a", "#f1ecdf", "#e6b45c", "#5f8dff", "#ff6b5e"];
    const pieces = Array.from({ length: 150 }, () => ({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * window.innerWidth * 0.4,
      y: window.innerHeight * 0.36 + (Math.random() - 0.5) * 90,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      width: 5 + Math.random() * 7,
      height: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.32,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const started = performance.now();

    const frame = (now) => {
      const elapsed = now - started;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      pieces.forEach((piece) => {
        piece.vy += 0.22;
        piece.vx *= 0.995;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rotation += piece.spin;

        const alpha = Math.max(0, 1 - elapsed / 2700);
        context.save();
        context.globalAlpha = alpha;
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        context.restore();
      });

      if (elapsed < 2700) window.requestAnimationFrame(frame);
      else context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    window.requestAnimationFrame(frame);
  }

  function renderResult() {
    const stage = $("#quiz-stage");
    if (!stage) return;

    quizState.phase = "result";

    const total = quizState.questions.length || quizData.length || 1;
    const score = quizState.score;
    const accuracy = Math.round((score / total) * 100);
    const rank = ranks.find((entry) => score >= Number(entry.ratio) * total)
      || ranks[ranks.length - 1]
      || { title: "Selesai", msg: "Makasih sudah ikut quiz." };

    const previousBest = quizState.best;
    if (score > quizState.best) {
      quizState.best = score;
      saveBest(score);
    }

    const newRecord = score > previousBest && score > 0;
    const name = quizState.name ? `, ${esc(quizState.name)}` : "";

    stage.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-card__top">
          <span>HASIL / ${pad2(total)} SOAL</span>
          <span>PRG-2026</span>
        </div>
        <div class="quiz-result">
          <p class="quiz-result__kicker">${newRecord ? "REKOR BARU" : "SKOR KAMU"}</p>
          <p class="quiz-result__score">${score}<small>/ ${total}</small></p>
          <h3>${esc(rank.title)}${name}</h3>
          <p class="quiz-result__msg">${fmt(rank.msg)}</p>
          <div class="quiz-result__stats">
            <div><strong>${score}</strong><span>benar</span></div>
            <div><strong>${total - score}</strong><span>salah</span></div>
            <div><strong>${accuracy}%</strong><span>akurasi</span></div>
          </div>
          <div class="quiz-result__actions">
            <button class="btn btn--lime" id="quiz-again" type="button">
              Coba lagi <span aria-hidden="true">↻</span>
            </button>
            <a class="btn btn--ghost" href="#gabung">
              Cara gabung <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>`;

    emitQuizRender("result");
    showBest();

    if (newRecord) toast(`Rekor baru: ${score}/${total}`);
    if (score >= Math.ceil(total * 0.8)) launchConfetti();
  }

  function quizInView() {
    const section = $("#quiz");
    if (!section) return false;
    const rect = section.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.9 && rect.bottom > window.innerHeight * 0.1;
  }

  function overlayOpen() {
    const modal = $("#member-modal");
    const menu = $("#menu");
    const lightbox = $("#gallery-modal");
    return Boolean(
      (modal && !modal.hidden)
      || (menu && menu.classList.contains("is-open"))
      || (lightbox && !lightbox.hidden)
    );
  }

  function onQuizKey(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;

    const target = event.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || (target && target.isContentEditable)) return;
    if (quizState.phase !== "question" || !quizInView() || overlayOpen()) return;

    if (/^[1-4]$/.test(event.key)) {
      event.preventDefault();
      if (!quizState.answered) answerQuestion(Number(event.key) - 1);
    } else if (event.key === "Enter" && quizState.answered) {
      event.preventDefault();
      nextQuestion();
    }
  }

  function initQuiz() {
    quizState.best = loadBest();
    showBest();

    if (!quizData.length) return;

    renderStart();

    const stage = $("#quiz-stage");
    if (stage) {
      stage.addEventListener("click", (event) => {
        const option = event.target.closest(".quiz-opt");
        if (option) {
          answerQuestion(Number(option.dataset.opt));
          return;
        }
        if (event.target.closest("#quiz-start-btn")) {
          startQuiz();
          return;
        }
        if (event.target.closest("#quiz-next")) {
          nextQuestion();
          return;
        }
        if (event.target.closest("#quiz-again")) {
          renderStart();
        }
      });

      stage.addEventListener("keydown", (event) => {
        if (event.target && event.target.id === "quiz-name" && event.key === "Enter") {
          event.preventDefault();
          startQuiz();
        }
      });
    }

    document.addEventListener("keydown", onQuizKey);
  }

  /* ----------------------------------------------------------
     Init
     ---------------------------------------------------------- */
  function init() {
    initBoot();
    initTerminal();
    initDynamicCopy();
    renderTeam();
    initRosterControls();
    initCounts();
    initReveal();
    initTilt();
    initSpotlight();
    initMenu();
    initModal();
    initEgg();
    initLightbox();
    initScroll();
    initQuiz();
    initGroupLinks();
    initShare();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
