(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  var $ = function (s, el) { return (el || document).querySelector(s); };

  /* ---------- Navegação ---------- */
  var nav = $("#nav");
  var toggle = $("#navToggle");
  function onScroll() { nav.classList.toggle("nav--solid", window.scrollY > 60); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("nav--open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("no-scroll", open);
  });
  document.querySelectorAll("#navMenu a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("nav--open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    });
  });

  /* ---------- Contagem regressiva ---------- */
  var alvo = new Date(C.dataCasamento).getTime();
  var cd = {};
  document.querySelectorAll("[data-cd]").forEach(function (el) { cd[el.dataset.cd] = el; });
  function pad(n) { return String(n).padStart(2, "0"); }
  function tick() {
    var diff = alvo - Date.now();
    if (diff <= 0) {
      $("#countdown").innerHTML = '<p class="hero__date" style="letter-spacing:.1em">É hoje! 💍</p>';
      return;
    }
    cd.dias.textContent = Math.floor(diff / 864e5);
    cd.horas.textContent = pad(Math.floor(diff / 36e5) % 24);
    cd.min.textContent = pad(Math.floor(diff / 6e4) % 60);
    cd.seg.textContent = pad(Math.floor(diff / 1e3) % 60);
    setTimeout(tick, 1000);
  }
  tick();

  /* ---------- Local / mapa ---------- */
  var busca = encodeURIComponent(C.local.nome + ", " + C.local.endereco);
  $("#mapa").src = "https://www.google.com/maps?q=" + busca + "&output=embed";
  $("#btnMaps").href = "https://www.google.com/maps/search/?api=1&query=" + busca;
  $("#btnWaze").href = "https://waze.com/ul?q=" + encodeURIComponent(C.local.endereco) + "&navigate=yes";

  // Arquivo .ics para salvar na agenda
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
      "SUMMARY:Casamento Laís & Vitor 💍",
      "DESCRIPTION:Cerimônia às 17h. Chegue até as 16h30!",
      "LOCATION:" + C.local.nome + " - " + C.local.endereco.replace(/,/g, "\\,"),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Amanhã é o casamento da Laís e do Vitor!", "END:VALARM",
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

  /* ---------- Presentes / Pix ---------- */
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var giftsEl = $("#gifts");
  C.cotas.forEach(function (c, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "gift reveal";
    b.innerHTML =
      '<span class="gift__emoji" aria-hidden="true">' + c.emoji + "</span>" +
      "<h3></h3><p></p>" +
      '<span class="gift__valor">' + (c.valor ? brl.format(c.valor) : "Você escolhe") + "</span>" +
      '<span class="gift__cta">Presentear</span>';
    b.querySelector("h3").textContent = c.titulo;
    b.querySelector("p").textContent = c.descricao;
    b.addEventListener("click", function () { abrirPix(i); });
    giftsEl.appendChild(b);
  });
  $("#btnLista").href = C.listaExterna;
  $("#pixListaLink").href = C.listaExterna;

  // Gera o "Pix Copia e Cola" (padrão EMV / BR Code do Banco Central)
  function semAcento(s, max) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, "").toUpperCase().slice(0, max);
  }
  function campo(id, valor) { return id + String(valor.length).padStart(2, "0") + valor; }
  function crc16(str) {
    var crc = 0xffff;
    for (var i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (var j = 0; j < 8; j++) crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    }
    return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  }
  function gerarPix(valor, descricao) {
    var conta = campo("00", "br.gov.bcb.pix") + campo("01", C.pix.chave.trim());
    if (descricao) conta += campo("02", semAcento(descricao, 40));
    var p =
      campo("00", "01") +
      campo("26", conta) +
      campo("52", "0000") +
      campo("53", "986") +
      (valor ? campo("54", valor.toFixed(2)) : "") +
      campo("58", "BR") +
      campo("59", semAcento(C.pix.nomeRecebedor, 25)) +
      campo("60", semAcento(C.pix.cidade, 15)) +
      campo("62", campo("05", "***")) +
      "6304";
    return p + crc16(p);
  }

  var modal = $("#pixModal");
  var cotaAtual = null;
  var ultimoFoco = null;

  function renderPix(valor) {
    var code = gerarPix(valor, "Casamento Lais e Vitor");
    $("#pixCode").value = code;
    var qr = qrcode(0, "M");
    qr.addData(code);
    qr.make();
    $("#pixQr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  function abrirPix(i) {
    cotaAtual = C.cotas[i];
    ultimoFoco = document.activeElement;
    $("#pixEmoji").textContent = cotaAtual.emoji;
    $("#pixTitle").textContent = cotaAtual.titulo;
    $("#pixValor").textContent = cotaAtual.valor ? brl.format(cotaAtual.valor) : "";
    var temChave = !!(C.pix.chave && C.pix.chave.trim());
    $("#pixAviso").hidden = temChave;
    $("#pixConteudo").hidden = !temChave;
    $("#pixValorLivre").hidden = !temChave || !!cotaAtual.valor;
    $("#pixCopy").textContent = "Copiar código Pix";
    if (temChave) {
      $("#valorLivre").value = "";
      renderPix(cotaAtual.valor);
    }
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    $(".modal__close", modal).focus();
  }
  function fecharPix() {
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (ultimoFoco) ultimoFoco.focus();
  }
  modal.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) fecharPix(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) fecharPix(); });

  $("#valorLivre").addEventListener("input", function (e) {
    var digitos = e.target.value.replace(/\D/g, "").slice(0, 9);
    var v = digitos ? parseInt(digitos, 10) / 100 : 0;
    e.target.value = v ? brl.format(v) : "";
    renderPix(v || null);
  });

  $("#pixCopy").addEventListener("click", function () {
    var t = $("#pixCode");
    var btn = this;
    function ok() { btn.textContent = "Copiado! ✓"; setTimeout(function () { btn.textContent = "Copiar código Pix"; }, 2500); }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(t.value).then(ok, function () { t.select(); document.execCommand("copy"); ok(); });
    } else { t.select(); document.execCommand("copy"); ok(); }
  });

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
    if (n.length > 7) f = "(" + n.slice(0, 2) + ") " + n.slice(2, n.length - 4) + "-" + n.slice(-4);
    tel.value = f;
  });

  var form = $("#rsvpForm");
  var status = $("#rsvpStatus");
  function setStatus(msg, tipo) {
    status.textContent = msg;
    status.className = "form__status" + (tipo ? " form__status--" + tipo : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = form.nome.value.trim();
    var telefone = form.telefone.value.trim();
    var presenca = form.presenca.value;
    var mensagem = form.mensagem.value.trim();

    form.nome.classList.toggle("is-invalid", nome.split(/\s+/).length < 2);
    form.telefone.classList.toggle("is-invalid", telefone.replace(/\D/g, "").length < 10);
    if (nome.split(/\s+/).length < 2) return setStatus("Por favor, informe seu nome completo.", "erro");
    if (telefone.replace(/\D/g, "").length < 10) return setStatus("Confira o telefone com DDD.", "erro");

    var dados = { nome: nome, telefone: telefone, presenca: presenca, mensagem: mensagem, enviadoEm: new Date().toISOString() };

    if (C.rsvp.planilhaEndpoint) {
      var btn = $("#rsvpSubmit");
      btn.disabled = true;
      setStatus("Enviando...");
      fetch(C.rsvp.planilhaEndpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(dados),
      })
        .then(function () {
          form.reset();
          setStatus(presenca === "Sim"
            ? "Presença confirmada! Mal podemos esperar pra te ver lá. 💚"
            : "Recebemos sua resposta. Vamos sentir sua falta! 💚", "ok");
        })
        .catch(function () { setStatus("Não foi possível enviar. Tente novamente em instantes.", "erro"); })
        .finally(function () { btn.disabled = false; });
      return;
    }

    if (C.rsvp.whatsapp) {
      var texto =
        "*Confirmação de presença · Casamento Laís & Vitor*\n\n" +
        "Nome: " + nome + "\n" +
        "Telefone: " + telefone + "\n" +
        "Vai comparecer? " + presenca +
        (mensagem ? "\n\nMensagem: " + mensagem : "");
      window.open("https://wa.me/" + C.rsvp.whatsapp + "?text=" + encodeURIComponent(texto), "_blank");
      setStatus("Abrimos o WhatsApp com sua confirmação. É só tocar em enviar!", "ok");
      return;
    }

    setStatus("A confirmação de presença ainda não está disponível. Volte em breve!", "erro");
  });

  /* ---------- Animação ao rolar ---------- */
  document.querySelectorAll(".timeline__item, .card, .dresscode, .event, .form").forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("reveal--in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("reveal--in"); });
  }
})();
