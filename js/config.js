/*
 * CONFIGURAÇÃO DO SITE
 * ------------------------------------------------------------------
 * Tudo que costuma mudar fica aqui. Não precisa mexer no HTML.
 */
window.SITE_CONFIG = {
  noivos: "Laís & Vitor",

  // Data e hora da cerimônia (horário de Brasília)
  dataCasamento: "2027-04-24T17:00:00-03:00",

  local: {
    nome: "Chácara Fênix",
    endereco: "Av. Fabiano Dias Vector, 17 - Chácara Santa Maria, Cambé - PR, 86189-000",
  },

  rsvp: {
    // Data limite para confirmar, no formato "AAAA-MM-DD". Deixe "" enquanto não decidirem.
    prazo: "",

    // Número que recebe as confirmações pelo WhatsApp (só dígitos, com 55 + DDD).
    // Ex.: "5543999999999"
    whatsapp: "",

    // OPCIONAL: URL do Google Apps Script que grava as respostas numa planilha
    // (veja apps-script/README.md). Se preenchido, o formulário envia para a planilha
    // em vez de abrir o WhatsApp.
    planilhaEndpoint: "",
  },

  pix: {
    // Chave Pix dos noivos (CPF, e-mail, telefone com +55 ou chave aleatória)
    chave: "",
    // Nome do recebedor (como está no banco, até 25 letras) e cidade (até 15 letras)
    nomeRecebedor: "Vitor Gazola",
    cidade: "Cambe",
  },

  // Lista de presentes externa (já existente)
  listaExterna: "https://app.mywishlist.co/vitorgazola/casamento-lais-e-vitor",

  // Cotas de presente pagas via Pix. "valor: null" = convidado escolhe o valor.
  cotas: [
    { emoji: "🧺", titulo: "Cesta de boas-vindas", descricao: "Uma homenagem à cesta que fez essa história recomeçar.", valor: 120 },
    { emoji: "🍝", titulo: "Jantar a dois na lua de mel", descricao: "Massa, vinho e nenhuma preocupação.", valor: 250 },
    { emoji: "✈️", titulo: "Passagem pra Laís não viajar sozinha", descricao: "Da última vez ela foi pra Itália sem o Vitor. Nunca mais.", valor: 400 },
    { emoji: "☕", titulo: "Café da manhã no hotel", descricao: "Pra começar o dia de casados do jeito certo.", valor: 90 },
    { emoji: "🍕", titulo: "Pizza da primeira noite em casa", descricao: "Sem louça pra lavar, porque ninguém é de ferro.", valor: 80 },
    { emoji: "💆", titulo: "Massagem pós-festa", descricao: "Depois de dançar a noite inteira, vamos precisar.", valor: 180 },
    { emoji: "🛏️", titulo: "Upgrade de quarto", descricao: "Aquele com vista que a gente fingiu que não queria.", valor: 500 },
    { emoji: "⛽", titulo: "Tanque cheio pra viagem", descricao: "Estrada, playlist boa e o tanque pago por você.", valor: 200 },
    { emoji: "🙊", titulo: "Paz conjugal por 1 mês", descricao: "Patrocine 30 dias sem discussão sobre quem lava a louça.", valor: 150 },
    { emoji: "🎁", titulo: "Valor livre", descricao: "Você escolhe quanto quer dar. Todo carinho é bem-vindo.", valor: null },
  ],

  // Fotos do casal para a galeria (coloque os arquivos em img/fotos/).
  // Enquanto a lista estiver vazia, a seção de galeria não aparece.
  // Ex.: { src: "img/fotos/01.jpg", alt: "Laís e Vitor na praia" }
  fotos: [],
};
