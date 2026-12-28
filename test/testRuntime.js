// Licensed under the MIT License
// https://github.com/craigahobbs/bare-script/blob/main/LICENSE

import {
    BareScriptRuntimeError, barescriptLintScript, barescriptParseExpression, barescriptParseScript, evaluateExpression, executeScript,
    systemGlobalCoverageName, systemGlobalIncludesName
} from '../lib/runtime.js';
import {barescriptValidateExpression, barescriptValidateScript} from '../lib/include.js';
import {ValueArgsError} from '../lib/value.js';
import {strict as assert} from 'node:assert';
import {systemIncludes} from '../lib/includeSource.js';
import test from 'node:test';


test('executeScript', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}}},
            {'expr': {'name': 'b', 'expr': {'number': 7}}},
            {'return': {
                'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}
            }}
        ]
    });
    assert.equal(executeScript(script), 12);
});


test('executeScript, global override', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'systemFetch', 'args': [{'string': 'the-url'}]}}
            }}
        ]
    });
    const options = {
        'globals': {
            'systemFetch': (args) => `Hello, ${args[0]}!`
        }
    };
    assert.equal(executeScript(script, options), 'Hello, the-url!');
});


test('executeScript, library function override', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'mathSqrt', 'args': [{'number': 16}]}}
            }}
        ]
    });
    assert.equal(executeScript(script), 4);
    const options = {
        'globals': {
            'mathSqrt': (args) => args[0] + 100
        }
    };
    assert.equal(executeScript(script, options), 116);
});


test('executeScript, coverage', () => {
    const script = barescriptValidateScript({
        'scriptName': 'test.bare',
        'scriptLines': [
            'function main():',
            '    jump label',
            '    label:',
            '',
            '    if false:',
            '        ix = 0',
            '    elif false:',
            '        ix = 1',
            '    else:',
            '        ix = 2',
            '    endif',
            '',
            '    for num in [1, 2, 3]:',
            '        systemLog(num)',
            '    endfor  # Numbers ',
            '',
            '    ix = 0',
            '    while true:',
            '        if ix == 5:',
            '            break',
            '        endif',
            '        ix = ix + 1',
            '        if ix == 3:',
            '            continue',
            '        endif',
            '    endwhile',
            '',
            '    return true',
            'endfunction',
            '',
            'return main()'
        ],
        'statements': [
            {'function': {
                'name': 'main',
                'lineNumber': 1,
                'statements': [
                    {'jump': {'label': 'label', 'lineNumber': 2}},
                    {'label': {'lineNumber': 3, 'name': 'label'}},
                    {'jump': {
                        'expr': {'unary': {'expr': {'variable': 'false'}, 'op': '!'}},
                        'label': '__barescriptIf0',
                        'lineNumber': 5
                    }},
                    {'expr': {'expr': {'number': 0.0}, 'lineNumber': 6, 'name': 'ix'}},
                    {'jump': {'label': '__barescriptDone0', 'lineNumber': 7}},
                    {'label': {'lineNumber': 7, 'name': '__barescriptIf0'}},
                    {'jump': {
                        'expr': {'unary': {'expr': {'variable': 'false'},'op': '!'}},
                        'label': '__barescriptIf1',
                        'lineNumber': 7
                    }},
                    {'expr': {'expr': {'number': 1.0}, 'lineNumber': 8, 'name': 'ix'}},
                    {'jump': {'label': '__barescriptDone0', 'lineNumber': 9}},
                    {'label': {'lineNumber': 9, 'name': '__barescriptIf1'}},
                    {'expr': {'expr': {'number': 2.0}, 'lineNumber': 10, 'name': 'ix'}},
                    {'label': {'lineNumber': 11, 'name': '__barescriptDone0'}},
                    {'expr': {
                        'expr': {'function': {'args': [{'number': 1.0}, {'number': 2.0}, {'number': 3.0}], 'name': 'arrayNew'}},
                        'lineNumber': 13,
                        'name': '__barescriptValues2'
                    }},
                    {'expr': {
                        'expr': {'function': {'args': [{'variable': '__barescriptValues2'}], 'name': 'arrayLength'}},
                        'lineNumber': 13,
                        'name': '__barescriptLength2'
                    }},
                    {'jump': {
                        'expr': {'unary': {'expr': {'variable': '__barescriptLength2'}, 'op': '!'}},
                        'label': '__barescriptDone2',
                        'lineNumber': 13
                    }},
                    {'expr': {'expr': {'number': 0.0}, 'lineNumber': 13, 'name': '__barescriptIndex2'}},
                    {'label': {'lineNumber': 13, 'name': '__barescriptLoop2'}},
                    {'expr': {
                        'expr': {
                            'function': {
                                'args': [{'variable': '__barescriptValues2'}, {'variable': '__barescriptIndex2'}],
                                'name': 'arrayGet'
                            }
                        },
                        'lineNumber': 13,
                        'name': 'num'
                    }},
                    {'expr': {'expr': {'function': {'args': [{'variable': 'num'}], 'name': 'systemLog'}}, 'lineNumber': 14}},
                    {'expr': {
                        'expr': {'binary': {'left': {'variable': '__barescriptIndex2'}, 'op': '+', 'right': {'number': 1.0}}},
                        'lineNumber': 15,
                        'name': '__barescriptIndex2'
                    }},
                    {'jump': {
                        'expr': {
                            'binary': {
                                'left': {'variable': '__barescriptIndex2'},
                                'op': '<',
                                'right': {'variable': '__barescriptLength2'}}
                        },
                        'label': '__barescriptLoop2',
                        'lineNumber': 15
                    }},
                    {'label': {'lineNumber': 15, 'name': '__barescriptDone2'}},
                    {'expr': {'expr': {'number': 0.0}, 'lineNumber': 17, 'name': 'ix'}},
                    {'jump': {
                        'expr': {'unary': {'expr': {'variable': 'true'}, 'op': '!'}},
                        'label': '__barescriptDone3',
                        'lineNumber': 18
                    }},
                    {'label': {'lineNumber': 18, 'name': '__barescriptLoop3'}},
                    {'jump': {
                        'expr': {
                            'unary': {
                                'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '==', 'right': {'number': 5.0}}},
                                'op': '!'
                            }},
                        'label': '__barescriptDone4',
                        'lineNumber': 19
                    }},
                    {'jump': {'label': '__barescriptDone3', 'lineNumber': 20}},
                    {'label': {'lineNumber': 21, 'name': '__barescriptDone4'}},
                    {'expr': {
                        'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '+', 'right': {'number': 1.0}}},
                        'lineNumber': 22,
                        'name': 'ix'
                    }},
                    {'jump': {
                        'expr': {
                            'unary': {
                                'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '==', 'right': {'number': 3.0}}},
                                'op': '!'
                            }
                        },
                        'label': '__barescriptDone5',
                        'lineNumber': 23
                    }},
                    {'jump': {'label': '__barescriptLoop3', 'lineNumber': 24}},
                    {'label': {'lineNumber': 25, 'name': '__barescriptDone5'}},
                    {'jump': {'expr': {'variable': 'true'}, 'label': '__barescriptLoop3', 'lineNumber': 26}},
                    {'label': {'lineNumber': 26, 'name': '__barescriptDone3'}},
                    {'return': {'expr': {'variable': 'true'}, 'lineNumber': 28}}
                ]
            }},
            {'return': {'expr': {'function': {'args': [], 'name': 'main'}}, 'lineNumber': 31}}
        ]
    });
    const options = {'globals': {[systemGlobalCoverageName]: {'enabled': true}}};
    assert.equal(executeScript(script, options), true);
    const [mainStatement] = script.statements;
    assert.deepEqual(options.globals[systemGlobalCoverageName], {
        'enabled': true,
        'scripts': {
            'test.bare': {
                'script': script,
                'covered': {
                    '1': {'count': 1, 'statement': mainStatement},
                    '2': {'count': 1, 'statement': {'jump': {'label': 'label', 'lineNumber': 2}}},
                    '3': {'count': 1, 'statement': {'label': {'lineNumber': 3, 'name': 'label'}}},
                    '5': {'count': 1, 'statement': {'jump': {
                        'expr': {'unary': {'expr': {'variable': 'false'}, 'op': '!'}},
                        'label': '__barescriptIf0',
                        'lineNumber': 5
                    }}},
                    '7': {'count': 2, 'statement': {'label': {'lineNumber': 7, 'name': '__barescriptIf0'}}},
                    '9': {'count': 1, 'statement': {'label': {'lineNumber': 9, 'name': '__barescriptIf1'}}},
                    '10': {'count': 1, 'statement': {'expr': {'expr': {'number': 2.0}, 'lineNumber': 10, 'name': 'ix'}}},
                    '11': {'count': 1, 'statement': {'label': {'lineNumber': 11, 'name': '__barescriptDone0'}}},
                    '13': {'count': 10, 'statement': {'expr': {
                        'expr': {'function': {'args': [{'number': 1.0}, {'number': 2.0}, {'number': 3.0}], 'name': 'arrayNew'}},
                        'lineNumber': 13,
                        'name': '__barescriptValues2'
                    }}},
                    '14': {'count': 3, 'statement': {'expr': {
                        'expr': {'function': {'args': [{'variable': 'num'}], 'name': 'systemLog'}},
                        'lineNumber': 14
                    }}},
                    '15': {'count': 7, 'statement': {'expr': {
                        'expr': {'binary': {'left': {'variable': '__barescriptIndex2'}, 'op': '+', 'right': {'number': 1.0}}},
                        'lineNumber': 15,
                        'name': '__barescriptIndex2'
                    }}},
                    '17': {'count': 1, 'statement': {'expr': {'expr': {'number': 0.0}, 'lineNumber': 17, 'name': 'ix'}}},
                    '18': {'count': 7, 'statement': {'jump': {
                        'expr': {'unary': {'expr': {'variable': 'true'}, 'op': '!'}},
                        'label': '__barescriptDone3',
                        'lineNumber': 18
                    }}},
                    '19': {'count': 6, 'statement': {'jump': {
                        'expr': {'unary': {
                            'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '==', 'right': {'number': 5.0}}},
                            'op': '!'
                        }},
                        'label': '__barescriptDone4',
                        'lineNumber': 19
                    }}},
                    '20': {'count': 1, 'statement': {'jump': {'label': '__barescriptDone3', 'lineNumber': 20}}},
                    '21': {'count': 5, 'statement': {'label': {'lineNumber': 21, 'name': '__barescriptDone4'}}},
                    '22': {'count': 5, 'statement': {'expr': {
                        'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '+', 'right': {'number': 1.0}}},
                        'lineNumber': 22,
                        'name': 'ix'
                    }}},
                    '23': {'count': 5, 'statement': {'jump': {
                        'expr': {'unary': {
                            'expr': {'binary': {'left': {'variable': 'ix'}, 'op': '==', 'right': {'number': 3.0}}},
                            'op': '!'
                        }},
                        'label': '__barescriptDone5',
                        'lineNumber': 23
                    }}},
                    '24': {'count': 1, 'statement': {'jump': {'label': '__barescriptLoop3', 'lineNumber': 24}}},
                    '25': {'count': 4, 'statement': {'label': {'lineNumber': 25, 'name': '__barescriptDone5'}}},
                    '26': {'count': 5, 'statement': {'jump': {
                        'expr': {'variable': 'true'},
                        'label': '__barescriptLoop3',
                        'lineNumber': 26
                    }}},
                    '28': {'count': 1, 'statement': {'return': {'expr': {'variable': 'true'}, 'lineNumber': 28}}},
                    '31': {'count': 1, 'statement': {'return': {'expr': {'function': {'args': [], 'name': 'main'}}, 'lineNumber': 31}}}
                }
            }
        }
    });
});


