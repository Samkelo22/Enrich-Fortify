/* =========================================================
   Enrich Fortify — shared script for every page
   Edit CONFIG and PROJECTS below to update content.
   ========================================================= */
{
  // ---- 1. Your details (leave a value empty "" to hide it) ----
  const CONFIG = {
    web3formsKey: "",                           // PASTE your Web3Forms access key here (free at web3forms.com) — enquiries then arrive by email
    email: "enrichfortifyy@gmail.com",           // enquiries from the form are sent here
    phone: "012 023 4960",
    whatsapp: "",                               // digits only, e.g. "27820000000" (form opens WhatsApp)
    address: "47 Conveyor Road, Silvertondale",
    mapQuery: "47 Conveyor Road, Silvertondale, Pretoria, South Africa",
    instagram: "https://www.instagram.com/enrich.fortify",
    tiktok: "https://www.tiktok.com/@enrich.fortify",
    facebook: ""
  };
  const telHref = n => "tel:" + n.replace(/[^\d+]/g, "").replace(/^0/, "+27");
  const mapsLink = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.mapQuery || CONFIG.address);

  // ---- 2. Projects (Work page gallery; first 4 also show on Home) ----
  const PROJECTS = [
    { img: "assets/img/gold-salon.jpg",    scope: "Salon fit-out",       title: "Black & gold salon" },
    { img: "assets/img/salon-mirrors.jpg", scope: "Styling stations",    title: "Walnut & mirror wall" },
    { img: "assets/img/sunburst.jpg",      scope: "Entrance feature",    title: "Gold sunburst doors" },
    { img: "assets/img/academy.jpg",       scope: "Training academy",    title: "Classroom & product wall" },
    { img: "assets/img/corridor.jpg",      scope: "Corridor & lighting", title: "Stone & brass corridor" },
    { img: "assets/img/nail-studio.jpg",   scope: "Nail studio",         title: "Glass & pendant room" },
    { img: "assets/img/nail-bar.jpg",      scope: "Nail bar",            title: "Textured wall stations" },
    { img: "assets/img/feature-wall.jpg",  scope: "Feature wall",        title: "Marble & fluted TV wall" }
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (min-width: 901px)").matches;
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  const cardHTML = (p, i, tag = "article", href = "") => `
    <${tag} class="card" data-i="${i}" data-cursor="View"${href ? ` href="${href}"` : ""}>
      <div class="card__img"><img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy"></div>
      <div class="card__meta">
        <div><small>Scope</small><strong>${esc(p.scope)}</strong></div>
        <div style="text-align:right"><small>Project</small><strong>${esc(p.title)}</strong></div>
      </div>
    </${tag}>`;

  /* ---------- render projects ---------- */
  const track = $("#workTrack");
  if (track) {
    track.innerHTML = PROJECTS.map((p, i) => cardHTML(p, i)).join("");
    $("#workTotal").textContent = String(PROJECTS.length).padStart(2, "0");
  }
  const featured = $("#featuredGrid");
  if (featured) featured.innerHTML = PROJECTS.slice(0, 4).map((p, i) => cardHTML(p, i, "a", "work.html")).join("");
  $$("#featuredGrid .card").forEach(c => c.classList.add("reveal-up"));

  /* ---------- contact + social + year ---------- */
  const contactList = $("#contactList");
  if (contactList) {
    const rows = [];
    if (CONFIG.phone) rows.push(`<li><span>Phone</span><a href="${esc(telHref(CONFIG.phone))}">${esc(CONFIG.phone)}</a></li>`);
    if (CONFIG.whatsapp) rows.push(`<li><span>WhatsApp</span><a href="https://wa.me/${esc(CONFIG.whatsapp)}">Chat with us</a></li>`);
    if (CONFIG.email) rows.push(`<li><span>Email</span><a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a></li>`);
    if (CONFIG.address) rows.push(`<li><span>Address</span><a href="${esc(mapsLink)}" target="_blank" rel="noopener">${esc(CONFIG.address)}</a></li>`);
    if (CONFIG.instagram) rows.push(`<li><span>Instagram</span><a href="${esc(CONFIG.instagram)}" target="_blank" rel="noopener">@enrich.fortify</a></li>`);
    if (CONFIG.tiktok) rows.push(`<li><span>TikTok</span><a href="${esc(CONFIG.tiktok)}" target="_blank" rel="noopener">@enrich.fortify</a></li>`);
    contactList.innerHTML = rows.join("");
  }
  const social = $("#social");
  if (social) social.innerHTML = [["Instagram", CONFIG.instagram], ["TikTok", CONFIG.tiktok], ["Facebook", CONFIG.facebook]]
    .filter(([, url]) => url).map(([n, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${n}</a>`).join("");
  const footerContact = $("#footerContact");
  if (footerContact) footerContact.innerHTML = [
    CONFIG.address && `<a href="${esc(mapsLink)}" target="_blank" rel="noopener">${esc(CONFIG.address)}</a>`,
    CONFIG.phone && `<a href="${esc(telHref(CONFIG.phone))}">${esc(CONFIG.phone)}</a>`
  ].filter(Boolean).join("");

  /* ---------- location map (Contact page) ---------- */
  const locMap = $("#locMap");
  if (locMap) {
    $("#locAddress").innerHTML = `Enrich Fortify<br>${esc(CONFIG.address)}<br><a href="${esc(telHref(CONFIG.phone))}">${esc(CONFIG.phone)}</a>`;
    $("#locDirections").href = mapsLink;
    $("#locCall").href = telHref(CONFIG.phone);
    $("#locFallback").textContent = CONFIG.address;
    $("#locFallbackLink").href = mapsLink;
    // Embed the live Google map on the real website. Inside a preview frame
    // (where outside maps are blocked) the styled card stays instead.
    let framed = true;
    try { framed = window.self !== window.top; } catch (e) {}
    if (!framed) locMap.src = "https://www.google.com/maps?q=" + encodeURIComponent(CONFIG.mapQuery || CONFIG.address) + "&z=15&output=embed";
    else locMap.remove();
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- active page in nav ---------- */
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  $$(".nav__links a, .menu a, .footer__links a").forEach(a => {
    const target = a.getAttribute("href").toLowerCase();
    if (target === page || (page === "" && target === "index.html")) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
  });

  /* ---------- split headings into lines ---------- */
  $$(".split").forEach(el => {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i)
      .map(part => `<span class="line"><span>${part.trim()}</span></span>`).join("");
  });

  /* ---------- word-fill paragraphs ---------- */
  const goldWords = new Set(["salons,", "studios,", "academies", "homes."]);
  const fills = $$(".fill-text").map(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map(w => `<span class="w${goldWords.has(w) ? " gold" : ""}">${esc(w)}</span>`).join(" ");
    return { el, words: $$(".w", el) };
  });

  /* ---------- intro: loader (first visit) or curtain lift ---------- */
  const pt = $("#pt");
  const heroEls = $$(".hero .split, .hero .reveal-up, .page-hero .split, .page-hero .reveal-up, .page-hero .clip, .contact-hero .split, .contact-hero .reveal-up");
  const playIntro = () => {
    document.body.classList.add("loaded");
    setTimeout(() => heroEls.forEach(el => el.classList.add("in")), 250);
  };
  const firstVisit = !store.get("ef-seen");
  store.set("ef-seen", "1");
  const loader = $("#loader");

  if (firstVisit && loader && !reduced) {
    const bar = $("#loaderBar"), count = $("#loaderCount");
    document.body.classList.add("is-loading");
    const critical = [$(".hero__video"), ...$$("img[loading='eager']"), $(".page-hero img")].filter(Boolean);
    let loaded = 0, shown = 0, done = false;
    const bump = () => { loaded++; };
    critical.forEach(m => {
      const ready = m.tagName === "VIDEO" ? m.readyState >= 2 : m.complete;
      if (ready) bump();
      else { m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", bump, { once: true }); m.addEventListener("error", bump, { once: true }); }
    });
    const t0 = performance.now();
    const tick = () => {
      const elapsed = performance.now() - t0;
      const total = critical.length || 1;
      const goal = elapsed > 3500 ? 100 : Math.min(100, (loaded / total) * 70 + Math.min(30, elapsed / 40));
      shown = lerp(shown, goal, .08);
      if (goal >= 100 && shown > 99.4) shown = 100;
      bar.style.width = shown + "%";
      count.textContent = Math.round(shown);
      if (shown >= 100 && !done) {
        done = true;
        loader.classList.add("done");
        document.body.classList.remove("is-loading");
        playIntro();
        setTimeout(() => loader.remove(), 1300);
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } else {
    if (loader) loader.remove();
    requestAnimationFrame(() => { if (pt) pt.classList.add("up"); playIntro(); });
  }

  /* ---------- page transitions between pages ---------- */
  const isInternalPage = a => {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return false;
    const href = a.getAttribute("href") || "";
    if (!/\.html(#.*)?$/i.test(href) || /^[a-z]+:/i.test(href)) return false;
    const [file, hash] = href.split("#");
    if (file.toLowerCase() === page && hash) return false; // same-page anchor
    return true;
  };
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a");
    if (!isInternalPage(a) || reduced || !pt) return;
    e.preventDefault();
    const href = a.getAttribute("href");
    document.body.classList.remove("menu-open");
    pt.classList.remove("up");
    pt.classList.add("down");
    void pt.offsetWidth; // restart from below
    pt.classList.remove("down");
    pt.classList.add("cover");
    setTimeout(() => { location.href = href; }, 750);
  });
  // coming back with the browser's back button
  addEventListener("pageshow", e => {
    if (e.persisted && pt) { pt.classList.remove("cover"); pt.classList.add("up"); }
  });

  /* ---------- reveal on view ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  $$(".split, .reveal-up, .clip").forEach(el => { if (!heroEls.includes(el)) io.observe(el); });

  /* ---------- mobile menu ---------- */
  const burger = $("#burger");
  const toggleMenu = open => {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  if (burger) burger.addEventListener("click", () => toggleMenu(!document.body.classList.contains("menu-open")));
  $$("#menu a").forEach(a => a.addEventListener("click", () => toggleMenu(false)));

  /* ---------- scroll-driven effects ---------- */
  const nav = $("#nav"), progress = $("#progress");
  const work = $("#work"), workBar = $("#workBar"), workIdx = $("#workIdx");
  const wordmarks = $$(".wordmark__text");
  const parallax = $$("[data-speed]");
  let lastY = scrollY, wide = innerWidth > 900;

  const sizeWork = () => {
    wide = innerWidth > 900;
    if (work && track) work.style.height = wide ? (track.scrollWidth - innerWidth + innerHeight) + "px" : "";
  };
  const setWorkIndex = p => {
    if (!workIdx) return;
    const i = clamp(Math.round(p * (PROJECTS.length - 1)), 0, PROJECTS.length - 1);
    workIdx.textContent = String(i + 1).padStart(2, "0");
    workBar.style.width = (p * 100) + "%";
  };

  // scroll spy for the one-page version (menu links that point to #sections)
  const spyLinks = $$(".nav__links a, .menu a").filter(a => a.getAttribute("href").startsWith("#"));
  const spyTargets = [...new Set(spyLinks.map(a => a.getAttribute("href")))].map(h => document.querySelector(h)).filter(Boolean);

  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    if (spyTargets.length) {
      let current = spyTargets[0];
      spyTargets.forEach(t => { if (t.getBoundingClientRect().top < vh * .4) current = t; });
      spyLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current.id));
    }
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    nav.classList.toggle("scrolled", y > 40);
    if (!document.body.classList.contains("menu-open")) nav.classList.toggle("hide", y > lastY && y > 400);
    lastY = y;

    if (!reduced) parallax.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const off = (r.top + r.height / 2 - vh / 2) * -parseFloat(img.dataset.speed);
      img.style.transform = `translate3d(0, ${off - r.height * .09}px, 0)`;
    });

    fills.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .25), 0, 1);
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    });

    if (work && track && wide) {
      const wr = work.getBoundingClientRect();
      const dist = work.offsetHeight - vh;
      const p = dist > 0 ? clamp(-wr.top / dist, 0, 1) : 0;
      track.style.transform = `translate3d(${-p * (track.scrollWidth - innerWidth)}px, 0, 0)`;
      setWorkIndex(p);
    }

    wordmarks.forEach(wm => {
      const r = wm.getBoundingClientRect();
      wm.style.setProperty("--fill", clamp((vh - r.top) / (vh * .7), 0, 1) * 100 + "%");
    });
  };

  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener("resize", () => { sizeWork(); onScroll(); });
  addEventListener("load", () => {
    sizeWork(); onScroll();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
  if (track) track.addEventListener("scroll", () => {
    if (wide) return;
    const max = track.scrollWidth - track.clientWidth;
    setWorkIndex(max > 0 ? track.scrollLeft / max : 0);
  }, { passive: true });
  sizeWork(); onScroll();

  /* ---------- services accordion ---------- */
  const rows = $$(".svc__row");
  rows.forEach(row => {
    const btn = $(".svc__btn", row);
    btn.addEventListener("click", () => {
      const open = !row.classList.contains("open");
      rows.forEach(r => { r.classList.remove("open"); $(".svc__btn", r).setAttribute("aria-expanded", "false"); });
      if (open) { row.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ---------- floating hover image (services lists) ---------- */
  const float = $("#svcFloat"), floatImg = float && $("img", float);
  const hoverRows = $$("[data-img]");
  let fx = 0, fy = 0, ftx = 0, fty = 0;
  if (finePointer && float) {
    hoverRows.forEach(row => {
      row.addEventListener("mouseenter", () => {
        if (!floatImg.src.endsWith(row.dataset.img)) floatImg.src = row.dataset.img;
        float.classList.add("show");
      });
      row.addEventListener("mouseleave", () => float.classList.remove("show"));
    });
  }

  /* ---------- cursor + magnetic buttons ---------- */
  const cursor = $("#cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  if (finePointer && cursor) {
    addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; ftx = mx; fty = my; });
    document.addEventListener("mouseover", e => {
      const view = e.target.closest("[data-cursor]");
      if (view) cursor.querySelector("span").textContent = view.dataset.cursor;
      const link = e.target.closest("a, button, input[type=range]");
      cursor.classList.toggle("is-view", !!view);
      cursor.classList.toggle("is-link", !view && !!link);
    });
    const loop = () => {
      cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2);
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      if (float) {
        fx = lerp(fx, ftx, .12); fy = lerp(fy, fty, .12);
        float.style.left = fx + "px"; float.style.top = fy + "px";
      }
      requestAnimationFrame(loop);
    };
    loop();

    if (!reduced) $$(".magnetic").forEach(el => {
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; el.style.transform = "";
        setTimeout(() => el.style.transition = "", 600);
      });
    });
  }

  /* ---------- before / after ---------- */
  const ba = $("#ba"), range = $("#baRange");
  if (ba && range) {
    const setPos = v => ba.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => setPos(range.value));
    const baObs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || reduced) return;
      baObs.disconnect();
      const keys = [[0, 50], [700, 22], [1500, 78], [2200, 50]];
      const t0 = performance.now();
      const anim = now => {
        const t = now - t0;
        const k = keys.findIndex(([time]) => time > t);
        if (k === -1) { setPos(50); range.value = 50; return; }
        const [ta, va] = keys[k - 1], [tb, vb] = keys[k];
        const p = (t - ta) / (tb - ta), ease = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        const v = va + (vb - va) * ease;
        setPos(v); range.value = v;
        requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }, { threshold: .5 });
    baObs.observe(ba);
  }

  /* ---------- reels play only while visible ---------- */
  const reelObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
    });
  }, { threshold: .35 });
  $$(".reel video").forEach(v => reelObs.observe(v));

  /* ---------- lightbox (Work page) ---------- */
  const lb = $("#lightbox");
  if (lb && track) {
    const lbImg = $("#lbImg"), lbCap = $("#lbCap");
    let lbIndex = 0;
    const showLb = i => {
      lbIndex = (i + PROJECTS.length) % PROJECTS.length;
      const p = PROJECTS[lbIndex];
      lbImg.src = p.img; lbImg.alt = p.title;
      lbCap.textContent = `${p.scope} — ${p.title}`;
    };
    const openLb = i => { showLb(i); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; };
    const closeLb = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
    track.addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openLb(+c.dataset.i); });
    $("#lbClose").addEventListener("click", closeLb);
    $("#lbPrev").addEventListener("click", () => showLb(lbIndex - 1));
    $("#lbNext").addEventListener("click", () => showLb(lbIndex + 1));
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    addEventListener("keydown", e => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") showLb(lbIndex - 1);
      if (e.key === "ArrowRight") showLb(lbIndex + 1);
    });
  }

  /* ---------- enquiry form (Contact page) ---------- */
  const form = $("#form");
  if (form) {
    const note = $("#formNote");
    form.addEventListener("submit", e => {
      e.preventDefault();
      let ok = true;
      ["fName", "fContact", "fType"].forEach(id => {
        const f = $("#" + id), bad = !f.value.trim();
        f.parentElement.classList.toggle("err", bad);
        if (bad) ok = false;
      });
      if (!ok) { note.textContent = "Please fill in your name, contact details and type of space."; return; }

      const d = Object.fromEntries(new FormData(form));
      const body = `Name: ${d.name}\nContact: ${d.contact}\nSpace: ${d.type}\n\n${d.message || ""}`;
      const btn = form.querySelector("button[type=submit]");

      if (CONFIG.web3formsKey) {
        // Sends the enquiry straight to the company's inbox (no email app needed)
        btn.disabled = true;
        note.textContent = "Sending…";
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: CONFIG.web3formsKey,
            subject: "New website enquiry — " + d.type,
            from_name: "Enrich Fortify website",
            name: d.name,
            contact: d.contact,
            type_of_space: d.type,
            message: d.message || "(no message)"
          })
        })
          .then(r => r.json())
          .then(res => {
            if (res.success) {
              form.reset();
              note.textContent = `Thank you, ${d.name}. Your enquiry has been sent and we'll be in touch soon.`;
            } else {
              throw new Error(res.message || "failed");
            }
          })
          .catch(() => {
            note.textContent = `Sorry, your enquiry couldn't be sent right now. Please call us on ${CONFIG.phone}.`;
          })
          .finally(() => { btn.disabled = false; });
      } else if (CONFIG.email) {
        // Sends the enquiry straight to CONFIG.email through FormSubmit (free, no sign-up)
        btn.disabled = true;
        note.textContent = "Sending…";
        fetch("https://formsubmit.co/ajax/" + encodeURIComponent(CONFIG.email), {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "New website enquiry — " + d.type,
            _template: "table",
            _captcha: "false",
            Name: d.name,
            "Email or phone": d.contact,
            "Type of space": d.type,
            Message: d.message || "(no message)"
          })
        })
          .then(r => r.json())
          .then(res => {
            if (String(res.success) === "true") {
              form.reset();
              note.textContent = `Thank you, ${d.name}. Your enquiry has been sent and we'll be in touch soon.`;
            } else {
              throw new Error(res.message || "failed");
            }
          })
          .catch(err => {
            console.warn("Enquiry not sent:", err && err.message);
            const why = /activat/i.test(err && err.message || "")
              ? " (The form still needs to be activated: check the enrichfortifyy@gmail.com inbox for the FormSubmit email.)"
              : "";
            note.textContent = `Sorry, your enquiry couldn't be sent right now. Please call us on ${CONFIG.phone} or email ${CONFIG.email}.${why}`;
          })
          .finally(() => { btn.disabled = false; });
      } else if (CONFIG.whatsapp) {
        window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(body)}`, "_blank");
        note.textContent = "WhatsApp should open with your enquiry ready to send.";
      } else {
        note.textContent = `Thanks, ${d.name}. Online enquiries aren't set up yet — please call us on ${CONFIG.phone}.`;
      }
    });
  }
}
