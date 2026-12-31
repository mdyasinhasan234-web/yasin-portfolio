(() => {
  const profile = Object.assign({}, window.PORTFOLIO_PROFILE || {});
  const works = Array.isArray(window.PORTFOLIO_WORKS) ? window.PORTFOLIO_WORKS.map((w) => ({ ...w })) : [];
  const services = Array.isArray(window.PORTFOLIO_SERVICES) ? window.PORTFOLIO_SERVICES : [];

  const CATEGORIES = ["Web Dev", "WordPress", "Graphics", "Video Edit", "Motion", "Meta Ads"];
  const CATEGORY_ICONS = {
    "Web Dev": "fa-solid fa-code",
    WordPress: "fa-brands fa-wordpress",
    Graphics: "fa-solid fa-pen-nib",
    "Video Edit": "fa-solid fa-clapperboard",
    Motion: "fa-solid fa-wand-magic-sparkles",
    "Meta Ads": "fa-brands fa-meta",
  };
  const MEDIA_HINTS = {
    "Video Edit": "YouTube, YouTube Shorts, Google Drive শেয়ার লিংক বা videos/clip.mp4 দিন",
    Motion: "YouTube, Google Drive শেয়ার লিংক বা videos/intro.mp4 দিন",
    Graphics: "images/poster.jpg অথবা যেকোনো সরাসরি ছবির লিংক দিন",
    "Web Dev": "লাইভ ওয়েবসাইটের লিংক (https://...) অথবা images/site.png দিন",
    WordPress: "লাইভ সাইটের লিংক (https://...) অথবা স্ক্রিনশট ছবির লিংক দিন",
    "Meta Ads": "ক্যাম্পেইন রেজাল্টের ছবি (images/ad.jpg) অথবা ভিডিও লিংক দিন",
  };

  const DEFAULT_HASH = "698b1ab9968e5b32824e153b3a13f897939a516042e4adddd22d1a26e763a814";
  const SESSION_KEY = "yasin_admin_unlocked_v2";

  let activeFilter = "All";
  let adminFilter = "All";
  let selectedQuickCat = "Video Edit";
  let hasUnsavedExport = false;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function showToast(msg, type = "ok") {
    const box = document.getElementById("toast-container");
    if (!box) return;
    const t = make("div", `toast${type === "error" ? " error" : ""}`, msg);
    box.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  function markDirty(msg) {
    hasUnsavedExport = true;
    const st = document.getElementById("export-status");
    if (st) {
      st.textContent = msg || "নতুন পরিবর্তন হয়েছে! সবাইকে দেখাতে work.js ডাউনলোড করে GitHub-এ দিন।";
      st.classList.add("dirty");
    }
  }

  function markSaved() {
    hasUnsavedExport = false;
    const st = document.getElementById("export-status");
    if (st) {
      st.textContent = "work.js ডাউনলোড হয়েছে — GitHub-এ আপলোড করলেই সবাই দেখতে পাবে!";
      st.classList.remove("dirty");
    }
  }

  // ---- SHA-256 helper (Web Crypto + pure-JS fallback for file://) ----
  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return pureSha256(str);
  }

  function pureSha256(ascii) {
    const rightRotate = (v, n) => (v >>> n) | (v << (32 - n));
    const maxWord = Math.pow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  function currentPassHash() {
    return profile.adminPassHash || DEFAULT_HASH;
  }

  function isUnlocked() {
    return sessionStorage.getItem(SESSION_KEY) === "true";
  }

  function updateLockIcons() {
    const unlocked = isUnlocked();
    const navIcon = document.getElementById("nav-admin-icon");
    if (navIcon) navIcon.className = unlocked ? "fa-solid fa-lock-open" : "fa-solid fa-lock";
  }

  // ---- Smart Media Detector ----
  function getYouTubeId(url) {
    const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  function getDriveId(url) {
    const m1 = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (m1) return m1[1];
    const m2 = url.match(/[?&]id=([A-Za-z0-9_-]+)/);
    return url.includes("drive.google.com") && m2 ? m2[1] : "";
  }

  function isImagePath(url) {
    return /\.(png|jpe?g|webp|gif|avif|svg)(\?.*)?$/i.test(url);
  }

  function isVideoPath(url) {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
  }

  function resolveMedia(item) {
    const raw = (item.media || "").trim();
    if (!raw) return { kind: "empty", thumb: item.thumb || "", badge: "লিংক বাকি", isPlayable: false };

    const ytId = getYouTubeId(raw);
    if (ytId) {
      return {
        kind: "iframe",
        src: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`,
        external: `https://www.youtube.com/watch?v=${ytId}`,
        thumb: item.thumb || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        badge: "YouTube",
        isPlayable: true,
      };
    }

    const driveId = getDriveId(raw);
    if (driveId) {
      return {
        kind: "iframe",
        src: `https://drive.google.com/file/d/${driveId}/preview`,
        external: `https://drive.google.com/file/d/${driveId}/view`,
        thumb: item.thumb || "",
        badge: "Google Drive",
        isPlayable: true,
      };
    }

    if (isVideoPath(raw)) {
      return {
        kind: "video",
        src: raw,
        external: raw,
        thumb: item.thumb || "",
        badge: "MP4 Video",
        isPlayable: true,
      };
    }

    if (isImagePath(raw) || raw.startsWith("data:image/")) {
      return {
        kind: "image",
        src: raw,
        external: raw,
        thumb: raw,
        badge: "Image",
        isPlayable: false,
      };
    }

    return {
      kind: "link",
      src: raw,
      external: raw,
      thumb: item.thumb || "",
      badge: "Live Link",
      isPlayable: false,
    };
  }

  function waNumber() {
    const digits = (profile.phone || "01624469705").replace(/\D/g, "");
    return digits.startsWith("88") ? digits : "88" + digits;
  }

  // ---- Apply Profile ----
  function applyProfile() {
    const setText = (id, val) => {
      const node = document.getElementById(id);
      if (node && val !== undefined) node.textContent = val;
    };

    document.title = `${profile.name || "Portfolio"} — Web, Design & Video`;
    setText("nav-name", profile.name);
    setText("nav-logo-initials", profile.initials || "MYH");
    setText("hero-badge", profile.badge);
    setText("hero-name", profile.name);
    setText("hero-role", profile.role);
    setText("hero-tagline", profile.tagline);
    setText("hero-bio", profile.bio);
    setText("hero-fallback-name", profile.name);
    setText("hero-location", profile.shortLocation || profile.location);
    setText("display-phone", profile.phone);
    setText("display-email", profile.email);
    setText("display-location", profile.location);
    setText("footer-name", profile.name);
    setText("footer-location", profile.location);
    setText("footer-year", String(new Date().getFullYear()));

    const waHref = `https://wa.me/${waNumber()}`;
    const heroWa = document.getElementById("hero-wa-btn");
    const contactWa = document.getElementById("contact-wa-card");
    if (heroWa) heroWa.href = waHref;
    if (contactWa) contactWa.href = waHref;

    const mailLink = document.getElementById("display-email-link");
    if (mailLink && profile.email) mailLink.href = `mailto:${profile.email}`;

    const ghCard = document.getElementById("contact-github-card");
    const ghText = document.getElementById("display-github");
    if (ghCard && profile.github) {
      ghCard.href = profile.github;
      if (ghText) ghText.textContent = profile.github.replace(/^https?:\/\/github\.com\//, "");
    }

    const navImg = document.getElementById("nav-logo-img");
    const navFb = document.getElementById("nav-logo-initials");
    if (navImg && navFb) {
      if (profile.logoImg) {
        navImg.src = profile.logoImg;
        navImg.hidden = false;
        navFb.hidden = true;
        navImg.onerror = () => {
          navImg.hidden = true;
          navFb.hidden = false;
        };
      } else {
        navImg.hidden = true;
        navFb.hidden = false;
      }
    }

    const heroImg = document.getElementById("hero-profile-img");
    const heroFb = document.getElementById("hero-profile-fallback");
    if (heroImg && heroFb) {
      if (profile.profileImg) {
        heroImg.src = profile.profileImg;
        heroImg.hidden = false;
        heroFb.hidden = true;
        heroImg.onerror = () => {
          heroImg.hidden = true;
          heroFb.hidden = false;
        };
      } else {
        heroImg.hidden = true;
        heroFb.hidden = false;
      }
    }

    const statsWrap = document.getElementById("hero-stats");
    if (statsWrap && Array.isArray(profile.stats)) {
      statsWrap.textContent = "";
      profile.stats.forEach((s) => {
        const card = make("div", "stat-card");
        card.append(make("div", "stat-value", s.value), make("div", "stat-label", s.label));
        statsWrap.appendChild(card);
      });
    }
  }

  // ---- Services ----
  function renderServices() {
    const grid = document.getElementById("services-grid");
    if (!grid) return;
    grid.textContent = "";
    services.forEach((srv) => {
      const card = make("article", "service-card reveal is-visible");
      const iconBox = make("div", `service-icon icon-${srv.accent || "emerald"}`);
      iconBox.appendChild(make("i", srv.icon || "fa-solid fa-star"));
      card.append(iconBox, make("h3", "", srv.title), make("p", "", srv.desc));
      grid.appendChild(card);
    });
  }

  // ---- Public Filter Bar & Works ----
  function getAllCategories() {
    return ["All", ...new Set([...CATEGORIES, ...works.map((w) => w.category).filter(Boolean)])];
  }

  function renderFilters() {
    const bar = document.getElementById("filter-bar");
    if (!bar) return;
    bar.textContent = "";
    getAllCategories().forEach((cat) => {
      const btn = make("button", `filter-pill${activeFilter === cat ? " active" : ""}`, cat);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(activeFilter === cat));
      btn.addEventListener("click", () => {
        activeFilter = cat;
        renderFilters();
        renderWorks();
      });
      bar.appendChild(btn);
    });
  }

  function renderWorks() {
    const grid = document.getElementById("works-grid");
    if (!grid) return;
    grid.textContent = "";
    const filtered = activeFilter === "All" ? works : works.filter((w) => w.category === activeFilter);
    if (filtered.length === 0) {
      grid.appendChild(make("div", "empty-works", "এই ক্যাটাগরিতে এখনো কোনো কাজ যোগ করা হয়নি।"));
      return;
    }

    filtered.forEach((item) => {
      const info = resolveMedia(item);
      const card = make("button", "work-card");
      card.type = "button";

      const thumb = make("div", "work-thumb");
      if (info.thumb) {
        const img = document.createElement("img");
        img.src = info.thumb;
        img.alt = item.title || item.category;
        img.loading = "lazy";
        thumb.appendChild(img);
      } else {
        const iconWrap = make("div", "work-thumb-icon");
        iconWrap.appendChild(make("i", CATEGORY_ICONS[item.category] || "fa-solid fa-briefcase"));
        thumb.appendChild(iconWrap);
      }

      if (info.isPlayable) {
        const play = make("div", "work-play-overlay");
        play.appendChild(make("i", "fa-solid fa-play"));
        thumb.appendChild(play);
      }

      thumb.appendChild(make("span", "work-cat-badge", item.category || "Work"));
      thumb.appendChild(make("span", `work-type-badge${info.kind === "empty" ? " pending" : ""}`, info.badge));

      const body = make("div", "work-body");
      body.appendChild(make("h3", "work-title", item.title || "নতুন প্রজেক্ট"));

      const foot = make("div", "work-foot");
      const label = info.isPlayable ? "ভিডিও দেখুন" : info.kind === "image" ? "ছবি বড় দেখুন" : info.kind === "link" ? "লাইভ দেখুন" : "বিস্তারিত";
      foot.append(make("span", "", label), make("i", "fa-solid fa-arrow-right"));
      body.appendChild(foot);

      card.append(thumb, body);
      card.addEventListener("click", () => openMediaModal(item, info));
      grid.appendChild(card);
    });
  }

  // ---- Lightbox Media Modal ----
  const mediaModal = document.getElementById("media-modal");
  const modalStage = document.getElementById("modal-stage");
  const modalCat = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalLink = document.getElementById("modal-open-link");

  function openMediaModal(item, info) {
    if (!mediaModal || !modalStage) return;
    modalStage.textContent = "";

    if (info.kind === "iframe") {
      const iframe = document.createElement("iframe");
      iframe.src = info.src;
      iframe.title = item.title || "Video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      modalStage.appendChild(iframe);
    } else if (info.kind === "video") {
      const video = document.createElement("video");
      video.src = info.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.addEventListener("error", () => {
        modalStage.textContent = "";
        const empty = make("div", "stage-empty");
        empty.append(
          make("i", "fa-solid fa-triangle-exclamation"),
          make("h4", "", "ভিডিও ফাইলটি পাওয়া যায়নি"),
          make("p", "", `"${info.src}" ফাইলটি সঠিক ফোল্ডারে (যেমন videos/) আপলোড করা আছে কি না চেক করুন।`)
        );
        modalStage.appendChild(empty);
      });
      modalStage.appendChild(video);
    } else if (info.kind === "image") {
      const img = document.createElement("img");
      img.src = info.src;
      img.alt = item.title || "Work Preview";
      modalStage.appendChild(img);
    } else {
      const empty = make("div", "stage-empty");
      empty.append(
        make("i", info.kind === "link" ? "fa-solid fa-globe" : "fa-solid fa-link"),
        make("h4", "", info.kind === "link" ? "লাইভ প্রজেক্ট লিংক" : "এখনো লিংক বসানো হয়নি"),
        make(
          "p",
          "",
          info.kind === "link"
            ? "ডানপাশের 'সরাসরি খুলুন' বাটনে ক্লিক করে প্রজেক্টটি দেখুন।"
            : "উপরের Admin বাটনে ক্লিক করে আপনার ভিডিও বা ছবির লিংক বসিয়ে দিন।"
        )
      );
      modalStage.appendChild(empty);
    }

    if (modalCat) modalCat.textContent = item.category || "Work";
    if (modalTitle) modalTitle.textContent = item.title || "";
    if (modalLink) {
      if (info.external) {
        modalLink.href = info.external;
        modalLink.hidden = false;
      } else {
        modalLink.hidden = true;
      }
    }

    mediaModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeMediaModal() {
    if (!mediaModal || !modalStage) return;
    mediaModal.hidden = true;
    modalStage.textContent = "";
    if (adminModal && !adminModal.hidden) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }

  document.getElementById("media-modal-close")?.addEventListener("click", closeMediaModal);
  mediaModal?.addEventListener("click", (e) => {
    if (e.target === mediaModal) closeMediaModal();
  });

  // ---- Locked Admin Panel ----
  const loginModal = document.getElementById("admin-login-modal");
  const loginForm = document.getElementById("admin-login-form");
  const loginPassInput = document.getElementById("admin-pass-input");
  const loginErr = document.getElementById("login-error");
  const adminModal = document.getElementById("admin-modal");

  function openAdminEntry() {
    if (isUnlocked()) {
      openAdminPanel();
    } else if (loginModal) {
      if (loginErr) loginErr.hidden = true;
      if (loginPassInput) loginPassInput.value = "";
      loginModal.hidden = false;
      document.body.style.overflow = "hidden";
      setTimeout(() => loginPassInput?.focus(), 60);
    }
  }

  function closeLoginModal() {
    if (!loginModal) return;
    loginModal.hidden = true;
    document.body.style.overflow = "";
  }

  function openAdminPanel() {
    if (!adminModal) return;
    renderCatPicker();
    renderAdminWorks();
    fillProfileForm();
    adminModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAdminPanel() {
    if (!adminModal) return;
    adminModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("open-admin-btn")?.addEventListener("click", openAdminEntry);
  document.getElementById("open-admin-btn-2")?.addEventListener("click", openAdminEntry);
  document.getElementById("login-modal-close")?.addEventListener("click", closeLoginModal);
  document.getElementById("admin-modal-close")?.addEventListener("click", closeAdminPanel);
  loginModal?.addEventListener("click", (e) => {
    if (e.target === loginModal) closeLoginModal();
  });

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const typed = (loginPassInput?.value || "").trim();
    const hashed = await sha256Hex(typed);
    if (hashed === currentPassHash()) {
      sessionStorage.setItem(SESSION_KEY, "true");
      updateLockIcons();
      closeLoginModal();
      openAdminPanel();
      showToast("Admin প্যানেল আনলক হয়েছে!");
    } else if (loginErr) {
      loginErr.hidden = false;
    }
  });

  document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    updateLockIcons();
    closeAdminPanel();
    showToast("Admin প্যানেল লক করা হয়েছে।");
  });

  // Admin Tabs
  function switchAdminTab(name) {
    document.querySelectorAll(".admin-tab").forEach((b) => b.classList.toggle("active", b.dataset.adminTab === name));
    document.querySelectorAll(".admin-panel").forEach((p) => {
      p.hidden = p.id !== `panel-${name}`;
    });
  }

  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
  });

  // Add / Edit Form
  const catPicker = document.getElementById("quick-cat-picker");
  const qMedia = document.getElementById("q-media");
  const qMediaHint = document.getElementById("q-media-hint");
  const qTitle = document.getElementById("q-title");
  const editIndexInput = document.getElementById("edit-index");
  const qSubmitBtn = document.getElementById("q-submit-btn");
  const qCancelEdit = document.getElementById("q-cancel-edit");
  const qCodePreview = document.getElementById("quick-code-preview");

  function renderCatPicker() {
    if (!catPicker) return;
    catPicker.textContent = "";
    CATEGORIES.forEach((cat) => {
      const chip = make("button", `cat-chip${selectedQuickCat === cat ? " selected" : ""}`, cat);
      chip.type = "button";
      chip.addEventListener("click", () => {
        selectedQuickCat = cat;
        if (qMediaHint) qMediaHint.textContent = MEDIA_HINTS[cat] || "";
        renderCatPicker();
      });
      catPicker.appendChild(chip);
    });
    if (qMediaHint) qMediaHint.textContent = MEDIA_HINTS[selectedQuickCat] || "";
  }

  function resetQuickForm() {
    if (editIndexInput) editIndexInput.value = "";
    if (qMedia) qMedia.value = "";
    if (qTitle) qTitle.value = "";
    if (qCancelEdit) qCancelEdit.hidden = true;
    if (qSubmitBtn) {
      qSubmitBtn.textContent = "";
      qSubmitBtn.append(make("i", "fa-solid fa-plus"), make("span", "", "লিস্টে যোগ করুন"));
    }
  }

  function buildWorkLine(cat, title, media) {
    return `  { category: ${JSON.stringify(cat)}, title: ${JSON.stringify(title)}, media: ${JSON.stringify(media)} },`;
  }

  function generateWorkJsContent() {
    const lines = works.map((w) => buildWorkLine(w.category, w.title, w.media || "")).join("\n");
    return `window.PORTFOLIO_PROFILE = ${JSON.stringify(profile, null, 2)};\n\nwindow.PORTFOLIO_WORKS = [\n${lines}\n];\n\nwindow.PORTFOLIO_SERVICES = ${JSON.stringify(services, null, 2)};\n`;
  }

  document.getElementById("quick-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const media = (qMedia?.value || "").trim();
    const title = (qTitle?.value || "").trim();
    if (!media || !title) return;

    const editIdx = editIndexInput?.value;
    if (editIdx !== "" && works[Number(editIdx)]) {
      works[Number(editIdx)] = { category: selectedQuickCat, title, media };
      showToast("কাজটি আপডেট হয়েছে! সবার জন্য work.js ডাউনলোড করুন।");
    } else {
      works.unshift({ category: selectedQuickCat, title, media });
      showToast("নতুন কাজ যুক্ত হয়েছে! সবার জন্য work.js ডাউনলোড করুন।");
    }

    if (qCodePreview) {
      qCodePreview.textContent = buildWorkLine(selectedQuickCat, title, media);
      qCodePreview.hidden = false;
    }

    resetQuickForm();
    renderFilters();
    renderWorks();
    renderAdminWorks();
    markDirty();
  });

  qCancelEdit?.addEventListener("click", resetQuickForm);

  document.getElementById("q-test-btn")?.addEventListener("click", () => {
    const media = (qMedia?.value || "").trim();
    if (!media) {
      showToast("চালিয়ে দেখতে আগে একটি ভিডিও বা ছবির লিংক দিন!", "error");
      return;
    }
    const item = { category: selectedQuickCat, title: (qTitle?.value || "প্রিভিউ").trim(), media };
    openMediaModal(item, resolveMedia(item));
  });

  // Manage Works List inside Admin
  function renderAdminWorks() {
    const countEl = document.getElementById("admin-works-count");
    if (countEl) countEl.textContent = String(works.length);

    const filterRow = document.getElementById("admin-cat-filter");
    if (filterRow) {
      filterRow.textContent = "";
      getAllCategories().forEach((cat) => {
        const chip = make("button", `cat-chip${adminFilter === cat ? " selected" : ""}`, cat);
        chip.type = "button";
        chip.addEventListener("click", () => {
          adminFilter = cat;
          renderAdminWorks();
        });
        filterRow.appendChild(chip);
      });
    }

    const listEl = document.getElementById("admin-works-list");
    if (!listEl) return;
    listEl.textContent = "";

    const rows = works
      .map((w, idx) => ({ w, idx }))
      .filter(({ w }) => adminFilter === "All" || w.category === adminFilter);

    if (rows.length === 0) {
      listEl.appendChild(make("p", "field-hint", "এই ক্যাটাগরিতে এখনো কোনো কাজ নেই।"));
      return;
    }

    rows.forEach(({ w, idx }) => {
      const row = make("div", "admin-work-row");
      const infoWrap = make("div", "admin-work-info");
      const iconBox = make("div", "admin-work-icon");
      iconBox.appendChild(make("i", CATEGORY_ICONS[w.category] || "fa-solid fa-briefcase"));

      const meta = make("div", "admin-work-meta");
      meta.append(
        make("strong", "", w.title || "নামহীন কাজ"),
        make("span", "", `${w.category} • ${w.media ? resolveMedia(w).badge : "লিংক বাকি"}`)
      );
      infoWrap.append(iconBox, meta);

      const btns = make("div", "admin-work-btns");

      const playBtn = make("button", "row-icon-btn");
      playBtn.type = "button";
      playBtn.title = "চালিয়ে দেখুন";
      playBtn.appendChild(make("i", "fa-solid fa-play"));
      playBtn.addEventListener("click", () => openMediaModal(w, resolveMedia(w)));

      const editBtn = make("button", "row-icon-btn");
      editBtn.type = "button";
      editBtn.title = "এডিট করুন";
      editBtn.appendChild(make("i", "fa-solid fa-pen"));
      editBtn.addEventListener("click", () => {
        selectedQuickCat = w.category || "Video Edit";
        if (editIndexInput) editIndexInput.value = String(idx);
        if (qMedia) qMedia.value = w.media || "";
        if (qTitle) qTitle.value = w.title || "";
        if (qCancelEdit) qCancelEdit.hidden = false;
        if (qSubmitBtn) {
          qSubmitBtn.textContent = "";
          qSubmitBtn.append(make("i", "fa-solid fa-check"), make("span", "", "আপডেট করুন"));
        }
        renderCatPicker();
        switchAdminTab("add");
      });

      const delBtn = make("button", "row-icon-btn del");
      delBtn.type = "button";
      delBtn.title = "ডিলিট করুন";
      delBtn.appendChild(make("i", "fa-solid fa-trash"));
      delBtn.addEventListener("click", () => {
        works.splice(idx, 1);
        renderFilters();
        renderWorks();
        renderAdminWorks();
        markDirty();
        showToast("কাজটি লিস্ট থেকে মুছে ফেলা হয়েছে।");
      });

      btns.append(playBtn, editBtn, delBtn);
      row.append(infoWrap, btns);
      listEl.appendChild(row);
    });
  }

  // Profile Form inside Admin
  function fillProfileForm() {
    const setVal = (id, v) => {
      const node = document.getElementById(id);
      if (node) node.value = v || "";
    };
    setVal("pf-name", profile.name);
    setVal("pf-phone", profile.phone);
    setVal("pf-email", profile.email);
    setVal("pf-location", profile.location);
    setVal("pf-profile-img", profile.profileImg);
    setVal("pf-logo-img", profile.logoImg);
    setVal("pf-bio", profile.bio);
  }

  document.getElementById("profile-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    profile.name = document.getElementById("pf-name").value.trim();
    profile.phone = document.getElementById("pf-phone").value.trim();
    profile.email = document.getElementById("pf-email").value.trim();
    profile.location = document.getElementById("pf-location").value.trim();
    profile.profileImg = document.getElementById("pf-profile-img").value.trim();
    profile.logoImg = document.getElementById("pf-logo-img").value.trim();
    profile.bio = document.getElementById("pf-bio").value.trim();
    applyProfile();
    markDirty();
    showToast("প্রোফাইল আপডেট হয়েছে! সবার জন্য work.js ডাউনলোড করুন।");
  });

  // Password Change Form inside Admin
  document.getElementById("password-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const oldVal = document.getElementById("pw-old").value.trim();
    const newVal = document.getElementById("pw-new").value.trim();
    const oldHash = await sha256Hex(oldVal);
    if (oldHash !== currentPassHash()) {
      showToast("বর্তমান পাসওয়ার্ড ভুল!", "error");
      return;
    }
    profile.adminPassHash = await sha256Hex(newVal);
    e.target.reset();
    markDirty("পাসওয়ার্ড আপডেট হয়েছে! স্থায়ী করতে work.js ডাউনলোড করে GitHub-এ দিন।");
    showToast("নতুন পাসওয়ার্ড সেট হয়েছে — work.js ডাউনলোড করে রাখুন!");
  });

  // Export Buttons
  document.getElementById("download-workjs-btn")?.addEventListener("click", () => {
    const media = (qMedia?.value || "").trim();
    const title = (qTitle?.value || "").trim();
    if (media && title && editIndexInput?.value === "") {
      works.unshift({ category: selectedQuickCat, title, media });
      resetQuickForm();
      renderFilters();
      renderWorks();
      renderAdminWorks();
    }

    const blob = new Blob([generateWorkJsContent()], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "work.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    markSaved();
    showToast("work.js ডাউনলোড হয়েছে! GitHub-এ আপলোড করে Commit দিন।");
  });

  document.getElementById("copy-workjs-btn")?.addEventListener("click", async () => {
    const media = (qMedia?.value || "").trim();
    const title = (qTitle?.value || "").trim();
    const line = media && title
      ? buildWorkLine(selectedQuickCat, title, media)
      : works.length > 0
        ? buildWorkLine(works[0].category, works[0].title, works[0].media || "")
        : "";
    if (!line) {
      showToast("কপি করার মতো কোনো কাজ নেই!", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(line);
      showToast("১ লাইন কোড কপি হয়েছে!");
    } catch {
      if (qCodePreview) {
        qCodePreview.textContent = line;
        qCodePreview.hidden = false;
      }
      showToast("নিচের বক্স থেকে কোড কপি করে নিন।");
    }
  });

  // ---- Copy Email ----
  document.getElementById("copy-email-btn")?.addEventListener("click", async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      showToast("ইমেইল কপি হয়েছে!");
    } catch {
      showToast(profile.email);
    }
  });

  // ---- WhatsApp Contact Form ----
  document.getElementById("contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name").value.trim();
    const service = document.getElementById("c-service").value;
    const msg = document.getElementById("c-msg").value.trim();
    const text = `আসসালামু আলাইকুম ${profile.name || ""},\nনাম: ${name}\nসার্ভিস: ${service}\nমেসেজ: ${msg}`;
    window.open(`https://wa.me/${waNumber()}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    e.target.reset();
    showToast("WhatsApp ওপেন করা হয়েছে!");
  });

  // ---- Mobile Menu ----
  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.getElementById("nav-links");
  menuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // ---- Esc Key ----
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (mediaModal && !mediaModal.hidden) closeMediaModal();
      else if (loginModal && !loginModal.hidden) closeLoginModal();
      else if (adminModal && !adminModal.hidden) closeAdminPanel();
    }
  });

  // ---- Scroll Reveal ----
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            obs.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => obs.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // ---- Init ----
  applyProfile();
  updateLockIcons();
  renderFilters();
  renderWorks();
  renderServices();
})();
