// Backend simulé dans le navigateur (localStorage) pour la version démo GitHub Pages
(() => {
  const KEY = 'fbf_demo_v1';
  const CLASSES = ['CP1', 'CP2', 'CE1', 'CE2', 'CM1', 'CM2'];
  const nowSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function seed() {
    const t = nowSql();
    return {
      nextId: { user: 3, fiche: 8, order: 3 },
      sessionUserId: null,
      users: [
        { id: 1, name: 'Administrateur', email: 'admin@fichesbf.local', pw: 'admin123', role: 'admin', verified: 1, code: null, code_exp: 0, code_sent: 0 },
        { id: 2, name: 'Enseignant Démo', email: 'demo@exemple.bf', pw: 'demo1234', role: 'teacher', verified: 1, code: null, code_exp: 0, code_sent: 0 }
      ],
      fiches: [
        {
          id: 1, classe: 'CP1', matiere: 'Mathématiques', title: 'Les nombres de 0 à 20', price: 500, version: 1, updated_at: t,
          description: 'Fiche de leçon : lecture, écriture et décomposition des nombres de 0 à 20.',
          content: 'OBJECTIF : Lire, écrire et décomposer les nombres de 0 à 20.\nMATÉRIEL : Cailloux, bâtonnets, ardoises, tableau.\n\n1. Rappel / mise en situation (5 min)\nComptage oral collectif de 0 à 10 puis à rebours.\n\n2. Découverte : Les nombres de 11 à 20 (15 min)\nManipulation avec des paquets de 10 bâtonnets + unités.\n\n3. Exercices d\'application sur ardoise (15 min)\nÉcrire en chiffres et en lettres, compléter les suites.\n\n4. Évaluation et trace écrite (10 min)'
        },
        {
          id: 2, classe: 'CP1', matiere: 'Français', title: 'Le son [a] : lecture et écriture', price: 500, version: 1, updated_at: t,
          description: 'Fiche de lecture : découverte, reconnaissance auditive et tracé de la lettre a.',
          content: 'OBJECTIF : Identifier le son [a] et tracer la lettre « a ».\nMATÉRIEL : Images (ananas, avion, papa), ardoises, cahiers.\n\n1. Éveil auditif (5 min)\nRepérer les mots contenant le son [a].\n\n2. Découverte visuelle (10 min)\nObservation de la lettre « a » en script et en cursive.\n\n3. Tracé dirigé en l\'air puis sur ardoise (15 min)\n\n4. Lecture de syllabes simples (pa, ma, ta, la)'
        },
        {
          id: 3, classe: 'CP2', matiere: 'Français', title: 'La phrase simple et la ponctuation', price: 600, version: 1, updated_at: t,
          description: 'Reconnaître une phrase, placer la majuscule et le point final.',
          content: 'OBJECTIF : Construire et ponctuer correctement une phrase simple.\nMATÉRIEL : Étiquettes-mots, tableau, cahiers.\n\n1. Mise en situation (5 min)\nRemettre en ordre des mots pour obtenir un sens.\n\n2. Règle à retenir (10 min)\nUne phrase commence par une majuscule et se termine par un point.\n\n3. Exercices de remise en ordre et ponctuation (20 min)'
        },
        {
          id: 4, classe: 'CE1', matiere: 'Mathématiques', title: 'L\'addition avec retenue', price: 750, version: 2, updated_at: t,
          description: 'Fiche de calcul posé en colonnes avec retenue et exercices gradués.',
          content: 'OBJECTIF : Poser et effectuer une addition avec retenue à deux ou trois chiffres.\nMATÉRIEL : Tableau de numération (C, D, U), ardoises.\n\n1. Rappel (5 min) : Additions simples sans retenue.\n2. Découverte (15 min) : Échange de 10 unités contre 1 dizaine.\n3. Entraînement gradué (20 min) : 5 opérations posées + 1 petit problème.\n4. Synthèse et trace écrite.'
        },
        {
          id: 5, classe: 'CE2', matiere: 'Français', title: 'Le verbe et son sujet', price: 750, version: 1, updated_at: t,
          description: 'Grammaire : repérer le verbe conjugué et accorder avec le groupe sujet.',
          content: 'OBJECTIF : Identifier le verbe et son sujet dans une phrase simple.\n\n1. Observation de phrases au tableau.\n2. Manipulation : encadrer le verbe par « ne ... pas » et poser la question « Qui est-ce qui ? ».\n3. Exercices d\'accord sujet-verbe.\n4. Trace écrite.'
        },
        {
          id: 6, classe: 'CM1', matiere: 'Éveil scientifique', title: 'Les états de l\'eau', price: 1000, version: 1, updated_at: t,
          description: 'Observation et expériences simples sur les trois états de l\'eau et leurs changements.',
          content: 'OBJECTIF : Distinguer les états liquide, solide et gazeux de l\'eau.\nMATÉRIEL : Glaçons, récipient d\'eau, source de chaleur sécurisée.\n\n1. Questionnement initial.\n2. Expériences d\'observation : fusion et évaporation.\n3. Schéma récapitulatif du cycle de l\'eau.\n4. Évaluation.'
        },
        {
          id: 7, classe: 'CM2', matiere: 'Histoire-Géographie', title: 'Le Burkina Faso : relief et climat', price: 1000, version: 1, updated_at: t,
          description: 'Fiche de géographie avec repères cartographiques et questions de synthèse.',
          content: 'OBJECTIF : Situer les grands ensembles du relief et les zones climatiques du Burkina Faso.\nMATÉRIEL : Carte physique et climatique du Burkina Faso.\n\n1. Rappel sur la situation géographique.\n2. Étude du relief : pénéplaine, falaises de Banfora, mont Tenakourou.\n3. Les zones climatiques : sahélienne, soudano-sahélienne, soudanienne.\n4. Synthèse et carte à compléter.'
        }
      ],
      orders: [
        { id: 1, user_id: 2, fiche_id: 1, method: 'TEST', ref: 'DEMO-001', status: 'paid', tx: 'DEMO-001', amount: 500, created_at: t },
        { id: 2, user_id: 2, fiche_id: 4, method: 'TEST', ref: 'DEMO-002', status: 'paid', tx: 'DEMO-002', amount: 750, created_at: t }
      ],
      downloads: [
        { user_id: 2, fiche_id: 4, version: 1 } // fiche 4 est en v2 -> badge "Mise à jour disponible" pour la démo !
      ]
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const d = seed();
    saveDb(d);
    return d;
  }
  function saveDb(d) {
    localStorage.setItem(KEY, JSON.stringify(d));
  }
  const jsonRes = (data, status = 200) => new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json' }
  });

  window.demoReset = () => {
    localStorage.removeItem(KEY);
    location.reload();
  };

  window.demoDownloadFiche = (id, printMode) => {
    const db = loadDb();
    const u = db.users.find(x => x.id === db.sessionUserId) || null;
    const f = db.fiches.find(x => x.id === Number(id));
    if (!u || !f) return alert('Connexion requise.');
    const isOwned = db.orders.some(o => o.user_id === u.id && o.fiche_id === f.id && o.status === 'paid');
    if (u.role !== 'admin' && !isOwned) return alert('Achat requis.');
    if (u.role !== 'admin') {
      const dl = db.downloads.find(x => x.user_id === u.id && x.fiche_id === f.id);
      if (dl) dl.version = f.version;
      else db.downloads.push({ user_id: u.id, fiche_id: f.id, version: f.version });
      saveDb(db);
    }
    const base = `${f.classe}-${f.title}`.replace(/[^\w\u00C0-\u017F-]+/g, '_');
    const html = `<!doctype html><meta charset="utf-8"><title>${esc(f.title)}</title>
<style>body{font:16px/1.6 Georgia,serif;max-width:760px;margin:2rem auto;padding:0 1rem}h1{margin:0}small{color:#555}pre{white-space:pre-wrap;font:inherit}</style>
<h1>${esc(f.title)}</h1><small>${esc(f.classe)} · ${esc(f.matiere)} · version ${f.version}</small><hr><pre>${esc(f.content)}</pre>${printMode ? '<script>onload=()=>print()<\/script>' : ''}`;
    if (printMode) {
      const w = window.open('', '_blank');
      if (w) { w.document.open(); w.document.write(html); w.document.close(); }
      return;
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${base}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const rawUrl = typeof input === 'string' ? input : input.url;
    const u = new URL(rawUrl, location.href);
    const idx = u.pathname.indexOf('/api/');
    if (idx === -1) return origFetch(input, init);

    const apiPath = u.pathname.slice(idx); // /api/...
    const method = (init.method || 'GET').toUpperCase();
    const db = loadDb();
    const me = db.users.find(x => x.id === db.sessionUserId) || null;
    const owned = (uid, fid) => db.orders.some(o => o.user_id === uid && o.fiche_id === fid && o.status === 'paid');

    let body = {};
    if (init.body instanceof FormData) {
      init.body.forEach((v, k) => { if (!(v instanceof File)) body[k] = v; else body._fileName = v.name; });
    } else if (typeof init.body === 'string' && init.body) {
      try { body = JSON.parse(init.body); } catch {}
    }

    const showDemoCode = (email, code) => {
      const m = document.getElementById('msg');
      if (m) {
        m.textContent = `[DÉMO] Code de vérification pour ${email} : ${code}`;
        m.style.display = 'block';
        setTimeout(() => m.style.display = 'none', 10000);
      }
    };

    // ----- Auth / compte -----
    if (apiPath === '/api/me' && method === 'GET') {
      return jsonRes({
        user: me ? { id: me.id, name: me.name, email: me.email, role: me.role } : null,
        live: false,
        classes: CLASSES,
        support: { email: 'support@mon-guide.demo', phone: '+226 00 00 00 00' }
      });
    }
    if (apiPath === '/api/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find(x => x.email === email);
      if (!user || user.pw !== String(body.password || '')) return jsonRes({ error: 'E-mail ou mot de passe incorrect' }, 401);
      if (!user.verified) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        user.code = code; user.code_exp = Date.now() + 15 * 60e3; user.code_sent = Date.now();
        saveDb(db); showDemoCode(user.email, code);
        return jsonRes({ error: 'Adresse e-mail non vérifiée. Code démo affiché en bas de l\'écran.', needsVerification: true, email: user.email }, 403);
      }
      db.sessionUserId = user.id; saveDb(db);
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/logout' && method === 'POST') {
      db.sessionUserId = null; saveDb(db);
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/register' && method === 'POST') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const pw = String(body.password || '');
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || pw.length < 6) {
        return jsonRes({ error: 'Nom, e-mail valide et mot de passe (6 caractères min.) requis' }, 400);
      }
      let user = db.users.find(x => x.email === email);
      if (user && user.verified) return jsonRes({ error: 'Cet e-mail est déjà utilisé' }, 409);
      const code = String(Math.floor(100000 + Math.random() * 900000));
      if (user) {
        user.name = name; user.pw = pw; user.code = code; user.code_exp = Date.now() + 15 * 60e3; user.code_sent = Date.now();
      } else {
        user = { id: db.nextId.user++, name, email, pw, role: 'teacher', verified: 0, code, code_exp: Date.now() + 15 * 60e3, code_sent: Date.now() };
        db.users.push(user);
      }
      saveDb(db);
      showDemoCode(email, code);
      return jsonRes({ needsVerification: true, email });
    }
    if (apiPath === '/api/verify' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find(x => x.email === email);
      if (!user || !user.code || Date.now() > user.code_exp) return jsonRes({ error: 'Code expiré ou invalide.' }, 400);
      if (String(body.code || '').trim() !== user.code) return jsonRes({ error: 'Code incorrect' }, 400);
      user.verified = 1; user.code = null; db.sessionUserId = user.id; saveDb(db);
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/resend' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find(x => x.email === email);
      if (user && !user.verified) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        user.code = code; user.code_exp = Date.now() + 15 * 60e3; user.code_sent = Date.now();
        saveDb(db); showDemoCode(email, code);
      }
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/forgot' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find(x => x.email === email);
      if (user) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        user.code = code; user.code_exp = Date.now() + 15 * 60e3; user.code_sent = Date.now();
        saveDb(db); showDemoCode(email, code);
      }
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/reset' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find(x => x.email === email);
      if (!user || !user.code || Date.now() > user.code_exp) return jsonRes({ error: 'Code expiré.' }, 400);
      if (String(body.code || '').trim() !== user.code) return jsonRes({ error: 'Code incorrect' }, 400);
      if (String(body.password || '').length < 6) return jsonRes({ error: 'Mot de passe : 6 caractères minimum' }, 400);
      user.pw = body.password; user.verified = 1; user.code = null; db.sessionUserId = user.id; saveDb(db);
      return jsonRes({ ok: true });
    }

    // ----- Catalogue -----
    if (apiPath === '/api/fiches' && method === 'GET') {
      const cl = u.searchParams.get('classe') || '';
      const mat = u.searchParams.get('matiere') || '';
      const q = (u.searchParams.get('q') || '').toLowerCase();
      const rows = db.fiches
        .filter(f => (!cl || f.classe === cl) && (!mat || f.matiere === mat) && (!q || f.title.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)))
        .sort((a, b) => a.classe.localeCompare(b.classe) || a.title.localeCompare(b.title))
        .map(f => ({
          id: f.id, title: f.title, classe: f.classe, matiere: f.matiere, description: f.description,
          price: f.price, version: f.version, updated_at: f.updated_at,
          owned: me ? owned(me.id, f.id) : false,
          pending: me ? db.orders.some(o => o.user_id === me.id && o.fiche_id === f.id && o.status === 'pending') : false
        }));
      return jsonRes(rows);
    }
    if (apiPath === '/api/matieres' && method === 'GET') {
      return jsonRes([...new Set(db.fiches.map(f => f.matiere))].sort());
    }

    if (!me) return jsonRes({ error: 'Connexion requise' }, 401);

    // ----- Paramètres compte -----
    if (apiPath === '/api/account' && method === 'PUT') {
      const n = String(body.name || '').trim().slice(0, 80);
      if (!n) return jsonRes({ error: 'Le nom est obligatoire' }, 400);
      me.name = n; saveDb(db); return jsonRes({ ok: true });
    }
    if (apiPath === '/api/account/password' && method === 'POST') {
      if (me.pw !== String(body.current || '')) return jsonRes({ error: 'Mot de passe actuel incorrect' }, 400);
      if (String(body.next || '').length < 6) return jsonRes({ error: 'Nouveau mot de passe : 6 caractères minimum' }, 400);
      me.pw = body.next; saveDb(db); return jsonRes({ ok: true });
    }
    if (apiPath === '/api/account' && method === 'DELETE') {
      if (me.role === 'admin') return jsonRes({ error: 'Le compte administrateur ne peut pas être supprimé' }, 403);
      if (me.pw !== String(body.password || '')) return jsonRes({ error: 'Mot de passe incorrect' }, 400);
      db.downloads = db.downloads.filter(d => d.user_id !== me.id);
      db.users = db.users.filter(x => x.id !== me.id);
      db.sessionUserId = null; saveDb(db);
      return jsonRes({ ok: true });
    }

    // ----- Commandes / Bibliothèque -----
    if (apiPath === '/api/orders' && method === 'POST') {
      const f = db.fiches.find(x => x.id === Number(body.fiche_id));
      if (!f) return jsonRes({ error: 'Fiche introuvable' }, 404);
      if (owned(me.id, f.id)) return jsonRes({ error: 'Vous possédez déjà cette fiche' }, 409);
      const tx = 'DEMO-' + Date.now().toString(36).toUpperCase();
      db.orders.push({ id: db.nextId.order++, user_id: me.id, fiche_id: f.id, method: 'TEST', ref: tx, status: 'paid', tx, amount: f.price, created_at: nowSql() });
      saveDb(db);
      return jsonRes({ status: 'paid' });
    }
    if (apiPath === '/api/orders/check' && method === 'POST') return jsonRes({ ok: true });
    if (apiPath === '/api/library' && method === 'GET') {
      const lib = db.fiches
        .filter(f => owned(me.id, f.id))
        .sort((a, b) => a.classe.localeCompare(b.classe) || a.title.localeCompare(b.title))
        .map(f => {
          const dl = db.downloads.find(d => d.user_id === me.id && d.fiche_id === f.id);
          return { id: f.id, title: f.title, classe: f.classe, matiere: f.matiere, description: f.description, version: f.version, updated_at: f.updated_at, got: dl ? dl.version : null };
        });
      return jsonRes(lib);
    }
    if (apiPath === '/api/orders/mine' && method === 'GET') {
      const rows = db.orders
        .filter(o => o.user_id === me.id)
        .sort((a, b) => b.id - a.id)
        .map(o => {
          const f = db.fiches.find(x => x.id === o.fiche_id);
          return { id: o.id, status: o.status, method: o.method, amount: o.amount, created_at: o.created_at, title: f ? f.title : 'Fiche supprimée', classe: f ? f.classe : '' };
        });
      return jsonRes(rows);
    }

    // ----- Admin -----
    if (me.role !== 'admin') return jsonRes({ error: 'Accès réservé à l\'administrateur' }, 403);

    if (apiPath === '/api/admin/fiches' && method === 'GET') {
      return jsonRes([...db.fiches].sort((a, b) => a.classe.localeCompare(b.classe) || a.title.localeCompare(b.title)));
    }
    if (apiPath === '/api/admin/fiches' && method === 'POST') {
      if (!body.title || !body.matiere) return jsonRes({ error: 'Titre et matière requis' }, 400);
      const nf = {
        id: db.nextId.fiche++,
        title: String(body.title),
        classe: CLASSES.includes(body.classe) ? body.classe : 'CP1',
        matiere: String(body.matiere),
        description: String(body.description || ''),
        price: Math.max(100, Math.round((parseInt(body.price, 10) || 0) / 5) * 5),
        content: String(body.content || ''),
        version: 1,
        updated_at: nowSql()
      };
      db.fiches.push(nf); saveDb(db);
      return jsonRes({ id: nf.id });
    }
    const fMatch = /^\/api\/admin\/fiches\/(\d+)$/.exec(apiPath);
    if (fMatch && method === 'PUT') {
      const f = db.fiches.find(x => x.id === Number(fMatch[1]));
      if (!f) return jsonRes({ error: 'Fiche introuvable' }, 404);
      const newContent = String(body.content || '');
      const changed = Boolean(body._fileName) || newContent !== f.content;
      f.title = String(body.title || f.title);
      f.classe = CLASSES.includes(body.classe) ? body.classe : 'CP1';
      f.matiere = String(body.matiere || f.matiere);
      f.description = String(body.description || '');
      f.price = Math.max(100, Math.round((parseInt(body.price, 10) || 0) / 5) * 5);
      f.content = newContent;
      if (changed) f.version += 1;
      f.updated_at = nowSql();
      saveDb(db);
      return jsonRes({ ok: true });
    }
    if (fMatch && method === 'DELETE') {
      db.fiches = db.fiches.filter(x => x.id !== Number(fMatch[1]));
      saveDb(db);
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/admin/orders' && method === 'GET') {
      const rows = [...db.orders].sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1) || b.id - a.id).map(o => {
        const usr = db.users.find(x => x.id === o.user_id);
        const f = db.fiches.find(x => x.id === o.fiche_id);
        return {
          id: o.id, method: o.method, ref: o.ref, status: o.status, created_at: o.created_at,
          name: usr ? usr.name : 'Compte supprimé', email: usr ? usr.email : '',
          title: f ? f.title : 'Fiche supprimée', classe: f ? f.classe : '', price: o.amount
        };
      });
      return jsonRes(rows);
    }
    const oMatch = /^\/api\/admin\/orders\/(\d+)\/validate$/.exec(apiPath);
    if (oMatch && method === 'POST') {
      const o = db.orders.find(x => x.id === Number(oMatch[1]));
      if (o) o.status = 'paid';
      saveDb(db);
      return jsonRes({ ok: true });
    }
    if (apiPath === '/api/admin/users' && method === 'GET') {
      const rows = db.users
        .filter(x => x.role === 'teacher' && x.verified)
        .sort((a, b) => b.id - a.id)
        .map(x => ({ id: x.id, name: x.name, email: x.email, achats: db.orders.filter(o => o.user_id === x.id && o.status === 'paid').length }));
      return jsonRes(rows);
    }
    if (apiPath === '/api/admin/grant' && method === 'POST') {
      const usr = db.users.find(x => x.id === Number(body.user_id) && x.role === 'teacher');
      const f = db.fiches.find(x => x.id === Number(body.fiche_id));
      if (!usr || !f) return jsonRes({ error: 'Client ou fiche introuvable' }, 404);
      if (owned(usr.id, f.id)) return jsonRes({ error: 'Ce client possède déjà cette fiche' }, 409);
      db.orders.push({ id: db.nextId.order++, user_id: usr.id, fiche_id: f.id, method: 'OFFERT', ref: '', status: 'paid', tx: null, amount: 0, created_at: nowSql() });
      saveDb(db);
      return jsonRes({ ok: true });
    }
    const uMatch = /^\/api\/admin\/users\/(\d+)$/.exec(apiPath);
    if (uMatch && method === 'DELETE') {
      const uid = Number(uMatch[1]);
      db.downloads = db.downloads.filter(d => d.user_id !== uid);
      db.users = db.users.filter(x => !(x.id === uid && x.role === 'teacher'));
      saveDb(db);
      return jsonRes({ ok: true });
    }

    return jsonRes({ error: 'Route non gérée en mode démo' }, 404);
  };
})();
