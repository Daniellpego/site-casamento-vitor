/*
 * CONFIGURAÇÃO DO SITE
 * ------------------------------------------------------------------
 * Tudo que costuma mudar fica aqui. Não precisa mexer no HTML.
 * A lista de presentes fica em js/presentes.js (gerada a partir do MyWishlist).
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

    // Para onde o formulário envia (função da Vercel que guarda no banco privado).
    endpoint: "/api/rsvp",

    // OPCIONAL: número dos noivos (55 + DDD + número, só dígitos). Se o servidor
    // ficar fora do ar, o convidado consegue confirmar pelo WhatsApp como plano B.
    whatsappReserva: "",
  },

  // Lista de presentes no MyWishlist (pagamento por Pix ou cartão)
  listaPresentes: "https://app.mywishlist.co/vitorgazola/casamento-lais-e-vitor",

  // Quantos presentes aparecem antes do botão "Ver todos"
  presentesIniciais: 8,

  // Fotos do casal para a galeria (coloque os arquivos em img/fotos/).
  // Enquanto a lista estiver vazia, a seção de galeria não aparece.
  // Ex.: { src: "img/fotos/01.jpg", alt: "Laís e Vitor na praia" }
  fotos: [],
};
