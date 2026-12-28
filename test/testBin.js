// Licensed under the MIT License
// https://github.com/craigahobbs/bare-script/blob/main/LICENSE

import {strict as assert} from 'node:assert';
import {execPath} from 'node:process';
import {fileURLToPath} from 'node:url';
import {helpText} from '../lib/bare.js';
import {spawnSync} from 'node:child_process';
import test from 'node:test';


// Run a script of the package - its exit code and output
function runScript(path, args) {
    const {status, stdout, stderr} = spawnSync(
        execPath, [fileURLToPath(new URL(`../${path}`, import.meta.url)), ...args], {'encoding': 'utf8'}
    );
    return {status, stdout, stderr};
}


test('bin/bare.js', () => {
    assert.deepEqual(runScript('bin/bare.js', ['-c', 'systemLog("Hello")']), {'status': 0, 'stdout': 'Hello\n', 'stderr': ''});

    // The script's result is the exit code
    assert.deepEqual(runScript('bin/bare.js', ['-c', 'return 3']), {'status': 3, 'stdout': '', 'stderr': ''});
    assert.deepEqual(runScript('bin/bare.js', ['-h']), {'status': 1, 'stdout': `${helpText}\n`, 'stderr': ''});
});


test('bin/bare.js, long output', () => {
    // More than a pipe holds - all of it is written before the exit
    const {status, stdout} = runScript('bin/bare.js', ['-c', 'systemLog(stringRepeat("0123456789", 100000))']);
    assert.equal(status, 0);
    assert.equal(stdout, `${'0123456789'.repeat(100000)}\n`);
});


test('perf/test.js', () => {
    // Every test's language, name, runs, and time (ms)
    const {status, stdout, stderr} = runScript('perf/test.js', []);
    assert.deepEqual([status, stderr], [0, '']);
    const rows = stdout.trimEnd().split('\n').map((line) => line.split(','));
    assert.deepEqual(rows.map(([language, name, runs]) => [language, name, runs]), [
        ['JavaScript', 'mandelbrot', '1'],
        ['JavaScript', 'schemaParse', '250'],
        ['JavaScript', 'schemaValidate', '250'],
        ['JavaScript', 'markdownParse', '250'],
        ['JavaScript', 'markdownElements', '1000'],
        ['JavaScript', 'urlEncode', '2000'],
        ['JavaScript', 'urlDecode', '2000']
    ]);
    assert(rows.every(([,,, timeMs]) => Number(timeMs) > 0));

    // One test, and a test that it doesn't have
    assert.match(runScript('perf/test.js', ['Other', 'urlDecode']).stdout, /^Other,urlDecode,2000,[\d.]+\n$/);
    assert.deepEqual(runScript('perf/test.js', ['Other', 'dataTable']), {'status': 0, 'stdout': '', 'stderr': ''});
});
