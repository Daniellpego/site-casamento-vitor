(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  var PRESENTES = window.PRESENTES || [];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  /* ---------- Abertura (convite de abas) ---------- */
  var intro = $("#intro");
  var cover = $("#cover");
  var card = $("#invite");
  var comecou = false;

  function iniciar() {
    if (comecou) return;
    comecou = true;
    document.body.classList.remove("no-scroll");
    document.documentElement.classList.add("is-ready");
  }
  function marcarVisto() {
    try { sessionStorage.setItem("convite-aberto", "1"); } catch (e) {}
  }
  function entrarSite(destino) {
    marcarVisto();
    intro.classList.add("intro--gone");
    iniciar();
    if (destino) {
      var el = $(destino);
      setTimeout(function () { el.scrollIntoView({ behavior: reduzido ? "auto" : "smooth" }); }, reduzido ? 0 : 450);
    }
    setTimeout(function () { intro.remove(); }, 1000);
  }

  // Acorde suave de harpa (Web Audio, sem biblioteca)
  var audioCtx = null;
  function tocarAcorde() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var agora = audioCtx.currentTime;
      var master = audioCtx.createGain();
      master.gain.value = 0.16;
      master.connect(audioCtx.destination);
      [261.63, 329.63, 392.0, 493.88, 587.33].forEach(function (freq, i) {
        var t = agora + i * 0.11;
        var osc = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.35, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.06, t + 0.95);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
        osc.connect(g); g.connect(master);
        osc.start(t); osc.stop(t + 3);
      });
    } catch (e) {}
  }

  function abrirConvite() {
    if (cover.classList.contains("is-opened")) return;
    marcarVisto();
    tocarAcorde();
    cover.classList.add("is-opened");
    card.classList.add("is-revealed");
    intro.classList.add("is-invite");
    setTimeout(function () { $("#inviteNames").focus({ preventScroll: true }); }, 1400);
  }
  function fecharConvite() {
    cover.classList.remove("is-opened");
    card.classList.remove("is-revealed");
    intro.classList.remove("is-invite");
    intro.scrollTop = 0;
    setTimeout(function () { $("#envelope").focus({ preventScroll: true }); }, 300);
  }

  var jaAbriu = false;
  try { jaAbriu = sessionStorage.getItem("convite-aberto") === "1"; } catch (e) {}
  if (jaAbriu || location.hash.length > 1) {
    intro.remove();
    iniciar();
  } else {
    document.body.classList.add("no-scroll");
    cover.addEventListener("click", abrirConvite);
    $("#introReplay").addEventListener("click", fecharConvite);
    $("#inviteGifts").addEventListener("click", function () { entrarSite("#presentes"); });
    $("#inviteLocal").addEventListener("click", function () { entrarSite("#cerimonia"); });
    $("#inviteEnter").addEventListener("click", function () { entrarSite(); });
    $("#introSkip").addEventListener("click", function () { entrarSite(); });
    if (C.whatsappAssessoria) {
      var wa = $("#inviteAssessoria");
      wa.href = "https://wa.me/" + C.whatsappAssessoria + "?text=" + encodeURIComponent("Olá! Sou convidado(a) do casamento da Laís e do Vitor (24/04/2027).");
      wa.hidden = false;
    }
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape" && document.body.contains(intro)) { entrarSite(); document.removeEventListener("keydown", esc); }
    });
  }

  /* ---------- Navegação ---------- */
  var nav = $("#nav");
  var toggle = $("#navToggle");
  var ultimoY = 0;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("nav--solid", y > 40);
    if (!nav.classList.contains("nav--open")) {
      if (y > 400 && y > ultimoY + 4) nav.classList.add("nav--hidden");
      else if (y < ultimoY - 4) nav.classList.remove("nav--hidden");
    }
    ultimoY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  function fecharMenu() {
    nav.classList.remove("nav--open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("no-scroll");
  }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("nav--open");
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("no-scroll", open);
  });
  $$("#navMenu a").forEach(function (a) { a.addEventListener("click", fecharMenu); });

  /* ---------- Contagem regressiva ---------- */
  var alvo = new Date(C.dataCasamento).getTime();
  var cd = {};
  $$("[data-cd]").forEach(function (el) { cd[el.dataset.cd] = el; });
  function pad(n) { return String(n).padStart(2, "0"); }
  function tick() {
    var diff = alvo - Date.now();
    if (diff <= 0) {
      $("#countdown").innerHTML = '<p class="hero__date">É hoje!</p>';
      return;
    }
    cd.dias.textContent = Math.floor(diff / 864e5);
    cd.horas.textContent = pad(Math.floor(diff / 36e5) % 24);
    cd.min.textContent = pad(Math.floor(diff / 6e4) % 60);
    cd.seg.textContent = pad(Math.floor(diff / 1e3) % 60);
    setTimeout(tick, 1000);
  }
  tick();

  /* ---------- Local / mapa / agenda ---------- */
  var busca = encodeURIComponent(C.local.nome + ", " + C.local.endereco);
  $("#mapa").src = "https://www.google.com/maps?q=" + busca + "&output=embed";
  $("#btnMaps").href = "https://www.google.com/maps/search/?api=1&query=" + busca;
  $("#btnWaze").href = "https://waze.com/ul?q=" + encodeURIComponent(C.local.endereco) + "&navigate=yes";

  $("#btnAgenda").addEventListener("click", function () {
    var ini = new Date(C.dataCasamento);
    var fim = new Date(ini.getTime() + 7 * 36e5);
    function fmt(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
    var ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LaisVitor//Casamento//PT",
      "BEGIN:VEVENT",
      "UID:casamento-lais-vitor-20270424",
      "DTSTAMP:" + fmt(new Date()),
      "DTSTART:" + fmt(ini),
      "DTEND:" + fmt(fim),
      "SUMMARY:Casamento Laís & Vitor",
      "DESCRIPTION:Cerimônia às 17h. Chegue até as 16h30.",
      "LOCATION:" + C.local.nome + " - " + C.local.endereco.replace(/,/g, "\\,"),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Amanhã é o casamento da Laís e do Vitor", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "casamento-lais-e-vitor.ics";
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* ---------- Galeria ---------- */
  if (C.fotos && C.fotos.length) {
    var g = $("#gallery");
    C.fotos.forEach(function (f) {
      var img = document.createElement("img");
      img.src = f.src; img.alt = f.alt || ""; img.loading = "lazy";
      g.appendChild(img);
    });
    $("#galeria").hidden = false;
  }

  /* ---------- Presentes ---------- */
  var giftsEl = $("#gifts");
  var btnMais = $("#giftsMore");
  var filtro = "todos";
  var mostrarTodos = false;
  $("#btnLista").href = C.listaPresentes;

  function cardPresente(p, i) {
    var a = document.createElement("a");
    a.className = "gift";
    a.href = p.link;
    a.target = "_blank";
    a.rel = "noopener";
    a.style.setProperty("--i", i);
    var porCota = p.total > p.cota;
    a.innerHTML = '<div class="gift__img"><img loading="lazy" alt=""></div><h3></h3><p class="gift__price"></p>';
    a.querySelector("img").src = p.img;
    a.querySelector("h3").textContent = p.titulo;
    a.querySelector(".gift__price").innerHTML = brl.format(p.cota) + (porCota ? "<small>por cota</small>" : "");
    a.setAttribute("aria-label", p.titulo + ", " + brl.format(p.cota) + (porCota ? " por cota" : "") + ". Abre o MyWishlist.");
    return a;
  }

  function renderPresentes() {
    var lista = PRESENTES.filter(function (p) { return filtro === "todos" || p.categoria === filtro; });
    var limite = mostrarTodos || filtro !== "todos" ? lista.length : C.presentesIniciais;
    giftsEl.innerHTML = "";
    lista.slice(0, limite).forEach(function (p, i) { giftsEl.appendChild(cardPresente(p, i % 8)); });
    btnMais.parentElement.hidden = lista.length <= limite;
    btnMais.textContent = "Ver todos os " + lista.length;
  }
  $$("#giftTabs .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      filtro = tab.dataset.cat;
      $$("#giftTabs .tab").forEach(function (t) {
        var ativo = t === tab;
        t.classList.toggle("is-active", ativo);
        t.setAttribute("aria-pressed", ativo);
      });
      renderPresentes();
    });
  });
  btnMais.addEventListener("click", function () { mostrarTodos = true; renderPresentes(); });
  renderPresentes();

  /* ---------- Revelar ao rolar ---------- */
  var alvos = $$("[data-anim]");
  if ("IntersectionObserver" in window && !reduzido) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("is-in"); });
  }

  // link ativo no menu
  if ("IntersectionObserver" in window) {
    var ioNav = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$("#navMenu a").forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { ioNav.observe(s); });
  }

  onScroll();
})();