test('executeScript, coverage disabled', () => {
    const script = barescriptValidateScript({
        'scriptName': 'test.bare',
        'scriptLines': [
            'a = 5',
            'b = 7',
            'return a + b'
        ],
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}, 'lineNumber': 2}},
            {'expr': {'name': 'b', 'expr': {'number': 7}, 'lineNumber': 3}},
            {'return': {'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}, 'lineNumber': 4}}
        ]
    });
    const options = {
        'globals': {[systemGlobalCoverageName]: {'enabled': false}}
    };
    assert.equal(executeScript(script, options), 12);
    assert.deepEqual(options.globals[systemGlobalCoverageName], {'enabled': false});
});


test('executeScript, coverage non-object', () => {
    const script = barescriptValidateScript({
        'scriptName': 'test.bare',
        'scriptLines': [
            'a = 5',
            'b = 7',
            'return a + b'
        ],
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}, 'lineNumber': 1}},
            {'expr': {'name': 'b', 'expr': {'number': 7}, 'lineNumber': 2}},
            {'return': {'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}, 'lineNumber': 3}}
        ]
    });
    const options = {'globals': {[systemGlobalCoverageName]: 42}};
    assert.equal(executeScript(script, options), 12);
    assert.equal(options.globals[systemGlobalCoverageName], 42);
});


test('executeScript, coverage no name', () => {
    const script = barescriptValidateScript({
        'scriptLines': [
            'a = 5',
            'b = 7',
            'return a + b'
        ],
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}, 'lineNumber': 1}},
            {'expr': {'name': 'b', 'expr': {'number': 7}, 'lineNumber': 2}},
            {'return': {'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}, 'lineNumber': 3}}
        ]
    });
    const options = {'globals': {[systemGlobalCoverageName]: {'enabled': true}}};
    assert.equal(executeScript(script, options), 12);
    assert.deepEqual(options.globals[systemGlobalCoverageName], {'enabled': true});
});


test('executeScript, coverage no linenos', () => {
    const script = barescriptValidateScript({
        'scriptName': 'test.bare',
        'scriptLines': [
            'a = 5',
            'b = 7',
            'return a + b'
        ],
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}}},
            {'expr': {'name': 'b', 'expr': {'number': 7}}},
            {'return': {'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}}}
        ]
    });
    const options = {'globals': {[systemGlobalCoverageName]: {'enabled': true}}};
    assert.equal(executeScript(script, options), 12);
    assert.deepEqual(options.globals[systemGlobalCoverageName], {'enabled': true});
});


test('executeScript, function', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'multiplyNumbers',
                    'args': ['a', 'b'],
                    'statements': [
                        {'expr': {'name': 'c', 'expr': {'variable': 'b'}}},
                        {'return': {
                            'expr': {'binary': {'op': '*', 'left': {'variable': 'a'}, 'right': {'variable': 'c'}}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'multiplyNumbers', 'args': [{'number': 5}, {'number': 7}]}}
            }}
        ]
    });
    assert.equal(executeScript(script), 35);
});


test('executeScript, function missing arg', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'createPair',
                    'args': ['a', 'b'],
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'createPair', 'args': [{'number': 5}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [5, null]);
});


test('executeScript, function lastArgArray', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'test',
                    'args': ['a', 'b'],
                    'lastArgArray': true,
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'test', 'args': [{'number': 1}, {'number': 2}, {'number': 3}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [1, [2, 3]]);
});


test('executeScript, function lastArgArray missing', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'test',
                    'args': ['a', 'b'],
                    'lastArgArray': true,
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'test', 'args': [{'number': 1}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [1, []]);
});


test('executeScript, function lastArgArray missing intermediate', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'test',
                    'args': ['a', 'b', 'c'],
                    'lastArgArray': true,
                    'statements': [
                        {'return': {
                            'expr': {'function': {
                                'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}, {'variable': 'c'}]
                            }}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'test', 'args': [{'number': 1}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [1, null, []]);
});


test('executeScript, function async', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'async': true,
                    'name': 'multiplyNumbers',
                    'args': ['a', 'b'],
                    'statements': [
                        {'expr': {'name': 'c', 'expr': {'variable': 'b'}}},
                        {'return': {
                            'expr': {'binary': {'op': '*', 'left': {'variable': 'a'}, 'right': {'variable': 'c'}}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'multiplyNumbers', 'args': [{'number': 5}, {'number': 7}]}}
            }}
        ]
    });
    assert.equal(executeScript(script), 35);
});


test('executeScript, function async missing arg', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'async': true,
                    'name': 'createPair',
                    'args': ['a', 'b'],
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'createPair', 'args': [{'number': 5}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [5, null]);
});


test('executeScript, function async lastArgArray', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'async': true,
                    'name': 'test',
                    'args': ['a', 'b'],
                    'lastArgArray': true,
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'test', 'args': [{'number': 1}, {'number': 2}, {'number': 3}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [1, [2, 3]]);
});


test('executeScript, function async lastArgArray missing', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'async': true,
                    'name': 'test',
                    'args': ['a', 'b'],
                    'lastArgArray': true,
                    'statements': [
                        {'return': {
                            'expr': {'function': {'name': 'arrayNew', 'args': [{'variable': 'a'}, {'variable': 'b'}]}}
                        }}
                    ]
                }
            },
            {'return': {
                'expr': {'function': {'name': 'test', 'args': [{'number': 1}]}}
            }}
        ]
    });
    assert.deepEqual(executeScript(script), [1, []]);
});


test('executeScript, function error', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'errorFunction'}}
            }}
        ]
    });
    const errorFunction = () => {
        throw Error('unexpected error');
    };
    const options = {'globals': {errorFunction}};
    assert.equal(executeScript(script, options), null);
});


test('executeScript, function argument error', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'errorFunction'}}
            }}
        ]
    });
    const errorFunction = () => {
        throw new ValueArgsError('myArg', null, -1);
    };
    const options = {'globals': {errorFunction}};
    assert.equal(executeScript(script, options), -1);
});


test('executeScript, function error log', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'errorFunction'}}
            }}
        ]
    });
    const errorFunction = () => {
        throw Error('unexpected error');
    };
    const logs = [];
    const logFn = (message) => {
        logs.push(message);
    };
    const options = {'globals': {errorFunction}, logFn, 'debug': true};
    assert.equal(executeScript(script, options), null);
    assert.deepEqual(logs, ['BareScript: Function "errorFunction" failed with error: unexpected error']);
});


test('executeScript, function error log no-debug', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {
                'expr': {'function': {'name': 'errorFunction'}}
            }}
        ]
    });
    const errorFunction = () => {
        throw Error('unexpected error');
    };
    const logs = [];
    /* node:coverage ignore next 3 */
    const logFn = (message) => {
        logs.push(message);
    };
    const options = {'globals': {errorFunction}, logFn, 'debug': false};
    assert.equal(executeScript(script, options), null);
    assert.deepEqual(logs, []);
});


