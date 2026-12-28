# CLAUDE.md

Notes for coding agents working in this repository.

## Project overview

BareScript is a lightweight, embeddable scripting and expression language with a Python-like syntax. This repository is the **JavaScript implementation**; a companion **Python implementation** lives at `../bare-script-py/` and shares the same include-library `.bare` files and unit tests (synced via `make sync`). Both implementations are kept at 100% test coverage with identical test suites — changes here generally need a mirrored change in the Python repo.

## Authoring BareScript code

When writing, modifying, or reviewing BareScript code (`.bare` files, `markdown-script` blocks, MarkdownUp apps, or BareScript unit tests), first read `SKILL.md` at the repo root. It's the model-agnostic reference for the language, built-in library, include library, MarkdownUp app pattern, and unit-test / mocking pattern.

## javascript-build

This is a [javascript-build](https://github.com/craigahobbs/javascript-build#readme) package. Read the javascript-build skill before running tests, lint, or coverage, changing the Makefile, adding or upgrading a dependency, optimizing or simplifying code, or preparing a release: [`../javascript-build/SKILL.md`](../javascript-build/SKILL.md) if that file exists, otherwise [https://raw.githubusercontent.com/craigahobbs/javascript-build/main/SKILL.md](https://raw.githubusercontent.com/craigahobbs/javascript-build/main/SKILL.md).

Local Makefile overrides:

- `LINT_ARGS`, `COVER_ARGS` — also `bin/` and `perf/`
- `commit` also depends on `test-include`, `test-creator`, and `test-emacs`

Package-specific targets:

- `make test-include` — run the `.bare` test suite under `lib/include/test/` via the `bare` CLI, interpreted (with
  coverage) and compiled
- `make test-include TEST=<name>` — single `.bare` test. Note the asymmetry with `make test`: this is an **exact**
  test name, not a pattern (`unittest.bare` compares with `!=`), so a prefix like `testSchemaValidate` silently runs 0 tests
- `make perf` — benchmark BareScript (JS) and JavaScript across the `perf/` test suite (mandelbrot,
  schemaParse, schemaValidate, markdownParse, markdownElements, urlEncode, urlDecode, and the BareScript-only qrcodeMatrix —
  urlEncode/urlDecode race `urlEncodeQueryString`/`urlDecodeQueryString` against schema-markdown-js's
  `encodeQueryString`/`decodeQueryString`, the closest native analog even though they differ in percent-encoding
  scheme); if `../bare-script-py` exists, its
  `make perf` (BareScript (Py) and Python) also runs and its data is merged into the report. Each `perf/test.*` program takes a language
  label and an optional test name (all tests when omitted; iteration counts are tuned per test) and outputs
  `language,test,runs,timeMs` CSV rows — e.g. `node perf/test.js "JavaScript" schemaParse` or
  `bare perf/test.bare -v vLanguage "'BareScript (JS)'" -v vTest "'mandelbrot'"`
- `make perf TEST=<name>` — run a single perf test across all languages (a program silently skips a test it doesn't
  implement; an unknown test name fails the run)
- `make perf PERF_TIME_FLOOR=<ms>` — `perf/test.bare` can read the clock only in whole milliseconds, so `make perf`
  passes it a floor (100 ms by default) and it multiplies a test's iteration count until the run it times reaches
  that, then reports the count it used. Run the program directly and it keeps the tuned counts, which is what a
  build-to-build comparison wants; `perf/test.js` times with `performance.now()` and needs none of this. 100 ms is where precision
  stops costing time: above about 25 ms the machine's own noise dominates, so the spread across runs stays 2-4%
  whatever the floor, while 500 ms takes five times as long and reads 1-5% slower. Only figures measured at one
  floor compare
- `make test-creator` — run the BareScript Creator's unit tests (`static/creator/test/`) via the `bare` CLI;
  `TEST=<name>` runs one test (an exact name, as with `test-include`). The creator is a MarkdownUp app, published
  at <https://craigahobbs.github.io/bare-script/creator/>, that generates a BareScript project (Makefile, tests,
  the bare-script skill, and a `SPEC.md` from which `make` has Claude Code write the code) as a `.tar.gz` archive
  built with `tar.bare` and `gzip.bare`. `creator.bare` is the app (landing page, a form engine driven by a project
  type's field list, session-storage form values, a localStorage generation history); each project type is its own
  file (`creatorFrontend.bare`, `creatorFullStack.bare`) exporting a type object (`name`, `title`, `description`,
  `fields`, `validate`, `project`) registered in `creatorTypes`; `creatorUtil.bare` holds the shared file generators
  and name validation. `creatorFullStack.bare` is the full-stack template - a WSGI application modeled on
  bare-script-py's `wsgi.py` / `wsgi.bare` (a `backend/` JSON API, a `wsgi.py` WSGI entry point run by waitress, and a
  MarkdownUp `frontend/`) - and exports two types: the full-stack application and its backend-only option, the backend
  application
