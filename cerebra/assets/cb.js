/* Cerebra by TDV website: language (EN/FR/AR, same saved choice as TRADEVERSITY), header, footer,
   account connection helpers. Each page adds its own FR/AR strings in window.T before this file. */
(function () {
  if (window.top !== window.self) { try { window.top.location.replace(window.self.location.href); } catch (e) { document.documentElement.style.display = "none"; } }
  var COMMON = {
    fr: { n_features: "Fonctionnalités", n_security: "Sécurité", n_pricing: "Offres", n_faq: "FAQ", n_contact: "Contact", n_login: "Se connecter", n_account: "Mon compte",
      n_request: "Demander l'accès", n_menu: "Menu", f_product: "Produit", f_account: "Compte", f_legal: "Légal", f_signup: "Créer un compte", f_reset: "Mot de passe oublié",
      f_terms: "Conditions d'utilisation", f_privacy: "Politique de confidentialité", f_aup: "Règles d'utilisation", f_tag: "Le lecteur sécurisé pour les formations vidéo.",
      f_by: "Un produit TRADEVERSITY", f_rights: "Tous droits réservés.", soon: "Bientôt" },
    ar: { n_features: "المزايا", n_security: "الأمان", n_pricing: "العروض", n_faq: "الأسئلة", n_contact: "تواصل", n_login: "تسجيل الدخول", n_account: "حسابي",
      n_request: "اطلب الوصول", n_menu: "القائمة", f_product: "المنتج", f_account: "الحساب", f_legal: "قانوني", f_signup: "إنشاء حساب", f_reset: "نسيت كلمة المرور",
      f_terms: "شروط الاستخدام", f_privacy: "سياسة الخصوصية", f_aup: "قواعد الاستخدام", f_tag: "المشغّل الآمن للدورات المصوّرة.",
      f_by: "منتج من TRADEVERSITY", f_rights: "جميع الحقوق محفوظة.", soon: "قريباً" }
  };
  var CB = window.CB = {
    lang: "en", cfg: window.CB_CONFIG || {},
    t: function (k, en) { var p = (window.T && window.T[CB.lang]) || {}, c = COMMON[CB.lang] || {}; return p[k] != null ? p[k] : c[k] != null ? c[k] : en; },
    esc: function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); },
    toast: function (m) { var t = document.getElementById("toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
      t.textContent = m; t.classList.add("on"); clearTimeout(CB._tt); CB._tt = setTimeout(function () { t.classList.remove("on"); }, 2200); },
    ready: function () { return !!(CB.cfg.SB_URL && CB.cfg.SB_KEY && window.supabase); },
    sb: function () { if (!CB.ready()) return null; if (!CB._sb) CB._sb = window.supabase.createClient(CB.cfg.SB_URL, CB.cfg.SB_KEY,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "cerebra-auth", flowType: "implicit" } }); return CB._sb; },
    setLang: function (l) {
      if (["en", "fr", "ar"].indexOf(l) < 0) l = "en"; CB.lang = l; var h = document.documentElement; h.lang = l; h.dir = l === "ar" ? "rtl" : "ltr";
      document.querySelectorAll("[data-t]").forEach(function (e) { if (e._en == null) e._en = e.innerHTML; var v = CB.t(e.dataset.t, null); e.innerHTML = l !== "en" && v != null ? v : e._en; });
      document.querySelectorAll("[data-tp]").forEach(function (e) { if (e._enp == null) e._enp = e.getAttribute("placeholder") || ""; var v = CB.t(e.dataset.tp, null); e.setAttribute("placeholder", l !== "en" && v != null ? v : e._enp); });
      document.querySelectorAll("[data-ta]").forEach(function (e) { if (e._ena == null) e._ena = e.getAttribute("aria-label") || ""; var v = CB.t(e.dataset.ta, null); e.setAttribute("aria-label", l !== "en" && v != null ? v : e._ena); });
      document.querySelectorAll(".lang-block").forEach(function (b) { b.classList.toggle("on", b.getAttribute("lang") === l); });
      document.querySelectorAll("[data-l]").forEach(function (b) { b.classList.toggle("on", b.dataset.l === l); b.setAttribute("aria-pressed", b.dataset.l === l); });
      try { localStorage.setItem("tvj_lang", l); } catch (e) {}
      if (typeof window.onLang === "function") window.onLang();
    }
  };
  var here = location.pathname.split("/").pop() || "index.html";
  function header() {
    var h = document.createElement("header"); h.className = "hdr";
    var nav = [["index.html#features", "n_features", "Features"], ["security.html", "n_security", "Security"], ["pricing.html", "n_pricing", "Pricing"], ["index.html#faq", "n_faq", "FAQ"], ["contact.html", "n_contact", "Contact"]];
    h.innerHTML = '<a class="skip" href="#main">Skip to content</a><div class="wrap"><a class="logo" href="index.html" aria-label="Cerebra by TDV home"><img src="assets/logo-192.png" width="36" height="36" alt=""><span>Cerebra</span><small>by TDV</small></a>' +
      '<nav class="nav" id="nav" aria-label="Main">' + nav.map(function (n) { return '<a href="' + n[0] + '" data-t="' + n[1] + '"' + (n[0] === here ? ' class="on" aria-current="page"' : "") + ">" + n[2] + "</a>"; }).join("") +
      '<a href="login.html" data-t="n_login" class="acc-link">Log in</a></nav>' +
      '<div class="hdr-r"><div class="langs" role="group" aria-label="Language"><button type="button" data-l="en">EN</button><button type="button" data-l="fr">FR</button><button type="button" data-l="ar">ع</button></div>' +
      '<a class="btn gold sm" href="contact.html" data-t="n_request">Request access</a></div>' +
      '<button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" data-ta="n_menu" aria-label="Menu">☰</button></div>';
    /* inside the Cerebra apps the logo goes back to the app's start screen (the "who are you?" choice) */
    if (/TradeversityApp\//.test(navigator.userAgent)) { var lg = h.querySelector(".logo"); lg.href = "app.html"; }
    document.body.insertBefore(h, document.body.firstChild);
    var mb = h.querySelector(".menu-btn"), nv = h.querySelector("#nav");
    mb.onclick = function () { var o = nv.classList.toggle("open"); mb.setAttribute("aria-expanded", o); };
  }
  function footer() {
    var f = document.createElement("footer"); f.className = "ftr";
    f.innerHTML = '<div class="wrap"><div><a class="logo" href="index.html"><img src="assets/logo-192.png" width="36" height="36" alt=""><span>Cerebra</span><small>by TDV</small></a>' +
      '<p data-t="f_tag">The secure player for video courses.</p><p><a href="https://jointradeversity.com/welcome.html" style="display:inline" data-t="f_by">A TRADEVERSITY product</a></p></div>' +
      '<div><h4 data-t="f_product">Product</h4><a href="index.html#features" data-t="n_features">Features</a><a href="security.html" data-t="n_security">Security</a><a href="pricing.html" data-t="n_pricing">Pricing</a><a href="contact.html" data-t="n_request">Request access</a></div>' +
      '<div><h4 data-t="f_account">Account</h4><a href="login.html" data-t="n_login">Log in</a><a href="signup.html" data-t="f_signup">Create an account</a><a href="reset-password.html" data-t="f_reset">Forgot password</a><a href="account.html" data-t="n_account">My account</a></div>' +
      '<div><h4 data-t="f_legal">Legal</h4><a href="terms.html" data-t="f_terms">Terms of use</a><a href="privacy.html" data-t="f_privacy">Privacy policy</a><a href="acceptable-use.html" data-t="f_aup">Acceptable use</a><a href="contact.html" data-t="n_contact">Contact</a></div>' +
      '<div class="copy"><span>© <span id="yr">2026</span> Cerebra by TDV · TRADEVERSITY. <span data-t="f_rights">All rights reserved.</span></span><span>jointradeversity.com/cerebra</span></div></div>';
    document.body.appendChild(f);
  }
  /* header shows "My account" instead of "Log in" when signed in (no network call: reads the saved session) */
  function accState() {
    var signed = false; try { var s = JSON.parse(localStorage.getItem("cerebra-auth") || "null"); signed = !!(s && (s.access_token || (s.currentSession && s.currentSession.access_token))); } catch (e) {}
    document.querySelectorAll(".acc-link").forEach(function (a) { if (signed) { a.href = "account.html"; a.dataset.t = "n_account"; a._en = "My account"; a.textContent = CB.t("n_account", "My account"); } });
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!document.body.hasAttribute("data-bare")) { header(); footer(); }
    var y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();
    accState();
    document.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { CB.setLang(b.dataset.l); }; });
    var q = new URLSearchParams(location.search).get("lang"), s = null; try { s = localStorage.getItem("tvj_lang"); } catch (e) {}
    var nav = (navigator.language || "en").slice(0, 2);
    CB.setLang(["en", "fr", "ar"].indexOf(q) >= 0 ? q : s || (["fr", "ar"].indexOf(nav) >= 0 ? nav : "en"));
    if (typeof window.onReady === "function") window.onReady();
  });
})();
