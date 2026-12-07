const $ = (s) => document.querySelector(s);
let me = null, cfg = {}, classe = '', buying = null, register = false, step = 'form', pendingEmail = '', tab = 'home', libData = [], libClasse = '', libQ = '';
const api = async (url, opt = {}) => {
  if (opt.body && !(opt.body instanceof FormData)) { opt.headers = { 'Content-Type': 'application/json' }; opt.body = JSON.stringify(opt.body); }
  const r = await fetch(url, opt), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Erreur'), d); return d;
};
const toast = (t) => { const m = $('#msg'); m.textContent = t; m.style.display = 'block'; setTimeout(() => m.style.display = 'none', 4000); };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fcfa = (n) => (n || 0).toLocaleString('fr-FR') + ' FCFA';
const fdate = (d) => new Date(String(d).replace(' ', 'T') + 'Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const dl = '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>';
const pr = '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/></svg>';
const STATUS = { paid: 'Payé', pending: 'En attente', failed: 'Échoué' };

/* ---------- Navigation ---------- */
const show = (id) => { $('#cat').classList.toggle('hidden', id !== 'cat'); $('#space').classList.toggle('hidden', id !== 'space'); };
function route() {
  const m = /^#\/espace(?:\/(\w+))?/.exec(location.hash);
  if (m && !me) { show('cat'); load(); return openAuth(false); }
  if (m) { tab = m[1] || 'home'; show('space'); scrollTo(0, 0); return renderSpace(); }
  show('cat'); load();
}
addEventListener('hashchange', route);
const go = (h) => location.hash === h ? route() : (location.hash = h);

async function init() {
  cfg = await api('/api/me'); me = cfg.user;
  $('#chips').innerHTML = ['', ...cfg.classes].map(c => `<button class="chip" aria-pressed="${c === classe}" data-c="${c}">${c || 'Toutes'}</button>`).join('');
  const ms = await api('/api/matieres'); $('#mat').innerHTML = '<option value="">Toutes les matières</option>' + ms.map(m => `<option>${esc(m)}</option>`).join('');
  $('#nav-auth').textContent = me ? 'Déconnexion' : 'Connexion';
  $('#nav-space').classList.toggle('hidden', !me); $('#nav-admin').classList.toggle('hidden', me?.role !== 'admin');
  const p = new URLSearchParams(location.search).get('paiement');
  if (p) { history.replaceState({}, '', p === 'ok' && me ? '#/espace/lib' : './'); toast(p === 'ok' ? 'Paiement confirmé ! Votre fiche est dans « Mes fiches ».' : 'Paiement en cours de vérification. Voir « Mes achats » dans un instant.'); }
  route();
}

/* ---------- Catalogue ---------- */
async function load() {
  const p = new URLSearchParams({ classe, matiere: $('#mat').value, q: $('#q').value });
  const rows = await api('/api/fiches?' + p);
  $('#list').innerHTML = rows.map(f => `<article class="card"><span class="badge" data-k="${f.classe}">${f.classe} · ${esc(f.matiere)}</span><h3>${esc(f.title)}</h3><p>${esc(f.description)}</p>
   <div class="row"><span class="price">${fcfa(f.price)}</span><span style="margin-left:auto">${
    f.owned ? '<a class="btn ghost" href="#/espace/lib">Dans ma bibliothèque</a>' : f.pending ? '<button class="ghost" data-chk>Vérifier mon paiement</button>' : `<button data-buy="${f.id}" data-t="${esc(f.title)}" data-p="${f.price}">Acheter</button>`}</span></div></article>`).join('') || '<div class="empty"><h3>Aucune fiche disponible pour le moment</h3><p>Revenez bientôt : de nouvelles fiches arrivent.</p></div>';
}
$('#chips').onclick = (e) => { const c = e.target.closest('[data-c]'); if (!c) return; classe = c.dataset.c; document.querySelectorAll('#chips .chip').forEach(b => b.setAttribute('aria-pressed', b === c)); load(); };
$('#q').oninput = load; $('#mat').onchange = load;
$('#nav-cat').onclick = () => go('#catalogue');
$('#nav-space').onclick = () => go('#/espace');
$('#list').onclick = (e) => {
  const b = e.target.closest('[data-buy]'); if (!b) return;
  if (!me) return openAuth(false);
  buying = b.dataset.buy; $('#b-info').textContent = `${b.dataset.t} — ${fcfa(+b.dataset.p)}`; $('#b-err').textContent = ''; $('#d-buy').showModal();
};
$('#f-buy').onsubmit = async (e) => {
  e.preventDefault(); $('#b-go').disabled = true;
  try {
    const r = await api('/api/orders', { method: 'POST', body: { fiche_id: +buying } });
    if (r.payment_url) return (location.href = r.payment_url);
    $('#d-buy').close(); toast('Achat réussi (mode démo).'); go('#/espace/lib');
  } catch (er) { $('#b-err').textContent = er.message; } finally { $('#b-go').disabled = false; }
};

/* ---------- Espace client ---------- */
const TABS = { home: 'Accueil', lib: 'Mes fiches', orders: 'Mes achats', set: 'Paramètres', help: 'Aide' };
const actions = (id) => `<span class="row"><button type="button" class="ok" data-dl="${id}">${dl}Télécharger</button><button type="button" class="ghost" data-dl="${id}" data-print="1">${pr}Imprimer</button></span>`;
const libCard = (f) => `<article class="card"><span class="badge" data-k="${f.classe}">${f.classe} · ${esc(f.matiere)}</span>${f.got == null ? '<span class="tag new">Nouveau</span>' : f.version > f.got ? '<span class="tag upd">Mise à jour disponible</span>' : ''}<h3>${esc(f.title)}</h3><p>Version ${f.version} · mise à jour le ${fdate(f.updated_at)}</p>${actions(f.id)}</article>`;
const empty = (t, p, cta = true) => `<div class="empty"><h3>${t}</h3><p>${p}</p>${cta ? '<a class="btn cta" href="#catalogue">Parcourir le catalogue</a>' : ''}</div>`;
const libGrid = () => { const q = libQ.toLowerCase(), rows = libData.filter(f => (!libClasse || f.classe === libClasse) && (!q || (f.title + ' ' + f.matiere).toLowerCase().includes(q))); return rows.map(libCard).join('') || '<p>Aucune fiche ne correspond.</p>'; };

const VIEWS = {
  async home() {
    const [lib, ord] = await Promise.all([api('/api/library'), api('/api/orders/mine')]);
    const todo = lib.filter(f => f.got == null || f.version > f.got).length, pend = ord.filter(o => o.status === 'pending').length;
    return `<h1>Bonjour ${esc(me.name.split(' ')[0])}</h1><p class="lead">Bienvenue dans votre espace : vos fiches, vos achats et vos réglages au même endroit.</p>
     <div class="stats"><div class="stat"><b>${lib.length}</b>fiche${lib.length > 1 ? 's' : ''} dans ma bibliothèque</div><div class="stat"><b>${todo}</b>nouveauté${todo > 1 ? 's' : ''} ou mise${todo > 1 ? 's' : ''} à jour</div><div class="stat"><b>${pend}</b>paiement${pend > 1 ? 's' : ''} en attente</div></div>
     <div class="row" style="margin:1.2rem 0"><a class="btn cta" href="#catalogue">Parcourir le catalogue</a><a class="btn ghost" href="#/espace/lib">Voir toutes mes fiches</a></div>
     ${lib.length ? `<h2>Mes fiches</h2><div class="grid">${lib.slice(0, 3).map(libCard).join('')}</div>` : empty('Votre bibliothèque est vide', 'Choisissez votre classe dans le catalogue et achetez votre première fiche : elle apparaîtrtra ici.')}`;
  },
  async lib() {
    libData = await api('/api/library');
    if (!libData.length) return `<h1>Mes fiches</h1>` + empty('Aucune fiche pour le moment', 'Les fiches que vous achetez apparaissent ici, prêtes à télécharger et à imprimer.');
    const ks = [...new Set(libData.map(f => f.classe))];
    return `<h1>Mes fiches</h1><p class="lead">Téléchargez ou imprimez vos fiches quand vous voulez. Les mises à jour sont gratuites.</p>
     <div class="chips" id="lchips">${['', ...ks].map(c => `<button class="chip" data-lc="${c}" aria-pressed="${c === libClasse}">${c || 'Toutes'}</button>`).join('')}</div>
     <input id="lq" type="search" placeholder="Rechercher dans mes fiches…" aria-label="Rechercher dans mes fiches" value="${esc(libQ)}" style="max-width:420px;margin-bottom:1rem"><div class="grid" id="libgrid">${libGrid()}</div>`;
  },
  async orders() {
    const o = await api('/api/orders/mine');
    if (!o.length) return `<h1>Mes achats</h1>` + empty('Aucun achat pour le moment', 'Vos paiements et leur statut apparaîtront ici.');
    return `<h1>Mes achats</h1><div class="scroll"><table><thead><tr><th>Date</th><th>Fiche</th><th>Montant</th><th>Statut</th></tr></thead><tbody>${o.map(x => `<tr><td>${fdate(x.created_at)}</td><td>${x.classe ? x.classe + ' · ' : ''}${esc(x.title)}</td><td>${x.method === 'OFFERT' ? 'Offerte' : fcfa(x.amount)}</td><td><span class="tag ${x.status}">${STATUS[x.status] || x.status}</span></td></tr>`).join('')}</tbody></table></div>
     ${o.some(x => x.status === 'pending') ? '<p><button data-chk>Vérifier mes paiements en attente</button></p>' : ''}`;
  },
  async set() {
    return `<h1>Paramètres</h1>
     <form class="panel" id="f-prof"><h2>Mon profil</h2><label for="s-name">Nom complet</label><input id="s-name" value="${esc(me.name)}" autocomplete="name"><label for="s-mail">E-mail</label><input id="s-mail" value="${esc(me.email)}" disabled><p class="err" role="alert"></p><button>Enregistrer</button></form>
     <form class="panel" id="f-pw"><h2>Changer mon mot de passe</h2><label for="p-cur">Mot de passe actuel</label><input id="p-cur" type="password" autocomplete="current-password"><label for="p-new">Nouveau mot de passe (6 caractères min.)</label><input id="p-new" type="password" autocomplete="new-password"><p class="err" role="alert"></p><button>Modifier le mot de passe</button></form>
     <div class="row"><button class="ghost" data-logout>Me déconnecter</button></div>
     <form class="panel zone" id="f-del"><h2>Supprimer mon compte</h2><p>Votre compte et l'accès à vos fiches seront supprimés définitivement.</p><label for="d-pw">Mot de passe</label><input id="d-pw" type="password" autocomplete="current-password"><p class="err" role="alert"></p><button class="danger">Supprimer mon compte</button></form>`;
  },
  async help() {
    const s = cfg.support || {};
    return `<h1>Aide</h1><div class="faq">
     <details><summary>Comment acheter une fiche ?</summary><p>Dans le catalogue, choisissez votre classe, cliquez sur « Acheter », puis validez le paiement simulé (en production : Orange Money ou Moov Money via CinetPay). La fiche apparaît ensuite dans « Mes fiches ».</p></details>
     <details><summary>J'ai payé mais je ne vois pas ma fiche</summary><p>Ouvrez « Mes achats » et cliquez sur « Vérifier mes paiements en attente ». Si rien ne change, contactez-nous avec la référence de votre paiement.</p></details>
     <details><summary>Comment imprimer une fiche ?</summary><p>Dans « Mes fiches », cliquez sur « Imprimer », ou téléchargez le fichier puis imprimez-le depuis votre ordinateur.</p></details>
     <details><summary>Que veut dire « Mise à jour disponible » ?</summary><p>La fiche a été mise à jour (programme, corrections). Retéléchargez-la gratuitement : vous gardez la dernière version.</p></details>
     <details><summary>J'ai oublié mon mot de passe</summary><p>Sur la fenêtre de connexion, cliquez sur « Mot de passe oublié ? » : un code s'affiche à l'écran en mode démo (par e-mail en production).</p></details></div>
     ${s.email || s.phone ? `<div class="panel"><h2>Nous contacter</h2>${s.phone ? `<p>WhatsApp / téléphone : <a href="https://wa.me/${s.phone.replace(/\D/g, '')}">${esc(s.phone)}</a></p>` : ''}${s.email ? `<p>E-mail : <a href="mailto:${esc(s.email)}">${esc(s.email)}</a></p>` : ''}</div>` : ''}`;
  }
};
async function renderSpace() {
  if (!TABS[tab]) tab = 'home';
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<a href="#/espace${k === 'home' ? '' : '/' + k}" ${k === tab ? 'aria-current="page"' : ''}>${v}</a>`).join('');
  $('#pane').innerHTML = '<p class="lead">Chargement…</p>';
  try { $('#pane').innerHTML = await VIEWS[tab](); } catch (e) { $('#pane').innerHTML = `<p role="alert">${esc(e.message)}</p>`; }
}
const logout = async () => { await api('/api/logout', { method: 'POST' }); location.href = './'; };
$('#nav-auth').onclick = () => me ? logout() : openAuth(false);

document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-logout]')) return logout();
  if (e.target.closest('[data-chk]')) { await api('/api/orders/check', { method: 'POST' }); toast('Paiement vérifié'); return route(); }
  const dlBtn = e.target.closest('[data-dl]');
  if (dlBtn) {
    window.demoDownloadFiche(dlBtn.dataset.dl, !!dlBtn.dataset.print);
    if (tab === 'lib' || tab === 'home') renderSpace();
    return;
  }
  const lc = e.target.closest('[data-lc]'); if (lc) { libClasse = lc.dataset.lc; document.querySelectorAll('#lchips .chip').forEach(b => b.setAttribute('aria-pressed', b === lc)); $('#libgrid').innerHTML = libGrid(); }
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
});
document.addEventListener('input', (e) => { if (e.target.id === 'lq') { libQ = e.target.value; $('#libgrid').innerHTML = libGrid(); } });
document.addEventListener('submit', async (e) => {
  const f = e.target, err = (m) => f.querySelector('.err').textContent = m;
  const ok = async (url, method, body, msg, after) => { e.preventDefault(); err(''); try { await api(url, { method, body }); toast(msg); after?.(); } catch (er) { err(er.message); } };
  if (f.id === 'f-prof') { await ok('/api/account', 'PUT', { name: $('#s-name').value }, 'Profil enregistré', async () => { me.name = $('#s-name').value.trim(); }); }
  if (f.id === 'f-pw') { await ok('/api/account/password', 'POST', { current: $('#p-cur').value, next: $('#p-new').value }, 'Mot de passe modifié', () => f.reset()); }
  if (f.id === 'f-del') { e.preventDefault(); if (confirm('Supprimer définitivement votre compte ?')) await ok('/api/account', 'DELETE', { password: $('#d-pw').value }, 'Compte supprimé', () => setTimeout(() => location.href = './', 800)); }
});

/* ---------- Connexion / inscription / code e-mail / mot de passe oublié ---------- */
function openAuth(reg) {
  register = reg; step = 'form'; $('#auth-t').textContent = reg ? 'Créer un compte' : 'Connexion'; $('#f-name').classList.toggle('hidden', !reg);
  $('#f-creds').classList.remove('hidden'); $('#f-code').classList.add('hidden'); $('#f-newpw').classList.add('hidden'); $('#a-sw').classList.remove('hidden'); $('#a-forgot').classList.toggle('hidden', reg);
  $('#a-sw').textContent = reg ? 'J\'ai un compte' : 'Créer un compte'; $('#a-err').textContent = ''; $('#d-auth').showModal();
}
function askCode(email, note, reset) {
  step = reset ? 'reset' : 'code'; pendingEmail = email; $('#auth-t').textContent = reset ? 'Nouveau mot de passe' : 'Vérifiez votre e-mail';
  $('#code-info').textContent = note || `Un code à 6 chiffres (affiché en bas de l'écran en mode démo) a été généré pour ${email}.`;
  $('#f-creds').classList.add('hidden'); $('#a-sw').classList.add('hidden'); $('#a-forgot').classList.add('hidden'); $('#f-code').classList.remove('hidden'); $('#f-newpw').classList.toggle('hidden', !reset); $('#a-code').focus();
}
$('#a-sw').onclick = () => openAuth(!register);
$('#a-forgot').onclick = async () => {
  const email = $('#a-email').value.trim(); if (!email) return ($('#a-err').textContent = 'Saisissez d\'abord votre e-mail ci-dessus.');
  try { await api('/api/forgot', { method: 'POST', body: { email } }); askCode(email, `Si un compte existe pour ${email}, un code à 6 chiffres s'affiche en bas de l'écran (mode démo).`, true); } catch (er) { $('#a-err').textContent = er.message; }
};
$('#a-resend').onclick = async () => { try { await api(step === 'reset' ? '/api/forgot' : '/api/resend', { method: 'POST', body: { email: pendingEmail } }); $('#a-err').textContent = ''; } catch (er) { $('#a-err').textContent = er.message; } };
$('#f-auth').onsubmit = async (e) => {
  e.preventDefault(); $('#a-err').textContent = '';
  try {
    if (step === 'code') { await api('/api/verify', { method: 'POST', body: { email: pendingEmail, code: $('#a-code').value } }); $('#d-auth').close(); await init(); toast('Compte vérifié, bienvenue !'); return go('#/espace'); }
    if (step === 'reset') { await api('/api/reset', { method: 'POST', body: { email: pendingEmail, code: $('#a-code').value, password: $('#a-newpw').value } }); $('#d-auth').close(); await init(); toast('Mot de passe modifié, vous êtes connecté.'); return go('#/espace'); }
    const r = await api(register ? '/api/register' : '/api/login', { method: 'POST', body: { name: $('#a-name').value, email: $('#a-email').value, password: $('#a-pw').value } });
    if (r.needsVerification) return askCode(r.email);
    $('#d-auth').close(); await init(); if (me && !location.hash.startsWith('#/espace')) go('#/espace');
  } catch (er) { if (er.needsVerification) askCode(er.email, er.message); else $('#a-err').textContent = er.message; }
};
init();
