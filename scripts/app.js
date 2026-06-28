// navega entre telas e já renderiza o que precisa
function mostrarTela(idTela) {
  const todasAsTelas = document.querySelectorAll('.tela');
  todasAsTelas.forEach(tela => tela.classList.add('hidden'));

  const telaAlvo = document.getElementById(idTela);
  if (telaAlvo) telaAlvo.classList.remove('hidden');

  if (idTela === 'tela-cardapio') {
    const infoUnidade = document.getElementById('info-unidade');
    if (infoUnidade) {
      infoUnidade.textContent = '📦 Unidade: ' + (state.unidadeSelecionada || 'Não selecionada');
    }
    renderizarCardapio();
  }

  if (idTela === 'tela-carrinho') {
    renderizarCarrinho();
  }
  if (idTela === 'tela-fidelidade') {
  atualizarTelaFidelidade();
  }
  if (idTela === 'tela-acompanhamento') {
  renderizarAcompanhamento();
  }
  if (idTela === 'tela-conta') {
  preencherTelaConta();
  }
}

function carregarUnidades() {
  const select = document.getElementById('select-unidade');
  unidades.forEach(cidade => {
    const option = document.createElement('option');
    option.value = cidade;
    option.textContent = cidade;
    select.appendChild(option);
  });
}

function confirmarUnidade() {
  const select = document.getElementById('select-unidade');
  if (!select.value) {
    alert('Por favor, selecione uma unidade!');
    return;
  }
  state.unidadeSelecionada = select.value;
  console.log('Unidade selecionada:', state.unidadeSelecionada);
  mostrarTela('tela-cardapio');
}

// cardápio
function renderizarCardapio() {
  const container = document.getElementById('container-cardapio');
  container.innerHTML = produtoCardapio.map(item => `
    <div class="bg-white rounded-lg shadow p-4 flex flex-col relative">
      ${item.promocao ? '<span class="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">Promoção do Dia</span>' : ''}
      <img src="${item.midia}" alt="${item.nome}" class="w-full h-40 object-cover rounded mb-2">
      <h3 class="font-bold text-lg">${item.nome}</h3>
      <p class="text-gray-600 text-sm flex-1">${item.descricao}</p>
      <div class="flex justify-between items-center mt-3">
        <span class="text-green-700 font-bold text-xl">R$ ${item.preco.toFixed(2)}</span>
        <button onclick="adicionarAoCarrinho(${item.id})"
                class="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">
          + Adicionar
        </button>
      </div>
    </div>
  `).join('');
}

// carrinho
function adicionarAoCarrinho(idProduto) {
  const produto = produtoCardapio.find(p => p.id === idProduto);
  if (!produto) return;

  const itemExistente = state.carrinho.find(item => item.id === idProduto);
  if (itemExistente) {
    itemExistente.quantidade++;
  } else {
    state.carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      quantidade: 1,
      midia: produto.midia
    });
  }
  atualizarContadorCarrinho();
}

function atualizarContadorCarrinho() {
  const totalItens = state.carrinho.reduce((soma, item) => soma + item.quantidade, 0);
  const span = document.getElementById('contador-carrinho');
  if (span) span.textContent = totalItens;
}

function renderizarCarrinho() {
  const container = document.getElementById('itens-carrinho');
  const totalEl = document.getElementById('total-carrinho');

  if (state.carrinho.length === 0) {
    container.innerHTML = '<p class="text-center text-gray-500">Carrinho vazio.</p>';
    totalEl.textContent = 'R$ 0,00';
    return;
  }

  let subtotal = 0;
  container.innerHTML = state.carrinho.map((item, index) => {
    const itemTotal = item.preco * item.quantidade;
    subtotal += itemTotal;
    return `
      <div class="flex justify-between items-center bg-white p-3 rounded shadow">
        <div>
          <p class="font-semibold">${item.nome}</p>
          <p class="text-sm text-gray-600">R$ ${item.preco.toFixed(2)} cada</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="alterarQuantidade(${index}, -1)" class="bg-gray-200 px-2 rounded">-</button>
          <span>${item.quantidade}</span>
          <button onclick="alterarQuantidade(${index}, 1)" class="bg-gray-200 px-2 rounded">+</button>
          <button onclick="removerItem(${index})" class="text-red-500 ml-2">🗑</button>
        </div>
        <span class="font-bold">R$ ${itemTotal.toFixed(2)}</span>
      </div>
    `;
  }).join('');

  //aplicar desconto de fidelidade se habilitado
  let desconto = 0;
  if (state.usarPontos && state.usuarioLogado && state.usuarioLogado.pontos > 0) {
    const maxDesconto = subtotal;
    const pontosDisponiveis = state.usuarioLogado.pontos;
    const descontoPossivel = Math.min(pontosParaReais(pontosDisponiveis), maxDesconto);
    desconto = descontoPossivel;
  }

  const total = subtotal - desconto;
  totalEl.textContent = `R$ ${total.toFixed(2)}`;

  // Atualizar informações do checkbox de pontos
  if (state.usuarioLogado) {
    document.getElementById('pontos-disponiveis').textContent = state.usuarioLogado.pontos;
    document.getElementById('pontos-valor').textContent = pontosParaReais(state.usuarioLogado.pontos).toFixed(2);
  }
  state.subtotalCarrinho = subtotal;
  state.descontoFidelidade = desconto;
}

