const app = {
    rotaAtual: 'processador',
    estadoRig: {},
    db: null,
    
    rotas: [
        { id: 'processador', titulo: 'CPU', icone: 'fa-microchip', chaveCurta: 'CPU' },
        { id: 'placa_mae', titulo: 'MOTHERBOARD', icone: 'fa-chess-board', chaveCurta: 'MOBO' },
        { id: 'memoria_ram', titulo: 'MEMORY', icone: 'fa-memory', chaveCurta: 'RAM' },
        { id: 'placa_video', titulo: 'GPU', icone: 'fa-vr-cardboard', chaveCurta: 'VGA' },
        { id: 'armazenamento', titulo: 'STORAGE', icone: 'fa-hard-drive', chaveCurta: 'SSD' },
        { id: 'refrigeracao', titulo: 'COOLING', icone: 'fa-fan', chaveCurta: 'COOLER' },
        { id: 'energia', titulo: 'POWER', icone: 'fa-plug', chaveCurta: 'FONTE' },
        { id: 'gabinetes', titulo: 'CASE', icone: 'fa-box', chaveCurta: 'CASE' },
        { id: 'perifericos', titulo: 'GEAR', icone: 'fa-mouse', chaveCurta: 'PERIF' }
    ],

    async init() {
        this.db = await api.buscarPecas();
        if (!this.db) return alert("Erro: JSON não carregado. Use o Live Server.");
        
        const salvo = localStorage.getItem('dcell_rig');
        if (salvo) this.estadoRig = JSON.parse(salvo);
        this.renderizar();
    },

    renderizar() {
        this.renderizarNavegacao();
        this.renderizarVitrine();
        this.renderizarResumo();
    },

    renderizarNavegacao() {
        const nav = document.getElementById('navTabs');
        nav.innerHTML = '';
        this.rotas.forEach(r => {
            const status = this.estadoRig[r.id] ? 'done' : '';
            const ativo = this.rotaAtual === r.id ? 'active' : '';
            const icon = status ? 'fa-check-double' : r.icone;
            
            nav.innerHTML += `
                <button class="tab-btn ${ativo} ${status}" onclick="app.mudarRota('${r.id}')">
                    <i class="fa-solid ${icon}"></i> ${r.titulo}
                </button>`;
        });
    },

    mudarRota(id) {
        this.rotaAtual = id;
        this.renderizar();
    },

    // --- FUNÇÕES DE AUXÍLIO PARA COMPATIBILIDADE ---
    extrairSocket: (t) => t ? (t.match(/AM4|AM5|LGA 1700/)?.[0] || 'Padrão') : 'Padrão',
    extrairRAM: (t) => t ? (t.match(/DDR5|DDR4|AM4|AM5/)?.[0]?.replace('AM4','DDR4').replace('AM5','DDR5') || 'Ambos') : 'Ambos',

    renderizarVitrine() {
        const grid = document.getElementById('productGrid');
        const info = this.rotas.find(r => r.id === this.rotaAtual);
        document.getElementById('catTitle').innerHTML = `<i class="fa-solid ${info.icone}" style="color: var(--cyan-neon);"></i> Selecionar ${info.titulo}`;
        
        grid.innerHTML = '';
        let pecas = this.db[this.rotaAtual] || [];

        // Filtro Hard de Compatibilidade (Esconde o que não serve)
        pecas = pecas.filter(p => {
            if (this.rotaAtual === 'placa_mae' && this.estadoRig.processador) 
                return this.extrairSocket(p.detalhes) === this.extrairSocket(this.estadoRig.processador.detalhes);
            if (this.rotaAtual === 'processador' && this.estadoRig.placa_mae) 
                return this.extrairSocket(p.detalhes) === this.extrairSocket(this.estadoRig.placa_mae.detalhes);
            if (this.rotaAtual === 'memoria_ram') {
                const base = this.estadoRig.placa_mae || this.estadoRig.processador;
                if (base) {
                    const tipoBase = this.extrairRAM(base.detalhes);
                    if (tipoBase !== 'Ambos') return this.extrairRAM(p.detalhes) === tipoBase;
                }
            }
            return true;
        });

        if (!pecas.length) return grid.innerHTML = `<p style="color: gray; padding: 40px;">Nenhuma peça compatível encontrada.</p>`;

        pecas.forEach(p => {
            let badgeHTML = '';
            
            if (this.rotaAtual === 'energia') {
                const cons = this.calcularConsumo();
                const pot = parseInt((p.nome.match(/(\d+)W/i) || [0,0])[1]);
                if ((cons < 400 && pot === 600) || (cons >= 400 && pot >= cons * 1.4)) {
                    badgeHTML = `<div class="badge-ia" style="background:var(--cyan-neon); color:#000;"><i class="fa-solid fa-thumbs-up"></i> RECOMENDADO</div>`;
                }
            }

            const imgGerada = `https://placehold.co/200x200/120b29/00f0ff?text=${encodeURIComponent(p.nome.split(' ').slice(0, 2).join(' '))}`;

            grid.innerHTML += `
                <div class="product-card" style="${badgeHTML ? 'border-color: var(--cyan-neon);' : ''}">
                    ${badgeHTML}
                    <img src="${imgGerada}" class="product-img">
                    <h3 class="product-title">${p.nome}</h3>
                    <div style="margin-bottom: 10px;"><span class="product-spec">${p.detalhes}</span></div>
                    <div class="product-price">${ui.formatarValor(p.preco)}</div>
                    <button class="btn-tech" onclick="app.equipar(${p.id})">
                        <i class="fa-solid fa-plus"></i> EQUIPAR
                    </button>
                </div>`;
        });
    },

    equipar(id) {
        const peca = this.db[this.rotaAtual].find(p => p.id === id);
        this.estadoRig[this.rotaAtual] = { ...peca, qtd: 1 };
        
        localStorage.setItem('dcell_rig', JSON.stringify(this.estadoRig));
        
        const idx = this.rotas.findIndex(r => r.id === this.rotaAtual);
        if (idx < this.rotas.length - 1) this.rotaAtual = this.rotas[idx + 1].id;
        
        this.renderizar();
    },

    alterarQtd(idRota, delta) {
        if (!this.estadoRig[idRota]) return;

        if (delta === 0 || this.estadoRig[idRota].qtd + delta <= 0) {
            delete this.estadoRig[idRota];
        } else {
            this.estadoRig[idRota].qtd += delta;
        }

        localStorage.setItem('dcell_rig', JSON.stringify(this.estadoRig));
        this.renderizar();
    },

    calcularConsumo() {
        let cons = 50; 
        if (this.estadoRig.processador) cons += this.estadoRig.processador.nome.match(/i9|9590X/) ? 150 : (this.estadoRig.processador.nome.match(/i7|5800X/) ? 105 : 65);
        if (this.estadoRig.placa_video) cons += parseInt((this.estadoRig.placa_video.detalhes.match(/(\d+)W/i) || [0, 160])[1]);
        return cons;
    },

    renderizarResumo() {
        const list = document.getElementById('rigList');
        list.innerHTML = '';
        let total = 0;

        this.rotas.forEach(r => {
            const p = this.estadoRig[r.id];
            if (p) {
                total += p.preco * p.qtd;
                const multiplos = ['memoria_ram', 'armazenamento', 'refrigeracao', 'perifericos'].includes(r.id);
                
                let qtdControles = '';
                if (multiplos) {
                    qtdControles = `
                    <div style="display:flex; gap:8px; align-items:center; margin-top:5px;">
                        <button onclick="app.alterarQtd('${r.id}', -1)" style="background:transparent; border:1px solid var(--text-muted); color:var(--text-muted); padding:0px 6px; cursor:pointer; border-radius:3px;">-</button>
                        <span style="font-size:0.8rem; font-family:var(--font-tech);">${p.qtd}</span>
                        <button onclick="app.alterarQtd('${r.id}', 1)" style="background:transparent; border:1px solid var(--cyan-neon); color:var(--cyan-neon); padding:0px 6px; cursor:pointer; border-radius:3px;">+</button>
                    </div>`;
                }

                list.innerHTML += `
                    <li class="rig-item filled">
                        <div class="item-details" style="flex-grow: 1;">
                            <h4>${r.chaveCurta}</h4>
                            <p>${p.nome}</p>
                            <span style="color: var(--cyan-neon); font-size: 0.75rem;">${ui.formatarValor(p.preco * p.qtd)}</span>
                            ${qtdControles}
                        </div>
                        <button class="btn-remove" onclick="app.alterarQtd('${r.id}', 0)" title="Remover Peça"><i class="fa-solid fa-trash-can"></i></button>
                    </li>`;
            } else {
                list.innerHTML += `<li class="rig-item"><div class="item-details" style="opacity: 0.4;"><h4>${r.chaveCurta}</h4><p>Vazio</p></div></li>`;
            }
        });
        
        document.getElementById('rigTotal').innerText = ui.formatarValor(total);
        
        // --- ATUALIZAÇÃO DA BARRA DE ENERGIA CORRIGIDA ---
        const cons = this.calcularConsumo();
        const pot = this.estadoRig.energia ? parseInt((this.estadoRig.energia.nome.match(/(\d+)W/i) || [0,0])[1]) : 0;
        
        document.getElementById('wattageText').innerText = `${cons}W / ${pot ? pot+'W' : '---'}`;
        const barra = document.getElementById('wattageBar');
        const alerta = document.getElementById('wattageAlert');
        
        // CORREÇÃO AQUI: Se não tem fonte ainda, usa 600W de teto provisório para a barra poder subir visualmente
        const limiteVisual = pot > 0 ? pot : 600;
        const perc = (cons / limiteVisual) * 100;
        barra.style.width = Math.min(perc, 100) + '%';
        
        if (pot > 0) {
            // Se o usuário já escolheu a fonte, valida as cores de sobrecarga (amarelo/vermelho)
            barra.className = 'wattage-fill' + (perc >= 90 ? ' danger' : (perc >= 75 ? ' warning' : ''));
            alerta.style.display = perc >= 75 ? 'block' : 'none';
            alerta.innerText = perc >= 90 ? "CRÍTICO: Fonte perto do limite!" : "AVISO: Consumo alto.";
            alerta.style.color = perc >= 90 ? "var(--magenta-neon)" : "#ffea00";
        } else {
            // Se não tem fonte instalada ainda, apenas mostra a animação crescendo na cor ciano neutra
            barra.className = 'wattage-fill';
            alerta.style.display = 'none';
        }
    },

    abrirModalReset: () => ui.mostrarModal('PURGE DE MEMÓRIA', 'Limpar todas as seleções?', 'aviso', 'app.executarReset()'),
    executarReset() {
        this.estadoRig = {};
        localStorage.removeItem('dcell_rig');
        this.rotaAtual = 'processador';
        this.renderizar();
    }
};

window.onload = () => app.init();