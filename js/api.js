const api = {
    // 1. API PRINCIPAL
    urlExterna: 'http://localhost:3000/db',

    // 2. ARQUIVO LOCAL (Plano de emergência caso o servidor caia)
    urlLocal: './db.json',

    async buscarPecas() {
        try {
            const resposta = await fetch(this.urlExterna);
            
            if (!resposta.ok) {
                throw new Error(`Erro HTTP: ${resposta.status}`);
            }
            return await resposta.json();

        } catch (erro) {
            console.warn("Aviso: Falha na API Externa. Acionando modo offline (Fallback)...", erro);
            
            // Tentativa 2: Busca direto no arquivo db.json local
            try {
                const respostaLocal = await fetch(this.urlLocal);
                return await respostaLocal.json();
            } catch (erroLocal) {
                console.error("Falha crítica: Nem a API nem o backup local responderam.", erroLocal);
                alert("Erro grave de conexão com o banco de dados!");
            }
        }
    }
}