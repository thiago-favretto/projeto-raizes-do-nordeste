const state = {
  unidadeSelecionada: null,
  carrinho: [],
  usuarioLogado: null,
  usuariosCadastrados: [{ usuario: 'admin@email.com', senha: '123', nome: 'Administrador', email: 'admin@email.com', pontos: 100 }],
  consentimentoLGPD: false,
  pedidoAtual: null,
  usarPontos: false,
  subtotalCarrinho: 0,
  descontoFidelidade: 0,
  totalPedido: 0,
  subtotalPedido: 0,
  historicoPedidos: []     
};

const unidades = [
  "Fortaleza - CE",
  "Recife - PE",
  "Salvador - BA",
  "São Luís - MA",
  "Maceió - AL",
  "Natal - RN",
  "Teresina - PI",
  "São Paulo - SP",
  "Rio de Janeiro - RJ",
  "Belo Horizonte - MG"
];

const produtoCardapio = [
  {
    id: 1,
    nome: "Baião de Dois",
    preco: 32.90,
    descricao: "Arroz com feijão fradinho, queijo coalho, carne seca desfiada e cheiro verde.",
    midia: "assets/midia/baiao-de-dois.png"
  },
  {
    id: 2,
    nome: "Carne de Sol com Macaxeira",
    preco: 45.00,
    descricao: "Carne de sol grelhada servida com macaxeira cozida e manteiga de garrafa.",
    midia: "assets/midia/carne-de-sol-com-macaxeira.png"
  },
  {
    id: 3,
    nome: "Moqueca de Peixe",
    preco: 52.90,
    descricao: "Peixe cozido lentamente no leite de coco com pimentões, coentro e dendê.",
    midia: "assets/midia/moqueca-de-peixe.png"
  },
  {
    id: 4,
    nome: "Escondidinho de Carne Seca",
    preco: 38.50,
    descricao: "Purê de macaxeira cremoso gratinado com carne seca desfiada e queijo coalho.",
    midia: "assets/midia/escondidinho-de-carne-seca.png"
  },
  {
    id: 5,
    nome: "Arrumadinho",
    preco: 28.90,
    descricao: "Feijão verde, carne de sol, farofa de manteiga e vinagrete.",
    midia: "assets/midia/arrumadinho.png"
  },
  {
    id: 6,
    nome: "Acarajé",
    preco: 22.00,
    descricao: "Bolinho de feijão fradinho frito no dendê, recheado com vatapá, caruru e salada.",
    midia: "assets/midia/acaraje.png"
  },
  {
    id: 7,
    nome: "Sarapatel",
    preco: 35.90,
    descricao: "Cozido de miúdos suínos com temperos fortes, servido com arroz branco.",
    midia: "assets/midia/sarapatel.png"
  },
  {
    id: 8,
    nome: "Panelada",
    preco: 33.50,
    descricao: "Ensopado de bucho bovino com legumes e especiarias típicas.",
    midia: "assets/midia/panelada.png"
  },
  {
    id: 9,
    nome: "Macaxeira Frita",
    preco: 16.00,
    descricao: "Porção de macaxeira crocante temperada com sal grosso.",
    midia: "assets/midia/macaxeira-frita.png"
  },
  {
    id: 10,
    nome: "Pamonha",
    preco: 12.00,
    descricao: "Pamonha de milho verde cozida na palha, doce ou salgada.",
    midia: "assets/midia/pamonha.png",
    promocao: true 
  },
  {
    id: 11,
    nome: "Cuscuz Nordestino",
    preco: 14.50,
    descricao: "Cuscuz de milho amarelo com leite de coco, servido com manteiga.",
    midia: "assets/midia/cuscuz-nordestino.png"
  },
  {
    id: 12,
    nome: "Tapioca Recheada",
    preco: 18.00,
    descricao: "Tapioca de goma fresca com recheio de queijo coalho ou carne seca.",
    midia: "assets/midia/tapioca-recheada.png"
  },
  {
    id: 13,
    nome: "Suco de Caju",
    preco: 9.00,
    descricao: "Suco natural de caju, geladinho e sem açúcar.",
    midia: "assets/midia/suco-de-caju.png"
  },
  {
    id: 14,
    nome: "Coco Gelado",
    preco: 10.00,
    descricao: "Água de coco verde servida no próprio fruto.",
    midia: "assets/midia/coco-gelado.png",
    promocao: true 
  },
  {
    id: 15,
    nome: "Suco de Limão",
    preco: 9.00,
    descricao: "Suco de Limão gelado feito no dia.",
    midia: "assets/midia/suco-de-limao.png"
  },
  {
    id: 16,
    nome: "Refrigerante Regional",
    preco: 7.00,
    descricao: "Guaraná Jesus ou São Geraldo, bem gelado.",
    midia: "assets/midia/refrigerante.png"
  },
  {
    id: 17,
    nome: "Caldo de Cana",
    preco: 8.50,
    descricao: "Caldo de cana moído na hora, puro ou com limão.",
    midia: "assets/midia/caldo-de-cana.png"
  },
  {
    id: 18,
    nome: "Bolo de Rolo",
    preco: 14.00,
    descricao: "Fatia fina de bolo de rolo recheado com goiabada cremosa.",
    midia: "assets/midia/bolo-de-rolo.png",
    promocao: true 
  },
  {
    id: 19,
    nome: "Cartola",
    preco: 16.50,
    descricao: "Banana frita com queijo manteiga, canela e açúcar.",
    midia: "assets/midia/cartola.png"
  },
  {
    id: 20,
    nome: "Queijadinha",
    preco: 10.00,
    descricao: "Docinho de coco com queijo, assado até dourar.",
    midia: "assets/midia/queijadinha.png",
    promocao: true 
  }
];
