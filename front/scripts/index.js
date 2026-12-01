const url = 'http://localhost:3000/api/v1'

async function requisicao(caminho, opcoes) {
    const response = await fetch(url + caminho, opcoes)
    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message || 'Não foi possível concluir a operação.')
    }

    return data
}

function mostrarMensagem(texto, sucesso) {
    const mensagem = document.getElementById('mensagemPainel')
    mensagem.textContent = texto
    mensagem.className = sucesso ? 'feedback sucesso' : 'feedback erro'
}



// ---------- CADASTRAR ----------

async function salvarProduto(event) {
    event.preventDefault()

    const id = document.getElementById('editId').value
    const produto = document.getElementById('campoProduto').value.trim()
    const tipoMovimentacao = document.getElementById('campoTipoMovimentacao').value.trim()
    const quantidade = Number(document.getElementById('campoQuantidade').value)
    const responsavel = document.getElementById('campoResponsavel').value.trim()

    try {
        const data = await requisicao(id ? '/produto/' + id : '/produto', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ produto, tipoMovimentacao, quantidade, responsavel })
        })

        limparFormulario()
        mostrarMensagem(data.message, true)
        await buscarTodos()
    } catch (error) {
        mostrarMensagem(error.message, false)
    }
}




// ---------- LISTAR ----------

async function buscarTodos() {
    const lista = document.getElementById('listaProdutos')
    lista.replaceChildren()

    try {
        const produtos = await requisicao('/produto')

        if (produtos.length === 0) {
            const vazio = document.createElement('li')
            vazio.className = 'vazio'
            vazio.textContent = 'Nenhum produto cadastrado.'
            lista.appendChild(vazio)
            return
        }

        produtos.forEach(produto => {
            const item = document.createElement('li')
            const avatar = document.createElement('div')
            const info = document.createElement('div')
            const nome = document.createElement('strong')
            const detalhes = document.createElement('small')
            const botaoEditar = document.createElement('button')
            const botaoExcluir = document.createElement('button')

            avatar.className = 'avatar'
            avatar.textContent = produto.produto.charAt(0).toUpperCase()
            info.className = 'info'
            nome.textContent = produto.produto
            const tipoMovimentacao = produto.tipoMovimentacao === 'saida' ? 'Saída' : 'Entrada'
            detalhes.textContent = `${tipoMovimentacao} | Quantidade: ${produto.quantidade} | Responsável: ${produto.responsavel}`
            botaoEditar.className = 'secondary'
            botaoEditar.type = 'button'
            botaoEditar.textContent = 'Editar'
            botaoEditar.addEventListener('click', () => editar(produto))
            botaoExcluir.className = 'danger'
            botaoExcluir.type = 'button'
            botaoExcluir.textContent = 'Excluir'
            botaoExcluir.addEventListener('click', () => deletar(produto.id))

            info.append(nome, detalhes)
            item.append(avatar, info, botaoEditar, botaoExcluir)
            lista.appendChild(item)
        })
    } catch (error) {
        const falha = document.createElement('li')
        falha.className = 'vazio'
        falha.textContent = 'Não foi possível carregar os produtos.'
        lista.appendChild(falha)
        mostrarMensagem(error.message, false)
    }
}




// ---------- ALTERAR ----------

function editar(produto) {
    document.getElementById('editId').value = produto.id
    document.getElementById('campoProduto').value = produto.produto
    document.getElementById('campoTipoMovimentacao').value = produto.tipoMovimentacao
    document.getElementById('campoQuantidade').value = produto.quantidade
    document.getElementById('campoResponsavel').value = produto.responsavel
    document.getElementById('tituloForm').textContent = 'Editar produto'
    document.getElementById('botaoSalvar').textContent = 'Salvar alterações'
    document.getElementById('campoProduto').focus()
}

function limparFormulario() {
    document.getElementById('produtoForm').reset()
    document.getElementById('editId').value = ''
    document.getElementById('tituloForm').textContent = 'Registrar movimentação'
    document.getElementById('botaoSalvar').textContent = 'Registrar movimentação'
    const mensagem = document.getElementById('mensagemPainel')
    mensagem.textContent = ''
    mensagem.className = 'feedback'
}

// ---------- DELETAR ----------

async function deletar(id) {
    try {
        const data = await requisicao('/produto/' + id, { method: 'DELETE' })
        mostrarMensagem(data.message, true)
        await buscarTodos()
    } catch (error) {
        mostrarMensagem(error.message, false)
    }
}

document.getElementById('produtoForm').addEventListener('submit', salvarProduto)
document.addEventListener('DOMContentLoaded', buscarTodos)