function alterarQuantidade(index, qtd) {
  state.carrinho[index].quantidade += qtd;
  if (state.carrinho[index].quantidade <= 0) {
    state.carrinho.splice(index, 1);
  }
  renderizarCarrinho();
  atualizarContadorCarrinho();
}

function removerItem(index) {
  state.carrinho.splice(index, 1);
  renderizarCarrinho();
  atualizarContadorCarrinho();
}
// tela de pedidos
function finalizarPedido() {
  if (state.carrinho.length === 0) {
    alert('Seu carrinho está vazio!');
    return;
  }

  if (!state.usuarioLogado) {
    mostrarTela('tela-login');
    return;
  }

  mostrarResumoPedido();
}

function mostrarResumoPedido() {
  const resumoItens = document.getElementById('resumo-itens');
  const resumoSubtotal = document.getElementById('resumo-subtotal');
  const linhaDesconto = document.getElementById('linha-desconto-fidelidade');
  const resumoDesconto = document.getElementById('resumo-desconto-fidelidade');
  const resumoTotal = document.getElementById('resumo-total');

  let subtotal = 0;
  resumoItens.innerHTML = state.carrinho.map(item => {
    const itemTotal = item.preco * item.quantidade;
    subtotal += itemTotal;
    return `<p>${item.quantidade}x ${item.nome} - R$ ${itemTotal.toFixed(2)}</p>`;
  }).join('');

  // Recupera desconto calculado no carrinho
  const desconto = state.descontoFidelidade || 0;
  const total = subtotal - desconto;

  resumoSubtotal.textContent = `R$ ${subtotal.toFixed(2)}`;
  if (desconto > 0) {
    resumoDesconto.textContent = `- R$ ${desconto.toFixed(2)}`;
    linhaDesconto.classList.remove('hidden');
  } else {
    linhaDesconto.classList.add('hidden');
  }
  resumoTotal.textContent = `R$ ${total.toFixed(2)}`;

  state.totalPedido = total;
  state.subtotalPedido = subtotal;
  metodoPagamento = null;
  document.getElementById('btn-pagar').disabled = true;
  document.getElementById('pagamento-selecionado').classList.add('hidden');
  document.getElementById('btn-cartao').classList.remove('border-green-500', 'bg-green-50');
  document.getElementById('btn-pix').classList.remove('border-green-500', 'bg-green-50');
  document.getElementById('resumo-pagamento').classList.remove('hidden');
  document.getElementById('resumo-processando').classList.add('hidden');
  document.getElementById('resumo-sucesso').classList.add('hidden');
  mostrarTela('tela-resumo');
}

function fazerLogin(autenticar) {
    autenticar.preventDefault();

    const email = document.getElementById('input-usuario').value.trim();
    const senha = document.getElementById('input-senha').value.trim();

    const usuarioEncontrado = state.usuariosCadastrados.find(
        u => u.email === email && u.senha === senha
    );

    if (usuarioEncontrado) {
        state.usuarioLogado = usuarioEncontrado;
        state.usarPontos = false;
        document.getElementById('input-usuario').value = '';
        document.getElementById('input-senha').value = '';
        atualizarVisibilidadeFidelidade();
        mostrarTela('tela-carrinho');
    } else {
        alert('Email ou senha inválidos.');
    }
}

