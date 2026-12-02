(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var senha = "";
  var dados = [];
  var filtro = "todos";
  try { senha = sessionStorage.getItem("painel-senha") || ""; } catch (e) {}

  function chamar(corpo) {
    return fetch("/api/painel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ senha: senha }, corpo || {})),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) throw new Error("senha");
        if (!r.ok || !j.ok) throw new Error(j.erro || "Erro ao carregar.");
        return j.confirmacoes;
      });
    });
  }

  function mostrarPainel(lista) {
    dados = lista;
    $("#login").hidden = true;
    $("#dash").hidden = false;
    render();
    $("#atualizado").textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  function entrar() {
    $("#loginBtn").disabled = true;
    $("#loginErro").textContent = "";
    chamar()
      .then(function (lista) {
        try { sessionStorage.setItem("painel-senha", senha); } catch (e) {}
        mostrarPainel(lista);
      })
      .catch(function (e) {
        try { sessionStorage.removeItem("painel-senha"); } catch (x) {}
        $("#login").hidden = false;
        $("#dash").hidden = true;
        $("#loginErro").textContent = e.message === "senha" ? "Senha incorreta." : e.message;
      })
      .finally(function () { $("#loginBtn").disabled = false; });
  }

  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    senha = $("#senha").value;
    entrar();
  });
  $("#btnAtualizar").addEventListener("click", entrar);
  $("#btnSair").addEventListener("click", function () {
    senha = "";
    try { sessionStorage.removeItem("painel-senha"); } catch (e) {}
    location.reload();
  });

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    var sim = dados.filter(function (d) { return d.presenca === "Sim"; }).length;
    $("#stSim").textContent = sim;
    $("#stNao").textContent = dados.length - sim;
    $("#stTotal").textContent = dados.length;
    $("#stMsg").textContent = dados.filter(function (d) { return d.mensagem; }).length;

    var q = $("#busca").value.trim().toLowerCase();
    var qd = q.replace(/\D/g, "");
    var lista = dados.filter(function (d) {
      if (filtro !== "todos" && d.presenca !== filtro) return false;
      if (!q) return true;
      return d.nome.toLowerCase().indexOf(q) >= 0 || (qd && d.telefone.replace(/\D/g, "").indexOf(qd) >= 0);
    });

    $("#vazio").hidden = lista.length > 0;
    $("#lista").innerHTML = lista.map(function (d) {
      var digitos = d.telefone.replace(/\D/g, "");
      var wa = "https://wa.me/" + (digitos.length <= 11 ? "55" : "") + digitos;
      var quando = d.recebidoEm ? new Date(d.recebidoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
      return '<li class="pessoa' + (d.presenca === "Sim" ? "" : " pessoa--nao") + '">' +
        '<span class="pessoa__badge">' + (d.presenca === "Sim" ? "✓" : "✕") + "</span>" +
        '<span class="pessoa__nome">' + esc(d.nome) + "</span>" +
        '<button class="pessoa__del" data-id="' + esc(d.id) + '" type="button">remover</button>' +
        '<span class="pessoa__meta"><a href="' + wa + '" target="_blank" rel="noopener">' + esc(d.telefone) + "</a> · " + esc(quando) + "</span>" +
        (d.mensagem ? '<p class="pessoa__msg">“' + esc(d.mensagem) + "”</p>" : "") +
        "</li>";
    }).join("");
  }

  $("#busca").addEventListener("input", render);
  document.querySelectorAll("#segFiltro button").forEach(function (b) {
    b.addEventListener("click", function () {
      filtro = b.dataset.f;
      document.querySelectorAll("#segFiltro button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      render();
    });
  });

  $("#lista").addEventListener("click", function (e) {
    var b = e.target.closest(".pessoa__del");
    if (!b) return;
    var nome = b.parentElement.querySelector(".pessoa__nome").textContent;
    if (!confirm("Remover a confirmação de " + nome + "?")) return;
    chamar({ acao: "remover", id: b.dataset.id }).then(mostrarPainel).catch(function (er) { alert(er.message); });
  });

  $("#btnCsv").addEventListener("click", function () {
    var linhas = [["Nome", "Telefone", "Vai?", "Mensagem", "Recebido em"]].concat(dados.map(function (d) {
      return [d.nome, d.telefone, d.presenca, d.mensagem || "", d.recebidoEm ? new Date(d.recebidoEm).toLocaleString("pt-BR") : ""];
    }));
    var csv = linhas.map(function (l) {
      return l.map(function (c) {
        c = String(c);
        if (/^[=+\-@]/.test(c)) c = "'" + c;
        return '"' + c.replace(/"/g, '""') + '"';
      }).join(";");
    }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "confirmacoes-lais-e-vitor.csv";
    document.body.appendChild(a); a.click(); a.remove();
  });

  if (senha) entrar();
})();
