"use strict";
(function () {
  var form = document.getElementById("form");
  var botao = document.getElementById("enviar");
  var aviso = document.getElementById("aviso");
  var pronto = document.getElementById("pronto");
  var EMAIL = /^[a-z0-9][a-z0-9._%+\-]*@[a-z0-9](?:[a-z0-9\-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9\-]*[a-z0-9])?)*\.[a-z]{2,24}$/i;

  function campo(id) { return document.getElementById(id); }

  function conferir(id) {
    var el = campo(id), v = el.value.trim(), msg = "";
    if (id === "email") msg = EMAIL.test(v) ? "" : "Confira o e-mail. Exemplo: nome@empresa.com.br";
    else if (v.length < 2) msg = id === "nome" ? "Escreva seu nome." : "Escreva o nome da sua empresa.";
    campo("erro-" + id).textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  function baixar() {
    document.querySelectorAll(".arquivo").forEach(function (a, i) {
      setTimeout(function () { a.click(); }, i * 900);
    });
  }

  ["nome", "email", "empresa"].forEach(function (id) {
    campo(id).addEventListener("input", function () {
      if (this.getAttribute("aria-invalid") === "true") conferir(id);
    });
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (botao.disabled) return;
    aviso.textContent = "";
    var ruins = ["nome", "email", "empresa"].filter(function (id) { return !conferir(id); });
    if (ruins.length) { campo(ruins[0]).focus(); return; }

    botao.disabled = true;
    botao.textContent = "Enviando...";
    var corte = new AbortController();
    var relogio = setTimeout(function () { corte.abort(); }, 25000);
    try {
      if (!window.VIO_ENDPOINT) throw new Error("endpoint não configurado");
      // Texto simples: evita a consulta prévia de CORS, que o Apps Script não responde.
      var r = await fetch(window.VIO_ENDPOINT, {
        method: "POST",
        credentials: "omit",
        signal: corte.signal,
        body: JSON.stringify({
          nome: campo("nome").value.trim(),
          email: campo("email").value.trim(),
          empresa: campo("empresa").value.trim(),
          novidades: campo("novidades").checked,
          site: campo("site").value
        })
      });
      var j = await r.json();
      if (!r.ok || !j.ok) throw new Error("recusado");
      form.hidden = true;
      pronto.hidden = false;
      pronto.focus();
      baixar();
    } catch (err) {
      console.error(err);
      aviso.textContent = "Não conseguimos registrar seus dados agora. Tente de novo em um minuto ou escreva para contato@viofuturo.com.br.";
    } finally {
      clearTimeout(relogio);
      botao.disabled = false;
      botao.textContent = "Baixar infográficos";
    }
  });
})();