function fazerCadastro(autenticar) {
  autenticar.preventDefault();

  const nome = document.querySelector('#form-cadastro input[type="text"]').value.trim();
  const email = document.querySelector('#form-cadastro input[type="email"]').value.trim();
  const senha = document.querySelector('#form-cadastro input[type="password"]').value.trim();
  const checkbox = document.getElementById('lgpd-checkbox');

  if (!checkbox.checked) {
    alert('Você precisa aceitar os termos da LGPD.');
    return;
  }

  const existe = state.usuariosCadastrados.find(u => u.email === email);
  if (existe) {
      alert('Este email já está cadastrado.');
      return;
  }
  const novoUsuario = {
    usuario: email,
    senha: senha,
    nome: nome,
    email: email,
    pontos: 0
  };

  state.usuariosCadastrados.push(novoUsuario);
  state.usuarioLogado = novoUsuario;
  state.consentimentoLGPD = true;
  state.usarPontos = false;

  document.getElementById('form-cadastro').reset();
  atualizarVisibilidadeFidelidade();

  if (state.carrinho.length > 0) {
    mostrarTela('tela-carrinho');
  } else {
    mostrarTela('tela-cardapio');
  }
}
// tela simulação de pagamento do cliente
let metodoPagamento = null;

function selecionarPagamento(metodo) {
  metodoPagamento = metodo;

  document.getElementById('btn-cartao').classList.toggle('border-green-500', metodo === 'cartao');
  document.getElementById('btn-cartao').classList.toggle('bg-green-50', metodo === 'cartao');
  document.getElementById('btn-pix').classList.toggle('border-green-500', metodo === 'pix');
  document.getElementById('btn-pix').classList.toggle('bg-green-50', metodo === 'pix');

  const msg = document.getElementById('pagamento-selecionado');
  msg.textContent = metodo === 'cartao' ? 'Selecionado: Cartão' : 'Selecionado: PIX';
  msg.classList.remove('hidden');
  document.getElementById('btn-pagar').disabled = false;
}

function iniciarPagamento() {
  if (!metodoPagamento) return;

  document.getElementById('resumo-pagamento').classList.add('hidden');
  document.getElementById('resumo-processando').classList.remove('hidden');

  setTimeout(() => {
    document.getElementById('resumo-processando').classList.add('hidden');
    document.getElementById('resumo-sucesso').classList.remove('hidden');

    // atualiza pontos do usuário
    if (state.usuarioLogado) {
      const totalPago = state.totalPedido; // total já com desconto
      const pontosGanhos = reaisParaPontos(totalPago);

      // Ddbita pontos usados (se houver)
      if (state.usarPontos && state.descontoFidelidade > 0) {
        const pontosUsados = reaisParaPontos(state.descontoFidelidade);
        state.usuarioLogado.pontos -= pontosUsados;
      }

      // Credita pontos ganhos na compra
      state.usuarioLogado.pontos += pontosGanhos;
    }

    state.pedidoAtual = {
      itens: [...state.carrinho],
      total: state.totalPedido,
      metodoPagamento: metodoPagamento,
      status: 'Confirmado',
      pontosGanhos: reaisParaPontos(state.totalPedido)
    };
    salvarPedidoNoHistorico();
    state.pedidoAtual = null;
    state.carrinho = [];
    state.usarPontos = false;
    state.descontoFidelidade = 0;
    atualizarContadorCarrinho();
  }, 2000);
}
// conversor de pontos p/ dinheiro 
function pontosParaReais(pontos) {
  return pontos / 1000;
}

function reaisParaPontos(valor) {
  return Math.round(valor * 100);
}

function atualizarTelaFidelidade() {
  if (!state.usuarioLogado) return;
  document.getElementById('pontos-acumulados').textContent = state.usuarioLogado.pontos;
}

// tela de fidelidade
function atualizarVisibilidadeFidelidade() {
  const label = document.getElementById('label-fidelidade');
  if (label) {
    label.style.display = state.usuarioLogado ? 'flex' : 'none';
  }
}
function toggleUsoPontos() {
  state.usarPontos = document.getElementById('usar-pontos').checked;
  renderizarCarrinho();
}

