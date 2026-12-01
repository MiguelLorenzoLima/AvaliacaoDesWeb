import express from 'express';
import db from './repository/index.js';
import cors from 'cors';

const app = express();
const port = 3000;
app.use(express.json())
app.use(cors())

let proximoId = 1

function normalizarTipoMovimentacao(tipoMovimentacao) {
    if (typeof tipoMovimentacao !== 'string') return ''
    return tipoMovimentacao.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

// CADASTRO (C)
app.post('/api/v1/produto', (req, res) => {
    const { produto, tipoMovimentacao, quantidade, responsavel } = req.body
    const tipo = normalizarTipoMovimentacao(tipoMovimentacao)

    if (typeof produto !== 'string' || produto.trim() === '' ||
        typeof responsavel !== 'string' || responsavel.trim() === '' ||
        tipoMovimentacao === undefined || tipoMovimentacao === null ||
        quantidade === undefined || quantidade === null) {
        return res.status(400).send({ message: 'Preencha todos os campos.' })
    }

    if (!['entrada', 'saida'].includes(tipo)) {
        return res.status(400).send({ message: 'Selecione Entrada ou Saída.' })
    }

    if (typeof quantidade !== 'number' || !Number.isFinite(quantidade) || quantidade <= 0) {
        return res.status(400).send({ message: 'A quantidade deve ser maior que zero.' })
    }

    const produtoExistente = db.find(item =>
        item.produto.trim().toLocaleLowerCase() === produto.trim().toLocaleLowerCase()
    )

    if (tipo === 'saida') {
        if (!produtoExistente) {
            return res.status(404).send({ message: 'Produto não encontrado para saída.' })
        }

        if (produtoExistente.quantidade < quantidade) {
            return res.status(400).send({ message: 'Saldo insuficiente para realizar a saída.' })
        }

        produtoExistente.quantidade -= quantidade
        produtoExistente.tipoMovimentacao = tipo
        produtoExistente.responsavel = responsavel
        return res.send({ message: 'Saída registrada com sucesso!' })
    }

    if (produtoExistente) {
        produtoExistente.quantidade += quantidade
        produtoExistente.tipoMovimentacao = tipo
        produtoExistente.responsavel = responsavel
        return res.send({ message: 'Entrada registrada e saldo atualizado com sucesso!' })
    }

    db.push({ id: proximoId, produto: produto.trim(), tipoMovimentacao: tipo, quantidade, responsavel })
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

    if (tipoMovimentacao !== undefined && !['entrada', 'saida'].includes(normalizarTipoMovimentacao(tipoMovimentacao))) {
        return res.status(400).send({ message: 'Selecione Entrada ou Saída.' });
    }

    if (produto !== undefined) produtoLista.produto = produto;
    if (tipoMovimentacao !== undefined) produtoLista.tipoMovimentacao = normalizarTipoMovimentacao(tipoMovimentacao);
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
