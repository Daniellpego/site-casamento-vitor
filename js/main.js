(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  var PRESENTES = window.PRESENTES || [];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  /* ---------- Letras do nome (animação) ---------- */
  var idx = 0;
  $$(".split").forEach(function (el) {
    var txt = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    Array.from(txt).forEach(function (ch) {
      var s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch;
      s.style.setProperty("--i", idx++);
      el.appendChild(s);
    });
  });

  /* ---------- Abertura (convite no envelope) ---------- */
  var intro = $("#intro");
  var stage = $("#stage");
  var envelope = $("#envelope");
  var invite = $("#invite");
  var comecou = false;
  var aberto = false;
  function iniciar() {
    if (comecou) return;
    comecou = true;
    document.body.classList.remove("no-scroll");
    document.documentElement.classList.add("is-ready");
    iniciarPetalas();
  }
  function marcarVisto() {
    try { sessionStorage.setItem("convite-aberto", "1"); } catch (e) {}
  }
  function entrarSite(destino) {
    marcarVisto();
    intro.classList.add("intro--gone");
    iniciar();
    if (destino) {
      var alvoEl = $(destino);
      setTimeout(function () { alvoEl.scrollIntoView({ behavior: reduzido ? "auto" : "smooth" }); }, reduzido ? 0 : 500);
    }
    setTimeout(function () { intro.remove(); }, 1000);
  }
  function mostrarConvite() {
    stage.classList.add("is-leaving");
    intro.classList.add("is-invite");
    invite.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { invite.classList.add("is-in"); });
    });
    setTimeout(function () { stage.hidden = true; $("#inviteNames").focus({ preventScroll: true }); }, 700);
    if (!reduzido) setTimeout(function () { confete(90, true); }, 450);
  }
  function abrirEnvelope() {
    if (aberto) return;
    aberto = true;
    marcarVisto();
    if (reduzido) return mostrarConvite();
    envelope.classList.add("is-breaking");
    setTimeout(function () { envelope.classList.add("is-open"); }, 350);
    setTimeout(function () { envelope.classList.add("is-card"); }, 1150);
    setTimeout(mostrarConvite, 2700);
  }
  var jaAbriu = false;
  try { jaAbriu = sessionStorage.getItem("convite-aberto") === "1"; } catch (e) {}
  if (jaAbriu || location.hash.length > 1) {
    intro.remove();
    iniciar();
  } else {
    document.body.classList.add("no-scroll");
    envelope.addEventListener("click", abrirEnvelope);
    envelope.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirEnvelope(); }
    });
    $("#inviteEnter").addEventListener("click", function () { entrarSite(); });
    $("#inviteRsvp").addEventListener("click", function () { entrarSite("#rsvp"); });
    $("#introSkip").addEventListener("click", function () { entrarSite(); });
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape" && document.body.contains(intro)) { entrarSite(); document.removeEventListener("keydown", esc); }
    });
  }

  /* ---------- Navegação ---------- */
  var nav = $("#nav");
  var toggle = $("#navToggle");
  var fab = $("#fab");
  var ultimoY = 0;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("nav--solid", y > 60);
    nav.classList.toggle("nav--hidden", y > 400 && y > ultimoY + 4 && !nav.classList.contains("nav--open"));
    if (y < ultimoY - 4) nav.classList.remove("nav--hidden");
    ultimoY = y;
    var rsvp = $("#rsvp").getBoundingClientRect();
    fab.classList.toggle("is-visible", y > window.innerHeight * 0.8 && (rsvp.top > window.innerHeight || rsvp.bottom < 0));
    atualizarTimeline();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("nav--open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("no-scroll", open);
  });
  $$("#navMenu a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("nav--open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    });
  });

  /* ---------- Contagem regressiva ---------- */
  var alvo = new Date(C.dataCasamento).getTime();
  var cd = {};
  $$("[data-cd]").forEach(function (el) { cd[el.dataset.cd] = el; });
  function pad(n) { return String(n).padStart(2, "0"); }
  function setCd(el, v) {
    if (el.textContent === String(v)) return;
    el.textContent = v;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }
  function tick() {
    var diff = alvo - Date.now();
    if (diff <= 0) {
      $("#countdown").innerHTML = '<p class="hero__date" style="letter-spacing:.1em">É hoje!</p>';
      return;
    }
    setCd(cd.dias, Math.floor(diff / 864e5));
    setCd(cd.horas, pad(Math.floor(diff / 36e5) % 24));
    setCd(cd.min, pad(Math.floor(diff / 6e4) % 60));
    setCd(cd.seg, pad(Math.floor(diff / 1e3) % 60));
    setTimeout(tick, 1000);
  }
  tick();

  /* ---------- Pétalas caindo ---------- */
  function iniciarPetalas() {
    var canvas = $("#petals");
    if (!canvas || reduzido) return;
    var ctx = canvas.getContext("2d");
    var cores = ["#e07a5f", "#f2b134", "#e88aa0", "#9b7fc2", "#f4a259", "#faf6ee"];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, petalas = [], visivel = true;
    function tamanho() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nova(topo) {
      return {
        x: Math.random() * w, y: topo ? -20 : Math.random() * h,
        r: 4 + Math.random() * 6, vy: 0.4 + Math.random() * 0.9, vx: -0.3 + Math.random() * 0.6,
        rot: Math.random() * Math.PI, vr: -0.02 + Math.random() * 0.04, osc: Math.random() * 6.28,
        cor: cores[(Math.random() * cores.length) | 0], a: 0.55 + Math.random() * 0.4,
      };
    }
    tamanho();
    var qtd = w < 600 ? 22 : 40;
    for (var i = 0; i < qtd; i++) petalas.push(nova(false));
    window.addEventListener("resize", tamanho);
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) requestAnimationFrame(loop); }).observe(canvas);
    function loop() {
      if (!visivel) return;
      ctx.clearRect(0, 0, w, h);
      petalas.forEach(function (p, i) {
        p.osc += 0.02; p.y += p.vy; p.x += p.vx + Math.sin(p.osc) * 0.5; p.rot += p.vr;
        if (p.y > h + 20) petalas[i] = nova(true);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.cos(p.osc)) * 0.6 + 0.4);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.cor;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Confete ---------- */
  function confete(qtd, centro) {
    if (reduzido) return;
    var canvas = $("#confetti");
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.width = innerWidth * dpr, h = canvas.height = innerHeight * dpr;
    var cores = ["#e07a5f", "#f2b134", "#e88aa0", "#9b7fc2", "#8a9a5b", "#faf6ee"];
    var ps = [];
    for (var i = 0; i < (qtd || 150); i++) {
      var ang = centro ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      var vel = (centro ? 6 : 12) + Math.random() * (centro ? 8 : 10);
      ps.push({
        x: centro ? w / 2 : w * (0.2 + Math.random() * 0.6), y: centro ? h * 0.45 : h,
        vx: Math.cos(ang) * vel * dpr, vy: Math.sin(ang) * vel * dpr,
        s: (5 + Math.random() * 6) * dpr, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        cor: cores[(Math.random() * cores.length) | 0], forma: Math.random() > 0.5,
      });
    }
    var t0 = performance.now();
    (function loop(t) {
      var vida = (t - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      ps.forEach(function (p) {
        p.vy += 0.35 * dpr; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - vida / 3.2); ctx.fillStyle = p.cor;
        if (p.forma) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, 6.28); ctx.fill(); }
        ctx.restore();
      });
      if (vida < 3.3) requestAnimationFrame(loop); else ctx.clearRect(0, 0, w, h);
    })(t0);
  }

  /* ---------- Local / mapa / agenda ---------- */
  var busca = encodeURIComponent(C.local.nome + ", " + C.local.endereco);
  $("#mapa").src = "https://www.google.com/maps?q=" + busca + "&output=embed";
  $("#btnMaps").href = "https://www.google.com/maps/search/?api=1&query=" + busca;
  $("#btnWaze").href = "https://waze.com/ul?q=" + encodeURIComponent(C.local.endereco) + "&navigate=yes";

  function salvarAgenda() {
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
      "DESCRIPTION:Cerimônia às 17h. Chegue até as 16h30!",
      "LOCATION:" + C.local.nome + " - " + C.local.endereco.replace(/,/g, "\\,"),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Amanhã é o casamento da Laís e do Vitor!", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "casamento-lais-e-vitor.ics";
    document.body.appendChild(a); a.click(); a.remove();
  }
  $("#btnAgenda").addEventListener("click", salvarAgenda);
  $("#rsvpAgenda").addEventListener("click", salvarAgenda);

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
  var CATS = {
    casa: { nome: "Casa nova", icone: "i-home" },
    lua: { nome: "Lua de mel", icone: "i-plane" },
    divertidos: { nome: "Divertido", icone: "i-smile" },
    livre: { nome: "Valor livre", icone: "i-coins" },
  };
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
    var cat = CATS[p.categoria] || CATS.casa;
    var cotas = p.total > p.cota ? Math.round(p.total / p.cota) : 1;
    a.innerHTML =
      '<div class="gift__img"><img loading="lazy" alt=""><span class="gift__tag"><svg><use href="#' + cat.icone + '"/></svg>' + cat.nome + "</span></div>" +
      '<div class="gift__body"><h3></h3>' +
      '<div class="gift__price"><span class="gift__cota">' + brl.format(p.cota) + (cotas > 1 ? "<small>/cota</small>" : "") + "</span>" +
      (cotas > 1 ? '<span class="gift__total">' + cotas + " cotas · " + brl0.format(p.total) + "</span>" : "") + "</div>" +
      '<span class="gift__cta">Quero presentear<svg><use href="#i-arrow"/></svg></span></div>';
    a.querySelector("img").src = p.img;
    a.querySelector("h3").textContent = p.titulo;
    a.setAttribute("aria-label", "Presentear: " + p.titulo + ", " + brl.format(p.cota) + (cotas > 1 ? " por cota" : "") + " (abre o MyWishlist)");
    return a;
  }

  function renderPresentes() {
    var lista = PRESENTES.filter(function (p) { return filtro === "todos" || p.categoria === filtro; });
    var limite = mostrarTodos || filtro !== "todos" ? lista.length : C.presentesIniciais;
    giftsEl.innerHTML = "";
    lista.slice(0, limite).forEach(function (p, i) { giftsEl.appendChild(cardPresente(p, i % 12)); });
    btnMais.parentElement.hidden = lista.length <= limite;
    btnMais.textContent = "Ver todos os " + lista.length + " presentes";
  }
  $$("#giftFilters .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      filtro = chip.dataset.cat;
      $$("#giftFilters .chip").forEach(function (c) {
        var ativo = c === chip;
        c.classList.toggle("is-active", ativo);
        c.setAttribute("aria-pressed", ativo);
      });
      renderPresentes();
    });
  });
  btnMais.addEventListener("click", function () { mostrarTodos = true; renderPresentes(); });
  renderPresentes();

  /* ---------- RSVP ---------- */
  if (C.rsvp.prazo) {
    var d = new Date(C.rsvp.prazo + "T12:00:00");
    $("#rsvpPrazo").innerHTML = "Por favor, confirme até <strong>" +
      d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }) +
      "</strong>. Isso ajuda muito na organização.";
  }

  var tel = $("#telefone");
  tel.addEventListener("input", function () {
    var n = tel.value.replace(/\D/g, "").slice(0, 11);
    var f = n;
    if (n.length > 2) f = "(" + n.slice(0, 2) + ") " + n.slice(2);
    if (n.length > 6) f = "(" + n.slice(0, 2) + ") " + n.slice(2, n.length - 4) + "-" + n.slice(-4);
    tel.value = f;
  });

  var form = $("#rsvpForm");
  var status = $("#rsvpStatus");
  var btn = $("#rsvpSubmit");
  function setStatus(msg, tipo) {
    status.textContent = msg;
    status.className = "form__status" + (tipo ? " form__status--" + tipo : "");
  }
  function invalido(el, ruim) {
    el.classList.remove("is-invalid");
    if (ruim) { void el.offsetWidth; el.classList.add("is-invalid"); }
    return ruim;
  }
  [form.nome, form.telefone].forEach(function (el) {
    el.addEventListener("input", function () { el.classList.remove("is-invalid"); });
  });

  function sucesso(nome, presenca) {
    var primeiro = nome.split(" ")[0];
    $("#rsvpDoneTitle").textContent = presenca === "Sim" ? "Até lá, " + primeiro + "!" : "Obrigado, " + primeiro + "!";
    $("#rsvpDoneText").textContent = presenca === "Sim"
      ? "Sua presença está confirmada. A Laís e o Vitor mal podem esperar pra celebrar com você."
      : "Recebemos sua resposta. Vamos sentir sua falta, mas obrigado por avisar!";
    $("#rsvpAgenda").hidden = presenca !== "Sim";
    form.hidden = true;
    $("#rsvpDone").hidden = false;
    if (presenca === "Sim") confete(170, false);
  }

  function planoB(dados) {
    if (!C.rsvp.whatsappReserva) return false;
    var texto =
      "*Confirmação de presença · Casamento Laís & Vitor*\n\n" +
      "Nome: " + dados.nome + "\nTelefone: " + dados.telefone + "\nVai comparecer? " + dados.presenca +
      (dados.mensagem ? "\n\nMensagem: " + dados.mensagem : "");
    window.open("https://wa.me/" + C.rsvp.whatsappReserva + "?text=" + encodeURIComponent(texto), "_blank");
    setStatus("Tivemos um problema no envio, então abrimos o WhatsApp dos noivos com sua confirmação pronta. É só tocar em enviar!", "ok");
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var dados = {
      nome: form.nome.value.trim().replace(/\s+/g, " "),
      telefone: form.telefone.value.trim(),
      presenca: form.presenca.value,
      mensagem: form.mensagem.value.trim(),
      site: form.site.value,
    };
    if (invalido(form.nome, dados.nome.split(" ").length < 2)) { form.nome.focus(); return setStatus("Por favor, informe seu nome completo.", "erro"); }
    if (invalido(form.telefone, dados.telefone.replace(/\D/g, "").length < 10)) { form.telefone.focus(); return setStatus("Confira o telefone com DDD.", "erro"); }

    btn.disabled = true;
    btn.classList.add("is-loading");
    setStatus("");

    fetch(C.rsvp.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, status: r.status, j: j }; });
      })
      .then(function (res) {
        if (res.ok) return sucesso(dados.nome, dados.presenca);
        if (res.status === 400 && res.j.erro) return setStatus(res.j.erro, "erro");
        if (!planoB(dados)) setStatus("Não conseguimos enviar agora. Tente de novo em instantes.", "erro");
      })
      .catch(function () {
        if (!planoB(dados)) setStatus("Sem conexão no momento. Verifique sua internet e tente de novo.", "erro");
      })
      .finally(function () {
        btn.disabled = false;
        btn.classList.remove("is-loading");
      });
  });

  $("#rsvpOutro").addEventListener("click", function () {
    form.reset();
    setStatus("");
    $("#rsvpDone").hidden = true;
    form.hidden = false;
    form.nome.focus();
  });

  /* ---------- Animações ao rolar ---------- */
  var timeline = $("#timeline");
  function atualizarTimeline() {
    var r = timeline.getBoundingClientRect();
    var p = (window.innerHeight * 0.7 - r.top) / r.height;
    timeline.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
  }

  // pequenos atrasos em sequência para itens lado a lado
  $$(".cards, .event__info").forEach(function (grupo) {
    $$("[data-anim]", grupo).forEach(function (el, i) { el.style.setProperty("--d", i * 0.12 + "s"); });
  });

  var alvos = $$("[data-anim], .timeline__item");
  if ("IntersectionObserver" in window && !reduzido) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("is-in"); });
  }

  // link ativo no menu
  var secoes = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    var ioNav = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$("#navMenu a").forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secoes.forEach(function (s) { ioNav.observe(s); });
  }

  onScroll();
})();
