const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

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

test('the Content Security Policy forbids inline scripts, eval and plugins', () => {
    const d = csp();
    assert.ok(d['script-src'], 'script-src must be set');
    assert.ok(!d['script-src'].includes("'unsafe-inline'"), "script-src must not allow 'unsafe-inline'");
    assert.ok(!d['script-src'].includes("'unsafe-eval'"), "script-src must not allow 'unsafe-eval'");
    assert.deepStrictEqual(d['object-src'], ["'none'"]);
    assert.ok(d['base-uri'], 'base-uri must be set');
});

test('third-party scripts are pinned with Subresource Integrity and allowed by the policy', () => {
    const allowed = csp()['script-src'];
    for (const { attrs } of scriptTags) {
        const src = attrs.match(/\ssrc="([^"]+)"/)?.[1];
        if (!src || !/^https?:/.test(src)) continue;
        assert.match(attrs, /\sintegrity="sha(256|384|512)-[^"]+"/, `${src} needs an integrity hash`);
        assert.match(attrs, /\scrossorigin="anonymous"/, `${src} needs crossorigin="anonymous"`);
        assert.ok(allowed.some((source) => src.startsWith(source)), `${src} is not allowed by script-src`);
    }
});

test('local scripts exist and live in src/, which the Pages deploy publishes', () => {
    for (const { attrs } of scriptTags) {
        const src = attrs.match(/\ssrc="([^"]+)"/)?.[1];
        if (!src || /^https?:/.test(src)) continue;
        assert.match(src, /^src\/[\w.-]+\.js$/, `${src} must be a .js file directly in src/`);
        assert.ok(fs.existsSync(path.join(root, src)), `${src} does not exist`);
    }
});
