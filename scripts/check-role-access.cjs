const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
function load(file) {
  file = path.resolve(file);
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'exports', 'module', code)(
    name => load(path.resolve(path.dirname(file), name + '.ts')), module.exports, module,
  );
  return module.exports;
}
const { normalizeRoles } = load('src/constants/roles.ts');
const { getLoginDestination } = load('src/routes/routeHelpers.ts');
const { WORKSPACE_NAV, hasPermission } = load('src/constants/access.ts');
const homes = { ADMIN: '/dashboard/admin', MANAGER: '/dashboard/management', RECEPTIONIST: '/dashboard/frontoffice', HOUSEKEEPER: '/dashboard/housekeeping', ACCOUNTANT: '/dashboard/billing', GUEST: '/' };
for (const [role, home] of Object.entries(homes)) {
  const roles = normalizeRoles(['ROLE_' + role]);
  assert.deepEqual(roles, [role]);
  assert.equal(getLoginDestination(roles), home);
  if (role !== 'GUEST') assert.ok(WORKSPACE_NAV.some(item => item.path === home && hasPermission(roles, item.permission)));
}
assert.equal(hasPermission(['GUEST'], 'admin'), false);
assert.equal(hasPermission(['HOUSEKEEPER'], 'billing'), false);
assert.equal(hasPermission(['HOUSEKEEPER'], 'createCleaningTask'), false);
assert.equal(hasPermission(['HOUSEKEEPER'], 'cleanRooms'), true);
for (const role of ['ADMIN', 'MANAGER', 'RECEPTIONIST']) {
  assert.equal(hasPermission([role], 'housekeeping'), true);
  assert.equal(hasPermission([role], 'createCleaningTask'), true);
  assert.equal(hasPermission([role], 'cleanRooms'), false);
}
assert.equal(hasPermission(['RECEPTIONIST'], 'createCleaningTask'), true);
assert.equal(hasPermission(['RECEPTIONIST'], 'manageBlacklist'), false);
assert.equal(hasPermission(['ACCOUNTANT'], 'addCharge'), false);
assert.equal(hasPermission(['ACCOUNTANT'], 'property'), false);
assert.equal(hasPermission(['MANAGER'], 'property'), true);
assert.equal(getLoginDestination(['ADMIN'], '/'), homes.ADMIN);
assert.equal(getLoginDestination(['GUEST'], '/dashboard/admin'), '/');
assert.equal(getLoginDestination(['GUEST'], '/booking?room=123'), '/booking?room=123');
assert.equal(getLoginDestination(['HOUSEKEEPER'], '/dashboard/billing'), homes.HOUSEKEEPER);
assert.equal(getLoginDestination(['ADMIN'], '//example.com'), homes.ADMIN);
console.log('PASS: six role landing pages, Spring authorities, restricted actions and redirects.');
