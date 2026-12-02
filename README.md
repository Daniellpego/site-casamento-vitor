# Site de casamento · Laís & Vitor

Site do casamento de Laís e Vitor, 24 de abril de 2027, na Chácara Fênix, em Cambé - PR.
Publicado na Vercel: https://casamento-lais-e-vitor.vercel.app

## O que tem

- **Abertura com envelope**: o convidado toca no selo de cera e o convite abre (aparece uma vez por visita, com opção de pular)
- **Início**: pétalas caindo, nomes animados letra a letra e contagem regressiva
- **Nossa história**: linha do tempo que se desenha conforme a pessoa rola a página
- **Onde e quando**: horário, endereço, mapa, Google Maps, Waze e "Salvar na agenda"
- **Dicas**: chegada, estacionamento, convite individual e cores reservadas
- **Presentes**: os presentes reais da lista do MyWishlist, com foto, valor da cota e filtros. Cada card abre direto a cota no MyWishlist, que cuida do pagamento (Pix ou cartão)
- **Confirmação de presença**: grava num armazenamento **privado** da Vercel (Vercel Blob) e mostra uma tela de sucesso com confete
- **Painel dos noivos** em `/painel`: lista de confirmações com busca, filtros, contadores, link pro WhatsApp de cada convidado, remoção e download em planilha (CSV, abre no Excel)

## Configuração

| Onde | O quê |
| --- | --- |
| `js/config.js` → `rsvp.prazo` | Data limite para confirmar (`2027-03-24`) |
| `js/config.js` → `rsvp.whatsappReserva` | Opcional: número dos noivos, usado só se o servidor falhar |
| `js/config.js` → `fotos` | Fotos do casal para a galeria (arquivos em `img/fotos/`) |
| Vercel → Environment Variables → `PAINEL_SENHA` | Senha do painel dos noivos |
| Vercel → Storage | Blob store **privado** conectado ao projeto (cria `BLOB_READ_WRITE_TOKEN`) |

## Atualizar os presentes

Quando os noivos mexerem na lista do MyWishlist:

```bash
python3 scripts/atualizar_presentes.py
```

O script baixa a lista pública, atualiza `js/presentes.js` e as fotos em `img/presentes/`. Depois é só publicar de novo.

## Estrutura

```
index.html            site
painel.html           painel dos noivos
api/rsvp.js           recebe confirmações (Vercel Function)
api/painel.js         lista/remove confirmações, protegido por senha
js/config.js          configurações
js/presentes.js       presentes (gerado pelo script)
scripts/              script de atualização dos presentes
```

## Publicar

```bash
vercel deploy --prod
```

## Créditos

Fontes Great Vibes, Cormorant Garamond e Jost (Google Fonts). Ícones desenhados para o site.
