// js/api.js

// Função para buscar os dados do JSON 
async function carregarProdutos(categoria) {
    try {
        const resposta = await fetch('data/pecas.json');
        const dados = await resposta.json();
        const produtos = dados[categoria];
        
        // Agora passamos a categoria também para a função de desenhar
        renderizarCards(produtos, categoria);
        
    } catch (erro) {
        console.error("Erro ao carregar a API:", erro);
        document.getElementById('lista-produtos').innerHTML = "<p>Erro ao carregar os produtos. Tente novamente.</p>";
    }
}

// Função para gerar o HTML de cada card
function renderizarCards(produtos, categoria) {
    const container = document.getElementById('lista-produtos');
    container.innerHTML = "";

    // Verifica se a página atual permite múltiplas escolhas
    const permiteMultiplos = categoria === 'memoria_ram' || categoria === 'perifericos';

    produtos.forEach(produto => {
        const card = document.createElement('div');
        card.classList.add('card-produto');
        
        let htmlInteracao = '';

        if (permiteMultiplos) {
            // Layout com campo de quantidade
            htmlInteracao = `
                <div class="controle-quantidade">
                    <input type="number" id="qtd-${produto.id}" class="input-qtd" value="1" min="1">
                    <button class="btn-selecionar" onclick="adicionarProdutoMultiplo(${produto.id}, '${produto.nome}', ${produto.preco}, 'qtd-${produto.id}')">
                        Adicionar
                    </button>
                </div>
                <p id="feedback-${produto.id}" class="feedback-add"></p>
            `;
        } else {
            // Layout padrão de item único
            htmlInteracao = `
                <button class="btn-selecionar" onclick="selecionarProduto(${produto.id}, '${produto.nome}', ${produto.preco})">
                    Selecionar
                </button>
            `;
        }
        
        card.innerHTML = `
            <div class="card-info">
                <h3>${produto.nome}</h3>
                <p class="detalhes">${produto.detalhes}</p>
                <p class="preco">R$ ${produto.preco.toFixed(2)}</p>
            </div>
            ${htmlInteracao}
        `;
        
        container.appendChild(card);
    });
}

// Carrega essa categoria assim que o arquivo for lido
carregarProdutos("processadores");