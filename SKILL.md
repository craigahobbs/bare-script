---
name: bare-script
description: Teaches a model how to write BareScript — language syntax, the built-in library, the include library, MarkdownUp client-rendered applications, and unit tests. Use this skill whenever the user asks you to write, read, modify, or review BareScript (`.bare`) code, a MarkdownUp Markdown application, a `markdown-script` code block, or any code that uses BareScript built-in functions (`array*`, `object*`, `string*`, `data*`, `markdownPrint`, `elementModelRender`, `drawNew`, etc.). Also use it when asked to write unit tests for BareScript code. Apply this skill even if the user does not say the word "BareScript" — recognize it from the `.bare` extension, the `markdown-script` fenced code block, or the function-naming style above.
---

# BareScript Skill

This file teaches a language model how to write correct, idiomatic
[BareScript](https://craigahobbs.github.io/bare-script/language/). It is plain
Markdown with concrete examples — any frontier model (Claude, GPT, Gemini,
Llama, …) can read it.

## When to use this skill

Use it whenever you write, modify, review, or debug BareScript — `.bare` files,
`markdown-script` fenced blocks, MarkdownUp apps, or their unit tests. Recognize
BareScript even when it isn't named: the `.bare` extension, `markdown-script`
code fences, function names like `arrayLength` / `objectGet` / `markdownPrint` /
`systemFetch`, or the `function:` … `endfunction` / `if:` … `endif` /
`for … in …:` … `endfor` block syntax.

## What BareScript is (one paragraph)

BareScript is a small, embeddable scripting language with Python-flavored
syntax. It runs in two implementations (JavaScript and Python) that share
100% of their test suite. There are no classes, no modules, no exceptions, no
imports — just functions, a literal-only data model (number, string, boolean,
null, array, object, datetime, regex, function), 100 built-in functions, and
~130 more in the bundled include libraries.
Long-running scripts can be executed in a synchronous interpreter; scripts
that do I/O (`systemFetch`, includes that fetch URLs) run in the async
interpreter and use `async function` declarations.

---

## 1. Language syntax (must-know)

### Statements end at newline

There are no semicolons. To continue a long statement onto the next line, end
the previous line with a backslash `\`:

```bare-script
colors = [ \
    'red', \
    'green', \
    'blue' \
]
```

### Comments

`#` to end of line. **There are no block comments.**

```bare-script
# This is a comment
x = 1  # Trailing comments are also fine
```

A comment line inside a line continuation needs no trailing `\`:

```bare-script
colors = [ \
    # The warm colors
    'red', \
    'orange', \
    # The cool colors
    'blue' \
]
```

### Values

- `null`, `true`, `false` (special variables; cannot be reassigned)
- Numbers: integer, float, scientific (`1.5e10`), hex (`0xFF`)
- Strings: `'single'` or `"double"` — concatenate with `+`
- Arrays: `[1, 2, 3]`
- Objects: `{'name': 'Alice', 'age': 30}`
- Datetimes: produced by `datetimeNew(...)`, `datetimeISOParse(...)`, etc.
- Regex: produced by `regexNew('[0-9]+')`
- Functions are first-class values

### Variables and assignment

```bare-script
x = 5
name = 'Alice'
items = [1, 2, 3]
```

Top-level assignments create globals. Assignments inside a `function` create
locals. In standalone expressions only (the host `evaluateExpression` /
`evaluate_expression` APIs — not scripts), a variable name with
non-alphanumeric characters may be wrapped in brackets: `[Height (ft)]`.

### **Critical: there is no bracket access for arrays/objects**

`obj['key']` and `arr[0]` are **NOT valid BareScript**. (In scripts, brackets
are only used for array *literals*.) Always use the library functions:

| You want…                 | Use this                          |
| ------------------------- | --------------------------------- |
| `arr[i]`                  | `arrayGet(arr, i)`                |
| `arr[i] = v`              | `arraySet(arr, i, v)`             |
| `obj['k']`                | `objectGet(obj, 'k')`             |
| `obj['k'] = v`            | `objectSet(obj, 'k', v)`          |
| `obj['k']` with default   | `objectGet(obj, 'k', defaultVal)` |
| check key existence       | `objectHas(obj, 'k')`             |
| array length              | `arrayLength(arr)`                |
| object keys               | `objectKeys(obj)`                 |

This is the single most common mistake when models write BareScript. **If you
catch yourself typing `[`, stop and check whether you mean a literal.**

### Control flow

Every block-opening statement ends with `:` and every block has an explicit
`endif` / `endwhile` / `endfor` / `endfunction`:

```bare-script
if x < 0:
    y = -1
elif x > 0:
    y = 1
else:
    y = 0
endif

i = 0
while i < 10:
    i = i + 1
endwhile

for value in items:
    systemLog(value)
endfor

# With index
for value, ixValue in items:
    systemLog(ixValue + ': ' + value)
endfor

break       # exits the nearest while/for
continue    # next iteration of the nearest while/for
```

`jump label` / `jumpif (expr) label` / `label:` exist for hot loops but are
rarely used outside the standard library — prefer `while`/`for`.

### Functions

```bare-script
function double(n):
    return n * 2
endfunction

# Async required if the body calls any async function (e.g., systemFetch,
# included libraries that fetch URLs). The closer is always `endfunction` —
# there is no separate `endasync` keyword.
async function fetchJson(url):
    return jsonParse(systemFetch(url))
endfunction
```

A function that calls **any** async function must itself be declared `async`.
Sync code cannot call async code.

`return` without an expression returns `null`. A function with no `return`
also returns `null`.

A `...` suffix on the **last** argument collects any extra call arguments into
an array (an empty array when none are passed):

```bare-script
function labelValues(label, values...):
    return label + ': ' + arrayJoin(values, ', ')
endfunction

labelValues('sizes', 1, 2, 3)    # 'sizes: 1, 2, 3'
```

### The built-in `if(test, a, b)` expression function

This is special: only the chosen branch is evaluated.

```bare-script
v = if(a == b, fn1(), fn2())
```

Use this for inline conditional values; use `if/elif/endif` for statements.

### Operators

Arithmetic: `+ - * / % **`
Comparison: `== != < <= > >=`
Logical: `&& ||` (short-circuit; `&&` returns left if falsy else right;
`||` returns left if truthy else right)
Bitwise: `& | ^ << >> ~`
Unary: `!` `-` `~`

Precedence, highest to lowest: `**` · `* / %` · `+ -` · `<< >>` ·
`< <= > >=` · `== !=` · `&` · `^` · `|` · `&&` · `||`. Equal precedence
evaluates left to right — including `**` (`2 ** 3 ** 2` is 64, not 512).

`+` concatenates strings and coerces the other operand to string if either is
a string. Datetimes support `+ number` (milliseconds) and `datetime - datetime`
(milliseconds).

Operator on incompatible types returns `null`. **Library functions also return
`null` on invalid arguments** rather than raising.

### Truthiness

`if`, `&&`, `||`, `!`, and the `if(test, a, b)` expression function all use
the same boolean coercion. Falsy values:

- `null`
- `false`
- `0`
- `''` (empty string)
- `[]` (empty array)

Everything else is truthy — including the empty object `{}`.

This differs from JavaScript: empty arrays are **falsy** here. The practical
consequence: `if !arr:` is **not** equivalent to `if arr == null:` because the
former also triggers on `[]`. Only collapse `X == null` to `!X` when you can
prove `X` is either `null` or guaranteed-truthy (an object, or a string the
producer never returns as empty).

### Short-circuit evaluation

`&&`, `||`, and the `if(test, a, b)` expression function all short-circuit —
the unused branch is never evaluated:

```bare-script
# regexMatch only runs when stringStartsWith returns true
m = stringStartsWith(s, '"') && regexMatch(quotedFieldRe, s)

# Equivalent using the if expression — same short-circuit behavior
m = if(stringStartsWith(s, '"'), regexMatch(quotedFieldRe, s))
```

Library functions don't short-circuit their arguments. Use the operators or
`if()` when you need to guard an expensive call behind a cheap predicate.

### Includes

```bare-script
include 'util.bare'             # relative path (or URL)
include <unittest.bare>         # system include — one of the include
                                 # libraries bundled with the runtime
```

`include` evaluates the file's top-level statements in the global scope,
making its functions available. The order matters: include before you call.
**`include` is idempotent** — a file's top-level statements run only the *first*
time it's included; re-`include`ing the same file is a safe no-op (it won't
re-run initializers or reset state).

In the CLI, non-URL paths read from the local filesystem; same for non-URL
`systemFetch` calls.

### Multiline statements

Use a trailing backslash. Common in object and array literals:

```bare-script
person = { \
    'name': 'Alice', \
    'age': 30, \
    'city': 'New York' \
}
```

### What is NOT in the language

- No classes, no `new`, no `this`.
- No imports/modules — only `include`.
- No exceptions, no `try`/`catch`. Functions return `null` on bad input.
- No `++` / `--` / `+=` / compound assignment. Write `i = i + 1`.
- No bracket access (covered above — the most important "no").
- No string interpolation. Concatenate with `+`.
- No `for (i = 0; i < n; i = i + 1)` C-style loops — use `while` or `for in`.
- No destructuring, no spread.
- No `null` coalescing operator. Use `objectGet(obj, 'k', default)` or
  `if(x == null, default, x)`.

### Performance

These hold up when writing or optimizing any BareScript. Each is a starting
hypothesis, not a guarantee — a-priori estimates of perf impact are routinely
off by 5–10× in both directions, so measure a candidate against a baseline
before committing to it.

- **Prefer native built-ins over interpreted replacements.** `regexMatch`,
  `jsonStringify` / `jsonParse`, `arrayJoin`, `stringEncode` run in the host
  language; don't reimplement them as BareScript loops to "skip overhead."
  `jsonParse(jsonStringify(x))` deep-clones faster than a per-element
  `arrayCopy` loop.
- **Hoist loop invariants**, and split a loop on a function-arg invariant
  rather than re-checking it per iteration (`if variables != null:` outside,
  two specialized loop bodies inside, beats one body with a per-iter
  `if(variables != null, ...)`).
- **`systemBoolean(X)` inside an `if` is redundant** — `if` already coerces.
- **Precompute per-field metadata as tuples** (e.g. `[field, attr, isMarkdown]`)
  once before a row loop when the same metadata is read across many rows.
- **Per-row dispatch is expensive.** Pre-group by function so a
  `elif fn == 'sum': … elif fn == 'avg': …` chain runs once per group, not once
  per row. When dispatch is unavoidable, an inline `if`/`elif` chain beats a
  `for`-loop sweep over candidate keys — it drops the loop-variable bookkeeping
  and lets each branch assign a string literal directly (~25% on one inner loop).
- **For single-key / member dispatch, avoid `arrayGet(objectKeys(obj), 0)`** —
  it allocates a fresh keys array per call; use direct `objectGet(obj, 'key')`
  truthy chains. For "which alternation member of a regex matched," wrap each
  member as `(?<name>...)` at compile time and identify it with one
  `objectGet(match.groups, name)`; chain lazily
  (`x = !prev && objectGet(groups, 'x')`) so later lookups short-circuit once an
  earlier sibling matched.
- **`regexMatchAll` + an `ixSearch` index beats `while + regexMatch +
  stringSlice`** for iterating matches — one scan with a pointer vs a fresh
  re-scan each iteration — and it's the idiomatic form across the markdown
  includes. Caveat: with the
  `m` flag, `^` / `$` in inner patterns match true line boundaries in the
  `regexMatchAll` form (usually what you want).
- **Don't assume "precompute into a lookup map" is free** — an `objectGet` into
  a map can cost more than the work it replaces (e.g. a concat of string
  literals). Likewise, don't gate `regexMatch(re, line)` with `stringIndexOf`
  pre-checks; the engine fails fast on anchored mismatches, and the gate usually
  costs more than it saves.

---

## 2. The built-in library

All functions are global — no namespacing. Names are camelCase, grouped by
prefix. Library functions **validate arguments and return `null` on type
mismatch** (with a debug log if debug mode is on).

Full reference: <https://craigahobbs.github.io/bare-script/library/> — also
published as a single-page Markdown document that can be fetched directly into
context: <https://craigahobbs.github.io/bare-script/library/barescript-library.md>
(that one page documents **both** the built-in library here and the include
library in Section 3 — argument names, descriptions, and return values — fetch
it whenever you need a signature this skill doesn't spell out). What follows is
what you need to *recall the right name* without searching.

### Array (`array*`)

`arrayCopy(arr)` · `arrayDelete(arr, i)` · `arrayExtend(arr, other)` ·
`arrayFlat(arr, depth?)` · `arrayGet(arr, i)` ·
`arrayIndexOf(arr, value, start?)` · `arrayJoin(arr, sep)` ·
`arrayLastIndexOf(arr, value, start?)` · `arrayLength(arr)` ·
`arrayNew(values...)` · `arrayNewSize(size, fill?)` · `arrayPop(arr)` ·
`arrayPush(arr, values...)` · `arrayReverse(arr)` · `arraySet(arr, i, v)` ·
`arrayShift(arr)` · `arraySlice(arr, start?, end?)` · `arraySort(arr, cmp?)`

```bare-script
nums = [3, 1, 4, 1, 5]
arrayPush(nums, 9, 2, 6)
sorted = arraySort(arrayCopy(nums))     # don't mutate the original
first  = arrayGet(sorted, 0)
```

**An out-of-range index to `arrayGet` / `arraySet` is an *invalid argument*, not
a free `null`.** Unlike `objectGet` (which takes a default and quietly returns it
for a missing key), an index `>= arrayLength(arr)` returns `null` and **emits a
debug log** in debug mode — so you can't use `arrayGet` to "peek" at an optional
trailing element. Guard the length, and let short-circuiting skip the read:

```bare-script
desc = arrayGet(sort, 1)                          # BAD: logs when sort is just [field]
desc = if(arrayLength(sort) >= 2, arrayGet(sort, 1))   # GOOD: null when absent
```

Prefer `if()` when *binding the optional value to a variable* — a missing
element becomes `null`, the natural "absent" value. `&&` works too
(`arrayLength(sort) >= 2 && arrayGet(sort, 1)`) but yields `false` rather than
`null` for the short tuple, so reserve it for feeding a boolean test. This is
the array analog of guarding with `objectHas` before a no-default `objectGet`.

### Object (`object*`)

`objectAssign(target, source)` · `objectCopy(obj)` · `objectDelete(obj, k)` ·
`objectGet(obj, k, default?)` · `objectHas(obj, k)` · `objectKeys(obj)` ·
`objectNew(k1, v1, ...)` · `objectSet(obj, k, v)`

Iterate keys with `for`:

```bare-script
for key in objectKeys(obj):
    systemLog(key + ' = ' + objectGet(obj, key))
endfor
```

### String (`string*`)

`stringCharAt(s, i)` · `stringCharCodeAt(s, i)` · `stringDecode(bytes)` ·
`stringEncode(s)` · `stringEndsWith(s, suffix)` · `stringFromCharCode(...)` ·
`stringIndexOf(s, sub, start?)` · `stringLastIndexOf(s, sub, start?)` ·
`stringLength(s)` · `stringLower(s)` · `stringNew(value)` ·
`stringRepeat(s, n)` · `stringReplace(s, find, replace)` ·
`stringSlice(s, start, end?)` · `stringSplit(s, sep)` ·
`stringSplitLines(s)` · `stringStartsWith(s, prefix)` · `stringTrim(s)` ·
`stringUpper(s)`

There is **no string interpolation**. Use `+`:

```bare-script
greeting = 'Hello, ' + name + '! You are ' + age + ' years old.'
```

### Number (`number*`)

`numberParseFloat(s)` · `numberParseInt(s, radix?)` ·
`numberToFixed(n, decimals?, trimZeros?)` · `numberToString(n)`

### Math (`math*`)

`mathAbs` · `mathAcos` · `mathAsin` · `mathAtan` · `mathAtan2(y, x)` ·
`mathCeil` · `mathCos` · `mathE()` · `mathFloor` · `mathLn` · `mathLog(x, base?)` ·
`mathMax(...)` · `mathMin(...)` · `mathPi()` · `mathRandom()` · `mathRound` ·
`mathSign` · `mathSin` · `mathSqrt` · `mathTan`

### Regex (`regex*`)

`regexEscape(s)` · `regexMatch(re, s)` · `regexMatchAll(re, s)` ·
`regexNew(pattern, flags?)` · `regexReplace(re, s, replace)` ·
`regexSplit(re, s)`

Regex literals are not part of the syntax — always call `regexNew(...)`.
`regexMatch` returns `null` on no match, otherwise `{'index': N, 'input': s,
'groups': {'0': '...', '1': '...'}}` — `groups` holds every capture by numeric
string key, plus any `(?<name>...)` group under its name.

### JSON (`json*`)

`jsonParse(text)` · `jsonStringify(value, indent?)`

### Datetime (`datetime*`)

`datetimeDay` · `datetimeHour` · `datetimeISOFormat(dt, isDate?)` ·
`datetimeISOParse(s)` · `datetimeMillisecond` · `datetimeMinute` ·
`datetimeMonth` · `datetimeNew(year, month, day, hour?, min?, sec?, ms?)` ·
`datetimeNow()` · `datetimeSecond` · `datetimeToday()` · `datetimeYear`

Add/subtract milliseconds: `tomorrow = today + 86400000`.

(URL encode/decode and query-string encode/decode are not built-ins — they live in the
`url.bare` include library, Section 3. Schema Markdown parse/validate functions are also
include-library functions — `schema.bare`, `schemaParser.bare`, and `schemaTypeModel.bare`.)

### System (`system*`)

`systemBoolean(v)` · `systemCompare(a, b)` · `systemFetch(url|request|urls)` ·
`systemGlobalGet(name, default?)` · `systemGlobalSet(name, value)` ·
`systemIs(a, b)` · `systemLog(msg)` · `systemLogDebug(msg)` ·
`systemPartial(fn, args...)` · `systemType(v)`

`systemFetch` is the **only** I/O primitive — and it's async. Any function
that calls it (directly or transitively) must be `async`. A request model
(`{'url': ..., 'method': ..., 'body': ..., 'headers': {...}}`) sends GET by
default, POST when it has a `'body'`, or any HTTP method set by `'method'`
(e.g. `'PUT'`, `'DELETE'`).
In the CLI, a non-URL request reads the local file (GET), writes it (POST or
PUT with a `'body'`), or deletes it (DELETE) - any other method fails and
returns `null`.

```bare-script
async function loadDocs():
    return jsonParse(systemFetch('https://example.com/data.json'))
endfunction
```

**Binary data is a byte value array** — an ordinary array of integers 0 to 255,
the same representation `stringEncode` / `stringDecode` use. A request model's
`'binary': true` returns the response as a byte value array instead of text,
and an array `'body'` is sent (or, in the CLI, written to the file) as raw
bytes. `base64.bare`, `gzip.bare`, `hash.bare`, and `tar.bare` (Section 3) work on the same
arrays. In the CLI, a byte-array body writes a binary file and a binary request reads one:

```bare-script
async function saveArchive(files):
    systemFetch({'url': 'files.tar.gz', 'body': gzipCompress(tarCreate(files))})
endfunction

async function loadArchive(url):
    return tarExtract(gzipUncompress(systemFetch({'url': url, 'binary': true})))
endfunction
```

In MarkdownUp, `windowURLObject` accepts a byte value array to make a download link:

```bare-script
tarGzBytes = gzipCompress(tarCreate(files))
elementModelRender({ \
    'html': 'a', \
    'attr': {'href': windowURLObject(tarGzBytes, 'application/gzip'), 'download': 'files.tar.gz'}, \
    'elem': {'text': 'Download'} \
})
```

`systemType` returns one of `'null'`, `'boolean'`, `'number'`, `'string'`,
`'datetime'`, `'array'`, `'object'`, `'function'`, `'regex'`.

### Persistence - CouchDB by default

When a backend or frontend project needs a database and its specification doesn't name one, use a locally
installed [CouchDB](https://couchdb.apache.org/) (e.g. `brew install couchdb` on macOS) through its HTTP JSON API
with `systemFetch` - no driver or other dependency. Assume it is properly set up: running at
`http://127.0.0.1:5984`, the databases created, an admin user configured, and CORS enabled for a frontend that
calls it from the browser.

Set the request model's `'method'` for CouchDB's PUT and DELETE requests. Any 2xx response is success; a failure
(e.g. `404` for a missing document, `409 Conflict` for an update with a stale `_rev`) returns `null`.

| Operation | Request |
| --- | --- |
| Get a document | `GET {db}/{id}` |
| Create or update a document | `PUT {db}/{id}` with the document - to update, with its current `_rev` |
| Create a document with a CouchDB-assigned ID | `POST {db}` with the document |
| Delete a document | `DELETE {db}/{id}?rev={rev}` |
| Find documents | `POST {db}/_find` with a [Mango query](https://docs.couchdb.org/en/stable/api/database/find.html), e.g. `{'selector': {'type': 'item'}}` |
| List all documents | `GET {db}/_all_docs?include_docs=true` |
| Create the database | `PUT {db}` - a `412` (it already exists) returns `null` |

Send JSON with a `Content-Type: application/json` header and authenticate with HTTP Basic authentication:

```bare-script
include <base64.bare>
include <url.bare>


# The CouchDB database URL and request headers - the host passes the URL and credentials ("user:password") as globals
itemsURL = systemGlobalGet('itemsCouchURL', 'http://127.0.0.1:5984/items')
itemsHeaders = { \
    'Content-Type': 'application/json', \
    'Authorization': 'Basic ' + base64Encode(stringEncode(systemGlobalGet('itemsCouchCredentials', ''))) \
}


# Get an item document - null if it doesn't exist
async function itemsGet(id):
    itemJSON = systemFetch({'url': itemsURL + '/' + urlEncodeComponent(id), 'headers': itemsHeaders})
    return if(itemJSON != null, jsonParse(itemJSON))
endfunction


# Create or update an item document (an update has the current "_rev") - returns the new revision, or null on
# failure (e.g. a "409 Conflict" for a stale "_rev")
async function itemsSave(item):
    url = itemsURL + '/' + urlEncodeComponent(objectGet(item, '_id'))
    responseJSON = systemFetch({'url': url, 'method': 'PUT', 'headers': itemsHeaders, 'body': jsonStringify(item)})
    return if(responseJSON != null, objectGet(jsonParse(responseJSON), 'rev'))
endfunction


# Delete an item document - returns true on success
async function itemsDelete(id, rev):
    url = itemsURL + '/' + urlEncodeComponent(id) + '?rev=' + urlEncodeComponent(rev)
    return systemFetch({'url': url, 'method': 'DELETE', 'headers': itemsHeaders}) != null
endfunction


# Find item documents with a Mango selector - null on failure
async function itemsFind(selector):
    body = jsonStringify({'selector': selector, 'limit': 100})
    responseJSON = systemFetch({'url': itemsURL + '/_find', 'headers': itemsHeaders, 'body': body})
    return if(responseJSON != null, objectGet(jsonParse(responseJSON), 'docs'))
endfunction
```

- **Credentials come from the host, never the source.** A WSGI backend gets the database URL and credentials as
  globals (`wsgi_application(..., globals_={...})`, read from the environment). In a full-stack application the
  frontend persists through the backend's API, so the browser never sees the credentials. A frontend-only
  application has no host to hold credentials - assume its database allows the browser's access (CORS enabled, no
  authentication required) and send no `Authorization` header.
- **Test with `systemFetch` mocked** - the mock is keyed by URL (`unittestMockAll({'systemFetch': {url:
  responseJSON}})`), and the call log records each request object, headers and body included.

### BareScript (`barescript*`)

`barescriptEvaluateExpression(expr, globals?)`

Use this to evaluate user-authored formula expressions (e.g. for a
spreadsheet-style data filter). Parse the expression first with the
`barescriptParser.bare` include library's `barescriptParseExpression` function.

---

## 3. The include library (`include <name.bare>`)

Pure-BareScript libraries that ship with the package. Always include before
calling. Every include function — argument names, descriptions, and return
values — is in the single-page Markdown reference
(<https://craigahobbs.github.io/bare-script/library/barescript-library.md>);
fetch it for any signature the table below doesn't spell out, rather than reading
the `.bare` source.

| Include | Purpose | Key functions |
| --- | --- | --- |
| `args.bare` | Parse MarkdownUp URL args, build links | `argsParse`, `argsLink`, `argsURL`, `argsValidate`, `argsHelp` |
| `barescriptLint.bare` | Lint a BareScript model | `barescriptLintScript` |
| `barescriptModel.bare` | The BareScript type model + model validation | `barescriptTypeModel`, `barescriptValidateScript`, `barescriptValidateExpression` |
| `barescriptParser.bare` | Parse BareScript text into BareScript models | `barescriptParseScript`, `barescriptParseScriptEx`, `barescriptParseExpression`, `barescriptParseExpressionEx` |
| `base64.bare` | Base64 text encoding of byte value arrays | `base64Encode`, `base64Decode` |
| `data.bare` | Tabular data manipulation | `dataParseCSV`, `dataFilter`, `dataSort`, `dataAggregate`, `dataJoin`, `dataCalculatedField`, `dataTop`, `dataValidate` |
| `dataTable.bare` | Render data array as Markdown table | `dataTable`, `dataTableMarkdown`, `dataTableElements`, `dataTableValidate` |
| `dataLineChart.bare` | Render line charts as SVG (linear/log axes, automatic ticks) | `dataLineChart`, `dataLineChartElements`, `drawLineChart`, `dataLineChartValidate` |
| `diff.bare` | Line diff between strings/arrays | `diffLines` |
| `draw.bare` | Imperative SVG drawing | `drawNew`, `drawRect`, `drawCircle`, `drawEllipse`, `drawLine`, `drawMove`, `drawClose`, `drawPathRect`, `drawArc`, `drawText`, `drawTextStyle`, `drawTextWidth`, `drawTextHeight`, `drawImage`, `drawStyle`, `drawOnClick`, `drawAriaLabel`, `drawWidth`, `drawHeight`, `drawHLine`, `drawVLine`, `drawRender`, `drawElements` |
| `elementModel.bare` | Validate / stringify element models | `elementModelValidate`, `elementModelToString` |
| `forms.bare` | Form-control element-model helpers | `formsTextElements`, `formsLinkElements`, `formsLinkButtonElements` |
| `gzip.bare` | gzip compression of byte value arrays (pure BareScript DEFLATE) | `gzipCompress`, `gzipUncompress` |
| `hash.bare` | SHA-256 hashes and HMAC-SHA256 message authentication codes of byte value arrays or strings | `hashSHA256`, `hashHMACSHA256`, `hashEqual` (a constant-time compare - verify signatures with it, not `==`), `hashHex` |
| `markdown.bare` | Markdown utilities | `markdownEscape`, `markdownHeaderId`, `markdownTitle`, `markdownParagraphText`, `markdownValidate` |
| `markdownParser.bare` | Markdown text → Markdown model | `markdownParse` |
| `markdownString.bare` | Markdown model → Markdown text | `markdownToString` |
| `markdownElements.bare` | Markdown model → element model | `markdownElements`, `markdownElementsAsync` |
| `markdownUp.bare` | Stub implementations of the MarkdownUp runtime functions. **Loaded automatically by `bare -m` / `-l`; never `include` it yourself** — see Section 4. | `markdownPrint`, `elementModelRender`, `documentSetTitle`, `documentInputValue`, `documentInputFile`, `documentOutputFile`, `documentOutputFileSupported`, `documentURL`, `documentSetFocus`, `documentSetKeyDown`, `documentSetReset`, `documentFontSize`, `windowWidth`, `windowHeight`, `windowKeyState`, `windowPlaySound`, `windowSetLocation`, `windowSetResize`, `windowSetTimeout`, `windowURLObject`, `windowClipboardRead`, `windowClipboardWrite`, `localStorageGet/Set/Remove/Clear`, `sessionStorageGet/Set/Remove/Clear`, `songPlay`, `songState`, `songPause`, `songResume`, `songClose`, `songLoad`, `voiceSpeak`, `voiceSetText`, `voiceState`, `voiceClose`, `voiceSay`, `voiceLoad`, `voiceReady` |
| `pager.bare` | Multi-page MarkdownUp app shell | `pagerMain`, `pagerValidate` |
| `qrcode.bare` | Render QR codes | `qrcodeDraw`, `qrcodeElements`, `qrcodeMatrix` |
| `schema.bare` | Validate values with Schema Markdown type models | `schemaValidate`, `schemaValidateEx`, `schemaGetReferencedTypes`, `schemaGetStructMembers`, `schemaGetEnumValues` |
| `schemaDoc.bare` | Schema-markdown documentation app | `schemaDocMain`, `schemaDocMarkdown` |
| `schemaParser.bare` | Parse Schema Markdown text into type models | `schemaParse`, `schemaParseEx` |
| `schemaTypeModel.bare` | The Schema Markdown type model + validation | `schemaTypeModel`, `schemaTypeModelValidate`, `schemaTypeModelValidateEx` |
| `tar.bare` | Create and extract tar archives of byte value arrays | `tarCreate`, `tarExtract` |
| `unittest.bare` | Unit-test framework | `unittestRunTest`, `unittestEqual`, `unittestDeepEqual`, `unittestCoverageStart`, `unittestCoverageStop`, `unittestReport` |
| `unittestMock.bare` | Mock library functions during tests | `unittestMockAll`, `unittestMockOne`, `unittestMockOneGeneric`, `unittestMockEnd` |
| `url.bare` | Encode/decode URLs and URL query strings | `urlEncode`, `urlEncodeComponent`, `urlEncodeQueryString`, `urlDecodeQueryString`, `urlDecodeComponent` |
| `wsgi.bare` | Schema-validated JSON API WSGI applications (hosted by Python's `bare_script.wsgi` — Section 6) | `wsgiCreateAPIApplication`, `wsgiActionError`, `wsgiStatic`, `wsgiStaticRequests`, `wsgiResponseText`, `wsgiContentType` |
| `wsgiAPIDoc.bare` | The `/doc/` API documentation MarkdownUp application for `wsgi.bare` applications | `wsgiAPIDocMain` |
| `baredoc.bare` / `baredocCLI.bare` | Generate library model JSON from doc comments | `baredocMain`, `baredocCLIMain` |

(`markdownHighlight.bare`, `dataUtil.bare`, and `schemaUtil.bare` are internal
support libraries — they are includable but intentionally undocumented; don't
call them directly.)

### `data.bare` quick examples

```bare-script
include <data.bare>

rows = [ \
    {'name': 'Alice', 'age': 30, 'city': 'NY'}, \
    {'name': 'Bob',   'age': 25, 'city': 'BOS'}, \
    {'name': 'Cara',  'age': 35, 'city': 'NY'} \
]

# Filter rows using an expression evaluated against each row
adults = dataFilter(rows, 'age >= 30')

# Sort: array of [field, descending?] pairs
sorted = dataSort(rows, [['city', false], ['age', true]])

# Add a calculated field IN PLACE
dataCalculatedField(rows, 'label', 'name + " (" + city + ")"')

# Aggregate (categories = group-by; measures = aggregations)
summary = dataAggregate(rows, { \
    'categories': ['city'], \
    'measures': [ \
        {'field': 'age', 'function': 'average', 'name': 'avgAge'}, \
        {'field': 'age', 'function': 'count',   'name': 'n'} \
    ] \
})

# Join two data arrays on a shared key
cities = [{'city': 'NY', 'state': 'NY'}, {'city': 'BOS', 'state': 'MA'}]
joined = dataJoin(rows, cities, 'city')
```

### `draw.bare` quick example

```bare-script
include <draw.bare>

drawNew(400, 300)
drawStyle('black', 2, '#88ccff')
drawRect(20, 20, 360, 260)
drawTextStyle(24, 'black', true)
drawText('Hello', 200, 150)
drawRender()                # prints SVG via markdownPrint in MarkdownUp
```

### `elementModel.bare`: element models

Element models are plain BareScript objects shaped like:

```bare-script
{ \
    'html': 'div',                              # or 'svg': '...' for SVG
    'attr': {'id': 'main', 'class': 'box'}, \   # optional attributes
    'elem': [ \                                 # children: object | array | {'text': '...'}
        {'html': 'h1', 'elem': {'text': 'Hi'}}, \
        {'html': 'p',  'elem': {'text': 'World'}} \
    ], \
    'callback': {'click': onClickFn} \          # optional event handlers
}
```

Render with `elementModelRender(model)` (MarkdownUp), or stringify with
`elementModelToString(model)` for use as raw HTML/SVG.

**Event callbacks receive event-specific arguments.** At event time MarkdownUp
*appends* arguments to a `callback` handler, after any you bound with
`systemPartial`:

- **a click whose target is an SVG element** → four numbers `x, y, width,
  height`: the click point *relative to the SVG's top-left corner*, plus the
  SVG's rendered width and height. A plain HTML click appends nothing.
- **`keydown` / `keypress` / `keyup`** → the numeric `keyCode`.

Best practice: **`systemPartial`-bind every parameter the handler declares**, so
the appended event args fall onto no parameter and are ignored — write
`systemPartial(onClick, args, id, 'delete')` for `onClick(args, id, action)`, not
`systemPartial(onClick, args, id)`, which lets the click's `x` arrive as
`action` — a string parameter silently becomes an integer like `14`, or a flag
parameter becomes truthy. The exception is a handler that *wants* the event arg:
`forms.bare`'s `formsTextOnKeyup(onEnter, keyCode)` binds `onEnter` and leaves
`keyCode` for the event.

---

## 4. MarkdownUp client-rendered applications

[MarkdownUp](https://craigahobbs.github.io/markdown-up/) is a Markdown viewer
that executes BareScript embedded in fenced `markdown-script` code blocks. A
MarkdownUp app is a Markdown file plus one or more `.bare` files.

### Minimum app

**app.md**

````markdown
~~~markdown-script
include 'app.bare'
~~~
````

**app.bare**

```bare-script
function appMain():
    documentSetTitle('Hello App')
    markdownPrint('# Hello, MarkdownUp!', '')

    i = 0
    while i < 5:
        markdownPrint('- Item ' + (i + 1))
        i = i + 1
    endwhile
endfunction

appMain()
```

### Scaffold a new app with tests, 100% coverage, and a Makefile

A new MarkdownUp app isn't "done" when it renders — ship it as a project anyone
can verify from a clean checkout. Always create three things alongside the app,
not just the `.bare`/`.md`:

1. **A unit-test suite** under `test/` (Section 5). For a MarkdownUp app: a
   page-render test per screen state, named-handler tests, and a
   callback-binding test for every `formsLinkButtonElements` /
   `formsTextElements` / SVG control — `'<function>'` in the render log is
   not enough.
2. **100% coverage, enforced.** The runner ends with
   `return unittestReport({'coverageMin': 100})`, so the suite fails if any
   statement goes untested. A new `if`/`elif` body, loop body, or early `return`
   needs a new fixture — treat a coverage drop as a failing build, not a warning.
3. **A `Makefile`** that builds a self-contained virtual environment with the
   `bare` CLI and exposes `clean` / `lint` / `test` / `commit` (template below),
   so `make commit` runs from a fresh clone with nothing pre-installed.

Project layout:

```
myapp/
├── Makefile
├── app.md
├── app.bare
└── test/
    ├── runTests.md
    ├── runTests.bare
    ├── testApp.bare
    └── testAppHelpers.bare  # optional; callback-binding helpers (Section 5)
```

For a tested app, call `appMain()` from **`app.md`** (`include 'app.bare'` then
`appMain()`) rather than at the end of `app.bare`. Then `testApp.bare` can
`include '../app.bare'` without executing the app, and a dedicated test calls
`appMain()` under `unittestMockAll()` to cover it. (The bare "Minimum app" above
self-invokes for brevity; a tested project shouldn't.)

**Makefile** — builds `build/venv` once (installing `bare-script`), reuses it,
and is the standard for a new app. Recipe lines must be indented with a real
**TAB**, not spaces:

```makefile
# Dependencies installed into the build virtual environment
TESTS_REQUIRE := bare-script

# Python virtual environment paths
VENV_DIR := build/venv
VENV_BIN := $(VENV_DIR)/bin
VENV_BUILD := $(VENV_DIR).build


.DEFAULT_GOAL := help


.PHONY: help
help:
	@echo "usage: make [clean|commit|lint|run|test]"


# Run the tests then lint - the pre-commit gate
.PHONY: commit
commit: test lint


# Run the unit tests (TEST="testName" runs one test); -d surfaces builtin debug logs
.PHONY: test
test: $(VENV_BUILD)
	$(VENV_BIN)/bare -d -m test/runTests.bare$(if $(TEST), -v vUnittestTest "'$(TEST)'")


# Lint every script standalone. -x lints and executes (libraries + test files);
# -s lints the test runners without executing them (that's `make test`).
.PHONY: lint
lint: $(VENV_BUILD)
	$(VENV_BIN)/bare -x -m *.bare test/test*.bare
	$(VENV_BIN)/bare -s -m test/runTests.bare


# View the app in a browser (MarkdownUp local server)
.PHONY: run
run: $(VENV_BUILD)
	$(VENV_BIN)/pip install markdown-up
	$(VENV_BIN)/markdown-up app.md


# Remove the build directory (and the virtual environment)
.PHONY: clean
clean:
	rm -rf build/


# Build the virtual environment with the bare CLI, once
$(VENV_BUILD):
	mkdir -p $(VENV_DIR)
	python3 -m venv --upgrade-deps $(VENV_DIR)
	$(VENV_BIN)/pip install $(TESTS_REQUIRE)
	touch $@
```

`make test` runs in debug mode so a stray invalid-builtin-arg debug log surfaces;
`make lint` statically analyzes every file standalone (`-x` executes libraries and
test files; `-s` lints the runners without executing them); `make commit` is the
gate to run before committing. For a `draw.bare` canvas app, add a `screenshots`
target that renders frames with `bare -l` and rasterizes them headless (Section 6).

### The runtime functions you have

When code runs inside MarkdownUp, these "document" / "window"
/ "storage" / "song" / "voice" functions are provided by the runtime:

- **Output:** `markdownPrint(line1, line2, ...)` — print Markdown lines
  (empty string = blank line / paragraph break);
  `elementModelRender(model)` — render an element model.
- **Document:** `documentSetTitle(s)`, `documentURL(url)`,
  `documentInputValue(id)`, `documentInputFile(id, callback)`,
  `documentOutputFile(name, data, callback?)`, `documentOutputFileSupported()`,
  `documentFontSize()`, `documentSetFocus(id)`, `documentSetKeyDown(fn)`, `documentSetReset(id)`.
- **Window:** `windowWidth()`, `windowHeight()`, `windowSetLocation(url)`,
  `windowSetResize(fn)`, `windowSetTimeout(fn, ms)`, `windowURLObject(data, contentType?)`,
  `windowClipboardRead()`, `windowClipboardWrite(textOrBytes, type?)`,
  `windowKeyState(code, ctrl?, shift?, alt?, meta?)`,
  `windowPlaySound(name, volume?)`.
- **Storage:** `localStorageGet/Set/Remove/Clear`, `sessionStorageGet/Set/Remove/Clear`.
- **Song:** `songPlay(song, callback?, key?)`, `songState()`, `songPause()`,
  `songResume()`, `songClose()`, `songLoad(song?)`.
- **Voice:** `voiceSpeak(text, final?, key?)`, `voiceSetText(text, final?)`,
  `voiceState()`, `voiceClose()`, `voiceSay(text, voice?, style?, rate?)`,
  `voiceLoad()`, `voiceReady()`.

Notes on a few of these:

- `documentSetKeyDown(fn)` — the event passed to `fn` carries `.key` (the
  logical key, e.g. `'r'` or `'ArrowLeft'`), `.code` (the physical key,
  e.g. `'KeyR'` or `'ArrowLeft'`), `.keyCode` (legacy numeric code), `.repeat`
  (true while the key auto-repeats), `.location`, and `.ctrlKey` / `.shiftKey` /
  `.altKey` / `.metaKey`.
- `documentInputFile(id, callback)` — reads the file selected with an
  `<input type="file">` element in the background, then calls
  `callback(file)` with `{'name': name, 'text': text}` (`null` if there is no
  file, or it can't be read). Call it from the input's `change` callback; pair
  it with `documentOutputFile` (or a `windowURLObject` download link) to save
  and load an app's data as local files. A styled `<label for="id">` makes a nicer button than the input,
  which can be hidden (`display: none;`).
- `documentOutputFile(name, data, callback?)` — saves `data` (a string or a
  byte value array) with the browser's **save file dialog**, which suggests
  `name`; call it from a click callback. The file is saved in the background,
  then `callback(name)` is called with the saved file's name (the user may
  change it), or `null` if it wasn't saved (canceled, or no dialog). Only some
  browsers have the dialog (desktop Chrome and Edge), so render by
  `documentOutputFileSupported()`: a "Save" link that calls
  `documentOutputFile` where it's `true`, otherwise a download link
  (`{'href': windowURLObject(data), 'download': name}`). The dialog opens every
  time - there's no saving again to the same file.
- `documentSetReset(id)` — tells the runtime to clear everything below the
  element with this id before the next re-render. Pair with an invisible
  `<div>` you render once so the MarkdownUp menu DOM stays stable while
  your canvas repaints (see the Animation apps section below).
- `windowKeyState(code, ...)` — *polls* the current keyboard state for a
  physical key (e.g. `'ArrowLeft'`, `'Space'`, `'KeyR'`). For game /
  animation loops, polling inside the tick is preferable to a
  `documentSetKeyDown` handler — see gotcha #5 below.
- `windowWidth()` / `windowHeight()` return the **full window size** (not a
  reduced content area). MarkdownUp's stylesheet puts a **1.5em border around the
  document body**, so a drawing sized to the full window overflows it and the page
  scrolls. To fit exactly, subtract the border — 1.5em each side, i.e.
  `3 * documentFontSize()` — from each dimension:
  `width = windowWidth() - 3 * documentFontSize()` (and likewise for height).
- `voiceSpeak(text, final?, key?)` — reads **Markdown text** aloud with in-browser
  speech synthesis; call it from an event handler (a click) so the browser lets
  the audio start. MarkdownUp owns the playback bar (play/pause, rewind, skip by
  section — the text's top-level headers — voice, and speaking rate): it's shown
  at the bottom of the window, or in the page's element with the ID
  `markdownUpVoice` if the app renders one (e.g. an empty `div` positioned above
  a fixed footer). There is one playback at a time. For text that's still growing
  (a streaming response), pass `final` = `false` and call
  `voiceSetText(text, final)` on each re-render — a no-op when there's no
  playback. `voiceState()` returns `{'key': key, 'playing': bool}` (or `null`),
  so `key` identifies *what* is being read; `voiceClose()` closes it. These see
  only a playback the app started — not the page read aloud from MarkdownUp's
  menu.
- `voiceSay(text, voice?, style?, rate?)` — says one **plain-text** line as a
  performance cue (a film's dialogue, a game character): no playback bar, and
  lines **overlap** — each plays over the others, so fire them from the tick like
  `windowPlaySound` cues. Voices: `michael` (default), `sarah`, `male`, `female`,
  `james`, `helen`, `robert`, `amy`, `david`, `kate`, `thomas`, `grace`. Styles:
  `neutral` (default), `angry`, `happy`, `sad`, `fearful`, `disgusted`,
  `whisper`, `soft`, `shouting`, `dialogue`, `exclaim`; any style goes with any
  voice, and an unknown voice or style falls back to the default. `voiceClose()`
  stops the lines (call it when the animation pauses), and so does a full page
  render. A browser may block audio until the user interacts with the page — a
  line that can't be heard is dropped, not queued. Call `voiceLoad()` when the
  page renders so the first line isn't late: the synthesizer is otherwise loaded
  on first use. `voiceReady()` is `true` once the browser has
  let the audio start — an app that says lines on its own from page load (a film
  that autoplays) should hold on a "Click to play" prompt and poll it from its
  tick, starting when it turns `true` (any click or key press unblocks audio).
- `windowPlaySound(name, volume?)` — built-in SFX, sourced from
  `markdownUp.bare`, at a `volume` (0 to 1, default 1):
  - **UI:** `beep`, `click`, `error`, `success`, `warning`
  - **Arcade:** `coin`, `jump`, `laser`, `explosion`, `powerup`,
    `powerdown`, `hit`, `blip`, `gameover`
  - **Notes:** `noteC4` … `noteC5` (including sharps `noteCs4`,
    `noteDs4`, `noteFs4`, `noteGs4`, `noteAs4`) — fixed, short notes; for
    music, play a song (`songPlay`)
  - **Drums:** `drumKick`, `drumSnare`, `drumHihat`, `drumOpenhat`,
    `drumTomLow/Mid/High`, `drumClap`, `drumCrash`, `drumRide`

  `windowPlaySound` isn't mocked by `unittestMockAll` — the CLI stub does
  nothing, so it's simply absent from the call log. To assert an app's sounds,
  add `unittestMockOneGeneric('windowPlaySound')` after `unittestMockAll()`.
- `songPlay(song, callback?, key?)` — plays a song with
  [picosong](https://github.com/craigahobbs/picosong#readme), which synthesizes
  it in the browser as it plays: sixty-some instruments and a drum kit, from a
  song written as its chords, its parts, and its form. `song` is a **picosong
  song model** (an object - a song's JSON) or the song's **Song Markdown text**
  (e.g. a fetched `.md` song file) - don't sequence music yourself with timeouts
  and sounds. One song plays at a time (a new `songPlay` closes the last), over
  any sounds and voices; call it from a click so the browser lets the audio
  start (otherwise the song starts at the user's first click or key press).
  There is **no playback bar** - render your own controls from `songState()`,
  which returns `{'key': key, 'playing': bool, 'time': seconds, 'seconds':
  length}` (or `null`; `seconds` is `null` until the song starts), with
  `songPause()`, `songResume()`, and `songClose()`. `callback(error)` is called
  when the playback **ends by itself** - `null` if the song played to its end,
  or the error message if it can't be played (a song that isn't valid: a line
  for each error) - so it's where to re-render the controls or play the next
  song; it isn't called after `songClose()`. A full page render closes the
  song. `songLoad(song?)` loads the synthesizer and the song's instruments
  ahead (all instruments, about 2 MB, with no song), so it starts at once.

In the browser, MarkdownUp itself provides these functions. Under the plain
`bare` CLI, pass `-m` (or `-l` for HTML output) and the CLI **automatically
prepends `include <markdownUp.bare>` for you** — a small library of stub
implementations:

```sh
bare -m app.bare          # run the app, output Markdown text
bare -l app.bare          # run the app, output an HTML document
bare -m -x app.bare       # lint / static-analyze a MarkdownUp app
```

> ⚠ **Never write `include <markdownUp.bare>` yourself** — not in app code,
> test code, or `include`d helpers. In the real browser runtime these
> functions are built-in, and the include would **overwrite them with the
> logging stubs**, silently turning rendering into call-recording. Under
> `bare -m` / `-l` (and unit tests) the CLI already prepends it for you, so
> a manual include is at best redundant. Either way it's wrong.

In tests, the stubs let you assert what the app *would have rendered*.

### URL arguments with `args.bare`

```bare-script
include <args.bare>

arguments = [ \
    {'name': 'name',  'default': 'World'}, \
    {'name': 'count', 'type': 'int', 'default': 3} \
]

function appMain():
    args  = argsParse(arguments)
    name  = objectGet(args, 'name')
    count = objectGet(args, 'count')

    documentSetTitle('Hello ' + name)
    markdownPrint('# Hello, ' + markdownEscape(name) + '!', '')

    i = 0
    while i < count:
        markdownPrint('- Greeting ' + (i + 1))
        i = i + 1
    endwhile

    # Links that round-trip current args, overriding 'count'
    markdownPrint( \
        '', argsLink(arguments, 'More', {'count': count + 1}), \
        '', argsLink(arguments, 'Less', {'count': count - 1}), \
        '', argsLink(arguments, 'Reset', null, true) \
    )
endfunction

appMain()
```

### Interactive forms with `forms.bare`

```bare-script
include <args.bare>
include <forms.bare>

arguments = [{'name': 'value', 'default': ''}]

function appMain():
    args = argsParse(arguments)
    documentSetTitle('Echo')

    markdownPrint('# Echo', '')
    elementModelRender(formsTextElements('input', objectGet(args, 'value'), 30, onEnter))
    markdownPrint('', 'You typed: ' + markdownEscape(objectGet(args, 'value')))
endfunction

function onEnter():
    value = documentInputValue('input')
    windowSetLocation(argsURL(arguments, {'value': value}))
endfunction

appMain()
```

### Multi-page apps with `pager.bare`

```bare-script
include <pager.bare>

function pageHello():
    markdownPrint('# Hello', '', 'On the Hello page.')
endfunction

function pageAbout():
    markdownPrint('# About', '', 'This is an example.')
endfunction

pagerMain({ \
    'pages': [ \
        {'name': 'Hello', 'type': {'function': {'function': pageHello}}}, \
        {'name': 'About', 'type': {'function': {'function': pageAbout}}} \
    ] \
})
```

### Animation apps (the tick pattern)

Animation in MarkdownUp is a tick function that runs every N ms and
reschedules itself via `windowSetTimeout`. Two non-obvious pieces make it
work cleanly:

- **An invisible "reset anchor" `<div>` rendered once + `documentSetReset(id)`
  before each redraw.** Without it, the SVG fights the MarkdownUp burger
  menu on every redraw. With it, the runtime preserves everything up to the
  anchor element and replaces only what's below — so the menu DOM stays
  stable while the canvas repaints.
- **Polled input via `windowKeyState`**, *not* `documentSetKeyDown`. See
  gotcha #5 below: a keydown handler that doesn't itself call
  `windowSetTimeout` silently kills the animation loop on the next
  keypress.

A minimal skeleton:

```bare-script
include <draw.bare>

appAnchorId = 'app-anchor'
appTickMs = 50
appState = {'x': 100, 'spaceWasDown': false}


function appMain():
    documentSetTitle('Animated')
    elementModelRender([{'html': 'div', 'attr': {'id': appAnchorId, 'style': 'display: none;'}}])
    appRenderAndSchedule()
endfunction


function appRenderAndSchedule():
    documentSetReset(appAnchorId)
    appDraw()
    windowSetTimeout(appTick, appTickMs)
endfunction


function appTick():
    # Continuous: held-down motion
    if windowKeyState('ArrowRight'):
        objectSet(appState, 'x', objectGet(appState, 'x') + 2)
    endif
    # Edge-triggered: fire only on rising edge of Space
    spaceNow = windowKeyState('Space')
    if spaceNow && !objectGet(appState, 'spaceWasDown'):
        windowPlaySound('laser')
    endif
    objectSet(appState, 'spaceWasDown', spaceNow)
    appRenderAndSchedule()
endfunction


function appDraw():
    drawNew(200, 200)
    drawStyle('#000', 0, '#000')
    drawRect(0, 0, 200, 200)
    drawStyle('#0f0', 0, '#0f0')
    drawRect(objectGet(appState, 'x'), 100, 20, 20)
    drawRender()
endfunction
```

For apps that need to survive a hamburger toggle or hash-param change
(which tear down all BareScript globals), persist the state object with
`sessionStorageSet(key, jsonStringify(appState))` at the end of each tick
and restore it in `appMain` — Tunguska is the canonical example. Version
the saved blob so a schema change ignores stale saves rather than
producing partial state.


### MarkdownUp gotchas

1. **Always escape user input** (URL args, fetched data, anything string-y)
   with `markdownEscape` before `markdownPrint`. Markdown is rendered as HTML;
   unescaped `<` and `&` will produce broken output or XSS.
2. **Anything that calls `systemFetch` must be `async`**, including event
   handlers wired through `forms.bare` callbacks.
3. **`markdownPrint(a, b)` with no empty-string separator** prints `a` and `b`
   on consecutive lines — same paragraph in Markdown. Pass `''` between them
   to force a paragraph break.
4. The MarkdownUp runtime is single-threaded — there is no
   coroutine cancellation. Long synchronous loops will freeze the UI.
   For animation, schedule with `windowSetTimeout(fn, ms)`.
5. **MarkdownUp cancels the pending `windowSetTimeout` at the end of every
   script invocation.** After a `documentSetKeyDown` handler, a
   `windowSetResize` handler, or any other event callback returns, the
   runtime clears whatever timer was armed *before* the callback ran and
   only re-installs one if **this** invocation called
   `windowSetTimeout(...)`. Practical consequence: a `documentSetKeyDown`
   handler that doesn't itself reschedule will silently kill an animation
   loop on the next keypress. The safest pattern for game / animation apps
   is to poll all input via `windowKeyState` **inside the tick** and skip
   `documentSetKeyDown` entirely — the tick is then the only invocation
   that runs, and it always reschedules itself.
6. **Element-model event callbacks get extra trailing args** — SVG-element
   clicks append `(x, y, width, height)` and key events append `keyCode` (see
   Section 3). `systemPartial`-bind every parameter the handler declares so those args
   land on none of them; an under-bound handler silently reads a coordinate (or
   keyCode) as its own data.

### Real-world example applications

Complete, working MarkdownUp apps to study — grouped by what they demonstrate
(full gallery: <https://craigahobbs.github.io/MarkdownUpApplications.md>). Two
ship a 100% coverage frontend test suite (Section 5).

**Canvas drawing & animation (`draw.bare`)**

- **Mandelbrot Set Explorer** — fractal rendering, zoom/pan via URL args.
  [App](https://craigahobbs.github.io/mandelbrot/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/mandelbrot/mandelbrot.bare)
- **Conway's Game of Life** — `windowSetTimeout` animation loop with
  `forms.bare` controls.
  [App](https://craigahobbs.github.io/life/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/life/life.bare)
- **Chaos Balls** — animated bouncing-ball physics; `forms.bare` +
  `schemaDoc.bare` settings.
  [App](https://craigahobbs.github.io/chaosBalls/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/chaosBalls/chaosBalls.bare)
- **Color Ramp** — color-space drawing driven by form controls.
  [App](https://craigahobbs.github.io/color-ramp/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/color-ramp/colorRamp.bare)
- **The Fruit Fly Trap Maker** — generates a printable diagram from inputs.
  [App](https://craigahobbs.github.io/fruit-fly-trap/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/fruit-fly-trap/fruit-fly-trap.bare)
- **Happy Holidays!** — a seasonal greeting drawing; custom message via URL
  arg, full-screen mode, redraws on resize.
  [App](https://craigahobbs.github.io/happy-holidays/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/happy-holidays/happy-holidays.bare)
- **Snack Attack** — a Galaxian-like arcade game; `windowSetTimeout` game loop,
  `windowKeyState` input, `windowPlaySound` effects, and title/play/game-over
  screens with full-window `drawNew`.
  [App](https://craigahobbs.github.io/snackAttack/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/snackAttack/snackAttack.bare)
- **Tunguska Event Simulation** — the largest example (~1200 lines), a pure
  `draw.bare` simulation.
  [App](https://craigahobbs.github.io/tunguska/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/tunguska/tunguska.bare)

**Data dashboards (`data.bare` + `dataTable.bare` / `dataLineChart.bare`, often `pager.bare`)**

- **Solar Dashboard** — multi-page dashboard of fetched data; charts + tables.
  [App](https://craigahobbs.github.io/solar/) ·
  [Source](https://github.com/craigahobbs/solar/blob/main/solar.bare)
- **Sunrise Dashboard** — sunrise/sunset-time dashboard; pager + charts + tables.
  [App](https://craigahobbs.github.io/sunrise/) ·
  [Source](https://github.com/craigahobbs/sunrise/blob/main/sunrise.bare)
- **Day Hikes Dashboard** — multi-page hike data with charts and tables.
  [App](https://craigahobbs.github.io/day-hikes/) ·
  [Source](https://github.com/craigahobbs/day-hikes/blob/main/dayHikes.bare)
- **Money** — financial-data dashboard; pager + charts + `schemaDoc.bare`.
  [App](https://craigahobbs.github.io/money/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/money/money.bare)
- **Package Downloads Dashboard** — package download stats as charts/tables.
  [App](https://craigahobbs.github.io/downloads/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/downloads/downloads.bare)
- **npm Dependency Explorer** — fetches and aggregates the npm registry;
  `forms.bare`-driven. Frontend tests in `test/` (page renders + named form
  handler).
  [App](https://craigahobbs.github.io/npm-dependency-explorer/) ·
  [Source](https://github.com/craigahobbs/npm-dependency-explorer/blob/main/npmDependencyExplorer.bare)

**Forms, widgets & documentation viewers (`forms.bare`, `schemaDoc.bare`)**

- **Ollama Chat** — conversational LLM client; hash-routed pages, `forms.bare`
  controls, JSON API via `systemFetch`. Frontend tests in
  `src/ollama_chat/static/test/` (page renders, handlers, callback bindings).
  [Source](https://github.com/craigahobbs/ollama-chat/blob/main/src/ollama_chat/static/ollamaChat.bare)
- **QR Code** — generates QR codes with `qrcode.bare` + `elementModel.bare`.
  [App](https://craigahobbs.github.io/qrcode/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/qrcode/qrcodeApp.bare)
- **Emoji** — searchable emoji table; `forms.bare` + `dataTable.bare`.
  [App](https://craigahobbs.github.io/emoji/) ·
  [Source](https://github.com/craigahobbs/craigahobbs.github.io/blob/main/emoji/emoji.bare)
- **The Hobbs Family Cookbook** — a "Markdown book" reader app.
  [App](https://craigahobbs.github.io/hobbs-family-cookbook/) ·
  [Source](https://github.com/craigahobbs/hobbs-family-cookbook/blob/main/markdownBook.bare)
- **BareScript Library Documentation Viewer** — renders library JSON docs with
  `schemaDoc.bare` + `markdown.bare` (this skill's own library reference).
  [App](https://craigahobbs.github.io/bare-script/library/) ·
  [Source](https://github.com/craigahobbs/bare-script/blob/main/lib/include/baredoc.bare)

---

## 5. Unit testing BareScript

### Layout

```
myapp/
├── app.bare
└── test/
    ├── runTests.md          # entry point for MarkdownUp / browser
    ├── runTests.bare        # entry point for `bare -m`
    ├── testApp.bare
    └── testAppHelpers.bare  # optional; callback-binding helpers (see below)
```

### `test/runTests.md`

````markdown
~~~markdown-script
include 'runTests.bare'
~~~
````

### `test/runTests.bare`

```bare-script
include <unittest.bare>
include <unittestMock.bare>     # only if you need mocking

unittestCoverageStart()

include 'testApp.bare'

unittestCoverageStop()

return unittestReport({'coverageMin': 100})
```

`unittestReport({'coverageMin': N})` **fails the run when coverage falls below
the floor**, separately from assertion failures — so "every assertion passed"
and "the suite is green" are two different checks. A new branch (an added
`if`/`elif`, a new `objectGet` default path) with no fixture that exercises it
turns the suite red on coverage even when every test passes; new code paths
need new tests. (Pass `'coverageExclude': ['runTests.bare']` to drop the runner
itself from the denominator.)

Reaching a 100% floor, in practice:

- **Coverage is statement-level, not branch-level.** A *line* that never runs is
  missing; an unevaluated arm of an `if(test, a, b)` *expression* is not (both
  arms are one statement). So you need a fixture per `if:` / `elif:` *body*, per
  loop body, and per early `return` — but not per `if()` arm.
- **The summary table gives per-file counts, not line numbers** (`unittestCoverageData()`
  returns the same summary) — but a per-script details page highlights the
  *uncovered statements* in red, and you can render it straight from the CLI, no
  browser: `bare -l test/runTests.bare -v vUnittestScript "'app.bare'"`, then read
  (or `grep`) the HTML — uncovered lines are wrapped in a `background-color: #f08080`
  span. Pass the script name **exactly as it appears in the coverage table** (e.g.
  `app.bare`, not `../app.bare`); a mismatched name silently renders "No data".
  Far faster than reasoning about which bodies no test reaches.
- **Keep coverage deterministic** so the floor can't flake — pin anything random.
  For an animation/game, one end-to-end playthrough with `mathRandom` mocked
  (`unittestMockOne('mathRandom', …)`), a fixed seed, and scripted `windowKeyState`
  input covers in-context paths that isolated unit tests miss, identically every run.

### `test/testApp.bare` — basic assertions

```bare-script
include <unittest.bare>          # so the file lints standalone (see below)
include '../app.bare'

function testAddNumbers():
    unittestEqual(addNumbers(1, 2), 3)
    unittestEqual(addNumbers(0, 0), 0)
endfunction
unittestRunTest('testAddNumbers')

function testFlatten():
    unittestDeepEqual( \
        flatten([[1, 2], [3, [4, 5]]]), \
        [1, 2, 3, 4, 5] \
    )
endfunction
unittestRunTest('testFlatten')
```

Use `unittestEqual` for primitives and identity, `unittestDeepEqual` for
arrays and objects. Both log a failure and continue; `unittestReport` totals
them up.

**Each test file must itself `include <unittest.bare>`** (and `<unittestMock.bare>`
if it mocks) **plus the module(s) it tests** — even though the runner includes
them too. Project lint static-analyzes *each file independently* (`bare -x -m *.bare
test/test*.bare` plus `bare -s -m test/runTests.bare`), so a test file that relies
on the runner for `unittestRunTest` / `unittestEqual` fails with `Undefined
function`. Because `include` is idempotent (Section 1), the runner re-including
them is harmless. `-s` on the runners is required: `-x` would execute them and
run the whole suite.

### Running tests

```sh
bare -m test/runTests.bare                 # exits non-zero on any failure
bare -d -m test/runTests.bare              # debug mode — surfaces builtin debug logs (see below)
bare -x -m *.bare test/test*.bare          # lint+execute libraries and test files, standalone
bare -s -m test/runTests.bare              # lint the runners without executing them
bare -m test/runTests.bare -v vUnittestTest "'testName'"   # run only one test by name
```

Running a single test (`vUnittestTest`) is the way to **isolate a hang**: the
report prints all results in one batch at the very end, so a suite that hangs
shows *no test output at all* (it isn't "stuck before the first test" — it's stuck
in some test). Re-run each suspect test by name to find the culprit.

`-m` automatically prepends `include <markdownUp.bare>` — your test code must
not include it itself (see Section 4).

Tests usually run in **debug mode** (`bare -d -m …`, e.g. via `make test`), which
prints a builtin's debug log whenever it's handed an invalid argument — most often
an out-of-range `arrayGet` / `arraySet` index (Section 2). A clean suite has
**zero** such lines, so a test that quietly triggers one is a defect to fix even
though assertions pass. Check with
`bare -d -m test/runTests.bare 2>&1 | grep "failed with error"`.

### Mocking the MarkdownUp runtime

`markdownPrint`, `documentSetTitle`, `systemFetch`, `windowSetLocation`, etc.
all have side effects you don't want in unit tests.
[unittestMock.bare](https://craigahobbs.github.io/bare-script/library/barescript-library.md)
intercepts every library function and records calls.

```bare-script
include <unittest.bare>
include <unittestMock.bare>
include '../app.bare'

function testAppMain():
    unittestMockAll()

    appMain()

    unittestDeepEqual( \
        unittestMockEnd(), \
        [ \
            ['documentSetTitle', ['Hello App']], \
            ['markdownPrint', ['# Hello, MarkdownUp!', '']], \
            ['markdownPrint', ['- Item 1']], \
            ['markdownPrint', ['- Item 2']] \
        ] \
    )
endfunction
unittestRunTest('testAppMain')
```

Patterns:

- **`unittestMockAll(data?)` at the top of the test** — mocks every MarkdownUp
  runtime function and `systemFetch`/`systemLog`. Recorded calls (unless noted
  below) are `[name, [args...]]`. The optional `data` argument supplies
  per-function mock inputs; the seven supported keys are:
  - `'documentInputValue'`: object mapping input element id → value
  - `'documentInputFile'`: object mapping file input element id → the file
    object (`{'name': ..., 'text': ...}`) — the mock records the call and then
    calls the callback with it (`null` for an unmapped id) right away
  - `'documentOutputFileSupported'`: `false` to make
    `documentOutputFileSupported()` return `false` (no save file dialog); it
    returns `true` by default. The `documentOutputFile` mock records
    `['documentOutputFile', [name, data, '<function>']]` and then calls the
    callback right away - with the suggested name, or `null` when unsupported
  - `'songState'`: the song playback state object `songState()` returns (e.g.
    `{'key': 'k', 'playing': true, 'time': 12.5, 'seconds': 90}`) — omit it
    for no playback
  - `'systemFetch'`: object mapping URL → response text
  - `'voiceState'`: the voice playback state object `voiceState()` returns
    (e.g. `{'key': 'k', 'playing': true}`) — omit it for no playback
  - `'voiceReady'`: `false` to make `voiceReady()` return `false` (audio
    blocked); it returns `true` by default
  Example: `unittestMockAll({'systemFetch': {'data.json': '{"a": 1}'}})`.
  `systemFetch` also accepts an **array** of URLs and returns an array of
  responses (a batched, parallel fetch), recorded as
  `['systemFetch', [[url1, url2]]]`. Calling `systemFetch` with an empty array
  succeeds and returns `[]`, so consider guarding with `if arrayLength(urls):`
  before fetching to skip a wasted no-op call. A **request object**
  (`{'url': '...', 'body': '...'}`) is looked up by its `'url'` key — the body
  and the `'binary'` flag are not part of the mock key, and the seeded value is
  returned as-is, so seed a byte value array for a URL the app fetches with
  `'binary': true`. An unmocked URL returns `null` (that's the error-path
  fixture: `unittestMockAll({})`).
- **`unittestMockOne(funcName, mockFunc)`** — replace one library function
  with `mockFunc` (a function value). `mockFunc` is called instead of the
  real implementation; its return value is what callers see. The call is
  also recorded.
- **`unittestMockOneGeneric(funcName)`** — record-only mock; calls return
  `null`. Useful for side-effect-only functions.
- **`unittestMockEnd()` returns the recorded call log** as an array of
  `[name, [args...]]` entries, and stops mocking. **Never nest
  `unittestMockAll`** — always `unittestMockEnd()` first. Nesting overwrites
  the saved originals with the already-mocked functions, and the next End
  then "restores" the mocks.
- **Not everything is in the log.** Layout getters
  (`documentFontSize` = 16, `windowWidth` = 1024, `windowHeight` = 768),
  `documentURL` (identity), `localStorageGet` / `sessionStorageGet`,
  `voiceState` (the mock playback: `voiceSpeak` starts it, `voiceClose` ends it;
  `voiceSay` and `voiceLoad` are recorded and don't change it), `voiceReady`,
  `windowClipboardRead`, and `windowURLObject` (returns
  `'blob:' + urlEncode(type) + '-' + urlEncode(first 20 chars)`, or the first
  8 bytes comma-joined for a byte value array) are mocked
  but **not recorded**. Write expected pixel styles against those defaults.
  Seed storage *after* `unittestMockAll` so the mock store is the one being
  written; Set/Remove/Clear *are* recorded.

### Test conventions used in this repo

- One test function per behavior, named `test<Subject><Behavior>`.
- Last line of each test is `unittestRunTest('testName')` — the runner picks
  it up by name.
- Async tests use `async function` and the runner awaits them.
- For functions with side effects, **always** `unittestMockAll()` and assert
  on the call log — do not mock partially. Binding helpers
  (`testVerifyClick` / `testSameEffect`) own MockAll/End; the test body must
  not wrap them in another MockAll.
- **Reset the globals a test sets.** Apps read URL args from `v<Name>` globals
  (`systemGlobalSet('vName', 'x')`); a test that sets them should set each back
  to `null` at the end so state never leaks into the next test. Prefer
  unsetting exactly what the test set over a blanket "clear everything" helper.
  Set the globals **before** `argsParse` / `appMain()` — `argsParse` snapshots
  them.
- **UI test files `include` the same libraries the expected values call**
  (`<forms.bare>`, `<args.bare>`, `<dataLineChart.bare>`, …) so they lint
  standalone and so expected element models can reuse the app's builders.

### Builtin debug logs are NOT mockable

When a builtin fails on an invalid argument (e.g. an out-of-bounds `arrayGet`),
the runtime emits its debug log by calling the interpreter's log sink
**directly** — *not* through `systemLog` / `systemLogDebug`. So
`unittestMockAll()` / `unittestMockOne('systemLog', ...)` **cannot** capture it:
the mock records nothing while the message still prints. A test asserting "no
debug log" by mocking `systemLog` passes whether or not the bug is present, so
don't write one. (Mocking the failing builtin itself doesn't work either — the
unittest framework calls that same builtin.)

To prove a change produces no spurious debug output, run the suite in debug
mode (`bare -d …`; the include-test runner already passes `-d`) — a failing
builtin then prints `… BareScript: Function "X" failed with error: …`. This
repo's convention: a test that *intentionally* triggers an expected failure
precedes it with `systemLogDebug('NOTICE: The following "X" error is
expected:')`. So **every `failed with error` line must be immediately preceded
by a `NOTICE:` line** — `grep -B1 "failed with error"` over the output makes
that a one-look check; any un-NOTICE'd line is unintended logging.

### Testing MarkdownUp frontend applications

A MarkdownUp UI is tested by mocking I/O, calling the page, and asserting the
recorded call log — not by inspecting the DOM. Canonical suites:
[Ollama Chat](https://github.com/craigahobbs/ollama-chat/tree/main/src/ollama_chat/static/test)
(page renders, named handlers, callback bindings) and
[npm Dependency Explorer](https://github.com/craigahobbs/npm-dependency-explorer/tree/main/test)
(page renders + a named form handler).

**`unittestDeepEqual` compares `jsonStringify` output.** Object keys serialize
**sorted**. Functions serialize to `'<function>'`, so an event-handler
callback in an expected element model is that string — e.g.
`formsLinkButtonElements('Add', '<function>')`. A render assertion proves a
callback is *present*, not *which* one. Dump a captured log with
`jsonStringify(value, 4)` to author the first draft.

Split tests four ways:

1. **Pure functions** — `unittestEqual` / `unittestDeepEqual` on return
   values. No mocking.
2. **Page renders** — `unittestMockAll(...)`, call `appMain()` / the page
   function, `unittestDeepEqual` the entire call log. One test per screen
   state.
3. **Named handlers** — call the handler directly; assert fetch URL+body
   and `windowSetLocation`. Cover the null-fetch path (no navigation).
4. **Callback bindings** — required for every `callback` control
   (`formsLinkButtonElements`, `formsTextElements` keyup, SVG click), even
   when the label is unique — unique labels can still be miswired. Walk
   the live recorded model, find the control, invoke it with MarkdownUp's
   trailing event args, and compare its side-effect log to
   `systemPartial(handler, ...)`. Plain `<a href>` links
   (`formsLinkElements`, `argsLink`) are fully asserted by the render log.

**Page-render skeleton** (`async` if the page fetches). Include the
builders the expected values call (`<forms.bare>`, `<args.bare>`,
`<dataLineChart.bare>`, …):

```bare-script
include <args.bare>
include <forms.bare>
include <unittest.bare>
include <unittestMock.bare>
include '../app.bare'


async function testAppMain_empty():
    unittestMockAll({'systemFetch': {'getItems': jsonStringify({'items': []})}})
    appMain()
    unittestDeepEqual(unittestMockEnd(), [ \
        ['systemFetch', ['getItems']], \
        ['documentSetTitle', ['My App']], \
        ['markdownPrint', ['# My App']], \
        ['elementModelRender', [ \
            { \
                'html': 'p', \
                'elem': [ \
                    formsLinkElements('Home', '#var='), \
                    {'text': ' | '}, \
                    formsLinkButtonElements('Add', '<function>') \
                ] \
            } \
        ]] \
    ])
endfunction
unittestRunTest('testAppMain_empty')
```

`markdownPrint(dataTableMarkdown(...))` logs as one argument: an **array
of table-line strings**. `dataTable()` / `dataLineChart()` wrap the
elements function in a paragraph:
`['elementModelRender', [{'html': 'p', 'elem': dataTableElements(data, model)}]]`
(same wrap for `dataLineChartElements(data, lineChart)`). Put the elements
call in the expected log instead of inlined SVG.

`systemFetch` log shapes (lookup is by URL — Mocking above): GET
`['systemFetch', ['getTemplate?id=T1']]` (map keys include the query
string; `objectNew(url, text)` when the key is computed); POST
`['systemFetch', [{'url': 'createItem', 'body': '{"title":"New"}'}]]`
(`jsonStringify` sorts object keys); unmocked URL → `null`; batched
`['systemFetch', [[url1, url2]]]`. `windowSetTimeout` is
`['windowSetTimeout', ['<function>', ms]]` — test the named timeout
function directly. `songPlay` is
`['songPlay', [song, '<function>', key]]` (the arguments that were passed) -
the mock sets the song state (`songState()` returns
`{'key': key, 'playing': true, 'time': 0, 'seconds': null}`; `songPause`,
`songResume`, and `songClose` update it and are recorded) without calling the
callback, so test the named song callback directly, with `null` (the song is
over) and with an error message.

**Named-handler tests** call the function directly:

```bare-script
async function testAppOnAdd():
    unittestMockAll({'systemFetch': {'createItem': jsonStringify({'id': 'NEWID'})}})
    appOnAdd()
    unittestDeepEqual(unittestMockEnd(), [ \
        ['systemFetch', [{'url': 'createItem', 'body': '{"title":"New"}'}]], \
        ['windowSetLocation', ["#var.vId='NEWID'"]] \
    ])
endfunction
unittestRunTest('testAppOnAdd')
```

Also cover `unittestMockAll({})` (fetch returns `null`, no
`windowSetLocation`) and `documentInputValue` for form submit handlers.

**Callback binding helpers** — copy into `test/testAppHelpers.bare`
(included from each UI test file, not from `runTests.bare`). They
re-render per button so mutating handlers don't leak. If the handler
mutates its argument, pass a fresh copy per check — `testSameEffect` runs
`expectedFn()` first.

```bare-script
include <unittest.bare>
include <unittestMock.bare>


function testFindClick(model, text):
    type = systemType(model)
    if type == 'array':
        for item in model:
            found = testFindClick(item, text)
            if found != null:
                return found
            endif
        endfor
    elif type == 'object':
        elem = objectGet(model, 'elem')
        callback = objectGet(model, 'callback')
        if callback != null && systemType(elem) == 'object' && objectGet(elem, 'text') == text:
            return objectGet(callback, 'click')
        endif
        return testFindClick(elem, text)
    endif
    return null
endfunction


async function testSameEffect(actualFn, expectedFn, data):
    unittestMockAll(data)
    expectedFn()
    expected = unittestMockEnd()
    unittestMockAll(data)
    actualFn()
    unittestDeepEqual(unittestMockEnd(), expected)
endfunction


async function testVerifyClick(renderFn, text, expectedFn, data):
    unittestMockAll(data)
    renderFn()
    found = testFindClick(unittestMockEnd(), text)
    testSameEffect(found, expectedFn, data)
endfunction
```

Keep `testSameEffect` always. Omit `testFindClick` / `testVerifyClick`
unless the app has `formsLinkButtonElements`. When labels repeat, also
copy `testFindClicks` / `testVerifyClickN` from
[Ollama Chat's helpers](https://github.com/craigahobbs/ollama-chat/blob/main/src/ollama_chat/static/test/testOllamaChatHelpers.bare)
(`testVerifyClickN(render, 'Add', 0, ...)`). Unused helpers fail
`coverageMin: 100`.

Usage — wrap the page in `systemPartial` so `renderFn()` takes no args:

```bare-script
include 'testAppHelpers.bare'


async function testIndexDeleteBinding():
    args = argsParse(appArguments)
    item = {'id': 'C1', 'title': 'Chat'}
    render = systemPartial(appIndexPage, args)
    data = {'systemFetch': {'getItems': jsonStringify({'items': [item]})}}

    testVerifyClick(render, 'Delete', systemPartial(appOnAction, args, 'C1', 'delete'), data)
endfunction
unittestRunTest('testIndexDeleteBinding')
```

`testVerifyClick` is for HTML `formsLinkButtonElements` (a click appends
nothing). `testFindClick` matches `elem.text` plus `callback.click`. For
keyup or an SVG with no text node, pull the callback by position and pass
it to `testSameEffect`.

**Invoke captured callbacks with the args MarkdownUp appends at event
time** — otherwise a handler that leaks an event arg still matches a
no-arg call:

```bare-script
testSameEffect(systemPartial(capturedFn, 14, 7, 30, 30), expectedFn, data)
testSameEffect(systemPartial(keyupFn, 13), expectedFn, data)
```

---

## 6. Running BareScript

### CLI (`bare`)

```sh
bare script.bare              # run a plain BareScript script
bare -m app.bare              # run a MarkdownUp app (Markdown text output)
bare -l app.bare              # run a MarkdownUp app (HTML output)
bare -c 'expr'                # run an inline expression
bare -d script.bare           # debug mode: log invalid library args
bare -v NAME EXPR script.bare # set global NAME to an expression value, e.g. -v vCount 3
bare -x script.bare           # run AND statically analyze (lint warnings + execution)
bare -s script.bare           # static analysis only — parse + lint, no execution
bare -m -x app.bare           # run + lint a MarkdownUp app (must combine -m with -x)
bare -m -s app.bare           # lint-only check of a MarkdownUp app
```

Note: `-x` is *static analysis **with** execution* — it runs the script and
also reports lint warnings. Use `-s` for parse/lint without execution. For
MarkdownUp apps and their tests, always combine `-m` (or `-l`) with `-x` or
`-s` so the runtime stubs are available (see Section 4). Lint test runners
(`runTests.bare`) with `-s` so you don't execute the suite as a side-effect
of linting.

Note: under `-m` (Markdown text) only `markdownPrint` output is emitted —
`elementModelRender`, and therefore `drawRender` (which calls it), render
**nothing**. To actually see an element-model or `draw.bare` drawing from the
CLI, use `-l` (HTML), which emits the `<svg>` / element markup. A canvas app
that looks blank under `bare -m` is usually fine; check it with `bare -l`. To
*see* the rendered frame, save that HTML and open it in a browser — or rasterize
it headless (e.g. `chrome --headless --screenshot=out.png --window-size=W,H frame.html`)
to eyeball a `draw.bare` scene without a manual click. To capture a specific
frame, point `-l` at a tiny driver script that sets up the state and calls your
draw function (parameterize which frame with `-v`).

In the CLI, `systemFetch('local/path.json')` reads a file; with a request
body it *writes* the body to the file.

### Embedding (JavaScript)

```javascript
import {barescriptParseScript, executeScript} from 'bare-script/lib/runtime.js';
import {executeScriptAsync} from 'bare-script/lib/runtimeAsync.js';

const script = barescriptParseScript(`return N * 2`);

// Sync — no async functions used
console.log(executeScript(script, {globals: {N: 21}}));   // 42

// Async — required if the script uses systemFetch or any async include
console.log(await executeScriptAsync(script, {fetchFn: fetch}));
```

### Embedding (Python)

```python
from bare_script import barescript_parse_script, execute_script

script = barescript_parse_script('return N * 2')
print(execute_script(script, {'globals': {'N': 21}}))  # 42
```

Scripts that fetch or use URL includes need a fetch function in the options —
`{'fetchFn': fetch_http}`, or `fetch_read_only` / `fetch_read_write` for local
files. The Python implementation has a single synchronous API — there is no
separate async runtime; `execute_script` runs scripts that use `systemFetch`
and non-system includes directly. See the
[`bare-script` Python package](https://github.com/craigahobbs/bare-script-py#readme).

#### WSGI applications (Python)

`bare_script.wsgi.wsgi_application(src, script_name, function_name)` hosts a BareScript function as
a WSGI application. `src` maps project-relative POSIX paths to file content (text or bytes) -
`wsgi_load_source(root_dir, ['backend', 'frontend'])` reads directories into one, skipping hidden
files; every `include` and `systemFetch` reads from it, relative to the script. The script runs
once, then each request calls the function with a copy of the WSGI environ (string, number, and
boolean values; the request body is the `wsgi.input` string) and returns `{'status': '200 OK',
'headers': [[key, value], ...], 'content': textOrBytes}`. Build JSON APIs with `wsgi.bare`:

```bare-script
include <schemaParser.bare>
include <wsgi.bare>

myappTypes = schemaParse( \
    'action myappDouble', \
    '    input', \
    '        float value', \
    '    output', \
    '        float answer' \
)

# Action functions take the validated request (the WSGI environ is an optional 2nd argument)
function myappDouble(request):
    return {'answer': 2 * objectGet(request, 'value')}
endfunction

myappApplication = wsgiCreateAPIApplication(myappTypes, { \
    'doc': true, \
    'requests': [ \
        {'type': 'action', 'name': 'myappDouble', 'path': '/double'}, \
        {'type': 'request', 'path': '/index.html', 'function': wsgiStatic(systemFetch('frontend/index.html'))} \
    ] \
})
```

An action request **must** have a `'name'` (BareScript can't recover a function's name); its
function defaults to the global of that name. Return `wsgiActionError(error, message?, status?)` for
an error response; a request that fails with a runtime error (e.g. an undefined function) responds
`500` with `{"error": "UnexpectedError"}`. `'doc': true` hosts the API documentation at `/doc/`,
which loads MarkdownUp from `/markdown-up/`. Host static files with `wsgiStaticRequests(statics, srcPrefix?)`, which creates
a `GET` request per file - text fetched as text, anything else as bytes. `src` can't be listed from
BareScript, so the host passes the URL-path-to-source-path map as a global -
`wsgi_load_statics(root_dir, {'/': 'frontend', '/markdown-up/': 'build/markdown-up'})` builds it -
and a backend in `backend/` adds `arrayExtend(requests, wsgiStaticRequests(statics, '../'))`. Test the
application function directly by calling it with an environ object. Every action's output and
error responses are schema-validated unless `'validateOutput': false`.

---

## 7. Optimizing and simplifying BareScript

Two different jobs, and mixing them is how both go wrong. An optimization pass
changes how the code runs and must leave the output identical; a simplification
pass changes how the code reads and must leave the output *and* the timings
alone. Do one at a time, and measure.

### Finding the hot statements: the coverage profiler

The runtime's coverage recorder keeps an execution **count** per statement, so
it doubles as a profiler. It works the same way in every implementation - C,
JavaScript, Python - and needs no CLI flag:

```bare-script
include <unittest.bare>
include 'target.bare'              # a local path - see the gotcha below

unittestCoverageStart()
targetEntryPoint(input)            # one representative workload
unittestCoverageStop()

scripts = objectGet(unittestCoverageGlobal(), 'scripts')
for scriptName in objectKeys(scripts):
    covered = objectGet(objectGet(scripts, scriptName), 'covered')
    for lineNumber in objectKeys(covered):
        systemLog(scriptName + ':' + lineNumber + ' ' + \
            objectGet(objectGet(covered, lineNumber), 'count'))
    endfor
endfor
```

Pipe that into a script that maps each line to the `function` header above it
and you have a profile by function, which is what tells you where to look.
Gotchas:

- **Coverage skips system includes.** `include <foo.bare>` records nothing, so a
  library file has to be copied in and included by local path to be profiled.
  Including it locally also overrides the system definitions loaded earlier.
- **Loop bookkeeping inflates the count.** A `for ... in` costs about four
  recorded statements per iteration and each `elif` about two, so those lines
  read as hot even when the body is trivial.
- **Counts are not time.** This is the one that costs hours. Built-in calls
  (`regexMatch`, `jsonParse`, `mathLn`, `stringRepeat`), allocations, and
  interpreted function calls dominate; jumps, `endif` labels, and plain
  assignments are nearly free. Removing 6% of the statements can deliver 0.4%
  when they were bookkeeping, and removing far fewer can halve the run when each
  one was a built-in call. Read the profile to find *where* the iterations are,
  then confirm every candidate on the clock.

### The optimization loop

1. **Fix a baseline.** Time the workload in a loop inside one process, enough
   iterations that the whole run is hundreds of milliseconds. Note the number.
2. **Profile.** Take candidates from the top of the profile, not from reading.
3. **One candidate at a time.** Apply it alone.
4. **Check the output first.** Diff the program's output against the baseline's.
   For a report or a page, that means byte-identical text; if the change is
   meant to alter output, this is not an optimization pass.
5. **Measure A/B in one session.** System load drifts a few percent between runs
   minutes apart - enough to fake or mask a win - so interleave baseline and
   candidate in one loop and compare best-of-N. Treat anything under ~2% as
   noise.
6. **Keep or revert the same hour.** A candidate that moves nothing but makes
   the code harder to read is a loss; revert it. Write down what measured
   neutral so nobody tries it again.

Three kinds of win, in the order they usually pay:

- **Hoist work out of a loop.** A value that does not change across iterations -
  a logarithm, a length, a lookup - computed once into a local or an array.
- **Do the work fewer times.** A value derived in several places across one run
  can be computed once and carried; an iteration that has converged can stop. A
  loop with a fixed iteration count is worth a look - it may be reaching its
  answer long before it stops.
- **Do less work per element.** Prefer one built-in call over an interpreted
  loop, and one array read over an object lookup, in the innermost loop.

And a trap worth naming: memoizing is not free. A memo keyed by
`jsonStringify(value)` can cost more than recomputing the thing it caches, and a
per-call memo only pays when one call does repeated work.

Another: exploiting incidental order. A data array's row order and an object's
key order are properties of the input, not guarantees. Taking a maximum from the
last row, or running a sliding window without sorting, is fast exactly until the
input changes order - and then silently wrong. Scan, or sort explicitly; a fast
path may check the order and fall back, but must not depend on it.

### The simplification loop

The aim is less code, more consistency, and clearer expression - nothing else.
Performance belongs to the loop above; behavior changes belong to neither, and
should be raised as questions rather than slipped in.

- **Review the whole file, not the diff.** Two scans find what reading misses: a
  repeated-window scan (normalize whitespace, hash every four-line window, and
  report the windows that occur more than once) and an unused-declaration scan
  (count the references to every name you declare).
- **A candidate is one of these:** a shared helper for a sequence written more
  than once; an unread parameter, field, or variable; a special case that a
  general path already covers; a guard that restates what the callee already
  handles; a flag that restates state another value already carries; a name or
  a control-flow shape that does not match its neighbors.
- **Not a candidate:** anything whose purpose is speed or memory, and anything
  that trades an invariant the rest of the code relies on for a few lines.
- **Work in batches and gate each one.** Run the tests, and diff the program's
  output against the baseline - a simplification that changes the output is a
  behavior change wearing a disguise. Where a suite holds coverage at 100%,
  prefer deleting unreachable code to excluding it; and remember that removing a
  branch removes the test that covered it.

## 8. Idioms and pitfalls — the model's checklist

Before declaring code "done," scan it for these. They are the failures models
most commonly produce when writing BareScript for the first time.

- [ ] **No bracket access**: no `obj['k']`, no `arr[0]`. Use `objectGet`,
      `arrayGet`. (Brackets appear only in `[1, 2, 3]` literals and
      `[Variable Name]`-style identifiers.)
- [ ] **`[]`, `''`, and `0` are all falsy.** To tell `null` from an empty
      array/string, test `x == null` and `systemType(x)` / `arrayLength(x)`
      explicitly — don't lean on `if x:` or `if !x:` (see Truthiness).
- [ ] **No `+=`, `++`, `--`**. Write `i = i + 1`.
- [ ] **Every `function` has `endfunction`**, every `if` has `endif`, every
      `while` has `endwhile`, every `for` has `endfor`.
- [ ] **`async` is on the function declaration** (not `await` at call sites
      — there is no `await` keyword). If a function calls `systemFetch` or
      any other async function, it must be `async function fn(...)`.
- [ ] **Multiline continuation uses trailing `\`**, including inside object
      and array literals — but not on a comment line within the continuation.
- [ ] **Strings are concatenated with `+`** — no f-strings, no `${...}`.
- [ ] **Invalid arguments return `null`**, not an exception. Defensively check
      `if x == null:` before chaining.
- [ ] **Regex literals don't exist** — always `regexNew(pattern, flags?)`.
- [ ] **`markdownPrint` arguments are separate lines.** Pass `''` between
      blocks to get a Markdown paragraph break.
- [ ] **Escape Markdown** with `markdownEscape` before printing user content.
- [ ] **Includes go at the top**, before any code that uses their functions.
- [ ] **Never `include <markdownUp.bare>`** (see Section 4). Run/lint
      MarkdownUp apps with `bare -m -x app.bare`, not `bare -x app.bare`.
- [ ] **Element-model callbacks `systemPartial`-bind all handler args** — event
      callbacks get extra trailing args (SVG-click coords, `keyCode`); an unbound
      param catches them (see Section 3).
- [ ] **Frontend tests assert the full mock call log per screen state** and
      prove every `callback` control (`formsLinkButtonElements`,
      `formsTextElements`, SVG) is bound to the intended handler (Section 5).
      A `'<function>'` in the render log is not enough.
- [ ] **Use `for value, ixValue in items:`** to get both value and index;
      don't reinvent with `while`.
- [ ] **No assumptions about row or key order.** Sort explicitly before
      order-dependent work (sliding windows, first/last as min/max), and don't
      depend on `objectKeys` order. (`dataLineChart` sorts its own rows by x,
      so chart input order doesn't matter.)
- [ ] **Persist to a local CouchDB by default** (unless the spec names a database)
      with `systemFetch` - `'method'` for PUT and DELETE, and a `null`
      response on any failure (see Section 2, Persistence).

---

## 9. Notes for the model

- **Examples beat prose.** Pattern-match on the concrete examples above, and
  match their style — 4-space indent, trailing `\` for continuation inside
  literals, `function` / `endfunction`, lowercase camelCase names.
- **Recall names before inventing them; fetch the reference before guessing.**
  If you're unsure of a name, recall its camelCase prefix (`array*`, `object*`,
  `string*`, `data*`, `draw*`, `markdown*`, `unittest*`, `systemFetch`, …) and
  pick the function that literally describes the operation. If it isn't in this
  file, fetch the single-page library reference
  (<https://craigahobbs.github.io/bare-script/library/barescript-library.md>),
  which documents every built-in *and* include function; for language-syntax
  questions, fetch the language reference
  (<https://craigahobbs.github.io/bare-script/language/README.md>). Only read the
  implementation source — the library module and the shared `.bare` include
  files — as a last resort, and freely when you're working inside a BareScript
  implementation repo itself.
- **Don't translate from JavaScript or Python without re-checking.** The
  syntactic similarity hides three pitfalls — bracket access, augmented
  assignment, and exceptions — none of which exist here.
- **Don't introduce abstractions.** BareScript apps are small; inline the
  logic, one `appMain()` is fine.
- **For tests, use the `unittest.bare` + `unittestMock.bare` pattern** from
  Section 5 — don't invent your own assertions. For a MarkdownUp frontend,
  follow the page-render / named-handler / callback-binding split; don't
  stop at "the function returned" or at `'<function>'` in the render log.

---

## 10. Links

Fetchable Markdown (best for loading into context):

- Language reference: <https://craigahobbs.github.io/bare-script/language/README.md>
- Built-in + include library, single-page (both libraries — argument names, descriptions, and return values): <https://craigahobbs.github.io/bare-script/library/barescript-library.md>
- Library models: <https://craigahobbs.github.io/bare-script/library/barescript-library-model.md>
- Expression library: <https://craigahobbs.github.io/bare-script/library/barescript-expression-library.md>
- BareScript runtime model (the script/expression AST, operator enums): <https://craigahobbs.github.io/bare-script/model/barescript-model.md>
- MarkdownUp example applications: <https://craigahobbs.github.io/MarkdownUpApplications.md>

Browser documentation apps and sources:

- Language: <https://craigahobbs.github.io/bare-script/language/>
- Library: <https://craigahobbs.github.io/bare-script/library/>
- MarkdownUp: <https://craigahobbs.github.io/markdown-up/>
- JS source: <https://github.com/craigahobbs/bare-script>
- Python source: <https://github.com/craigahobbs/bare-script-py>
