document.addEventListener("DOMContentLoaded", () => {
  // ==================== MODE SOMBRE / CLAIR (SYNCHRONISÉ PARTOUT) ====================
  const THEME_STORAGE_KEY = "gv_theme";
  const themeToggleBtn = document.getElementById("theme-toggle-btn");

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");

    if (themeToggleBtn) {
      themeToggleBtn.textContent = isDark ? "Mode clair" : "Mode sombre";
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Activer le mode clair" : "Activer le mode sombre"
      );
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }

  // Bascule Maquette UI / Wireframe
  const btnUi = document.getElementById("btn-ui");
  const btnWireframe = document.getElementById("btn-wireframe");

  if (btnUi && btnWireframe) {
    btnUi.addEventListener("click", () => {
      document.body.classList.remove("wireframe-mode");
      btnUi.classList.add("active");
      btnWireframe.classList.remove("active");
    });

    btnWireframe.addEventListener("click", () => {
      document.body.classList.add("wireframe-mode");
      btnWireframe.classList.add("active");
      btnUi.classList.remove("active");
    });
  }

  // Menu mobile
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Gestion des modales
  const stopVideoEmbed = () => {
    const embedEl = document.getElementById("media-player-embed");
    if (embedEl) embedEl.innerHTML = "";
  };

  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }
  };

  const closeAllModals = () => {
    stopVideoEmbed();
    document.querySelectorAll(".modal-backdrop.open").forEach((modal) => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    });
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.openModal));
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // Bascule Connexion / Création de compte dans la modale
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const panelLogin = document.getElementById("panel-login");
  const panelRegister = document.getElementById("panel-register");
  const loginFeedback = document.getElementById("login-feedback");
  const registerFeedback = document.getElementById("register-feedback");

  if (tabLogin && tabRegister && panelLogin && panelRegister) {
    tabLogin.addEventListener("click", () => {
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
      tabLogin.setAttribute("aria-selected", "true");
      tabRegister.setAttribute("aria-selected", "false");
      panelLogin.classList.remove("hidden");
      panelRegister.classList.add("hidden");
      if (loginFeedback) loginFeedback.textContent = "";
      if (registerFeedback) registerFeedback.textContent = "";
    });

    tabRegister.addEventListener("click", () => {
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
      tabRegister.setAttribute("aria-selected", "true");
      tabLogin.setAttribute("aria-selected", "false");
      panelRegister.classList.remove("hidden");
      panelLogin.classList.add("hidden");
      if (loginFeedback) loginFeedback.textContent = "";
      if (registerFeedback) registerFeedback.textContent = "";
    });
  }

  // Formulaire de connexion -> authentification stricte par matricule + mot de passe via API Node.js
  const loginForm = document.getElementById("login-form");
  if (loginForm && loginFeedback) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const matInput = document.getElementById("login-matricule");
      const pwdInput = document.getElementById("login-password");
      const matricule = matInput ? matInput.value.trim().toUpperCase() : "";
      const motDePasse = pwdInput ? pwdInput.value : "";

      if (!matricule || !motDePasse) {
        loginFeedback.textContent = "Le matricule et le mot de passe sont obligatoires.";
        return;
      }

      sessionStorage.removeItem("gv_current_user");
      sessionStorage.removeItem("gv_pending_matricule");
      loginFeedback.textContent = "Vérification de votre matricule et mot de passe...";

      try {
        const res = await fetch("/api/connexion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matricule,
            mot_de_passe: motDePasse
          })
        });

        let data = {};
        try {
          data = await res.json();
        } catch (_) {
          data = {};
        }

        if (!res.ok || !data.matricule) {
          loginFeedback.textContent =
            data.error || "Matricule ou mot de passe incorrect.";
          return;
        }

        sessionStorage.setItem("gv_current_user", JSON.stringify(data));
        sessionStorage.setItem("gv_pending_matricule", data.matricule);
        loginFeedback.textContent = "Connexion réussie. Redirection vers le portail...";
        window.location.href = "espace.html";
      } catch (_) {
        loginFeedback.textContent =
          "Impossible de contacter le serveur Node.js. Vérifiez que `node server.js` est lancé.";
      }
    });
  }

  // Formulaire de création de compte (demande d'attribution de matricule) -> POST /api/inscription
  const registerForm = document.getElementById("register-form");
  if (registerForm && registerFeedback) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const nameEl = document.getElementById("reg-name");
      const emailEl = document.getElementById("reg-email");
      const phoneEl = document.getElementById("reg-phone");
      const passwordEl = document.getElementById("reg-password");

      const nomComplet = nameEl ? nameEl.value.trim() : "";
      const email = emailEl ? emailEl.value.trim() : "";
      const telephone = phoneEl ? phoneEl.value.trim() : "";
      const motDePasse = passwordEl ? passwordEl.value : "";

      if (!nomComplet || !email || !motDePasse) {
        registerFeedback.textContent =
          "Veuillez renseigner le nom complet, l'adresse e-mail et le mot de passe.";
        return;
      }

      registerFeedback.textContent = "Envoi de la demande en cours...";

      try {
        const res = await fetch("/api/inscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nom_complet: nomComplet,
            email,
            telephone,
            mot_de_passe: motDePasse
          })
        });

        let data = {};
        try {
          data = await res.json();
        } catch (_) {
          data = {};
        }

        if (!res.ok) {
          registerFeedback.textContent =
            data.error || "Erreur lors de l'enregistrement de la demande.";
          return;
        }

        registerFeedback.textContent =
          data.message ||
          `Demande enregistrée pour ${nomComplet} (${email}). Le secrétariat / Collège Pastoral vous attribuera votre matricule après validation.`;
        registerForm.reset();
      } catch (_) {
        registerFeedback.textContent =
          "Impossible d'enregistrer la demande : vérifiez que le serveur Node.js (`node server.js`) est bien démarré.";
      }
    });
  }

  // Bouton retour vers le portail en bas de la vitrine publique
  const btnBackPortal = document.getElementById("btn-back-portal");
  if (btnBackPortal) {
    btnBackPortal.addEventListener("click", () => {
      sessionStorage.removeItem("gv_current_user");
      sessionStorage.removeItem("gv_pending_matricule");
    });
  }

  // Formulaire de prière (simulation)
  const prayerForm = document.getElementById("prayer-form");
  const prayerFeedback = document.getElementById("prayer-feedback");
  if (prayerForm && prayerFeedback) {
    prayerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const privateCheckbox = document.getElementById("prayer-private");
      const isPrivate = privateCheckbox ? privateCheckbox.checked : true;
      prayerFeedback.textContent = isPrivate
        ? "Votre requête confidentielle a bien été transmise à l'équipe pastorale."
        : "Votre sujet de prière a bien été enregistré.";
      prayerForm.reset();
      if (privateCheckbox) {
        privateCheckbox.checked = true;
      }
    });
  }

  // Boutons d'inscription aux événements
  document.querySelectorAll(".event-register").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      const eventName = btn.dataset.event || "cet événement";
      btn.textContent = "Inscrit ✓";
      btn.disabled = true;
      alert(`Inscription confirmée pour : ${eventName}`);
    });
  });

  // ==================== MÉDIAS : CULTE EN DIRECT & MÉDIATHÈQUE ====================
  function toYoutubeEmbedUrl(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "");
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
      }
      if (u.hostname.includes("youtube.com")) {
        if (u.pathname.startsWith("/embed/")) return rawUrl;
        if (u.pathname.startsWith("/live/")) {
          const id = u.pathname.split("/live/")[1]?.split("/")[0];
          return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
        }
        const v = u.searchParams.get("v");
        return v ? `https://www.youtube.com/embed/${v}?autoplay=1` : null;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function openMediaPlayer(item) {
    const titleEl = document.getElementById("media-player-title");
    const metaEl = document.getElementById("media-player-meta");
    const seriesEl = document.getElementById("media-player-series");
    const embedEl = document.getElementById("media-player-embed");
    const extEl = document.getElementById("media-player-external");

    if (!titleEl || !embedEl) return;

    titleEl.textContent = item.titre;
    if (seriesEl) seriesEl.textContent = item.est_direct ? "EN DIRECT" : `Série : ${item.serie || "Culte"}`;
    if (metaEl) metaEl.textContent = `${item.predicateur} • ${item.date || ""}`;
    if (extEl) extEl.href = item.url;

    const embedUrl = toYoutubeEmbedUrl(item.url);
    if (embedUrl) {
      embedEl.innerHTML = `<iframe src="${embedUrl}" title="${item.titre}" class="video-embed-iframe" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      embedEl.innerHTML = `<div class="video-embed-fallback">Cliquez sur le bouton ci-dessous pour ouvrir la vidéo sur la plateforme externe.</div>`;
    }

    openModal("media-player-modal");
  }

  let allMedias = [];

  function renderMedias(filterText = "") {
    const grid = document.getElementById("sermons-grid");
    if (!grid) return;

    const q = filterText.trim().toLowerCase();
    const liveItem = allMedias.find((m) => m.est_direct) || allMedias[0];

    if (liveItem) {
      const badgeEl = document.getElementById("live-status-badge");
      const titleEl = document.getElementById("live-stream-title");
      const metaEl = document.getElementById("live-stream-meta");
      const watchBtn = document.getElementById("watch-live-btn");
      const extLink = document.getElementById("open-live-external-link");

      if (badgeEl) badgeEl.textContent = liveItem.est_direct ? "● EN DIRECT" : "Dernier culte";
      if (titleEl) titleEl.textContent = liveItem.titre;
      if (metaEl) metaEl.textContent = `${liveItem.predicateur} • ${liveItem.date || ""}`;
      if (extLink) extLink.href = liveItem.url;
      if (watchBtn) {
        watchBtn.onclick = () => openMediaPlayer(liveItem);
      }
    }

    const filtered = allMedias.filter(
      (m) =>
        m.titre.toLowerCase().includes(q) ||
        m.predicateur.toLowerCase().includes(q) ||
        (m.serie || "").toLowerCase().includes(q)
    );

    grid.innerHTML = filtered.length
      ? filtered
          .map(
            (m, idx) => `
          <article class="card sermon-card wire-box">
            <span class="badge">${m.est_direct ? "● En direct" : `Série : ${m.serie || "Culte"}`}</span>
            <h3>${m.titre}</h3>
            <p class="meta">${m.predicateur} • ${m.duree || m.date || ""}</p>
            <div class="card-actions">
              <button type="button" class="btn btn-primary btn-sm play-media-btn" data-media-idx="${idx}">
                Écouter / Voir
              </button>
            </div>
          </article>`
          )
          .join("")
      : `<p class="muted">Aucune prédication ne correspond à votre recherche.</p>`;

    grid.querySelectorAll(".play-media-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = filtered[Number(btn.dataset.mediaIdx)];
        if (item) openMediaPlayer(item);
      });
    });
  }

  const mediaSearchInput = document.getElementById("media-search-input");
  if (mediaSearchInput) {
    mediaSearchInput.addEventListener("input", (e) => {
      renderMedias(e.target.value);
    });
  }

  async function loadMedias() {
    try {
      const res = await fetch("/api/medias");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.medias) && data.medias.length) {
          allMedias = data.medias;
          renderMedias();
          return;
        }
      }
    } catch (_) {
      // Repli local si hors ligne
    }

    allMedias = [
      {
        titre: "Marcher dans l'intégrité au quotidien",
        predicateur: "Pasteur Jean Mukendi",
        serie: "Fondations",
        duree: "48 min",
        url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
        est_direct: true,
        date: "14/12/2026"
      }
    ];
    renderMedias();
  }

  loadMedias();
});