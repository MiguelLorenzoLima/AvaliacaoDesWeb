import express from 'express';
import db from './repository/index.js';
import cors from 'cors';

const app = express();
const port = 3000;
app.use(express.json())
app.use(cors())

let proximoId = 1

// CADASTRO (C)
app.post('/api/v1/produto', (req, res) => {
    const { produto, tipoMovimentacao, quantidade, responsavel } = req.body

    if ([produto, tipoMovimentacao, quantidade, responsavel].some(valor =>
        valor === undefined || valor === null || String(valor).trim() === ''
    )) {
        return res.status(400).send({ message: 'Preencha todos os campos.' })
    }

    db.push({ id: proximoId, produto, tipoMovimentacao, quantidade, responsavel })
    proximoId++

    res.send({ message: 'Produto cadastrado com sucesso!' })
});


// LISTAR (R)
app.get('/api/v1/produto', (req, res) => {
    const lista = db.map(u => ({ id: u.id, produto: u.produto, tipoMovimentacao: u.tipoMovimentacao, quantidade: u.quantidade, responsavel: u.responsavel }))
    res.send(lista)
});


// ALTERAR (U)
app.put('/api/v1/produto/:id', (req, res) => {
    const { id } = req.params;
    const produtoLista = db.find(u => u.id == id);
    const { produto, tipoMovimentacao, quantidade, responsavel } = req.body;

    if (!produtoLista) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }

    if ([produto, tipoMovimentacao, quantidade, responsavel].every(valor => valor === undefined)) {
        return res.status(400).send({ message: 'Insira algum dado para modificar!' });
    }

    if (produto !== undefined) produtoLista.produto = produto;
    if (tipoMovimentacao !== undefined) produtoLista.tipoMovimentacao = tipoMovimentacao;
    if (quantidade !== undefined) produtoLista.quantidade = quantidade;
    if (responsavel !== undefined) produtoLista.responsavel = responsavel;

    res.send({ message: 'Produto alterado com sucesso!' });
});



// DELETAR (D)
app.delete('/api/v1/produto/:id', (req, res) => {
    const { id } = req.params;
    const index = db.findIndex(u => u.id == id);

    if (index === -1) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }

    db.splice(index, 1);

    res.send({ message: 'Produto deletado com sucesso!' });
});




app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
