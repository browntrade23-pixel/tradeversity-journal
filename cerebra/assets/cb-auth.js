/* Cerebra by TDV: shared helpers for the account pages (login, sign up, reset, account, contact).
   Cloudflare Turnstile bot check, clear error messages (EN/FR/AR), and the "accounts opening soon" state
   while Cerebra's own Supabase project isn't connected yet (assets/cb-config.js). */
(function () {
  var M = {
    en: { soon: "Cerebra accounts open very soon. Meanwhile, you can request early access or contact the TRADEVERSITY support team.", cap: "The security check couldn't load. Reload the page and try again.",
      wait: "For your safety, wait a moment before trying again.", creds: "Wrong email or password.", unconf: "Your email isn't confirmed yet: we sent you a new code.", exists: "This email already has an account. Log in instead, or use Forgot password.",
      weak: "Password too weak: use at least 8 characters with letters and numbers.", mail: "Enter a valid email address.", net: "Couldn't connect. Check your internet and try again.", code: "Wrong code. Check the digits and try again.",
      expired: "This code has expired. Ask for a new one.", gen: "Something went wrong. Try again in a moment." },
    fr: { soon: "Les comptes Cerebra ouvrent très bientôt. En attendant, vous pouvez demander l'accès anticipé ou contacter l'équipe support TRADEVERSITY.", cap: "La vérification de sécurité n'a pas pu se charger. Rechargez la page et réessayez.",
      wait: "Pour votre sécurité, patientez un instant avant de réessayer.", creds: "E-mail ou mot de passe incorrect.", unconf: "Votre e-mail n'est pas encore confirmé : nous vous avons envoyé un nouveau code.", exists: "Cet e-mail a déjà un compte. Connectez-vous, ou utilisez Mot de passe oublié.",
      weak: "Mot de passe trop faible : au moins 8 caractères avec des lettres et des chiffres.", mail: "Entrez une adresse e-mail valide.", net: "Connexion impossible. Vérifiez votre internet et réessayez.", code: "Code incorrect. Vérifiez les chiffres et réessayez.",
      expired: "Ce code a expiré. Demandez-en un nouveau.", gen: "Une erreur s'est produite. Réessayez dans un instant." },
    ar: { soon: "حسابات Cerebra تفتح قريباً جداً. في الأثناء يمكنك طلب الوصول المبكر أو التواصل مع فريق دعم TRADEVERSITY.", cap: "تعذّر تحميل فحص الأمان. أعد تحميل الصفحة وحاول مجدداً.",
      wait: "لأمانك، انتظر قليلاً قبل المحاولة مجدداً.", creds: "البريد أو كلمة المرور غير صحيحة.", unconf: "بريدك غير مؤكَّد بعد: أرسلنا لك رمزاً جديداً.", exists: "هذا البريد لديه حساب. سجّل الدخول، أو استعمل نسيت كلمة المرور.",
      weak: "كلمة المرور ضعيفة: 8 أحرف على الأقل مع حروف وأرقام.", mail: "أدخل بريداً إلكترونياً صحيحاً.", net: "تعذّر الاتصال. تحقق من الإنترنت وأعد المحاولة.", code: "الرمز خاطئ. تحقق من الأرقام وأعد المحاولة.",
      expired: "انتهت صلاحية هذا الرمز. اطلب رمزاً جديداً.", gen: "حدث خطأ. أعد المحاولة بعد قليل." }
  };
  var A = window.CBA = {
    m: function (k) { return (M[CB.lang] || M.en)[k] || M.en[k]; },
    okMail: function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); },
    say: function (el, cls, txt) { if (typeof el === "string") el = document.getElementById(el); el.className = "msg" + (cls ? " " + cls : ""); el.textContent = txt || ""; },
    err: function (e) {
      var c = String((e && e.code) || "") + " " + String((e && e.message) || e || "");
      if (/captcha/i.test(c)) return A.m("cap");
      if (/invalid_credentials|invalid login/i.test(c)) return A.m("creds");
      if (/email_not_confirmed|not confirmed/i.test(c)) return A.m("unconf");
      if (/already registered|user_already_exists|already been registered/i.test(c)) return A.m("exists");
      if (/weak_password|password should|weak/i.test(c)) return A.m("weak");
      if (/otp_expired|has expired|expired/i.test(c)) return A.m("expired");
      if (/invalid.*(otp|token)|token.*invalid/i.test(c)) return A.m("code");
      if (/rate|security purposes|too many|over_email_send/i.test(c)) return A.m("wait");
      if (/validation|invalid.*email|email.*invalid/i.test(c)) return A.m("mail");
      if (/Failed to fetch|NetworkError|Load failed|network/i.test(c)) return A.m("net");
      return A.m("gen");
    },
    /* the "accounts open soon" notice + disables the forms inside the page */
    gate: function (box) {
      if (CB.ready()) return true;
      box = typeof box === "string" ? document.getElementById(box) : box;
      if (box) { box.hidden = false; box.innerHTML = '<p style="margin:0 0 8px">' + CB.esc(A.m("soon")) + '</p><a class="btn gold sm" href="contact.html">' + CB.esc(CB.t("n_request", "Request access")) +
        '</a> <a class="btn sm" href="https://jointradeversity.com/support.html#contact">' + CB.esc(CB.lang === "fr" ? "Équipe support" : CB.lang === "ar" ? "فريق الدعم" : "Support team") + "</a>"; }
      document.querySelectorAll("main form").forEach(function (f) { f.querySelectorAll("input,select,textarea,button").forEach(function (x) { x.disabled = true; }); });
      return false;
    },
    /* Cloudflare Turnstile (public site key); Supabase checks the token when CAPTCHA is on in the Cerebra project */
    cap: { _p: null, _id: null, _tok: null, _wait: [], _dead: false, el: null,
      load: function () { var me = this; return me._p || (me._p = new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = res; s.onerror = function () { me._p = null; rej(new Error("captcha_load")); }; document.head.appendChild(s); })); },
      start: function (el) { var me = this; if (el) me.el = el; if (!CB.cfg.TURNSTILE || me._id != null || !me.el) return;
        me.load().then(function () { if (me._id != null) return; me._dead = false;
          me._id = window.turnstile.render(me.el, { sitekey: CB.cfg.TURNSTILE, theme: "dark", size: "flexible", "refresh-expired": "auto",
            callback: function (x) { me._tok = x; var w = me._wait; me._wait = []; w.forEach(function (f) { f(x); }); }, "expired-callback": function () { me._tok = null; }, "error-callback": function () { me._tok = null; } }); })
          .catch(function () { me._dead = true; var w = me._wait; me._wait = []; w.forEach(function (f) { f(undefined); }); }); },
      token: async function () { var me = this; if (!CB.cfg.TURNSTILE) return undefined; me.start(); var x = me._tok;
        if (!x && !me._dead) x = await new Promise(function (res) { me._wait.push(res); setTimeout(function () { res(undefined); }, 60000); });
        me._tok = null; if (me._id != null) setTimeout(function () { try { window.turnstile.reset(me._id); } catch (e) {} }, 0); return x || undefined; } },
    /* password rules shown live (same as TRADEVERSITY) */
    rules: function (p1, p2, ids) {
      var a = document.getElementById(p1).value, b = document.getElementById(p2).value, ok = [a.length >= 8, /[A-Za-zÀ-ɏ؀-ۿ]/.test(a) && /\d/.test(a), !!a && a === b];
      ids.forEach(function (id, i) { var el = document.getElementById(id); el.classList.toggle("ok", ok[i]); el.firstChild.nodeValue = ok[i] ? "✓ " : "○ "; });
      return ok[0] && ok[1] && ok[2];
    },
    eyes: function () { document.querySelectorAll("[data-eye]").forEach(function (b) { b.onclick = function () { var i = document.getElementById(b.dataset.eye), sh = i.type === "password"; i.type = sh ? "text" : "password"; b.textContent = sh ? CB.t("hide", "Hide") : CB.t("show", "Show"); }; }); },
    fmt: function (s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  };
})();