test('executeScript, function native call', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'multiplyNumbers',
                    'args': ['a', 'b'],
                    'statements': [
                        {'expr': {'name': 'c', 'expr': {'variable': 'b'}}},
                        {'return': {
                            'expr': {'binary': {'op': '*', 'left': {'variable': 'a'}, 'right': {'variable': 'c'}}}
                        }}
                    ]
                }
            }
        ]
    });
    const globals = {};
    executeScript(script, {'globals': globals});
    const options = {'globals': globals};
    assert.equal(globals.multiplyNumbers([2, 3], options), 6);
    assert.equal(options.statementCount, 2);
});


test('executeScript, function args model mutation', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'fn',
                    'args': ['a'],
                    'statements': [
                        {'return': {'expr': {'variable': 'b'}}}
                    ]
                }
            }
        ]
    });
    const globals = {};
    executeScript(script, {'globals': globals});
    const options = {'globals': globals};
    assert.equal(globals.fn([1, 2], options), null);
    script.statements[0].function.args.push('b');
    assert.equal(globals.fn([1, 2], options), 2);
});


test('executeScript, jump', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 5}}},
            {'jump': {'label': 'lab2'}},
            {'label':{'name':  'lab'}},
            {'expr': {'name': 'a', 'expr': {'number': 6}}},
            {'jump': {'label': 'lab3'}},
            {'label':{'name':  'lab2'}},
            {'expr': {'name': 'a', 'expr': {'number': 7}}},
            {'jump': {'label': 'lab'}},
            {'label':{'name':  'lab3'}},
            {'return': {'expr': {'variable': 'a'}}}
        ]
    });
    assert.equal(executeScript(script), 6);
});


test('executeScript, jumpif', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': 'n', 'expr': {'number': 10}}},
            {'expr': {'name': 'i', 'expr': {'number': 0}}},
            {'expr': {'name': 'a', 'expr': {'number': 0}}},
            {'expr': {'name': 'b', 'expr': {'number': 1}}},
            {'label':{'name':  'fib'}},
            {'jump': {
                'label': 'fibend',
                'expr': {'binary': {'op': '>=', 'left': {'variable': 'i'}, 'right': {'variable': 'n'}}}
            }},
            {'expr': {'name': 'tmp', 'expr': {'variable': 'b'}}},
            {'expr': {
                'name': 'b',
                'expr': {'binary': {'op': '+', 'left': {'variable': 'a'}, 'right': {'variable': 'b'}}}
            }},
            {'expr': {'name': 'a', 'expr': {'variable': 'tmp'}}},
            {'expr': {'name': 'i', 'expr': {'binary': {'op': '+', 'left': {'variable': 'i'}, 'right': {'number': 1}}}}},
            {'jump': {'label': 'fib'}},
            {'label':{'name':  'fibend'}},
            {'return': {'expr': {'variable': 'a'}}}
        ]
    });
    assert.equal(executeScript(script), 55);
});


test('executeScript, jumpif non-boolean', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'jump': {
                'label': 'label',
                'expr': {'function': {'name': 'arrayNew', 'args': []}}
            }},
            {'return': {'expr': {'number': 2}}},
            {'label': {'name':  'label'}},
            {'return': {'expr': {'number': 1}}}
        ]
    });
    assert.equal(executeScript(script), 2);
});


test('executeScript, jump error unknown label', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'jump': {'label': 'unknownLabel'}}
        ]
    });
    assert.throws(
        () => executeScript(script),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Unknown jump label "unknownLabel"'
        }
    );
});


test('executeScript, jump error unknown label script name', () => {
    const script = barescriptValidateScript({
        'scriptName': 'test.bare',
        'statements': [
            {'jump': {'label': 'unknownLabel', 'lineNumber': 1}}
        ]
    });
    assert.throws(
        () => executeScript(script),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'test.bare:1: Unknown jump label "unknownLabel"'
        }
    );
});


test('executeScript, jump label indexes cache', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'countTo',
                    'args': ['n'],
                    'statements': [
                        {'expr': {'name': 'i', 'expr': {'number': 0}}},
                        {'label': {'name': 'loop'}},
                        {'expr': {'name': 'i', 'expr': {'binary': {'op': '+', 'left': {'variable': 'i'}, 'right': {'number': 1}}}}},
                        {'jump': {'label': 'loop', 'expr': {'binary': {'op': '<', 'left': {'variable': 'i'}, 'right': {'variable': 'n'}}}}},
                        {'return': {'expr': {'variable': 'i'}}}
                    ]
                }
            }
        ]
    });
    const globals = {};
    executeScript(script, {'globals': globals});
    const options = {'globals': globals};
    assert.equal(globals.countTo([3], options), 3);
    assert.equal(globals.countTo([5], options), 5);
});


test('executeScript, jump prototype label names', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': 'a', 'expr': {'number': 1}}},
            {'jump': {'label': 'skip'}},
            {'label': {'name': 'skip'}},
            {'jump': {'label': 'constructor'}},
            {'label': {'name': 'constructor'}},
            {'jump': {'label': '__proto__'}},
            {'label': {'name': '__proto__'}},
            {'expr': {'name': 'a', 'expr': {'number': 2}}},
            {'return': {'expr': {'variable': 'a'}}}
        ]
    });
    assert.equal(executeScript(script), 2);
});


test('executeScript, unknown statement no-op', () => {
    // An unvalidated, unknown statement kind executes as a no-op
    const script = {
        'statements': [
            {'unknown': {}},
            {'return': {'expr': {'number': 1}}}
        ]
    };
    assert.equal(executeScript(script), 1);
});


test('executeScript, return', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {'expr': {'number': 5}}}
        ]
    });
    assert.equal(executeScript(script), 5);
});


test('executeScript, return blank', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'return': {}}
        ]
    });
    assert.equal(executeScript(script), null);
});


test('executeScript, include', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare'}]}}
        ]
    });

    /* node:coverage ignore next */
    const fetchFn = () => ({'ok': true, 'text': () => ''});
    const options = {fetchFn};
    assert.throws(
        () => executeScript(script, options),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Include of "test.bare" within non-async scope'
        }
    );
});


test('executeScript, include no fetchFn', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare'}]}}
        ]
    });
    assert.throws(
        () => executeScript(script),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Include of "test.bare" within non-async scope'
        }
    );
});


test('executeScript, include system', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = 'a = 1';
    try {
        const options = {'globals': {}};
        assert.equal(executeScript(script, options), null);
        assert.equal(options.globals.a, 1);
        assert.deepEqual(options.globals[systemGlobalIncludesName], {'<test.bare>': true});
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, include system twice', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}},
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = 'a = if(a != null, a + 1, 1)';
    try {
        const options = {'globals': {}};
        assert.equal(executeScript(script, options), null);
        assert.equal(options.globals.a, 1);
        assert.deepEqual(options.globals[systemGlobalIncludesName], {'<test.bare>': true});
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, include system includes non-object', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = 'a = 1';
    try {
        const options = {'globals': {[systemGlobalIncludesName]: 42}};
        assert.equal(executeScript(script, options), null);
        assert.equal(options.globals.a, 1);
        assert.deepEqual(options.globals[systemGlobalIncludesName], {'<test.bare>': true});
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, include system unknown', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'unknown.bare', 'system': true}]}}
        ]
    });
    assert.throws(
        () => executeScript(script, {}),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Include of "unknown.bare" failed'
        }
    );
});


