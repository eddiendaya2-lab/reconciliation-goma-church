const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const DB_PATH = path.join(ROOT_DIR, "data.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const initialDb = {
  nextMemberNum: 6,
  membres: [
    {
      id: 1,
      matricule: "GV-2026-000",
      nom_complet: "Pasteur Jean Mukendi",
      email: "pasteur@graceetvie.org",
      telephone: "+243 990 000 000",
      role: "college_pastoral",
      statut: "actif",
      mot_de_passe: "pasteur2026",
      departements: ["chorale", "jeunesse", "protocole", "intercession"],
      notes_culte: ""
    },
    {
      id: 2,
      matricule: "GV-2026-001",
      nom_complet: "Sarah Kalonji",
      email: "sarah@graceetvie.org",
      telephone: "+243 972 489 379",
      role: "membre",
      statut: "actif",
      mot_de_passe: "pass123",
      departements: ["chorale", "intercession"],
      notes_culte: "Référence : Jean 15.5 — Demeurer attaché au cep."
    },
    {
      id: 3,
      matricule: "GV-2026-002",
      nom_complet: "Marc Ilunga",
      email: "marc@graceetvie.org",
      telephone: "+243 815 220 114",
      role: "membre",
      statut: "actif",
      mot_de_passe: "pass123",
      departements: ["jeunesse"],
      notes_culte: "Préparer l'accueil des nouveaux jeunes samedi à 15h."
    },
    {
      id: 4,
      matricule: "GV-2026-003",
      nom_complet: "Patrick Mwamba",
      email: "patrick@graceetvie.org",
      telephone: "+243 971 112 233",
      role: "president_departement",
      statut: "actif",
      mot_de_passe: "chorale2026",
      departements: ["chorale"],
      notes_culte: ""
    },
    {
      id: 5,
      matricule: "GV-2026-004",
      nom_complet: "David Kasongo",
      email: "david@graceetvie.org",
      telephone: "+243 820 445 566",
      role: "president_departement",
      statut: "actif",
      mot_de_passe: "jeunesse2026",
      departements: ["jeunesse"],
      notes_culte: ""
    },
    {
      id: 6,
      matricule: "GV-2026-005",
      nom_complet: "Rachel Mbuyi",
      email: "rachel@graceetvie.org",
      telephone: "+243 994 778 899",
      role: "president_departement",
      statut: "actif",
      mot_de_passe: "protocole2026",
      departements: ["protocole"],
      notes_culte: ""
    }
  ],
  rapports: [
    {
      id: 1,
      departement: "chorale",
      auteur_matricule: "GV-2026-003",
      titre: "Répétition générale & répertoire",
      contenu: "Chants prêts pour les deux cultes de dimanche. Besoin de piles AA.",
      statut: "en_attente"
    },
    {
      id: 2,
      departement: "jeunesse",
      auteur_matricule: "GV-2026-004",
      titre: "Rencontre des jeunes étudiants",
      contenu: "Excellente participation et partage biblique sur l'engagement.",
      statut: "valide"
    }
  ],
  finances: [
    {
      id: 1,
      date: "13/12/2026",
      type: "entree",
      categorie: "Dîmes & Offrandes",
      departement: "Général",
      montant: 920,
      devise: "USD"
    },
    {
      id: 2,
      date: "13/12/2026",
      type: "entree",
      categorie: "Offrandes",
      departement: "Général",
      montant: 750000,
      devise: "FC"
    },
    {
      id: 3,
      date: "11/12/2026",
      type: "sortie",
      categorie: "Dotation département",
      departement: "Chorale",
      montant: 100,
      devise: "USD"
    }
  ],
  medias: [
    {
      id: 1,
      titre: "Culte d'Action de Grâces — Direct Dominical",
      predicateur: "Pasteur Jean Mukendi",
      serie: "Direct",
      duree: "En cours",
      url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
      est_direct: true,
      date: "14/12/2026"
    },
    {
      id: 2,
      titre: "Marcher dans l'intégrité au quotidien",
      predicateur: "Pasteur Jean Mukendi",
      serie: "Fondations",
      duree: "48 min",
      url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
      est_direct: false,
      date: "07/12/2026"
    },
    {
      id: 3,
      titre: "Garder la paix au cœur des épreuves",
      predicateur: "Pasteure Sarah Kalonji",
      serie: "Espérance",
      duree: "41 min",
      url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
      est_direct: false,
      date: "30/11/2026"
    }
  ],
  resetRequests: []
};

