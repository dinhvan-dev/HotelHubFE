const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const backend = path.resolve('../HotelHub/HotelHub/src/main/java');
function files(root, extension) {
  return fs.readdirSync(root, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(path.join(root, entry.name), extension) : entry.name.endsWith(extension) ? [path.join(root, entry.name)] : []);
}
function normalize(value) {
  return decodeURIComponent(value).replace(/\{\w+:.*\}/g, '{param}').replace(/\{[^}]+\}/g, '{param}').replace(/\/$/, '');
}
const moduleExports = {};
new Function('exports', ts.transpileModule(fs.readFileSync('src/services/endpoints.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(moduleExports);
const endpoints = moduleExports.API_ENDPOINTS;
function resolve(node) {
  if (!node) return;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map(span => '{param}' + span.literal.text).join('');
  if (ts.isCallExpression(node)) { const value = resolve(node.expression); if (typeof value === 'function') return value('{param}'); }
  if (ts.isIdentifier(node) && node.text === 'API_ENDPOINTS') return endpoints;
  if (ts.isPropertyAccessExpression(node)) return resolve(node.expression)?.[node.name.text];
}
const calls = new Map();
const apiMethods = [];
const usages = new Map();
for (const file of [...files('src', '.ts'), ...files('src', '.tsx')]) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && /Api$/.test(node.name.text) && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
      for (const member of node.initializer.properties) if (member.name) apiMethods.push({ name: node.name.text + '.' + member.name.getText(source), file });
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const expression = node.expression;
      const object = expression.expression.getText(source);
      if (/Api$/.test(object)) {
        const name = object + '.' + expression.name.text;
        if (!usages.has(name)) usages.set(name, new Set());
        usages.get(name).add(file.replaceAll('\\', '/'));
      }
      if (object === 'http' && ['get', 'post', 'put', 'patch', 'delete'].includes(expression.name.text)) {
        const url = resolve(node.arguments[0]);
        if (typeof url === 'string' && url.startsWith('/api/')) {
          const key = expression.name.text.toUpperCase() + ' ' + normalize(url);
          if (!calls.has(key)) calls.set(key, new Set());
          calls.get(key).add(file.replaceAll('\\', '/'));
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const declared = [];
for (const file of files(backend, 'Controller.java')) {
  const text = fs.readFileSync(file, 'utf8');
  const base = text.match(/@RequestMapping\("([^"]+)"\)/)?.[1];
  if (!base) continue;
  for (const match of text.matchAll(/@(Get|Post|Put|Patch|Delete)Mapping(?:\(\s*"([^"]*)"\s*\))?/g)) {
    const key = match[1].toUpperCase() + ' ' + normalize(base + (match[2] || ''));
    declared.push({ key, file: path.basename(file) });
  }
}
async function run() {
  let live;
  try {
    const response = await fetch('http://localhost:8081/hotelhub/v3/api-docs', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Swagger HTTP ' + response.status);
    const schema = await response.json();
    live = new Set(Object.entries(schema.paths).flatMap(([url, operations]) => Object.keys(operations).filter(method => ['get', 'post', 'put', 'patch', 'delete'].includes(method)).map(method => method.toUpperCase() + ' ' + normalize(url))));
  } catch (error) { console.log('Live Swagger unavailable:', error.message); }
  const lines = [
    '# Đối chiếu API HotelHub', '',
    'Bảng được tạo từ controller Java, các lời gọi HTTP trong frontend và Swagger tại localhost:8081/hotelhub. Chỉ kiểm tra Swagger bằng GET; không đăng nhập hoặc gửi giao dịch/xóa dữ liệu.', '',
    '**Có lời gọi HTTP trong mã không đồng nghĩa đã kiểm thử thành công bằng tài khoản thật.** Cột Swagger xác nhận phiên bản server đang chạy có khai báo endpoint, không xác nhận quyền hoặc kết quả nghiệp vụ.', '',
    '| API chuẩn hóa | Controller | Lời gọi HTTP trong frontend | Swagger đang chạy |',
    '|---|---|---|---|',
  ];
  for (const item of declared.sort((a, b) => a.key.localeCompare(b.key))) {
    lines.push(`| \`${item.key}\` | ${item.file} | ${calls.has(item.key) ? [...calls.get(item.key)].join('<br>') : item.key.endsWith('/vnpay-ipn') ? 'Webhook VNPAY gọi server; không có nút frontend' : 'Chưa thấy lời gọi trực tiếp (cần đối chiếu thủ công)'} | ${live ? live.has(item.key) ? 'Có' : '**Chưa có**' : 'Chưa xác minh'} |`);
  }
  lines.push('', '## Lời gọi frontend chưa có controller trong source', '');
  const known = new Set(declared.map(item => item.key));
  for (const [key, refs] of calls) if (!known.has(key)) lines.push(`- \`${key}\`: ${[...refs].join(', ')}`);
  lines.push('', '## Hàm service chưa thấy nơi sử dụng', '', 'Các API đọc thay thế có thể chưa cần màn hình riêng. Danh sách này phân biệt việc có hàm service với việc đã gọi hàm đó.', '');
  for (const method of apiMethods) if (!usages.has(method.name)) lines.push(`- \`${method.name}\` — ${method.file.replaceAll('\\', '/')}`);
  lines.push('', '## Giới hạn', '', '- Tham số URL được chuẩn hóa thành `{param}` để so sánh các tên id khác nhau.', '- Lời gọi qua biến URL hoặc abstraction khác cần đối chiếu thủ công.', '- Backend đang chạy phải được cập nhật/khởi động lại nếu cột Swagger báo chưa có endpoint mới.', '- API booking self-service của GUEST (`/api/v1/bookings/my`) và API báo cáo (`/api/v1/reports/*`) đã được triển khai và kết nối trên frontend; riêng webhook VNPAY IPN do server VNPAY gọi trực tiếp.', '');
  fs.mkdirSync('docs', { recursive: true });
  fs.writeFileSync('docs/api-connection-audit.md', lines.join('\n'));
  console.log(`Audited ${declared.length} controller operations; ${declared.filter(item => calls.has(item.key)).length} matched HTTP call sites.`);
  console.log('Saved docs/api-connection-audit.md');
  if (live) console.log('Declared in source but absent from running Swagger:', declared.filter(item => !live.has(item.key)).map(item => item.key));
}
run().catch(error => { console.error(error); process.exitCode = 1; });
