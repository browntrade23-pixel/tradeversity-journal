/* Phone bottom menu for the public pages (4 Dec 2026): Home · Journal · Tools · Help. Phones only (under 861 px wide).
   <script src="bottomnav.js?v=1" defer></script>   Labels follow the page language (html lang) and switch with it.
   Sets --tvnav on <html> (menu height) so other fixed things (the partner bar) sit above it. */
(function(){
  var L={en:["Home","Journal","Tools","Help","Free tools","Risk calculator","Consistency rule calculator","Prop firm coupon codes","Close"],
    fr:["Accueil","Journal","Outils","Aide","Outils gratuits","Calculateur de risque","Calculateur de règle de consistance","Codes promo prop firms","Fermer"],
    ar:["الرئيسية","اليوميات","الأدوات","المساعدة","أدوات مجانية","حاسبة المخاطرة","حاسبة قاعدة الثبات","أكواد خصم شركات التمويل","إغلاق"]};
  var P=location.pathname.split("/").pop()||"welcome.html",isHome=/^(welcome\.html|index\.html|)$/.test(P),isTool=/^(risk-calculator|consistency-rule|prop-firm-coupons)\.html$/.test(P),isHelp=P==="support.html";
  var I={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    journal:'<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    tools:'<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8h8M8 12.5h2M14 12.5h2M8 16.5h2M14 16.5h2"/>',
    help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>'};
  var svg=function(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>'};
  var st=document.createElement("style");
  st.textContent="#tvBn{display:none}@media(max-width:860px){html{--tvnav:calc(62px + env(safe-area-inset-bottom))}body{padding-bottom:var(--tvnav)!important}"
   +"#tvBn{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:9000;height:var(--tvnav);padding:6px 6px env(safe-area-inset-bottom);background:rgba(6,7,11,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid rgba(255,255,255,.08)}"
   +"#tvBn a,#tvBn button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:0;background:none;color:#8d93a6;font:600 11px Inter,Cairo,system-ui,sans-serif;text-decoration:none;cursor:pointer;border-radius:12px;-webkit-tap-highlight-color:transparent}"
   +"#tvBn svg{width:23px;height:23px}#tvBn .on{color:#ffd27a}"
   +"#tvSh{position:fixed;inset:0;z-index:9500;display:flex;align-items:flex-end;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s}#tvSh.on{opacity:1;pointer-events:auto}"
   +"#tvSh>div{width:100%;padding:18px 16px calc(18px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:#0d0f16;border-top:1px solid rgba(255,255,255,.1);transform:translateY(100%);transition:transform .25s cubic-bezier(.2,.9,.3,1);font-family:Inter,Cairo,system-ui,sans-serif;color:#f5f7fa}#tvSh.on>div{transform:none}"
   +"#tvSh b{display:block;font-size:13px;color:#8d93a6;letter-spacing:.05em;margin:0 4px 10px}#tvSh a{display:block;padding:14px;margin-bottom:8px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#f5f7fa;font-weight:700;font-size:15px;text-decoration:none}"
   +"#tvSh button{width:100%;margin-top:4px;padding:12px;border:0;border-radius:14px;background:none;color:#8d93a6;font:600 14px inherit;cursor:pointer}}";
  document.head.appendChild(st);
  var n=document.createElement("nav");n.id="tvBn";n.setAttribute("aria-label","Menu");
  var sh=document.createElement("div");sh.id="tvSh";sh.setAttribute("role","dialog");
  function lang(){var l=(document.documentElement.lang||"en").slice(0,2);return L[l]?l:"en"}
  function draw(){var t=L[lang()];
    n.innerHTML='<a href="'+(isHome?"#hero":"welcome.html")+'"'+(isHome?' class="on"':'')+'>'+svg("home")+t[0]+'</a>'
     +'<a href="index.html?auth=login">'+svg("journal")+t[1]+'</a>'
     +'<button type="button"'+(isTool?' class="on"':'')+'>'+svg("tools")+t[2]+'</button>'
     +'<a href="support.html"'+(isHelp?' class="on"':'')+'>'+svg("help")+t[3]+'</a>';
    sh.innerHTML='<div dir="'+(lang()==="ar"?"rtl":"ltr")+'"><b>'+t[4]+'</b><a href="risk-calculator.html">🧮 '+t[5]+'</a><a href="consistency-rule.html">⚖️ '+t[6]+'</a><a href="prop-firm-coupons.html">🏷️ '+t[7]+'</a><button type="button">'+t[8]+'</button></div>';
    n.querySelector("button").onclick=function(){sh.classList.add("on")};
    sh.querySelector("button").onclick=function(){sh.classList.remove("on")}}
  sh.addEventListener("click",function(e){if(e.target===sh)sh.classList.remove("on")});
  draw();document.body.appendChild(n);document.body.appendChild(sh);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
