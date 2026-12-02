# Site de casamento · Laís & Vitor

Site do casamento de Laís e Vitor, 24 de abril de 2027, na Chácara Fênix, em Cambé - PR.
A confirmação de presença é feita pela assessoria, fora do site.
Publicado na Vercel: https://casamento-lais-e-vitor.vercel.app

## O que tem

- **Abertura com convite**: envelope fechado com selo de cera; ao tocar, abre, o cartão sobe e o convite completo aparece (uma vez por visita, com opção de pular)
- **Início**: pétalas caindo, nomes animados letra a letra e contagem regressiva
- **Nossa história**: linha do tempo que se desenha conforme a pessoa rola a página
- **Onde e quando**: horário, endereço, mapa, Google Maps, Waze e "Salvar na agenda"
- **Dicas**: chegada, estacionamento, convite individual e cores reservadas
- **Presentes**: os presentes reais da lista do MyWishlist, com foto, valor da cota e filtros. Cada card abre direto a cota no MyWishlist, que cuida do pagamento (Pix ou cartão)

## Configuração

| Onde | O quê |
| --- | --- |
| `js/config.js` → `fotos` | Fotos do casal para a galeria (arquivos em `img/fotos/`) |

## Atualizar os presentes

Quando os noivos mexerem na lista do MyWishlist:

```bash
python3 scripts/atualizar_presentes.py
```

O script baixa a lista pública, atualiza `js/presentes.js` e as fotos em `img/presentes/`. Depois é só publicar de novo.

## Estrutura

```
index.html            site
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