function voltarParaCardapio() {
  document.getElementById('resumo-pagamento').classList.remove('hidden');
  document.getElementById('resumo-processando').classList.add('hidden');
  document.getElementById('resumo-sucesso').classList.add('hidden');
  metodoPagamento = null;
  document.getElementById('btn-pagar').disabled = true;
  document.getElementById('pagamento-selecionado').classList.add('hidden');
  mostrarTela('tela-cardapio');
}
function salvarPedidoNoHistorico() {
  if (!state.pedidoAtual) return;
  const novoPedido = {
    id: Date.now(), // identificador único simples
    itens: state.pedidoAtual.itens,
    total: state.pedidoAtual.total,
    unidade: state.unidadeSelecionada,
    status: 'preparando',
    data: new Date().toLocaleString()
  };

  state.historicoPedidos.push(novoPedido);
}
//tela de acompanhamento de pedido
function renderizarAcompanhamento() {
  const container = document.getElementById('container-pedidos');
  if (!container) return;

  if (state.historicoPedidos.length === 0) {
    container.innerHTML = '<p class="text-center text-gray-500">Nenhum pedido realizado.</p>';
    return;
  }

  container.innerHTML = state.historicoPedidos.map(pedido => `
    <div class="bg-white rounded-lg shadow p-4">
      <div class="flex justify-between items-start mb-3">
        <div>
          <p class="text-sm text-gray-500">${pedido.data}</p>
          <p class="text-sm text-gray-500">Unidade: ${pedido.unidade}</p>
        </div>
        <span class="font-bold text-lg">R$ ${pedido.total.toFixed(2)}</span>
      </div>
      <div class="space-y-2">
        ${pedido.itens.map(item => `
          <div class="flex items-center gap-3">
            <img src="${item.midia}" alt="${item.nome}" class="w-12 h-12 object-cover rounded">
            <div>
              <p class="font-semibold">${item.quantidade}x ${item.nome}</p>
              <p class="text-sm text-gray-600">R$ ${(item.preco * item.quantidade).toFixed(2)}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="mt-4">
        <p class="text-sm font-semibold mb-1">Status: <span class="text-green-600">${pedido.status === 'preparando' ? 'Preparando...' : 'Pronto para retirada'}</span></p>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div class="bg-green-500 h-2 rounded-full transition-all duration-500" style="width: ${pedido.status === 'preparando' ? '50%' : '100%'}"></div>
        </div>
      </div>
    </div>
  `).join('');
  // timer fake
  state.historicoPedidos.forEach(pedido => {
    if (pedido.status === 'preparando' && !pedido.timerId) {
      iniciarTimerPedido(pedido);
    }
  });
}

function iniciarTimerPedido(pedido) {
  pedido.timerId = setTimeout(() => {
    pedido.status = 'pronto';
    pedido.timerId = null;
    renderizarAcompanhamento(); 
    mostrarModalPronto();       
  }, 5000);
}

function mostrarModalPronto() {
  document.getElementById('modal-pronto').classList.remove('hidden');
}

function fecharModalPronto() {
  document.getElementById('modal-pronto').classList.add('hidden');
}
function irParaConta() {
  if (!state.usuarioLogado) {
    alert('Você precisa estar logado para acessar a conta.');
    mostrarTela('tela-login');
    return;
  }
  preencherTelaConta();
  mostrarTela('tela-conta');
}

function preencherTelaConta() {
  document.getElementById('conta-nome').textContent = state.usuarioLogado?.nome || '';
  document.getElementById('conta-email').textContent = state.usuarioLogado?.email || '';
  document.getElementById('conta-pontos').textContent = state.usuarioLogado?.pontos ?? 0;
}

function limparDadosLGPD() {
  if (confirm('Tem certeza que deseja excluir todos os seus dados? Esta ação é irreversível.')) {
    if (state.usuarioLogado) {
      const index = state.usuariosCadastrados.findIndex(u => u.email === state.usuarioLogado.email);
      if (index !== -1) {
        state.usuariosCadastrados.splice(index, 1);
      }
    }
    state.usuarioLogado = null;
    state.consentimentoLGPD = false;
    state.carrinho = [];
    state.historicoPedidos = [];
    atualizarContadorCarrinho();
    atualizarVisibilidadeFidelidade();
    alert('Seus dados foram removidos conforme a LGPD.');
    mostrarTela('tela-unidade');
  }
}

function sairDaConta() {
  state.usuarioLogado = null;
  state.usarPontos = false;
  state.consentimentoLGPD = false;
  state.carrinho = [];
  atualizarContadorCarrinho();
  atualizarVisibilidadeFidelidade();
  mostrarTela('tela-login');
}

// inicialização
window.addEventListener('DOMContentLoaded', () => {
  carregarUnidades();
  atualizarVisibilidadeFidelidade();
});