function normalizeDb(raw) {
  const base = raw && typeof raw === "object" ? raw : {};
  const membres = Array.isArray(base.membres) ? base.membres : [...initialDb.membres];
  const rapports = Array.isArray(base.rapports) ? base.rapports : [...initialDb.rapports];
  const finances = Array.isArray(base.finances) ? base.finances : [...initialDb.finances];
  const medias = Array.isArray(base.medias) ? base.medias : [...initialDb.medias];
  const resetRequests = Array.isArray(base.resetRequests) ? base.resetRequests : [];

  let maxNum = Number(base.nextMemberNum) || 6;
  membres.forEach((m) => {
    const match = String(m.matricule || "").match(/^GV-\d{4}-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n >= maxNum) maxNum = n + 1;
    }
  });

  return {
    nextMemberNum: maxNum,
    membres,
    rapports,
    finances,
    medias,
    resetRequests
  };
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(normalizeDb(db), null, 2), "utf8");
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const fresh = normalizeDb(initialDb);
    saveDb(fresh);
    return fresh;
  }
  try {
    const content = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(content);
    return normalizeDb(parsed);
  } catch (_) {
    const fresh = normalizeDb(initialDb);
    saveDb(fresh);
    return fresh;
  }
}

function formatMatricule(num) {
  return `GV-2026-${String(num).padStart(3, "0")}`;
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk.toString("utf8");
      if (raw.length > 1e6) {
        reject(new Error("Payload trop volumineux"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error("JSON invalide"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(pathname, res) {
  let targetPath = pathname === "/" ? "/index.html" : pathname;
  targetPath = decodeURIComponent(targetPath);

  const safePath = path.normalize(targetPath).replace(/^(\.\.[/\\])+/, "");
  let fullPath = path.join(ROOT_DIR, safePath);

  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Accès interdit");
    return;
  }

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(fullPath, "index.html");
  }

  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Fichier introuvable");
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  res.writeHead(200, { "Content-Type": contentType });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = parsedUrl.pathname;

    // 1. Inscription d'un nouveau membre (en attente de validation)
    if (pathname === "/api/inscription" && req.method === "POST") {
      const body = await readBody(req);
      const nomComplet = (body.nom_complet || "").trim();
      const email = (body.email || "").trim();
      const telephone = (body.telephone || "").trim();
      const motDePasse = (body.mot_de_passe || "").trim();

      if (!nomComplet || !email || !motDePasse) {
        return sendJson(res, 400, {
          error: "Le nom complet, l'adresse e-mail et le mot de passe sont obligatoires."
        });
      }

      const db = loadDb();
      const nextId =
        db.membres.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;

      const nouveauMembre = {
        id: nextId,
        matricule: null,
        nom_complet: nomComplet,
        email,
        telephone,
        role: "membre",
        statut: "en_attente",
        mot_de_passe: motDePasse,
        departements: [],
        notes_culte: ""
      };

      db.membres.push(nouveauMembre);
      saveDb(db);

      return sendJson(res, 201, {
        message: `Demande enregistrée pour ${nomComplet} (${email}). Le Collège Pastoral validera votre compte et vous attribuera un matricule.`,
        membre: {
          id: nouveauMembre.id,
          nom_complet: nouveauMembre.nom_complet,
          email: nouveauMembre.email,
          statut: nouveauMembre.statut
        }
      });
    }

    // 2. Connexion stricte par matricule + mot de passe
    if (pathname === "/api/connexion" && req.method === "POST") {
      const body = await readBody(req);
      const matricule = (body.matricule || "").trim().toUpperCase();
      const motDePasse = body.mot_de_passe || "";

      if (!matricule || !motDePasse) {
        return sendJson(res, 400, {
          error: "Le matricule et le mot de passe sont obligatoires."
        });
      }

      const db = loadDb();
      const membre = db.membres.find(
        (m) => (m.matricule || "").toUpperCase() === matricule
      );

      if (!membre) {
        return sendJson(res, 401, {
          error: "Matricule ou mot de passe incorrect."
        });
      }

      if (membre.statut !== "actif") {
        return sendJson(res, 403, {
          error: "Ce compte est encore en attente de validation par le Collège Pastoral."
        });
      }

      if (membre.mot_de_passe !== motDePasse) {
        return sendJson(res, 401, {
          error: "Matricule ou mot de passe incorrect."
        });
      }

      return sendJson(res, 200, {
        id: membre.id,
        matricule: membre.matricule,
        nom_complet: membre.nom_complet,
        email: membre.email,
        telephone: membre.telephone,
        role: membre.role,
        statut: membre.statut,
        departements: membre.departements || []
      });
    }

    // 3. Mot de passe oublié (demande de réinitialisation)
    if (pathname === "/api/mot-de-passe-oublie" && req.method === "POST") {
      const body = await readBody(req);
      const matricule = (body.matricule || "").trim().toUpperCase();
      const contact = (body.contact || "").trim().toLowerCase();

      if (!matricule || !contact) {
        return sendJson(res, 400, {
          error: "Veuillez indiquer votre matricule ainsi que votre e-mail ou téléphone."
        });
      }

      const db = loadDb();
      const membre = db.membres.find(
        (m) => (m.matricule || "").toUpperCase() === matricule
      );

      if (!membre) {
        return sendJson(res, 404, {
          error: "Aucun compte trouvé avec ce matricule."
        });
      }

      const cleanContact = contact.replace(/\s+/g, "");
      const emailMatch = (membre.email || "").trim().toLowerCase() === contact;
      const phoneMatch =
        (membre.telephone || "").replace(/\s+/g, "").toLowerCase() === cleanContact;

      if (!emailMatch && !phoneMatch) {
        return sendJson(res, 403, {
          error: "L'e-mail ou le téléphone ne correspond pas à ce matricule."
        });
      }

      const alreadyPending = db.resetRequests.find(
        (r) => r.matricule === membre.matricule && r.statut === "en_attente"
      );

      if (!alreadyPending) {
        db.resetRequests.unshift({
          id: Date.now(),
          matricule: membre.matricule,
          nom_complet: membre.nom_complet,
          contact: body.contact.trim(),
          statut: "en_attente",
          date_demande: new Date().toLocaleDateString("fr-FR")
        });
        saveDb(db);
      }

      return sendJson(res, 201, {
        message:
          "Demande transmise au Collège Pastoral. Après vérification, un nouveau mot de passe vous sera attribué."
      });
    }

    // 4. Lire les notes personnelles d'un membre
    const matchMembre = pathname.match(/^\/api\/membre\/([^/]+)$/);
    if (matchMembre && req.method === "GET") {
      const matricule = decodeURIComponent(matchMembre[1]).trim().toUpperCase();
      const db = loadDb();
      const membre = db.membres.find(
        (m) => (m.matricule || "").toUpperCase() === matricule
      );

      if (!membre) {
        return sendJson(res, 404, { error: "Membre introuvable." });
      }

      return sendJson(res, 200, {
        matricule: membre.matricule,
        nom_complet: membre.nom_complet,
        notes_culte: membre.notes_culte || ""
      });
    }

    // 5. Enregistrer les notes personnelles d'un membre
    const matchNotes = pathname.match(/^\/api\/membre\/([^/]+)\/notes$/);
    if (matchNotes && req.method === "POST") {
      const matricule = decodeURIComponent(matchNotes[1]).trim().toUpperCase();
      const body = await readBody(req);
      const db = loadDb();
      const membre = db.membres.find(
        (m) => (m.matricule || "").toUpperCase() === matricule
      );

      if (!membre) {
        return sendJson(res, 404, { error: "Membre introuvable." });
      }

      membre.notes_culte = typeof body.notes_culte === "string" ? body.notes_culte : "";
      saveDb(db);

      return sendJson(res, 200, {
        message: "Notes enregistrées.",
        notes_culte: membre.notes_culte
      });
    }

    // 6. Liste des membres (pour le Collège Pastoral)
    if (pathname === "/api/admin/membres" && req.method === "GET") {
      const db = loadDb();
      const membresSansMdp = db.membres.map(({ mot_de_passe, ...reste }) => reste);
      return sendJson(res, 200, { membres: membresSansMdp });
    }

    // 7. Valider une demande et attribuer un matricule GV-2026-XXX
    if (pathname === "/api/admin/attribuer-matricule" && req.method === "POST") {
      const body = await readBody(req);
      const memberId = Number(body.id);
      const departement = (body.departement || "").trim();

      const db = loadDb();
      const membre = db.membres.find((m) => Number(m.id) === memberId);

      if (!membre) {
        return sendJson(res, 404, { error: "Demande de membre introuvable." });
      }

      if (!membre.matricule) {
        membre.matricule = formatMatricule(db.nextMemberNum++);
      }

      membre.statut = "actif";
      if (!Array.isArray(membre.departements)) {
        membre.departements = [];
      }
      if (departement && !membre.departements.includes(departement)) {
        membre.departements.push(departement);
      }

      saveDb(db);

      return sendJson(res, 200, {
        message: `Compte validé pour ${membre.nom_complet} — Matricule attribué : ${membre.matricule}.`,
        membre: {
          id: membre.id,
          matricule: membre.matricule,
          nom_complet: membre.nom_complet,
          statut: membre.statut,
          departements: membre.departements
        }
      });
    }

    // 8. Demandes de mot de passe oublié en attente (Collège Pastoral)
    if (pathname === "/api/admin/demandes-mdp" && req.method === "GET") {
      const db = loadDb();
      const demandes = db.resetRequests.filter((r) => r.statut === "en_attente");
      return sendJson(res, 200, { demandes });
    }

    // 9. Réinitialiser le mot de passe d'un membre (Collège Pastoral)
    if (pathname === "/api/admin/reinitialiser-mot-de-passe" && req.method === "POST") {
      const body = await readBody(req);
      const matricule = (body.matricule || "").trim().toUpperCase();
      const nouveauMotDePasse = (body.nouveau_mot_de_passe || "").trim();

      if (!matricule || !nouveauMotDePasse) {
        return sendJson(res, 400, {
          error: "Le matricule et le nouveau mot de passe sont obligatoires."
        });
      }

      const db = loadDb();
      const membre = db.membres.find(
        (m) => (m.matricule || "").toUpperCase() === matricule
      );

      if (!membre) {
        return sendJson(res, 404, { error: "Membre introuvable." });
      }

      membre.mot_de_passe = nouveauMotDePasse;
      db.resetRequests.forEach((r) => {
        if (r.matricule === matricule && r.statut === "en_attente") {
          r.statut = "traite";
        }
      });

      saveDb(db);

      return sendJson(res, 200, {
        message: `Nouveau mot de passe défini pour ${membre.nom_complet} (${membre.matricule}).`
      });
    }

    // 10. Rapports : lecture & création
    if (pathname === "/api/rapports" && req.method === "GET") {
      const db = loadDb();
      return sendJson(res, 200, { rapports: db.rapports });
    }

    if (pathname === "/api/rapports" && req.method === "POST") {
      const body = await readBody(req);
      const departement = (body.departement || "").trim();
      const auteurMatricule = (body.auteur_matricule || "").trim().toUpperCase();
      const titre = (body.titre || "").trim();
      const contenu = (body.contenu || "").trim();

      if (!departement || !titre || !contenu) {
        return sendJson(res, 400, {
          error: "Le département, le titre et le contenu du rapport sont obligatoires."
        });
      }

      const db = loadDb();
      const nextId =
        db.rapports.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;

      const nouveauRapport = {
        id: nextId,
        departement,
        auteur_matricule: auteurMatricule || "N/A",
        titre,
        contenu,
        statut: "en_attente"
      };

      db.rapports.unshift(nouveauRapport);
      saveDb(db);

      return sendJson(res, 201, {
        message: "Rapport enregistré.",
        rapport: nouveauRapport
      });
    }

    // 11. Validation persistante d'un rapport
    const matchValiderRapport = pathname.match(/^\/api\/rapports\/(\d+)\/valider$/);
    if (matchValiderRapport && req.method === "PATCH") {
      const rapportId = Number(matchValiderRapport[1]);
      const db = loadDb();
      const rapport = db.rapports.find((r) => Number(r.id) === rapportId);

      if (!rapport) {
        return sendJson(res, 404, { error: "Rapport introuvable." });
      }

      rapport.statut = "valide";
      saveDb(db);

      return sendJson(res, 200, {
        message: "Rapport validé et enregistré.",
        rapport
      });
    }

    // 12. Finances : lecture & création
    if (pathname === "/api/finances" && req.method === "GET") {
      const db = loadDb();
      return sendJson(res, 200, { finances: db.finances });
    }

    if (pathname === "/api/finances" && req.method === "POST") {
      const body = await readBody(req);
      const type = body.type === "sortie" ? "sortie" : "entree";
      const categorie = (body.categorie || "").trim();
      const departement = (body.departement || "Général").trim();
      const montant = Number(body.montant);
      const devise = body.devise === "FC" ? "FC" : "USD";

      if (!categorie || !Number.isFinite(montant) || montant <= 0) {
        return sendJson(res, 400, {
          error: "La catégorie et un montant positif sont obligatoires."
        });
      }

      const db = loadDb();
      const nextId =
        db.finances.reduce((max, f) => Math.max(max, Number(f.id) || 0), 0) + 1;

      const nouvelleOperation = {
        id: nextId,
        date: new Date().toLocaleDateString("fr-FR"),
        type,
        categorie,
        departement,
        montant,
        devise
      };

      db.finances.unshift(nouvelleOperation);
      saveDb(db);

      return sendJson(res, 201, {
        message: "Opération financière enregistrée.",
        finance: nouvelleOperation
      });
    }

    // 13. Médias : lecture (culte en direct & prédications publiées)
    if (pathname === "/api/medias" && req.method === "GET") {
      const db = loadDb();
      return sendJson(res, 200, { medias: db.medias });
    }

    // 14. Médias : publication d'un direct ou d'une prédication
    if (pathname === "/api/medias" && req.method === "POST") {
      const body = await readBody(req);
      const titre = (body.titre || "").trim();
      const predicateur = (body.predicateur || "").trim();
      const serie = (body.serie || "Culte").trim();
      const duree = (body.duree || "Replay").trim();
      const url = (body.url || "").trim();
      const estDirect = Boolean(body.est_direct);

      if (!titre || !predicateur || !url) {
        return sendJson(res, 400, {
          error: "Le titre, le prédicateur et le lien vidéo sont obligatoires."
        });
      }

      const db = loadDb();
      if (estDirect) {
        db.medias.forEach((m) => {
          m.est_direct = false;
        });
      }

      const nextId =
        db.medias.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;

      const nouveauMedia = {
        id: nextId,
        titre,
        predicateur,
        serie,
        duree: estDirect ? "En direct" : duree,
        url,
        est_direct: estDirect,
        date: new Date().toLocaleDateString("fr-FR")
      };

      db.medias.unshift(nouveauMedia);
      saveDb(db);

      return sendJson(res, 201, {
        message: estDirect
          ? "Culte en direct activé sur la vitrine."
          : "Prédication publiée dans la médiathèque.",
        media: nouveauMedia
      });
    }

    // Fichiers statiques (index.html, espace.html, style.css, espace.css, script.js, espace.js)
    return serveStaticFile(pathname, res);
  } catch (err) {
    return sendJson(res, 500, {
      error: err && err.message ? err.message : "Erreur interne du serveur."
    });
  }
});

loadDb();
server.listen(PORT, () => {
  console.log(`Serveur Communauté Grâce & Vie démarré sur http://localhost:${PORT}`);
});