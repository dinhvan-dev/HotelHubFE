const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const axios = require('axios');
let clearCalls = 0;
let refreshCalls = 0;
function load(file) {
  file = path.resolve(file);
  const module = { exports: {} };
  const source = fs.readFileSync(file, 'utf8').replaceAll('import.meta.env', "({ VITE_API_BASE_URL: '/hotelhub' })");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', 'module', code)(name => {
    if (name === 'axios') return axios;
    if (name === './tokenStorage') return { tokenStorage: { getAccessToken: () => 'test-expired-token', getRefreshToken: () => 'test-refresh-token', clear: () => clearCalls++ } };
    return load(path.resolve(path.dirname(file), name + '.ts'));
  }, module.exports, module);
  return module.exports;
}
async function run() {
  const { isCredentialRequest } = load('src/services/authRequestPolicy.ts');
  assert.equal(isCredentialRequest('/api/auth/login'), true);
  assert.equal(isCredentialRequest('/api/auth/register'), true);
  assert.equal(isCredentialRequest('/api/auth/refresh-token'), true);
  assert.equal(isCredentialRequest('/api/v1/bookings'), false);
  const { getLoginErrorMessage } = load('src/features/auth/utils/loginError.ts');
  const invalid = getLoginErrorMessage({ response: { status: 401 } });
  const blocked = getLoginErrorMessage({ response: { status: 403, data: 'Invalid CORS request' } });
  const offline = getLoginErrorMessage({ code: 'ERR_NETWORK' });
  assert.notEqual(blocked, invalid);
  assert.notEqual(offline, invalid);
  assert.equal(getLoginErrorMessage(new Error('Missing role')), 'Missing role');
  const originalPost = axios.post;
  axios.post = async () => { refreshCalls++; throw new Error('Unexpected refresh'); };
  try {
    const { axiosClient } = load('src/services/axiosClient.ts');
    let sent;
    axiosClient.defaults.adapter = async config => {
      sent = config;
      throw new axios.AxiosError('Rejected', 'ERR_BAD_REQUEST', config, undefined, { status: 401, data: { message: 'Invalid credentials' }, config, headers: {}, statusText: 'Unauthorized' });
    };
    await assert.rejects(axiosClient.post('/api/auth/login', { username: 'test-user', password: 'test-password' }));
    assert.equal(sent.headers.get('Authorization'), undefined);
    assert.equal(refreshCalls, 0);
    assert.equal(clearCalls, 0);
  } finally { axios.post = originalPost; }
  const env = fs.readFileSync('.env', 'utf8');
  assert.match(env, /^VITE_API_BASE_URL=\/hotelhub\s*$/m);
  console.log('PASS: same-origin API URL, auth requests omit old bearer tokens, login 401 does not refresh/logout, distinct login errors.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
