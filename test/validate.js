const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, '1.2.0');
assert.deepEqual(manifest.permissions.sort(), ['activeTab', 'scripting', 'storage']);
assert.equal(manifest.content_scripts.length, 1);
for (const file of ['content.js', 'popup.js', 'popup.html', 'popup.css']) {
  assert.ok(fs.statSync(path.join(root, file)).size > 0, `${file} must not be empty`);
}
const content = fs.readFileSync(path.join(root, 'content.js'), 'utf8');
const popup = fs.readFileSync(path.join(root, 'popup.html'), 'utf8');
assert.match(content, /margin-inline-start:\s*auto/);
assert.match(content, /margin-inline-end:\s*auto/);
assert.match(popup, /id="reset"/);
assert.match(popup, /id="language"/);
console.log('Manifest and required extension files are valid.');
