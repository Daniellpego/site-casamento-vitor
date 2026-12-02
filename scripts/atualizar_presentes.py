#!/usr/bin/env python3
"""
Atualiza a lista de presentes do site a partir da lista pública do MyWishlist.

Uso (na raiz do repositório):
    python3 scripts/atualizar_presentes.py

Gera js/presentes.js e baixa as fotos para img/presentes/.
Rode de novo sempre que os noivos adicionarem/alterarem presentes no MyWishlist.
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import urllib.parse

LISTA = "https://app.mywishlist.co/vitorgazola/casamento-lais-e-vitor"
BASE = "https://app.mywishlist.co"
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Palavras-chave -> categoria (a primeira que bater vence)
CATEGORIAS = [
    ("lua", ["lua de mel", "hotel", "malas", "spa", "passeio"]),
    ("divertidos", ["não dei nada", "cuecas", "razão", "ressaca", "petshop", "boletinho",
                    "condomínio", "deus tocou", "padrinhos", "amigos"]),
    ("livre", ["qualquer valor", "presentão"]),
]

# Presentes que aparecem primeiro (por trecho do nome)
DESTAQUES = ["Sofá", "Cuecas", "Contribuições - Lua", "PetShop", "Coberta", "Geladeira",
             "Diária", "não dei nada"]

CORRECOES = {"Móbilia": "Mobília"}


def baixar(url, destino=None):
    cmd = ["curl", "-sSL", "--max-time", "40", "-A", "Mozilla/5.0"]
    if destino:
        cmd += ["-o", destino]
    cmd.append(url)
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        sys.exit("Falha ao baixar " + url + ": " + r.stderr.decode())
    return r.stdout.decode("utf-8", "replace")


def brl(txt):
    return float(txt.replace(".", "").replace(",", "."))


def categoria(nome):
    n = nome.lower()
    for cat, chaves in CATEGORIAS:
        if any(c in n for c in chaves):
            return cat
    return "casa"


def main():
    s = baixar(LISTA)
    fim = s.find("Mensagens dos convidados")
    if fim > 0:
        s = s[:fim]

    padrao = re.compile(
        r'<img alt="([^"]+)"[^>]*?src="([^"]*%2Fgift%2F[^"]*)"'
        r'|href="(/vitorgazola/casamento-lais-e-vitor/gifts/[^"]+/reserve)"'
    )
    itens, atual = [], None
    for m in padrao.finditer(s):
        if m.group(1):
            src = html.unescape(m.group(2))
            img = urllib.parse.unquote(re.search(r"url=([^&]+)", src).group(1))
            atual = {"titulo": html.unescape(m.group(1)), "img": img, "ini": m.start()}
        elif atual:
            atual["link"] = BASE + m.group(3)
            atual["fim"] = m.start()
            itens.append(atual)
            atual = None

    os.makedirs(os.path.join(RAIZ, "img", "presentes"), exist_ok=True)
    vistos, presentes = set(), []
    for it in itens:
        trecho = html.unescape(re.sub(r"<[^>]+>", " ", s[it["ini"]:it["fim"]]))
        valores = re.findall(r"R\$\s*([\d.]+,\d\d)", trecho)
        if len(valores) < 3:
            continue
        titulo = it["titulo"]
        for a, b in CORRECOES.items():
            titulo = titulo.replace(a, b)
        if titulo in vistos:  # remove duplicados (ex.: "Spa" aparece 2x)
            continue
        vistos.add(titulo)

        nome = hashlib.md5(it["img"].encode()).hexdigest()[:10] + ".webp"
        arq = os.path.join(RAIZ, "img", "presentes", nome)
        if not os.path.exists(arq):
            url = BASE + "/_next/image?url=" + urllib.parse.quote(it["img"], safe="") + "&w=384&q=75"
            baixar(url, arq)

        presentes.append({
            "titulo": titulo,
            "cota": brl(valores[0]),
            "arrecadado": brl(valores[1]),
            "total": brl(valores[2]),
            "img": "img/presentes/" + nome,
            "link": it["link"],
            "categoria": categoria(titulo),
        })

    def ordem(p):
        for i, d in enumerate(DESTAQUES):
            if d.lower() in p["titulo"].lower():
                return i
        return len(DESTAQUES)

    presentes.sort(key=ordem)

    saida = os.path.join(RAIZ, "js", "presentes.js")
    with open(saida, "w", encoding="utf-8") as f:
        f.write("/* Gerado por scripts/atualizar_presentes.py a partir do MyWishlist. Não edite à mão. */\n")
        f.write("window.PRESENTES = ")
        json.dump(presentes, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print(f"{len(presentes)} presentes salvos em js/presentes.js")


if __name__ == "__main__":
    main()
