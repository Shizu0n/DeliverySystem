const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sanitize, sanitizeString } = require('../utils/logSanitizer');

test('masks e-mail and CPF inside a MySQL duplicate-entry message', () => {
  const message = "Duplicate entry 'maria.souza@email.com' for key 'Clientes.email'";
  assert.equal(sanitizeString(message), "Duplicate entry 'm***@email.com' for key 'Clientes.email'");
  assert.equal(
    sanitizeString("Duplicate entry '123.456.789-09' for key 'cpf'"),
    "Duplicate entry '***.***.***-**' for key 'cpf'"
  );
});

test('masks CNPJ', () => {
  assert.equal(sanitizeString('CNPJ 12.345.678/0001-95'), 'CNPJ **.***.***/****-**');
});

test('masks tokens and passwords in query strings and headers', () => {
  assert.equal(sanitizeString('/api/x?token=abc.def&page=2'), '/api/x?token=***&page=2');
  assert.equal(sanitizeString('Authorization: Bearer eyJhbGci.payload.sig'), 'Authorization: ***');
  assert.equal(sanitizeString('mysql://root:s3cr3t@db:3306/delivery'), 'mysql://root:***@db:3306/delivery');
});

test('masks sensitive keys in objects recursively', () => {
  const input = { email: 'a@b.com', senha: '123456', nested: { token: 'x', ok: 'keep' } };
  assert.deepEqual(sanitize(input), {
    email: 'a***@b.com',
    senha: '***',
    nested: { token: '***', ok: 'keep' }
  });
});

test('leaves ordinary text and ids alone', () => {
  assert.equal(sanitizeString('Pedido 42 criado'), 'Pedido 42 criado');
  assert.equal(sanitize(undefined), undefined);
});
