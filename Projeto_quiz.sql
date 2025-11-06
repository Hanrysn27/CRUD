CREATE TABLE entradas (
  id SERIAL PRIMARY KEY,
  data TIMESTAMP DEFAULT NOW(),
  quantidade INT NOT NULL,
  idProduto INT REFERENCES produtos(id)
);


CREATE TABLE saidas (
  id SERIAL PRIMARY KEY,
  data TIMESTAMP DEFAULT NOW(),
  quantidade INT NOT NULL,
  destino_venda TEXT,
  idProduto INT REFERENCES produtos(id)
);

ALTER TABLE entradas
DROP CONSTRAINT entradas_idproduto_fkey,
ADD CONSTRAINT entradas_idproduto_fkey
FOREIGN KEY (idProduto) REFERENCES produtos(id) ON DELETE CASCADE;


ALTER TABLE saidas
DROP CONSTRAINT saidas_idproduto_fkey,
ADD CONSTRAINT saidas_idproduto_fkey
FOREIGN KEY (idProduto) REFERENCES produtos(id) ON DELETE CASCADE;