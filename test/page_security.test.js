const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({
    attrs: m[1],
    body: m[2],
}));

function csp() {
    const meta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
    assert.ok(meta, 'index.html must declare a Content-Security-Policy');
    const directives = {};
    for (const part of meta[1].split(';')) {
        const [name, ...values] = part.trim().split(/\s+/);
        if (name) directives[name] = values;
    }
    return directives;
}

test('no executable script is written directly into the page', () => {
    for (const { attrs, body } of scriptTags) {
        const isData = /type="application\/ld\+json"/.test(attrs);
        const hasSrc = /\ssrc="/.test(attrs);
        assert.ok(isData || hasSrc, `inline <script${attrs}> found; move it into src/`);
        if (hasSrc) assert.strictEqual(body.trim(), '', 'a <script src> must have no body');
    }
});

test('the Content Security Policy forbids inline code, outside sources and plugins', () => {
    const d = csp();
    for (const name of ['script-src', 'style-src', 'font-src']) {
        assert.deepStrictEqual(d[name], ["'self'"], `${name} must be 'self' only, so the page loads nothing from other sites`);
    }
    assert.deepStrictEqual(d['object-src'], ["'none'"]);
    assert.ok(d['base-uri'], 'base-uri must be set');
});

test('no style block or style attribute is written into the page', () => {
    assert.ok(!/<style[\s>]/i.test(html), 'move <style> blocks into src/input.css');
    assert.ok(!/\sstyle="/i.test(html), 'move style attributes into classes in src/input.css');
});

test('scripts are local, live where the Pages deploy publishes them, and pdf-lib is pinned by hash', () => {
    for (const { attrs } of scriptTags) {
        const src = attrs.match(/\ssrc="([^"]+)"/)?.[1];
        if (!src) continue;
        assert.ok(!/^[a-z]+:|^\/\//i.test(src), `${src} must be served from this site`);
        assert.match(src, /^(src\/[\w.-]+\.js|vendor\/[\w.-]+\.js)$/, `${src} must be a .js file in src/ or vendor/`);
        assert.ok(fs.existsSync(path.join(root, src)), `${src} does not exist`);
    }
    const pdfLib = scriptTags.find(({ attrs }) => attrs.includes('vendor/pdf-lib.min.js'));
    assert.ok(pdfLib, 'pdf-lib must load from vendor/pdf-lib.min.js');
    const integrity = pdfLib.attrs.match(/\sintegrity="(sha384-[^"]+)"/)?.[1];
    assert.ok(integrity, 'vendor/pdf-lib.min.js needs an integrity hash');
    const digest = 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(path.join(root, 'vendor/pdf-lib.min.js'))).digest('base64');
    assert.strictEqual(integrity, digest, 'the integrity hash must match vendor/pdf-lib.min.js');
});

test('vendored files match the versions in package.json', { skip: !fs.existsSync(path.join(root, 'node_modules')) && 'run npm ci first' }, () => {
    const same = (a, b) => assert.ok(
        fs.readFileSync(path.join(root, a)).equals(fs.readFileSync(path.join(root, b))),
        `${a} differs from ${b}; copy it again after updating the package`
    );
    same('vendor/pdf-lib.min.js', 'node_modules/pdf-lib/dist/pdf-lib.min.js');
    for (const file of fs.readdirSync(path.join(root, 'vendor/fonts')).filter((f) => f.endsWith('.woff2'))) {
        same(`vendor/fonts/${file}`, `node_modules/@fontsource/inter/files/${file}`);
    }
});