test('executeScript, include system lint', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = `\
function test(a):
endfunction
`;
    try {
        const logs = [];
        const logFn = (message) => {
            logs.push(message);
        };
        const options = {'globals': {}, logFn, 'debug': true};
        assert.equal(executeScript(script, options), null);
        assert.deepEqual(logs, [
            'BareScript: Include "test.bare" static analysis... 1 warning:',
            'BareScript: test.bare:1: Unused argument "a" of function "test"'
        ]);
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, include system lint multiple', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = `\
function test(a, b):
endfunction
`;
    try {
        const logs = [];
        const logFn = (message) => {
            logs.push(message);
        };
        const options = {'globals': {}, logFn, 'debug': true};
        assert.equal(executeScript(script, options), null);
        assert.deepEqual(logs, [
            'BareScript: Include "test.bare" static analysis... 2 warnings:',
            'BareScript: test.bare:1: Unused argument "a" of function "test"',
            'BareScript: test.bare:1: Unused argument "b" of function "test"'
        ]);
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, include system lint OK', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'include': {'includes': [{'url': 'test.bare', 'system': true}]}}
        ]
    });
    systemIncludes['test.bare'] = `\
function test():
endfunction
`;
    try {
        const logs = [];
        /* node:coverage ignore next 3 */
        const logFn = (message) => {
            logs.push(message);
        };
        const options = {'globals': {}, logFn, 'debug': true};
        assert.equal(executeScript(script, options), null);
        assert.deepEqual(logs, []);
    } finally {
        delete systemIncludes['test.bare'];
    }
});


test('executeScript, barescriptLintScript', () => {
    const script = barescriptValidateScript({'statements': [], 'scriptName': 'test.bare', 'scriptLines': []});
    assert.deepEqual(barescriptLintScript(script), ['test.bare:1: Empty script']);

    // Call again (the lint globals are already initialized)
    assert.deepEqual(barescriptLintScript(script), ['test.bare:1: Empty script']);
});


test('executeScript, barescriptLintScript globals', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'function': {'name': 'testFn', 'statements': [
                {'return': {'expr': {'function': {'name': 'asyncFn'}}}}
            ]}}
        ]
    });
    /* node:coverage ignore next 3 */
    // simple-lint-disable-next-line require-await
    const asyncFn = async () => true;
    const nonAsyncFn = () => true;
    assert.deepEqual(barescriptLintScript(script, {asyncFn, nonAsyncFn, 'notFn': null}), [
        ':1: Function "testFn" requires async'
    ]);
});


test('executeScript, barescriptParseScript', () => {
    const script = barescriptParseScript('a = 1 + \\\n    2\nfunction foo():\n    return a\nendfunction', 1, 'test.bare');
    assert.deepEqual(script, {
        'statements': [
            {'expr': {
                'name': 'a',
                'expr': {'binary': {'op': '+', 'left': {'number': 1}, 'right': {'number': 2}}},
                'lineNumber': 1,
                'lineCount': 2
            }},
            {'function': {'name': 'foo', 'statements': [{'return': {'lineNumber': 4, 'expr': {'variable': 'a'}}}], 'lineNumber': 3}}
        ],
        'scriptLines': ['a = 1 + \\', '    2', 'function foo():', '    return a', 'endfunction'],
        'scriptName': 'test.bare'
    });

    // Call again (the parser globals are already initialized)
    assert.deepEqual(barescriptParseScript('b = 2'), {
        'statements': [{'expr': {'name': 'b', 'expr': {'number': 2}, 'lineNumber': 1}}],
        'scriptLines': ['b = 2']
    });
});


test('executeScript, barescriptParseScript error', () => {
    assert.throws(
        () => {
            barescriptParseScript('a = ', 1, 'test.bare');
        },
        {
            'name': 'BareScriptParserError',
            'error': 'Syntax error',
            'line': 'a = ',
            'columnNumber': 4,
            'lineNumber': 1,
            'scriptName': 'test.bare',
            'message': 'test.bare:1: Syntax error\na = \n   ^\n'
        }
    );

    // No script name
    assert.throws(
        () => {
            barescriptParseScript('a = ');
        },
        {'name': 'BareScriptParserError', 'message': ':1: Syntax error\na = \n   ^\n'}
    );
});


test('executeScript, barescriptParseScript error long line', () => {
    // Long line, error on the left
    assert.throws(
        () => {
            barescriptParseScript(`a = * ${'x'.repeat(130)}`, 1, 'test.bare');
        },
        {'name': 'BareScriptParserError', 'error': 'Syntax error', 'columnNumber': 5}
    );

    // Long line, error on the right
    assert.throws(
        () => {
            barescriptParseScript(`a = 1 + ${'b * '.repeat(60)}`, 1, 'test.bare');
        },
        {'name': 'BareScriptParserError', 'error': 'Syntax error', 'columnNumber': 248}
    );

    // Long line, error in the middle
    assert.throws(
        () => {
            barescriptParseScript(`a = foo(${'1, '.repeat(45)}* ${'1, '.repeat(45)}2)`, 1, 'test.bare');
        },
        {'name': 'BareScriptParserError', 'error': 'Syntax error', 'columnNumber': 143}
    );
});


test('executeScript, barescriptParseExpression', () => {
    assert.deepEqual(barescriptParseExpression('1 + 2 * 3'), {
        'binary': {'op': '+', 'left': {'number': 1}, 'right': {'binary': {'op': '*', 'left': {'number': 2}, 'right': {'number': 3}}}}
    });

    // Array literals
    assert.deepEqual(barescriptParseExpression('[1, 2]', null, null, true), {
        'function': {'name': 'arrayNew', 'args': [{'number': 1}, {'number': 2}]}
    });
});


test('executeScript, barescriptParseExpression error', () => {
    assert.throws(
        () => {
            barescriptParseExpression('foo bar', 3, 'expr.bare');
        },
        {
            'name': 'BareScriptParserError',
            'error': 'Syntax error',
            'line': 'foo bar',
            'columnNumber': 4,
            'lineNumber': 3,
            'scriptName': 'expr.bare',
            'message': 'expr.bare:3: Syntax error\nfoo bar\n   ^\n'
        }
    );

    // No line number
    assert.throws(
        () => {
            barescriptParseExpression('foo bar');
        },
        {'name': 'BareScriptParserError', 'lineNumber': null, 'scriptName': null, 'message': 'Syntax error\nfoo bar\n   ^\n'}
    );
});


test('executeScript, error maxStatements', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'fn',
                    'statements': [
                        {'expr': {'expr': {'variable': 'a'}}},
                        {'expr': {'expr': {'variable': 'b'}}}
                    ]
                }
            },
            {'expr': {'expr': {'function': {'name': 'fn'}}}}
        ]
    });
    assert.throws(
        () => executeScript(script, {'maxStatements': 3}),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Exceeded maximum script statements (3)'
        }
    );
    assert.equal(executeScript(script, {'maxStatements': 4}), null);
    assert.equal(executeScript(script, {'maxStatements': 0}), null);
});


test('executeScript, error maxStatements library error', () => {
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': 'i', 'expr': {'number': 0}}},
            {'label': {'name': 'loop'}},
            {'expr': {'name': 'x', 'expr': {'function': {'name': 'arrayLength', 'args': [{'number': 0}]}}}},
            {'expr': {'name': 'i', 'expr': {'binary': {'op': '+', 'left': {'variable': 'i'}, 'right': {'number': 1}}}}},
            {'jump': {'label': 'loop', 'expr': {'binary': {'op': '<', 'left': {'variable': 'i'}, 'right': {'number': 50}}}}},
            {'return': {'expr': {'variable': 'i'}}}
        ]
    });
    assert.equal(executeScript(script, {'globals': {}}), 50);
    assert.throws(
        () => executeScript(script, {'globals': {}, 'maxStatements': 100}),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Exceeded maximum script statements (100)'
        }
    );
});


test('evaluateExpression', () => {
    const expr = barescriptValidateExpression({
        'binary': {
            'op': '+',
            'left': {'number': 7},
            'right': {
                'binary': {
                    'op': '*',
                    'left': {'number': 3},
                    'right': {
                        'function': {
                            'name': 'testNumber'
                        }
                    }
                }
            }
        }
    });
    const options = {'globals': {testNumber}};
    assert.equal(evaluateExpression(expr, options), 13);
});


test('evaluateExpression, no globals', () => {
    const expr = barescriptValidateExpression({'string': 'abc'});
    const options = {};
    assert.equal(evaluateExpression(expr, options), 'abc');
});


test('evaluateExpression, string', () => {
    const expr = barescriptValidateExpression({'string': 'abc'});
    assert.equal(evaluateExpression(expr), 'abc');
});


test('evaluateExpression, variable', () => {
    const expr = barescriptValidateExpression({'variable': 'varName'});
    const options = {'globals': {'varName': 4}};
    assert.equal(evaluateExpression(expr, options), 4);
});


test('evaluateExpression, variable local', () => {
    const expr = barescriptValidateExpression({'variable': 'varName'});
    const locals = {'varName': 4};
    assert.equal(evaluateExpression(expr, null, locals), 4);
    assert.deepEqual(locals, {'varName': 4});
});


test('evaluateExpression, variable null local non-null global', () => {
    const expr = barescriptValidateExpression({'variable': 'varName'});
    const options = {'globals': {'varName': 4}};
    const locals = {'varName': null};
    assert.equal(evaluateExpression(expr, options, locals), null);
});


test('evaluateExpression, variable unknown', () => {
    const expr = barescriptValidateExpression({'variable': 'varName'});
    assert.equal(evaluateExpression(expr), null);
});


test('evaluateExpression, variable inherited property name', () => {
    // Inherited property names must not resolve as global variables
    const options = {'globals': {}};
    assert.equal(evaluateExpression(barescriptValidateExpression({'variable': '__proto__'}), options), null);
    assert.equal(evaluateExpression(barescriptValidateExpression({'variable': 'constructor'}), options), null);
});


test('evaluateExpression, variable undefined value', () => {
    // A host-provided global whose own-property value is undefined resolves to null
    const options = {'globals': {'varName': undefined}};
    assert.equal(evaluateExpression(barescriptValidateExpression({'variable': 'varName'}), options), null);
});


test('executeScript, variable __proto__', () => {
    // Assigning a "__proto__" variable sets an own global, not the object prototype
    const script = barescriptValidateScript({
        'statements': [
            {'expr': {'name': '__proto__', 'expr': {'function': {'name': 'objectNew', 'args': [{'string': 'x'}, {'number': 99}]}}}},
            {'return': {'expr': {'function': {'name': 'arrayNew', 'args': [
                {'variable': 'x'},
                {'function': {'name': 'systemType', 'args': [{'variable': '__proto__'}]}}
            ]}}}}
        ]
    });
    const options = {};
    assert.deepEqual(executeScript(script, options), [null, 'object']);
    assert.equal(Object.getPrototypeOf(options.globals), Object.prototype);
    assert.deepEqual(Object.getOwnPropertyDescriptor(options.globals, '__proto__').value, {'x': 99});
});


test('executeScript, function local __proto__', () => {
    // A "__proto__" function argument is an own local, not the prototype; an unassigned local
    // (an inherited property name) does not resolve
    const script = barescriptValidateScript({
        'statements': [
            {'function': {
                'name': 'testFn',
                'args': ['__proto__'],
                'statements': [
                    {'return': {'expr': {'function': {'name': 'arrayNew', 'args': [
                        {'variable': '__proto__'},
                        {'function': {'name': 'systemType', 'args': [{'variable': 'constructor'}]}}
                    ]}}}}
                ]
            }},
            {'return': {'expr': {'function': {'name': 'testFn', 'args': [{'number': 5}]}}}}
        ]
    });
    assert.deepEqual(executeScript(script, {}), [5, 'null']);
});


test('evaluateExpression, variable literal null', () => {
    const expr = barescriptValidateExpression({'variable': 'null'});
    assert.equal(evaluateExpression(expr), null);
});


test('evaluateExpression, variable literal true', () => {
    const expr = barescriptValidateExpression({'variable': 'true'});
    assert.equal(evaluateExpression(expr), true);
});


test('evaluateExpression, variable literal false', () => {
    const expr = barescriptValidateExpression({'variable': 'false'});
    assert.equal(evaluateExpression(expr), false);
});


test('evaluateExpression, variable literal binary operands', () => {
    // Keyword literals as binary expression operands
    for (const keyword of ['null', 'false', 'true']) {
        const expr = barescriptValidateExpression({
            'binary': {
                'op': '==',
                'left': {'variable': keyword},
                'right': {'variable': keyword}
            }
        });
        assert.equal(evaluateExpression(expr), true, keyword);
    }
});


test('evaluateExpression, variable null binary operands', () => {
    // Null-valued globals as binary expression operands and function arguments
    const options = {'globals': {'varNull': null, 'myFunc': (args) => args[0]}};
    const exprBinary = barescriptValidateExpression({
        'binary': {
            'op': '==',
            'left': {'variable': 'varNull'},
            'right': {'variable': 'varNull'}
        }
    });
    assert.equal(evaluateExpression(exprBinary, options), true);
    const exprFunction = barescriptValidateExpression({
        'function': {'name': 'myFunc', 'args': [{'variable': 'varNull'}]}
    });
    assert.equal(evaluateExpression(exprFunction, options), null);
});


test('evaluateExpression, function', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'myFunc',
            'args': [{'number': 1}, {'number': 2}]
        }
    });
    const options = {
        'globals': {
            'myFunc': ([val1, val2]) => val1 + val2
        }
    };
    assert.equal(evaluateExpression(expr, options), 3);
});


test('evaluateExpression, function no return', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'myFunc'
        }
    });
    const options = {
        'globals': {
            'myFunc': () => {
                // no return
            }
        }
    };
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, function if', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'if',
            'args': [
                {'variable': 'test'},
                {'function': {'name': 'testValue', 'args': [{'string': 'a'}]}},
                {'function': {'name': 'testValue', 'args': [{'function': {'name': 'testString'}}]}}
            ]
        }
    });
    const testValues = [];
    const options = {
        'globals': {
            testString,
            'test': true,
            'testValue': ([value]) => {
                testValues.push(value);
                return value;
            }
        }
    };
    assert.equal(evaluateExpression(expr, options), 'a');
    assert.deepEqual(testValues, ['a']);
    options.globals.test = false;
    assert.equal(evaluateExpression(expr, options), 'abc');
    assert.deepEqual(testValues, ['a', 'abc']);
});


test('evaluateExpression, function if non-boolean', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'if',
            'args': [
                {'function': {'name': 'arrayNew', 'args': []}},
                {'number': 1},
                {'number': 2}
            ]
        }
    });
    assert.equal(evaluateExpression(expr), 2);
});


test('evaluateExpression, function if no value expression', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'if'
        }
    });
    assert.equal(evaluateExpression(expr), null);
});


test('evaluateExpression, function if no true expression', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'if',
            'args': [
                {'function': {'name': 'testNumber'}}
            ]
        }
    });
    const options = {'globals': {testNumber}};
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, function if no false expression', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'if',
            'args': [
                {'function': {'name': 'testFalse'}},
                {'number': 1}
            ]
        }
    });
    const options = {'globals': {testFalse}};
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, function builtin', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'abs',
            'args': [
                {'function': {'name': 'testNumber'}}
            ]
        }
    });
    const options = {'globals': {testNumber}};
    assert.equal(evaluateExpression(expr, options), 2);
});


test('evaluateExpression, function no-builtins', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'abs',
            'args': [
                {'function': {'name': 'testNumber'}}
            ]
        }
    });
    const options = {'globals': {testNumber}};
    assert.throws(
        () => evaluateExpression(expr, options, null, false),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Undefined function "abs"'
        }
    );
});


test('evaluateExpression, function global', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnName',
            'args': [
                {'function': {'name': 'testNumber'}}
            ]
        }
    });
    const options = {'globals': {testNumber, 'fnName': ([number]) => 2 * number}};
    assert.equal(evaluateExpression(expr, options), 4);
});


test('evaluateExpression, function local', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnLocal',
            'args': [
                {'function': {'name': 'testNumber'}}
            ]
        }
    });
    const options = {'globals': {testNumber}};
    const locals = {'fnLocal': ([number]) => 2 * number};
    assert.equal(evaluateExpression(expr, options, locals), 4);
});


test('evaluateExpression, function local null', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnLocal',
            'args': [
                {'function': {'name': 'testString'}}
            ]
        }
    });
    const options = {'globals': {testString, 'fnLocal': 'abc'}};
    const locals = {'fnLocal': null};
    assert.throws(
        () => evaluateExpression(expr, options, locals),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Undefined function "fnLocal"'
        }
    );
});


test('evaluateExpression, function non-function', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnLocal',
            'args': [
                {'function': {'name': 'testString'}}
            ]
        }
    });
    const options = {'globals': {testString, 'fnLocal': 'abc'}};
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, function non-function logFn', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnLocal',
            'args': [
                {'function': {'name': 'testString'}}
            ]
        }
    });
    const logs = [];
    const logFn = (message) => {
        logs.push(message);
    };
    const options = {'globals': {testString, 'fnLocal': 'abc'}, logFn, 'debug': true};
    assert.equal(evaluateExpression(expr, options), null);
    assert.deepEqual(logs, ['BareScript: Function "fnLocal" failed with error: funcValue is not a function']);
});


test('evaluateExpression, function inherited property name', () => {
    // Inherited property names must not resolve as callable global functions
    const expr = barescriptValidateExpression({'function': {'name': 'constructor'}});
    const options = {'globals': {}};
    assert.throws(
        () => evaluateExpression(expr, options),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Undefined function "constructor"'
        }
    );
});


test('evaluateExpression, function unknown', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnUnknown',
            'args': [
                {'function': {'name': 'testString'}}
            ]
        }
    });
    const options = {'globals': {}};
    const locals = {testString};
    assert.throws(
        () => evaluateExpression(expr, options, locals),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Undefined function "fnUnknown"'
        }
    );
});


test('evaluateExpression, function unknown no globals', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnUnknown',
            'args': [
                {'function': {'name': 'testString'}}
            ]
        }
    });
    const locals = {testString};
    assert.throws(
        () => evaluateExpression(expr, null, locals),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Undefined function "fnUnknown"'
        }
    );
});


test('evaluateExpression, script function no globals', () => {
    const script = barescriptValidateScript({
        'statements': [
            {
                'function': {
                    'name': 'fn',
                    'statements': [
                        {'return': {'expr': {'number': 5}}}
                    ]
                }
            }
        ]
    });
    const globals = {};
    executeScript(script, {'globals': globals});
    const expr = barescriptValidateExpression({'function': {'name': 'fn', 'args': []}});

    // Options with globals - the script function call succeeds
    assert.equal(evaluateExpression(expr, {'globals': globals}), 5);

    // No options - the script function call fails internally and evaluates to null
    assert.equal(evaluateExpression(expr, null, {'fn': globals.fn}), null);

    // Options without globals - same
    assert.equal(evaluateExpression(expr, {}, {'fn': globals.fn}), null);
});


test('evaluateExpression, function async', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'fnAsync'
        }
    });

    /* node:coverage ignore next 2 */
    // simple-lint-disable-next-line require-await
    const options = {'globals': {'fnAsync': async () => null}};
    assert.throws(
        () => evaluateExpression(expr, options),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Async function "fnAsync" called within non-async scope'
        }
    );
});


test('evaluateExpression, function runtime error', () => {
    const expr = barescriptValidateExpression({
        'function': {
            'name': 'test'
        }
    });
    const options = {
        'globals': {
            'test': () => {
                throw new BareScriptRuntimeError(null, null, 'Test error');
            }
        }
    };
    assert.throws(
        () => evaluateExpression(expr, options),
        {
            'name': 'BareScriptRuntimeError',
            'message': 'Test error'
        }
    );
});


test('evaluateExpression, binary logical and', () => {
    const expr = barescriptValidateExpression({
        'binary': {
            'op': '&&',
            'left': {'variable': 'leftValue'},
            'right': {'function': {'name': 'testValue', 'args': [{'function': {'name': 'testString'}}]}}
        }
    });
    const testValues = [];
    const options = {
        'globals': {
            testString,
            'testValue': ([value]) => {
                testValues.push(value);
                return value;
            }
        }
    };
    assert.equal(evaluateExpression(expr, options), null);
    assert.deepEqual(testValues, []);
    options.globals.leftValue = true;
    assert.equal(evaluateExpression(expr, options), 'abc');
    assert.deepEqual(testValues, ['abc']);
});


test('evaluateExpression, binary logical or', () => {
    const expr = barescriptValidateExpression({
        'binary': {
            'op': '||',
            'left': {'variable': 'leftValue'},
            'right': {'function': {'name': 'testValue', 'args': [{'function': {'name': 'testString'}}]}}
        }
    });
    const testValues = [];
    const options = {
        'globals': {
            testString,
            'leftValue': true,
            'testValue': ([value]) => {
                testValues.push(value);
                return value;
            }
        }
    };
    assert.equal(evaluateExpression(expr, options), true);
    assert.deepEqual(testValues, []);
    options.globals.leftValue = false;
    assert.equal(evaluateExpression(expr, options), 'abc');
    assert.deepEqual(testValues, ['abc']);
});


test('evaluateExpression, binary addition', () => {
    const options = {'globals': {testDate, testNumber, testString}};

    // number + number
    let expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 12);

    // string + string
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'string': 'foo'}, 'right': {'function': {'name': 'testString'}}}});
    assert.equal(evaluateExpression(expr, options), 'fooabc');

    // string + <non-string>
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'string': 'foo'}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 'foo2');

    // <non-string> + string
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'function': {'name': 'testNumber'}}, 'right': {'string': 'foo'}}});
    assert.equal(evaluateExpression(expr, options), '2foo');

    // datetime + number
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'function': {'name': 'testDate'}}, 'right': {'number': 86400000}}});
    assert.deepEqual(evaluateExpression(expr, options), new Date(2024, 1, 7));

    // number + datetime
    expr = barescriptValidateExpression({'binary': {
        'op': '+',
        'left': {'number': -86400000},
        'right': {'function': {'name': 'testDate'}}
    }});
    assert.deepEqual(evaluateExpression(expr, options), new Date(2024, 1, 5));

    // Invalid - bool + number
    expr = barescriptValidateExpression({'binary': {
        'op': '+',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number + bool
    expr = barescriptValidateExpression({'binary': {
        'op': '+',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - datetime + bool
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'function': {'name': 'testDate'}}, 'right': {'variable': 'true'}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - bool + datetime
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'variable': 'true'}, 'right': {'function': {'name': 'testDate'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '+',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary subtraction', () => {
    const options = {'globals': {'dt2': new Date(2024, 1, 7), testDate, testNumber}};

    // number - number
    let expr = barescriptValidateExpression({'binary': {'op': '-', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 8);

    // datetime - datetime
    expr = barescriptValidateExpression({'binary': {'op': '-', 'left': {'variable': 'dt2'}, 'right': {'function': {'name': 'testDate'}}}});
    assert.equal(evaluateExpression(expr, options), 86400000);

    // Invalid - bool - number
    expr = barescriptValidateExpression({'binary': {
        'op': '-',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number - bool
    expr = barescriptValidateExpression({'binary': {
        'op': '-',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '-',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary multiplication', () => {
    const options = {'globals': {testNumber}};

    // number * number
    let expr = barescriptValidateExpression({'binary': {'op': '*', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 20);

    // Invalid - bool * number
    expr = barescriptValidateExpression({'binary': {
        'op': '*',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number * bool
    expr = barescriptValidateExpression({'binary': {
        'op': '*',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '*',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary division', () => {
    const options = {'globals': {testNumber}};

    // number / number
    let expr = barescriptValidateExpression({'binary': {'op': '/', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 5);

    // Invalid - bool / number
    expr = barescriptValidateExpression({'binary': {
        'op': '/',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number / bool
    expr = barescriptValidateExpression({'binary': {
        'op': '/',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '/',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary equality', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '==',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), false);
});


test('evaluateExpression, binary inequality', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '!=',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), true);
});


test('evaluateExpression, binary less-than-or-equal-to', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '<=',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), false);
});


test('evaluateExpression, binary less-than', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '<',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), false);
});


test('evaluateExpression, binary greater-than-or-equal-to', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '>=',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), true);
});


test('evaluateExpression, binary greater-than', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'binary': {
        'op': '>',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), true);
});


test('evaluateExpression, binary comparison non-number', () => {
    // String compare exercises the valueCompare fallthrough for all comparison operators
    let expr = barescriptValidateExpression({'binary': {'op': '==', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), false);
    expr = barescriptValidateExpression({'binary': {'op': '!=', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), true);
    expr = barescriptValidateExpression({'binary': {'op': '<=', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), true);
    expr = barescriptValidateExpression({'binary': {'op': '<', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), true);
    expr = barescriptValidateExpression({'binary': {'op': '>=', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), false);
    expr = barescriptValidateExpression({'binary': {'op': '>', 'left': {'string': 'a'}, 'right': {'string': 'b'}}});
    assert.equal(evaluateExpression(expr), false);
});


test('evaluateExpression, binary modulus', () => {
    const options = {'globals': {testNumber}};

    // number % number
    let expr = barescriptValidateExpression({'binary': {'op': '%', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 0);

    // The remainder has the dividend's sign (a negative dividend's zero remainder is JavaScript's negative zero)
    for (const [left, right, expected] of [[7, 512, 7], [-7, 512, -7], [7, -512, 7], [-7, -512, -7], [-7.5, 2, -1.5], [-4, 2, -0]]) {
        expr = barescriptValidateExpression({'binary': {'op': '%', 'left': {'number': left}, 'right': {'number': right}}});
        assert.equal(evaluateExpression(expr, options), expected, `${left} % ${right}`);
    }

    // Invalid - bool % number
    expr = barescriptValidateExpression({'binary': {
        'op': '%',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number % bool
    expr = barescriptValidateExpression({'binary': {
        'op': '%',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '%',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary exponentiation', () => {
    const options = {'globals': {testNumber}};

    // number ** number
    let expr = barescriptValidateExpression({'binary': {
        'op': '**',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), 100);

    // Invalid - bool ** number
    expr = barescriptValidateExpression({'binary': {
        'op': '**',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - number ** bool
    expr = barescriptValidateExpression({'binary': {
        'op': '**',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '**',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('executeScript, function library error message', () => {
    // Library function error messages must match the reference implementation exactly
    const script = barescriptValidateScript({
        'statements': [
            {'return': {'expr': {'function': {'name': 'stringFromCharCode', 'args': [
                {'binary': {'op': '*', 'left': {'number': 1e308}, 'right': {'number': 10}}}
            ]}}}}
        ]
    });
    const logs = [];
    const options = {'debug': true, 'logFn': (message) => logs.push(message)};
    assert.equal(executeScript(script, options), null);
    assert.deepEqual(logs, [
        'BareScript: Function "stringFromCharCode" failed with error: Invalid "charCodes" argument value, null'
    ]);
});


test('evaluateExpression, binary non-finite result', () => {
    // Non-finite arithmetic results are invalid operation values
    for (const [binOp, left, right] of [
        ['/', 1, 0],
        ['/', 0, 0],
        ['%', 5, 0],
        ['**', 10, 1000],
        ['**', 10.5, 1000.5],
        ['**', -8, 0.5],
        ['**', 0, -1],
        ['*', 1e308, 10],
        ['+', 1e308, 1e308],
        ['-', -1e308, 1e308]
    ]) {
        const expr = barescriptValidateExpression({'binary': {'op': binOp, 'left': {'number': left}, 'right': {'number': right}}});
        assert.equal(evaluateExpression(expr), null, `${left} ${binOp} ${right}`);
    }

    // Datetime addition overflow
    const options = {'globals': {'testDatetime': new Date(2024, 0, 1)}};
    let expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'variable': 'testDatetime'}, 'right': {'number': 1e308}}});
    assert.equal(evaluateExpression(expr, options), null);
    expr = barescriptValidateExpression({'binary': {'op': '+', 'left': {'number': 1e308}, 'right': {'variable': 'testDatetime'}}});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary bitwise and', () => {
    const options = {'globals': {'testNumber': testNumber}};

    // number & number
    let expr = barescriptValidateExpression({'binary': {'op': '&', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 2);

    // Left float
    expr = barescriptValidateExpression({'binary': {'op': '&', 'left': {'number': 10.}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 2);

    // Right float
    expr = barescriptValidateExpression({'binary': {'op': '&', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 6.}}});
    assert.equal(evaluateExpression(expr, options), 2);

    // Invalid - left non-integer
    expr = barescriptValidateExpression({'binary': {'op': '&', 'left': {'number': 10.5}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right non-integer
    expr = barescriptValidateExpression({'binary': {'op': '&', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - left bool
    expr = barescriptValidateExpression({'binary': {
        'op': '&',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right bool
    expr = barescriptValidateExpression({'binary': {
        'op': '&',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '&',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary bitwise or', () => {
    const options = {'globals': {'testNumber': testNumber}};

    // number | number
    let expr = barescriptValidateExpression({'binary': {'op': '|', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 10);

    // Left float
    expr = barescriptValidateExpression({'binary': {'op': '|', 'left': {'number': 10.}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 10);

    // Right float
    expr = barescriptValidateExpression({'binary': {'op': '|', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 6.}}});
    assert.equal(evaluateExpression(expr, options), 6);

    // Invalid - left non-integer
    expr = barescriptValidateExpression({'binary': {'op': '|', 'left': {'number': 10.5}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right non-integer
    expr = barescriptValidateExpression({'binary': {'op': '|', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - left bool
    expr = barescriptValidateExpression({'binary': {
        'op': '|',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right bool
    expr = barescriptValidateExpression({'binary': {
        'op': '|',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '|',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary bitwise xor', () => {
    const options = {'globals': {'testNumber': testNumber}};

    // number ^ number
    let expr = barescriptValidateExpression({'binary': {'op': '^', 'left': {'number': 10}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 8);

    // Left float
    expr = barescriptValidateExpression({'binary': {'op': '^', 'left': {'number': 10.}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 8);

    // Right float
    expr = barescriptValidateExpression({'binary': {'op': '^', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 6.}}});
    assert.equal(evaluateExpression(expr, options), 4);

    // Invalid - left non-integer
    expr = barescriptValidateExpression({'binary': {'op': '^', 'left': {'number': 10.5}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right non-integer
    expr = barescriptValidateExpression({'binary': {'op': '^', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - left bool
    expr = barescriptValidateExpression({'binary': {
        'op': '^',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right bool
    expr = barescriptValidateExpression({'binary': {
        'op': '^',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '^',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary left shift', () => {
    const options = {'globals': {'testNumber': testNumber}};

    // number << number
    let expr = barescriptValidateExpression({'binary': {
        'op': '<<',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), 40);

    // Left float
    expr = barescriptValidateExpression({'binary': {'op': '<<', 'left': {'number': 10.}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 40);

    // Right float
    expr = barescriptValidateExpression({'binary': {'op': '<<', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.}}});
    assert.equal(evaluateExpression(expr, options), 8);

    // Invalid - left non-integer
    expr = barescriptValidateExpression({'binary': {'op': '<<', 'left': {'number': 10.5}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right non-integer
    expr = barescriptValidateExpression({'binary': {'op': '<<', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - left bool
    expr = barescriptValidateExpression({'binary': {
        'op': '<<',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right bool
    expr = barescriptValidateExpression({'binary': {
        'op': '<<',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '<<',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, binary right shift', () => {
    const options = {'globals': {'testNumber': testNumber}};

    // number >> number
    let expr = barescriptValidateExpression({'binary': {
        'op': '>>',
        'left': {'number': 10},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), 2);

    // Left float
    expr = barescriptValidateExpression({'binary': {'op': '>>', 'left': {'number': 10.}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), 2);

    // Right float
    expr = barescriptValidateExpression({'binary': {'op': '>>', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 1.}}});
    assert.equal(evaluateExpression(expr, options), 1);

    // Invalid - left non-integer
    expr = barescriptValidateExpression({'binary': {'op': '>>', 'left': {'number': 10.5}, 'right': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right non-integer
    expr = barescriptValidateExpression({'binary': {'op': '>>', 'left': {'function': {'name': 'testNumber'}}, 'right': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - left bool
    expr = barescriptValidateExpression({'binary': {
        'op': '>>',
        'left': {'variable': 'true'},
        'right': {'function': {'name': 'testNumber'}}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - right bool
    expr = barescriptValidateExpression({'binary': {
        'op': '>>',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'true'}
    }});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'binary': {
        'op': '>>',
        'left': {'function': {'name': 'testNumber'}},
        'right': {'variable': 'null'}
    }});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, unary not', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({'unary': {'op': '!', 'expr': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), false);
});


test('evaluateExpression, unary negate', () => {
    const options = {'globals': {testNumber, testString}};

    // - number
    let expr = barescriptValidateExpression({'unary': {'op': '-', 'expr': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), -2);

    // Invalid
    expr = barescriptValidateExpression({'unary': {'op': '-', 'expr': {'function': {'name': 'testString'}}}});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, unary bitwise not', () => {
    const options = {'globals': {'testNumber': testNumber, 'testString': testString}};

    // ~ number
    let expr = barescriptValidateExpression({'unary': {'op': '~', 'expr': {'function': {'name': 'testNumber'}}}});
    assert.equal(evaluateExpression(expr, options), -3);

    // Float
    expr = barescriptValidateExpression({'unary': {'op': '~', 'expr': {'number': 2.}}});
    assert.equal(evaluateExpression(expr, options), -3);

    // Invalid - non-integer
    expr = barescriptValidateExpression({'unary': {'op': '~', 'expr': {'number': 2.5}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid - bool
    expr = barescriptValidateExpression({'unary': {'op': '~', 'expr': {'variable': 'true'}}});
    assert.equal(evaluateExpression(expr, options), null);

    // Invalid
    expr = barescriptValidateExpression({'unary': {'op': '~', 'expr': {'variable': 'null'}}});
    assert.equal(evaluateExpression(expr, options), null);
});


test('evaluateExpression, group', () => {
    const options = {'globals': {testNumber}};
    const expr = barescriptValidateExpression({
        'group': {
            'binary': {
                'op': '*',
                'left': {'function': {'name': 'testNumber'}},
                'right': {
                    'group': {
                        'binary': {
                            'op': '+',
                            'left': {'number': 3},
                            'right': {'number': 5}
                        }
                    }
                }
            }
        }
    });
    assert.equal(evaluateExpression(expr, options), 16);
});


//
// Library intrinsic fast-path tests
//


function intrFn(name, ...args) {
    return {'function': {'name': name, 'args': args}};
}

function intrNum(value) {
    return {'number': value};
}

function intrStr(value) {
    return {'string': value};
}

function intrArr(...values) {
    return {'function': {'name': 'arrayNew', 'args': values.map(intrNum)}};
}

function intrCall(name, args, options = {}) {
    const script = barescriptValidateScript({'statements': [{'return': {'expr': {'function': {'name': name, 'args': args}}}}]});
    return executeScript(script, options);
}


test('executeScript, intrinsic arrayGet', () => {
    assert.equal(intrCall('arrayGet', [intrArr(10, 20, 30), intrNum(1)]), 20);
    assert.equal(intrCall('arrayGet', []), null); // array missing
    assert.equal(intrCall('arrayGet', [intrNum(5), intrNum(0)]), null); // array not an array
    assert.equal(intrCall('arrayGet', [intrArr(1)]), null); // index missing
    assert.equal(intrCall('arrayGet', [intrArr(1, 2, 3), intrStr('x')]), null); // index not a number
    assert.equal(intrCall('arrayGet', [intrArr(1, 2, 3), intrNum(1.5)]), null); // index not an integer
    assert.equal(intrCall('arrayGet', [intrArr(1, 2, 3), intrNum(-1)]), null); // index negative
    assert.equal(intrCall('arrayGet', [intrArr(1, 2, 3), intrNum(0), intrNum(9)]), null); // too many arguments
    assert.equal(intrCall('arrayGet', [intrArr(1, 2, 3), intrNum(9)]), null); // index out of bounds
});


test('executeScript, intrinsic arrayLength', () => {
    assert.equal(intrCall('arrayLength', [intrArr(1, 2, 3)]), 3);
    assert.equal(intrCall('arrayLength', []), 0); // array missing
    assert.equal(intrCall('arrayLength', [intrNum(5)]), 0); // array not an array
    assert.equal(intrCall('arrayLength', [intrArr(1), intrNum(9)]), 0); // too many arguments
});


test('executeScript, intrinsic arrayNew', () => {
    assert.deepEqual(intrCall('arrayNew', [intrNum(1), intrNum(2)]), [1, 2]);
    assert.deepEqual(intrCall('arrayNew', []), []);

    // No arguments at all - the function expression "args" member is absent
    assert.equal(executeScript(barescriptValidateScript({'statements': [{'return': {'expr': {'function': {'name': 'arrayNew'}}}}]})), null);
});


test('executeScript, intrinsic arrayPush', () => {
    assert.deepEqual(intrCall('arrayPush', [intrArr(1), intrNum(2), intrNum(3)]), [1, 2, 3]);
    assert.deepEqual(intrCall('arrayPush', [intrArr(5)]), [5]);
    assert.equal(intrCall('arrayPush', []), null); // array missing
    assert.equal(intrCall('arrayPush', [intrNum(5), intrNum(1)]), null); // array not an array
});


test('executeScript, intrinsic arraySet', () => {
    assert.equal(intrCall('arraySet', [intrArr(1, 2), intrNum(1), intrNum(9)]), 9);
    assert.equal(intrCall('arraySet', [intrArr(1, 2), intrNum(1)]), null); // value missing -> set null
    assert.equal(intrCall('arraySet', []), null); // array missing
    assert.equal(intrCall('arraySet', [intrNum(5), intrNum(0), intrNum(9)]), null); // array not an array
    assert.equal(intrCall('arraySet', [intrArr(1)]), null); // index missing
    assert.equal(intrCall('arraySet', [intrArr(1, 2, 3), intrStr('x'), intrNum(9)]), null); // index not a number
    assert.equal(intrCall('arraySet', [intrArr(1, 2, 3), intrNum(1.5), intrNum(9)]), null); // index not an integer
    assert.equal(intrCall('arraySet', [intrArr(1, 2, 3), intrNum(-1), intrNum(9)]), null); // index negative
    assert.equal(intrCall('arraySet', [intrArr(1, 2), intrNum(0), intrNum(9), intrNum(9)]), null); // too many arguments
    assert.equal(intrCall('arraySet', [intrArr(1), intrNum(5), intrNum(9)]), null); // index out of bounds
});


test('executeScript, intrinsic mathSqrt', () => {
    assert.equal(intrCall('mathSqrt', [intrNum(9)]), 3);
    assert.equal(intrCall('mathSqrt', []), null); // x missing
    assert.equal(intrCall('mathSqrt', [intrStr('x')]), null); // x not a number
    assert.equal(intrCall('mathSqrt', [intrNum(-1)]), null); // x negative
    assert.equal(intrCall('mathSqrt', [intrNum(9), intrNum(9)]), null); // too many arguments
});


test('executeScript, intrinsic objectGet', () => {
    const obj = intrFn('objectNew', intrStr('k'), intrStr('v'));
    assert.equal(intrCall('objectGet', [obj, intrStr('k')]), 'v');
    assert.equal(intrCall('objectGet', [obj, intrStr('z')]), null); // missing key -> null default
    assert.equal(intrCall('objectGet', [intrFn('objectNew'), intrStr('z'), intrStr('D')]), 'D'); // explicit default
    const objNull = intrFn('objectNew', intrStr('k'), {'variable': 'null'});
    assert.equal(intrCall('objectGet', [objNull, intrStr('k'), intrStr('D')]), null); // null value -> not the default
    assert.equal(intrCall('objectGet', []), null); // object missing
    assert.equal(intrCall('objectGet', [intrNum(5), intrStr('k')]), null); // object not an object
    assert.equal(intrCall('objectGet', [{'variable': 'null'}, intrStr('k')]), null); // object null
    assert.equal(intrCall('objectGet', [intrArr(), intrStr('k')]), null); // object is an array
    assert.equal(intrCall('objectGet', [intrFn('objectNew')]), null); // key missing
    assert.equal(intrCall('objectGet', [intrFn('objectNew'), intrNum(5)]), null); // key not a string
    assert.equal(intrCall('objectGet', [obj, intrStr('k'), intrNum(9), intrNum(9)]), 9); // too many -> default-value arg
});


test('executeScript, intrinsic objectHas', () => {
    const obj = intrFn('objectNew', intrStr('k'), intrStr('v'));
    assert.equal(intrCall('objectHas', [obj, intrStr('k')]), true);
    assert.equal(intrCall('objectHas', [obj, intrStr('z')]), false);
    const objNull = intrFn('objectNew', intrStr('k'), {'variable': 'null'});
    assert.equal(intrCall('objectHas', [objNull, intrStr('k')]), true); // null value -> key exists
    assert.equal(intrCall('objectHas', []), false); // object missing
    assert.equal(intrCall('objectHas', [intrNum(5), intrStr('k')]), false); // object not an object
    assert.equal(intrCall('objectHas', [{'variable': 'null'}, intrStr('k')]), false); // object null
    assert.equal(intrCall('objectHas', [intrArr(), intrStr('k')]), false); // object is an array
    assert.equal(intrCall('objectHas', [obj]), false); // key missing
    assert.equal(intrCall('objectHas', [obj, intrNum(5)]), false); // key not a string
    assert.equal(intrCall('objectHas', [obj, intrStr('k'), intrNum(9)]), false); // too many arguments
});


test('executeScript, intrinsic objectKeys', () => {
    const obj = intrFn('objectNew', intrStr('k'), intrStr('v'));
    assert.deepEqual(intrCall('objectKeys', [obj]), ['k']);
    assert.equal(intrCall('objectKeys', []), null); // object missing
    assert.equal(intrCall('objectKeys', [intrNum(5)]), null); // object not an object
    assert.equal(intrCall('objectKeys', [{'variable': 'null'}]), null); // object null
    assert.equal(intrCall('objectKeys', [intrArr()]), null); // object is an array
    assert.equal(intrCall('objectKeys', [obj, intrNum(9)]), null); // too many arguments
});


test('executeScript, intrinsic objectSet', () => {
    assert.equal(intrCall('objectSet', [intrFn('objectNew'), intrStr('k'), intrNum(5)]), 5);
    assert.equal(intrCall('objectSet', [intrFn('objectNew'), intrStr('k')]), null); // value missing -> set null
    assert.equal(intrCall('objectSet', []), null); // object missing
    assert.equal(intrCall('objectSet', [intrNum(5), intrStr('k'), intrNum(1)]), null); // object not an object
    assert.equal(intrCall('objectSet', [{'variable': 'null'}, intrStr('k'), intrNum(1)]), null); // object null
    assert.equal(intrCall('objectSet', [intrArr(), intrStr('k'), intrNum(1)]), null); // object is an array
    assert.equal(intrCall('objectSet', [intrFn('objectNew')]), null); // key missing
    assert.equal(intrCall('objectSet', [intrFn('objectNew'), intrNum(5), intrNum(1)]), null); // key not a string
    assert.equal(intrCall('objectSet', [intrFn('objectNew'), intrStr('k'), intrNum(1), intrNum(9)]), null); // too many arguments
});


test('executeScript, intrinsic stringLength', () => {
    assert.equal(intrCall('stringLength', [intrStr('abc')]), 3);
    assert.equal(intrCall('stringLength', []), 0); // string missing
    assert.equal(intrCall('stringLength', [intrNum(5)]), 0); // string not a string
    assert.equal(intrCall('stringLength', [intrStr('a'), intrStr('b')]), 0); // too many arguments
});


test('executeScript, intrinsic systemType', () => {
    assert.equal(intrCall('systemType', [intrStr('abc')]), 'string');
    assert.equal(intrCall('systemType', [intrArr(1)]), 'array');
    assert.equal(intrCall('systemType', []), 'null'); // value missing
    assert.equal(intrCall('systemType', [intrStr('a'), intrStr('b')]), 'string'); // extra arguments are ignored
});


test('executeScript, intrinsic debug logging', () => {
    const logs = [];
    const options = {'logFn': (message) => logs.push(message), 'debug': true};
    assert.equal(intrCall('arrayGet', [intrStr('x'), intrNum(0)], options), null);
    assert.equal(intrCall('arrayGet', [intrArr(1), intrNum(0), intrNum(9)], options), null);
    assert.equal(intrCall('objectSet', [intrFn('objectNew'), intrNum(5), intrNum(1)], options), null);
    assert.deepEqual(logs, [
        'BareScript: Function "arrayGet" failed with error: Invalid "array" argument value, "x"',
        'BareScript: Function "arrayGet" failed with error: Too many arguments (3)',
        'BareScript: Function "objectSet" failed with error: Invalid "key" argument value, 5'
    ]);
});


test('executeScript, intrinsic aliased name', () => {
    // Aliasing an intrinsic to another name: funcValue is in the intrinsic set but the call name
    // matches no inlined branch, so it falls through to the normal call path.
    const script = barescriptValidateScript({'statements': [
        {'expr': {'name': 'myGet', 'expr': {'variable': 'arrayGet'}}},
        {'return': {'expr': intrFn('myGet', intrArr(1, 2, 3), intrNum(1))}}
    ]});
    assert.equal(executeScript(script), 2);
});


test('executeScript, intrinsic aliased intrinsic name', () => {
    // Aliasing an intrinsic to another intrinsic's name calls the aliased function
    const script = barescriptValidateScript({'statements': [
        {'expr': {'expr': intrFn('systemGlobalSet', intrStr('arrayGet'), {'variable': 'arrayLength'})}},
        {'return': {'expr': intrFn('arrayGet', intrArr(5, 6, 7))}}
    ]});
    assert.equal(executeScript(script), 3);
});


test('executeScript, intrinsic systemGlobalGet', () => {
    // systemGlobalGet returns the genuine library function; calling it indirectly falls through to
    // the real function (with full argument validation).
    const script = barescriptValidateScript({'statements': [
        {'expr': {'name': 'getObj', 'expr': intrFn('systemGlobalGet', intrStr('objectGet'))}},
        {'return': {'expr': intrFn('getObj', intrFn('objectNew', intrStr('k'), intrStr('v')), intrStr('k'))}}
    ]});
    assert.equal(executeScript(script), 'v');
});


test('executeScript, intrinsic override', () => {
    // A user/global override resolves to a different function object (not in the intrinsic set), so
    // the override runs instead of the inlined fast path; without it the intrinsic runs.
    const expr = intrFn('objectGet', intrFn('objectNew', intrStr('k'), intrStr('v')), intrStr('k'));
    const script = barescriptValidateScript({'statements': [{'return': {'expr': expr}}]});
    assert.equal(executeScript(script, {'globals': {'objectGet': () => 'override'}}), 'override');
    assert.equal(executeScript(script), 'v');
});


//
// Helper functions to get test values of specific types
//


function testDate() {
    return new Date(2024, 1, 6);
}


function testFalse() {
    return false;
}


function testNumber() {
    return 2;
}


function testString() {
    return 'abc';
}
