/* Keep links to the old addresses working. */
(function () {
  "use strict";
  if (location.pathname === "/" && /^#(about|process)$/.test(location.hash)) {
    location.replace("/konsult/" + location.hash);
  } else if (location.pathname === "/konsult/" && new URLSearchParams(location.search).get("lang") === "en") {
    location.replace("/en/consulting/" + location.hash);
  }
})();

/* Google Analytics loads only after the visitor accepts. */
(function () {
  "use strict";
  var KEY = "nytta-consent";
  var GA = "G-Z74DY21T9E";
  var box;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function loadAnalytics() {
    window["ga-disable-" + GA] = false;
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA;
    document.head.appendChild(s);
  }

  function stopAnalytics() {
    window["ga-disable-" + GA] = true;
    document.cookie.split("; ").forEach(function (c) {
      var name = c.split("=")[0];
      if (name.indexOf("_ga") !== 0) return;
      ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  function choose(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* storage unavailable */ }
    box.hidden = true;
    if (value === "yes") loadAnalytics(); else stopAnalytics();
  }

  function ask() {
    if (!box) {
      var en = document.documentElement.lang === "en";
      box = document.createElement("div");
      box.className = "consent";
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", "Cookies");
      box.innerHTML = '<div class="consent-inner"><p>' +
        (en ? 'May we use Google Analytics cookies to see how the site is used? <a href="/en/about/#cookies">Read more</a>'
            : 'Får vi använda cookies från Google Analytics för att se hur webbplatsen används? <a href="/om/#cookies">Läs mer</a>') +
        '</p><div class="consent-actions"><button type="button" class="btn btn-secondary" data-consent="no">' + (en ? "No thanks" : "Nej tack") +
        '</button><button type="button" class="btn btn-secondary" data-consent="yes">' + (en ? "Accept" : "Godkänn") + "</button></div></div>";
      document.body.appendChild(box);
      box.addEventListener("click", function (e) {
        var v = e.target.getAttribute("data-consent");
        if (v) choose(v);
      });
    }
    box.hidden = false;
  }

  var saved = read();
  if (saved === "yes") loadAnalytics();
  else if (saved !== "no") ask();
  document.querySelectorAll("[data-consent-open]").forEach(function (b) { b.addEventListener("click", ask); });
})();

(function () {
  var POPUP_COOKIE = "nytta-popup-dismissed";
  var popup = document.getElementById("partner-popup");
  var closeBtn = document.getElementById("popup-close");
  if (!popup) return;

  function getCookie(name) {
    var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return match ? match[1] : null;
  }

  function setCookie(name, days) {
    var expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = name + "=1; expires=" + expires + "; path=/; SameSite=Lax";
  }

  function showPopup() {
    // Never on top of the consent question.
    if (document.querySelector(".consent:not([hidden])")) return;
    if (getCookie(POPUP_COOKIE)) return;
    popup.hidden = false;
    popup.offsetHeight;
    popup.classList.add("is-visible");
  }

  function hidePopup() {
    popup.classList.remove("is-visible");
    setCookie(POPUP_COOKIE, 30);
    setTimeout(function () { popup.hidden = true; }, 300);
  }

  var timer = setTimeout(showPopup, 30000);

  document.addEventListener("mouseleave", function (e) {
    if (e.clientY < 10) { clearTimeout(timer); showPopup(); }
  });

  closeBtn.addEventListener("click", hidePopup);

  popup.addEventListener("click", function (e) {
    if (e.target === popup) hidePopup();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !popup.hidden) hidePopup();
  });
})();

/* Front page: five ideas to switch between. Moves on by itself until someone chooses. */
(function () {
  var show = document.querySelector('.show');
  if (!show) return;
  var tabs = [].slice.call(show.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(show.querySelectorAll('[role="tabpanel"]'));
  var now = 0, timer = null;
  function pick(i) {
    now = (i + tabs.length) % tabs.length;
    show.classList.add('is-used');
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', String(k === now));
      t.tabIndex = k === now ? 0 : -1;
      panels[k].classList.toggle('is-on', k === now);
    });
  }
  function stop() { clearInterval(timer); timer = null; }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { stop(); pick(i); });
    t.addEventListener('keydown', function (e) {
      var to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); stop(); pick(to); tabs[now].focus();
    });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(function () {
    var r = show.getBoundingClientRect();
    if (document.hidden || r.bottom < 0 || r.top > innerHeight || show.matches(':hover, :focus-within')) return;
    pick(now + 1);
  }, 10000);
})();
