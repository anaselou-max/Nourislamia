// account.js — Comptes NourIslamia et synchronisation Supabase.
// Le compte gratuit sert à poser des questions. Le reste de l'app marche sans compte.
// Si Supabase n'est pas configuré, le bouton « Mon compte » reste caché et les questions restent ouvertes.
// Le téléphone reste la copie de travail ; le compte en est la sauvegarde partagée.
(function () {
  'use strict';

  const SDK = {
    src: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js',
    integrity: 'sha256-TsO36HseQcOxHmL/OloGa7jzXMGKnwbql+A+1YlSt4I='
  };
  const K = { auth: 'nour_auth', owner: 'nour_owner', shadow: 'nour_sync_shadow', lang: 'Nour Islamia_lang' };
  const TB = { settings: 'nour_sync_settings', recents: 'nour_sync_recents', folders: 'nour_sync_folders', items: 'nour_sync_items' };

  // ── TEXTES ────────────────────────────────────────
  const TXT = {
    fr: { need:'Inscris-toi gratuitement pour envoyer ta question. Elle reste écrite dans le champ.', code:'Code reçu par email', verify:'Valider', eCode:'Code incorrect ou expiré. Vérifie-le ou demande un nouvel email.', opt:'Facultatif :', acc:'Mon compte', out:'Non connecté', close:'✕ Fermer', login:'Se connecter', signup:'Créer un compte', email:'Email', pw:'Mot de passe', pw2:'Confirme le mot de passe', pwNew:'Nouveau mot de passe', forgot:'Mot de passe oublié ?', back:'Retour', sendReset:'Recevoir le lien', savePw:'Enregistrer', show:'Afficher le mot de passe',
      intro:'Crée ton compte gratuit pour poser tes questions : 40 par mois. Tu peux aussi y retrouver tes dossiers, tes recherches et tes réglages de prière sur tous tes appareils.',
      consent:'J\'accepte que mes recherches, dossiers et réglages soient enregistrés en ligne dans mon compte. Ils peuvent révéler mes convictions religieuses. Je peux tout supprimer à tout moment.',
      merge:'Les données de ce téléphone seront ajoutées à ton compte.', consentNeed:'Coche la case d\'accord pour continuer.', consentBtn:'Activer la sauvegarde',
      pwShort:'8 caractères minimum.', pwDiff:'Les deux mots de passe sont différents.', checkMail:'Un code vient d\'être envoyé à {e}. Saisis-le ici. Regarde aussi dans les spams.', resetSent:'Si un compte existe pour {e}, un lien vient d\'être envoyé. Regarde aussi dans les spams.', pwSaved:'Mot de passe enregistré.',
      synced:'Sauvegardé', syncing:'Sauvegarde…', syncErr:'Sauvegarde en attente', syncOff:'Sauvegarde désactivée', syncNow:'Sauvegarder maintenant', logout:'Se déconnecter', logoutNote:'La déconnexion retire tes recherches et dossiers de ce téléphone. Ils restent dans ton compte.', logoutLoss:'Des changements ne sont pas encore sauvegardés et seront perdus. Te déconnecter quand même ?',
      del:'Supprimer mon compte', delAsk:'Supprimer définitivement ton compte et toutes ses données, en ligne et sur ce téléphone ? C\'est irréversible.', delDone:'Compte supprimé.', resend:'Renvoyer l\'email', resent:'Email renvoyé.',
      eCred:'Email ou mot de passe incorrect.', eConfirm:'Confirme d\'abord ton email avec le code reçu.', eRate:'Trop de tentatives. Réessaie dans quelques minutes.', eMailRate:'Trop d\'emails envoyés. Réessaie dans une heure.', eWeak:'Mot de passe trop simple. Choisis-en un plus long.', eSame:'Choisis un mot de passe différent de l\'ancien.', eExists:'Un compte existe déjà avec cet email. Connecte-toi ou réinitialise le mot de passe.', eMail:'Adresse email refusée. Vérifie-la.', eNet:'Connexion impossible. Vérifie Internet et réessaie.', eLink:'Ce lien a expiré ou a déjà servi. Demande-en un nouveau.', eOther:'Une erreur est survenue. Réessaie.' },
    en: { need:'Sign up for free to send your question. It stays in the text box.', code:'Code received by email', verify:'Confirm', eCode:'Wrong or expired code. Check it or ask for a new email.', opt:'Optional:', acc:'My account', out:'Not signed in', close:'✕ Close', login:'Sign in', signup:'Create an account', email:'Email', pw:'Password', pw2:'Confirm password', pwNew:'New password', forgot:'Forgot password?', back:'Back', sendReset:'Send me the link', savePw:'Save', show:'Show password',
      intro:'Create your free account to ask your questions: 40 per month. You can also find your folders, searches and prayer settings on all your devices.',
      consent:'I agree that my searches, folders and settings are stored online in my account. They may reveal my religious beliefs. I can delete everything at any time.',
      merge:'The data on this phone will be added to your account.', consentNeed:'Tick the agreement box to continue.', consentBtn:'Turn on backup',
      pwShort:'At least 8 characters.', pwDiff:'The two passwords do not match.', checkMail:'A code has just been sent to {e}. Enter it here. Check your spam folder too.', resetSent:'If an account exists for {e}, a link has just been sent. Check your spam folder too.', pwSaved:'Password saved.',
      synced:'Backed up', syncing:'Backing up…', syncErr:'Backup pending', syncOff:'Backup is off', syncNow:'Back up now', logout:'Sign out', logoutNote:'Signing out removes your searches and folders from this phone. They stay in your account.', logoutLoss:'Some changes are not backed up yet and will be lost. Sign out anyway?',
      del:'Delete my account', delAsk:'Permanently delete your account and all its data, online and on this phone? This cannot be undone.', delDone:'Account deleted.', resend:'Resend the email', resent:'Email sent again.',
      eCred:'Wrong email or password.', eConfirm:'First confirm your email with the code you received.', eRate:'Too many attempts. Try again in a few minutes.', eMailRate:'Too many emails sent. Try again in an hour.', eWeak:'Password too weak. Choose a longer one.', eSame:'Choose a password different from the old one.', eExists:'An account already exists with this email. Sign in or reset the password.', eMail:'Email address rejected. Please check it.', eNet:'Cannot connect. Check your internet and try again.', eLink:'This link has expired or was already used. Request a new one.', eOther:'Something went wrong. Try again.' },
    ar: { need:'سجّل مجانًا لإرسال سؤالك. سيبقى مكتوبًا في الخانة.', code:'الرمز المرسل بالبريد', verify:'تأكيد', eCode:'الرمز غير صحيح أو منتهي الصلاحية. تحقق منه أو اطلب رسالة جديدة.', opt:'اختياري:', acc:'حسابي', out:'غير متصل', close:'✕ إغلاق', login:'تسجيل الدخول', signup:'إنشاء حساب', email:'البريد الإلكتروني', pw:'كلمة المرور', pw2:'تأكيد كلمة المرور', pwNew:'كلمة مرور جديدة', forgot:'نسيت كلمة المرور؟', back:'رجوع', sendReset:'إرسال الرابط', savePw:'حفظ', show:'إظهار كلمة المرور',
      intro:'أنشئ حسابك المجاني لطرح أسئلتك: 40 سؤالًا في الشهر. ويمكنك أيضًا استعادة مجلداتك وعمليات بحثك وإعدادات الصلاة على جميع أجهزتك.',
      consent:'أوافق على حفظ عمليات بحثي ومجلداتي وإعداداتي عبر الإنترنت في حسابي. قد تكشف عن معتقداتي الدينية. يمكنني حذف كل شيء في أي وقت.',
      merge:'ستُضاف بيانات هذا الهاتف إلى حسابك.', consentNeed:'ضع علامة على مربع الموافقة للمتابعة.', consentBtn:'تفعيل الحفظ',
      pwShort:'8 أحرف على الأقل.', pwDiff:'كلمتا المرور غير متطابقتين.', checkMail:'أُرسل رمز إلى {e}. أدخله هنا. تحقق أيضًا من البريد غير المرغوب فيه.', resetSent:'إذا كان هناك حساب لـ {e} فقد أُرسل رابط. تحقق أيضًا من البريد غير المرغوب فيه.', pwSaved:'تم حفظ كلمة المرور.',
      synced:'تم الحفظ', syncing:'جارٍ الحفظ…', syncErr:'الحفظ قيد الانتظار', syncOff:'الحفظ معطّل', syncNow:'احفظ الآن', logout:'تسجيل الخروج', logoutNote:'تسجيل الخروج يزيل عمليات بحثك ومجلداتك من هذا الهاتف. وتبقى في حسابك.', logoutLoss:'بعض التغييرات لم تُحفظ بعد وستُفقد. هل تريد الخروج رغم ذلك؟',
      del:'حذف حسابي', delAsk:'هل تريد حذف حسابك وجميع بياناته نهائيًا، عبر الإنترنت وعلى هذا الهاتف؟ لا يمكن التراجع.', delDone:'تم حذف الحساب.', resend:'إعادة إرسال الرسالة', resent:'أُعيد إرسال الرسالة.',
      eCred:'البريد أو كلمة المرور غير صحيحة.', eConfirm:'أكّد بريدك أولًا بالرمز المرسل إليك.', eRate:'محاولات كثيرة. أعد المحاولة بعد دقائق.', eMailRate:'رسائل كثيرة. أعد المحاولة بعد ساعة.', eWeak:'كلمة المرور ضعيفة. اختر أطول منها.', eSame:'اختر كلمة مرور مختلفة عن القديمة.', eExists:'يوجد حساب بهذا البريد. سجّل الدخول أو أعد تعيين كلمة المرور.', eMail:'البريد مرفوض. تحقق منه.', eNet:'تعذّر الاتصال. تحقق من الإنترنت وأعد المحاولة.', eLink:'انتهت صلاحية الرابط أو استُخدم من قبل. اطلب رابطًا جديدًا.', eOther:'حدث خطأ. أعد المحاولة.' },
    es: { need:'Regístrate gratis para enviar tu pregunta. Sigue escrita en el campo.', code:'Código recibido por correo', verify:'Validar', eCode:'Código incorrecto o caducado. Revísalo o pide un nuevo correo.', opt:'Opcional:', acc:'Mi cuenta', out:'Sin conexión a cuenta', close:'✕ Cerrar', login:'Iniciar sesión', signup:'Crear una cuenta', email:'Correo', pw:'Contraseña', pw2:'Confirma la contraseña', pwNew:'Nueva contraseña', forgot:'¿Olvidaste la contraseña?', back:'Volver', sendReset:'Recibir el enlace', savePw:'Guardar', show:'Mostrar contraseña',
      intro:'Crea tu cuenta gratuita para hacer tus preguntas: 40 al mes. También puedes recuperar tus carpetas, búsquedas y ajustes de oración en todos tus dispositivos.',
      consent:'Acepto que mis búsquedas, carpetas y ajustes se guarden en línea en mi cuenta. Pueden revelar mis convicciones religiosas. Puedo borrarlo todo en cualquier momento.',
      merge:'Los datos de este teléfono se añadirán a tu cuenta.', consentNeed:'Marca la casilla de acuerdo para continuar.', consentBtn:'Activar la copia',
      pwShort:'Mínimo 8 caracteres.', pwDiff:'Las contraseñas no coinciden.', checkMail:'Se ha enviado un código a {e}. Escríbelo aquí. Mira también en spam.', resetSent:'Si existe una cuenta para {e}, se ha enviado un enlace. Mira también en spam.', pwSaved:'Contraseña guardada.',
      synced:'Guardado', syncing:'Guardando…', syncErr:'Copia pendiente', syncOff:'Copia desactivada', syncNow:'Guardar ahora', logout:'Cerrar sesión', logoutNote:'Al cerrar sesión se quitan tus búsquedas y carpetas de este teléfono. Siguen en tu cuenta.', logoutLoss:'Hay cambios sin guardar que se perderán. ¿Cerrar sesión igualmente?',
      del:'Eliminar mi cuenta', delAsk:'¿Eliminar definitivamente tu cuenta y todos sus datos, en línea y en este teléfono? No se puede deshacer.', delDone:'Cuenta eliminada.', resend:'Reenviar el correo', resent:'Correo reenviado.',
      eCred:'Correo o contraseña incorrectos.', eConfirm:'Confirma primero tu correo con el código recibido.', eRate:'Demasiados intentos. Prueba en unos minutos.', eMailRate:'Demasiados correos enviados. Prueba en una hora.', eWeak:'Contraseña muy débil. Elige una más larga.', eSame:'Elige una contraseña distinta de la anterior.', eExists:'Ya existe una cuenta con este correo. Inicia sesión o restablece la contraseña.', eMail:'Correo rechazado. Revísalo.', eNet:'Sin conexión. Revisa Internet e inténtalo de nuevo.', eLink:'El enlace ha caducado o ya se usó. Pide uno nuevo.', eOther:'Ha ocurrido un error. Inténtalo de nuevo.' },
    pt: { need:'Cadastre-se grátis para enviar sua pergunta. Ela continua escrita no campo.', code:'Código recebido por e-mail', verify:'Confirmar', eCode:'Código incorreto ou expirado. Verifique-o ou peça um novo e-mail.', opt:'Opcional:', acc:'Minha conta', out:'Não conectado', close:'✕ Fechar', login:'Entrar', signup:'Criar uma conta', email:'E-mail', pw:'Senha', pw2:'Confirme a senha', pwNew:'Nova senha', forgot:'Esqueceu a senha?', back:'Voltar', sendReset:'Receber o link', savePw:'Salvar', show:'Mostrar senha',
      intro:'Crie sua conta gratuita para fazer suas perguntas: 40 por mês. Você também pode encontrar suas pastas, buscas e ajustes de oração em todos os seus aparelhos.',
      consent:'Aceito que minhas buscas, pastas e ajustes sejam salvos online na minha conta. Eles podem revelar minhas convicções religiosas. Posso apagar tudo a qualquer momento.',
      merge:'Os dados deste telefone serão adicionados à sua conta.', consentNeed:'Marque a caixa de acordo para continuar.', consentBtn:'Ativar o backup',
      pwShort:'Mínimo de 8 caracteres.', pwDiff:'As senhas são diferentes.', checkMail:'Um código foi enviado para {e}. Digite-o aqui. Veja também o spam.', resetSent:'Se existir uma conta para {e}, um link foi enviado. Veja também o spam.', pwSaved:'Senha salva.',
      synced:'Salvo', syncing:'Salvando…', syncErr:'Backup pendente', syncOff:'Backup desativado', syncNow:'Salvar agora', logout:'Sair', logoutNote:'Ao sair, suas buscas e pastas são retiradas deste telefone. Elas continuam na sua conta.', logoutLoss:'Há alterações ainda não salvas que serão perdidas. Sair mesmo assim?',
      del:'Excluir minha conta', delAsk:'Excluir definitivamente sua conta e todos os dados, online e neste telefone? Não é possível desfazer.', delDone:'Conta excluída.', resend:'Reenviar o e-mail', resent:'E-mail reenviado.',
      eCred:'E-mail ou senha incorretos.', eConfirm:'Confirme primeiro seu e-mail com o código recebido.', eRate:'Muitas tentativas. Tente em alguns minutos.', eMailRate:'Muitos e-mails enviados. Tente em uma hora.', eWeak:'Senha muito fraca. Escolha uma mais longa.', eSame:'Escolha uma senha diferente da antiga.', eExists:'Já existe uma conta com este e-mail. Entre ou redefina a senha.', eMail:'E-mail recusado. Verifique-o.', eNet:'Sem conexão. Verifique a internet e tente de novo.', eLink:'Este link expirou ou já foi usado. Peça um novo.', eOther:'Ocorreu um erro. Tente de novo.' }
  };
  const tx = k => (TXT[APP.lang] || TXT.fr)[k] || TXT.fr[k];

  let cfg = null, sb = null, sbLoading = null, user = null;
  let status = '';            // '', 'syncing', 'synced', 'error'
  let view = 'login', pendingEmail = '', note = null, recovery = false;

  // ── STOCKAGE LOCAL ────────────────────────────────
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const consented = () => !!(user && user.user_metadata && user.user_metadata.consent_at);
  // Comparaison qui ignore l'ordre des clés
  const canon = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().map(k => [k, canon(v[k])]) : v);
  const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

  // Retire du téléphone tout ce qui appartient au compte (la langue et les traductions restent)
  function clearLocal() {
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('nour_') && !k.startsWith('nour_trad_') && k !== K.auth) localStorage.removeItem(k);
    });
    STORE.recents = []; STORE.folders = [];
    if (window.oublierAnnulation) oublierAnnulation();
    APP_PRAYER.method = 'MWL'; APP_PRAYER.asr = 'standard'; APP_PRAYER.loc = null;
    renderRecents(); renderFolders();
  }

  // La position n'est envoyée qu'arrondie (environ 1 km)
  function cloudLoc(l) {
    if (!l || typeof l.lat !== 'number' || typeof l.lng !== 'number') return null;
    const lat = +l.lat.toFixed(2), lng = +l.lng.toFixed(2);
    const gps = String(l.name || '').startsWith('📍');
    return { lat, lng, name: gps ? `📍 ${lat}, ${lng}` : String(l.name || '').slice(0, 200), tz: l.tz || null };
  }

  // Le dossier parent n'est cité que s'il existe : un appareil resté sur l'ancienne version,
  // qui ne le connaît pas, ne peut donc pas l'effacer en ligne
  const rangee = (name, parent) => (parent ? { name, parent_id: parent } : { name });

  function snapshot() {
    const s = { settings: {
      lang: localStorage.getItem(K.lang) || 'fr',
      method: localStorage.getItem('nour_pmethod') || 'MWL',
      asr: localStorage.getItem('nour_asr') || 'standard',
      loc: cloudLoc(lsGet('nour_loc', null))
    }, recents: {}, folders: {}, items: {} };
    lsGet('nour_recents', []).forEach(r => { s.recents[r.id] = { q: r.q.slice(0, 20000), t: r.t }; });
    lsGet('nour_folders', []).forEach(f => {
      s.folders[f.id] = rangee(f.name.slice(0, 500), f.parent);
      (f.items || []).forEach(i => { s.items[i.id] = { folder_id: f.id, q: i.q.slice(0, 20000) }; });
    });
    return s;
  }
  const EMPTY = { settings: null, recents: {}, folders: {}, items: {} };
  function shadow() { const x = lsGet(K.shadow, null); return x && user && x.uid === user.id ? x.snap : null; }
  const setShadow = snap => localStorage.setItem(K.shadow, JSON.stringify({ uid: user.id, snap }));

  // ── SYNCHRONISATION ───────────────────────────────
  // On compare le téléphone à la dernière copie commune (« shadow ») : seules les vraies
  // différences partent en ligne, puis on relit l'état du compte.
  const ok = r => { if (r.error) throw r.error; return r.data; };
  const chunks = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

  async function push(local, base) {
    const uid = user.id;
    const diff = kind => ({
      up: Object.keys(local[kind]).filter(id => !same(local[kind][id], base[kind][id])),
      del: Object.keys(base[kind]).filter(id => !(id in local[kind]))
    });
    const d = { folders: diff('folders'), items: diff('items'), recents: diff('recents') };
    const upsert = async (kind, ids, opt) => {
      for (const c of chunks(ids, 200))
        ok(await sb.from(TB[kind]).upsert(c.map(id => Object.assign({ user_id: uid, id }, local[kind][id])), Object.assign({ onConflict: 'user_id,id' }, opt)));
    };
    const remove = async (kind, ids) => {
      for (const c of chunks(ids, 100)) ok(await sb.from(TB[kind]).delete().eq('user_id', uid).in('id', c));
    };
    // Deux envois séparés : dans un envoi mélangé, un parent absent serait enregistré comme vide
    const sous = id => !!local.folders[id].parent_id;
    await upsert('folders', d.folders.up.filter(id => !sous(id)));
    await upsert('folders', d.folders.up.filter(sous));
    // Le dossier d'un élément ajouté a pu être supprimé sur un autre appareil : on s'assure qu'il existe
    const parents = [...new Set(d.items.up.map(id => local.items[id].folder_id))].filter(id => !d.folders.up.includes(id));
    await upsert('folders', parents.filter(id => !sous(id)), { ignoreDuplicates: true });
    await upsert('folders', parents.filter(sous), { ignoreDuplicates: true });
    await upsert('items', d.items.up);
    await upsert('recents', d.recents.up);
    await remove('items', d.items.del);
    await remove('folders', d.folders.del);
    await remove('recents', d.recents.del);
    if (base.settings && !same(local.settings, base.settings))
      ok(await sb.from(TB.settings).upsert(Object.assign({ user_id: uid }, local.settings), { onConflict: 'user_id' }));
  }

  async function readAll(kind) {
    const rows = [];
    for (let from = 0; ; from += 500) {
      const page = ok(await sb.from(TB[kind]).select('*').eq('user_id', user.id).order('id').range(from, from + 499));
      rows.push(...page);
      if (page.length < 500) return rows;
    }
  }

  async function pull(local) {
    const st = ok(await sb.from(TB.settings).select('*').eq('user_id', user.id).maybeSingle());
    if (!st) ok(await sb.from(TB.settings).upsert(Object.assign({ user_id: user.id }, local.settings), { onConflict: 'user_id' }));
    const out = { settings: st ? { lang: st.lang, method: st.method, asr: st.asr, loc: cloudLoc(st.loc) } : local.settings, recents: {}, folders: {}, items: {} };
    (await readAll('folders')).forEach(r => { out.folders[r.id] = rangee(r.name, r.parent_id); });
    (await readAll('items')).forEach(r => { if (out.folders[r.folder_id]) out.items[r.id] = { folder_id: r.folder_id, q: r.q }; });
    (await readAll('recents')).forEach(r => { out.recents[r.id] = { q: r.q, t: Number(r.t) }; });
    return out;
  }

  const stamp = id => Number(String(id).slice(1)) || 0;
  function apply(c) {
    const seen = new Set();
    const recents = Object.keys(c.recents).map(id => ({ id, q: c.recents[id].q, t: c.recents[id].t }))
      .sort((a, b) => b.t - a.t).filter(r => !seen.has(r.q) && seen.add(r.q)).slice(0, 40);
    const byNew = (a, b) => stamp(b.id) - stamp(a.id);
    const folders = Object.keys(c.folders).map(id => ({ id, name: c.folders[id].name, parent: c.folders[id].parent_id || null, items: [] })).sort(byNew);
    const map = {}; folders.forEach(f => { map[f.id] = f; });
    Object.keys(c.items).forEach(id => map[c.items[id].folder_id].items.push({ id, q: c.items[id].q }));
    folders.forEach(f => f.items.sort(byNew));

    const s = c.settings, langBefore = APP.lang;
    localStorage.setItem('nour_recents', JSON.stringify(recents));
    localStorage.setItem('nour_folders', JSON.stringify(folders));
    localStorage.setItem('nour_pmethod', s.method); APP_PRAYER.method = s.method;
    localStorage.setItem('nour_asr', s.asr); APP_PRAYER.asr = s.asr;
    if (!same(s.loc, cloudLoc(lsGet('nour_loc', null)))) {
      APP_PRAYER.loc = s.loc;
      if (s.loc) localStorage.setItem('nour_loc', JSON.stringify(s.loc)); else localStorage.removeItem('nour_loc');
    }
    localStorage.setItem(K.lang, s.lang);
    setShadow(c);
    STORE.recents = recents; STORE.folders = folders;
    renderRecents(); renderFolders();
    if (s.lang !== langBefore) setLang(s.lang);
  }

  let running = null, again = false;
  function sync() {
    if (!sb || !consented()) return Promise.resolve(false);
    if (running) { again = true; return running; }
    setStatus('syncing');
    const job = async () => {
      const uid = user.id;
      for (let i = 0; i < 5; i++) {
        const local = snapshot();
        await push(local, shadow() || EMPTY);
        const cloud = await pull(local);
        if (!consented() || user.id !== uid) return false;         // déconnexion pendant l'envoi
        // Premier passage : on garde la copie envoyée comme base si l'utilisateur a modifié entre-temps
        if (!same(snapshot(), local)) { setShadow(Object.assign({}, local)); continue; }
        apply(cloud);
        return true;
      }
      return false;
    };
    const locked = () => (navigator.locks ? navigator.locks.request('nour-sync', job) : job());
    running = locked()
      .then(done => { setStatus(done ? 'synced' : 'error'); if (done) touch(); return done; })
      .catch(e => { console.warn('[NourIslamia] synchronisation :', e && (e.code || e.message)); setStatus('error'); return false; })
      .finally(() => { running = null; if (again) { again = false; touch(); } });
    return running;
  }
  const dirty = () => !same(snapshot(), shadow());
  let timer = 0;
  function touch() {
    if (!consented()) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (dirty()) sync(); }, 1200);
  }

  // Un autre onglet a modifié les données : on relit pour ne pas écraser son travail
  window.addEventListener('storage', e => {
    if (e.key === 'nour_recents' || e.key === 'nour_folders' || e.key === null) {
      STORE.recents = lsGet('nour_recents', []); STORE.folders = lsGet('nour_folders', []);
      renderRecents(); renderFolders();
    }
  });
  window.addEventListener('online', () => sync());
  let lastSeen = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { if (consented() && dirty()) sync(); }
    else if (Date.now() - lastSeen > 20000) { lastSeen = Date.now(); sync(); }
  });

  // ── CONNEXION ─────────────────────────────────────
  function loadSdk() {
    if (sb) return Promise.resolve(sb);
    if (sbLoading) return sbLoading;
    sbLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SDK.src; s.integrity = SDK.integrity; s.crossOrigin = 'anonymous';
      s.onload = resolve;
      s.onerror = () => { s.remove(); reject(Object.assign(new Error('sdk'), { name: 'AuthRetryableFetchError' })); };
      document.head.appendChild(s);
    }).then(() => {
      sb = window.supabase.createClient(cfg.url, cfg.key, {
        auth: { storageKey: K.auth, flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      // Ne jamais appeler Supabase directement dans ce rappel (risque de blocage) : on sort d'abord
      sb.auth.onAuthStateChange((event, session) => setTimeout(() => onAuth(event, session), 0));
      return sb;
    }).catch(e => { sbLoading = null; throw e; });
    return sbLoading;
  }

  function onAuth(event, session) {
    const before = user && user.id, viewBefore = view;
    user = session ? session.user : null;
    if (recovery && !user) { recovery = false; note = { err: true, t: tx('eLink') }; view = 'login'; open('login'); }
    if (event === 'PASSWORD_RECOVERY') { recovery = true; open('newpw'); }
    if (user && user.id !== before) {
      const owner = localStorage.getItem(K.owner);
      if (owner && owner !== user.id) clearLocal();               // jamais de mélange entre deux comptes
      localStorage.setItem(K.owner, user.id);
      lastSeen = Date.now();
      sync();
    }
    if (!user) setStatus('');
    if (!recovery && (view !== 'mail' || user)) view = user ? 'account' : (view === 'account' ? 'login' : view);
    // Ne redessine que si l'écran change : sinon on effacerait ce que l'utilisateur est en train d'écrire
    if (view !== viewBefore || (user && user.id) !== before) draw(); else drawStatus();
  }

  function message(e) {
    const c = (e && e.code) || '';
    if (/fetch|network|sdk/i.test((e && e.name) + ' ' + (e && e.message)) || (e && e.status === 0)) return tx('eNet');
    return tx({ invalid_credentials: 'eCred', email_not_confirmed: 'eConfirm', over_email_send_rate_limit: 'eMailRate', over_request_rate_limit: 'eRate',
      weak_password: 'eWeak', same_password: 'eSame', user_already_exists: 'eExists', email_exists: 'eExists', email_address_invalid: 'eMail',
      email_address_not_authorized: 'eMail', validation_failed: 'eMail', otp_expired: 'eLink' }[c] || (e && e.status === 429 ? 'eRate' : 'eOther'));
  }
  const home = () => location.origin + '/';

  const DO = {
    async login(f) {
      pendingEmail = f.email.value.trim();
      ok(await sb.auth.signInWithPassword({ email: pendingEmail, password: f.pw.value }));
    },
    async signup(f) {
      if (f.pw.value.length < 8) throw { say: tx('pwShort') };
      if (f.pw.value !== f.pw2.value) throw { say: tx('pwDiff') };
      // La sauvegarde en ligne est un choix : on peut avoir un compte sans elle
      const data = f.consent.checked ? { consent_at: new Date().toISOString() } : {};
      pendingEmail = f.email.value.trim();
      const d = ok(await sb.auth.signUp({ email: pendingEmail, password: f.pw.value,
        options: { emailRedirectTo: home(), data } }));
      if (d.user && d.user.identities && d.user.identities.length === 0) throw { say: tx('eExists') };
      if (!d.session) { view = 'mail'; note = { t: tx('checkMail').replace('{e}', pendingEmail) }; }
    },
    async forgot(f) {
      pendingEmail = f.email.value.trim();
      ok(await sb.auth.resetPasswordForEmail(pendingEmail, { redirectTo: home() }));
      view = 'login'; note = { t: tx('resetSent').replace('{e}', pendingEmail) };
    },
    async newpw(f) {
      if (f.pw.value.length < 8) throw { say: tx('pwShort') };
      if (f.pw.value !== f.pw2.value) throw { say: tx('pwDiff') };
      ok(await sb.auth.updateUser({ password: f.pw.value }));
      recovery = false; view = 'account'; note = { t: tx('pwSaved') };
    },
    async consent(f) {
      if (!f.consent.checked) throw { say: tx('consentNeed') };
      user = ok(await sb.auth.updateUser({ data: { consent_at: new Date().toISOString() } })).user;
      sync();
    },
    async code(f) {
      const token = f.code.value.replace(/\D/g, '');
      if (token.length < 6) throw { say: tx('eCode') };
      const { error } = await sb.auth.verifyOtp({ email: pendingEmail, token, type: 'email' });
      if (error) throw /^(otp_|validation_)/.test(error.code || '') || error.status === 403 ? { say: tx('eCode') } : error;
    },
    async resend() {
      ok(await sb.auth.resend({ type: 'signup', email: pendingEmail, options: { emailRedirectTo: home() } }));
      view = 'mail'; note = { t: tx('resent') };
    },
    async syncnow() { await sync(); },
    async logout() {
      if (consented()) { while (running) await running; if (dirty()) await sync(); }
      if (consented() && dirty() && !confirm(tx('logoutLoss'))) return;
      const keep = !consented();                                   // rien n'est en ligne : on ne retire rien du téléphone
      await sb.auth.signOut({ scope: 'local' }).catch(() => {});
      leave(keep);
    },
    async remove() {
      if (!confirm(tx('delAsk'))) return;
      clearTimeout(timer);
      while (running) await running;
      ok(await sb.rpc('nour_sync_delete_account'));
      await sb.auth.signOut({ scope: 'local' }).catch(() => {});
      sessionStorage.setItem('nour_msg', tx('delDone'));
      leave();
    }
  };
  // Page rechargée : aucune donnée du compte ne reste à l'écran ni en mémoire
  function leave(keepLocal) { user = null; clearTimeout(timer); if (keepLocal) localStorage.removeItem(K.owner); else clearLocal(); localStorage.removeItem(K.auth); location.replace(home()); }

  async function run(name, form, btn) {
    note = null; if (btn) btn.disabled = true;
    try { await loadSdk(); await DO[name](form); }
    catch (e) {
      if (e && !e.say) console.warn('[NourIslamia] compte :', e.code || e.message);
      note = { err: true, t: (e && e.say) || message(e), resend: e && e.code === 'email_not_confirmed' };
      const box = $('accNote');
      if (box && form && form.tagName === 'FORM') { if (btn) btn.disabled = false; drawNote(); return; }   // garde la saisie
    }
    draw();
  }

  // ── ÉCRAN ─────────────────────────────────────────
  const css = document.createElement('style');
  css.textContent = `
.acc-btn{display:flex;align-items:center;gap:10px;width:100%;padding:11px 18px;border:0;border-top:1px solid var(--border);background:none;cursor:pointer;font:600 .84rem 'Inter',sans-serif;color:var(--txt);text-align:start;margin-top:auto;flex-shrink:0}
.acc-btn[hidden]{display:none}.acc-btn:hover{background:var(--green-soft)}
.acc-btn-t{display:flex;flex-direction:column;min-width:0}.acc-btn small{font-weight:500;font-size:.7rem;color:var(--txt2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#accOverlay .modal{max-width:420px;max-height:88vh;max-height:88dvh}
.acc p{font-size:.84rem;line-height:1.6;color:var(--txt2);margin:0 0 14px}
.acc label.f{display:block;font-size:.8rem;font-weight:600;color:var(--txt);margin-bottom:12px}
.acc label.f input{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:12px;font:16px 'Inter',sans-serif;color:var(--txt);background:var(--bg2);border:1.5px solid var(--border2);border-radius:var(--r)}
.acc input:focus-visible,.acc button:focus-visible,.acc-btn:focus-visible{outline:2px solid var(--green-d);outline-offset:2px}
.acc label.c{display:flex;gap:10px;align-items:flex-start;font-size:.8rem;line-height:1.55;color:var(--txt2);margin-bottom:14px;cursor:pointer}
.acc label.c input{width:20px;height:20px;flex-shrink:0;margin:1px 0 0;accent-color:var(--green-d)}
.acc .go{width:100%;min-height:46px;border:0;border-radius:var(--r);background:var(--green-d);color:#fff;font:600 .92rem 'Inter',sans-serif;cursor:pointer}
.acc button:disabled{opacity:.55;cursor:wait}
.acc .lnk{display:block;width:100%;min-height:44px;border:0;background:none;color:var(--green-d);font:600 .84rem 'Inter',sans-serif;cursor:pointer;margin-top:4px}
.acc .lnk.bad{color:#B3261E}
.acc .who{font-weight:600;color:var(--txt);overflow-wrap:anywhere;margin-bottom:4px}
.acc-note{font-size:.82rem;line-height:1.55;border-radius:var(--r);padding:11px 13px;margin-bottom:14px;background:var(--green-pale);color:var(--green-xd)}
.acc-note.err{background:#FDECEA;color:#8C1D18}.acc-note:empty{display:none}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.className = 'overlay'; box.id = 'accOverlay'; box.inert = true;
  box.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="accTitle"><div class="modal-hdr"><span class="modal-title" id="accTitle"></span><button class="modal-close" type="button" data-acc="close"></button></div><div class="acc" id="accBody"></div></div>';
  document.body.appendChild(box);

  const field = (name, label, type, ac, val) => `<label class="f">${label}<input name="${name}" type="${type}" autocomplete="${ac}" required value="${esc(val || '')}"${type === 'email' ? ' inputmode="email" autocapitalize="none" spellcheck="false" dir="ltr"' : ' dir="ltr"'}></label>`;
  const showPw = () => `<label class="c"><input type="checkbox" data-acc="showpw">${tx('show')}</label>`;
  const consentBox = opt => `<label class="c"><input type="checkbox" name="consent"><span>${opt ? tx('opt') + ' ' : ''}${tx('consent')}</span></label>`;
  const hasLocal = () => STORE.recents.length > 0 || STORE.folders.length > 0;
  const mergeNote = () => (hasLocal() && !localStorage.getItem(K.owner) ? `<p>${tx('merge')}</p>` : '');
  const lnk = (act, label, bad) => `<button type="button" class="lnk${bad ? ' bad' : ''}" data-acc="${act}">${label}</button>`;
  const form = (act, inner, label) => `<form data-form="${act}" novalidate>${inner}<button class="go" type="submit">${label}</button></form>`;

  const VIEWS = {
    login: () => `<p>${tx('intro')}</p>${mergeNote()}` + form('login', field('email', tx('email'), 'email', 'username', pendingEmail) + field('pw', tx('pw'), 'password', 'current-password') + showPw(), tx('login')) + lnk('v:forgot', tx('forgot')) + lnk('v:signup', tx('signup')),
    signup: () => `<p>${tx('intro')}</p>${mergeNote()}` + form('signup', field('email', tx('email'), 'email', 'username', pendingEmail) + field('pw', tx('pw'), 'password', 'new-password') + field('pw2', tx('pw2'), 'password', 'new-password') + showPw() + consentBox(true), tx('signup')) + lnk('v:login', tx('login')),
    forgot: () => form('forgot', field('email', tx('email'), 'email', 'username', pendingEmail), tx('sendReset')) + lnk('v:login', tx('back')),
    mail: () => form('code', `<label class="f">${tx('code')}<input name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required dir="ltr"></label>`, tx('verify')) + lnk('resend', tx('resend')) + lnk('v:login', tx('login')),
    newpw: () => form('newpw', field('pw', tx('pwNew'), 'password', 'new-password') + field('pw2', tx('pw2'), 'password', 'new-password') + showPw(), tx('savePw')),
    account: () => `<p class="who">${esc(user.email || '')}</p><p id="accStatus"></p>` +
      (consented() ? `<button type="button" class="go" data-acc="syncnow">${tx('syncNow')}</button>` : `${mergeNote()}` + form('consent', consentBox(), tx('consentBtn'))) +
      lnk('logout', tx('logout')) + (consented() ? `<p>${tx('logoutNote')}</p>` : '') + lnk('remove', tx('del'), true)
  };
  const TITLES = { login: 'login', signup: 'signup', forgot: 'forgot', mail: 'signup', newpw: 'pwNew', account: 'acc' };

  function statusText() {
    if (!user) return tx('out');
    if (!consented()) return tx('syncOff');
    return tx(status === 'synced' ? 'synced' : status === 'error' ? 'syncErr' : 'syncing');
  }
  function setStatus(s) { status = s; drawStatus(); }
  function drawStatus() {
    $('accBtnLabel').textContent = tx('acc');
    $('accBtnState').textContent = user ? `${user.email || ''} · ${statusText()}` : tx('out');
    const e = $('accStatus'); if (e) e.textContent = statusText();
  }
  function drawNote() {
    const n = $('accNote'); if (!n) return;
    n.className = 'acc-note' + (note && note.err ? ' err' : '');
    n.textContent = note ? note.t : '';
    if (note && note.resend) n.insertAdjacentHTML('beforeend', lnk('resend', tx('resend')));
  }
  function draw() {
    drawStatus();
    if (!box.classList.contains('open')) return;
    if (view === 'account' && !user) view = 'login';
    $('accTitle').textContent = tx(TITLES[view]);
    box.querySelector('.modal-close').textContent = tx('close');
    $('accBody').innerHTML = '<div id="accNote" role="status"></div>' + VIEWS[view]();
    drawNote(); drawStatus();
  }
  function open(v) {
    view = recovery ? 'newpw' : v || (user ? 'account' : view === 'mail' ? 'mail' : 'login');
    closeSidebar(); box.inert = false; box.classList.add('open'); draw();
    box.querySelector('.modal-close').focus();
  }
  function close() { box.classList.remove('open'); box.inert = true; note = null; }

  $('accBtn').addEventListener('click', () => { open(); loadSdk().catch(e => { note = { err: true, t: message(e) }; drawNote(); }); });
  box.addEventListener('click', e => {
    if (e.target === box) return close();
    const el = e.target.closest('[data-acc]'); if (!el) return;
    const a = el.dataset.acc;
    if (a === 'close') close();
    else if (a === 'showpw') box.querySelectorAll('input[name^="pw"]').forEach(i => { i.type = el.checked ? 'text' : 'password'; });
    else if (a.startsWith('v:')) {
      const em = box.querySelector('input[name="email"]'); if (em) pendingEmail = em.value.trim();
      view = a.slice(2); note = null; draw();
    } else run(a, null, el);
  });
  box.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, em = f.elements.email;
    if (em && !em.checkValidity()) { note = { err: true, t: tx('eMail') }; return drawNote(); }
    if (f.elements.pw && !f.elements.pw.value) { note = { err: true, t: tx('eCred') }; return drawNote(); }
    run(f.dataset.form, f, f.querySelector('.go'));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });

  // ── DÉMARRAGE ─────────────────────────────────────
  const session = async () => (await sb.auth.getSession()).data.session;
  window.NourAccount = {
    touch: () => { drawStatus(); touch(); },
    // Jeton de connexion, pour que le serveur applique la limite du compte ; null sans compte
    token: async () => { const s = sb && await session(); return s ? s.access_token : null; },
    // Vrai s'il faut d'abord un compte : l'écran d'inscription s'ouvre alors
    async needed() {
      await started;
      if (!cfg || !cfg.enabled) return false;
      if (localStorage.getItem(K.auth)) {
        try { await loadSdk(); } catch (e) { return false; }           // hors ligne : le serveur répondra
        if (await session()) return false;
      }
      if (view !== 'mail') { note = { t: tx('need') }; open('signup'); } else open('mail');
      loadSdk().catch(() => {});
      return true;
    }
  };
  const started = (async function start() {
    const bye = sessionStorage.getItem('nour_msg');
    if (bye) { sessionStorage.removeItem('nour_msg'); toast(bye); }
    const hash = new URLSearchParams(location.hash.slice(1));
    try { cfg = await (await fetch('/api/config', { cache: 'no-store' })).json(); } catch (e) { cfg = null; }
    if (!cfg || !cfg.enabled) { console.warn('[NourIslamia] comptes désactivés :', cfg ? cfg.reason : 'config injoignable'); return; }
    $('accBtn').hidden = false; drawStatus();
    if (hash.get('error_code') || hash.get('error')) {
      history.replaceState(null, '', location.pathname);
      note = { err: true, t: message({ code: 'otp_expired' }) }; open('login');
    }
    if (hash.get('access_token') || localStorage.getItem(K.auth)) {
      if (hash.get('type') === 'recovery') recovery = true;
      try { await loadSdk(); } catch (e) { setStatus('error'); }
    }
  })();
})();
