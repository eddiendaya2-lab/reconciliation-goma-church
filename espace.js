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

  // Base de données en mémoire avec matricules uniques (GV-2026-XXX) et données privées par membre
  const db = {
    nextMemberNum: 6,
    currentView: "accueil",
    activeDeptId: "chorale",
    pastorOverrideDept: false,

    // Sessions actives indépendantes ou combinées
    sessions: {
      memberMatricule: null,
      deptId: null,
      pastorMatricule: null
    },

    users: [
      {
        matricule: "GV-2026-000",
        name: "Pasteur Jean Mukendi",
        phone: "+243 990 000 000",
        role: "Collège Pastoral",
        statut: "actif",
        password: null,
        departments: ["chorale", "jeunesse", "protocole", "intercession"],
        notes: "",
        prayers: [],
        events: []
      },
      {
        matricule: "GV-2026-001",
        name: "Sarah Kalonji",
        phone: "+243 972 489 379",
        role: "Membre",
        statut: "actif",
        password: null,
        departments: ["chorale", "intercession"],
        notes: "Référence : Jean 15.5 — Demeurer attaché au cep.",
        prayers: [
          { id: 1, text: "Sagesse pour mes études et projets professionnels.", date: "10/12/2026" }
        ],
        events: ["Séminaire Famille & Foyers Solides (20 Déc)"]
      },
      {
        matricule: "GV-2026-002",
        name: "Marc Ilunga",
        phone: "+243 815 220 114",
        role: "Membre",
        statut: "actif",
        password: null,
        departments: ["jeunesse"],
        notes: "Préparer l'accueil des nouveaux jeunes samedi à 15h.",
        prayers: [
          { id: 2, text: "Santé pour ma mère et paix dans la famille.", date: "12/12/2026" }
        ],
        events: ["Veillée de Fin d'Année (31 Déc)"]
      },
      {
        matricule: "GV-2026-003",
        name: "Patrick Mwamba",
        phone: "+243 971 112 233",
        role: "Président Département",
        statut: "actif",
        password: null,
        departments: ["chorale"],
        notes: "",
        prayers: [],
        events: []
      },
      {
        matricule: "GV-2026-004",
        name: "David Kasongo",
        phone: "+243 820 445 566",
        role: "Président Département",
        statut: "actif",
        password: null,
        departments: ["jeunesse"],
        notes: "",
        prayers: [],
        events: []
      },
      {
        matricule: "GV-2026-005",
        name: "Rachel Mbuyi",
        phone: "+243 994 778 899",
        role: "Président Département",
        statut: "actif",
        password: null,
        departments: ["protocole"],
        notes: "",
        prayers: [],
        events: []
      }
    ],

    pendingRequests: [],
    resetRequests: [],

    departments: [
      {
        id: "chorale",
        name: "Chorale",
        leaderName: "Patrick Mwamba",
        leaderMatricule: "GV-2026-003",
        budgetUsd: 350,
        budgetFc: 420000,
        attendance: {
          "GV-2026-001": true,
          "GV-2026-003": true
        }
      },
      {
        id: "jeunesse",
        name: "Jeunesse",
        leaderName: "David Kasongo",
        leaderMatricule: "GV-2026-004",
        budgetUsd: 240,
        budgetFc: 310000,
        attendance: {
          "GV-2026-002": true,
          "GV-2026-004": true
        }
      },
      {
        id: "protocole",
        name: "Protocole & Accueil",
        leaderName: "Rachel Mbuyi",
        leaderMatricule: "GV-2026-005",
        budgetUsd: 160,
        budgetFc: 180000,
        attendance: {
          "GV-2026-005": true
        }
      },
      {
        id: "intercession",
        name: "Intercession",
        leaderName: "Pasteur Jean Mukendi",
        leaderMatricule: "GV-2026-000",
        budgetUsd: 140,
        budgetFc: 150000,
        attendance: {
          "GV-2026-001": true
        }
      }
    ],

    announcements: [
      { title: "Cultes dominicals", content: "Deux cultes chaque dimanche à 08h30 et 10h30 au Sanctuaire Central." },
      { title: "Séminaire Famille & Foyers Solides", content: "Inscriptions ouvertes dans l'Espace Membre pour le 20 décembre." }
    ],

    reports: [
      {
        id: 1,
        deptId: "chorale",
        deptName: "Chorale",
        author: "Patrick Mwamba (GV-2026-003)",
        title: "Répétition générale & répertoire",
        content: "Chants prêts pour les deux cultes de dimanche. Besoin de piles AA.",
        status: "en_attente"
      },
      {
        id: 2,
        deptId: "jeunesse",
        deptName: "Jeunesse",
        author: "David Kasongo (GV-2026-004)",
        title: "Rencontre des jeunes étudiants",
        content: "Excellente participation et partage biblique sur l'engagement.",
        status: "valide"
      }
    ],

    transactions: [
      { date: "13/12/2026", type: "entree", category: "Dîmes & Offrandes", dept: "Général", amount: 920, currency: "USD" },
      { date: "13/12/2026", type: "entree", category: "Offrandes", dept: "Général", amount: 750000, currency: "FC" },
      { date: "11/12/2026", type: "sortie", category: "Dotation département", dept: "Chorale", amount: 100, currency: "USD" }
    ]
  };

  function formatMatricule(num) {
    return `GV-2026-${String(num).padStart(3, "0")}`;
  }

  function getDeptById(id) {
    return db.departments.find((d) => d.id === id);
  }

  function getUserByMatricule(mat) {
    const clean = (mat || "").trim().toUpperCase();
    return db.users.find((u) => (u.matricule || "").toUpperCase() === clean);
  }

  function mapRoleLabel(role) {
    if (role === "college_pastoral" || role === "Collège Pastoral") return "Collège Pastoral";
    if (role === "president_departement" || role === "Président Département") return "Président Département";
    return "Membre";
  }

  async function authenticateCredentials(matricule, motDePasse) {
    const res = await fetch("/api/connexion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matricule, mot_de_passe: motDePasse })
    });
    const data = await res.json();
    if (!res.ok || !data.matricule) {
      throw new Error(data.error || "Matricule ou mot de passe incorrect.");
    }
    return data;
  }

  // ==================== SYNCHRONISATION BACKEND NODE.JS ====================
  async function syncFromBackend() {
    try {
      const requests = [
        fetch("/api/admin/membres"),
        fetch("/api/rapports"),
        fetch("/api/finances")
      ];

      if (db.sessions.pastorMatricule) {
        requests.push(fetch("/api/admin/demandes-mdp"));
      }

      const [membresRes, rapportsRes, financesRes, resetRes] = await Promise.all(requests);

      if (membresRes.ok) {
        const membresData = await membresRes.json();
        const serverMembres = membresData.membres || [];

        db.pendingRequests = serverMembres.filter((m) => m.statut === "en_attente");

        serverMembres
          .filter((m) => m.statut === "actif" && m.matricule)
          .forEach((sm) => {
            const existing = getUserByMatricule(sm.matricule);
            if (existing) {
              existing.name = sm.nom_complet || existing.name;
              existing.phone = sm.telephone || existing.phone;
              existing.role = mapRoleLabel(sm.role);
              existing.statut = sm.statut;
              if (Array.isArray(sm.departements) && sm.departements.length) {
                existing.departments = sm.departements;
              }
            } else {
              db.users.push({
                matricule: sm.matricule,
                name: sm.nom_complet,
                phone: sm.telephone || "",
                role: mapRoleLabel(sm.role),
                statut: sm.statut,
                password: null,
                departments: Array.isArray(sm.departements) ? sm.departements : [],
                notes: "",
                prayers: [],
                events: []
              });
            }
          });
      }

      if (rapportsRes.ok) {
        const rapportsData = await rapportsRes.json();
        if (Array.isArray(rapportsData.rapports) && rapportsData.rapports.length) {
          db.reports = rapportsData.rapports.map((r) => {
            const dept = getDeptById(r.departement);
            return {
              id: r.id,
              deptId: r.departement,
              deptName: dept ? dept.name : r.departement,
              author: r.auteur_matricule,
              title: r.titre,
              content: r.contenu,
              status: r.statut || "en_attente"
            };
          });
        }
      }

      if (financesRes.ok) {
        const financesData = await financesRes.json();
        if (Array.isArray(financesData.finances) && financesData.finances.length) {
          db.transactions = financesData.finances.map((f) => ({
            date: f.date || new Date().toLocaleDateString("fr-FR"),
            type: f.type,
            category: f.categorie,
            dept: f.departement || "Général",
            amount: Number(f.montant),
            currency: f.devise || "USD"
          }));
        }
      }

      if (resetRes && resetRes.ok) {
        const resetData = await resetRes.json();
        db.resetRequests = resetData.demandes || [];
      }

      renderAll();
    } catch (_) {
      // Repli sur les données locales en mémoire si le serveur est hors ligne
    }
  }

  // ==================== NAVIGATION & SIDEBAR ====================
  const sidebar = document.getElementById("sidebar");
  document.getElementById("open-sidebar").addEventListener("click", () => sidebar.classList.add("open"));
  document.getElementById("close-sidebar").addEventListener("click", () => sidebar.classList.remove("open"));

  function renderDeptSidebar() {
    const container = document.getElementById("sidebar-dept-nav");
    container.innerHTML = db.departments
      .map((d) => {
        const unlocked = db.sessions.deptId === d.id || Boolean(db.sessions.pastorMatricule);
        const isActive = db.currentView === "departement" && db.activeDeptId === d.id;
        return `
          <button type="button" class="nav-item ${isActive ? "active" : ""}" data-dept-nav="${d.id}">
            <span>${d.name}</span>
            <span class="nav-lock ${unlocked ? "unlocked" : ""}">${unlocked ? "Ouvert" : "Privé"}</span>
          </button>`;
      })
      .join("");

    container.querySelectorAll("[data-dept-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        db.activeDeptId = btn.dataset.deptNav;
        db.pastorOverrideDept = Boolean(db.sessions.pastorMatricule);
        navigateTo("departement");
        sidebar.classList.remove("open");
      });
    });
  }

  function navigateTo(viewName) {
    db.currentView = viewName;

    document.querySelectorAll(".nav-item[data-nav]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === viewName);
    });

    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${viewName}`);
    });

    const titles = {
      accueil: ["Accueil & Vie de la Communauté", "Informations publiques, matricules et accès sécurisé"],
      membre: ["Mon Espace Membre", "Données personnelles protégées par matricule et mot de passe"],
      departement: [`Département — ${getDeptById(db.activeDeptId)?.name || ""}`, "Tableau de bord protégé du département"],
      pasteur: ["Dashboard Collège Pastoral", "Supervision globale, départements, finances et matricules"]
    };

    const [t, s] = titles[viewName] || titles.accueil;
    document.getElementById("page-title").textContent = t;
    document.getElementById("page-subtitle").textContent = s;

    renderDeptSidebar();
    renderAll();

    if (viewName === "pasteur") {
      syncFromBackend();
    }
  }

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      navigateTo(el.dataset.nav);
      sidebar.classList.remove("open");
    });
  });

  // Boutons de remplissage rapide des identifiants démo
  document.querySelectorAll(".fill-demo").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      if (target === "member") {
        document.getElementById("member-login-matricule").value = btn.dataset.mat;
        document.getElementById("member-login-password").value = btn.dataset.pass;
      } else if (target === "pastor") {
        document.getElementById("pastor-login-matricule").value = btn.dataset.mat;
        document.getElementById("pastor-login-password").value = btn.dataset.pass;
      }
    });
  });

  // ==================== SESSION & DÉCONNEXION ====================
  function updateSessionUI() {
    const memberUser = db.sessions.memberMatricule ? getUserByMatricule(db.sessions.memberMatricule) : null;
    const pastorUser = db.sessions.pastorMatricule ? getUserByMatricule(db.sessions.pastorMatricule) : null;
    const deptObj = db.sessions.deptId ? getDeptById(db.sessions.deptId) : null;

    document.getElementById("lock-badge-membre").textContent = memberUser ? "Connecté" : "Privé";
    document.getElementById("lock-badge-membre").classList.toggle("unlocked", Boolean(memberUser));

    document.getElementById("lock-badge-pasteur").textContent = pastorUser ? "Connecté" : "Privé";
    document.getElementById("lock-badge-pasteur").classList.toggle("unlocked", Boolean(pastorUser));

    if (pastorUser) {
      document.getElementById("session-user-label").textContent = pastorUser.name;
      document.getElementById("session-matricule-label").textContent = `${pastorUser.matricule} • Collège Pastoral`;
    } else if (memberUser) {
      document.getElementById("session-user-label").textContent = memberUser.name;
      document.getElementById("session-matricule-label").textContent = `${memberUser.matricule} • Membre`;
    } else if (deptObj) {
      document.getElementById("session-user-label").textContent = `Président ${deptObj.name}`;
      document.getElementById("session-matricule-label").textContent = `${deptObj.leaderMatricule} • Département`;
    } else {
      document.getElementById("session-user-label").textContent = "Visiteur public";
      document.getElementById("session-matricule-label").textContent = "Aucun matricule connecté";
    }
  }

  document.getElementById("logout-all-btn").addEventListener("click", () => {
    db.sessions.memberMatricule = null;
    db.sessions.deptId = null;
    db.sessions.pastorMatricule = null;
    db.pastorOverrideDept = false;
    sessionStorage.removeItem("gv_current_user");
    sessionStorage.removeItem("gv_pending_matricule");
    navigateTo("accueil");
  });

  // ==================== ACCUEIL ====================
  function renderAccueil() {
    const el = document.getElementById("public-announcements");
    el.innerHTML = db.announcements
      .map((a) => `<div class="box-item"><strong>${a.title}</strong><p class="muted">${a.content}</p></div>`)
      .join("");
  }

  // ==================== ESPACE MEMBRE SÉCURISÉ & MOT DE PASSE OUBLIÉ ====================
  async function loadMemberNotesFromServer(matricule) {
    try {
      const res = await fetch(`/api/membre/${encodeURIComponent(matricule)}`);
      if (!res.ok) return;
      const data = await res.json();
      const user = getUserByMatricule(matricule);
      if (user && typeof data.notes_culte === "string") {
        user.notes = data.notes_culte;
        const notesArea = document.getElementById("member-notes-textarea");
        if (notesArea && db.sessions.memberMatricule === matricule) {
          notesArea.value = user.notes;
        }
      }
    } catch (_) {
      // Ignorer si hors ligne
    }
  }

  document.getElementById("member-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mat = document.getElementById("member-login-matricule").value.trim().toUpperCase();
    const pass = document.getElementById("member-login-password").value;
    const errEl = document.getElementById("member-login-error");

    if (!mat || !pass) {
      errEl.textContent = "Veuillez saisir votre matricule et votre mot de passe.";
      return;
    }

    try {
      const data = await authenticateCredentials(mat, pass);
      let user = getUserByMatricule(data.matricule);
      if (!user) {
        user = {
          matricule: data.matricule,
          name: data.nom_complet,
          phone: data.telephone || "",
          role: mapRoleLabel(data.role),
          statut: "actif",
          password: null,
          departments: data.departements || [],
          notes: "",
          prayers: [],
          events: []
        };
        db.users.push(user);
      }
      errEl.textContent = "";
      db.sessions.memberMatricule = user.matricule;
      sessionStorage.setItem("gv_current_user", JSON.stringify(data));
      e.target.reset();
      await loadMemberNotesFromServer(user.matricule);
      renderMember();
      updateSessionUI();
    } catch (err) {
      errEl.textContent =
        err && err.message ? err.message : "Matricule ou mot de passe incorrect.";
    }
  });

  const forgotForm = document.getElementById("forgot-password-form");
  if (forgotForm) {
    forgotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mat = document.getElementById("forgot-matricule").value.trim().toUpperCase();
      const contact = document.getElementById("forgot-contact").value.trim();
      const fbEl = document.getElementById("forgot-password-feedback");

      if (!mat || !contact) {
        if (fbEl) fbEl.textContent = "Veuillez saisir votre matricule et votre contact.";
        return;
      }

      try {
        const res = await fetch("/api/mot-de-passe-oublie", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ matricule: mat, contact })
        });
        const data = await res.json();
        if (!res.ok) {
          if (fbEl) fbEl.textContent = data.error || "Impossible d'envoyer la demande.";
          return;
        }
        if (fbEl) {
          fbEl.textContent =
            data.message ||
            "Demande enregistrée. Le Collège Pastoral va procéder à la réinitialisation.";
        }
        forgotForm.reset();
      } catch (_) {
        if (fbEl) {
          fbEl.textContent =
            "Serveur Node.js non joignable : vérifiez que `node server.js` est démarré.";
        }
      }
    });
  }

  document.getElementById("member-logout-btn").addEventListener("click", () => {
    db.sessions.memberMatricule = null;
    renderMember();
    updateSessionUI();
  });

  function renderMember() {
    const gate = document.getElementById("member-login-gate");
    const dash = document.getElementById("member-private-dashboard");
    const user = db.sessions.memberMatricule ? getUserByMatricule(db.sessions.memberMatricule) : null;

    if (!user) {
      gate.classList.remove("hidden");
      dash.classList.add("hidden");
      return;
    }

    gate.classList.add("hidden");
    dash.classList.remove("hidden");

    document.getElementById("member-welcome-title").textContent = `Bonjour, ${user.name}`;
    document.getElementById("member-profile-matricule").textContent = user.matricule;
    document.getElementById("member-profile-phone").textContent = user.phone;

    const myDeptsEl = document.getElementById("member-my-depts");
    const userDepts = db.departments.filter((d) => user.departments.includes(d.id));
    myDeptsEl.innerHTML = userDepts.length
      ? userDepts.map((d) => `<li><strong>${d.name}</strong><span class="muted">Resp. ${d.leaderName}</span></li>`).join("")
      : `<li class="muted">Aucun département assigné.</li>`;

    const prayersEl = document.getElementById("member-my-prayers");
    prayersEl.innerHTML = user.prayers.length
      ? user.prayers
          .map((p) => `<div class="box-item"><p>${p.text}</p><small class="muted">${p.date} • Privé</small></div>`)
          .join("")
      : `<p class="muted">Aucune demande de prière enregistrée.</p>`;

    const eventsEl = document.getElementById("member-my-events");
    eventsEl.innerHTML = user.events.length
      ? user.events.map((ev) => `<div class="box-item"><strong>${ev}</strong></div>`).join("")
      : `<p class="muted">Aucune inscription à un événement.</p>`;

    document.getElementById("member-notes-textarea").value = user.notes || "";
  }

  document.getElementById("member-save-notes-btn").addEventListener("click", async () => {
    const user = db.sessions.memberMatricule ? getUserByMatricule(db.sessions.memberMatricule) : null;
    if (!user) return;
    const notesText = document.getElementById("member-notes-textarea").value;
    user.notes = notesText;

    try {
      await fetch(`/api/membre/${encodeURIComponent(user.matricule)}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes_culte: notesText })
      });
    } catch (_) {
      // Sauvegardé localement si hors ligne
    }

    document.getElementById("member-notes-feedback").textContent = "Notes enregistrées dans votre espace.";
  });

  document.getElementById("member-register-event-btn").addEventListener("click", () => {
    const user = db.sessions.memberMatricule ? getUserByMatricule(db.sessions.memberMatricule) : null;
    if (!user) return;
    const evName = document.getElementById("member-event-select").value;
    if (!user.events.includes(evName)) {
      user.events.push(evName);
      renderMember();
    }
  });

  // Modale prière membre
  const prayerModal = document.getElementById("prayer-modal");
  document.getElementById("open-prayer-modal-btn").addEventListener("click", () => {
    prayerModal.classList.add("open");
    prayerModal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("prayer-modal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const user = db.sessions.memberMatricule ? getUserByMatricule(db.sessions.memberMatricule) : null;
    const text = document.getElementById("prayer-modal-text").value.trim();
    if (!user || !text) return;
    user.prayers.unshift({
      id: Date.now(),
      text,
      date: new Date().toLocaleDateString("fr-FR")
    });
    e.target.reset();
    prayerModal.classList.remove("open");
    renderMember();
  });

  // ==================== DÉPARTEMENTS SÉCURISÉS ====================
  function isDeptUnlocked(dept) {
    if (!dept) return false;
    if (db.sessions.pastorMatricule) {
      db.pastorOverrideDept = true;
      return true;
    }
    return db.sessions.deptId === dept.id;
  }

  document.getElementById("dept-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dept = getDeptById(db.activeDeptId);
    const mat = document.getElementById("dept-login-matricule").value.trim().toUpperCase();
    const pass = document.getElementById("dept-login-password").value;
    const errEl = document.getElementById("dept-login-error");

    if (!mat || !pass) {
      errEl.textContent = "Le matricule et le mot de passe du responsable sont obligatoires.";
      return;
    }

    if (!dept || dept.leaderMatricule.toUpperCase() !== mat) {
      errEl.textContent = "Ce matricule n'est pas le responsable officiel de ce département.";
      return;
    }

    try {
      await authenticateCredentials(mat, pass);
      errEl.textContent = "";
      db.sessions.deptId = dept.id;
      db.pastorOverrideDept = false;
      e.target.reset();
      renderDeptSidebar();
      renderDepartement();
      updateSessionUI();
    } catch (err) {
      errEl.textContent =
        err && err.message ? err.message : "Matricule ou mot de passe invalide pour ce département.";
    }
  });

  document.getElementById("dept-lock-btn").addEventListener("click", () => {
    if (db.sessions.deptId === db.activeDeptId) {
      db.sessions.deptId = null;
    }
    db.pastorOverrideDept = false;
    renderDeptSidebar();
    renderDepartement();
    updateSessionUI();
  });

  document.getElementById("dept-back-to-pastor-btn").addEventListener("click", () => {
    navigateTo("pasteur");
  });

  function renderDepartement() {
    const dept = getDeptById(db.activeDeptId) || db.departments[0];
    const gate = document.getElementById("dept-login-gate");
    const content = document.getElementById("dept-dashboard-content");

    document.getElementById("dept-gate-title").textContent = `Connexion — Département ${dept.name}`;
    document.getElementById("dept-demo-hint").innerHTML = `
      <strong>Responsable (${dept.name}) :</strong>
      <div class="demo-row">
        <span>${dept.leaderName} • Matricule <code>${dept.leaderMatricule}</code></span>
      </div>`;

    if (!isDeptUnlocked(dept)) {
      gate.classList.remove("hidden");
      content.classList.add("hidden");
      return;
    }

    gate.classList.add("hidden");
    content.classList.remove("hidden");

    document.getElementById("dept-access-mode-tag").textContent = db.sessions.pastorMatricule
      ? "Supervision Collège Pastoral"
      : "Espace Président de Département";
    document.getElementById("dept-back-to-pastor-btn").classList.toggle("hidden", !db.sessions.pastorMatricule);

    document.getElementById("dept-dash-name").textContent = `Département — ${dept.name}`;
    document.getElementById("dept-dash-leader").textContent = dept.leaderName;
    document.getElementById("dept-dash-leader-mat").textContent = dept.leaderMatricule;

    const deptMembers = db.users.filter((u) => u.departments.includes(dept.id) && u.role !== "Collège Pastoral");
    const presentCount = deptMembers.filter((m) => Boolean(dept.attendance[m.matricule])).length;

    document.getElementById("dept-kpi-members").textContent = deptMembers.length;
    document.getElementById("dept-kpi-present").textContent = presentCount;
    document.getElementById("dept-kpi-budget-usd").textContent = `$${dept.budgetUsd.toLocaleString()}`;
    document.getElementById("dept-kpi-budget-fc").textContent = `${dept.budgetFc.toLocaleString()} FC`;

    const attList = document.getElementById("dept-attendance-list");
    attList.innerHTML = deptMembers.length
      ? deptMembers
          .map(
            (m) => `
          <label class="attendance-row">
            <span>
              <strong>${m.name}</strong>
              <small class="mono muted">(${m.matricule})</small>
            </span>
            <input type="checkbox" data-att-mat="${m.matricule}" ${dept.attendance[m.matricule] ? "checked" : ""} />
          </label>`
          )
          .join("")
      : `<p class="muted">Aucun membre rattaché à ce département.</p>`;

    const repList = document.getElementById("dept-reports-list");
    const deptReports = db.reports.filter((r) => r.deptId === dept.id);
    repList.innerHTML = deptReports.length
      ? deptReports
          .map(
            (r) => `
          <div class="box-item">
            <div class="card-head-flex">
              <strong>${r.title}</strong>
              <span class="badge ${r.status === "valide" ? "badge-valid" : "badge-pending"}">
                ${r.status === "valide" ? "Validé" : "En attente"}
              </span>
            </div>
            <p class="muted mt-12">${r.content}</p>
          </div>`
          )
          .join("")
      : `<p class="muted">Aucun rapport envoyé.</p>`;
  }

  document.getElementById("dept-save-attendance-btn").addEventListener("click", () => {
    const dept = getDeptById(db.activeDeptId);
    if (!dept) return;
    document.querySelectorAll("#dept-attendance-list input[type='checkbox']").forEach((cb) => {
      dept.attendance[cb.dataset.attMat] = cb.checked;
    });
    document.getElementById("dept-attendance-feedback").textContent = "Présences enregistrées.";
    renderDepartement();
  });

  document.getElementById("dept-report-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dept = getDeptById(db.activeDeptId);
    if (!dept) return;
    const title = document.getElementById("dept-report-title").value.trim();
    const content = document.getElementById("dept-report-notes").value.trim();
    if (!title || !content) return;

    try {
      await fetch("/api/rapports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departement: dept.id,
          auteur_matricule: dept.leaderMatricule,
          titre: title,
          contenu: content
        })
      });
    } catch (_) {
      // Repli local si hors ligne
    }

    db.reports.unshift({
      id: Date.now(),
      deptId: dept.id,
      deptName: dept.name,
      author: `${dept.leaderName} (${dept.leaderMatricule})`,
      title,
      content,
      status: "en_attente"
    });

    e.target.reset();
    document.getElementById("dept-report-feedback").textContent = "Rapport transmis au Collège Pastoral.";
    renderPasteur();
    renderDepartement();
  });

  // ==================== COLLÈGE PASTORAL (ADMIN) ====================
  function renderPendingRequests() {
    let container = document.getElementById("pastor-pending-requests");
    if (!container) {
      const pastorDash = document.getElementById("pastor-dashboard-content");
      if (!pastorDash) return;
      container = document.createElement("div");
      container.id = "pastor-pending-requests";
      container.className = "box-item mt-12";
      pastorDash.prepend(container);
    }

    if (!db.pendingRequests.length) {
      container.innerHTML = `
        <strong>Demandes d'adhésion en attente (0)</strong>
        <p class="muted mt-12">Aucune nouvelle demande de création de compte à valider pour le moment.</p>`;
      return;
    }

    container.innerHTML = `
      <strong>Demandes d'adhésion en attente (${db.pendingRequests.length})</strong>
      <div class="mt-12">
        ${db.pendingRequests
          .map(
            (reqItem) => `
          <div class="box-item pending-request-card">
            <div>
              <strong>${reqItem.nom_complet}</strong> — <span class="muted">${reqItem.email}</span>
              ${reqItem.telephone ? `<div class="muted">Tél. : ${reqItem.telephone}</div>` : ""}
            </div>
            <div class="pending-request-actions">
              <select id="pending-dept-${reqItem.id}">
                <option value="">— Sans département —</option>
                ${db.departments.map((d) => `<option value="${d.id}">${d.name}</option>`).join("")}
              </select>
              <button type="button" class="btn btn-success btn-sm approve-pending-btn" data-req-id="${reqItem.id}">
                Valider &amp; attribuer un matricule
              </button>
            </div>
          </div>`
          )
          .join("")}
      </div>`;

    container.querySelectorAll(".approve-pending-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const reqId = Number(btn.dataset.reqId);
        const deptSelect = document.getElementById(`pending-dept-${reqId}`);
        const departement = deptSelect ? deptSelect.value : "";

        try {
          const res = await fetch("/api/admin/attribuer-matricule", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: reqId, departement })
          });
          const data = await res.json();
          if (res.ok && data.membre) {
            alert(data.message);
            await syncFromBackend();
            return;
          }
        } catch (_) {
          // Repli local
        }

        const idx = db.pendingRequests.findIndex((item) => item.id === reqId);
        if (idx !== -1) {
          const item = db.pendingRequests[idx];
          const newMat = formatMatricule(db.nextMemberNum++);
          db.users.push({
            matricule: newMat,
            name: item.nom_complet,
            phone: item.telephone || "",
            role: "Membre",
            statut: "actif",
            password: null,
            departments: departement ? [departement] : [],
            notes: "",
            prayers: [],
            events: []
          });
          db.pendingRequests.splice(idx, 1);
          alert(`Matricule ${newMat} attribué à ${item.nom_complet}.`);
          renderPasteur();
        }
      });
    });
  }

  function renderPasswordResetRequests() {
    let container = document.getElementById("pastor-reset-requests");
    if (!container) {
      const pastorDash = document.getElementById("pastor-dashboard-content");
      if (!pastorDash) return;
      container = document.createElement("article");
      container.id = "pastor-reset-requests";
      container.className = "card mt-20";
      pastorDash.appendChild(container);
    }

    const pendingListHtml = db.resetRequests.length
      ? db.resetRequests
          .map(
            (r) => `
          <div class="box-item pending-request-card">
            <strong>${r.nom_complet}</strong> (<span class="mono">${r.matricule}</span>)
            <div class="muted">Contact : ${r.contact} • Demandé le ${r.date_demande || ""}</div>
            <div class="pending-request-actions">
              <input type="text" id="reset-pwd-input-${r.matricule}" placeholder="Nouveau mot de passe" />
              <button type="button" class="btn btn-primary btn-sm apply-reset-btn" data-mat="${r.matricule}">
                Définir ce mot de passe
              </button>
            </div>
          </div>`
          )
          .join("")
      : `<p class="muted">Aucune demande de mot de passe oublié en attente.</p>`;

    container.innerHTML = `
      <h3>Réinitialisation de mot de passe (Mot de passe oublié)</h3>
      <p class="muted">Attribue un nouveau mot de passe à un membre après vérification de son identité, ou traite une demande en attente.</p>
      <div class="mt-12">${pendingListHtml}</div>
      <form id="pastor-manual-reset-form" class="inline-reset-form mt-12">
        <input type="text" id="manual-reset-mat" placeholder="Matricule (ex. : GV-2026-001)" required />
        <input type="text" id="manual-reset-pwd" placeholder="Nouveau mot de passe" required />
        <button type="submit" class="btn btn-gold btn-sm">Mettre à jour le mot de passe</button>
      </form>
      <p id="pastor-reset-feedback" class="success-text"></p>
    `;

    const submitReset = async (matricule, nouveauMotDePasse) => {
      const fb = document.getElementById("pastor-reset-feedback");
      if (!matricule || !nouveauMotDePasse) {
        if (fb) fb.textContent = "Veuillez saisir le matricule et le nouveau mot de passe.";
        return;
      }

      try {
        const res = await fetch("/api/admin/reinitialiser-mot-de-passe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matricule: matricule.trim().toUpperCase(),
            nouveau_mot_de_passe: nouveauMotDePasse
          })
        });
        const data = await res.json();
        if (!res.ok) {
          if (fb) fb.textContent = data.error || "Erreur lors de la réinitialisation.";
          return;
        }
        if (fb) fb.textContent = data.message || "Mot de passe mis à jour.";
        await syncFromBackend();
      } catch (_) {
        if (fb) {
          fb.textContent =
            "Impossible de contacter le serveur Node.js pour enregistrer le nouveau mot de passe.";
        }
      }
    };

    container.querySelectorAll(".apply-reset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mat = btn.dataset.mat;
        const input = document.getElementById(`reset-pwd-input-${mat}`);
        submitReset(mat, input ? input.value.trim() : "");
      });
    });

    const manualForm = document.getElementById("pastor-manual-reset-form");
    if (manualForm) {
      manualForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const mat = document.getElementById("manual-reset-mat").value.trim().toUpperCase();
        const pwd = document.getElementById("manual-reset-pwd").value.trim();
        submitReset(mat, pwd);
      });
    }
  }

  document.getElementById("pastor-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mat = document.getElementById("pastor-login-matricule").value.trim().toUpperCase();
    const pass = document.getElementById("pastor-login-password").value;
    const errEl = document.getElementById("pastor-login-error");

    if (!mat || !pass) {
      errEl.textContent = "Le matricule pastoral et le mot de passe sont obligatoires.";
      return;
    }

    try {
      const data = await authenticateCredentials(mat, pass);
      if (data.role !== "college_pastoral") {
        errEl.textContent = "Ce matricule n'appartient pas au Collège Pastoral.";
        return;
      }
      errEl.textContent = "";
      db.sessions.pastorMatricule = data.matricule;
      sessionStorage.setItem("gv_current_user", JSON.stringify(data));
      e.target.reset();
      await syncFromBackend();
      renderDeptSidebar();
      renderPasteur();
      updateSessionUI();
    } catch (err) {
      errEl.textContent =
        err && err.message
          ? err.message
          : "Accès refusé : matricule ou mot de passe du Collège Pastoral incorrect.";
    }
  });

  document.getElementById("pastor-logout-btn").addEventListener("click", () => {
    db.sessions.pastorMatricule = null;
    db.pastorOverrideDept = false;
    renderDeptSidebar();
    renderPasteur();
    updateSessionUI();
  });

  function renderPasteur() {
    const gate = document.getElementById("pastor-login-gate");
    const dash = document.getElementById("pastor-dashboard-content");

    if (!db.sessions.pastorMatricule) {
      gate.classList.remove("hidden");
      dash.classList.add("hidden");
      return;
    }

    gate.classList.add("hidden");
    dash.classList.remove("hidden");

    renderPendingRequests();

    const memberCount = db.users.filter((u) => u.role === "Membre").length;
    const pendingReports = db.reports.filter((r) => r.status === "en_attente").length;

    let inUsd = 0, inFc = 0, outUsd = 0, outFc = 0;
    db.transactions.forEach((t) => {
      if (t.type === "entree") {
        if (t.currency === "USD") inUsd += t.amount;
        else inFc += t.amount;
      } else {
        if (t.currency === "USD") outUsd += t.amount;
        else outFc += t.amount;
      }
    });

    document.getElementById("pastor-kpi-members").textContent = memberCount;
    document.getElementById("pastor-kpi-pending").textContent = pendingReports;
    document.getElementById("pastor-kpi-in-usd").textContent = `$${inUsd.toLocaleString()}`;
    document.getElementById("pastor-kpi-in-fc").textContent = `${inFc.toLocaleString()} FC`;
    document.getElementById("pastor-kpi-out-usd").textContent = `$${outUsd.toLocaleString()}`;
    document.getElementById("pastor-kpi-out-fc").textContent = `${outFc.toLocaleString()} FC`;

    // Cartes d'accès direct aux départements
    const cardsEl = document.getElementById("pastor-dept-cards");
    cardsEl.innerHTML = db.departments
      .map(
        (d) => `
        <div class="dept-card">
          <div>
            <strong>${d.name}</strong>
            <p class="muted">Resp. : ${d.leaderName} (<span class="mono">${d.leaderMatricule}</span>)</p>
            <p class="muted mt-12">Caisse : $${d.budgetUsd} • ${d.budgetFc.toLocaleString()} FC</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm open-pastor-dept" data-dept="${d.id}">
            Ouvrir le dashboard
          </button>
        </div>`
      )
      .join("");

    cardsEl.querySelectorAll(".open-pastor-dept").forEach((btn) => {
      btn.addEventListener("click", () => {
        db.activeDeptId = btn.dataset.dept;
        db.pastorOverrideDept = true;
        navigateTo("departement");
      });
    });

    // Rapports
    const repEl = document.getElementById("pastor-reports-list");
    repEl.innerHTML = db.reports
      .map(
        (r) => `
        <div class="box-item">
          <div class="card-head-flex">
            <div>
              <strong>[${r.deptName}] ${r.title}</strong>
              <p class="muted">Par ${r.author}</p>
            </div>
            <span class="badge ${r.status === "valide" ? "badge-valid" : "badge-pending"}">
              ${r.status === "valide" ? "Validé" : "En attente"}
            </span>
          </div>
          <p class="mt-12">${r.content}</p>
          ${
            r.status === "en_attente"
              ? `<button type="button" class="btn btn-success btn-sm validate-rep-btn" data-rep-id="${r.id}">Valider le rapport</button>`
              : ""
          }
        </div>`
      )
      .join("");

    repEl.querySelectorAll(".validate-rep-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const repId = Number(btn.dataset.repId);
        try {
          const res = await fetch(`/api/rapports/${repId}/valider`, {
            method: "PATCH"
          });
          if (res.ok) {
            await syncFromBackend();
            return;
          }
        } catch (_) {
          // Repli local
        }
        const rep = db.reports.find((item) => Number(item.id) === repId);
        if (rep) {
          rep.status = "valide";
          renderPasteur();
        }
      });
    });

    // Sélecteurs de départements pour finances & création de membre
    const finDeptSelect = document.getElementById("fin-dept");
    finDeptSelect.innerHTML =
      `<option value="">— Général —</option>` +
      db.departments.map((d) => `<option value="${d.id}">${d.name}</option>`).join("");

    const newMemDeptSelect = document.getElementById("new-member-dept");
    newMemDeptSelect.innerHTML = db.departments
      .map((d) => `<option value="${d.id}">${d.name}</option>`)
      .join("");

    // Journal financier
    const tbody = document.getElementById("pastor-finance-tbody");
    tbody.innerHTML = db.transactions
      .map(
        (t) => `
        <tr>
          <td>${t.date}</td>
          <td>${t.type === "entree" ? "Entrée" : "Sortie"}</td>
          <td>${t.category}</td>
          <td>${t.dept}</td>
          <td class="${t.type === "entree" ? "amt-in" : "amt-out"}">
            ${t.type === "entree" ? "+" : "-"}${t.currency === "USD" ? "$" : ""}${t.amount.toLocaleString()}${t.currency === "FC" ? " FC" : ""}
          </td>
        </tr>`
      )
      .join("");

    renderRegistry();
    renderPasswordResetRequests();
  }

  function renderRegistry() {
    const query = (document.getElementById("registry-search")?.value || "").trim().toLowerCase();
    const tbody = document.getElementById("pastor-registry-tbody");
    const filtered = db.users.filter(
      (u) => u.name.toLowerCase().includes(query) || (u.matricule || "").toLowerCase().includes(query)
    );

    tbody.innerHTML = filtered
      .map((u) => {
        const deptNames = (u.departments || [])
          .map((id) => getDeptById(id)?.name)
          .filter(Boolean)
          .join(", ");
        return `
          <tr>
            <td class="mono"><strong>${u.matricule || "En attente"}</strong></td>
            <td>${u.name}</td>
            <td>${deptNames || "—"}</td>
            <td>${u.role}</td>
          </tr>`;
      })
      .join("");
  }

  document.getElementById("registry-search").addEventListener("input", renderRegistry);

  document.getElementById("pastor-add-member-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("new-member-name").value.trim();
    const phone = document.getElementById("new-member-phone").value.trim();
    const deptId = document.getElementById("new-member-dept").value;
    const password = document.getElementById("new-member-password").value.trim() || "pass123";
    if (!name || !phone) return;

    const matricule = formatMatricule(db.nextMemberNum++);
    db.users.push({
      matricule,
      name,
      phone,
      role: "Membre",
      statut: "actif",
      password,
      departments: [deptId],
      notes: "",
      prayers: [],
      events: []
    });

    const dept = getDeptById(deptId);
    if (dept) {
      dept.attendance[matricule] = false;
    }

    e.target.reset();
    document.getElementById("new-member-password").value = "pass123";
    document.getElementById("pastor-add-member-feedback").textContent =
      `Membre inscrit avec le matricule ${matricule} (mot de passe : ${password}).`;

    renderPasteur();
    renderDepartement();
  });

  document.getElementById("pastor-finance-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const type = document.getElementById("fin-type").value;
    const category = document.getElementById("fin-category").value.trim();
    const deptId = document.getElementById("fin-dept").value;
    const amount = Number(document.getElementById("fin-amount").value);
    const currency = document.getElementById("fin-currency").value;
    if (!category || amount <= 0) return;

    const dept = deptId ? getDeptById(deptId) : null;

    try {
      await fetch("/api/finances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          categorie: category,
          departement: dept ? dept.name : "Général",
          montant: amount,
          devise: currency
        })
      });
    } catch (_) {
      // Repli local si hors ligne
    }

    if (dept && type === "sortie") {
      if (currency === "USD") dept.budgetUsd += amount;
      else dept.budgetFc += amount;
    }

    db.transactions.unshift({
      date: new Date().toLocaleDateString("fr-FR"),
      type,
      category,
      dept: dept ? dept.name : "Général",
      amount,
      currency
    });

    e.target.reset();
    document.getElementById("pastor-finance-feedback").textContent = "Opération enregistrée.";
    renderPasteur();
    renderDepartement();
  });

  // Publication d'un culte en direct ou d'une prédication (Collège Pastoral)
  const pastorMediaForm = document.getElementById("pastor-media-form");
  if (pastorMediaForm) {
    pastorMediaForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const titre = document.getElementById("media-title").value.trim();
      const predicateur = document.getElementById("media-preacher").value.trim();
      const serie = document.getElementById("media-series").value.trim() || "Culte";
      const url = document.getElementById("media-url").value.trim();
      const estDirect = document.getElementById("media-is-live").checked;
      const fb = document.getElementById("pastor-media-feedback");

      if (!titre || !predicateur || !url) return;

      try {
        const res = await fetch("/api/medias", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titre,
            predicateur,
            serie,
            url,
            est_direct: estDirect
          })
        });
        const data = await res.json();
        if (!res.ok) {
          if (fb) fb.textContent = data.error || "Erreur lors de la publication.";
          return;
        }
        if (fb) fb.textContent = data.message || "Média publié sur la vitrine.";
        pastorMediaForm.reset();
      } catch (_) {
        if (fb) fb.textContent = "Serveur Node.js non joignable.";
      }
    });
  }

  // Modale annonce
  const annModal = document.getElementById("announcement-modal");
  document.getElementById("open-announcement-modal-btn").addEventListener("click", () => {
    annModal.classList.add("open");
    annModal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("announcement-modal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("ann-modal-title-input").value.trim();
    const content = document.getElementById("ann-modal-content-input").value.trim();
    if (!title || !content) return;
    db.announcements.unshift({ title, content });
    e.target.reset();
    annModal.classList.remove("open");
    renderAccueil();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => {
        m.classList.remove("open");
        m.setAttribute("aria-hidden", "true");
      });
    });
  });

  function renderAll() {
    renderAccueil();
    renderMember();
    renderDepartement();
    renderPasteur();
    updateSessionUI();
  }

  // On n'ouvre jamais un espace privé sans authentification complète (matricule + mot de passe)
  sessionStorage.removeItem("gv_pending_matricule");

  renderDeptSidebar();
  renderAll();
  syncFromBackend();
});