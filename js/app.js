// js/app.js

const CHAVE_STORAGE = 'simulador_setup_pc';
let setupSalvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || {};

// Função auxiliar para descobrir em qual categoria estamos baseada na URL
function obterCategoriaAtual() {
    const paginaAtual = window.location.pathname;
    
    if (paginaAtual.includes('processadores')) return 'processador';
    if (paginaAtual.includes('placa-mae')) return 'placa_mae';
    if (paginaAtual.includes('memoria-ram')) return 'memoria_ram';
    if (paginaAtual.includes('armazenamento')) return 'armazenamento';
    if (paginaAtual.includes('refrigeracao')) return 'refrigeracao';
    if (paginaAtual.includes('energia')) return 'energia';
    if (paginaAtual.includes('gabinetes')) return 'gabinetes';
    if (paginaAtual.includes('perifericos')) return 'perifericos';
    
    return 'geral';
}

/**
 * Função acionada pelo botão "Selecionar" no HTML
 */
function selecionarProduto(id, nome, preco) {
    const categoria = obterCategoriaAtual();

    // Salvar a escolha no LocalStorage
    setupSalvo[categoria] = { id, nome, preco };
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(setupSalvo));

    // Atualizar a interface visualmente
    atualizarInterface(id);
}

/**
 * NOVA FUNÇÃO: Adiciona itens permitindo quantidade e múltiplas opções
 */
function adicionarProdutoMultiplo(id, nome, preco, inputId) {
    const categoria = obterCategoriaAtual();
    const inputQtd = document.getElementById(inputId);
    const quantidade = parseInt(inputQtd.value);

    // Validação de erro: não permite adicionar 0 ou números negativos
    if (quantidade < 1 || isNaN(quantidade)) return;

    // Se a categoria ainda não existe ou não é uma lista, criamos a lista
    if (!setupSalvo[categoria] || !Array.isArray(setupSalvo[categoria])) {
        setupSalvo[categoria] = [];
    }

    // Verifica se a peça já foi adicionada antes. Se sim, só soma a quantidade.
    const itemExistente = setupSalvo[categoria].find(item => item.id === id);
    if (itemExistente) {
        itemExistente.quantidade += quantidade;
    } else {
        // Se for uma peça nova, joga na lista
        setupSalvo[categoria].push({ id, nome, preco, quantidade });
    }

    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(setupSalvo));

    // Dá um feedback visual rápido para o usuário saber que funcionou
    const feedbackText = document.getElementById(`feedback-${id}`);
    if (feedbackText) {
        feedbackText.innerText = `${quantidade}x adicionado(s) ao setup!`;
        setTimeout(() => {
            feedbackText.innerText = '';
        }, 2500); // A mensagem some após 2,5 segundos
    }

    liberarBotaoAvancar();
}







/**
 * NOVA FUNÇÃO: Pular Etapa
 */
function pularEtapa() {
    const categoria = obterCategoriaAtual();
    
    // Remove a peça dessa categoria do carrinho, caso o usuário tenha selecionado e desistido
    delete setupSalvo[categoria];
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(setupSalvo));
    
    // Descobre para onde o botão "Avançar" aponta e envia o usuário para lá
    const linkProximo = document.getElementById('btn-proximo').getAttribute('href');
    window.location.href = linkProximo;
}

/**
 * Atualiza o CSS dos cards para mostrar qual foi selecionado
 */
function atualizarInterface(idSelecionado) {
    const botoes = document.querySelectorAll('.btn-selecionar');
    
    botoes.forEach(btn => {
        const card = btn.closest('.card-produto');
        card.classList.remove('selecionado');
        btn.innerText = "Selecionar";

        if (btn.getAttribute('onclick').includes(`selecionarProduto(${idSelecionado},`)) {
            card.classList.add('selecionado');
            btn.innerText = "Selecionado";
        }
    });
    
    liberarBotaoAvancar();
}

function bloquearBotaoAvancar() {
    const btnProximo = document.getElementById('btn-proximo');
    if (btnProximo) {
        btnProximo.style.pointerEvents = 'none';
        btnProximo.style.opacity = '0.4';
        btnProximo.style.cursor = 'not-allowed';
    }
}

function liberarBotaoAvancar() {
    const btnProximo = document.getElementById('btn-proximo');
    if (btnProximo) {
        btnProximo.style.pointerEvents = 'auto';
        btnProximo.style.opacity = '1';
        btnProximo.style.cursor = 'pointer';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    bloquearBotaoAvancar();
});