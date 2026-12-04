/* Earn2Trade partner code pop-up (BROWN23 + Earn2Trade's current %, from e2t-promo.js, updated twice a day) + anonymous partner click counter for the public pages.
   Counts only: what happened (view / copy / link / close), which firm, which page. No account, no IP, no cookie.
   <script src="promo-e2t.js" data-place="landing" defer></script>   (data-popup="0" = count clicks only, no pop-up) */
(function(){
  var me=document.currentScript||{dataset:{}},PLACE=(me.dataset&&me.dataset.place)||"site",POP=!(me.dataset&&me.dataset.popup==="0");
  var SB="https://szovzzkukzuytkzieuae.supabase.co",KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN6b3Z6emt1a3p1eXRremlldWFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3ODIyMTgsImV4cCI6MjExMDM1ODIxOH0.hEcb4PhOIrKOZiwvMG6YQQHdR2zr1AhHOHmWeCSKJG0";
  var URL_E2T="https://www.earn2trade.com/?a_pid=BROWN23",CODE="BROWN23";
  var LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function track(kind,firm,place){if(LOCAL){(window.__affTest=window.__affTest||[]).push([kind,firm,place||PLACE]);return}try{fetch(SB+"/rest/v1/aff_clicks",{method:"POST",keepalive:true,headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json","Prefer":"return=minimal"},
    body:JSON.stringify({kind:kind,firm:String(firm||"").slice(0,40),place:String(place||PLACE).slice(0,40)})}).catch(function(){})}catch(e){}}
  window.TVAff={track:track};
  /* links to partner sites anywhere on the page are counted as "link" */
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.closest("#e2tPop"))return;var h=a.href.toLowerCase();
    var f=h.indexOf("earn2trade.com")>=0?"earn2trade":h.indexOf("bulenox.com")>=0?"bulenox":null;if(f)track("link",f,PLACE)},true);
  if(!POP)return;
  /* {n} = Earn2Trade's current % (highest); without a current offer the pop-up shows the code only */
  var T={en:["Partner offer","Earn2Trade evaluation","Up to {n}% off with code","Copy","Copied","Get the discount","Close","Education only. Most traders fail evaluations: only pay what you can afford to lose.","Partner code","Open Earn2Trade"],
    fr:["Offre partenaire","Évaluation Earn2Trade","Jusqu'à -{n} % avec le code","Copier","Copié","Obtenir la réduction","Fermer","Uniquement éducatif. La plupart des traders échouent aux évaluations : ne payez que ce que vous pouvez perdre.","Code partenaire","Ouvrir Earn2Trade"],
    ar:["عرض شريك","تقييم Earn2Trade","خصم حتى {n}% بالكود","نسخ","تم النسخ","احصل على الخصم","إغلاق","للتعليم فقط. معظم المتداولين يفشلون في التقييمات: لا تدفع إلا ما تستطيع خسارته.","كود الشريك","افتح Earn2Trade"]};
  function offer(){var P=window.E2T_PROMO||{},live=P.max>0&&(!P.ends||new Date().toISOString().slice(0,10)<=P.ends);return live?P.max:0}
  function hidden(){try{if(sessionStorage.getItem("tv_e2t_seen"))return true;var c=+localStorage.getItem("tv_e2t_closed")||0;return Date.now()-c<3*864e5}catch(e){return false}}
  function show(){if(hidden()||document.getElementById("e2tPop"))return;try{sessionStorage.setItem("tv_e2t_seen","1")}catch(e){}
    var l=(document.documentElement.lang||"en").slice(0,2),t=T[l]||T.en,rtl=l==="ar",n=offer();
    var st=document.createElement("style");st.textContent="#e2tPop{position:fixed;z-index:8900;left:50%;bottom:calc(10px + var(--tvnav,env(safe-area-inset-bottom)));transform:translate(-50%,180%);width:min(460px,calc(100% - 20px));"
     +"border-radius:16px;padding:8px 8px 8px 12px;color:#f3f4f7;font:13px/1.35 Geist,Inter,system-ui,sans-serif;background:rgba(16,18,26,.96);"
     +"border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 44px -18px rgba(0,0,0,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .4s cubic-bezier(.2,.9,.25,1.05)}"
     +"#e2tPop.on{transform:translate(-50%,0)}#e2tPop .a{display:flex;align-items:center;gap:10px}#e2tPop .p{flex:none;font-size:19px;font-weight:800;letter-spacing:-.03em;color:#ffd27a}"
     +"#e2tPop .t{flex:1;min-width:0}#e2tPop .t b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
     +"#e2tPop button.c{border:0;background:none;padding:0;color:#f2dfbd;font:700 12px 'Geist Mono',ui-monospace,monospace;letter-spacing:.06em;cursor:pointer;white-space:nowrap}"
     +"#e2tPop a.g{flex:none;border-radius:999px;font-weight:700;text-decoration:none;padding:8px 12px;background:#f3f4f7;color:#0d0f14;white-space:nowrap}"
     +"#e2tPop .x{flex:none;width:26px;height:26px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#c3c7d0;font-size:12px;cursor:pointer}"
     +"#e2tPop .r{margin:5px 0 0;font-size:10px;line-height:1.3;color:#7d8292}@media(prefers-reduced-motion:reduce){#e2tPop{transition:none}}";
    document.head.appendChild(st);
    var d=document.createElement("div");d.id="e2tPop";d.setAttribute("role","dialog");d.setAttribute("aria-label",t[1]);if(rtl)d.dir="rtl";
    var cl=CODE+" ⧉";
    d.innerHTML='<div class="a">'+(n?'<div class="p" dir="ltr">-'+n+'%</div>':'')+'<div class="t"><b>Earn2Trade</b><button class="c" type="button" title="'+t[3]+'">'+cl+'</button></div><a class="g" href="'+URL_E2T+'" target="_blank" rel="sponsored noopener">'+(n?t[5]:t[9])+' ↗</a><button class="x" type="button" aria-label="'+t[6]+'">✕</button></div>'
     +'<p class="r">'+t[0]+' · '+t[7]+'</p>';
    document.body.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("on")})});
    track("view","earn2trade",PLACE+" popup");
    d.querySelector(".x").onclick=function(){d.classList.remove("on");try{localStorage.setItem("tv_e2t_closed",String(Date.now()))}catch(e){}track("close","earn2trade",PLACE+" popup");setTimeout(function(){d.remove()},500)};
    var cb=d.querySelector("button.c");cb.onclick=function(){var ok=function(){cb.textContent=CODE+" ✓ "+t[4];setTimeout(function(){cb.textContent=cl},1600)};
      (navigator.clipboard?navigator.clipboard.writeText(CODE):Promise.reject()).then(ok,ok);track("copy","earn2trade",PLACE+" popup")};
    d.querySelector("a.g").onclick=function(){track("link","earn2trade",PLACE+" popup")};
    document.addEventListener("keydown",function k(e){if(e.key==="Escape"&&document.getElementById("e2tPop")){d.querySelector(".x").click();document.removeEventListener("keydown",k)}})}
  var go=function(){var s=document.createElement("script");s.src="/e2t-promo.js";var ok=false,run=function(){if(ok)return;ok=true;if(PLACE!=="landing")return setTimeout(show,2500);var w=function(){if(scrollY>innerHeight*.6){removeEventListener("scroll",w);setTimeout(show,600)}};addEventListener("scroll",w,{passive:true});w()};
    s.onload=run;s.onerror=run;setTimeout(run,6000);document.head.appendChild(s)};
  if(document.readyState==="complete")go();else addEventListener("load",go);
})();
