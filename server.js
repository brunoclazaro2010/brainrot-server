const express = require('express');
const app = express();
app.use(express.json());

let brainrots = [];

app.post('/enviar-brainrot', (req, res) => {
    const { nome, valor, jobId, jogadores } = req.body;
    const novo = { 
        id: Date.now(), 
        nome, 
        valor, 
        jobId, 
        jogadores, 
        timestamp: new Date().toISOString() 
    };
    brainrots.unshift(novo);
    if (brainrots.length > 50) brainrots.pop();
    console.log(`🎯 ${nome} | ${valor}`);
    res.json({ success: true, id: novo.id });
});

app.get('/brainrots', (req, res) => {
    res.json(brainrots);
});

app.get('/ultimo', (req, res) => {
    res.json(brainrots[0] || null);
});

app.get('/', (req, res) => {
    res.send(`
        <h1 style="color:gold; background:black; padding:20px;">🔗 Brainrot Server</h1>
        <p>Total brainrots: ${brainrots.length}</p>
        <p>Servidor rodando perfeitamente!</p>
    `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Rodando na porta ${PORT}`));
