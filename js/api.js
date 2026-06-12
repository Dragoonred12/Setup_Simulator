const api = {
    // 1. API EXTERNA (Regra do Professor)
    urlExterna: 'https://gist.githubusercontent.com/Dragoonred12/0037cf35f28966a7932e8abc0885863b/raw/06cdbe0ba398fe28a986daa1c29b90261364fd24/pecas.json',
    
    // 2. ARQUIVO LOCAL (Seu plano de emergência)
    urlLocal: './data/pecas.json',

    async buscarPecas() {
        try {
            const resposta = await fetch(this.urlExterna + '?t=' + new Date().getTime());
            if (!resposta.ok) {
                throw new Error(`Erro HTTP: ${resposta.status}`);
            }
            
            return await resposta.json();
            
        } catch (erro) {
            console.warn("Aviso: Falha na API Externa. Acionando modo offline (Fallback)...", erro);
            
            // TENTATIVA 2: Se a internet cair ou der erro, puxa do arquivo local
            try {
                const respostaLocal = await fetch(this.urlLocal);
                return await respostaLocal.json();
            } catch (erroLocal) {
                console.error("Falha crítica: Nem a API nem o backup local responderam.", erroLocal);
                alert("Erro grave de conexão com o banco de dados.");
                return null;
            }
        }
    }
};