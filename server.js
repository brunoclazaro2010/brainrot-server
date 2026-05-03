const express = require('express');
const app = express();

// Permite receber dados em JSON
app.use(express.json());

// Armazenamento dos brainrots (em memória)
let brainrots = [];

// ========== ENDPOINTS DA API ==========

// 1. Página inicial (para testar)
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Brainrot Central Server</title>
            <style>
                body { 
                    font-family: Arial; 
                    background: #0a0a0a; 
                    color: #ffbe00; 
                    text-align: center; 
                    padding: 50px; 
                }
                h1 { color: #ffbe00; }
                .count { font-size: 48px; color: white; }
                .endpoints { 
                    text-align: left; 
                    display: inline-block; 
                    background: #1a1a1a; 
                    padding: 20px; 
                    border-radius: 10px;
                    margin-top: 20px;
                }
                code { color: #ffbe00; background: #2a2a2a; padding: 2px 5px; border-radius: 3px; }
                button {
                    background: #ffbe00;
                    color: black;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-weight: bold;
                    margin-top: 20px;
                }
                button:hover { background: #ff9500; }
                .status { margin-top: 20px; font-size: 14px; color: #888; }
            </style>
        </head>
        <body>
            <h1>🔗 BRAINROT CENTRAL SERVER</h1>
            <p>Servidor rodando perfeitamente!</p>
            <div class="count">📡 ${brainrots.length} brainrots recebidos</div>
            <button onclick="fetch('/limpar', {method: 'DELETE'}).then(() => location.reload())">
                🗑️ LIMPAR TODOS OS BRAINROTS
            </button>
            <div class="endpoints">
                <h3>📌 Endpoints disponíveis:</h3>
                <p><code>GET /brainrots</code> - Lista todos os brainrots</p>
                <p><code>GET /ultimo-brainrot</code> - Último brainrot detectado</p>
                <p><code>POST /enviar-brainrot</code> - Enviar novo brainrot</p>
                <p><code>DELETE /limpar</code> - Limpar todos os brainrots</p>
            </div>
            <div class="status">
                <p>🟢 Online desde: ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
    `);
});

// 2. Receber brainrot do jogo (POST)
app.post('/enviar-brainrot', (req, res) => {
    const { nome, valor, jobId, jogadores, valorNumerico } = req.body;
    
    // Validação dos dados
    if (!nome || !jobId) {
        console.log(`❌ Dados incompletos: nome=${nome}, jobId=${jobId}`);
        return res.json({ success: false, error: 'Dados incompletos' });
    }
    
    const novoBrainrot = {
        id: Date.now(),
        nome: nome,
        valor: valor || "0/s",
        valorNumerico: valorNumerico || 0,
        jobId: jobId,
        jogadores: jogadores || 0,
        timestamp: new Date().toISOString()
    };
    
    // Adiciona no início da lista
    brainrots.unshift(novoBrainrot);
    
    // Mantém só os últimos 100 brainrots
    if (brainrots.length > 100) {
        brainrots.pop();
    }
    
    console.log(`🎯 NOVO BRAINROT: ${nome} | ${valor} | Jogadores: ${jogadores}`);
    console.log(`   Job ID: ${jobId}`);
    console.log(`   Total de brainrots: ${brainrots.length}`);
    
    res.json({ success: true, brainrot: novoBrainrot });
});

// 3. Buscar todos os brainrots (GET)
app.get('/brainrots', (req, res) => {
    res.json(brainrots);
});

// 4. Buscar apenas o último brainrot (GET)
app.get('/ultimo-brainrot', (req, res) => {
    if (brainrots.length > 0) {
        res.json(brainrots[0]);
    } else {
        res.json(null);
    }
});

// 5. Limpar todos os brainrots (DELETE)
app.delete('/limpar', (req, res) => {
    const quantidade = brainrots.length;
    brainrots = [];
    console.log(`🗑️ SERVIDOR LIMPO! ${quantidade} brainrots removidos.`);
    res.json({ 
        success: true, 
        message: "Todos os brainrots foram limpos!",
        removidos: quantidade
    });
});

// 6. Remover brainrot específico por ID (DELETE) - opcional
app.delete('/remover/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = brainrots.findIndex(b => b.id === id);
    
    if (index !== -1) {
        const removido = brainrots[index];
        brainrots.splice(index, 1);
        console.log(`🗑️ Brainrot removido: ${removido.nome}`);
        res.json({ success: true, message: "Brainrot removido!", removido: removido });
    } else {
        res.json({ success: false, message: "Brainrot não encontrado!" });
    }
});

// 7. Estatísticas do servidor (GET)
app.get('/stats', (req, res) => {
    res.json({
        total: brainrots.length,
        ultimoBrainrot: brainrots.length > 0 ? brainrots[0] : null,
        servidorOnline: true,
        timestamp: new Date().toISOString()
    });
});

// Inicia o servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`🌍 URL do servidor: https://${process.env.PROJECT_DOMAIN}.onrender.com`);
    console.log(`📡 Endpoints disponíveis:`);
    console.log(`   GET  / - Página inicial`);
    console.log(`   GET  /brainrots - Listar brainrots`);
    console.log(`   GET  /ultimo-brainrot - Último brainrot`);
    console.log(`   POST /enviar-brainrot - Enviar brainrot`);
    console.log(`   DELETE /limpar - Limpar todos`);
    console.log(`   DELETE /remover/:id - Remover por ID`);
    console.log(`   GET  /stats - Estatísticas`);
});
