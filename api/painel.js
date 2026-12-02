// Painel dos noivos: lista (e remove) confirmações. Protegido pela senha em PAINEL_SENHA.
import { createHash, timingSafeEqual } from "node:crypto";
import { list, get, del } from "@vercel/blob";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const hash = (s) => createHash("sha256").update(String(s)).digest();
function senhaOk(senha) {
  const certa = process.env.PAINEL_SENHA;
  if (!certa || !senha) return false;
  return timingSafeEqual(hash(senha), hash(certa));
}

async function lerTodos() {
  const blobs = [];
  let cursor;
  do {
    const r = await list({ prefix: "rsvp/", cursor, limit: 1000 });
    blobs.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);

  const itens = await Promise.all(
    blobs.map(async (b) => {
      try {
        const r = await get(b.pathname, { access: "private", useCache: false });
        if (!r || r.statusCode !== 200) return null;
        const dados = JSON.parse(await new Response(r.stream).text());
        return { id: b.pathname, ...dados };
      } catch {
        return null;
      }
    })
  );
  return itens.filter(Boolean).sort((a, b) => (b.recebidoEm || "").localeCompare(a.recebidoEm || ""));
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false });
  }

  if (!senhaOk(body.senha)) {
    await new Promise((r) => setTimeout(r, 800)); // atrasa tentativas de adivinhar a senha
    return json(401, { ok: false, erro: "Senha incorreta." });
  }

  try {
    if (body.acao === "remover" && typeof body.id === "string" && body.id.startsWith("rsvp/")) {
      await del(body.id);
    }
    return json(200, { ok: true, confirmacoes: await lerTodos() });
  } catch (e) {
    console.error("Falha no painel", e);
    return json(500, { ok: false, erro: "Erro ao carregar as confirmações." });
  }
}
