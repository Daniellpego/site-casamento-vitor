// Recebe a confirmação de presença e guarda num Vercel Blob PRIVADO.
// Cada convidado vira um arquivo; se a mesma pessoa reenviar, a resposta é atualizada.
import { put } from "@vercel/blob";

const limpar = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const slug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

export async function POST(request) {
  let dados;
  try {
    dados = await request.json();
  } catch {
    return json(400, { ok: false, erro: "Dados inválidos." });
  }

  // Campo invisível: robôs preenchem, pessoas não
  if (dados.site) return json(200, { ok: true });

  const nome = limpar(dados.nome, 120).replace(/\s+/g, " ");
  const telefone = limpar(dados.telefone, 30);
  const digitos = telefone.replace(/\D/g, "");
  const presenca = dados.presenca === "Não" ? "Não" : "Sim";
  const mensagem = limpar(dados.mensagem, 1500);

  if (nome.split(" ").length < 2) return json(400, { ok: false, erro: "Informe o nome completo." });
  if (digitos.length < 10 || digitos.length > 13) return json(400, { ok: false, erro: "Confira o telefone com DDD." });

  const registro = {
    nome,
    telefone,
    presenca,
    mensagem,
    recebidoEm: new Date().toISOString(),
  };

  try {
    await put(`rsvp/${digitos}-${slug(nome)}.json`, JSON.stringify(registro), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } catch (e) {
    console.error("Falha ao salvar RSVP", e);
    return json(500, { ok: false, erro: "Não conseguimos salvar agora. Tente de novo em instantes." });
  }

  return json(200, { ok: true });
}
