# Changelog

## 5.3.3 (2026-12-28)

- [b25aa05](https://github.com/craigahobbs/bare-script/commit/b25aa05) - remove c8 - make cover uses Node's built-in test coverage \(javascript-build\); "c8 ignore" comments are "node:coverage ignore", and the tests' changes for Node's coverage

## 5.3.2 (2026-12-21)

- [ddad1d9](https://github.com/craigahobbs/bare-script/commit/ddad1d9) - compile script functions to JavaScript - 9 to 145 times faster than the interpreter on the performance tests; the compile option turns it off

- [b23f63e](https://github.com/craigahobbs/bare-script/commit/b23f63e) - the library intro's debug mode link is the markdown-up README's \(the application's page is now its landing page\)

- [0d253a8](https://github.com/craigahobbs/bare-script/commit/0d253a8) - the skill's makefile runs on Linux, macOS, and Windows - its venv's Scripts directory with the Windows Python, and no screenshots target that rasterizes with a browser

- [46eb786](https://github.com/craigahobbs/bare-script/commit/46eb786) - the Creator's landing page says its projects are Responsibly Maintained

- [9f06d0f](https://github.com/craigahobbs/bare-script/commit/9f06d0f) - the Creator's projects follow Responsible Maintenance; the skill runs the optimization and simplification loops after a meaningful change; the project follows Responsible Maintenance - the README's badge and CLAUDE.md's section; CLAUDE.md reads the build skill for dependencies, optimizing, simplifying, and releases too; the README no longer says how the project was started

## 5.3.1 (2026-12-15)

- [600b310](https://github.com/craigahobbs/bare-script/commit/600b310) - lint with simple-lint - the makefile stub no longer downloads eslint.config.js, and the eslint dev dependencies are replaced with simple-esm-lint

## 5.3.0 (2026-11-25)

- [912b21b](https://github.com/craigahobbs/bare-script/commit/912b21b) - add markdownUp.bare voice functions - voiceSpeak, voiceSetText, voiceState, voiceClose, voiceSay, voiceLoad, and voiceReady - and their unittestMock.bare mocks

## 5.2.3 (2026-11-18)

- [9da8f89](https://github.com/craigahobbs/bare-script/commit/9da8f89) - optimize data.bare, dataTable.bare, diff.bare, hash.bare, and markdownString.bare

- [5c8f501](https://github.com/craigahobbs/bare-script/commit/5c8f501) - language reference - document the CLI exit status, line-based statements, function argument and return rules, include paths, and statement limits; add the BareScript Creator link

- [164e4e1](https://github.com/craigahobbs/bare-script/commit/164e4e1) - BareScript Creator - generated Makefiles take OLLAMA="model" to run Claude Code with an Ollama model, or GROK=1 to run Grok Build

## 5.2.2 (2026-10-10)

- [6fd945d](https://github.com/craigahobbs/bare-script/commit/6fd945d) - bare CLI - exit once stdout is flushed, so output piped to another program isn't truncated

- [da6b26a](https://github.com/craigahobbs/bare-script/commit/da6b26a) - bare-script skill - don't rely on incidental data row or object key order

## 5.2.1 (2026-10-10)

- [d59195b](https://github.com/craigahobbs/bare-script/commit/d59195b) - dataLineChart.bare - assign the color field colors in legend order by default, so the dash patterns go to the lines at the bottom of the legend

- [1528d18](https://github.com/craigahobbs/bare-script/commit/1528d18) - BareScript Creator - say BareScript in the Frontend and Full-Stack Application descriptions

- [179548f](https://github.com/craigahobbs/bare-script/commit/179548f) - BareScript Creator - show the project types as a table with unbreakable link titles

## 5.2.0 (2026-10-09)

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - add the wsgi.bare include library - schema-validated JSON API WSGI applications, with static files and API documentation \(wsgiAPIDoc.bare\), hosted by bare-script-py's wsgi.py

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - add the Full-Stack Application and Backend Application BareScript Creator project types

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - add hash.bare - SHA-256 hashes, HMAC-SHA256 message authentication codes, constant-time comparison, and hexadecimal formatting

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - add the systemFetch request "method" member - the CLI's local file fetch reads with GET, writes with POST or PUT, and deletes with DELETE

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - a Schema Markdown date member also accepts a datetime string at midnight in its own timezone

- [be291ea](https://github.com/craigahobbs/bare-script/commit/be291ea) - barescript-mode.el 1.0, and make test-emacs \(run by make commit\) tests it

## 5.1.17 (2026-10-04)

- [05145b6](https://github.com/craigahobbs/bare-script/commit/05145b6) - add barescriptLintUnboundGlobals - compute a script or expression model's unbound global variables

## 5.1.16 (2026-10-02)

- [3639592](https://github.com/craigahobbs/bare-script/commit/3639592) - library documentation improvements - function signatures, optional argument syntax, shorter intros, and more examples

- [f040ee4](https://github.com/craigahobbs/bare-script/commit/f040ee4) - rename "BareScript Creator" to "The BareScript Creator"

- [97355ea](https://github.com/craigahobbs/bare-script/commit/97355ea) - evaluate non-async statement expressions synchronously in the async runtime

- [5113c2e](https://github.com/craigahobbs/bare-script/commit/5113c2e) - fail unittestDeepEqual when JSON serialization fails \(mirror of bare-script-py\)

## 5.1.15 (2026-10-01)

- [c0ad579](https://github.com/craigahobbs/bare-script/commit/c0ad579) - reject a non-finite number as an integer argument \(mirror of bare-script-py\)

## 5.1.14 (2026-09-30)

- [6be86b1](https://github.com/craigahobbs/bare-script/commit/6be86b1) - binary data, the base64, gzip, and tar includes, and the BareScript Creator

## 5.1.13 (2026-09-14)

- [c4d4dec](https://github.com/craigahobbs/bare-script/commit/c4d4dec) - barescriptLint - dispatch on a node's member directly

- [972f155](https://github.com/craigahobbs/bare-script/commit/972f155) - barescriptParser - find an element's terminator with a string comparison

- [95eaf45](https://github.com/craigahobbs/bare-script/commit/95eaf45) - dataLineChart - the first ten of Tableau's twenty as the categorical palette

- [96b7ac5](https://github.com/craigahobbs/bare-script/commit/96b7ac5) - dataLineChart and draw.bare - profile-guided optimizations

- [4d8e0be](https://github.com/craigahobbs/bare-script/commit/4d8e0be) - dataLineChart - an eight color categorical palette

- [ad5d70f](https://github.com/craigahobbs/bare-script/commit/ad5d70f) - draw.bare - measure text with per-character font metrics

- [8a28c86](https://github.com/craigahobbs/bare-script/commit/8a28c86) - dataLineChart - axis padding, and annotation labels that match their axis

## 5.1.12 (2026-09-12)

- [9394643](https://github.com/craigahobbs/bare-script/commit/9394643) - document that an automatic axis spans its data

- [da007f6](https://github.com/craigahobbs/bare-script/commit/da007f6) - dataLineChart - an automatic axis spans its data, and a faster drawLineChart

## 5.1.11 (2026-09-12)

- [13231c0](https://github.com/craigahobbs/bare-script/commit/13231c0) - rework dataLineChart axes, and draw the chart through draw.bare

- [c91bdbd](https://github.com/craigahobbs/bare-script/commit/c91bdbd) - optimize the markdown element and syntax-highlight passes

- [3a57fb0](https://github.com/craigahobbs/bare-script/commit/3a57fb0) - optimize the markdown parser - markdownParse is 8.9% faster

- [db8ea6c](https://github.com/craigahobbs/bare-script/commit/db8ea6c) - return null instead of Infinity or NaN - mathRound and numberParseInt past the double range, jsonParse numbers past it, datetimeNew past the Date range - bound mathAcos and mathAsin to -1 to 1, and make a number literal past the double range a parse error

## 5.1.10 (2026-09-05)

- [6e0bff7](https://github.com/craigahobbs/bare-script/commit/6e0bff7) - fix Safari include decode - read the decompression stream with a reader instead of async iteration

- [7b0f6da](https://github.com/craigahobbs/bare-script/commit/7b0f6da) - update README performance numbers

## 5.1.9 (2026-09-04)

- [db6c5f8](https://github.com/craigahobbs/bare-script/commit/db6c5f8) - embed the include library models with gzip and base64 instead of dictionary compression

## 5.1.8 (2026-09-04)

- [46c1215](https://github.com/craigahobbs/bare-script/commit/46c1215) - create the include fetch cache with a nullish assignment

- [77058be](https://github.com/craigahobbs/bare-script/commit/77058be) - share the include-tracking and include-lint helpers between the sync and async runtimes

- [790742c](https://github.com/craigahobbs/bare-script/commit/790742c) - simplify the include library - normalized option objects, shared storage mocks, and an error helper

- [2ae2ea3](https://github.com/craigahobbs/bare-script/commit/2ae2ea3) - regexMatchAll exec loop, arrayJoin fast path, systemType intrinsic, and intrinsic chain order

- [f97033e](https://github.com/craigahobbs/bare-script/commit/f97033e) - compute the QR code mask penalty with row/column strings and chunked bit arithmetic

- [7fb4c7b](https://github.com/craigahobbs/bare-script/commit/7fb4c7b) - runtime and library micro-optimizations - string equality, if arguments, regex global cache, objectNew key check

- [7510dd1](https://github.com/craigahobbs/bare-script/commit/7510dd1) - normalize argument models once so the validator reads one object shape

- [482dfb0](https://github.com/craigahobbs/bare-script/commit/482dfb0) - read statement and expression kinds with for-in instead of Object.keys

- [e7ff7b1](https://github.com/craigahobbs/bare-script/commit/e7ff7b1) - share the Node fetch implementation and fetch systemFetch resources in one pass

- [f6ea7af](https://github.com/craigahobbs/bare-script/commit/f6ea7af) - simplify the parser's function label depth tracking and the line chart axis computation

- [c219890](https://github.com/craigahobbs/bare-script/commit/c219890) - simplify library helpers - datetimeISOFormat, arrayJoin, regexMatchAll, regexReplace, systemPartial

- [ea4d452](https://github.com/craigahobbs/bare-script/commit/ea4d452) - simplify the include library - shared helpers and merged branches

- [abae92a](https://github.com/craigahobbs/bare-script/commit/abae92a) - share the execute-script prologue and script-function locals between the sync and async runtimes

- [2d15e0c](https://github.com/craigahobbs/bare-script/commit/2d15e0c) - generate the integer-parse radix regex table

- [5b80e8d](https://github.com/craigahobbs/bare-script/commit/5b80e8d) - share the system-include bootstrap between the parser and linter and unwrap parse results in one place

- [a0009bb](https://github.com/craigahobbs/bare-script/commit/a0009bb) - simplify regexEnsureGlobal cache, share rURL with optionsNode, and delegate all non-async expressions in evaluateExpressionAsync

## 5.1.7 (2026-09-04)

- [2350a87](https://github.com/craigahobbs/bare-script/commit/2350a87) - publish parser/lint globals only once initialized \(mirror of the bare-script-py thread-safety fix\)

## 5.1.6 (2026-08-31)

- [fa62676](https://github.com/craigahobbs/bare-script/commit/fa62676) - add markdownToString and fix markdown parser escape handling

## 5.1.5 (2026-08-31)

- [882df0c](https://github.com/craigahobbs/bare-script/commit/882df0c) - improve include-model dictionary compression

## 5.1.4 (2026-08-31)

- [ddb1ba9](https://github.com/craigahobbs/bare-script/commit/ddb1ba9) - cache include fetches so nested grouped includes share a GET

## 5.1.3 (2026-08-06)

- [a1ba775](https://github.com/craigahobbs/bare-script/commit/a1ba775) - improve documentation \(language reference semantics, library doc examples, $async marking, llms.txt\)

## 5.1.1 (2026-08-06)

- [7a7df9d](https://github.com/craigahobbs/bare-script/commit/7a7df9d) - fix broken documentation links \(debug-mode hashes, Types vURL='', stale README links\)

- [737a660](https://github.com/craigahobbs/bare-script/commit/737a660) - fix stale library documentation links \(vGroup group names\)

## 5.1.0 (2026-08-04)

- [7bf0107](https://github.com/craigahobbs/bare-script/commit/7bf0107) - self-host the parser - port parser, model, and lint to include libraries and embed all includes as compressed parser-compiled JSON script models

  Breaking change - moved lib/parser.js `parseScript` to lib/runtime.js `barescriptParseScript`.

## 5.0.4 (2026-07-31)

- [4c18bf2](https://github.com/craigahobbs/bare-script/commit/4c18bf2) - add missing include stub arguments - schemaParse types/filename/validate, schemaValidate memberFqn

## 5.0.3 (2026-07-30)

- [014d1fb](https://github.com/craigahobbs/bare-script/commit/014d1fb) - add unittest report summary section with coverage percentage

- [c0f8bfa](https://github.com/craigahobbs/bare-script/commit/c0f8bfa) - fix and cleanup barescript includes

- [9be642e](https://github.com/craigahobbs/bare-script/commit/9be642e) - cleanup barescript includes

## 5.0.2 (2026-07-29)

- [f9f7f25](https://github.com/craigahobbs/bare-script/commit/f9f7f25) - execute the include library script within the async runtime so that async stub functions run asynchronously

## 5.0.1 (2026-07-29)

- [137a849](https://github.com/craigahobbs/bare-script/commit/137a849) - add markdownElementsAsync include stub

## 5.0.0 (2026-07-29)

- [aaf2a4c](https://github.com/craigahobbs/bare-script/commit/aaf2a4c) - port schema-markdown to the include library, embed the include library source, and optimize the runtime

## 4.2.12 (2026-07-13)

- [0ca4e00](https://github.com/craigahobbs/bare-script/commit/0ca4e00) - schema-markdown 1.3

## 4.2.10 (2026-06-29)

- [0d393d3](https://github.com/craigahobbs/bare-script/commit/0d393d3) - fix while-continue hang

## 4.2.9 (2026-06-29)

- [973dbb6](https://github.com/craigahobbs/bare-script/commit/973dbb6) - fix arrayIndexOf and arrayLastIndexOf empty array behavior, fix function expression parsing issue, and update skill

- [1efe4ad](https://github.com/craigahobbs/bare-script/commit/1efe4ad) - update documentation for elementModelRender library function

## 4.2.8 (2026-06-22)

- [530fb8a](https://github.com/craigahobbs/bare-script/commit/530fb8a) - implement function intrinsics for ~6% make test-include perf gain

## 4.2.7 (2026-06-12)

- [5c0b548](https://github.com/craigahobbs/bare-script/commit/5c0b548) - update baredoc application to separate builtin and include functions

- [e253461](https://github.com/craigahobbs/bare-script/commit/e253461) - sync tests with bare-script-py

- [4c0b13e](https://github.com/craigahobbs/bare-script/commit/4c0b13e) - improve numberToString test

- [256054d](https://github.com/craigahobbs/bare-script/commit/256054d) - update numberToString test

## 4.2.3 (2026-06-09)

- [eb1d812](https://github.com/craigahobbs/bare-script/commit/eb1d812) - improve dataTableMarkdown to more-fully implement data table options

## 4.2.2 (2026-06-04)

- [8ebc167](https://github.com/craigahobbs/bare-script/commit/8ebc167) - eliminate dataSort debug logging for field-only sort orders

## 4.2.1 (2026-05-27)

- [4ab00cc](https://github.com/craigahobbs/bare-script/commit/4ab00cc) - add markdownUp.bare windowKeyState and windowPlaySound functions

## 4.2.0 (2026-05-26)

- [f0c6f55](https://github.com/craigahobbs/bare-script/commit/f0c6f55) - use css light-dark function in markdown.css, remove --barescript-dark-mode, improve printing, remove markdown.css from package

## 4.1.11 (2026-05-23)

- [f506776](https://github.com/craigahobbs/bare-script/commit/f506776) - fix markdown.css issues, fix doc links

## 4.1.10 (2026-05-22)

- [da62601](https://github.com/craigahobbs/bare-script/commit/da62601) - update markdown.css light/dark mode colors

## 4.1.9 (2026-05-22)

- [0e65881](https://github.com/craigahobbs/bare-script/commit/0e65881) - markdown.css fixes and improvements

## 4.1.8 (2026-05-22)

- [f2852a5](https://github.com/craigahobbs/bare-script/commit/f2852a5) - improve markdownElements code block copy link

## 4.1.7 (2026-05-22)

- [842c60d](https://github.com/craigahobbs/bare-script/commit/842c60d) - markdown.css - use pure white/black for print

## 4.1.6 (2026-05-22)

- [49384fd](https://github.com/craigahobbs/bare-script/commit/49384fd) - markdown.css fixes and improvements

## 4.1.5 (2026-05-21)

- [8aada16](https://github.com/craigahobbs/bare-script/commit/8aada16) - optimize markdownElements.bare and markdownParser.bare

## 4.1.4 (2026-05-20)

- [f5a3857](https://github.com/craigahobbs/bare-script/commit/f5a3857) - optimize data.bare, dataLineChart.bare, dataTable.bare, and qrcode.bare

- [9c768c9](https://github.com/craigahobbs/bare-script/commit/9c768c9) - optimize qrcode.bare

## 4.1.3 (2026-05-15)

- [ae253a9](https://github.com/craigahobbs/bare-script/commit/ae253a9) - optimize parser.py for ~30% performance improvement

## 4.1.2 (2026-05-15)

- [064415f](https://github.com/craigahobbs/bare-script/commit/064415f) - minor runtime optimizations

## 4.1.1 (2026-05-14)

- [e15f33f](https://github.com/craigahobbs/bare-script/commit/e15f33f) - run make runtime-optimize for 11% performance improvement

## 4.1.0 (2026-05-13)

- [abe030c](https://github.com/craigahobbs/bare-script/commit/abe030c) - move defaultMaxStatements to runtime

## 4.0.3 (2026-04-25)

- [a6c121d](https://github.com/craigahobbs/bare-script/commit/a6c121d) - dataLineChart.bare uses documentFontSize if available

- [61b1a63](https://github.com/craigahobbs/bare-script/commit/61b1a63) - simplify valueBoolean

- [ac83392](https://github.com/craigahobbs/bare-script/commit/ac83392) - simplify valueBoolean

## 4.0.2 (2026-04-24)

- [924cec6](https://github.com/craigahobbs/bare-script/commit/924cec6) - define dataLineChart option fontSize in pixels

## 4.0.0 (2026-04-23)

- [712e30a](https://github.com/craigahobbs/bare-script/commit/712e30a)

  BareScript 4.0 migrates built-in functions to the BareScript include library in an effort to further
  reduce the effort of porting the BareScript runtime. This breaks backwards compatibility, but in
  most cases is fixed with the addition of one or more system includes.

  - migrate builtin data functions to data.bare

  - migrate MarkdownUp builtin dataLineChart to dataLineChart.bare

  - migrate MarkdownUp builtin dataTable to dataTable.bare

  - migrate MarkdownUp draw functions to draw.bare

  - migrate MarkdownUp markdown functions to markdown.bare

  - add markdownParser.bare and markdownElements.bare

  - add bare -l argument to render MarkdownUp applications as HTML

## 3.8.23 (2026-04-07)

- [4e3ca54](https://github.com/craigahobbs/bare-script/commit/4e3ca54) - revert prior change to barescriptEvaluateExpression

## 3.8.21 (2026-04-03)

- [e66e0a7](https://github.com/craigahobbs/bare-script/commit/e66e0a7) - improve barescriptEvaluateExpression

## 3.8.20 (2026-03-18)

- [125dfa8](https://github.com/craigahobbs/bare-script/commit/125dfa8) - add the barescriptParseExpression and barescriptEvaluateExpression functions

## 3.8.19 (2026-03-17)

- [4c5c7cf](https://github.com/craigahobbs/bare-script/commit/4c5c7cf) - add stringSplitLines library function

- [77947db](https://github.com/craigahobbs/bare-script/commit/77947db) - use stringCharAt where applicable

## 3.8.18 (2026-01-26)

- [c02c9e2](https://github.com/craigahobbs/bare-script/commit/c02c9e2) - add mathE function

- [56ed821](https://github.com/craigahobbs/bare-script/commit/56ed821) - markdownUp.bare - update windowClipboard write documentation

## 3.8.17 (2026-01-08)

- [50c485e](https://github.com/craigahobbs/bare-script/commit/50c485e) - add elementModel.bare, qrcodeElements

- [9f7815f](https://github.com/craigahobbs/bare-script/commit/9f7815f) - improve qrcode.bare

- [5a52be3](https://github.com/craigahobbs/bare-script/commit/5a52be3) - improve qrcodeMatrix

## 3.8.16 (2025-12-18)

- [815b4a6](https://github.com/craigahobbs/bare-script/commit/815b4a6) - add qrcode.bare

## 3.8.15 (2025-12-15)

- [ef54019](https://github.com/craigahobbs/bare-script/commit/ef54019) - add arrayReverse, numberToString, stringEncode, and stringDecode library functions

- [6b2de7e](https://github.com/craigahobbs/bare-script/commit/6b2de7e) - add stringSplit empty separator test

## 3.8.14 (2025-12-11)

- [ee434c7](https://github.com/craigahobbs/bare-script/commit/ee434c7) - fix number parsing issue

## 3.8.13 (2025-12-02)

- [509fe15](https://github.com/craigahobbs/bare-script/commit/509fe15) - diff.bare improvements

## 3.8.11 (2025-11-24)

- [c751f02](https://github.com/craigahobbs/bare-script/commit/c751f02) - improve baredoc.bare single-page load performance

## 3.8.10 (2025-11-21)

- [5eb4e8e](https://github.com/craigahobbs/bare-script/commit/5eb4e8e) - markdownUp.bare: remove schemaElements, add markdownElements

## 3.8.9 (2025-11-19)

- [f779b81](https://github.com/craigahobbs/bare-script/commit/f779b81) - simplify schemaDocMain, combine schemaDocApp.bare with schemaDoc.bare

## 3.8.8 (2025-11-19)

- [75deb21](https://github.com/craigahobbs/bare-script/commit/75deb21) - add schemaDoc.bare and schemaDocApp.bare

- [ea1db9c](https://github.com/craigahobbs/bare-script/commit/ea1db9c) - fix coverage issue

## 3.8.7 (2025-11-19)

- [2490dbe](https://github.com/craigahobbs/bare-script/commit/2490dbe) - fix if/jump issue with non-boolean expression

## 3.8.6 (2025-11-14)

- [7a2d332](https://github.com/craigahobbs/bare-script/commit/7a2d332) - improve dataTableMarkdown field value newline handling

## 3.8.5 (2025-11-06)

- [755538e](https://github.com/craigahobbs/bare-script/commit/755538e) - fix unecessary async function linter check

## 3.8.4 (2025-11-06)

- [cc1f6ea](https://github.com/craigahobbs/bare-script/commit/cc1f6ea) - add missing include in args.bare

## 3.8.3 (2025-11-06)

- [a63f2a4](https://github.com/craigahobbs/bare-script/commit/a63f2a4) - improve include debug linting; add unecessary async function linter check \(js only\)

## 3.8.2 (2025-11-05)

- [059d6c7](https://github.com/craigahobbs/bare-script/commit/059d6c7) - improved include library integration

## 3.8.1 (2025-10-30)

- [ac4b70b](https://github.com/craigahobbs/bare-script/commit/ac4b70b) - add arrayFlat depth argument

## 3.8.0 (2025-10-29)

- [e082611](https://github.com/craigahobbs/bare-script/commit/e082611) - add bare -x argument \(static analysis with unknown global check\)

## 3.7.6 (2025-10-23)

- [e886247](https://github.com/craigahobbs/bare-script/commit/e886247) - fix static analysis error messages

- [98cc127](https://github.com/craigahobbs/bare-script/commit/98cc127) - use string escapes

## 3.7.5 (2025-10-22)

- [a3c4b28](https://github.com/craigahobbs/bare-script/commit/a3c4b28) - update include library

## 3.7.4 (2025-10-21)

- [8cb143f](https://github.com/craigahobbs/bare-script/commit/8cb143f) - improved static analysis warning messages

## 3.7.3 (2025-10-21)

- [0b478b8](https://github.com/craigahobbs/bare-script/commit/0b478b8) - improved static analysis warning messages

- [251c154](https://github.com/craigahobbs/bare-script/commit/251c154) - improve parser error messages

## 3.7.2 (2025-10-20)

- [5fd0a20](https://github.com/craigahobbs/bare-script/commit/5fd0a20) - use barescript object syntax

- [f7b5894](https://github.com/craigahobbs/bare-script/commit/f7b5894) - update include library

## 3.7.1 (2025-10-18)

- [ccaebc4](https://github.com/craigahobbs/bare-script/commit/ccaebc4) - fix string escape issue

## 3.7.0 (2025-10-18)

- [95f667d](https://github.com/craigahobbs/bare-script/commit/95f667d) - JSON object syntax, array syntax, and string escapes

- [1e7a0c2](https://github.com/craigahobbs/bare-script/commit/1e7a0c2) - add arrayFlat library function

## 3.6.0 (2025-10-15)

- [e4d160b](https://github.com/craigahobbs/bare-script/commit/e4d160b) - add coverage support

## 3.5.5 (2025-09-26)

- [5cebbe4](https://github.com/craigahobbs/bare-script/commit/5cebbe4) - fix numberParseInt issue

## 3.5.4 (2025-09-25)

- [ed52274](https://github.com/craigahobbs/bare-script/commit/ed52274) - fix blank return statement end-of-line comments

## 3.5.3 (2025-09-25)

- [a56acf5](https://github.com/craigahobbs/bare-script/commit/a56acf5) - allow end-of-line comments

## 3.5.2 (2025-09-25)

- [18e8a8a](https://github.com/craigahobbs/bare-script/commit/18e8a8a) - update include library \(pager.bare keyboard commands\)

## 3.5.1 (2025-09-24)

- [a17908c](https://github.com/craigahobbs/bare-script/commit/a17908c) - update include library

## 3.5.0 (2025-09-24)

- [843362e](https://github.com/craigahobbs/bare-script/commit/843362e) - add bitwise operators, add hex numeric literals, fix bugs

## 3.3.2 (2025-06-01)

- [dea491b](https://github.com/craigahobbs/bare-script/commit/dea491b) - eliminate library .mds files

## 3.3.1 (2025-04-30)

- [8c67757](https://github.com/craigahobbs/bare-script/commit/8c67757) - simplify native function calls

## 3.3.0 (2025-03-31)

- [82c7704](https://github.com/craigahobbs/bare-script/commit/82c7704) - eliminate use of .mds

- [79f82ab](https://github.com/craigahobbs/bare-script/commit/79f82ab) - eliminate use of .mds

## 3.2.3 (2025-03-31)

- [9d66f58](https://github.com/craigahobbs/bare-script/commit/9d66f58) - update markdown-up include

- [b948521](https://github.com/craigahobbs/bare-script/commit/b948521) - value compare function cleanup

## 3.2.2 (2025-03-23)

- [5f52472](https://github.com/craigahobbs/bare-script/commit/5f52472) - make object comparison stable across locales

## 3.2.1 (2025-03-22)

- [1ab6d5a](https://github.com/craigahobbs/bare-script/commit/1ab6d5a) - improve object value comparison

## 3.2.0 (2025-03-20)

- [de64f21](https://github.com/craigahobbs/bare-script/commit/de64f21) - JSON-serialize function values

- [a65b92e](https://github.com/craigahobbs/bare-script/commit/a65b92e) - deep compare for object values

## 3.1.0 (2025-02-25)

- [a962802](https://github.com/craigahobbs/bare-script/commit/a962802) - include MarkdownUp include library in package and add -m argument

## 3.0.15 (2024-12-04)

- [c3ac248](https://github.com/craigahobbs/bare-script/commit/c3ac248) - fix systemFetch for url arrays with certain sparse failures

## 3.0.14 (2024-11-08)

- [ed7af2c](https://github.com/craigahobbs/bare-script/commit/ed7af2c) - update schema-markdown usage

## 3.0.13 (2024-11-02)

- [0accf7c](https://github.com/craigahobbs/bare-script/commit/0accf7c) - add arrayDelete function

## 3.0.12 (2024-09-23)

- [20927d2](https://github.com/craigahobbs/bare-script/commit/20927d2) - - eliminate `extra` argument from urlEncode and urlEncodeComponent - fail function calls with too many arguments

## 3.0.11 (2024-05-07)

- [da59cd2](https://github.com/craigahobbs/bare-script/commit/da59cd2) - fix async function definitions

## 3.0.10 (2024-05-03)

- [b2068b1](https://github.com/craigahobbs/bare-script/commit/b2068b1) - fix systemPartial for async functions

## 3.0.9 (2024-05-02)

- [ba99df7](https://github.com/craigahobbs/bare-script/commit/ba99df7) - fix systemFetch for POST requests

## 3.0.8 (2024-04-04)

- [1b27b5e](https://github.com/craigahobbs/bare-script/commit/1b27b5e) - cache regex that are re-compiled with the global flag

## 3.0.7 (2024-04-03)

- [1ba0171](https://github.com/craigahobbs/bare-script/commit/1ba0171) - update readme

## 3.0.6 (2024-03-30)

- [cfd62f6](https://github.com/craigahobbs/bare-script/commit/cfd62f6) - improved library function argument validation

## 3.0.5 (2024-03-15)

- [c48ac51](https://github.com/craigahobbs/bare-script/commit/c48ac51) - add bare cli no-scripts test

## 3.0.4 (2024-03-14)

- [9d0dc0b](https://github.com/craigahobbs/bare-script/commit/9d0dc0b) - add dataValidate csv argument

## 3.0.3 (2024-03-14)

- [a702690](https://github.com/craigahobbs/bare-script/commit/a702690) - datetime improvements

## 3.0.2 (2024-03-13)

- [2303663](https://github.com/craigahobbs/bare-script/commit/2303663) - fix valueString for datetime - sign was reversed

## 3.0.1 (2024-03-12)

- [2d4bda6](https://github.com/craigahobbs/bare-script/commit/2d4bda6) - datetime iso format now uses local timezone

## 3.0.0 (2024-03-11)

- [6efffb9](https://github.com/craigahobbs/bare-script/commit/6efffb9) - bare-script 3.0

  BareScript 3.0 includes backwards incompatible changes that make it easier to port BareScript to
  other runtime platforms (namely [Python](https://github.com/craigahobbs/bare-script-py#readme)).
  Most changes to the core language involve more consistent value, operator, and library function
  behavior. The most notable changes are:

  - [regexMatch](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='Regex'&regexmatch)
    and [regexMatchAll](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='Regex'&regexmatchall)
    now return a simplified match object. Numeric match groups are now strings (e.g. "0" instead of 0).

  - [stringReplace](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='String'&stringreplace)
    no longer accepts regular expressions. Instead, use
    [regexReplace](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='Regex'&regexreplace).

  - [stringSplit](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='String'&stringsplit)
    no longer accepts regular expressions. Instead, use
    [regexSplit](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='Regex'&regexsplit).

  - [systemFetch](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='System'&systemfetch)
    has a simplified interface and returns the resource text. If the resource is JSON, parse the response using
    [jsonParse](https://craigahobbs.github.io/bare-script-py/library/#var.vGroup='JSON'&jsonparse).

## 2.3.2 (2024-02-06)

- [6f69f59](https://github.com/craigahobbs/bare-script/commit/6f69f59) - rename bareDoc.js to baredoc.js

## 2.3.1 (2024-02-05)

- [9354101](https://github.com/craigahobbs/bare-script/commit/9354101) - regexReplace does a replaceAll

## 2.3.0 (2024-02-05)

- [4b09368](https://github.com/craigahobbs/bare-script/commit/4b09368) - add regexReplace and regexSplit

## 2.2.18 (2023-12-01)

- [2c1f6a2](https://github.com/craigahobbs/bare-script/commit/2c1f6a2) - revert minor perf regression

## 2.2.17 (2023-11-30)

- [43250bf](https://github.com/craigahobbs/bare-script/commit/43250bf) - don't include comments in line continuations

## 2.2.16 (2023-11-27)

- [0b968e8](https://github.com/craigahobbs/bare-script/commit/0b968e8) - library - add stddev aggregation to dataAggregate

## 2.2.15 (2023-11-18)

- [35a601e](https://github.com/craigahobbs/bare-script/commit/35a601e) - library - add systemType function

## 2.2.14 (2023-11-07)

- [282b7bc](https://github.com/craigahobbs/bare-script/commit/282b7bc) - bareDoc - document lastArgArray args

## 2.2.13 (2023-11-07)

- [283f524](https://github.com/craigahobbs/bare-script/commit/283f524) - library - fix datetimeISOFormat for dates

## 2.2.12 (2023-11-07)

- [6b3ad3d](https://github.com/craigahobbs/bare-script/commit/6b3ad3d) - library - fix date parsing

## 2.2.11 (2023-11-07)

- [70aa5f4](https://github.com/craigahobbs/bare-script/commit/70aa5f4) - library - add datetime utc accessor arguments

## 2.2.10 (2023-10-17)

- [143aa19](https://github.com/craigahobbs/bare-script/commit/143aa19) - Fix if-then, while-do, and for-each statements crossing function scope boundaries

## 2.2.9 (2023-10-14)

- [ed54859](https://github.com/craigahobbs/bare-script/commit/ed54859) - use String.findLast now that Debian LTS has more-current Firefox

## 2.2.8 (2023-10-10)

- [7a5115f](https://github.com/craigahobbs/bare-script/commit/7a5115f) - ensure function last-argument array is an array if arguments missing

## 2.2.7 (2023-10-10)

- [486329d](https://github.com/craigahobbs/bare-script/commit/486329d) - library - add arrayShift function

## 2.2.6 (2023-10-09)

- [533d937](https://github.com/craigahobbs/bare-script/commit/533d937) - bare - report static analysis file

- [7c68e8f](https://github.com/craigahobbs/bare-script/commit/7c68e8f) - add library systemPartial function

## 2.2.5 (2023-09-29)

- [8f157bc](https://github.com/craigahobbs/bare-script/commit/8f157bc) - bare - add -s command-line argument to perform static analysis

## 2.2.4 (2023-09-29)

- [35f778e](https://github.com/craigahobbs/bare-script/commit/35f778e) - bare - use script result as process status code

## 2.2.3 (2023-09-27)

- [13ac9d6](https://github.com/craigahobbs/bare-script/commit/13ac9d6) - improve library array, object, and string functions

## 2.2.2 (2023-09-27)

- [74f3b42](https://github.com/craigahobbs/bare-script/commit/74f3b42) - library - update indexOf functions to return -1 on non-array/string

## 2.2.1 (2023-09-26)

- [8d36cac](https://github.com/craigahobbs/bare-script/commit/8d36cac) - fix library objectGet for non-objects with default

## 2.2.0 (2023-09-19)

- [cd2098f](https://github.com/craigahobbs/bare-script/commit/cd2098f) - function statements now require colon

- [b1cfaf5](https://github.com/craigahobbs/bare-script/commit/b1cfaf5) - add data functions \(moved from markdown-up\)

## 2.1.1 (2023-09-15)

- [d878111](https://github.com/craigahobbs/bare-script/commit/d878111)
  - add function last-arg-array syntax \(e.g. "function foo\(args...\)"\)
  - allow colon at end of function definition

## 2.1.0 (2023-09-01)

- [222cc07](https://github.com/craigahobbs/bare-script/commit/222cc07) - add the bare CLI

## 2.0.3 (2023-08-07)

- [7b86ca1](https://github.com/craigahobbs/bare-script/commit/7b86ca1) - fix expression library docs

## 2.0.2 (2023-08-07)

- [6add38b](https://github.com/craigahobbs/bare-script/commit/6add38b) - rename calc-script to bare-script

## 2.0.1 (2023-08-03)

- [783442c](https://github.com/craigahobbs/bare-script/commit/783442c) - ensure system include order

## 2.0.0 (2023-08-02)

- [2dfab50](https://github.com/craigahobbs/bare-script/commit/2dfab50) - cleanup standard library function prefixes

- [18773e1](https://github.com/craigahobbs/bare-script/commit/18773e1) - add system includes

- [dcae0c3](https://github.com/craigahobbs/bare-script/commit/dcae0c3) - make branch syntax more like Python

## 1.4.5 (2023-05-28)

- [20f54e3](https://github.com/craigahobbs/bare-script/commit/20f54e3) - remove jsdom dev dependency

## 1.4.4 (2023-05-23)

- [e93a3b4](https://github.com/craigahobbs/bare-script/commit/e93a3b4) - run tests with node --test

## 1.4.3 (2023-04-26)

- [c6a4832](https://github.com/craigahobbs/bare-script/commit/c6a4832) - fix datetimeNewUTC

## 1.4.2 (2023-04-20)

- [f9d5c63](https://github.com/craigahobbs/bare-script/commit/f9d5c63) - add datetimeNewUTC library function

## 1.4.1 (2023-04-19)

- [00ca597](https://github.com/craigahobbs/bare-script/commit/00ca597) - add schemaParseEx library function

## 1.4.0 (2023-03-02)

- [dd69a0c](https://github.com/craigahobbs/bare-script/commit/dd69a0c) - implement parallel fetch of include urls

## 1.3.20 (2023-02-27)

- [fbefbd0](https://github.com/craigahobbs/bare-script/commit/fbefbd0) - fix for Firefox versions prior to 103 \(missing Array.findLast\)

## 1.3.19 (2023-02-25)

- [c254e92](https://github.com/craigahobbs/bare-script/commit/c254e92) - improve foreach statement generation

## 1.3.18 (2023-02-25)

- [1d1e1ab](https://github.com/craigahobbs/bare-script/commit/1d1e1ab) - add defaultValue argument to objectGet function

## 1.3.17 (2023-02-24)

- [948924d](https://github.com/craigahobbs/bare-script/commit/948924d) - optimize while-do statement generation

- [f6dd84b](https://github.com/craigahobbs/bare-script/commit/f6dd84b) - optimize if-then statement generation

## 1.3.16 (2023-02-24)

- [27fc701](https://github.com/craigahobbs/bare-script/commit/27fc701) - run linter on included scripts

## 1.3.15 (2023-02-23)

- [9298087](https://github.com/craigahobbs/bare-script/commit/9298087) - add if-then, while-do, and foreach statements

## 1.3.14 (2023-02-10)

- [da4035a](https://github.com/craigahobbs/bare-script/commit/da4035a) - increase defaultMaxStatements to 1e9

## 1.3.13 (2023-02-06)

- [194fc3e](https://github.com/craigahobbs/bare-script/commit/194fc3e) - don't restrict arrays from objectGet and objectHas

## 1.3.12 (2023-02-06)

- [641a140](https://github.com/craigahobbs/bare-script/commit/641a140) - use jsonStringifySortKeys

## 1.3.11 (2023-02-03)

- [7da90f8](https://github.com/craigahobbs/bare-script/commit/7da90f8) - add objectHas script library function

## 1.3.10 (2023-02-02)

- [e06d518](https://github.com/craigahobbs/bare-script/commit/e06d518) - fix fetch of array of urls with failure

## 1.3.9 (2023-01-19)

- [07648ce](https://github.com/craigahobbs/bare-script/commit/07648ce) - fix jsonStringify

## 1.3.8 (2023-01-19)

- [0a9761c](https://github.com/craigahobbs/bare-script/commit/0a9761c) - jsonStringify now sorts keys

## 1.3.7 (2023-01-13)

- [78c7d4b](https://github.com/craigahobbs/bare-script/commit/78c7d4b) - fix string literal parsing when backslash is final character

## 1.3.6 (2022-12-15)

- [c774759](https://github.com/craigahobbs/bare-script/commit/c774759) - cleanup logging

## 1.3.5 (2022-10-28)

- [011d103](https://github.com/craigahobbs/bare-script/commit/011d103) - add schema functions

## 1.3.4 (2022-09-21)

- [f08fdc0](https://github.com/craigahobbs/bare-script/commit/f08fdc0) - fix lintScript function issues

## 1.3.3 (2022-09-21)

- [e875a2f](https://github.com/craigahobbs/bare-script/commit/e875a2f) - fix lintScript function issues

## 1.3.2 (2022-09-21)

- [2c1e8c1](https://github.com/craigahobbs/bare-script/commit/2c1e8c1) - add lintScript

## 1.3.1 (2022-09-20)

- [2e36f2e](https://github.com/craigahobbs/bare-script/commit/2e36f2e) - improve jsonParse and fetch

## 1.3.0 (2022-09-19)

- [efafefb](https://github.com/craigahobbs/bare-script/commit/efafefb) - language reference TOC and expressions sections

- [9f418fa](https://github.com/craigahobbs/bare-script/commit/9f418fa) - simplify jump

- [b4989d1](https://github.com/craigahobbs/bare-script/commit/b4989d1) - language reference introduction and statements section

## 1.2.6 (2022-09-14)

- [52b048b](https://github.com/craigahobbs/bare-script/commit/52b048b) - simplify the statement model

## 1.2.5 (2022-09-13)

- [9b64feb](https://github.com/craigahobbs/bare-script/commit/9b64feb) - fix fetch function with node's built-in fetch, update README

## 1.2.4 (2022-08-31)

- [5f359a6](https://github.com/craigahobbs/bare-script/commit/5f359a6) - add arrayExtend and objectAssign functions

## 1.2.3 (2022-08-29)

- [2d8d928](https://github.com/craigahobbs/bare-script/commit/2d8d928) - add datetimeISOFormat

## 1.2.2 (2022-08-26)

- [ab54537](https://github.com/craigahobbs/bare-script/commit/ab54537) - fix library documentation tool error message

## 1.2.1 (2022-08-19)

- [235b4a8](https://github.com/craigahobbs/bare-script/commit/235b4a8) - schema-markdown 1.2

## 1.2.0 (2022-08-19)

- [67f24b0](https://github.com/craigahobbs/bare-script/commit/67f24b0) - add encodeURI and encodeURIComponent to expression functions

## 1.1.10 (2022-08-19)

- [a5d9117](https://github.com/craigahobbs/bare-script/commit/a5d9117) - add encodeURI and encodeURIComponent functions

## 1.1.9 (2022-08-18)

- [a3f4c0a](https://github.com/craigahobbs/bare-script/commit/a3f4c0a) - remove encodeURIComponent

## 1.1.8 (2022-08-18)

- [0599f4f](https://github.com/craigahobbs/bare-script/commit/0599f4f) - add encodeURIComponent function

## 1.1.7 (2022-08-18)

- [8c2cb97](https://github.com/craigahobbs/bare-script/commit/8c2cb97) - separate model from library

## 1.1.6 (2022-08-17)

- [f0db8fa](https://github.com/craigahobbs/bare-script/commit/f0db8fa) - consolidate library documentation

## 1.1.5 (2022-08-16)

- [31498b4](https://github.com/craigahobbs/bare-script/commit/31498b4) - remove stringEncodeURL library function

## 1.1.4 (2022-08-08)

- [744a659](https://github.com/craigahobbs/bare-script/commit/744a659) - create function scope label object on demand

## 1.1.3 (2022-08-04)

- [9e789c1](https://github.com/craigahobbs/bare-script/commit/9e789c1) - move language reference to /language/

## 1.1.2 (2022-07-28)

- [0de5bcd](https://github.com/craigahobbs/bare-script/commit/0de5bcd) - update readme

## 1.1.1 (2022-07-25)

- [87e1356](https://github.com/craigahobbs/bare-script/commit/87e1356) - remove get/setGlobal from expression library

## 1.1.0 (2022-07-26)

- [71d1cc3](https://github.com/craigahobbs/bare-script/commit/71d1cc3) - move globals to runtime options

## 1.0.1 (2022-07-21)

- [0e4e92d](https://github.com/craigahobbs/bare-script/commit/0e4e92d) - calc-script 1.0.1

## 1.0.0 (2022-07-21)

- [46cbb12](https://github.com/craigahobbs/bare-script/commit/46cbb12) - calc-script 1.0.0
