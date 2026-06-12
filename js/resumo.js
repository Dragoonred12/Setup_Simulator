const ui = {
    formatarValor: (val) => val.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'}),
    
    mostrarModal(titulo, texto, tipo, callbackConfirmacao = null) {
        document.getElementById('modalTitle').innerText = titulo;
        document.getElementById('modalText').innerText = texto;
        const actions = document.getElementById('modalActions');
        const icon = document.getElementById('modalIcon');
        const content = document.querySelector('.modal-content');
        
        actions.innerHTML = '';
        document.getElementById('sysModal').classList.add('active');

        if(tipo === 'erro') {
            icon.className = 'fa-solid fa-bug';
            icon.style.color = content.style.borderColor = 'var(--magenta-neon)';
            actions.innerHTML = `<button class="btn-tech btn-magenta" onclick="ui.fecharModal()">RECONHECIDO</button>`;
        } else if (tipo === 'aviso') {
            icon.className = 'fa-solid fa-power-off';
            icon.style.color = content.style.borderColor = 'var(--cyan-neon)';
            actions.innerHTML = `
                <button class="btn-tech btn-magenta" onclick="ui.fecharModal()">CANCELAR</button>
                <button class="btn-tech" onclick="${callbackConfirmacao}; ui.fecharModal()">CONFIRMAR PURGE</button>
            `;
        }
    },
    
    fecharModal() { 
        document.getElementById('sysModal').classList.remove('active'); 
    }
};