const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Runs src/app.js against a tiny stand-in for the page, enough to drive file selection.
function loadApp({ pageCount = 4, failLoad = false } = {}) {
    const elements = new Map();
    const element = (id) => {
        if (!elements.has(id)) {
            elements.set(id, {
                id,
                disabled: false,
                checked: false,
                value: '',
                textContent: '',
                innerHTML: '',
                options: [],
                getElementsByTagName: (tag) =>
                    id === 'signature-size' && tag === 'option'
                        ? [4, 8, 12, 16].map((v) => ({ value: String(v), textContent: '' }))
                        : [],
                classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
                addEventListener() {},
                appendChild() {},
                removeChild() {},
                setAttribute() {},
            });
        }
        return elements.get(id);
    };
    const context = {
        console: { log() {}, warn() {}, error() {} },
        document: {
            getElementById: element,
            createElement: () => element(`created-${elements.size}`),
            body: element('body'),
        },
        PDFLib: {
            PDFDocument: {
                load: async () => {
                    if (failLoad) throw new Error('bad pdf');
                    return { getPageCount: () => pageCount };
                },
            },
        },
    };
    context.window = context;
    vm.createContext(context);
    const root = path.join(__dirname, '..', 'src');
    for (const file of ['imposition_logic.js', 'layout_logic.js', 'signature_logic.js', 'app.js']) {
        vm.runInContext(fs.readFileSync(path.join(root, file), 'utf-8'), context, { filename: file });
    }
    return { context, button: element('process-btn') };
}

const pdf = (name = 'book.pdf', size = 1000) => ({
    name,
    size,
    type: 'application/pdf',
    arrayBuffer: async () => new ArrayBuffer(8),
});

test('a valid PDF picked after a rejected file can be processed', async () => {
    const { context, button } = loadApp();
    await context.handleFileSelect({ target: { files: [{ name: 'notes.txt', size: 10, type: 'text/plain' }] } });
    assert.strictEqual(button.disabled, true, 'a non-PDF disables the button');

    await context.handleFileSelect({ target: { files: [pdf()] } });
    assert.strictEqual(button.disabled, false, 'a readable PDF turns the button back on');
});

test('a valid PDF picked after an oversized one can be processed', async () => {
    const { context, button } = loadApp();
    await context.handleFileSelect({ target: { files: [pdf('huge.pdf', 60 * 1024 * 1024)] } });
    assert.strictEqual(button.disabled, true);
    await context.handleFileSelect({ target: { files: [pdf()] } });
    assert.strictEqual(button.disabled, false);
});

test('a PDF that cannot be read leaves the button off', async () => {
    const { context, button } = loadApp({ failLoad: true });
    await context.handleFileSelect({ target: { files: [pdf()] } });
    assert.strictEqual(button.disabled, true);
});
