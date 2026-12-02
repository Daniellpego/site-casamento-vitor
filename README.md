# Site de casamento · Laís & Vitor

Site estático (HTML, CSS e JavaScript puro, sem build) para o casamento de Laís e Vitor,
24 de abril de 2027, na Chácara Fênix, em Cambé - PR.

## Seções

- **Início**: monograma, nomes, data e contagem regressiva
- **Nossa história**: linha do tempo de 2017 até o casamento
- **Galeria**: aparece automaticamente quando houver fotos cadastradas
- **Onde e quando**: horário, endereço, mapa, botões para Google Maps, Waze e "Salvar na agenda"
- **Dicas para os convidados**: chegada, estacionamento, convite individual e cores reservadas
- **Presentes**: cotas pagas via Pix (QR Code e "Copia e Cola" gerados no próprio site) e link para a lista no MyWishlist
- **Confirme sua presença**: nome, telefone, se vai ou não, e mensagem para os noivos

## O que falta preencher

Tudo fica em [`js/config.js`](js/config.js):

| Campo | O que é |
| --- | --- |
| `pix.chave` | Chave Pix dos noivos. Enquanto estiver vazia, as cotas mostram um aviso e o link da lista. |
| `pix.nomeRecebedor` / `pix.cidade` | Nome e cidade do titular da conta (aparecem no app do banco) |
| `rsvp.whatsapp` | Número que recebe as confirmações (ex.: `5543999999999`) |
| `rsvp.prazo` | Data limite para confirmar, no formato `2027-03-24` |
| `rsvp.planilhaEndpoint` | Opcional: grava as confirmações numa planilha do Google ([como configurar](apps-script/README.md)) |
| `cotas` | Lista de cotas de presente (nome, descrição, valor) |
| `fotos` | Fotos do casal para a galeria (coloque os arquivos em `img/fotos/`) |

## Ver no computador

Basta abrir o `index.html` no navegador.

## Publicar

Funciona em qualquer hospedagem de site estático:

- **Vercel**: importe o repositório em vercel.com, sem configurar nada (framework "Other").
- **GitHub Pages**: Settings > Pages > Deploy from branch > `main` / raiz.

Depois de publicar com o domínio definitivo, troque `img/og-image.jpg` na tag
`og:image` do `index.html` pelo endereço completo
(ex.: `https://casamentolaisevitor.com/img/og-image.jpg`) para a prévia aparecer certinho no WhatsApp.

## Créditos

- Geração de QR Code: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licença MIT), em `js/vendor/`.
- Fontes: Great Vibes, Cormorant Garamond e Jost (Google Fonts).
