const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

// Stub the MySQL pool so the repository can be tested without a database
const calls = [];
const dbPath = path.resolve(__dirname, '../config/database.js');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: {
    execute: async (query, params) => {
      calls.push({ query, params });
      return [{ affectedRows: params ? params.length / 4 : 0 }];
    }
  }
};

const itemPedidoRepository = require('../repositories/itemPedidoRepository');

test('createMany uses placeholders and never concatenates values into SQL', async () => {
  const malicious = '1), (1, 1, 1, 0); DROP TABLE Pedidos; --';
  await itemPedidoRepository.createMany(7, [
    { id_item_cardapio: 3, quantidade: 2, preco_unitario_gravado: 19.9 },
    { id_item_cardapio: 5, quantidade: malicious, preco_unitario_gravado: 5 }
  ]);

  const { query, params } = calls.at(-1);
  assert.match(query, /VALUES \(\?, \?, \?, \?\), \(\?, \?, \?, \?\)/);
  assert.ok(!query.includes('DROP TABLE'));
  assert.deepEqual(params, [7, 3, 2, 19.9, 7, 5, malicious, 5]);
});
