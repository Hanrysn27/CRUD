import express, { Router } from 'express'
import sql from './bd.js'

const routes = express.Router()

routes.get('/produtos', async (req, res) => {
  try {
    const produtos = await sql`SELECT * FROM produtos ORDER BY id ASC`;
    res.json(produtos);
  } catch (err) {
    console.error(err);
    res.status(500).json('Erro ao buscar produtos');
  }
});

//* Cadastro de Produto
routes.post('/produtos', async (req, res) => {
  try {
    const { nome, descricao, preco, estoque, categoria } = req.body;

    if (!nome || !preco) {
      return res.status(400).json('Nome e preço são obrigatórios');
    }

    // Cria o produto
    const produto = await sql`
      INSERT INTO produtos (nome, descricao, preco, estoque, categoria)
      VALUES (${nome}, ${descricao}, ${preco}, ${estoque}, ${categoria})
      RETURNING id;
    `;

    // Se tiver estoque inicial, registra na tabela de entradas
    if (estoque > 0) {
      await sql`
        INSERT INTO entradas (data, quantidade, idProduto)
        VALUES (NOW(), ${estoque}, ${produto[0].id});
      `;
    }

    return res.status(201).json('Produto cadastrado com sucesso');
  } catch (error) {
    console.error(error);
    return res.status(500).json('Erro inesperado');
  }
});

//* Atualizar produto
routes.put('/produtos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, preco, estoque, categoria } = req.body;

    if (!nome || !preco) return res.status(400).json('Nome e preço obrigatórios');

    // Buscar estoque atual
    const produtoAtual = await sql`SELECT estoque FROM produtos WHERE id = ${id}`;
    if (produtoAtual.length === 0) return res.status(404).json('Produto não encontrado');

    const estoqueAtual = produtoAtual[0].estoque;

    // Atualizar produto
    await sql`
      UPDATE produtos
      SET nome = ${nome},
          descricao = ${descricao},
          preco = ${preco},
          estoque = ${estoque},
          categoria = ${categoria}
      WHERE id = ${id};
    `;

    // Registrar entrada ou saída se estoque mudou
    const diferenca = estoque - estoqueAtual;
    if (diferenca > 0) {
      await sql`
        INSERT INTO entradas (data, quantidade, idProduto)
        VALUES (NOW(), ${diferenca}, ${id});
      `;
    } else if (diferenca < 0) {
      await sql`
        INSERT INTO saidas (data, quantidade, idProduto)
        VALUES (NOW(), ${-diferenca}, ${id});
      `;
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json('Erro inesperado');
  }
});


//* Deletar produto
routes.delete('/produtos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      DELETE FROM produtos WHERE id = ${id};
    `;

    if (result.count === 0) {
      return res.status(404).json('Produto não encontrado');
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json('Erro inesperado');
  }
});

export default routes;