- `make test-emacs` — run the Emacs BareScript mode's unit tests (`static/language/test/barescript-mode-test.el`)
  in batch mode; `TEST=<regexp>` selects tests by ERT name. Skipped, with a message, when Emacs (`EMACS`, default
  `emacs`) isn't installed, so `make commit` doesn't require it
- `make sync` — push `SKILL.md`, `lib/include/`, and `static/` to the Python repo

`make perf` benchmarks the runtime itself. For optimizing an individual include file, write a throwaway `.bare` harness under `perf/` and run with `node bin/bare.js perf/<file>.bare` — `perf/` is outside the shipped package and isn't synced cross-repo, so harnesses can live there until you're done and then be removed (regenerate as needed).

## Responsible Maintenance

This project follows [Responsible Maintenance](https://craigahobbs.github.io/responsible-maintenance/): 100% unit test coverage, minimal total dependencies, pedantic static analysis, and no unused code. The javascript-build skill says how each is carried out here. After a meaningful code change, run its profile-guided optimization loop and then its simplification loop — where this file has its own procedure (the "Perf measurement" and "Simplification loop for `lib/include/*.bare`" sections below), that procedure takes precedence here.

## Architecture

### Modules

The runtime is split so the synchronous path stays free of `async`:

- **The parser is self-hosted**: `lib/include/barescriptParser.bare` (a line-for-line port of the former `lib/parser.js`) is the only parser implementation. `lib/includeSource.js` embeds **every include as its parser-compiled JSON script model** — gzip-compressed, base64-encoded, chunked, and decoded at module load, with `scriptLines` omitted (unused at runtime for system includes) — and the runtimes' system-include code JSON-parses any system include whose text starts with `{`; that's how the parser loads without a native parser and how all system includes skip parsing. `lib/runtime.js` exports the native-API wrappers `barescriptParseScript` / `barescriptParseExpression` (lazy bootstrap, throw `BareScriptParserError`), used by the CLI and non-system include parsing. The parsed model is validated against the schema in `lib/include/barescriptModel.bare`.
- `lib/runtime.js` — synchronous `executeScript` / `evaluateExpression`. Implements statement counting (`maxStatements`, default 1e9), coverage recording, and the core interpreter loop. System includes (`include <name.bare>`) execute synchronously from the embedded `systemIncludes` map; non-system includes require the async runtime. Also exports `barescriptLintScript`, an include-like stub that lazily executes the embedded `barescriptLint.bare` include library and computes the async-function names from the globals — used by the CLI's `-x`/`-s` modes and both runtimes' debug-mode include linting.
- `lib/runtimeAsync.js` — `executeScriptAsync` / `evaluateExpressionAsync`. Required when the script uses async globals (e.g. `systemFetch`, non-system includes). Mirrors the sync runtime's structure.
- `lib/includeSource.js` — **generated** module (Makefile target; regenerated when `lib/include/*.bare` or the Makefile's generator script changes) exporting the `systemIncludes` file-name → model-JSON map — each include file's parser-compiled script model as JSON text, gzip-compressed and base64-encoded, decoded at module load. The decode inflates all includes in parallel through the `DecompressionStream` Web API (Node 18+ and browsers, no dependency) under a top-level `await`, so the module and everything importing it load asynchronously; the exported map is plain strings and the runtime API stays synchronous. Checked in; never edit by hand — run `make lib/includeSource.js`. Caveat: regeneration parses the includes with the **previous** embed's parser, so a `barescriptParser.bare` change that alters generated script models needs a second regen pass (`touch lib/include/barescriptParser.bare && make lib/includeSource.js`) to reach a fixed point; semantics-neutral parser edits converge in one pass. Never delete the generated file to force a rebuild — the generator imports `lib/runtime.js`, which needs the embed to exist.
- `lib/library.js` — the 100 built-in functions (`scriptFunctions`) and the 48-alias expression-only set (`expressionFunctions`).
- `lib/include.js` — executes the include library (barescriptModel, data, markdown, qrcode, schema, url, etc.) from the embedded include source into a single module-private globals via the sync runtime at module load, and exports native stub functions for the include libraries' public functions (`barescriptValidateScript`, `dataAggregate`, `markdownParse`, `schemaParse`, `schemaValidate`, `urlEncode`, etc.). MarkdownUp-render, app-main, and async include functions are not stubbed. Only the doc build (and the tests) depends on it, so the core execution path and CLI skip the include bootstrap.
- `lib/value.js` — type coercion and comparison primitives (`valueType`, `valueCompare`, `valueArgsValidate`, etc.). Argument validation is declarative via `valueArgsModel`.
- `lib/options.js` — runtime option typedefs and the `urlFileRelative` URL resolver (platform-neutral).
- `lib/optionsNode.js` — Node-only `fetchFn` implementations (`fetchReadOnly`, `fetchReadWrite`) and `logStdout`. The browser/embedded use case skips this file.

### The compiler (`lib/runtimeCompile.js`) - JS only

The compiler has no Python counterpart, so the parity rules below do not apply to it, nor to the JS-only code
that supports it: the generated argument
validators (`valueArgsFast`), `valueCodegen`, and the `valueParseInteger` regex array in `lib/value.js`; the
per-regex match model
(`regexMatchGroups`), the `*Valid` exports, and the `stringEncode` loop in `lib/library.js`; and in
`lib/runtime.js` the shared system include models (`systemIncludeScript`), the extracted
`executeFunctionStatement` / `executeIncludeStatement`, and `executeStatementsResume`. The compiler is also
the one module besides `lib/runtimeAsync.js` that uses `async` / `await` - it creates the async script
function wrapper and generates async functions - but it calls the async interpreter only through the
functions `runtimeAsync.js` gives it (`compileAsyncRuntime`), so the sync runtime still does not import the
async one. `lib/runtime.js` remains the reference interpreter; the compiler is a tier above it that
generates a JavaScript function (`new Function`) for a script function's statements:

- **Tiers.** `defineScriptFunction` gives a function statement's global an `(args, options)` wrapper plus a
  direct entry point `$d(options, ...args)` that compiled call sites call without an arguments array. A
  function is interpreted until its second call (or its first, if it loops), then compiled. The state is
  keyed on the function *model* (a `WeakMap` per runtime - the sync runtime defines an `async` function as
  a sync function, so the two must not share compiled code), and system include models are parsed once and
  shared (`systemIncludeScript`), so a re-run with new globals starts compiled. A model must not be mutated
  after it first executes.
- **Function errors.** The interpreter catches any error but a runtime error at the function call, logs
  it, and returns null. A direct entry point does not throw such an error: it returns the `directError`
  value and the call site handles it, so there is no try/catch per call. The `(args, options)` wrapper
  turns it back into a throw. An intrinsic fast path that can throw (a write to a frozen host object, a string
  that is too long, a stack overflow) has `'throws': true` in its template, which moves it to a function per
  call site (`compileSiteFunc`) that returns `directError` the same way. A new template that can throw needs it.
- **Fallbacks to the interpreter**: statement coverage recording (checked on function entry, as the
  interpreter does), a globals object whose prototype is not `Object.prototype` or null, irreducible
  jumps (a jump into a loop), an async function containing a function or include statement, and an
  environment that forbids `new Function` (a CSP without `unsafe-eval`).
- **Code generation.** Locals are JavaScript variables (a definite-assignment analysis removes the
  "unassigned local reads the global" test where it can); the parser's jumps and labels become labeled
  blocks and loops; arithmetic trees are fused into one JavaScript expression with a single finite test
  and an operator-at-a-time fallback; 40 library functions have inline fast paths (`intrinsicTemplates`)
  whose failure case calls the real library function.
- **The statement counter** is charged a run at a time (to the next label, jump, return, or function
  call) - counting each statement measured 3-9% slower, 30% on `mandelbrot`. Passing `maxStatements` bails
  out to the interpreter at the run's first statement, so the limit is exact, with one exception: a
  function error that ends a function mid-run leaves the rest of that run counted.
- **Async functions** compile to async functions: a statement that calls an async function (tested when
  it executes) is evaluated by the async interpreter, everything else by compiled code.
- **The `compile` option** (`ExecuteScriptOptions`): `false` interprets the script, including functions that
  another execution has compiled. It does not apply to the embedded parser and linter, which execute with their
  own options - `BARESCRIPT_COMPILE=off` does. These two are the documented off switches; the other
  `BARESCRIPT_COMPILE` values are for testing the compiler.
- **`BARESCRIPT_COMPILE`** (environment variable): `off` interprets only - the A/B baseline; `all`
  compiles everything on first use; `force` does so even under coverage, which is how to run a test suite
  through the compiler. A BareScript suite's test results must not change under `force` (its coverage report
  is wrong). In `test/*.js`, four tests fail under `all` or `force` by design: the two `coverage` tests
  (`force` only) and the two `function args model mutation` tests, which mutate a model after it executes -
  they pass by default only because the function compiles on its second call, after the mutation. An
  integer sets the call threshold. Any other value is ignored. `make test-include-compile`, part of
  `make commit`, runs the include tests with `all` and coverage disabled - the other include test runs record
  coverage, so they test only the interpreter.

Known differences from the interpreter, all deliberate:

- The intrinsic fast paths test `object.constructor === Object` rather than the object's prototype
  (`Object.getPrototypeOf` is a builtin call - 36% of `schemaValidate`). They differ only for an object
  with the object prototype further up its chain, which only a host application can create.
- The fast paths assume the intrinsic globals are the library's. They are validated for every
  `executeScript` and whenever a function is called with a different options object, and every
  script-level write (`compileGlobalWrite`: top-level assignment, function definition, `systemGlobalSet`)
  is tracked. A host application that replaces one while a script is running, or between direct function
  calls that reuse one options object, is not.
- An undefined value (a regex match's unmatched group) reads as null. The interpreter's `objectGet` and
  `arrayGet` fast paths used to return it as-is, which made a local variable assigned from it read as
  unassigned; both tiers now return null, as the library functions always did.
- A host object's property getter that throws, read by a fast path, ends the calling function. The interpreter
  handles it as the function call's error.
- Any error thrown while compiling (a stack overflow on a very deep expression, an invalid model the
  interpreter tolerates) means the function is interpreted, permanently.
- An intrinsic call inside a fused arithmetic expression (`mathFloor(a) * 2 + b`) is fused only when the
  expression has no other call and no global read - the fused form evaluates the operands first, which
  would otherwise reorder calls.
- `test/testRuntimeCompile.js` runs a corpus through both tiers and asserts identical results, logs,
  statement counts, and errors. Add to it when changing the compiler.

The compiler executes roughly a billion statements in two seconds, so a long computation reaches the
default `maxStatements` (1e9) far sooner than it did interpreted.

### CLI

`bin/bare.js` is a thin shim around `lib/bare.js#main` that wires in `fetchReadWrite` + `logStdout`. `lib/bare.js` implements the `bare` CLI: argument parsing, `-c`/`-m`/`-d`/`-v`/`-s`/`-x` flags, HTML/MarkdownUp render modes, and the `-s`/`-x` lint modes (`-s` parse+lint only, `-x` lint with execution).

### Include library (`lib/include/*.bare`)

Pure-BareScript libraries (args parsing, data aggregation/charts, markdown rendering, diff, unittest framework, etc.) live under `lib/include/`. The `.bare` sources are **not** in the npm package — they ship embedded in the generated `lib/includeSource.js` and are loaded via `include <name.bare>` from its source map. Each has a `testXxx.bare` counterpart in `lib/include/test/` driven by `unittest.bare`. Modify with `make test-include` (not just `make test`).

### Library function documentation

`lib/library.js` and `.bare` files use the `// $function:` / `# $function:` doc-comment convention. `baredocCLI.bare` (run via the `bare` CLI in the `doc` target) reads these to generate the library documentation model JSON (e.g. `library-builtin.json`). To add a new built-in function:

1. Implement in `lib/library.js`, register in `scriptFunctions` (and `expressionFunctions` if expression-callable, plus `expressionFunctionMap` if the expression-context name differs).
2. Add the `$function: / $group: / $doc: / $arg:` doc block above it. Declare an optional argument as `$arg [name]:`, or `$arg [name = default]:` with a literal default - baredoc renders the "Optional (default is ...)" prefix and the published signature from it.
3. Add test cases in `test/testLibrary.js`.

`make doc` (and therefore `make commit`) also renders single-page Markdown versions of the library docs — `build/doc/library/barescript-library.md`, `barescript-library-model.md`, and `barescript-expression-library.md`, plus the runtime model as `build/doc/model/barescript-model.md` — published under <https://craigahobbs.github.io/bare-script/library/> and <https://craigahobbs.github.io/bare-script/model/>. Together with the language reference (published raw at <https://craigahobbs.github.io/bare-script/language/README.md>), these are the Markdown equivalents of the HTML docs, intended for fetching into an AI assistant's context alongside `SKILL.md`.

### Library group intros (`static/library/builtin/*.md`, `static/library/include/*.md`)

A baredoc group page renders the title, then the group's intro, then the function index, then the
functions. A long intro pushes the function index off the first screen, so intros are short by
default:

- **Do** orient: what the group is for, its central concept or data shape (data arrays, the current
  drawing, local-time datetimes), and the critical usage rules that apply across the group ("never
  `include <markdownUp.bare>`", a formatter that is not source-preserving).
- **Do** give one example when the group's functions combine in a way no single function's docs
  show - parse then validate, `argsParse` then `argsLink`, `drawNew` through `drawRender`.
- **Don't** tour the group one function at a time, document a single function or argument (that
  belongs in its `$doc` / `$arg`, or in the model's member docs), or restate general knowledge
  (a regex pattern cheat sheet).
- **Don't** repeat `libraryIntro.md`'s null-on-failure convention, and don't advertise async - it is
  a JavaScript-only necessity, and baredoc already marks each async function in its documentation.
- **Do** begin every code example that calls an include library function with that library's
  `include` statement, in intros and in function docs, so the example runs as-is and carries its
  include when read out of context. The exception is `markdownUp.bare`, which is never included.
- **Do** end a description, argument, or return doc with a period only when it has more than one
  sentence - a single sentence has no trailing period. An optional argument's "(optional, default
  ...)" is part of its rendered label, not its text, so the rule applies to the text as written.
- **Don't** use Markdown headers in intros or in function docs (`$doc` / `$arg` / `$return`) - baredoc
  renders them at different header levels on the group pages and the single page, so a header can't
  nest correctly in both. Use a bold lead-in instead.

A long intro is right where the content is a workflow or specification that belongs to no single
function - the `unittest.bare` project layout, the `unittestMock.bare` pattern, the baredoc comment
syntax. Before moving an intro's content into function docs, check whether the function already
documents it; most do. Builtin `$doc` changes in `lib/library.js` need the same change in
`../bare-script-py/src/bare_script/library.py`; the intros and `.bare` docs reach it by `make sync`.

## Conventions

- ESM throughout (`"type": "module"`). Use the `.js` extension in import paths.
- `make lint` runs simple-esm-lint, which has no configuration file; max line length 140 and single quotes. By
  convention (not linted): 4-space indent, and no blank line directly inside a block.
- The `.bare` include library is held to 100% too, by a separate mechanism: the include-test runners pass
  `'coverageMin': 100`, so a change that adds an unreached branch fails `make test-include` — not `make cover`.
  Either cover the new path with a test or drop it; the same dead-defensive-check caution below applies.
- The include test runners run in debug mode (`bare -d`), which logs every built-in function error (e.g.
  `Function "objectGet" failed with error: Invalid "object" argument value, null`) even though the call returns
  null and the tests pass. Check the top of the `make test-include` output after a change: the only lines before
  each report should be errors a test expects, each announced by a
  `systemLogDebug('NOTICE: The following "<function>" error is expected:')` line. Any other error line is a bug.
  Fix the code rather than adding a NOTICE - usually a guard before a nested call such as
  `objectGet(objectGet(expr, 'function'), 'name')`, whose inner call returns null for some inputs.
- All `lib/` code must keep coverage at 100% (`make cover`). New code without tests will fail `make commit`. Beware: defensive checks that become unreachable after a refactor (e.g. a `continue` guard left in place when the surrounding logic now guarantees its condition is false) will break coverage. Either remove the dead check and rely on the proven invariant, or add a test that exercises the defensive path.
- The sync runtime (`lib/runtime.js`) must remain non-async; only `lib/runtimeAsync.js` may use `await` (the generated `lib/includeSource.js` top-level `await` is module-load only and doesn't count). The two interpreters are kept structurally parallel — when changing one, mirror the change in the other. Exception: perf-only machinery is sync-only (e.g. the intrinsics fast path, the `evaluateExpressionHelper` globals-threading split). `evaluateExpressionAsync` delegates non-async expressions to the sync evaluator, the async statement loop evaluates a statement's non-async expression synchronously (no `await`, which would cost a microtask even on a plain value), and non-`async` script functions execute through the sync interpreter, so runtime optimization work targets `lib/runtime.js`; mirror semantic changes (e.g. the statement loop) into `lib/runtimeAsync.js`, not perf-only structure. `isAsyncExpr` caches each expression's called function names in a `WeakMap`, so its per-statement check is a name lookup, not a tree walk.
- BareScript literals: write objects as `{}` / `{'key': value}` and arrays as `[]` / `[a, b]` — never `objectNew()`
  or `arrayNew()`. The parser lowers both literal forms to the same `objectNew` / `arrayNew` AST nodes, so this is
  purely stylistic with no perf difference. (`arrayNewSize(n, value)` is a different function and stays.)
- Argument validation goes through `valueArgsModel` / `valueArgsValidate` from `lib/value.js`; do not hand-roll type checks in library functions.
- No runtime dependencies; avoid adding any.

## Perf measurement

When optimizing an include file, measure within a single session — system load drifts noticeably between runs minutes apart and will produce false-positive or false-negative wins. The reliable pattern:

```bash
git diff lib/include/foo.bare > /tmp/foo.patch
git checkout lib/include/foo.bare
node bin/bare.js perf/foo.bare    # BEFORE
git apply /tmp/foo.patch
node bin/bare.js perf/foo.bare    # AFTER
```

Have the harness run each scenario 3–5 times; the first iteration is usually slow due to JIT warmup — focus on the steady-state numbers. Treat changes under ~2% as noise. Optimization ideas that look promising in isolation often regress in real workloads — measure each candidate against a same-session baseline before committing.

The perf report aggregates by **best** per-run timing per language, not mean, which is why best-of-N interleaving is
the right protocol. The report's non-BareScript rows (`JavaScript`, `Python`) never touch the include library, so
their deltas in the same runs are a free noise control.

Same-session alone is not enough for small deltas — load drifts a few percent even within minutes, enough to fake or mask a win. For A/B comparisons, interleave the configurations in one loop (baseline, then candidate, repeated 3×) and compare best-of-N per configuration. This works for runtime changes too: save baseline and candidate copies of the changed module (e.g. `lib/runtime.js`) and copy the right one into place before each perf invocation — each CLI run is a fresh process, so swapping files between invocations is safe.

Prefer a *real* document over a synthetic one for the harness input. The distribution of features in real content — span density, link patterns, code-block sizes, paragraph length — reflects what users actually feed the library; a hand-built blob can over-weight one feature and miss the actual bottleneck. For markdown-rendering work, `static/language/README.md` is a convenient ~24 KB sample. Two practical notes:

- `systemFetch` is async, so a harness that calls it needs `async function main():`.
- `systemFetch` resolves relative paths against the script's directory, not the process CWD. From `perf/foo.bare`, the README is `'../static/language/README.md'`.

When an optimization is behaviorally correct but fails a test, consider whether the test is asserting on a "don't care" edge case — for example, a code-block-line input with a baked-in trailing `\n` that the parser pipeline never actually produces. Modifying the test input is sometimes the right call. Check whether the corner case is documented behavior first.

### Finding the hot spots: the statement profiler

`SKILL.md`'s *Optimizing and simplifying BareScript* has the portable version of what follows - the
profiler recipe, the loop it belongs to, and the simplification loop - written for BareScript in any
runtime. This section is the repo-specific half.

Timings tell you *whether* a change helped, not *where* to look. For that, use the runtime's coverage recorder as a per-line statement profiler. Coverage is skipped for system includes (`!script.system`), so the target must be included as a *local* file — copy it into `perf/` and include it by path, which also overrides the system definitions loaded earlier:

```
include <unittest.bare>
include 'fooVariant.bare'          # copy of lib/include/foo.bare

unittestCoverageStart()
fooEntryPoint(input)               # one representative call
unittestCoverageStop()

scripts = objectGet(unittestCoverageGlobal(), 'scripts')
for scriptName in objectKeys(scripts):
    covered = objectGet(objectGet(scripts, scriptName), 'covered')
    for lineno in objectKeys(covered):
        systemLog(scriptName + ' ' + lineno + ' ' + objectGet(objectGet(covered, lineno), 'count'))
    endfor
endfor
```

Annotating the source with those counts is what surfaces structural waste that reading the code does not — e.g. a guard chain whose remaining tests are still walked after a match, or a loop iterating declared members when most are absent from the value. Note that a `for ... in` loop costs ~4 recorded statements per iteration of index bookkeeping, and each `elif` costs ~2, so those lines look hot even when the body is trivial.

### Statement count is only a proxy when the statements do real work

Reducing recorded statements does **not** reliably reduce time. Measured on `schemaValidate`: statements removed that were jump/label/assignment bookkeeping cost about **5.5 ns each**, while `objectHas`-and-loop-work statements cost about **36 ns** and the overall average was about **71 ns**. A change that removed 5.7% of statements (converting every branch to an explicit return, eliminating the shared `valueNew = value` / `return valueNew` tail) delivered **0.4%** — noise. A change that removed a comparable share but included 160 `regexMatch` calls per run delivered nearly its full statement share.

So before trusting a statement-count estimate, check *what kind* of statement the change removes. Prioritize eliminating built-in calls (especially `regexMatch`/`regexReplace`), allocations, and interpreted function calls. Deprioritize eliminating jumps, `endif` labels, and plain assignments — and always confirm with an interleaved A/B before committing to the idea.

Two related traps worth remembering: the perf report's non-BareScript languages (`JavaScript`, `Python`) never touch `lib/include/`, so their deltas in the same runs are a free noise control — if they move as much as the BareScript numbers, you have measured nothing. And a candidate that adds a per-call memo only pays when one call does repeated work; it is a net loss on small inputs.

## Simplification loop for `lib/include/*.bare`

Separate from the perf work above, and never mixed with it: the aim is less code, more consistency,
and clearer expression, with the include suite's output and timings unchanged. `SKILL.md` carries the
method - review the whole file rather than the diff, run a repeated-window scan and an
unused-declaration scan, and take only candidates that are a shared helper for a repeated sequence,
an unread parameter or variable, a special case a general path already covers, a guard that restates
what the callee handles, or a name that does not match its neighbors. What is specific here:

- Gate every batch with `make commit`, and diff the include suite's output (`make test-include`)
  against a baseline captured before the batch - byte-identical, or it is a behavior change.
- The include tests pass `'coverageMin': 100`, so a removed branch must take its test with it and a
  new one must arrive with a test. Prefer deleting unreachable code to leaving it uncovered.
- Anything that changes `lib/include/*.bare` needs the same change in `../bare-script-py`.
  `../bare-script-c` vendors its own copy of `lib/include/`, but `make sync` no longer pushes to it -
  leave that copy alone until the two are reconnected.
- Confirm the timings did not move: a "simplification" that costs 5% on `schemaValidate` or
  `markdownParse` is an optimization question, not a simplification, and belongs in the other loop.

## Cross-repo workflow / tandem development

The JS and Python implementations are mirrors of each other — great effort has been made to keep `lib/*.js` and the corresponding `bare_script/*.py` files (runtime, value, parser, library, options, etc.) as close to line-for-line identical as possible, and they must stay that way. **Any change to one implementation needs a parallel change to the other in the same working session** — features, bug fixes, refactors, optimizations, and test additions all apply.

**`make sync` pushes outward, and the mirror repo defines the same target pushing the other way.** Always invoke it
as `make -C <repo> sync` — a shell left sitting in the mirror repo will silently sync in reverse and revert the work
you just finished.

Workflow for a tandem change:

- Changes to `lib/include/` or `static/` (the shared `.bare` sources and include-library tests): make the change here, run `make test-include`, then `make sync` to push to `../bare-script-py/`. Do not hand-edit those files in the Python repo.
- Changes to `lib/*.js`: make the parallel edit in `../bare-script-py/`'s corresponding module. Keep structure, naming, and ordering aligned so the two files diff cleanly.
- After editing both repos, run the full gate in each: `make commit` (tests + lint + 100% coverage), plus `make test-include`. For perf-sensitive changes also run `make perf` in both.
- For optimization work specifically: measure interleaved in both repos before recommending, and favor wins that make `bare-script` (JavaScript) faster, since JS is the more performance-sensitive target. Line-for-line parity beats one-sided gains — an optimization that requires structural divergence between the ports is dropped even if it wins big in one engine. (Verified: inlining leaf-expression evaluation into the expression evaluator's binary/argument sites gained 10–20% in CPython, which rewards eliminating function calls, but cost V8 8–40% by bloating the JIT-inlined hot function; it was rejected to keep the ports identical.) Stage the changes in each repo with a prepared commit message but don't commit until the measured deltas confirm the change helps — or at least doesn't regress — both implementations.

### The schema-markdown reference ports

`schema.bare`, `schemaParser.bare`, `schemaTypeModel.bare`, and `schemaUtil.bare` are ports of the **reference Schema
Markdown implementations**, which live in two more repositories:

- `../schema-markdown-js/lib/schema.js` and `lib/parser.js` (JavaScript)
- `../schema-markdown/src/schema_markdown/schema.py` and `parser.py` (Python)

These are kept as close to line-for-line identical with the `.bare` sources as the languages allow, so **a change to the
schema include files needs a matching change in both reference repos in the same session** — and vice versa. Each has its
own `make commit` gate (tests + lint + 100% coverage) that must pass. They are separate repositories with their own
branches; nothing syncs automatically.

Two corollaries, both learned the hard way:

- **Port changes that are perf-neutral in native code anyway.** A branch reorder or a restructured conditional may win
  several percent in the BareScript interpreter and nothing in JS/Python — port it regardless, to keep the sources
  aligned. A pure block move with no line-level churn is the ideal shape; verify it as one by comparing the sorted line
  multiset against `HEAD` before and after.
- **Drop optimizations that force structural divergence.** The reference implementations raise/throw on validation error
  and thread no state, so a BareScript optimization that hangs a per-call memo off the threaded `error` object has
  nowhere to live in them without adding a parameter to every recursive call. Prefer the change that keeps all four
  sources parallel, even when it measures slower.

### The markdown-model reference port

`markdown.bare`, `markdownParser.bare`, `markdownElements.bare`, and `markdownHighlight.bare` are a
port of **markdown-model**:

- `../markdown-model/lib/parser.js`, `lib/model.js`, `lib/elements.js`, `lib/highlight.js`

Keep them as close to line-for-line identical as the languages allow, so **a change to the markdown
include files needs a matching change in markdown-model in the same session — and vice versa.**
markdown-model has its own `make commit` gate (tests + lint + 100% coverage). The `.bare` sources
still sync to `../bare-script-py/` via `make sync`; do not hand-edit the Python copies.

The same corollaries as schema-markdown apply: port perf-neutral structure so the sources stay
aligned; drop optimizations that force divergence.

Host carve-outs (do not force these to match):

| Area | BareScript | markdown-model |
| --- | --- | --- |
| Naming | `markdownParse`, `markdownEscape`, `markdownTitle`, `markdownHighlightCodeBlockElements` | `parseMarkdown`, `escapeMarkdownText`, `getMarkdownTitle`, `codeBlockElements` |
| Type names | `MarkdownParagraph`, `MarkdownSpan`, `MarkdownHighlight`, … (prefixed) | `Paragraph`, `Span`, `Highlight`, … |
| Parse args | `markdownParse(lines...)` + `arrayFlat` | `(string\|string[], startLineNumber=1)` |
| `usedHeaderIds` | plain object | `Set` |
| Copy UI class / CSS vars | `barescript-no-print`, `--barescript-color-*` | `markdown-model-no-print`, `--markdown-model-color-*` |
| CSS | `static/markdown.css` (`light-dark()`) | `static/markdown-model.css` (`--markdown-model-dark-mode`) |
| Async | separate `*Async` functions | `markdownElementsAsync` awaits Promises |
| Validation extras | `markdownValidateEx` | throws from `validateMarkdownModel` |
| Nested helpers | top-level `markdownParserCloseParagraph` | closure over parse state |
| Code-block line join | `arrayJoin(lines, '\n') + '\n'` | preserve a line's existing trailing newline |
| Tests | `unittest.bare` / `make test-include` | `node --test` / `make test` |

Parallel modules: `markdownParser.bare` ↔ `lib/parser.js`; `markdown.bare` (types, validate, escape,
title, paragraph text, header id) ↔ `lib/model.js` + helpers in `lib/parser.js` / `lib/elements.js`;
`markdownElements.bare` ↔ `lib/elements.js`; `markdownHighlight.bare` ↔ `lib/highlight.js`. Include
tests `testMarkdown*.bare` ↔ `test/testParser.js`, `testParserSpans.js`, `testElements.js`,
`testHighlight*.js`.

