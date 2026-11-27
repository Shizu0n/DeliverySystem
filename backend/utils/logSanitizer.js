/**
 * Masks sensitive data before it is written to the logs.
 *
 * Covered: secret-looking keys in objects (senha, password, token, authorization,
 * cookie, cpf, cnpj...), credentials in connection URLs (user:password@host),
 * secret key=value pairs in free text and query strings, Bearer tokens,
 * e-mail addresses and CPF/CNPJ numbers (e.g. inside MySQL "Duplicate entry" messages).
 */
const MASK = '***';

const SENSITIVE_KEY = /^(senha|senha_atual|nova_senha|password|passwd|pwd|token|access_?token|refresh_?token|authorization|cookie|secret|api_?key|cpf|cnpj)$/i;
const URL_USERINFO = /(\/\/[^/\s:@]+):[^@\s/]+@/g;
const SECRET_PAIR = /\b(senha|password|passwd|pwd|token|access_token|refresh_token|secret|api_?key|authorization)(\s*[=:]\s*)((?:bearer\s+)?[^&;,\s'"]+)/gi;
const BEARER = /(bearer\s+)[A-Za-z0-9._~+/=-]+/gi;
const EMAIL = /([A-Za-z0-9])[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
const CNPJ = /(?<!\d)\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}(?!\d)/g;
const CPF = /(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g;

function sanitizeString(value) {
  if (typeof value !== 'string' || value.length === 0) return value;
  return value
    .replace(URL_USERINFO, `$1:${MASK}@`)
    .replace(SECRET_PAIR, `$1$2${MASK}`)
    .replace(BEARER, `$1${MASK}`)
    .replace(EMAIL, `$1${MASK}$2`)
    .replace(CNPJ, '**.***.***/****-**')
    .replace(CPF, '***.***.***-**');
}

function sanitize(value, depth = 0) {
  if (depth > 5 || value === null || value === undefined) return value;
  if (typeof value === 'string') return sanitizeString(value);
  if (Array.isArray(value)) return value.map(item => sanitize(item, depth + 1));
  if (typeof value === 'object') {
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      result[key] = SENSITIVE_KEY.test(key) ? MASK : sanitize(item, depth + 1);
    }
    return result;
  }
  return value;
}

module.exports = { sanitize, sanitizeString, MASK };
