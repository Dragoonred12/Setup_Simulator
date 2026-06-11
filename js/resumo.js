// js/resumo.js

const CHAVE_STORAGE = 'simulador_setup_pc';

// Mapeamento amigável dos nomes das categorias para a tabela
const nomesCategorias = {
    'processador': 'Processador',
    'placa_mae': 'Placa-Mãe',
    'memoria_ram': 'Memória RAM',
    'armazenamento': 'Armazenamento',
    'refrigeracao': 'Refrigeração',
    'energia': 'Fonte de Energia',
    'gabinetes': 'Gabinete',
    'perifericos': 'Periféricos'
};

function carregarResumo() {
    const setupSalvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || {};
    const corpoTabela = document.getElementById('corpo-resumo');
    const displayTotal = document.getElementById('valor-total');
    
    let total = 0;
    corpoTabela.innerHTML = '';

    // Verifica se há itens salvos
    if (Object.keys(setupSalvo).length === 0) {
        corpoTabela.innerHTML = `<tr><td colspan="3" style="text-align: center;">Nenhuma peça selecionada ainda.</td></tr>`;
        return;
    }

    // Passa por cada categoria salva no localStorage
    for (const [categoria, produto] of Object.entries(setupSalvo)) {
        const nomeAmigavel = nomesCategorias[categoria] || categoria;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${nomeAmigavel}</strong></td>
            <td>${produto.nome}</td>
            <td>R$ ${produto.preco.toFixed(2)}</td>
        `;
        corpoTabela.appendChild(tr);

        total += produto.preco;
    }

    // Atualiza o valor total na tela
    displayTotal.innerText = `R$ ${total.toFixed(2)}`;
}

function reiniciarSetup() {
    if (confirm("Tem certeza que deseja apagar este setup e começar de novo?")) {
        localStorage.removeItem(CHAVE_STORAGE);
        window.location.href = "index.html"; // Volta para a página inicial
    }
}

function finalizarSetup() {
    alert("Orçamento salvo com sucesso! (Em um sistema real, isso enviaria os dados para o banco de dados).");
}

// Carrega os dados assim que a página abre
document.addEventListener('DOMContentLoaded', carregarResumo);