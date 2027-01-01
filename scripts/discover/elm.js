(function(scope){
'use strict';

function F(arity, fun, wrapper) {
  wrapper.a = arity;
  wrapper.f = fun;
  return wrapper;
}

function F2(fun) {
  return F(2, fun, function(a) { return function(b) { return fun(a,b); }; })
}
function F3(fun) {
  return F(3, fun, function(a) {
    return function(b) { return function(c) { return fun(a, b, c); }; };
  });
}
function F4(fun) {
  return F(4, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return fun(a, b, c, d); }; }; };
  });
}
function F5(fun) {
  return F(5, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return fun(a, b, c, d, e); }; }; }; };
  });
}
function F6(fun) {
  return F(6, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return fun(a, b, c, d, e, f); }; }; }; }; };
  });
}
function F7(fun) {
  return F(7, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return fun(a, b, c, d, e, f, g); }; }; }; }; }; };
  });
}
function F8(fun) {
  return F(8, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) {
    return fun(a, b, c, d, e, f, g, h); }; }; }; }; }; }; };
  });
}
function F9(fun) {
  return F(9, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) { return function(i) {
    return fun(a, b, c, d, e, f, g, h, i); }; }; }; }; }; }; }; };
  });
}

function A2(fun, a, b) {
  return fun.a === 2 ? fun.f(a, b) : fun(a)(b);
}
function A3(fun, a, b, c) {
  return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c);
}
function A4(fun, a, b, c, d) {
  return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d);
}
function A5(fun, a, b, c, d, e) {
  return fun.a === 5 ? fun.f(a, b, c, d, e) : fun(a)(b)(c)(d)(e);
}
function A6(fun, a, b, c, d, e, f) {
  return fun.a === 6 ? fun.f(a, b, c, d, e, f) : fun(a)(b)(c)(d)(e)(f);
}
function A7(fun, a, b, c, d, e, f, g) {
  return fun.a === 7 ? fun.f(a, b, c, d, e, f, g) : fun(a)(b)(c)(d)(e)(f)(g);
}
function A8(fun, a, b, c, d, e, f, g, h) {
  return fun.a === 8 ? fun.f(a, b, c, d, e, f, g, h) : fun(a)(b)(c)(d)(e)(f)(g)(h);
}
function A9(fun, a, b, c, d, e, f, g, h, i) {
  return fun.a === 9 ? fun.f(a, b, c, d, e, f, g, h, i) : fun(a)(b)(c)(d)(e)(f)(g)(h)(i);
}




var _JsArray_empty = [];

function _JsArray_singleton(value)
{
    return [value];
}

function _JsArray_length(array)
{
    return array.length;
}

var _JsArray_initialize = F3(function(size, offset, func)
{
    var result = new Array(size);

    for (var i = 0; i < size; i++)
    {
        result[i] = func(offset + i);
    }

    return result;
});

var _JsArray_initializeFromList = F2(function (max, ls)
{
    var result = new Array(max);

    for (var i = 0; i < max && ls.b; i++)
    {
        result[i] = ls.a;
        ls = ls.b;
    }

    result.length = i;
    return _Utils_Tuple2(result, ls);
});

var _JsArray_unsafeGet = F2(function(index, array)
{
    return array[index];
});

var _JsArray_unsafeSet = F3(function(index, value, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[index] = value;
    return result;
});

var _JsArray_push = F2(function(value, array)
{
    var length = array.length;
    var result = new Array(length + 1);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[length] = value;
    return result;
});

var _JsArray_foldl = F3(function(func, acc, array)
{
    var length = array.length;

    for (var i = 0; i < length; i++)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_foldr = F3(function(func, acc, array)
{
    for (var i = array.length - 1; i >= 0; i--)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_map = F2(function(func, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = func(array[i]);
    }

    return result;
});

var _JsArray_indexedMap = F3(function(func, offset, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = A2(func, offset + i, array[i]);
    }

    return result;
});

var _JsArray_slice = F3(function(from, to, array)
{
    return array.slice(from, to);
});

var _JsArray_appendN = F3(function(n, dest, source)
{
    var destLen = dest.length;
    var itemsToCopy = n - destLen;

    if (itemsToCopy > source.length)
    {
        itemsToCopy = source.length;
    }

    var size = destLen + itemsToCopy;
    var result = new Array(size);

    for (var i = 0; i < destLen; i++)
    {
        result[i] = dest[i];
    }

    for (var i = 0; i < itemsToCopy; i++)
    {
        result[i + destLen] = source[i];
    }

    return result;
});



// LOG

var _Debug_log = F2(function(tag, value)
{
	return value;
});

var _Debug_log_UNUSED = F2(function(tag, value)
{
	console.log(tag + ': ' + _Debug_toString(value));
	return value;
});


// TODOS

function _Debug_todo(moduleName, region)
{
	return function(message) {
		_Debug_crash(8, moduleName, region, message);
	};
}

function _Debug_todoCase(moduleName, region, value)
{
	return function(message) {
		_Debug_crash(9, moduleName, region, value, message);
	};
}


// TO STRING

function _Debug_toString(value)
{
	return '<internals>';
}

function _Debug_toString_UNUSED(value)
{
	return _Debug_toAnsiString(false, value);
}

function _Debug_toAnsiString(ansi, value)
{
	if (typeof value === 'function')
	{
		return _Debug_internalColor(ansi, '<function>');
	}

	if (typeof value === 'boolean')
	{
		return _Debug_ctorColor(ansi, value ? 'True' : 'False');
	}

	if (typeof value === 'number')
	{
		return _Debug_numberColor(ansi, value + '');
	}

	if (value instanceof String)
	{
		return _Debug_charColor(ansi, "'" + _Debug_addSlashes(value, true) + "'");
	}

	if (typeof value === 'string')
	{
		return _Debug_stringColor(ansi, '"' + _Debug_addSlashes(value, false) + '"');
	}

	if (typeof value === 'object' && '$' in value)
	{
		var tag = value.$;

		if (typeof tag === 'number')
		{
			return _Debug_internalColor(ansi, '<internals>');
		}

		if (tag[0] === '#')
		{
			var output = [];
			for (var k in value)
			{
				if (k === '$') continue;
				output.push(_Debug_toAnsiString(ansi, value[k]));
			}
			return '(' + output.join(',') + ')';
		}

		if (tag === 'Set_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Set')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Set$toList(value));
		}

		if (tag === 'RBNode_elm_builtin' || tag === 'RBEmpty_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Dict')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Dict$toList(value));
		}

		if (tag === 'Array_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Array')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Array$toList(value));
		}

		if (tag === '::' || tag === '[]')
		{
			var output = '[';

			value.b && (output += _Debug_toAnsiString(ansi, value.a), value = value.b)

			for (; value.b; value = value.b) // WHILE_CONS
			{
				output += ',' + _Debug_toAnsiString(ansi, value.a);
			}
			return output + ']';
		}

		var output = '';
		for (var i in value)
		{
			if (i === '$') continue;
			var str = _Debug_toAnsiString(ansi, value[i]);
			var c0 = str[0];
			var parenless = c0 === '{' || c0 === '(' || c0 === '[' || c0 === '<' || c0 === '"' || str.indexOf(' ') < 0;
			output += ' ' + (parenless ? str : '(' + str + ')');
		}
		return _Debug_ctorColor(ansi, tag) + output;
	}

	if (typeof DataView === 'function' && value instanceof DataView)
	{
		return _Debug_stringColor(ansi, '<' + value.byteLength + ' bytes>');
	}

	if (typeof File !== 'undefined' && value instanceof File)
	{
		return _Debug_internalColor(ansi, '<' + value.name + '>');
	}

	if (typeof value === 'object')
	{
		var output = [];
		for (var key in value)
		{
			var field = key[0] === '_' ? key.slice(1) : key;
			output.push(_Debug_fadeColor(ansi, field) + ' = ' + _Debug_toAnsiString(ansi, value[key]));
		}
		if (output.length === 0)
		{
			return '{}';
		}
		return '{ ' + output.join(', ') + ' }';
	}

	return _Debug_internalColor(ansi, '<internals>');
}

function _Debug_addSlashes(str, isChar)
{
	var s = str
		.replace(/\\/g, '\\\\')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')
		.replace(/\r/g, '\\r')
		.replace(/\v/g, '\\v')
		.replace(/\0/g, '\\0');

	if (isChar)
	{
		return s.replace(/\'/g, '\\\'');
	}
	else
	{
		return s.replace(/\"/g, '\\"');
	}
}

function _Debug_ctorColor(ansi, string)
{
	return ansi ? '\x1b[96m' + string + '\x1b[0m' : string;
}

function _Debug_numberColor(ansi, string)
{
	return ansi ? '\x1b[95m' + string + '\x1b[0m' : string;
}

function _Debug_stringColor(ansi, string)
{
	return ansi ? '\x1b[93m' + string + '\x1b[0m' : string;
}

function _Debug_charColor(ansi, string)
{
	return ansi ? '\x1b[92m' + string + '\x1b[0m' : string;
}

function _Debug_fadeColor(ansi, string)
{
	return ansi ? '\x1b[37m' + string + '\x1b[0m' : string;
}

function _Debug_internalColor(ansi, string)
{
	return ansi ? '\x1b[36m' + string + '\x1b[0m' : string;
}

function _Debug_toHexDigit(n)
{
	return String.fromCharCode(n < 10 ? 48 + n : 55 + n);
}


// CRASH


function _Debug_crash(identifier)
{
	throw new Error('https://github.com/elm/core/blob/1.0.0/hints/' + identifier + '.md');
}


function _Debug_crash_UNUSED(identifier, fact1, fact2, fact3, fact4)
{
	switch(identifier)
	{
		case 0:
			throw new Error('What node should I take over? In JavaScript I need something like:\n\n    Elm.Main.init({\n        node: document.getElementById("elm-node")\n    })\n\nYou need to do this with any Browser.sandbox or Browser.element program.');

		case 1:
			throw new Error('Browser.application programs cannot handle URLs like this:\n\n    ' + document.location.href + '\n\nWhat is the root? The root of your file system? Try looking at this program with `elm reactor` or some other server.');

		case 2:
			var jsonErrorString = fact1;
			throw new Error('Problem with the flags given to your Elm program on initialization.\n\n' + jsonErrorString);

		case 3:
			var portName = fact1;
			throw new Error('There can only be one port named `' + portName + '`, but your program has multiple.');

		case 4:
			var portName = fact1;
			var problem = fact2;
			throw new Error('Trying to send an unexpected type of value through port `' + portName + '`:\n' + problem);

		case 5:
			throw new Error('Trying to use `(==)` on functions.\nThere is no way to know if functions are "the same" in the Elm sense.\nRead more about this at https://package.elm-lang.org/packages/elm/core/latest/Basics#== which describes why it is this way and what the better version will look like.');

		case 6:
			var moduleName = fact1;
			throw new Error('Your page is loading multiple Elm scripts with a module named ' + moduleName + '. Maybe a duplicate script is getting loaded accidentally? If not, rename one of them so I know which is which!');

		case 8:
			var moduleName = fact1;
			var region = fact2;
			var message = fact3;
			throw new Error('TODO in module `' + moduleName + '` ' + _Debug_regionToString(region) + '\n\n' + message);

		case 9:
			var moduleName = fact1;
			var region = fact2;
			var value = fact3;
			var message = fact4;
			throw new Error(
				'TODO in module `' + moduleName + '` from the `case` expression '
				+ _Debug_regionToString(region) + '\n\nIt received the following value:\n\n    '
				+ _Debug_toString(value).replace('\n', '\n    ')
				+ '\n\nBut the branch that handles it says:\n\n    ' + message.replace('\n', '\n    ')
			);

		case 10:
			throw new Error('Bug in https://github.com/elm/virtual-dom/issues');

		case 11:
			throw new Error('Cannot perform mod 0. Division by zero error.');
	}
}

function _Debug_regionToString(region)
{
	if (region.aQ.aj === region.a1.aj)
	{
		return 'on line ' + region.aQ.aj;
	}
	return 'on lines ' + region.aQ.aj + ' through ' + region.a1.aj;
}



// EQUALITY

function _Utils_eq(x, y)
{
	for (
		var pair, stack = [], isEqual = _Utils_eqHelp(x, y, 0, stack);
		isEqual && (pair = stack.pop());
		isEqual = _Utils_eqHelp(pair.a, pair.b, 0, stack)
		)
	{}

	return isEqual;
}

function _Utils_eqHelp(x, y, depth, stack)
{
	if (x === y)
	{
		return true;
	}

	if (typeof x !== 'object' || x === null || y === null)
	{
		typeof x === 'function' && _Debug_crash(5);
		return false;
	}

	if (depth > 100)
	{
		stack.push(_Utils_Tuple2(x,y));
		return true;
	}

	/**_UNUSED/
	if (x.$ === 'Set_elm_builtin')
	{
		x = $elm$core$Set$toList(x);
		y = $elm$core$Set$toList(y);
	}
	if (x.$ === 'RBNode_elm_builtin' || x.$ === 'RBEmpty_elm_builtin')
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	/**/
	if (x.$ < 0)
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	for (var key in x)
	{
		if (!_Utils_eqHelp(x[key], y[key], depth + 1, stack))
		{
			return false;
		}
	}
	return true;
}

var _Utils_equal = F2(_Utils_eq);
var _Utils_notEqual = F2(function(a, b) { return !_Utils_eq(a,b); });



// COMPARISONS

// Code in Generate/JavaScript.hs, Basics.js, and List.js depends on
// the particular integer values assigned to LT, EQ, and GT.

function _Utils_cmp(x, y, ord)
{
	if (typeof x !== 'object')
	{
		return x === y ? /*EQ*/ 0 : x < y ? /*LT*/ -1 : /*GT*/ 1;
	}

	/**_UNUSED/
	if (x instanceof String)
	{
		var a = x.valueOf();
		var b = y.valueOf();
		return a === b ? 0 : a < b ? -1 : 1;
	}
	//*/

	/**/
	if (typeof x.$ === 'undefined')
	//*/
	/**_UNUSED/
	if (x.$[0] === '#')
	//*/
	{
		return (ord = _Utils_cmp(x.a, y.a))
			? ord
			: (ord = _Utils_cmp(x.b, y.b))
				? ord
				: _Utils_cmp(x.c, y.c);
	}

	// traverse conses until end of a list or a mismatch
	for (; x.b && y.b && !(ord = _Utils_cmp(x.a, y.a)); x = x.b, y = y.b) {} // WHILE_CONSES
	return ord || (x.b ? /*GT*/ 1 : y.b ? /*LT*/ -1 : /*EQ*/ 0);
}

var _Utils_lt = F2(function(a, b) { return _Utils_cmp(a, b) < 0; });
var _Utils_le = F2(function(a, b) { return _Utils_cmp(a, b) < 1; });
var _Utils_gt = F2(function(a, b) { return _Utils_cmp(a, b) > 0; });
var _Utils_ge = F2(function(a, b) { return _Utils_cmp(a, b) >= 0; });

var _Utils_compare = F2(function(x, y)
{
	var n = _Utils_cmp(x, y);
	return n < 0 ? $elm$core$Basics$LT : n ? $elm$core$Basics$GT : $elm$core$Basics$EQ;
});


// COMMON VALUES

var _Utils_Tuple0 = 0;
var _Utils_Tuple0_UNUSED = { $: '#0' };

function _Utils_Tuple2(a, b) { return { a: a, b: b }; }
function _Utils_Tuple2_UNUSED(a, b) { return { $: '#2', a: a, b: b }; }

function _Utils_Tuple3(a, b, c) { return { a: a, b: b, c: c }; }
function _Utils_Tuple3_UNUSED(a, b, c) { return { $: '#3', a: a, b: b, c: c }; }

function _Utils_chr(c) { return c; }
function _Utils_chr_UNUSED(c) { return new String(c); }


// RECORDS

function _Utils_update(oldRecord, updatedFields)
{
	var newRecord = {};

	for (var key in oldRecord)
	{
		newRecord[key] = oldRecord[key];
	}

	for (var key in updatedFields)
	{
		newRecord[key] = updatedFields[key];
	}

	return newRecord;
}


// APPEND

var _Utils_append = F2(_Utils_ap);

function _Utils_ap(xs, ys)
{
	// append Strings
	if (typeof xs === 'string')
	{
		return xs + ys;
	}

	// append Lists
	if (!xs.b)
	{
		return ys;
	}
	var root = _List_Cons(xs.a, ys);
	xs = xs.b
	for (var curr = root; xs.b; xs = xs.b) // WHILE_CONS
	{
		curr = curr.b = _List_Cons(xs.a, ys);
	}
	return root;
}



var _List_Nil = { $: 0 };
var _List_Nil_UNUSED = { $: '[]' };

function _List_Cons(hd, tl) { return { $: 1, a: hd, b: tl }; }
function _List_Cons_UNUSED(hd, tl) { return { $: '::', a: hd, b: tl }; }


var _List_cons = F2(_List_Cons);

function _List_fromArray(arr)
{
	var out = _List_Nil;
	for (var i = arr.length; i--; )
	{
		out = _List_Cons(arr[i], out);
	}
	return out;
}

function _List_toArray(xs)
{
	for (var out = []; xs.b; xs = xs.b) // WHILE_CONS
	{
		out.push(xs.a);
	}
	return out;
}

var _List_map2 = F3(function(f, xs, ys)
{
	for (var arr = []; xs.b && ys.b; xs = xs.b, ys = ys.b) // WHILE_CONSES
	{
		arr.push(A2(f, xs.a, ys.a));
	}
	return _List_fromArray(arr);
});

var _List_map3 = F4(function(f, xs, ys, zs)
{
	for (var arr = []; xs.b && ys.b && zs.b; xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A3(f, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map4 = F5(function(f, ws, xs, ys, zs)
{
	for (var arr = []; ws.b && xs.b && ys.b && zs.b; ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A4(f, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map5 = F6(function(f, vs, ws, xs, ys, zs)
{
	for (var arr = []; vs.b && ws.b && xs.b && ys.b && zs.b; vs = vs.b, ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A5(f, vs.a, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_sortBy = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		return _Utils_cmp(f(a), f(b));
	}));
});

var _List_sortWith = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		var ord = A2(f, a, b);
		return ord === $elm$core$Basics$EQ ? 0 : ord === $elm$core$Basics$LT ? -1 : 1;
	}));
});



// MATH

var _Basics_add = F2(function(a, b) { return a + b; });
var _Basics_sub = F2(function(a, b) { return a - b; });
var _Basics_mul = F2(function(a, b) { return a * b; });
var _Basics_fdiv = F2(function(a, b) { return a / b; });
var _Basics_idiv = F2(function(a, b) { return (a / b) | 0; });
var _Basics_pow = F2(Math.pow);

var _Basics_remainderBy = F2(function(b, a) { return a % b; });

// https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/divmodnote-letter.pdf
var _Basics_modBy = F2(function(modulus, x)
{
	var answer = x % modulus;
	return modulus === 0
		? _Debug_crash(11)
		:
	((answer > 0 && modulus < 0) || (answer < 0 && modulus > 0))
		? answer + modulus
		: answer;
});


// TRIGONOMETRY

var _Basics_pi = Math.PI;
var _Basics_e = Math.E;
var _Basics_cos = Math.cos;
var _Basics_sin = Math.sin;
var _Basics_tan = Math.tan;
var _Basics_acos = Math.acos;
var _Basics_asin = Math.asin;
var _Basics_atan = Math.atan;
var _Basics_atan2 = F2(Math.atan2);


// MORE MATH

function _Basics_toFloat(x) { return x; }
function _Basics_truncate(n) { return n | 0; }
function _Basics_isInfinite(n) { return n === Infinity || n === -Infinity; }

var _Basics_ceiling = Math.ceil;
var _Basics_floor = Math.floor;
var _Basics_round = Math.round;
var _Basics_sqrt = Math.sqrt;
var _Basics_log = Math.log;
var _Basics_isNaN = isNaN;


// BOOLEANS

function _Basics_not(bool) { return !bool; }
var _Basics_and = F2(function(a, b) { return a && b; });
var _Basics_or  = F2(function(a, b) { return a || b; });
var _Basics_xor = F2(function(a, b) { return a !== b; });



var _String_cons = F2(function(chr, str)
{
	return chr + str;
});

function _String_uncons(string)
{
	var word = string.charCodeAt(0);
	return !isNaN(word)
		? $elm$core$Maybe$Just(
			0xD800 <= word && word <= 0xDBFF
				? _Utils_Tuple2(_Utils_chr(string[0] + string[1]), string.slice(2))
				: _Utils_Tuple2(_Utils_chr(string[0]), string.slice(1))
		)
		: $elm$core$Maybe$Nothing;
}

var _String_append = F2(function(a, b)
{
	return a + b;
});

function _String_length(str)
{
	return str.length;
}

var _String_map = F2(function(func, string)
{
	var len = string.length;
	var array = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = string.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			array[i] = func(_Utils_chr(string[i] + string[i+1]));
			i += 2;
			continue;
		}
		array[i] = func(_Utils_chr(string[i]));
		i++;
	}
	return array.join('');
});

var _String_filter = F2(function(isGood, str)
{
	var arr = [];
	var len = str.length;
	var i = 0;
	while (i < len)
	{
		var char = str[i];
		var word = str.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += str[i];
			i++;
		}

		if (isGood(_Utils_chr(char)))
		{
			arr.push(char);
		}
	}
	return arr.join('');
});

function _String_reverse(str)
{
	var len = str.length;
	var arr = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = str.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			arr[len - i] = str[i + 1];
			i++;
			arr[len - i] = str[i - 1];
			i++;
		}
		else
		{
			arr[len - i] = str[i];
			i++;
		}
	}
	return arr.join('');
}

var _String_foldl = F3(function(func, state, string)
{
	var len = string.length;
	var i = 0;
	while (i < len)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += string[i];
			i++;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_foldr = F3(function(func, state, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_split = F2(function(sep, str)
{
	return str.split(sep);
});

var _String_join = F2(function(sep, strs)
{
	return strs.join(sep);
});

var _String_slice = F3(function(start, end, str) {
	return str.slice(start, end);
});

function _String_trim(str)
{
	return str.trim();
}

function _String_trimLeft(str)
{
	return str.replace(/^\s+/, '');
}

function _String_trimRight(str)
{
	return str.replace(/\s+$/, '');
}

function _String_words(str)
{
	return _List_fromArray(str.trim().split(/\s+/g));
}

function _String_lines(str)
{
	return _List_fromArray(str.split(/\r\n|\r|\n/g));
}

function _String_toUpper(str)
{
	return str.toUpperCase();
}

function _String_toLower(str)
{
	return str.toLowerCase();
}

var _String_any = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (isGood(_Utils_chr(char)))
		{
			return true;
		}
	}
	return false;
});

var _String_all = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (!isGood(_Utils_chr(char)))
		{
			return false;
		}
	}
	return true;
});

var _String_contains = F2(function(sub, str)
{
	return str.indexOf(sub) > -1;
});

var _String_startsWith = F2(function(sub, str)
{
	return str.indexOf(sub) === 0;
});

var _String_endsWith = F2(function(sub, str)
{
	return str.length >= sub.length &&
		str.lastIndexOf(sub) === str.length - sub.length;
});

var _String_indexes = F2(function(sub, str)
{
	var subLen = sub.length;

	if (subLen < 1)
	{
		return _List_Nil;
	}

	var i = 0;
	var is = [];

	while ((i = str.indexOf(sub, i)) > -1)
	{
		is.push(i);
		i = i + subLen;
	}

	return _List_fromArray(is);
});


// TO STRING

function _String_fromNumber(number)
{
	return number + '';
}


// INT CONVERSIONS

function _String_toInt(str)
{
	var total = 0;
	var code0 = str.charCodeAt(0);
	var start = code0 == 0x2B /* + */ || code0 == 0x2D /* - */ ? 1 : 0;

	for (var i = start; i < str.length; ++i)
	{
		var code = str.charCodeAt(i);
		if (code < 0x30 || 0x39 < code)
		{
			return $elm$core$Maybe$Nothing;
		}
		total = 10 * total + code - 0x30;
	}

	return i == start
		? $elm$core$Maybe$Nothing
		: $elm$core$Maybe$Just(code0 == 0x2D ? -total : total);
}


// FLOAT CONVERSIONS

function _String_toFloat(s)
{
	// check if it is a hex, octal, or binary number
	if (s.length === 0 || /[\sxbo]/.test(s))
	{
		return $elm$core$Maybe$Nothing;
	}
	var n = +s;
	// faster isNaN check
	return n === n ? $elm$core$Maybe$Just(n) : $elm$core$Maybe$Nothing;
}

function _String_fromList(chars)
{
	return _List_toArray(chars).join('');
}




function _Char_toCode(char)
{
	var code = char.charCodeAt(0);
	if (0xD800 <= code && code <= 0xDBFF)
	{
		return (code - 0xD800) * 0x400 + char.charCodeAt(1) - 0xDC00 + 0x10000
	}
	return code;
}

function _Char_fromCode(code)
{
	return _Utils_chr(
		(code < 0 || 0x10FFFF < code)
			? '\uFFFD'
			:
		(code <= 0xFFFF)
			? String.fromCharCode(code)
			:
		(code -= 0x10000,
			String.fromCharCode(Math.floor(code / 0x400) + 0xD800, code % 0x400 + 0xDC00)
		)
	);
}

function _Char_toUpper(char)
{
	return _Utils_chr(char.toUpperCase());
}

function _Char_toLower(char)
{
	return _Utils_chr(char.toLowerCase());
}

function _Char_toLocaleUpper(char)
{
	return _Utils_chr(char.toLocaleUpperCase());
}

function _Char_toLocaleLower(char)
{
	return _Utils_chr(char.toLocaleLowerCase());
}



/**_UNUSED/
function _Json_errorToString(error)
{
	return $elm$json$Json$Decode$errorToString(error);
}
//*/


// CORE DECODERS

function _Json_succeed(msg)
{
	return {
		$: 0,
		a: msg
	};
}

function _Json_fail(msg)
{
	return {
		$: 1,
		a: msg
	};
}

function _Json_decodePrim(decoder)
{
	return { $: 2, b: decoder };
}

var _Json_decodeInt = _Json_decodePrim(function(value) {
	return (typeof value !== 'number')
		? _Json_expecting('an INT', value)
		:
	(-2147483647 < value && value < 2147483647 && (value | 0) === value)
		? $elm$core$Result$Ok(value)
		:
	(isFinite(value) && !(value % 1))
		? $elm$core$Result$Ok(value)
		: _Json_expecting('an INT', value);
});

var _Json_decodeBool = _Json_decodePrim(function(value) {
	return (typeof value === 'boolean')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a BOOL', value);
});

var _Json_decodeFloat = _Json_decodePrim(function(value) {
	return (typeof value === 'number')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a FLOAT', value);
});

var _Json_decodeValue = _Json_decodePrim(function(value) {
	return $elm$core$Result$Ok(_Json_wrap(value));
});

var _Json_decodeString = _Json_decodePrim(function(value) {
	return (typeof value === 'string')
		? $elm$core$Result$Ok(value)
		: (value instanceof String)
			? $elm$core$Result$Ok(value + '')
			: _Json_expecting('a STRING', value);
});

function _Json_decodeList(decoder) { return { $: 3, b: decoder }; }
function _Json_decodeArray(decoder) { return { $: 4, b: decoder }; }

function _Json_decodeNull(value) { return { $: 5, c: value }; }

var _Json_decodeField = F2(function(field, decoder)
{
	return {
		$: 6,
		d: field,
		b: decoder
	};
});

var _Json_decodeIndex = F2(function(index, decoder)
{
	return {
		$: 7,
		e: index,
		b: decoder
	};
});

function _Json_decodeKeyValuePairs(decoder)
{
	return {
		$: 8,
		b: decoder
	};
}

function _Json_mapMany(f, decoders)
{
	return {
		$: 9,
		f: f,
		g: decoders
	};
}

var _Json_andThen = F2(function(callback, decoder)
{
	return {
		$: 10,
		b: decoder,
		h: callback
	};
});

function _Json_oneOf(decoders)
{
	return {
		$: 11,
		g: decoders
	};
}


// DECODING OBJECTS

var _Json_map1 = F2(function(f, d1)
{
	return _Json_mapMany(f, [d1]);
});

var _Json_map2 = F3(function(f, d1, d2)
{
	return _Json_mapMany(f, [d1, d2]);
});

var _Json_map3 = F4(function(f, d1, d2, d3)
{
	return _Json_mapMany(f, [d1, d2, d3]);
});

var _Json_map4 = F5(function(f, d1, d2, d3, d4)
{
	return _Json_mapMany(f, [d1, d2, d3, d4]);
});

var _Json_map5 = F6(function(f, d1, d2, d3, d4, d5)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5]);
});

var _Json_map6 = F7(function(f, d1, d2, d3, d4, d5, d6)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6]);
});

var _Json_map7 = F8(function(f, d1, d2, d3, d4, d5, d6, d7)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7]);
});

var _Json_map8 = F9(function(f, d1, d2, d3, d4, d5, d6, d7, d8)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7, d8]);
});


// DECODE

var _Json_runOnString = F2(function(decoder, string)
{
	try
	{
		var value = JSON.parse(string);
		return _Json_runHelp(decoder, value);
	}
	catch (e)
	{
		return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'This is not valid JSON! ' + e.message, _Json_wrap(string)));
	}
});

var _Json_run = F2(function(decoder, value)
{
	return _Json_runHelp(decoder, _Json_unwrap(value));
});

function _Json_runHelp(decoder, value)
{
	switch (decoder.$)
	{
		case 2:
			return decoder.b(value);

		case 5:
			return (value === null)
				? $elm$core$Result$Ok(decoder.c)
				: _Json_expecting('null', value);

		case 3:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('a LIST', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _List_fromArray);

		case 4:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _Json_toElmArray);

		case 6:
			var field = decoder.d;
			if (typeof value !== 'object' || value === null || !(field in value))
			{
				return _Json_expecting('an OBJECT with a field named `' + field + '`', value);
			}
			var result = _Json_runHelp(decoder.b, value[field]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, field, result.a));

		case 7:
			var index = decoder.e;
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			if (index >= value.length)
			{
				return _Json_expecting('a LONGER array. Need index ' + index + ' but only see ' + value.length + ' entries', value);
			}
			var result = _Json_runHelp(decoder.b, value[index]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, index, result.a));

		case 8:
			if (typeof value !== 'object' || value === null || _Json_isArray(value))
			{
				return _Json_expecting('an OBJECT', value);
			}

			var keyValuePairs = _List_Nil;
			// TODO test perf of Object.keys and switch when support is good enough
			for (var key in value)
			{
				if (value.hasOwnProperty(key))
				{
					var result = _Json_runHelp(decoder.b, value[key]);
					if (!$elm$core$Result$isOk(result))
					{
						return $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, key, result.a));
					}
					keyValuePairs = _List_Cons(_Utils_Tuple2(key, result.a), keyValuePairs);
				}
			}
			return $elm$core$Result$Ok($elm$core$List$reverse(keyValuePairs));

		case 9:
			var answer = decoder.f;
			var decoders = decoder.g;
			for (var i = 0; i < decoders.length; i++)
			{
				var result = _Json_runHelp(decoders[i], value);
				if (!$elm$core$Result$isOk(result))
				{
					return result;
				}
				answer = answer(result.a);
			}
			return $elm$core$Result$Ok(answer);

		case 10:
			var result = _Json_runHelp(decoder.b, value);
			return (!$elm$core$Result$isOk(result))
				? result
				: _Json_runHelp(decoder.h(result.a), value);

		case 11:
			var errors = _List_Nil;
			for (var temp = decoder.g; temp.b; temp = temp.b) // WHILE_CONS
			{
				var result = _Json_runHelp(temp.a, value);
				if ($elm$core$Result$isOk(result))
				{
					return result;
				}
				errors = _List_Cons(result.a, errors);
			}
			return $elm$core$Result$Err($elm$json$Json$Decode$OneOf($elm$core$List$reverse(errors)));

		case 1:
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, decoder.a, _Json_wrap(value)));

		case 0:
			return $elm$core$Result$Ok(decoder.a);
	}
}

function _Json_runArrayDecoder(decoder, value, toElmValue)
{
	var len = value.length;
	var array = new Array(len);
	for (var i = 0; i < len; i++)
	{
		var result = _Json_runHelp(decoder, value[i]);
		if (!$elm$core$Result$isOk(result))
		{
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, i, result.a));
		}
		array[i] = result.a;
	}
	return $elm$core$Result$Ok(toElmValue(array));
}

function _Json_isArray(value)
{
	return Array.isArray(value) || (typeof FileList !== 'undefined' && value instanceof FileList);
}

function _Json_toElmArray(array)
{
	return A2($elm$core$Array$initialize, array.length, function(i) { return array[i]; });
}

function _Json_expecting(type, value)
{
	return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'Expecting ' + type, _Json_wrap(value)));
}


// EQUALITY

function _Json_equality(x, y)
{
	if (x === y)
	{
		return true;
	}

	if (x.$ !== y.$)
	{
		return false;
	}

	switch (x.$)
	{
		case 0:
		case 1:
			return x.a === y.a;

		case 2:
			return x.b === y.b;

		case 5:
			return x.c === y.c;

		case 3:
		case 4:
		case 8:
			return _Json_equality(x.b, y.b);

		case 6:
			return x.d === y.d && _Json_equality(x.b, y.b);

		case 7:
			return x.e === y.e && _Json_equality(x.b, y.b);

		case 9:
			return x.f === y.f && _Json_listEquality(x.g, y.g);

		case 10:
			return x.h === y.h && _Json_equality(x.b, y.b);

		case 11:
			return _Json_listEquality(x.g, y.g);
	}
}

function _Json_listEquality(aDecoders, bDecoders)
{
	var len = aDecoders.length;
	if (len !== bDecoders.length)
	{
		return false;
	}
	for (var i = 0; i < len; i++)
	{
		if (!_Json_equality(aDecoders[i], bDecoders[i]))
		{
			return false;
		}
	}
	return true;
}


// ENCODE

var _Json_encode = F2(function(indentLevel, value)
{
	return JSON.stringify(_Json_unwrap(value), null, indentLevel) + '';
});

function _Json_wrap_UNUSED(value) { return { $: 0, a: value }; }
function _Json_unwrap_UNUSED(value) { return value.a; }

function _Json_wrap(value) { return value; }
function _Json_unwrap(value) { return value; }

function _Json_emptyArray() { return []; }
function _Json_emptyObject() { return {}; }

var _Json_addField = F3(function(key, value, object)
{
	object[key] = _Json_unwrap(value);
	return object;
});

function _Json_addEntry(func)
{
	return F2(function(entry, array)
	{
		array.push(_Json_unwrap(func(entry)));
		return array;
	});
}

var _Json_encodeNull = _Json_wrap(null);



// TASKS

function _Scheduler_succeed(value)
{
	return {
		$: 0,
		a: value
	};
}

function _Scheduler_fail(error)
{
	return {
		$: 1,
		a: error
	};
}

function _Scheduler_binding(callback)
{
	return {
		$: 2,
		b: callback,
		c: null
	};
}

var _Scheduler_andThen = F2(function(callback, task)
{
	return {
		$: 3,
		b: callback,
		d: task
	};
});

var _Scheduler_onError = F2(function(callback, task)
{
	return {
		$: 4,
		b: callback,
		d: task
	};
});

function _Scheduler_receive(callback)
{
	return {
		$: 5,
		b: callback
	};
}


// PROCESSES

var _Scheduler_guid = 0;

function _Scheduler_rawSpawn(task)
{
	var proc = {
		$: 0,
		e: _Scheduler_guid++,
		f: task,
		g: null,
		h: []
	};

	_Scheduler_enqueue(proc);

	return proc;
}

function _Scheduler_spawn(task)
{
	return _Scheduler_binding(function(callback) {
		callback(_Scheduler_succeed(_Scheduler_rawSpawn(task)));
	});
}

function _Scheduler_rawSend(proc, msg)
{
	proc.h.push(msg);
	_Scheduler_enqueue(proc);
}

var _Scheduler_send = F2(function(proc, msg)
{
	return _Scheduler_binding(function(callback) {
		_Scheduler_rawSend(proc, msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});

function _Scheduler_kill(proc)
{
	return _Scheduler_binding(function(callback) {
		var task = proc.f;
		if (task.$ === 2 && task.c)
		{
			task.c();
		}

		proc.f = null;

		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
}


/* STEP PROCESSES

type alias Process =
  { $ : tag
  , id : unique_id
  , root : Task
  , stack : null | { $: SUCCEED | FAIL, a: callback, b: stack }
  , mailbox : [msg]
  }

*/


var _Scheduler_working = false;
var _Scheduler_queue = [];


function _Scheduler_enqueue(proc)
{
	_Scheduler_queue.push(proc);
	if (_Scheduler_working)
	{
		return;
	}
	_Scheduler_working = true;
	while (proc = _Scheduler_queue.shift())
	{
		_Scheduler_step(proc);
	}
	_Scheduler_working = false;
}


function _Scheduler_step(proc)
{
	while (proc.f)
	{
		var rootTag = proc.f.$;
		if (rootTag === 0 || rootTag === 1)
		{
			while (proc.g && proc.g.$ !== rootTag)
			{
				proc.g = proc.g.i;
			}
			if (!proc.g)
			{
				return;
			}
			proc.f = proc.g.b(proc.f.a);
			proc.g = proc.g.i;
		}
		else if (rootTag === 2)
		{
			proc.f.c = proc.f.b(function(newRoot) {
				proc.f = newRoot;
				_Scheduler_enqueue(proc);
			});
			return;
		}
		else if (rootTag === 5)
		{
			if (proc.h.length === 0)
			{
				return;
			}
			proc.f = proc.f.b(proc.h.shift());
		}
		else // if (rootTag === 3 || rootTag === 4)
		{
			proc.g = {
				$: rootTag === 3 ? 0 : 1,
				b: proc.f.b,
				i: proc.g
			};
			proc.f = proc.f.d;
		}
	}
}



function _Process_sleep(time)
{
	return _Scheduler_binding(function(callback) {
		var id = setTimeout(function() {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}, time);

		return function() { clearTimeout(id); };
	});
}




// PROGRAMS


var _Platform_worker = F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.bW,
		impl.cq,
		impl.cm,
		function() { return function() {} }
	);
});



// INITIALIZE A PROGRAM


function _Platform_initialize(flagDecoder, args, init, update, subscriptions, stepperBuilder)
{
	var result = A2(_Json_run, flagDecoder, _Json_wrap(args ? args['flags'] : undefined));
	$elm$core$Result$isOk(result) || _Debug_crash(2 /**_UNUSED/, _Json_errorToString(result.a) /**/);
	var managers = {};
	var initPair = init(result.a);
	var model = initPair.a;
	var stepper = stepperBuilder(sendToApp, model);
	var ports = _Platform_setupEffects(managers, sendToApp);

	function sendToApp(msg, viewMetadata)
	{
		var pair = A2(update, msg, model);
		stepper(model = pair.a, viewMetadata);
		_Platform_enqueueEffects(managers, pair.b, subscriptions(model));
	}

	_Platform_enqueueEffects(managers, initPair.b, subscriptions(model));

	return ports ? { ports: ports } : {};
}



// TRACK PRELOADS
//
// This is used by code in elm/browser and elm/http
// to register any HTTP requests that are triggered by init.
//


var _Platform_preload;


function _Platform_registerPreload(url)
{
	_Platform_preload.add(url);
}



// EFFECT MANAGERS


var _Platform_effectManagers = {};


function _Platform_setupEffects(managers, sendToApp)
{
	var ports;

	// setup all necessary effect managers
	for (var key in _Platform_effectManagers)
	{
		var manager = _Platform_effectManagers[key];

		if (manager.a)
		{
			ports = ports || {};
			ports[key] = manager.a(key, sendToApp);
		}

		managers[key] = _Platform_instantiateManager(manager, sendToApp);
	}

	return ports;
}


function _Platform_createManager(init, onEffects, onSelfMsg, cmdMap, subMap)
{
	return {
		b: init,
		c: onEffects,
		d: onSelfMsg,
		e: cmdMap,
		f: subMap
	};
}


function _Platform_instantiateManager(info, sendToApp)
{
	var router = {
		g: sendToApp,
		h: undefined
	};

	var onEffects = info.c;
	var onSelfMsg = info.d;
	var cmdMap = info.e;
	var subMap = info.f;

	function loop(state)
	{
		return A2(_Scheduler_andThen, loop, _Scheduler_receive(function(msg)
		{
			var value = msg.a;

			if (msg.$ === 0)
			{
				return A3(onSelfMsg, router, value, state);
			}

			return cmdMap && subMap
				? A4(onEffects, router, value.i, value.j, state)
				: A3(onEffects, router, cmdMap ? value.i : value.j, state);
		}));
	}

	return router.h = _Scheduler_rawSpawn(A2(_Scheduler_andThen, loop, info.b));
}



// ROUTING


var _Platform_sendToApp = F2(function(router, msg)
{
	return _Scheduler_binding(function(callback)
	{
		router.g(msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


var _Platform_sendToSelf = F2(function(router, msg)
{
	return A2(_Scheduler_send, router.h, {
		$: 0,
		a: msg
	});
});



// BAGS


function _Platform_leaf(home)
{
	return function(value)
	{
		return {
			$: 1,
			k: home,
			l: value
		};
	};
}


function _Platform_batch(list)
{
	return {
		$: 2,
		m: list
	};
}


var _Platform_map = F2(function(tagger, bag)
{
	return {
		$: 3,
		n: tagger,
		o: bag
	}
});



// PIPE BAGS INTO EFFECT MANAGERS
//
// Effects must be queued!
//
// Say your init contains a synchronous command, like Time.now or Time.here
//
//   - This will produce a batch of effects (FX_1)
//   - The synchronous task triggers the subsequent `update` call
//   - This will produce a batch of effects (FX_2)
//
// If we just start dispatching FX_2, subscriptions from FX_2 can be processed
// before subscriptions from FX_1. No good! Earlier versions of this code had
// this problem, leading to these reports:
//
//   https://github.com/elm/core/issues/980
//   https://github.com/elm/core/pull/981
//   https://github.com/elm/compiler/issues/1776
//
// The queue is necessary to avoid ordering issues for synchronous commands.


// Why use true/false here? Why not just check the length of the queue?
// The goal is to detect "are we currently dispatching effects?" If we
// are, we need to bail and let the ongoing while loop handle things.
//
// Now say the queue has 1 element. When we dequeue the final element,
// the queue will be empty, but we are still actively dispatching effects.
// So you could get queue jumping in a really tricky category of cases.
//
var _Platform_effectsQueue = [];
var _Platform_effectsActive = false;


function _Platform_enqueueEffects(managers, cmdBag, subBag)
{
	_Platform_effectsQueue.push({ p: managers, q: cmdBag, r: subBag });

	if (_Platform_effectsActive) return;

	_Platform_effectsActive = true;
	for (var fx; fx = _Platform_effectsQueue.shift(); )
	{
		_Platform_dispatchEffects(fx.p, fx.q, fx.r);
	}
	_Platform_effectsActive = false;
}


function _Platform_dispatchEffects(managers, cmdBag, subBag)
{
	var effectsDict = {};
	_Platform_gatherEffects(true, cmdBag, effectsDict, null);
	_Platform_gatherEffects(false, subBag, effectsDict, null);

	for (var home in managers)
	{
		_Scheduler_rawSend(managers[home], {
			$: 'fx',
			a: effectsDict[home] || { i: _List_Nil, j: _List_Nil }
		});
	}
}


function _Platform_gatherEffects(isCmd, bag, effectsDict, taggers)
{
	switch (bag.$)
	{
		case 1:
			var home = bag.k;
			var effect = _Platform_toEffect(isCmd, home, taggers, bag.l);
			effectsDict[home] = _Platform_insert(isCmd, effect, effectsDict[home]);
			return;

		case 2:
			for (var list = bag.m; list.b; list = list.b) // WHILE_CONS
			{
				_Platform_gatherEffects(isCmd, list.a, effectsDict, taggers);
			}
			return;

		case 3:
			_Platform_gatherEffects(isCmd, bag.o, effectsDict, {
				s: bag.n,
				t: taggers
			});
			return;
	}
}


function _Platform_toEffect(isCmd, home, taggers, value)
{
	function applyTaggers(x)
	{
		for (var temp = taggers; temp; temp = temp.t)
		{
			x = temp.s(x);
		}
		return x;
	}

	var map = isCmd
		? _Platform_effectManagers[home].e
		: _Platform_effectManagers[home].f;

	return A2(map, applyTaggers, value)
}


function _Platform_insert(isCmd, newEffect, effects)
{
	effects = effects || { i: _List_Nil, j: _List_Nil };

	isCmd
		? (effects.i = _List_Cons(newEffect, effects.i))
		: (effects.j = _List_Cons(newEffect, effects.j));

	return effects;
}



// PORTS


function _Platform_checkPortName(name)
{
	if (_Platform_effectManagers[name])
	{
		_Debug_crash(3, name)
	}
}



// OUTGOING PORTS


function _Platform_outgoingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		e: _Platform_outgoingPortMap,
		u: converter,
		a: _Platform_setupOutgoingPort
	};
	return _Platform_leaf(name);
}


var _Platform_outgoingPortMap = F2(function(tagger, value) { return value; });


function _Platform_setupOutgoingPort(name)
{
	var subs = [];
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Process_sleep(0);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, cmdList, state)
	{
		for ( ; cmdList.b; cmdList = cmdList.b) // WHILE_CONS
		{
			// grab a separate reference to subs in case unsubscribe is called
			var currentSubs = subs;
			var value = _Json_unwrap(converter(cmdList.a));
			for (var i = 0; i < currentSubs.length; i++)
			{
				currentSubs[i](value);
			}
		}
		return init;
	});

	// PUBLIC API

	function subscribe(callback)
	{
		subs.push(callback);
	}

	function unsubscribe(callback)
	{
		// copy subs into a new array in case unsubscribe is called within a
		// subscribed callback
		subs = subs.slice();
		var index = subs.indexOf(callback);
		if (index >= 0)
		{
			subs.splice(index, 1);
		}
	}

	return {
		subscribe: subscribe,
		unsubscribe: unsubscribe
	};
}



// INCOMING PORTS


function _Platform_incomingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		f: _Platform_incomingPortMap,
		u: converter,
		a: _Platform_setupIncomingPort
	};
	return _Platform_leaf(name);
}


var _Platform_incomingPortMap = F2(function(tagger, finalTagger)
{
	return function(value)
	{
		return tagger(finalTagger(value));
	};
});


function _Platform_setupIncomingPort(name, sendToApp)
{
	var subs = _List_Nil;
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Scheduler_succeed(null);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, subList, state)
	{
		subs = subList;
		return init;
	});

	// PUBLIC API

	function send(incomingValue)
	{
		var result = A2(_Json_run, converter, _Json_wrap(incomingValue));

		$elm$core$Result$isOk(result) || _Debug_crash(4, name, result.a);

		var value = result.a;
		for (var temp = subs; temp.b; temp = temp.b) // WHILE_CONS
		{
			sendToApp(temp.a(value));
		}
	}

	return { send: send };
}



// EXPORT ELM MODULES
//
// Have DEBUG and PROD versions so that we can (1) give nicer errors in
// debug mode and (2) not pay for the bits needed for that in prod mode.
//


function _Platform_export(exports)
{
	scope['Elm']
		? _Platform_mergeExportsProd(scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsProd(obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6)
				: _Platform_mergeExportsProd(obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}


function _Platform_export_UNUSED(exports)
{
	scope['Elm']
		? _Platform_mergeExportsDebug('Elm', scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsDebug(moduleName, obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6, moduleName)
				: _Platform_mergeExportsDebug(moduleName + '.' + name, obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}
var $elm$core$Basics$identity = function (x) {
	return x;
};
var $author$project$Main$Event = $elm$core$Basics$identity;
var $elm$core$List$cons = _List_cons;
var $elm$core$Elm$JsArray$foldr = _JsArray_foldr;
var $elm$core$Array$foldr = F3(
	function (func, baseCase, _v0) {
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = F2(
			function (node, acc) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldr, helper, acc, subTree);
				} else {
					var values = node.a;
					return A3($elm$core$Elm$JsArray$foldr, func, acc, values);
				}
			});
		return A3(
			$elm$core$Elm$JsArray$foldr,
			helper,
			A3($elm$core$Elm$JsArray$foldr, func, baseCase, tail),
			tree);
	});
var $elm$core$Array$toList = function (array) {
	return A3($elm$core$Array$foldr, $elm$core$List$cons, _List_Nil, array);
};
var $elm$core$Dict$foldr = F3(
	function (func, acc, t) {
		foldr:
		while (true) {
			if (t.$ === -2) {
				return acc;
			} else {
				var key = t.b;
				var value = t.c;
				var left = t.d;
				var right = t.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldr, func, acc, right)),
					$temp$t = left;
				func = $temp$func;
				acc = $temp$acc;
				t = $temp$t;
				continue foldr;
			}
		}
	});
var $elm$core$Dict$toList = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, list) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(key, value),
					list);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Dict$keys = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, keyList) {
				return A2($elm$core$List$cons, key, keyList);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Set$toList = function (_v0) {
	var dict = _v0;
	return $elm$core$Dict$keys(dict);
};
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$GT = 2;
var $elm$core$Basics$LT = 0;
var $elm$core$Result$Err = function (a) {
	return {$: 1, a: a};
};
var $elm$json$Json$Decode$Failure = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $elm$json$Json$Decode$Field = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$json$Json$Decode$Index = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $elm$core$Result$Ok = function (a) {
	return {$: 0, a: a};
};
var $elm$json$Json$Decode$OneOf = function (a) {
	return {$: 2, a: a};
};
var $elm$core$Basics$False = 1;
var $elm$core$Basics$add = _Basics_add;
var $elm$core$Maybe$Just = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Maybe$Nothing = {$: 1};
var $elm$core$String$all = _String_all;
var $elm$core$Basics$and = _Basics_and;
var $elm$core$Basics$append = _Utils_append;
var $elm$json$Json$Encode$encode = _Json_encode;
var $elm$core$String$fromInt = _String_fromNumber;
var $elm$core$String$join = F2(
	function (sep, chunks) {
		return A2(
			_String_join,
			sep,
			_List_toArray(chunks));
	});
var $elm$core$String$split = F2(
	function (sep, string) {
		return _List_fromArray(
			A2(_String_split, sep, string));
	});
var $elm$json$Json$Decode$indent = function (str) {
	return A2(
		$elm$core$String$join,
		'\n    ',
		A2($elm$core$String$split, '\n', str));
};
var $elm$core$List$foldl = F3(
	function (func, acc, list) {
		foldl:
		while (true) {
			if (!list.b) {
				return acc;
			} else {
				var x = list.a;
				var xs = list.b;
				var $temp$func = func,
					$temp$acc = A2(func, x, acc),
					$temp$list = xs;
				func = $temp$func;
				acc = $temp$acc;
				list = $temp$list;
				continue foldl;
			}
		}
	});
var $elm$core$List$length = function (xs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, i) {
				return i + 1;
			}),
		0,
		xs);
};
var $elm$core$List$map2 = _List_map2;
var $elm$core$Basics$le = _Utils_le;
var $elm$core$Basics$sub = _Basics_sub;
var $elm$core$List$rangeHelp = F3(
	function (lo, hi, list) {
		rangeHelp:
		while (true) {
			if (_Utils_cmp(lo, hi) < 1) {
				var $temp$lo = lo,
					$temp$hi = hi - 1,
					$temp$list = A2($elm$core$List$cons, hi, list);
				lo = $temp$lo;
				hi = $temp$hi;
				list = $temp$list;
				continue rangeHelp;
			} else {
				return list;
			}
		}
	});
var $elm$core$List$range = F2(
	function (lo, hi) {
		return A3($elm$core$List$rangeHelp, lo, hi, _List_Nil);
	});
var $elm$core$List$indexedMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$map2,
			f,
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(xs) - 1),
			xs);
	});
var $elm$core$Char$toCode = _Char_toCode;
var $elm$core$Char$isLower = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (97 <= code) && (code <= 122);
};
var $elm$core$Char$isUpper = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 90) && (65 <= code);
};
var $elm$core$Basics$or = _Basics_or;
var $elm$core$Char$isAlpha = function (_char) {
	return $elm$core$Char$isLower(_char) || $elm$core$Char$isUpper(_char);
};
var $elm$core$Char$isDigit = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 57) && (48 <= code);
};
var $elm$core$Char$isAlphaNum = function (_char) {
	return $elm$core$Char$isLower(_char) || ($elm$core$Char$isUpper(_char) || $elm$core$Char$isDigit(_char));
};
var $elm$core$List$reverse = function (list) {
	return A3($elm$core$List$foldl, $elm$core$List$cons, _List_Nil, list);
};
var $elm$core$String$uncons = _String_uncons;
var $elm$json$Json$Decode$errorOneOf = F2(
	function (i, error) {
		return '\n\n(' + ($elm$core$String$fromInt(i + 1) + (') ' + $elm$json$Json$Decode$indent(
			$elm$json$Json$Decode$errorToString(error))));
	});
var $elm$json$Json$Decode$errorToString = function (error) {
	return A2($elm$json$Json$Decode$errorToStringHelp, error, _List_Nil);
};
var $elm$json$Json$Decode$errorToStringHelp = F2(
	function (error, context) {
		errorToStringHelp:
		while (true) {
			switch (error.$) {
				case 0:
					var f = error.a;
					var err = error.b;
					var isSimple = function () {
						var _v1 = $elm$core$String$uncons(f);
						if (_v1.$ === 1) {
							return false;
						} else {
							var _v2 = _v1.a;
							var _char = _v2.a;
							var rest = _v2.b;
							return $elm$core$Char$isAlpha(_char) && A2($elm$core$String$all, $elm$core$Char$isAlphaNum, rest);
						}
					}();
					var fieldName = isSimple ? ('.' + f) : ('[\'' + (f + '\']'));
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, fieldName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 1:
					var i = error.a;
					var err = error.b;
					var indexName = '[' + ($elm$core$String$fromInt(i) + ']');
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, indexName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 2:
					var errors = error.a;
					if (!errors.b) {
						return 'Ran into a Json.Decode.oneOf with no possibilities' + function () {
							if (!context.b) {
								return '!';
							} else {
								return ' at json' + A2(
									$elm$core$String$join,
									'',
									$elm$core$List$reverse(context));
							}
						}();
					} else {
						if (!errors.b.b) {
							var err = errors.a;
							var $temp$error = err,
								$temp$context = context;
							error = $temp$error;
							context = $temp$context;
							continue errorToStringHelp;
						} else {
							var starter = function () {
								if (!context.b) {
									return 'Json.Decode.oneOf';
								} else {
									return 'The Json.Decode.oneOf at json' + A2(
										$elm$core$String$join,
										'',
										$elm$core$List$reverse(context));
								}
							}();
							var introduction = starter + (' failed in the following ' + ($elm$core$String$fromInt(
								$elm$core$List$length(errors)) + ' ways:'));
							return A2(
								$elm$core$String$join,
								'\n\n',
								A2(
									$elm$core$List$cons,
									introduction,
									A2($elm$core$List$indexedMap, $elm$json$Json$Decode$errorOneOf, errors)));
						}
					}
				default:
					var msg = error.a;
					var json = error.b;
					var introduction = function () {
						if (!context.b) {
							return 'Problem with the given value:\n\n';
						} else {
							return 'Problem with the value at json' + (A2(
								$elm$core$String$join,
								'',
								$elm$core$List$reverse(context)) + ':\n\n    ');
						}
					}();
					return introduction + ($elm$json$Json$Decode$indent(
						A2($elm$json$Json$Encode$encode, 4, json)) + ('\n\n' + msg));
			}
		}
	});
var $elm$core$Array$branchFactor = 32;
var $elm$core$Array$Array_elm_builtin = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $elm$core$Elm$JsArray$empty = _JsArray_empty;
var $elm$core$Basics$ceiling = _Basics_ceiling;
var $elm$core$Basics$fdiv = _Basics_fdiv;
var $elm$core$Basics$logBase = F2(
	function (base, number) {
		return _Basics_log(number) / _Basics_log(base);
	});
var $elm$core$Basics$toFloat = _Basics_toFloat;
var $elm$core$Array$shiftStep = $elm$core$Basics$ceiling(
	A2($elm$core$Basics$logBase, 2, $elm$core$Array$branchFactor));
var $elm$core$Array$empty = A4($elm$core$Array$Array_elm_builtin, 0, $elm$core$Array$shiftStep, $elm$core$Elm$JsArray$empty, $elm$core$Elm$JsArray$empty);
var $elm$core$Elm$JsArray$initialize = _JsArray_initialize;
var $elm$core$Array$Leaf = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$apL = F2(
	function (f, x) {
		return f(x);
	});
var $elm$core$Basics$apR = F2(
	function (x, f) {
		return f(x);
	});
var $elm$core$Basics$eq = _Utils_equal;
var $elm$core$Basics$floor = _Basics_floor;
var $elm$core$Elm$JsArray$length = _JsArray_length;
var $elm$core$Basics$gt = _Utils_gt;
var $elm$core$Basics$max = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) > 0) ? x : y;
	});
var $elm$core$Basics$mul = _Basics_mul;
var $elm$core$Array$SubTree = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Elm$JsArray$initializeFromList = _JsArray_initializeFromList;
var $elm$core$Array$compressNodes = F2(
	function (nodes, acc) {
		compressNodes:
		while (true) {
			var _v0 = A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodes);
			var node = _v0.a;
			var remainingNodes = _v0.b;
			var newAcc = A2(
				$elm$core$List$cons,
				$elm$core$Array$SubTree(node),
				acc);
			if (!remainingNodes.b) {
				return $elm$core$List$reverse(newAcc);
			} else {
				var $temp$nodes = remainingNodes,
					$temp$acc = newAcc;
				nodes = $temp$nodes;
				acc = $temp$acc;
				continue compressNodes;
			}
		}
	});
var $elm$core$Tuple$first = function (_v0) {
	var x = _v0.a;
	return x;
};
var $elm$core$Array$treeFromBuilder = F2(
	function (nodeList, nodeListSize) {
		treeFromBuilder:
		while (true) {
			var newNodeSize = $elm$core$Basics$ceiling(nodeListSize / $elm$core$Array$branchFactor);
			if (newNodeSize === 1) {
				return A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodeList).a;
			} else {
				var $temp$nodeList = A2($elm$core$Array$compressNodes, nodeList, _List_Nil),
					$temp$nodeListSize = newNodeSize;
				nodeList = $temp$nodeList;
				nodeListSize = $temp$nodeListSize;
				continue treeFromBuilder;
			}
		}
	});
var $elm$core$Array$builderToArray = F2(
	function (reverseNodeList, builder) {
		if (!builder.i) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.k),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.k);
		} else {
			var treeLen = builder.i * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.l) : builder.l;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.i);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.k) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.k);
		}
	});
var $elm$core$Basics$idiv = _Basics_idiv;
var $elm$core$Basics$lt = _Utils_lt;
var $elm$core$Array$initializeHelp = F5(
	function (fn, fromIndex, len, nodeList, tail) {
		initializeHelp:
		while (true) {
			if (fromIndex < 0) {
				return A2(
					$elm$core$Array$builderToArray,
					false,
					{l: nodeList, i: (len / $elm$core$Array$branchFactor) | 0, k: tail});
			} else {
				var leaf = $elm$core$Array$Leaf(
					A3($elm$core$Elm$JsArray$initialize, $elm$core$Array$branchFactor, fromIndex, fn));
				var $temp$fn = fn,
					$temp$fromIndex = fromIndex - $elm$core$Array$branchFactor,
					$temp$len = len,
					$temp$nodeList = A2($elm$core$List$cons, leaf, nodeList),
					$temp$tail = tail;
				fn = $temp$fn;
				fromIndex = $temp$fromIndex;
				len = $temp$len;
				nodeList = $temp$nodeList;
				tail = $temp$tail;
				continue initializeHelp;
			}
		}
	});
var $elm$core$Basics$remainderBy = _Basics_remainderBy;
var $elm$core$Array$initialize = F2(
	function (len, fn) {
		if (len <= 0) {
			return $elm$core$Array$empty;
		} else {
			var tailLen = len % $elm$core$Array$branchFactor;
			var tail = A3($elm$core$Elm$JsArray$initialize, tailLen, len - tailLen, fn);
			var initialFromIndex = (len - tailLen) - $elm$core$Array$branchFactor;
			return A5($elm$core$Array$initializeHelp, fn, initialFromIndex, len, _List_Nil, tail);
		}
	});
var $elm$core$Basics$True = 0;
var $elm$core$Result$isOk = function (result) {
	if (!result.$) {
		return true;
	} else {
		return false;
	}
};
var $elm$json$Json$Decode$andThen = _Json_andThen;
var $elm$json$Json$Decode$bool = _Json_decodeBool;
var $elm$json$Json$Decode$field = _Json_decodeField;
var $author$project$Types$Coat = 0;
var $author$project$Types$Flag = 1;
var $elm$core$Basics$composeL = F3(
	function (g, f, x) {
		return g(
			f(x));
	});
var $elm$core$List$foldrHelper = F4(
	function (fn, acc, ctr, ls) {
		if (!ls.b) {
			return acc;
		} else {
			var a = ls.a;
			var r1 = ls.b;
			if (!r1.b) {
				return A2(fn, a, acc);
			} else {
				var b = r1.a;
				var r2 = r1.b;
				if (!r2.b) {
					return A2(
						fn,
						a,
						A2(fn, b, acc));
				} else {
					var c = r2.a;
					var r3 = r2.b;
					if (!r3.b) {
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(fn, c, acc)));
					} else {
						var d = r3.a;
						var r4 = r3.b;
						var res = (ctr > 500) ? A3(
							$elm$core$List$foldl,
							fn,
							acc,
							$elm$core$List$reverse(r4)) : A4($elm$core$List$foldrHelper, fn, acc, ctr + 1, r4);
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(
									fn,
									c,
									A2(fn, d, res))));
					}
				}
			}
		}
	});
var $elm$core$List$foldr = F3(
	function (fn, acc, ls) {
		return A4($elm$core$List$foldrHelper, fn, acc, 0, ls);
	});
var $elm$core$List$append = F2(
	function (xs, ys) {
		if (!ys.b) {
			return xs;
		} else {
			return A3($elm$core$List$foldr, $elm$core$List$cons, ys, xs);
		}
	});
var $elm$core$List$concat = function (lists) {
	return A3($elm$core$List$foldr, $elm$core$List$append, _List_Nil, lists);
};
var $elm$core$List$map = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, acc) {
					return A2(
						$elm$core$List$cons,
						f(x),
						acc);
				}),
			_List_Nil,
			xs);
	});
var $elm$core$List$concatMap = F2(
	function (f, list) {
		return $elm$core$List$concat(
			A2($elm$core$List$map, f, list));
	});
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $author$project$Main$CheckDirect = function (a) {
	return {$: 0, a: a};
};
var $author$project$Main$CheckHomepageUrls = function (a) {
	return {$: 5, a: a};
};
var $author$project$Main$CheckPrefixApi = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$CheckWikiApi = function (a) {
	return {$: 1, a: a};
};
var $author$project$Main$CheckWikiFiles = function (a) {
	return {$: 3, a: a};
};
var $elm$core$Maybe$andThen = F2(
	function (callback, maybeValue) {
		if (!maybeValue.$) {
			var value = maybeValue.a;
			return callback(value);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$core$String$replace = F3(
	function (before, after, string) {
		return A2(
			$elm$core$String$join,
			after,
			A2($elm$core$String$split, before, string));
	});
var $elm$core$String$trim = _String_trim;
var $author$project$Sources$Wiki$encTitle = function (s) {
	return A3(
		$elm$core$String$replace,
		'+',
		'%2B',
		A3(
			$elm$core$String$replace,
			'?',
			'%3F',
			A3(
				$elm$core$String$replace,
				'&',
				'%26',
				A3(
					$elm$core$String$replace,
					' ',
					'_',
					$elm$core$String$trim(s)))));
};
var $author$project$Sources$Wiki$apiUrls = F3(
	function (iso2, lang, place) {
		var base = 'https://' + (lang + '.wikipedia.org/w/api.php?action=parse&prop=images%7Ctext&redirects=1&format=json&page=');
		var extra = ((iso2 === 'in') && (lang === 'en')) ? _List_fromArray(
			[
				_Utils_ap(
				base,
				$author$project$Sources$Wiki$encTitle('Emblem of ' + place.b3)),
				_Utils_ap(
				base,
				$author$project$Sources$Wiki$encTitle(place.b3 + ' Municipal Corporation'))
			]) : _List_Nil;
		return A2(
			$elm$core$List$cons,
			_Utils_ap(
				base,
				$author$project$Sources$Wiki$encTitle(place.b3)),
			extra);
	});
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $author$project$Sources$Wiki$commonsFileApiUrl = function (file) {
	return 'https://' + (A2(
		$elm$core$String$join,
		'.',
		_List_fromArray(
			['commons', 'wikimedia', 'org'])) + ('/w/api.php?action=query&titles=File:' + ($author$project$Sources$Wiki$encTitle(file) + '&prop=imageinfo&iiprop=url%7Csize&format=json')));
};
var $elm$core$String$contains = _String_contains;
var $author$project$Types$Missing = 5;
var $author$project$Types$Noisy = 4;
var $author$project$Types$Good = 0;
var $author$project$Types$Low = 2;
var $author$project$Types$Medium = 1;
var $author$project$Types$VeryLow = 3;
var $elm$core$Basics$ge = _Utils_ge;
var $elm$core$String$isEmpty = function (string) {
	return string === '';
};
var $elm$core$String$toInt = _String_toInt;
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $author$project$Audit$classify = function (res) {
	if ($elm$core$String$isEmpty(res.aO) || (res.ac === '0x0')) {
		return 5;
	} else {
		if (res.ac === 'SVG') {
			return 0;
		} else {
			var _v0 = A2($elm$core$String$split, 'x', res.ac);
			if ((_v0.b && _v0.b.b) && (!_v0.b.b.b)) {
				var wS = _v0.a;
				var _v1 = _v0.b;
				var hS = _v1.a;
				var w = A2(
					$elm$core$Maybe$withDefault,
					0,
					$elm$core$String$toInt(wS));
				var h = A2(
					$elm$core$Maybe$withDefault,
					0,
					$elm$core$String$toInt(hS));
				var maxD = A2($elm$core$Basics$max, w, h);
				var ratio = (h > 0) ? (w / h) : 0;
				var isShield = (ratio >= 0.60) && (ratio <= 1.02);
				return ((ratio < 0.58) || (ratio > 1.35)) ? 4 : (((maxD >= 600) || (isShield && (maxD >= 200))) ? 0 : ((maxD >= 300) ? 1 : ((maxD >= 150) ? 2 : 3)));
			} else {
				return 2;
			}
		}
	}
};
var $author$project$Codegen$classifyGeometry = function (dim) {
	if (dim === 'SVG') {
		return _Utils_Tuple2('shield', 'svg');
	} else {
		var _v0 = A2($elm$core$String$split, 'x', dim);
		if ((_v0.b && _v0.b.b) && (!_v0.b.b.b)) {
			var wS = _v0.a;
			var _v1 = _v0.b;
			var hS = _v1.a;
			var w = A2(
				$elm$core$Maybe$withDefault,
				0,
				$elm$core$String$toInt(wS));
			var h = A2(
				$elm$core$Maybe$withDefault,
				0,
				$elm$core$String$toInt(hS));
			var maxD = A2($elm$core$Basics$max, w, h);
			var resB = (maxD >= 400) ? 'hi' : ((maxD >= 200) ? 'mid' : 'lo');
			var ratio = (h > 0) ? (w / h) : 0;
			var shape = ((ratio >= 0.72) && (ratio <= 0.98)) ? 'shield' : (((ratio > 0.98) && (ratio <= 1.15)) ? 'square' : ((ratio > 1.15) ? 'wide' : 'tall'));
			return _Utils_Tuple2(shape, resB);
		} else {
			return _Utils_Tuple2('unknown', 'lo');
		}
	}
};
var $elm$json$Json$Encode$float = _Json_wrap;
var $elm$core$Basics$compare = _Utils_compare;
var $elm$core$Dict$get = F2(
	function (targetKey, dict) {
		get:
		while (true) {
			if (dict.$ === -2) {
				return $elm$core$Maybe$Nothing;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var _v1 = A2($elm$core$Basics$compare, targetKey, key);
				switch (_v1) {
					case 0:
						var $temp$targetKey = targetKey,
							$temp$dict = left;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
					case 1:
						return $elm$core$Maybe$Just(value);
					default:
						var $temp$targetKey = targetKey,
							$temp$dict = right;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
				}
			}
		}
	});
var $elm$json$Json$Encode$list = F2(
	function (func, entries) {
		return _Json_wrap(
			A3(
				$elm$core$List$foldl,
				_Json_addEntry(func),
				_Json_emptyArray(0),
				entries));
	});
var $elm$core$Basics$not = _Basics_not;
var $elm$json$Json$Encode$null = _Json_encodeNull;
var $elm$json$Json$Encode$object = function (pairs) {
	return _Json_wrap(
		A3(
			$elm$core$List$foldl,
			F2(
				function (_v0, obj) {
					var k = _v0.a;
					var v = _v0.b;
					return A3(_Json_addField, k, v, obj);
				}),
			_Json_emptyObject(0),
			pairs));
};
var $author$project$Overrides$qualityToString = function (q) {
	switch (q) {
		case 0:
			return 'good';
		case 1:
			return 'medium';
		case 2:
			return 'low';
		case 3:
			return 'verylow';
		case 4:
			return 'noisy';
		default:
			return 'missing';
	}
};
var $author$project$Overrides$resolveQuality = F2(
	function (item, ovs) {
		var _v0 = A2($elm$core$Dict$get, item.b3, ovs.O);
		if (!_v0.$) {
			var q = _v0.a;
			return $elm$core$Maybe$Just(q);
		} else {
			var _v1 = $elm$core$String$isEmpty(item.au) ? $elm$core$Maybe$Nothing : A2($elm$core$Dict$get, item.au, ovs.ag);
			if (!_v1.$) {
				var hq = _v1.a;
				return $elm$core$Maybe$Just(hq);
			} else {
				var _v2 = A2($elm$core$Dict$get, item.cl, ovs.ao);
				if (!_v2.$) {
					var sq = _v2.a;
					return $elm$core$Maybe$Just(sq);
				} else {
					return A2($elm$core$Dict$get, item.ck, ovs.an);
				}
			}
		}
	});
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $elm$core$String$length = _String_length;
var $author$project$Codegen$sourceTag = function (r) {
	return (!$elm$core$String$isEmpty(r.E.bK)) ? 'wikidata-P94' : ((!$elm$core$String$isEmpty(r.at.aO)) ? 'wiki' : 'none');
};
var $elm$core$String$toLower = _String_toLower;
var $author$project$Codegen$ruleSignature = function (r) {
	var fileName = (!$elm$core$String$isEmpty(r.E.bK)) ? r.E.bK : A2(
		$elm$core$Maybe$withDefault,
		'',
		$elm$core$List$head(
			$elm$core$List$reverse(
				A2($elm$core$String$split, '/', r.at.aO))));
	var lower = $elm$core$String$toLower(fileName);
	var pref = function () {
		var _v2 = A2($elm$core$String$split, '_', lower);
		if (_v2.b && _v2.b.b) {
			var p = _v2.a;
			var _v3 = _v2.b;
			return (($elm$core$String$length(p) >= 2) && ($elm$core$String$length(p) <= 10)) ? (p + '_') : 'none';
		} else {
			return 'none';
		}
	}();
	var ext = function () {
		var _v0 = $elm$core$List$reverse(
			A2($elm$core$String$split, '.', lower));
		if (_v0.b && _v0.b.b) {
			var e = _v0.a;
			var _v1 = _v0.b;
			return ($elm$core$String$length(e) <= 5) ? e : 'none';
		} else {
			return 'none';
		}
	}();
	return 'src:' + ($author$project$Codegen$sourceTag(r) + ('|pref:' + (pref + ('|ext:' + ext))));
};
var $elm$json$Json$Encode$string = _Json_wrap;
var $author$project$Codegen$encodeRow = F3(
	function (ovs, hashCounts, r) {
		var rule = $author$project$Codegen$ruleSignature(r);
		var h = r.at.au;
		var isDupPlaceholder = (!$elm$core$String$isEmpty(h)) && (A2(
			$elm$core$Maybe$withDefault,
			0,
			A2($elm$core$Dict$get, h, hashCounts)) >= 2);
		var encAlt = function (a) {
			return $elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'file',
						$elm$json$Json$Encode$string(a.bT)),
						_Utils_Tuple2(
						'commons',
						$elm$json$Json$Encode$string(a.bL))
					]));
		};
		var _v0 = $author$project$Codegen$classifyGeometry(r.at.ac);
		var shape = _v0.a;
		var resB = _v0.b;
		var shapeRule = 'src:' + ($author$project$Codegen$sourceTag(r) + ('|shape:' + (shape + ('|res:' + resB))));
		var resolvedQual = function () {
			var _v1 = A2(
				$author$project$Overrides$resolveQuality,
				{au: h, b3: r.E.b3, ck: rule, cl: shapeRule},
				ovs);
			if (!_v1.$) {
				var q = _v1.a;
				return q;
			} else {
				return isDupPlaceholder ? 4 : $author$project$Audit$classify(r.at);
			}
		}();
		var localPath = ($elm$core$String$isEmpty(r.at.aO) || (resolvedQual === 5)) ? $elm$json$Json$Encode$null : $elm$json$Json$Encode$string(r.at.aO);
		var qualStr = $author$project$Overrides$qualityToString(resolvedQual);
		return $elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'name',
					$elm$json$Json$Encode$string(r.E.b3)),
					_Utils_Tuple2(
					'region',
					$elm$json$Json$Encode$string(r.E.cg)),
					_Utils_Tuple2(
					'lat',
					$elm$json$Json$Encode$float(r.E.bZ)),
					_Utils_Tuple2(
					'lon',
					$elm$json$Json$Encode$float(r.E.b0)),
					_Utils_Tuple2(
					'file',
					$elm$json$Json$Encode$string(r.E.bK)),
					_Utils_Tuple2(
					'flagFile',
					$elm$json$Json$Encode$string(r.E.bU)),
					_Utils_Tuple2(
					'tier',
					$elm$json$Json$Encode$string(r.E.aU)),
					_Utils_Tuple2('localPath', localPath),
					_Utils_Tuple2(
					'coatQuality',
					$elm$json$Json$Encode$string(qualStr)),
					_Utils_Tuple2(
					'rule',
					$elm$json$Json$Encode$string(rule)),
					_Utils_Tuple2(
					'shape',
					$elm$json$Json$Encode$string(shape)),
					_Utils_Tuple2(
					'shapeRule',
					$elm$json$Json$Encode$string(shapeRule)),
					_Utils_Tuple2(
					'contentHash',
					$elm$json$Json$Encode$string(h)),
					_Utils_Tuple2(
					'alternatives',
					A2($elm$json$Json$Encode$list, encAlt, r.bD))
				]));
	});
var $elm$core$Dict$Black = 1;
var $elm$core$Dict$RBNode_elm_builtin = F5(
	function (a, b, c, d, e) {
		return {$: -1, a: a, b: b, c: c, d: d, e: e};
	});
var $elm$core$Dict$Red = 0;
var $elm$core$Dict$balance = F5(
	function (color, key, value, left, right) {
		if ((right.$ === -1) && (!right.a)) {
			var _v1 = right.a;
			var rK = right.b;
			var rV = right.c;
			var rLeft = right.d;
			var rRight = right.e;
			if ((left.$ === -1) && (!left.a)) {
				var _v3 = left.a;
				var lK = left.b;
				var lV = left.c;
				var lLeft = left.d;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					key,
					value,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					rK,
					rV,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, left, rLeft),
					rRight);
			}
		} else {
			if ((((left.$ === -1) && (!left.a)) && (left.d.$ === -1)) && (!left.d.a)) {
				var _v5 = left.a;
				var lK = left.b;
				var lV = left.c;
				var _v6 = left.d;
				var _v7 = _v6.a;
				var llK = _v6.b;
				var llV = _v6.c;
				var llLeft = _v6.d;
				var llRight = _v6.e;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					lK,
					lV,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, key, value, lRight, right));
			} else {
				return A5($elm$core$Dict$RBNode_elm_builtin, color, key, value, left, right);
			}
		}
	});
var $elm$core$Dict$insertHelp = F3(
	function (key, value, dict) {
		if (dict.$ === -2) {
			return A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, $elm$core$Dict$RBEmpty_elm_builtin, $elm$core$Dict$RBEmpty_elm_builtin);
		} else {
			var nColor = dict.a;
			var nKey = dict.b;
			var nValue = dict.c;
			var nLeft = dict.d;
			var nRight = dict.e;
			var _v1 = A2($elm$core$Basics$compare, key, nKey);
			switch (_v1) {
				case 0:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						A3($elm$core$Dict$insertHelp, key, value, nLeft),
						nRight);
				case 1:
					return A5($elm$core$Dict$RBNode_elm_builtin, nColor, nKey, value, nLeft, nRight);
				default:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						nLeft,
						A3($elm$core$Dict$insertHelp, key, value, nRight));
			}
		}
	});
var $elm$core$Dict$insert = F3(
	function (key, value, dict) {
		var _v0 = A3($elm$core$Dict$insertHelp, key, value, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $elm$core$Dict$getMin = function (dict) {
	getMin:
	while (true) {
		if ((dict.$ === -1) && (dict.d.$ === -1)) {
			var left = dict.d;
			var $temp$dict = left;
			dict = $temp$dict;
			continue getMin;
		} else {
			return dict;
		}
	}
};
var $elm$core$Dict$moveRedLeft = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.e.d.$ === -1) && (!dict.e.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var lLeft = _v1.d;
			var lRight = _v1.e;
			var _v2 = dict.e;
			var rClr = _v2.a;
			var rK = _v2.b;
			var rV = _v2.c;
			var rLeft = _v2.d;
			var _v3 = rLeft.a;
			var rlK = rLeft.b;
			var rlV = rLeft.c;
			var rlL = rLeft.d;
			var rlR = rLeft.e;
			var rRight = _v2.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				rlK,
				rlV,
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					rlL),
				A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rlR, rRight));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v4 = dict.d;
			var lClr = _v4.a;
			var lK = _v4.b;
			var lV = _v4.c;
			var lLeft = _v4.d;
			var lRight = _v4.e;
			var _v5 = dict.e;
			var rClr = _v5.a;
			var rK = _v5.b;
			var rV = _v5.c;
			var rLeft = _v5.d;
			var rRight = _v5.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$moveRedRight = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.d.d.$ === -1) && (!dict.d.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var _v2 = _v1.d;
			var _v3 = _v2.a;
			var llK = _v2.b;
			var llV = _v2.c;
			var llLeft = _v2.d;
			var llRight = _v2.e;
			var lRight = _v1.e;
			var _v4 = dict.e;
			var rClr = _v4.a;
			var rK = _v4.b;
			var rV = _v4.c;
			var rLeft = _v4.d;
			var rRight = _v4.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				lK,
				lV,
				A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					lRight,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight)));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v5 = dict.d;
			var lClr = _v5.a;
			var lK = _v5.b;
			var lV = _v5.c;
			var lLeft = _v5.d;
			var lRight = _v5.e;
			var _v6 = dict.e;
			var rClr = _v6.a;
			var rK = _v6.b;
			var rV = _v6.c;
			var rLeft = _v6.d;
			var rRight = _v6.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$removeHelpPrepEQGT = F7(
	function (targetKey, dict, color, key, value, left, right) {
		if ((left.$ === -1) && (!left.a)) {
			var _v1 = left.a;
			var lK = left.b;
			var lV = left.c;
			var lLeft = left.d;
			var lRight = left.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				lK,
				lV,
				lLeft,
				A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, lRight, right));
		} else {
			_v2$2:
			while (true) {
				if ((right.$ === -1) && (right.a === 1)) {
					if (right.d.$ === -1) {
						if (right.d.a === 1) {
							var _v3 = right.a;
							var _v4 = right.d;
							var _v5 = _v4.a;
							return $elm$core$Dict$moveRedRight(dict);
						} else {
							break _v2$2;
						}
					} else {
						var _v6 = right.a;
						var _v7 = right.d;
						return $elm$core$Dict$moveRedRight(dict);
					}
				} else {
					break _v2$2;
				}
			}
			return dict;
		}
	});
var $elm$core$Dict$removeMin = function (dict) {
	if ((dict.$ === -1) && (dict.d.$ === -1)) {
		var color = dict.a;
		var key = dict.b;
		var value = dict.c;
		var left = dict.d;
		var lColor = left.a;
		var lLeft = left.d;
		var right = dict.e;
		if (lColor === 1) {
			if ((lLeft.$ === -1) && (!lLeft.a)) {
				var _v3 = lLeft.a;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					key,
					value,
					$elm$core$Dict$removeMin(left),
					right);
			} else {
				var _v4 = $elm$core$Dict$moveRedLeft(dict);
				if (_v4.$ === -1) {
					var nColor = _v4.a;
					var nKey = _v4.b;
					var nValue = _v4.c;
					var nLeft = _v4.d;
					var nRight = _v4.e;
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						$elm$core$Dict$removeMin(nLeft),
						nRight);
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			}
		} else {
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				key,
				value,
				$elm$core$Dict$removeMin(left),
				right);
		}
	} else {
		return $elm$core$Dict$RBEmpty_elm_builtin;
	}
};
var $elm$core$Dict$removeHelp = F2(
	function (targetKey, dict) {
		if (dict.$ === -2) {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		} else {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_cmp(targetKey, key) < 0) {
				if ((left.$ === -1) && (left.a === 1)) {
					var _v4 = left.a;
					var lLeft = left.d;
					if ((lLeft.$ === -1) && (!lLeft.a)) {
						var _v6 = lLeft.a;
						return A5(
							$elm$core$Dict$RBNode_elm_builtin,
							color,
							key,
							value,
							A2($elm$core$Dict$removeHelp, targetKey, left),
							right);
					} else {
						var _v7 = $elm$core$Dict$moveRedLeft(dict);
						if (_v7.$ === -1) {
							var nColor = _v7.a;
							var nKey = _v7.b;
							var nValue = _v7.c;
							var nLeft = _v7.d;
							var nRight = _v7.e;
							return A5(
								$elm$core$Dict$balance,
								nColor,
								nKey,
								nValue,
								A2($elm$core$Dict$removeHelp, targetKey, nLeft),
								nRight);
						} else {
							return $elm$core$Dict$RBEmpty_elm_builtin;
						}
					}
				} else {
					return A5(
						$elm$core$Dict$RBNode_elm_builtin,
						color,
						key,
						value,
						A2($elm$core$Dict$removeHelp, targetKey, left),
						right);
				}
			} else {
				return A2(
					$elm$core$Dict$removeHelpEQGT,
					targetKey,
					A7($elm$core$Dict$removeHelpPrepEQGT, targetKey, dict, color, key, value, left, right));
			}
		}
	});
var $elm$core$Dict$removeHelpEQGT = F2(
	function (targetKey, dict) {
		if (dict.$ === -1) {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_eq(targetKey, key)) {
				var _v1 = $elm$core$Dict$getMin(right);
				if (_v1.$ === -1) {
					var minKey = _v1.b;
					var minValue = _v1.c;
					return A5(
						$elm$core$Dict$balance,
						color,
						minKey,
						minValue,
						left,
						$elm$core$Dict$removeMin(right));
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			} else {
				return A5(
					$elm$core$Dict$balance,
					color,
					key,
					value,
					left,
					A2($elm$core$Dict$removeHelp, targetKey, right));
			}
		} else {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		}
	});
var $elm$core$Dict$remove = F2(
	function (key, dict) {
		var _v0 = A2($elm$core$Dict$removeHelp, key, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $elm$core$Dict$update = F3(
	function (targetKey, alter, dictionary) {
		var _v0 = alter(
			A2($elm$core$Dict$get, targetKey, dictionary));
		if (!_v0.$) {
			var value = _v0.a;
			return A3($elm$core$Dict$insert, targetKey, value, dictionary);
		} else {
			return A2($elm$core$Dict$remove, targetKey, dictionary);
		}
	});
var $author$project$Codegen$emitPlacesJson = F2(
	function (ovs, rows) {
		var hashCounts = A3(
			$elm$core$List$foldl,
			F2(
				function (r, acc) {
					return $elm$core$String$isEmpty(r.at.au) ? acc : A3(
						$elm$core$Dict$update,
						r.at.au,
						function (v) {
							return $elm$core$Maybe$Just(
								A2($elm$core$Maybe$withDefault, 0, v) + 1);
						},
						acc);
				}),
			$elm$core$Dict$empty,
			rows);
		return A2(
			$elm$json$Json$Encode$encode,
			2,
			A2(
				$elm$json$Json$Encode$list,
				A2($author$project$Codegen$encodeRow, ovs, hashCounts),
				rows)) + '\n';
	});
var $elm$core$Dict$foldl = F3(
	function (func, acc, dict) {
		foldl:
		while (true) {
			if (dict.$ === -2) {
				return acc;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldl, func, acc, left)),
					$temp$dict = right;
				func = $temp$func;
				acc = $temp$acc;
				dict = $temp$dict;
				continue foldl;
			}
		}
	});
var $elm$json$Json$Encode$dict = F3(
	function (toKey, toValue, dictionary) {
		return _Json_wrap(
			A3(
				$elm$core$Dict$foldl,
				F3(
					function (key, value, obj) {
						return A3(
							_Json_addField,
							toKey(key),
							toValue(value),
							obj);
					}),
				_Json_emptyObject(0),
				dictionary));
	});
var $elm$json$Json$Encode$int = _Json_wrap;
var $author$project$Learn$encodeWeights = function (w) {
	var encBucket = function (b) {
		return $elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'prefixes',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$int, b.B)),
					_Utils_Tuple2(
					'exts',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$int, b.z)),
					_Utils_Tuple2(
					'shapes',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$int, b.C)),
					_Utils_Tuple2(
					'sources',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$int, b.t)),
					_Utils_Tuple2(
					'tokens',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$int, b.J))
				]));
	};
	return A2(
		$elm$json$Json$Encode$encode,
		2,
		$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'global',
					encBucket(w.G)),
					_Utils_Tuple2(
					'byIso',
					A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, encBucket, w.F))
				]))) + '\n';
};
var $author$project$Sources$Wiki$localFileApiUrl = F2(
	function (lang, file) {
		return 'https://' + (lang + ('.wikipedia.org/w/api.php?action=query&titles=File:' + ($author$project$Sources$Wiki$encTitle(file) + '&prop=imageinfo&iiprop=url%7Csize&format=json')));
	});
var $author$project$Main$expandFileUrls = F2(
	function (langs, files) {
		return A2(
			$elm$core$List$concatMap,
			function (fn) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(
						fn,
						$author$project$Sources$Wiki$commonsFileApiUrl(fn)),
					A2(
						$elm$core$List$map,
						function (l) {
							return _Utils_Tuple2(
								fn,
								A2($author$project$Sources$Wiki$localFileApiUrl, l, fn));
						},
						langs));
			},
			files);
	});
var $elm$core$String$endsWith = _String_endsWith;
var $author$project$Main$sendCommand = _Platform_outgoingPort('sendCommand', $elm$core$Basics$identity);
var $author$project$Main$fetchCmd = F5(
	function (mode, jid, url, altIdx, model) {
		return $author$project$Main$sendCommand(
			$elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'type',
						$elm$json$Json$Encode$string(mode)),
						_Utils_Tuple2(
						'jid',
						$elm$json$Json$Encode$string(jid)),
						_Utils_Tuple2(
						'url',
						$elm$json$Json$Encode$string(url)),
						_Utils_Tuple2(
						'altIdx',
						$elm$json$Json$Encode$int(altIdx)),
						_Utils_Tuple2(
						'done',
						$elm$json$Json$Encode$int(model.ad)),
						_Utils_Tuple2(
						'total',
						$elm$json$Json$Encode$int(
							$elm$core$List$length(model.bk) * 2)),
						_Utils_Tuple2(
						'dir',
						$elm$json$Json$Encode$string(
							A2($elm$core$String$endsWith, ':coa', jid) ? 'media/coats' : 'media/flags')),
						_Utils_Tuple2(
						'slug',
						$elm$json$Json$Encode$string(
							A2(
								$elm$core$Maybe$withDefault,
								'',
								$elm$core$List$head(
									A2($elm$core$String$split, ':', jid)))))
					])));
	});
var $elm$core$List$maybeCons = F3(
	function (f, mx, xs) {
		var _v0 = f(mx);
		if (!_v0.$) {
			var x = _v0.a;
			return A2($elm$core$List$cons, x, xs);
		} else {
			return xs;
		}
	});
var $elm$core$List$filterMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			$elm$core$List$maybeCons(f),
			_List_Nil,
			xs);
	});
var $elm$core$List$filter = F2(
	function (isGood, list) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, xs) {
					return isGood(x) ? A2($elm$core$List$cons, x, xs) : xs;
				}),
			_List_Nil,
			list);
	});
var $elm$core$Basics$round = _Basics_round;
var $elm$core$String$toUpper = _String_toUpper;
var $author$project$Audit$formatSummary = F2(
	function (iso2, rows) {
		var towns = A2(
			$elm$core$List$filter,
			function (r) {
				return (r.E.aU === 'town') || (r.E.aU === 'city');
			},
			rows);
		var tot = $elm$core$List$length(rows);
		var pct = F2(
			function (n, d) {
				return (!d) ? '0%' : ($elm$core$String$fromInt(
					$elm$core$Basics$round((n * 100) / d)) + '%');
			});
		var goodTowns = $elm$core$List$length(
			A2(
				$elm$core$List$filter,
				function (r) {
					return !$author$project$Audit$classify(r.at);
				},
				towns));
		var goodAll = $elm$core$List$length(
			A2(
				$elm$core$List$filter,
				function (r) {
					return !$author$project$Audit$classify(r.at);
				},
				rows));
		return '[' + ($elm$core$String$toUpper(iso2) + ('] places: ' + ($elm$core$String$fromInt(tot) + (' | good coats: ' + ($elm$core$String$fromInt(goodAll) + (' (' + (A2(pct, goodAll, tot) + (')' + (' | towns: ' + ($elm$core$String$fromInt(goodTowns) + ('/' + ($elm$core$String$fromInt(
			$elm$core$List$length(towns)) + (' (' + (A2(
			pct,
			goodTowns,
			$elm$core$List$length(towns)) + ')'))))))))))))));
	});
var $author$project$Overrides$getMediaOverride = F3(
	function (kind, slug, ovs) {
		return A2(
			$elm$core$Dict$get,
			_Utils_Tuple2(
				slug,
				(!kind) ? 'coa' : 'flag'),
			ovs.ak);
	});
var $elm$core$Dict$member = F2(
	function (key, dict) {
		var _v0 = A2($elm$core$Dict$get, key, dict);
		if (!_v0.$) {
			return true;
		} else {
			return false;
		}
	});
var $author$project$Overrides$hasPlaceOverride = F2(
	function (name, ovs) {
		return A2($elm$core$Dict$member, name, ovs.O);
	});
var $elm$core$Dict$isEmpty = function (dict) {
	if (dict.$ === -2) {
		return true;
	} else {
		return false;
	}
};
var $elm$core$List$isEmpty = function (xs) {
	if (!xs.b) {
		return true;
	} else {
		return false;
	}
};
var $author$project$Overrides$isExplicitGood = F2(
	function (name, ovs) {
		return _Utils_eq(
			A2($elm$core$Dict$get, name, ovs.O),
			$elm$core$Maybe$Just(0));
	});
var $elm$core$Maybe$map = F2(
	function (f, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return $elm$core$Maybe$Just(
				f(value));
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$core$Maybe$map2 = F3(
	function (func, ma, mb) {
		if (ma.$ === 1) {
			return $elm$core$Maybe$Nothing;
		} else {
			var a = ma.a;
			if (mb.$ === 1) {
				return $elm$core$Maybe$Nothing;
			} else {
				var b = mb.a;
				return $elm$core$Maybe$Just(
					A2(func, a, b));
			}
		}
	});
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $elm$core$List$any = F2(
	function (isOkay, list) {
		any:
		while (true) {
			if (!list.b) {
				return false;
			} else {
				var x = list.a;
				var xs = list.b;
				if (isOkay(x)) {
					return true;
				} else {
					var $temp$isOkay = isOkay,
						$temp$list = xs;
					isOkay = $temp$isOkay;
					list = $temp$list;
					continue any;
				}
			}
		}
	});
var $elm$core$List$member = F2(
	function (x, xs) {
		return A2(
			$elm$core$List$any,
			function (a) {
				return _Utils_eq(a, x);
			},
			xs);
	});
var $author$project$Sources$Wiki$countryPrefixes = F2(
	function (iso2, slug) {
		switch (iso2) {
			case 'de':
				return _List_fromArray(
					['DEU_' + (slug + '_COA'), 'Wappen_' + slug, 'Wappen_von_' + slug]);
			case 'at':
				return _List_fromArray(
					['AUT_' + (slug + '_COA'), 'Wappen_' + slug]);
			case 'ch':
				return _List_fromArray(
					[slug + '_blazon', 'Wappen_' + slug, 'Armoiries_' + slug]);
			case 'it':
				return _List_fromArray(
					[slug + '-Stemma', 'Stemma_di_' + slug]);
			case 'es':
				return _List_fromArray(
					['Escudo_de_' + slug, 'Escudo_de_armas_de_' + slug]);
			case 'pt':
				return _List_fromArray(
					['Brasão_de_' + slug, 'Brasao_de_' + slug]);
			case 'br':
				return _List_fromArray(
					['Brasão_de_' + slug, 'Brasao_de_' + slug]);
			case 'fr':
				return _List_fromArray(
					['Blason_ville_fr_' + slug, 'Blason_' + slug]);
			case 'nl':
				return _List_fromArray(
					['Wapen_van_' + slug, slug + '_wapen']);
			case 'be':
				return _List_fromArray(
					['Wapen_van_' + slug, 'Blason_' + slug]);
			case 'no':
				return _List_fromArray(
					[slug + '_komm', 'Coat_of_arms_of_' + slug]);
			case 'se':
				return _List_fromArray(
					[slug + '_vapen', 'Coat_of_arms_of_' + slug]);
			case 'fi':
				return _List_fromArray(
					[slug + '.vaakuna', slug + '_vaakuna']);
			case 'dk':
				return _List_fromArray(
					[slug + '_Kommune_våben', 'Coat_of_arms_of_' + slug]);
			case 'ua':
				return _List_fromArray(
					['Coat_of_arms_of_' + slug, 'Герб_' + slug]);
			case 'bg':
				return _List_fromArray(
					['Герб_на_' + slug, 'Coat_of_arms_of_' + slug]);
			case 'gb':
				return _List_fromArray(
					['Arms_of_' + slug, 'Coat_of_arms_of_' + slug, 'Coat_of_arms_of_the_City_of_' + slug]);
			case 'au':
				return _List_fromArray(
					['Coat_of_arms_of_' + slug, 'Coat_of_arms_of_the_City_of_' + slug, 'Arms_of_' + slug]);
			case 'ca':
				return _List_fromArray(
					['Arms_of_' + slug, 'Coat_of_arms_of_' + slug, 'Coat_of_arms_of_the_City_of_' + slug]);
			case 'nz':
				return _List_fromArray(
					['Coat_of_arms_of_' + slug, 'Coat_of_arms_of_the_City_of_' + slug]);
			case 'us':
				return _List_fromArray(
					['Seal_of_' + slug, 'Coat_of_arms_of_' + slug, 'Emblem_of_' + slug]);
			case 'in':
				return _List_fromArray(
					['Emblem_of_' + slug, 'Seal_of_' + slug, 'Logo_of_' + slug]);
			case 'jp':
				return _List_fromArray(
					['Emblem_of_' + slug, 'Symbol_of_' + slug]);
			default:
				return A2(
					$elm$core$List$member,
					iso2,
					_List_fromArray(
						['ar', 'cl', 'co', 'cr', 'cu', 'do', 'ec', 'gt', 'hn', 'mx', 'ni', 'pa', 'pe', 'py', 'sv', 'uy', 've'])) ? _List_fromArray(
					['Escudo_de_' + slug]) : _List_Nil;
		}
	});
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $elm$core$List$sortBy = _List_sortBy;
var $elm$core$List$takeReverse = F3(
	function (n, list, kept) {
		takeReverse:
		while (true) {
			if (n <= 0) {
				return kept;
			} else {
				if (!list.b) {
					return kept;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs,
						$temp$kept = A2($elm$core$List$cons, x, kept);
					n = $temp$n;
					list = $temp$list;
					kept = $temp$kept;
					continue takeReverse;
				}
			}
		}
	});
var $elm$core$List$takeTailRec = F2(
	function (n, list) {
		return $elm$core$List$reverse(
			A3($elm$core$List$takeReverse, n, list, _List_Nil));
	});
var $elm$core$List$takeFast = F3(
	function (ctr, n, list) {
		if (n <= 0) {
			return _List_Nil;
		} else {
			var _v0 = _Utils_Tuple2(n, list);
			_v0$1:
			while (true) {
				_v0$5:
				while (true) {
					if (!_v0.b.b) {
						return list;
					} else {
						if (_v0.b.b.b) {
							switch (_v0.a) {
								case 1:
									break _v0$1;
								case 2:
									var _v2 = _v0.b;
									var x = _v2.a;
									var _v3 = _v2.b;
									var y = _v3.a;
									return _List_fromArray(
										[x, y]);
								case 3:
									if (_v0.b.b.b.b) {
										var _v4 = _v0.b;
										var x = _v4.a;
										var _v5 = _v4.b;
										var y = _v5.a;
										var _v6 = _v5.b;
										var z = _v6.a;
										return _List_fromArray(
											[x, y, z]);
									} else {
										break _v0$5;
									}
								default:
									if (_v0.b.b.b.b && _v0.b.b.b.b.b) {
										var _v7 = _v0.b;
										var x = _v7.a;
										var _v8 = _v7.b;
										var y = _v8.a;
										var _v9 = _v8.b;
										var z = _v9.a;
										var _v10 = _v9.b;
										var w = _v10.a;
										var tl = _v10.b;
										return (ctr > 1000) ? A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A2($elm$core$List$takeTailRec, n - 4, tl))))) : A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A3($elm$core$List$takeFast, ctr + 1, n - 4, tl)))));
									} else {
										break _v0$5;
									}
							}
						} else {
							if (_v0.a === 1) {
								break _v0$1;
							} else {
								break _v0$5;
							}
						}
					}
				}
				return list;
			}
			var _v1 = _v0.b;
			var x = _v1.a;
			return _List_fromArray(
				[x]);
		}
	});
var $elm$core$List$take = F2(
	function (n, list) {
		return A3($elm$core$List$takeFast, 0, n, list);
	});
var $author$project$Sources$Wiki$prefixApiUrls = F5(
	function (iso2, iso3, cfgPrefixes, weights, place) {
		var slugUnder = A3($elm$core$String$replace, ' ', '_', place.b3);
		var searchQ = '\"' + (place.b3 + '\" (COA OR coat OR arms OR emblem OR seal OR logo OR symbol OR wappen OR blason OR herb OR escudo OR stemma OR crest OR gerb OR vapp OR grb OR cimer)');
		var searchUrl = 'https://' + (A2(
			$elm$core$String$join,
			'.',
			_List_fromArray(
				['commons', 'wikimedia', 'org'])) + ('/w/api.php?action=query' + ('&list=search&srnamespace=6&srlimit=10&format=json&srsearch=' + $author$project$Sources$Wiki$encTitle(searchQ))));
		var learnedPrefs = A2(
			$elm$core$Maybe$withDefault,
			_List_Nil,
			A2(
				$elm$core$Maybe$map,
				A2(
					$elm$core$Basics$composeR,
					function ($) {
						return $.B;
					},
					A2(
						$elm$core$Basics$composeR,
						$elm$core$Dict$toList,
						A2(
							$elm$core$Basics$composeR,
							$elm$core$List$filter(
								function (_v0) {
									var w = _v0.b;
									return w > 0;
								}),
							A2(
								$elm$core$Basics$composeR,
								$elm$core$List$sortBy(
									function (_v1) {
										var w = _v1.b;
										return -w;
									}),
								A2(
									$elm$core$Basics$composeR,
									$elm$core$List$take(2),
									$elm$core$List$map(
										function (_v2) {
											var p = _v2.a;
											return _Utils_ap(p, slugUnder);
										})))))),
				A2($elm$core$Dict$get, iso2, weights.F)));
		var defaults = _Utils_ap(
			$elm$core$String$isEmpty(iso3) ? _List_Nil : _List_fromArray(
				[
					$elm$core$String$toUpper(iso3) + ('_' + slugUnder)
				]),
			_List_fromArray(
				['Coat_of_Arms_of_' + slugUnder, 'Emblem_of_' + slugUnder, 'Seal_of_' + slugUnder, 'Logo_of_' + slugUnder, 'Symbol_of_' + slugUnder, slugUnder + '_']));
		var configured = A2(
			$elm$core$List$map,
			function (tpl) {
				return A3(
					$elm$core$String$replace,
					'{place_lower}',
					$elm$core$String$toLower(slugUnder),
					A3($elm$core$String$replace, '{place}', slugUnder, tpl));
			},
			cfgPrefixes);
		var uniquePrefs = A2(
			$elm$core$List$take,
			4,
			A3(
				$elm$core$List$foldl,
				F2(
					function (x, acc) {
						return A2($elm$core$List$member, x, acc) ? acc : _Utils_ap(
							acc,
							_List_fromArray(
								[x]));
					}),
				_List_Nil,
				_Utils_ap(
					configured,
					_Utils_ap(
						A2($author$project$Sources$Wiki$countryPrefixes, iso2, slugUnder),
						_Utils_ap(learnedPrefs, defaults)))));
		var prefixUrls = A2(
			$elm$core$List$map,
			function (p) {
				return 'https://' + (A2(
					$elm$core$String$join,
					'.',
					_List_fromArray(
						['commons', 'wikimedia', 'org'])) + ('/w/api.php?action=query' + ('&list=allimages&aiprefix=' + ($author$project$Sources$Wiki$encTitle(p) + '&ailimit=6&format=json'))));
			},
			uniquePrefs);
		return _Utils_ap(
			prefixUrls,
			_List_fromArray(
				[searchUrl]));
	});
var $elm$core$String$map = _String_map;
var $elm$core$String$words = _String_words;
var $author$project$Sources$Wiki$hasHeraldicToken = function (fn) {
	var toks = $elm$core$String$words(
		A2(
			$elm$core$String$map,
			function (c) {
				return $elm$core$Char$isAlphaNum(c) ? c : ' ';
			},
			$elm$core$String$toLower(fn)));
	var shortKeys = _List_fromArray(
		['coa', 'erb', 'grb', 'komm']);
	var longKeys = _List_fromArray(
		['coat', 'emblem', 'seal', 'symbol', 'chapter', 'znak', 'crest', 'wappen', 'herb', 'blason', 'escudo', 'stemma', 'arma', 'gerb', 'vapen', 'vaakun', 'vapp', 'erbonis', 'herbas', 'brasao', 'brasão', 'cimer', 'címer', '章']);
	return A2(
		$elm$core$List$any,
		function (k) {
			return A2($elm$core$List$member, k, toks);
		},
		shortKeys) || A2(
		$elm$core$List$any,
		function (k) {
			return A2(
				$elm$core$String$contains,
				k,
				$elm$core$String$toLower(fn));
		},
		longKeys);
};
var $author$project$Sources$Wiki$isIgnored = function (fn) {
	var l = $elm$core$String$toLower(fn);
	return A2(
		$elm$core$List$any,
		function (bad) {
			return A2($elm$core$String$contains, bad, l);
		},
		_List_fromArray(
			['commons-logo', 'wikimedia', 'wikidata', 'wikivoyage', 'wikisource', 'question_book', 'red_pog', 'oojs_ui', 'nuvola_', 'ambox', 'edit-ltr', 'cc_by', 'arrow', 'disambig', 'blank', 'locator', 'location', 'karte', 'mapa', 'harita', 'districts', 'monument', 'church', 'ratusz', 'rathaus', 'station', 'panorama', 'coat_of_arms_of_none', 'emblem_of_india', 'lion_capital_of_ashoka', 'government_of_india', 'symbol_', 'portal-puzzle', 'portal_puzzle', 'folder_hexagonal', 'padlock', 'wikiversity', 'wikiquote', 'wikibooks', 'wiktionary', 'wikinews', 'speaker_icon', 'loudspeaker', 'ambox', 'stub_icon', 'zastupitelstvo', 'linka_', 'city_parts', 'zamok', 'zámok', 'hrad']));
};
var $author$project$Learn$extractTokens = function (fn) {
	return A2(
		$elm$core$List$filter,
		function (t) {
			return ($elm$core$String$length(t) >= 3) && (($elm$core$String$length(t) <= 12) && (!A2(
				$elm$core$List$member,
				t,
				_List_fromArray(
					['svg', 'png', 'jpg', 'jpeg', 'the', 'and', 'of', 'file']))));
		},
		$elm$core$String$words(
			A2(
				$elm$core$String$map,
				function (c) {
					return $elm$core$Char$isAlphaNum(c) ? c : ' ';
				},
				$elm$core$String$toLower(fn))));
};
var $author$project$Learn$getExt = function (fn) {
	var _v0 = $elm$core$List$reverse(
		A2(
			$elm$core$String$split,
			'.',
			$elm$core$String$toLower(fn)));
	if (_v0.b && _v0.b.b) {
		var ext = _v0.a;
		var _v1 = _v0.b;
		return ext;
	} else {
		return '';
	}
};
var $author$project$Learn$getPrefix = function (fn) {
	var parts = A2(
		$elm$core$String$split,
		'_',
		$elm$core$String$toLower(fn));
	if (parts.b && parts.b.b) {
		if (parts.b.b.b) {
			var a = parts.a;
			var _v1 = parts.b;
			var b = _v1.a;
			var _v2 = _v1.b;
			return (($elm$core$String$length(a) >= 2) && (($elm$core$String$length(a) <= 12) && (($elm$core$String$length(b) >= 2) && ($elm$core$String$length(b) <= 6)))) ? (a + ('_' + (b + '_'))) : ((($elm$core$String$length(a) >= 2) && ($elm$core$String$length(a) <= 12)) ? (a + '_') : '');
		} else {
			var a = parts.a;
			var _v3 = parts.b;
			return (($elm$core$String$length(a) >= 2) && ($elm$core$String$length(a) <= 12)) ? (a + '_') : '';
		}
	} else {
		return '';
	}
};
var $elm$core$List$sum = function (numbers) {
	return A3($elm$core$List$foldl, $elm$core$Basics$add, 0, numbers);
};
var $author$project$Learn$scoreRichCandidate = F5(
	function (weights, iso2, src, shape, filename) {
		var toks = $author$project$Learn$extractTokens(filename);
		var pref = $author$project$Learn$getPrefix(filename);
		var ext = $author$project$Learn$getExt(filename);
		var scoreFrom = function (b) {
			var tokBonus = function (w) {
				return (w / 4) | 0;
			}(
				$elm$core$List$sum(
					A2(
						$elm$core$List$filterMap,
						function (t) {
							return A2($elm$core$Dict$get, t, b.J);
						},
						toks)));
			var srcBonus = function (w) {
				return (w / 4) | 0;
			}(
				A2(
					$elm$core$Maybe$withDefault,
					0,
					A2($elm$core$Dict$get, src, b.t)));
			var shieldBonus = function (w) {
				return (w / 4) | 0;
			}(
				A2(
					$elm$core$Maybe$withDefault,
					0,
					A2($elm$core$Dict$get, shape, b.C)));
			return (((A2(
				$elm$core$Maybe$withDefault,
				0,
				A2($elm$core$Dict$get, ext, b.z)) + A2(
				$elm$core$Maybe$withDefault,
				0,
				A2($elm$core$Dict$get, pref, b.B))) + shieldBonus) + srcBonus) + tokBonus;
		};
		var isoScore = A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Maybe$map,
				scoreFrom,
				A2($elm$core$Dict$get, iso2, weights.F)));
		return scoreFrom(weights.G) + isoScore;
	});
var $author$project$Learn$scoreCandidate = F3(
	function (weights, iso2, filename) {
		return A5($author$project$Learn$scoreRichCandidate, weights, iso2, 'wiki', 'shield', filename);
	});
var $elm$core$String$startsWith = _String_startsWith;
var $author$project$Sources$Wiki$rankFiles = F5(
	function (iso2, iso3, weights, place, files) {
		var cleanPlace = $elm$core$String$toLower(
			A3($elm$core$String$replace, ' ', '_', place.b3));
		var scoreOne = function (fn) {
			var l = $elm$core$String$toLower(fn);
			var logoP = A2($elm$core$String$contains, 'logo', l) ? ((iso2 === 'in') ? 15 : (-20)) : 0;
			var neighP = A2(
				$elm$core$List$any,
				function (prep) {
					return A2(
						$elm$core$String$contains,
						_Utils_ap(prep, cleanPlace),
						l);
				},
				_List_fromArray(
					['bei_', 'am_', 'an_der_', 'im_', 'ob_', 'pod_', 'nad_', '(landkreis_'])) ? (-120) : 0;
			var placeB = (($elm$core$String$length(cleanPlace) >= 3) && A2($elm$core$String$contains, cleanPlace, l)) ? 45 : 0;
			var isoB = ((!$elm$core$String$isEmpty(iso3)) && (A2(
				$elm$core$String$startsWith,
				$elm$core$String$toLower(iso3) + '_',
				l) && A2($elm$core$String$contains, '_coa.', l))) ? 80 : 0;
			var herB = $author$project$Sources$Wiki$hasHeraldicToken(l) ? 55 : 0;
			var extB = A2($elm$core$String$endsWith, '.svg', l) ? 40 : (A2($elm$core$String$endsWith, '.png', l) ? 20 : 0);
			return (((((extB + isoB) + herB) + logoP) + placeB) + neighP) + A3($author$project$Learn$scoreCandidate, weights, iso2, fn);
		};
		return A2(
			$elm$core$List$take,
			9,
			A2(
				$elm$core$List$sortBy,
				function (fn) {
					return -scoreOne(fn);
				},
				A3(
					$elm$core$List$foldl,
					F2(
						function (x, acc) {
							return A2($elm$core$List$member, x, acc) ? acc : _Utils_ap(
								acc,
								_List_fromArray(
									[x]));
						}),
					_List_Nil,
					A2(
						$elm$core$List$filter,
						A2($elm$core$Basics$composeL, $elm$core$Basics$not, $author$project$Sources$Wiki$isIgnored),
						files))));
	});
var $author$project$Main$recordResult = F5(
	function (p, kind, res, alts, model) {
		var _v0 = A2(
			$elm$core$Maybe$withDefault,
			_Utils_Tuple2($elm$core$Maybe$Nothing, $elm$core$Maybe$Nothing),
			A2($elm$core$Dict$get, p.bq, model.U));
		var coa = _v0.a;
		var flag = _v0.b;
		var prevScore = A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Maybe$map,
				A2(
					$elm$core$Basics$composeR,
					$elm$core$Tuple$first,
					function ($) {
						return $.d;
					}),
				coa));
		var isNewGood = (!kind) && ((res.d >= 360000) && (prevScore < 360000));
		var nextGood = model.af + (isNewGood ? 1 : 0);
		var nextPending = (_Utils_cmp(nextGood, model.W) > -1) ? _List_Nil : model.N;
		var updated = (!kind) ? _Utils_Tuple2(
			$elm$core$Maybe$Just(
				_Utils_Tuple2(res, alts)),
			flag) : _Utils_Tuple2(
			coa,
			$elm$core$Maybe$Just(res));
		return _Utils_update(
			model,
			{
				ad: model.ad + 1,
				af: nextGood,
				N: nextPending,
				U: A3($elm$core$Dict$insert, p.bq, updated, model.U)
			});
	});
var $elm$core$Dict$sizeHelp = F2(
	function (n, dict) {
		sizeHelp:
		while (true) {
			if (dict.$ === -2) {
				return n;
			} else {
				var left = dict.d;
				var right = dict.e;
				var $temp$n = A2($elm$core$Dict$sizeHelp, n + 1, right),
					$temp$dict = left;
				n = $temp$n;
				dict = $temp$dict;
				continue sizeHelp;
			}
		}
	});
var $elm$core$Dict$size = function (dict) {
	return A2($elm$core$Dict$sizeHelp, 0, dict);
};
var $elm$core$String$fromFloat = _String_fromNumber;
var $author$project$Audit$toAuditTsv = function (rows) {
	var header = 'name\tregion\tlat\tlon\ttier\tcoa_file\tcoa_url\tcoa_dim\tflag_file\tflag_url\tflag_dim';
	var formatRow = function (r) {
		return A2(
			$elm$core$String$join,
			'\t',
			_List_fromArray(
				[
					r.E.b3,
					r.E.cg,
					$elm$core$String$fromFloat(r.E.bZ),
					$elm$core$String$fromFloat(r.E.b0),
					r.E.aU,
					r.E.bK,
					r.at.aO,
					r.at.ac,
					r.E.bU,
					r.a3.aO,
					r.a3.ac
				]));
	};
	return A2(
		$elm$core$String$join,
		'\n',
		A2(
			$elm$core$List$cons,
			header,
			A2($elm$core$List$map, formatRow, rows))) + '\n';
};
var $author$project$Main$completeJob = F3(
	function (jid, job, model) {
		return A2(
			$author$project$Main$fillPool,
			_List_Nil,
			A5(
				$author$project$Main$recordResult,
				job.E,
				job.bb,
				job.y,
				job.x,
				_Utils_update(
					model,
					{
						g: A2($elm$core$Dict$remove, jid, model.g)
					})));
	});
var $author$project$Main$fillPool = F2(
	function (cmds, model) {
		fillPool:
		while (true) {
			if ($elm$core$Dict$size(model.g) >= 24) {
				return _Utils_Tuple2(
					model,
					$elm$core$Platform$Cmd$batch(cmds));
			} else {
				var _v7 = model.N;
				if (_v7.b) {
					var _v8 = _v7.a;
					var p = _v8.a;
					var kind = _v8.b;
					var rest = _v7.b;
					var overLimit = (model.T > 0) && (_Utils_cmp(model.V, model.T) > -1);
					var kStr = (!kind) ? 'coa' : 'flag';
					var jid = p.bq + (':' + kStr);
					var existingAlts = (!kind) ? A2(
						$elm$core$Maybe$withDefault,
						_List_Nil,
						A2($elm$core$Dict$get, p.bq, model.aG)) : _List_Nil;
					var cached = A2(
						$elm$core$Dict$get,
						_Utils_Tuple2(kStr, p.bq),
						model.aH);
					var best = {
						au: A2(
							$elm$core$Maybe$withDefault,
							'',
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.au;
								},
								cached)),
						ac: A2(
							$elm$core$Maybe$withDefault,
							'0x0',
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.ac;
								},
								cached)),
						aO: A2(
							$elm$core$Maybe$withDefault,
							'',
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.aO;
								},
								cached)),
						d: A2(
							$elm$core$Maybe$withDefault,
							0,
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.d;
								},
								cached))
					};
					var isAlreadyGood = (best.d >= 360000) || A2($author$project$Overrides$isExplicitGood, p.b3, model.aN);
					var isManualLocked = (!kind) && ((best.d > 0) && A2($author$project$Overrides$hasPlaceOverride, p.b3, model.aN));
					var wfile = isManualLocked ? '' : ((!kind) ? p.bK : p.bU);
					var direct = A2(
						$elm$core$List$filterMap,
						$elm$core$Basics$identity,
						_List_fromArray(
							[
								A3($author$project$Overrides$getMediaOverride, kind, p.bq, model.aN),
								$elm$core$String$isEmpty(wfile) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
								$author$project$Sources$Wiki$commonsFileApiUrl(wfile))
							]));
					var job = {
						x: existingAlts,
						y: best,
						aa: wfile,
						bb: kind,
						E: p,
						I: $elm$core$String$isEmpty(wfile) ? _List_Nil : _List_fromArray(
							[wfile]),
						n: isManualLocked ? $author$project$Main$CheckHomepageUrls(_List_Nil) : $author$project$Main$CheckDirect(direct)
					};
					var skipNet = model.am || (overLimit || (((!model.aq) && (best.d > 0)) || isAlreadyGood));
					if (skipNet) {
						var $temp$cmds = cmds,
							$temp$model = A5(
							$author$project$Main$recordResult,
							p,
							kind,
							best,
							existingAlts,
							_Utils_update(
								model,
								{N: rest}));
						cmds = $temp$cmds;
						model = $temp$model;
						continue fillPool;
					} else {
						var nextStarted = (!kind) ? (model.V + 1) : model.V;
						var _v9 = A3(
							$author$project$Main$stepJob,
							jid,
							job,
							_Utils_update(
								model,
								{N: rest, V: nextStarted}));
						var mNext = _v9.a;
						var cmd = _v9.b;
						var $temp$cmds = A2($elm$core$List$cons, cmd, cmds),
							$temp$model = mNext;
						cmds = $temp$cmds;
						model = $temp$model;
						continue fillPool;
					}
				} else {
					if ($elm$core$Dict$isEmpty(model.g) && $elm$core$List$isEmpty(cmds)) {
						var rankRow = function (r) {
							return (r.at.d >= 100000000) ? 0 : ((r.at.d >= 360000) ? 1 : ((r.at.d >= 90000) ? 2 : ((r.at.d >= 22500) ? 3 : ((r.at.d > 1) ? 4 : ((r.at.d === 1) ? 5 : 6)))));
						};
						var ordered = A2(
							$elm$core$List$sortBy,
							function (r) {
								return _Utils_Tuple3(
									rankRow(r),
									(r.E.aU === 'town') ? 0 : 1,
									r.E.b3);
							},
							A2(
								$elm$core$List$filterMap,
								function (p) {
									return A2(
										$elm$core$Maybe$andThen,
										function (_v11) {
											var c = _v11.a;
											var f = _v11.b;
											return A3(
												$elm$core$Maybe$map2,
												F2(
													function (_v12, flag) {
														var coa = _v12.a;
														var alts = _v12.b;
														return {bD: alts, at: coa, a3: flag, E: p};
													}),
												c,
												f);
										},
										A2($elm$core$Dict$get, p.bq, model.U));
								},
								model.bk));
						return _Utils_Tuple2(
							model,
							$author$project$Main$sendCommand(
								$elm$json$Json$Encode$object(
									_List_fromArray(
										[
											_Utils_Tuple2(
											'type',
											$elm$json$Json$Encode$string('finish')),
											_Utils_Tuple2(
											'auditTsv',
											$elm$json$Json$Encode$string(
												$author$project$Audit$toAuditTsv(ordered))),
											_Utils_Tuple2(
											'placesJson',
											$elm$json$Json$Encode$string(
												A2($author$project$Codegen$emitPlacesJson, model.aN, ordered))),
											_Utils_Tuple2(
											'weightsJson',
											$elm$json$Json$Encode$string(
												$author$project$Learn$encodeWeights(model.ar))),
											_Utils_Tuple2(
											'summary',
											$elm$json$Json$Encode$string(
												A2($author$project$Audit$formatSummary, model.a9, ordered))),
											_Utils_Tuple2(
											'newDups',
											A2(
												$elm$json$Json$Encode$list,
												function (_v10) {
													var k = _v10.a;
													var v = _v10.b;
													return A2(
														$elm$json$Json$Encode$list,
														$elm$json$Json$Encode$string,
														_List_fromArray(
															[k, v]));
												},
												model.b5))
										]))));
					} else {
						return _Utils_Tuple2(
							model,
							$elm$core$Platform$Cmd$batch(cmds));
					}
				}
			}
		}
	});
var $author$project$Main$stepJob = F3(
	function (jid, job, model) {
		stepJob:
		while (true) {
			var maxAlts = (model.af >= 1000) ? 2 : 4;
			if ((job.bb === 1) && (job.y.d >= 100000000)) {
				return A3($author$project$Main$completeJob, jid, job, model);
			} else {
				if ((!job.bb) && ((job.y.d >= 100000000) || (_Utils_cmp(
					$elm$core$List$length(job.x),
					maxAlts) > -1))) {
					return A3($author$project$Main$completeJob, jid, job, model);
				} else {
					var _v0 = job.n;
					switch (_v0.$) {
						case 0:
							if (_v0.a.b) {
								var _v1 = _v0.a;
								var u = _v1.a;
								var rest = _v1.b;
								var mode = A2($elm$core$String$contains, '/w/api.php', u) ? 'text' : 'media';
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3(
												$elm$core$Dict$insert,
												jid,
												_Utils_update(
													job,
													{
														n: $author$project$Main$CheckDirect(rest)
													}),
												model.g)
										}),
									A5($author$project$Main$fetchCmd, mode, jid, u, 0, model));
							} else {
								if ((job.bb === 1) && (job.y.d > 0)) {
									return A3($author$project$Main$completeJob, jid, job, model);
								} else {
									var $temp$jid = jid,
										$temp$job = _Utils_update(
										job,
										{
											n: $author$project$Main$CheckWikiApi(
												A2(
													$elm$core$List$concatMap,
													function (l) {
														return A3($author$project$Sources$Wiki$apiUrls, model.a9, l, job.E);
													},
													model.K))
										}),
										$temp$model = model;
									jid = $temp$jid;
									job = $temp$job;
									model = $temp$model;
									continue stepJob;
								}
							}
						case 1:
							if (_v0.a.b) {
								var _v2 = _v0.a;
								var wu = _v2.a;
								var rest = _v2.b;
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3(
												$elm$core$Dict$insert,
												jid,
												_Utils_update(
													job,
													{
														n: $author$project$Main$CheckWikiApi(rest)
													}),
												model.g)
										}),
									A5($author$project$Main$fetchCmd, 'text', jid, wu, 0, model));
							} else {
								if (!job.bb) {
									var $temp$jid = jid,
										$temp$job = _Utils_update(
										job,
										{
											n: $author$project$Main$CheckPrefixApi(
												A5($author$project$Sources$Wiki$prefixApiUrls, model.a9, model.S, model._, model.ar, job.E))
										}),
										$temp$model = model;
									jid = $temp$jid;
									job = $temp$job;
									model = $temp$model;
									continue stepJob;
								} else {
									var $temp$jid = jid,
										$temp$job = _Utils_update(
										job,
										{
											n: $author$project$Main$CheckWikiFiles(
												A2(
													$author$project$Main$expandFileUrls,
													model.K,
													A2($elm$core$List$take, 3, job.I)))
										}),
										$temp$model = model;
									jid = $temp$jid;
									job = $temp$job;
									model = $temp$model;
									continue stepJob;
								}
							}
						case 2:
							if (_v0.a.b) {
								var _v3 = _v0.a;
								var pu = _v3.a;
								var rest = _v3.b;
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3(
												$elm$core$Dict$insert,
												jid,
												_Utils_update(
													job,
													{
														n: $author$project$Main$CheckPrefixApi(rest)
													}),
												model.g)
										}),
									A5($author$project$Main$fetchCmd, 'text', jid, pu, 0, model));
							} else {
								var ranked = A5($author$project$Sources$Wiki$rankFiles, model.a9, model.S, model.ar, job.E, job.I);
								var $temp$jid = jid,
									$temp$job = _Utils_update(
									job,
									{
										n: $author$project$Main$CheckWikiFiles(
											A2(
												$author$project$Main$expandFileUrls,
												model.K,
												A2($elm$core$List$take, 4, ranked)))
									}),
									$temp$model = model;
								jid = $temp$jid;
								job = $temp$job;
								model = $temp$model;
								continue stepJob;
							}
						case 3:
							if (_v0.a.b) {
								var _v4 = _v0.a;
								var _v5 = _v4.a;
								var fn = _v5.a;
								var apiUrl = _v5.b;
								var rest = _v4.b;
								var nextJob = _Utils_update(
									job,
									{
										aa: fn,
										n: $author$project$Main$CheckWikiFiles(rest)
									});
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3($elm$core$Dict$insert, jid, nextJob, model.g)
										}),
									A5(
										$author$project$Main$fetchCmd,
										'text',
										jid,
										apiUrl,
										$elm$core$List$length(job.x),
										model));
							} else {
								return ((job.y.d > 0) || $elm$core$String$isEmpty(job.E.ap)) ? A3($author$project$Main$completeJob, jid, job, model) : _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3(
												$elm$core$Dict$insert,
												jid,
												_Utils_update(
													job,
													{
														n: $author$project$Main$CheckHomepageUrls(_List_Nil)
													}),
												model.g)
										}),
									A5($author$project$Main$fetchCmd, 'html', jid, job.E.ap, 0, model));
							}
						case 4:
							return $elm$core$String$isEmpty(job.E.ap) ? A3($author$project$Main$completeJob, jid, job, model) : _Utils_Tuple2(
								_Utils_update(
									model,
									{
										g: A3(
											$elm$core$Dict$insert,
											jid,
											_Utils_update(
												job,
												{
													n: $author$project$Main$CheckHomepageUrls(_List_Nil)
												}),
											model.g)
									}),
								A5($author$project$Main$fetchCmd, 'html', jid, job.E.ap, 0, model));
						default:
							if (_v0.a.b) {
								var _v6 = _v0.a;
								var u = _v6.a;
								var rest = _v6.b;
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											g: A3(
												$elm$core$Dict$insert,
												jid,
												_Utils_update(
													job,
													{
														aa: u,
														n: $author$project$Main$CheckHomepageUrls(rest)
													}),
												model.g)
										}),
									A5(
										$author$project$Main$fetchCmd,
										'media',
										jid,
										u,
										$elm$core$List$length(job.x),
										model));
							} else {
								return A3($author$project$Main$completeJob, jid, job, model);
							}
					}
				}
			}
		}
	});
var $elm$core$Set$Set_elm_builtin = $elm$core$Basics$identity;
var $elm$core$Set$empty = $elm$core$Dict$empty;
var $elm$core$Dict$fromList = function (assocs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, dict) {
				var key = _v0.a;
				var value = _v0.b;
				return A3($elm$core$Dict$insert, key, value, dict);
			}),
		$elm$core$Dict$empty,
		assocs);
};
var $elm$core$Set$insert = F2(
	function (key, _v0) {
		var dict = _v0;
		return A3($elm$core$Dict$insert, key, 0, dict);
	});
var $elm$core$Set$member = F2(
	function (key, _v0) {
		var dict = _v0;
		return A2($elm$core$Dict$member, key, dict);
	});
var $author$project$Overrides$isDuplicateFile = F3(
	function (iso2, file, ovs) {
		return A2(
			$elm$core$Set$member,
			_Utils_Tuple2(
				$elm$core$String$toLower(iso2),
				file),
			ovs.ae);
	});
var $elm$core$Basics$neq = _Utils_notEqual;
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
var $author$project$Dedup$filterFlagDuplicates = F3(
	function (iso2, overrides, cache) {
		var isoLower = $elm$core$String$toLower(iso2);
		var flagBySlug = $elm$core$Dict$fromList(
			A2(
				$elm$core$List$map,
				function (c) {
					return _Utils_Tuple2(c.bq, c);
				},
				A2(
					$elm$core$List$filter,
					function (c) {
						return (c.bb === 'flag') && (!c.bX);
					},
					cache)));
		var isFlagMatch = function (coat) {
			var _v4 = A2($elm$core$Dict$get, coat.bq, flagBySlug);
			if (_v4.$ === 1) {
				return false;
			} else {
				var flag = _v4.a;
				return ((!$elm$core$String$isEmpty(coat.au)) && _Utils_eq(coat.au, flag.au)) || ((!$elm$core$String$isEmpty(coat.aV)) && _Utils_eq(coat.aV, flag.aV));
			}
		};
		var step = F2(
			function (item, _v3) {
				var kept = _v3.a;
				var detected = _v3.b;
				return (item.bb !== 'coa') ? _Utils_Tuple2(
					A2($elm$core$List$cons, item, kept),
					detected) : (A3($author$project$Overrides$isDuplicateFile, isoLower, item.bT, overrides) ? _Utils_Tuple2(kept, detected) : (isFlagMatch(item) ? _Utils_Tuple2(
					kept,
					A2(
						$elm$core$List$cons,
						_Utils_Tuple2('@dup:' + (isoLower + (':' + item.bT)), '1'),
						detected)) : _Utils_Tuple2(
					A2($elm$core$List$cons, item, kept),
					detected)));
			});
		var _v0 = A3(
			$elm$core$List$foldl,
			step,
			_Utils_Tuple2(_List_Nil, _List_Nil),
			cache);
		var revKept = _v0.a;
		var revDetected = _v0.b;
		var uniqueDups = $elm$core$List$reverse(
			A3(
				$elm$core$List$foldl,
				F2(
					function (_v1, _v2) {
						var k = _v1.a;
						var v = _v1.b;
						var seen = _v2.a;
						var acc = _v2.b;
						return A2($elm$core$Set$member, k, seen) ? _Utils_Tuple2(seen, acc) : _Utils_Tuple2(
							A2($elm$core$Set$insert, k, seen),
							A2(
								$elm$core$List$cons,
								_Utils_Tuple2(k, v),
								acc));
					}),
				_Utils_Tuple2($elm$core$Set$empty, _List_Nil),
				$elm$core$List$reverse(revDetected)).b);
		return {
			bJ: $elm$core$List$reverse(revKept),
			b5: uniqueDups
		};
	});
var $elm$core$Dict$values = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, valueList) {
				return A2($elm$core$List$cons, value, valueList);
			}),
		_List_Nil,
		dict);
};
var $author$project$Main$mergeAlts = function (list) {
	var step = F2(
		function (alt, _v2) {
			var byKey = _v2.a;
			var noKey = _v2.b;
			if ($elm$core$String$isEmpty(alt.aV)) {
				return A2(
					$elm$core$List$any,
					function (a) {
						return _Utils_eq(a.bT, alt.bT);
					},
					noKey) ? _Utils_Tuple2(byKey, noKey) : _Utils_Tuple2(
					byKey,
					_Utils_ap(
						noKey,
						_List_fromArray(
							[alt])));
			} else {
				var _v1 = A2($elm$core$Dict$get, alt.aV, byKey);
				if (_v1.$ === 1) {
					return _Utils_Tuple2(
						A3($elm$core$Dict$insert, alt.aV, alt, byKey),
						noKey);
				} else {
					var prev = _v1.a;
					return (_Utils_cmp(alt.d, prev.d) > 0) ? _Utils_Tuple2(
						A3($elm$core$Dict$insert, alt.aV, alt, byKey),
						noKey) : _Utils_Tuple2(byKey, noKey);
				}
			}
		});
	var _v0 = A3(
		$elm$core$List$foldl,
		step,
		_Utils_Tuple2($elm$core$Dict$empty, _List_Nil),
		list);
	var keptMap = _v0.a;
	var rest = _v0.b;
	return A2(
		$elm$core$List$sortBy,
		function (a) {
			return -a.d;
		},
		_Utils_ap(
			$elm$core$Dict$values(keptMap),
			rest));
};
var $elm$core$List$drop = F2(
	function (n, list) {
		drop:
		while (true) {
			if (n <= 0) {
				return list;
			} else {
				if (!list.b) {
					return list;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs;
					n = $temp$n;
					list = $temp$list;
					continue drop;
				}
			}
		}
	});
var $elm$core$String$lines = _String_lines;
var $elm$core$String$slice = _String_slice;
var $elm$core$String$dropLeft = F2(
	function (n, string) {
		return (n < 1) ? string : A3(
			$elm$core$String$slice,
			n,
			$elm$core$String$length(string),
			string);
	});
var $author$project$Wikidata$stripLit = function (s) {
	var t = $elm$core$String$trim(s);
	var noLang = function () {
		var _v0 = A2($elm$core$String$split, '@', t);
		if ((_v0.b && _v0.b.b) && (!_v0.b.b.b)) {
			var lbl = _v0.a;
			var _v1 = _v0.b;
			return lbl;
		} else {
			return t;
		}
	}();
	return (A2($elm$core$String$startsWith, '\"', noLang) && A2($elm$core$String$endsWith, '\"', noLang)) ? A3($elm$core$String$slice, 1, -1, noLang) : noLang;
};
var $author$project$Wikidata$cleanRegion = function (raw) {
	var d = $author$project$Wikidata$stripLit(raw);
	var stripped = (A2($elm$core$String$startsWith, 'Okres ', d) || A2($elm$core$String$startsWith, 'okres ', d)) ? A2($elm$core$String$dropLeft, 6, d) : d;
	return $elm$core$String$isEmpty(stripped) ? '' : stripped;
};
var $author$project$Wikidata$cleanSite = function (raw) {
	var u = A3(
		$elm$core$String$replace,
		'>',
		'',
		A3(
			$elm$core$String$replace,
			'<',
			'',
			$elm$core$String$trim(raw)));
	return A2($elm$core$String$startsWith, 'http', u) ? u : '';
};
var $author$project$Wikidata$cleanWikiFile = function (raw) {
	var u = A3(
		$elm$core$String$replace,
		'>',
		'',
		A3(
			$elm$core$String$replace,
			'<',
			'',
			$elm$core$String$trim(raw)));
	return A2($elm$core$String$contains, 'wikimedia.org', u) ? A2(
		$elm$core$Maybe$withDefault,
		'',
		$elm$core$List$head(
			$elm$core$List$reverse(
				A2($elm$core$String$split, '/', u)))) : '';
};
var $author$project$Wikidata$extractTail = function (list) {
	if (list.b) {
		if (list.b.b) {
			if (list.b.b.b) {
				var c = list.a;
				var _v1 = list.b;
				var f = _v1.a;
				var _v2 = _v1.b;
				var s = _v2.a;
				return _Utils_Tuple3(c, f, s);
			} else {
				var c = list.a;
				var _v3 = list.b;
				var f = _v3.a;
				return _Utils_Tuple3(c, f, '');
			}
		} else {
			var c = list.a;
			return _Utils_Tuple3(c, '', '');
		}
	} else {
		return _Utils_Tuple3('', '', '');
	}
};
var $author$project$Wikidata$mergePlace = F2(
	function (newer, older) {
		return _Utils_update(
			older,
			{
				bK: $elm$core$String$isEmpty(older.bK) ? newer.bK : older.bK,
				bU: $elm$core$String$isEmpty(older.bU) ? newer.bU : older.bU,
				cg: $elm$core$String$isEmpty(older.cg) ? newer.cg : older.cg,
				ap: $elm$core$String$isEmpty(older.ap) ? newer.ap : older.ap,
				aU: ((newer.aU === 'town') || (older.aU === 'town')) ? 'town' : 'village'
			});
	});
var $elm$core$Tuple$pair = F2(
	function (a, b) {
		return _Utils_Tuple2(a, b);
	});
var $elm$core$String$toFloat = _String_toFloat;
var $author$project$Wikidata$parsePoint = function (raw) {
	var _v0 = A2($elm$core$String$split, 'Point(', raw);
	if (_v0.b && _v0.b.b) {
		var _v1 = _v0.b;
		var after = _v1.a;
		var _v2 = A2($elm$core$String$split, ')', after);
		if (_v2.b) {
			var coords = _v2.a;
			var _v3 = $elm$core$String$words(
				$elm$core$String$trim(coords));
			if ((_v3.b && _v3.b.b) && (!_v3.b.b.b)) {
				var lonS = _v3.a;
				var _v4 = _v3.b;
				var latS = _v4.a;
				return A3(
					$elm$core$Maybe$map2,
					$elm$core$Tuple$pair,
					$elm$core$String$toFloat(latS),
					$elm$core$String$toFloat(lonS));
			} else {
				return $elm$core$Maybe$Nothing;
			}
		} else {
			return $elm$core$Maybe$Nothing;
		}
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Wikidata$skAccents = $elm$core$Dict$fromList(
	_List_fromArray(
		[
			_Utils_Tuple2('á', 'a'),
			_Utils_Tuple2('ä', 'a'),
			_Utils_Tuple2('č', 'c'),
			_Utils_Tuple2('ď', 'd'),
			_Utils_Tuple2('é', 'e'),
			_Utils_Tuple2('í', 'i'),
			_Utils_Tuple2('ĺ', 'l'),
			_Utils_Tuple2('ľ', 'l'),
			_Utils_Tuple2('ň', 'n'),
			_Utils_Tuple2('ó', 'o'),
			_Utils_Tuple2('ô', 'o'),
			_Utils_Tuple2('ŕ', 'r'),
			_Utils_Tuple2('š', 's'),
			_Utils_Tuple2('ť', 't'),
			_Utils_Tuple2('ú', 'u'),
			_Utils_Tuple2('ý', 'y'),
			_Utils_Tuple2('ž', 'z')
		]));
var $author$project$Wikidata$slugify = function (s) {
	var mapChar = function (c) {
		return A2(
			$elm$core$Maybe$withDefault,
			($elm$core$Char$isAlphaNum(c) || ($elm$core$Char$toCode(c) >= 192)) ? c : '-',
			A2($elm$core$Dict$get, c, $author$project$Wikidata$skAccents));
	};
	var cleaned = A2(
		$elm$core$String$join,
		'-',
		A2(
			$elm$core$List$filter,
			A2($elm$core$Basics$composeL, $elm$core$Basics$not, $elm$core$String$isEmpty),
			A2(
				$elm$core$String$split,
				'-',
				A2(
					$elm$core$String$map,
					mapChar,
					$elm$core$String$toLower(s)))));
	return $elm$core$String$isEmpty(cleaned) ? 'place' : cleaned;
};
var $author$project$Wikidata$step = F2(
	function (line, acc) {
		var _v0 = A2($elm$core$String$split, '\t', line);
		if (((_v0.b && _v0.b.b) && _v0.b.b.b) && _v0.b.b.b.b) {
			var rawName = _v0.a;
			var _v1 = _v0.b;
			var rawCoord = _v1.a;
			var _v2 = _v1.b;
			var rawDist = _v2.a;
			var _v3 = _v2.b;
			var rawTown = _v3.a;
			var rest = _v3.b;
			var name = $author$project$Wikidata$stripLit(rawName);
			var _v4 = $author$project$Wikidata$extractTail(rest);
			var cRaw = _v4.a;
			var fRaw = _v4.b;
			var sRaw = _v4.c;
			if ($elm$core$String$isEmpty(name)) {
				return acc;
			} else {
				var _v5 = $author$project$Wikidata$parsePoint(rawCoord);
				if (_v5.$ === 1) {
					return acc;
				} else {
					var _v6 = _v5.a;
					var lat = _v6.a;
					var lon = _v6.b;
					var item = {
						bK: $author$project$Wikidata$cleanWikiFile(cRaw),
						bU: $author$project$Wikidata$cleanWikiFile(fRaw),
						bZ: lat,
						b0: lon,
						b3: name,
						cg: $author$project$Wikidata$cleanRegion(rawDist),
						ap: $author$project$Wikidata$cleanSite(sRaw),
						bq: $author$project$Wikidata$slugify(name),
						aU: A2($elm$core$String$contains, '1', rawTown) ? 'town' : 'village'
					};
					return A3(
						$elm$core$Dict$update,
						name,
						function (prev) {
							return $elm$core$Maybe$Just(
								A2(
									$elm$core$Maybe$withDefault,
									item,
									A2(
										$elm$core$Maybe$map,
										$author$project$Wikidata$mergePlace(item),
										prev)));
						},
						acc);
				}
			}
		} else {
			return acc;
		}
	});
var $author$project$Wikidata$normalizeRawTsv = function (raw) {
	return A2(
		$elm$core$List$sortBy,
		function (p) {
			return _Utils_Tuple3(
				(p.aU === 'town') ? 0 : 1,
				$elm$core$String$isEmpty(p.bK) ? 1 : 0,
				p.b3);
		},
		$elm$core$Dict$values(
			A3(
				$elm$core$List$foldl,
				$author$project$Wikidata$step,
				$elm$core$Dict$empty,
				A2(
					$elm$core$List$drop,
					1,
					$elm$core$String$lines(raw)))));
};
var $author$project$Overrides$empty = {ae: $elm$core$Set$empty, ag: $elm$core$Dict$empty, ak: $elm$core$Dict$empty, O: $elm$core$Dict$empty, an: $elm$core$Dict$empty, ao: $elm$core$Dict$empty};
var $author$project$Overrides$qualityFromString = function (raw) {
	var _v0 = $elm$core$String$toLower(
		$elm$core$String$trim(raw));
	switch (_v0) {
		case 'good':
			return $elm$core$Maybe$Just(0);
		case 'medium':
			return $elm$core$Maybe$Just(1);
		case 'low':
			return $elm$core$Maybe$Just(2);
		case 'verylow':
			return $elm$core$Maybe$Just(3);
		case 'noisy':
			return $elm$core$Maybe$Just(4);
		case 'missing':
			return $elm$core$Maybe$Just(5);
		default:
			return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Overrides$parseTwoCol = F3(
	function (k, v, acc) {
		if (A2($elm$core$String$startsWith, '@dup:', k)) {
			var _v0 = A2(
				$elm$core$String$split,
				':',
				A2($elm$core$String$dropLeft, 5, k));
			if (_v0.b) {
				var iso = _v0.a;
				var fileParts = _v0.b;
				var file = A2($elm$core$String$join, ':', fileParts);
				return ((v === '1') && ((!$elm$core$String$isEmpty(iso)) && (!$elm$core$String$isEmpty(file)))) ? _Utils_update(
					acc,
					{
						ae: A2(
							$elm$core$Set$insert,
							_Utils_Tuple2(
								$elm$core$String$toLower(iso),
								file),
							acc.ae)
					}) : acc;
			} else {
				return acc;
			}
		} else {
			if (A2($elm$core$String$startsWith, '@hash:', k)) {
				return A2(
					$elm$core$Maybe$withDefault,
					acc,
					A2(
						$elm$core$Maybe$map,
						function (q) {
							return _Utils_update(
								acc,
								{
									ag: A3(
										$elm$core$Dict$insert,
										A2($elm$core$String$dropLeft, 6, k),
										q,
										acc.ag)
								});
						},
						$author$project$Overrides$qualityFromString(v)));
			} else {
				if (A2($elm$core$String$startsWith, '@shape-rule:', k)) {
					return A2(
						$elm$core$Maybe$withDefault,
						acc,
						A2(
							$elm$core$Maybe$map,
							function (q) {
								return _Utils_update(
									acc,
									{
										ao: A3(
											$elm$core$Dict$insert,
											A2($elm$core$String$dropLeft, 12, k),
											q,
											acc.ao)
									});
							},
							$author$project$Overrides$qualityFromString(v)));
				} else {
					if (A2($elm$core$String$startsWith, '@rule:', k)) {
						return A2(
							$elm$core$Maybe$withDefault,
							acc,
							A2(
								$elm$core$Maybe$map,
								function (q) {
									return _Utils_update(
										acc,
										{
											an: A3(
												$elm$core$Dict$insert,
												A2($elm$core$String$dropLeft, 6, k),
												q,
												acc.an)
										});
								},
								$author$project$Overrides$qualityFromString(v)));
					} else {
						if (A2($elm$core$String$startsWith, '@', k)) {
							return acc;
						} else {
							return A2(
								$elm$core$Maybe$withDefault,
								acc,
								A2(
									$elm$core$Maybe$map,
									function (q) {
										return _Utils_update(
											acc,
											{
												O: A3($elm$core$Dict$insert, k, q, acc.O)
											});
									},
									$author$project$Overrides$qualityFromString(v)));
						}
					}
				}
			}
		}
	});
var $author$project$Overrides$parseLine = F2(
	function (rawLine, acc) {
		var line = $elm$core$String$trim(rawLine);
		if ($elm$core$String$isEmpty(line) || A2($elm$core$String$startsWith, '#', line)) {
			return acc;
		} else {
			var _v0 = A2($elm$core$String$split, '\t', line);
			if (_v0.b && _v0.b.b) {
				if (_v0.b.b.b) {
					var col1 = _v0.a;
					var _v1 = _v0.b;
					var col2 = _v1.a;
					var _v2 = _v1.b;
					var target = _v2.a;
					return (!$elm$core$String$isEmpty(
						$elm$core$String$trim(target))) ? _Utils_update(
						acc,
						{
							ak: A3(
								$elm$core$Dict$insert,
								_Utils_Tuple2(
									$elm$core$String$trim(col1),
									$elm$core$String$trim(col2)),
								$elm$core$String$trim(target),
								acc.ak)
						}) : A3(
						$author$project$Overrides$parseTwoCol,
						$elm$core$String$trim(col1),
						$elm$core$String$trim(col2),
						acc);
				} else {
					var col1 = _v0.a;
					var _v3 = _v0.b;
					var col2 = _v3.a;
					return A3(
						$author$project$Overrides$parseTwoCol,
						$elm$core$String$trim(col1),
						$elm$core$String$trim(col2),
						acc);
				}
			} else {
				return acc;
			}
		}
	});
var $author$project$Overrides$parseOverrides = function (tsv) {
	return A3(
		$elm$core$List$foldl,
		$author$project$Overrides$parseLine,
		$author$project$Overrides$empty,
		$elm$core$String$lines(tsv));
};
var $author$project$Learn$bump = F3(
	function (key, delta, dict) {
		return $elm$core$String$isEmpty(key) ? dict : A3(
			$elm$core$Dict$update,
			key,
			function (v) {
				return $elm$core$Maybe$Just(
					A2($elm$core$Maybe$withDefault, 0, v) + delta);
			},
			dict);
	});
var $author$project$Learn$applyRuleOverride = F2(
	function (ov, _v0) {
		var gB = _v0.a;
		var iB = _v0.b;
		var delta = (ov.ay === 'good') ? 3 : (A2(
			$elm$core$List$member,
			ov.ay,
			_List_fromArray(
				['noisy', 'missing', 'verylow'])) ? (-3) : 0);
		if (!delta) {
			return _Utils_Tuple2(gB, iB);
		} else {
			if (A2($elm$core$String$startsWith, '@shape-rule:', ov.b3)) {
				var parts = A2(
					$elm$core$String$split,
					'|',
					A2($elm$core$String$dropLeft, 12, ov.b3));
				var getTag = function (tagPref) {
					return A2(
						$elm$core$Maybe$withDefault,
						'',
						A2(
							$elm$core$Maybe$map,
							$elm$core$String$dropLeft(
								$elm$core$String$length(tagPref)),
							$elm$core$List$head(
								A2(
									$elm$core$List$filter,
									$elm$core$String$startsWith(tagPref),
									parts))));
				};
				var _v1 = _Utils_Tuple2(
					getTag('src:'),
					getTag('shape:'));
				var src = _v1.a;
				var shp = _v1.b;
				var upd = function (b) {
					return _Utils_update(
						b,
						{
							C: A3($author$project$Learn$bump, shp, delta, b.C),
							t: A3($author$project$Learn$bump, src, delta, b.t)
						});
				};
				return _Utils_Tuple2(
					upd(gB),
					upd(iB));
			} else {
				if (A2($elm$core$String$startsWith, '@rule:', ov.b3)) {
					var parts = A2(
						$elm$core$String$split,
						'|',
						A2($elm$core$String$dropLeft, 6, ov.b3));
					var getTag = function (tagPref) {
						return A2(
							$elm$core$Maybe$withDefault,
							'',
							A2(
								$elm$core$Maybe$map,
								$elm$core$String$dropLeft(
									$elm$core$String$length(tagPref)),
								$elm$core$List$head(
									A2(
										$elm$core$List$filter,
										$elm$core$String$startsWith(tagPref),
										parts))));
					};
					var _v2 = _Utils_Tuple3(
						getTag('src:'),
						getTag('pref:'),
						getTag('ext:'));
					var src = _v2.a;
					var pref = _v2.b;
					var ext = _v2.c;
					var cleanExt = (ext === 'none') ? '' : ext;
					var cleanPref = (pref === 'none') ? '' : pref;
					var upd = function (b) {
						return _Utils_update(
							b,
							{
								z: A3($author$project$Learn$bump, cleanExt, delta, b.z),
								B: A3($author$project$Learn$bump, cleanPref, delta, b.B),
								t: A3($author$project$Learn$bump, src, delta, b.t)
							});
					};
					return _Utils_Tuple2(
						upd(gB),
						upd(iB));
				} else {
					return _Utils_Tuple2(gB, iB);
				}
			}
		}
	});
var $author$project$Learn$bumpMany = F3(
	function (keys, delta, dict) {
		return A3(
			$elm$core$List$foldl,
			F2(
				function (k, acc) {
					return A3($author$project$Learn$bump, k, delta, acc);
				}),
			dict,
			keys);
	});
var $author$project$Learn$bumpBucket = F5(
	function (fn, shape, src, delta, b) {
		return {
			z: A3(
				$author$project$Learn$bump,
				$author$project$Learn$getExt(fn),
				delta,
				b.z),
			B: A3(
				$author$project$Learn$bump,
				$author$project$Learn$getPrefix(fn),
				delta,
				b.B),
			C: A3($author$project$Learn$bump, shape, delta, b.C),
			t: A3($author$project$Learn$bump, src, delta, b.t),
			J: A3(
				$author$project$Learn$bumpMany,
				$author$project$Learn$extractTokens(fn),
				delta,
				b.J)
		};
	});
var $elm$core$Basics$clamp = F3(
	function (low, high, number) {
		return (_Utils_cmp(number, low) < 0) ? low : ((_Utils_cmp(number, high) > 0) ? high : number);
	});
var $elm$core$Dict$map = F2(
	function (func, dict) {
		if (dict.$ === -2) {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		} else {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				key,
				A2(func, key, value),
				A2($elm$core$Dict$map, func, left),
				A2($elm$core$Dict$map, func, right));
		}
	});
var $author$project$Learn$clampBucket = function (b) {
	var clampVal = F2(
		function (_v1, v) {
			return A3($elm$core$Basics$clamp, -40, 60, v * 3);
		});
	return {
		z: A2($elm$core$Dict$map, clampVal, b.z),
		B: A2($elm$core$Dict$map, clampVal, b.B),
		C: A2($elm$core$Dict$map, clampVal, b.C),
		t: A2($elm$core$Dict$map, clampVal, b.t),
		J: A2(
			$elm$core$Dict$map,
			F2(
				function (_v0, v) {
					return A3($elm$core$Basics$clamp, -25, 35, v * 2);
				}),
			b.J)
	};
};
var $author$project$Learn$emptyBucket = {z: $elm$core$Dict$empty, B: $elm$core$Dict$empty, C: $elm$core$Dict$empty, t: $elm$core$Dict$empty, J: $elm$core$Dict$empty};
var $author$project$Learn$emptyWeights = {F: $elm$core$Dict$empty, G: $author$project$Learn$emptyBucket};
var $author$project$Learn$train = function (countries) {
	var stepCountry = F2(
		function (c, acc) {
			var ovDict = $elm$core$Dict$fromList(
				A2(
					$elm$core$List$map,
					function (o) {
						return _Utils_Tuple2(o.b3, o.ay);
					},
					c.aN));
			var stepPlace = F2(
				function (p, _v4) {
					var gB = _v4.a;
					var iB = _v4.b;
					var ovStatus = A2($elm$core$Dict$get, p.b3, ovDict);
					var isGood = _Utils_eq(
						ovStatus,
						$elm$core$Maybe$Just('good')) || (($elm$core$List$length(p.bD) > 1) && (p.ay === 'good'));
					var isBadOv = function () {
						if (!ovStatus.$) {
							var s = ovStatus.a;
							return A2(
								$elm$core$List$member,
								s,
								_List_fromArray(
									['noisy', 'missing', 'verylow']));
						} else {
							return false;
						}
					}();
					if (isBadOv && (!$elm$core$String$isEmpty(p.bT))) {
						return _Utils_Tuple2(
							A5($author$project$Learn$bumpBucket, p.bT, p.aC, p.aD, -2, gB),
							A5($author$project$Learn$bumpBucket, p.bT, p.aC, p.aD, -3, iB));
					} else {
						if (isGood && (!$elm$core$String$isEmpty(p.bT))) {
							var items = $elm$core$List$isEmpty(p.bD) ? _List_fromArray(
								[
									{as: true, bT: p.bT}
								]) : A2(
								$elm$core$List$map,
								function (a) {
									return {
										as: _Utils_eq(a, p.bT),
										bT: a
									};
								},
								p.bD);
							var applyItem = F2(
								function (it, _v2) {
									var gAcc = _v2.a;
									var iAcc = _v2.b;
									var d = it.as ? 2 : (-1);
									return _Utils_Tuple2(
										A5($author$project$Learn$bumpBucket, it.bT, p.aC, p.aD, d, gAcc),
										A5($author$project$Learn$bumpBucket, it.bT, p.aC, p.aD, d * 2, iAcc));
								});
							return A3(
								$elm$core$List$foldl,
								applyItem,
								_Utils_Tuple2(gB, iB),
								items);
						} else {
							return _Utils_Tuple2(gB, iB);
						}
					}
				});
			var _v0 = A3(
				$elm$core$List$foldl,
				$author$project$Learn$applyRuleOverride,
				_Utils_Tuple2(acc.G, $author$project$Learn$emptyBucket),
				c.aN);
			var gRule = _v0.a;
			var iRule = _v0.b;
			var _v1 = A3(
				$elm$core$List$foldl,
				stepPlace,
				_Utils_Tuple2(gRule, iRule),
				c.bk);
			var nextGlobal = _v1.a;
			var nextIso = _v1.b;
			return {
				F: A3(
					$elm$core$Dict$insert,
					c.a9,
					$author$project$Learn$clampBucket(nextIso),
					acc.F),
				G: nextGlobal
			};
		});
	var raw = A3($elm$core$List$foldl, stepCountry, $author$project$Learn$emptyWeights, countries);
	return {
		F: raw.F,
		G: $author$project$Learn$clampBucket(raw.G)
	};
};
var $author$project$Main$init = function (flags) {
	var places = $author$project$Wikidata$normalizeRawTsv(flags.bm);
	var queue = A2(
		$elm$core$List$concatMap,
		function (p) {
			return _List_fromArray(
				[
					_Utils_Tuple2(p, 0),
					_Utils_Tuple2(p, 1)
				]);
		},
		places);
	var parsedOverrides = $author$project$Overrides$parseOverrides(flags.bj);
	var langs = $elm$core$List$isEmpty(flags.K) ? _List_fromArray(
		[flags.bA]) : flags.K;
	var deduped = A3($author$project$Dedup$filterFlagDuplicates, flags.a9, parsedOverrides, flags.a2);
	var primaryCache = $elm$core$Dict$fromList(
		A2(
			$elm$core$List$map,
			function (c) {
				return _Utils_Tuple2(
					_Utils_Tuple2(c.bb, c.bq),
					c);
			},
			A2(
				$elm$core$List$filter,
				A2(
					$elm$core$Basics$composeL,
					$elm$core$Basics$not,
					function ($) {
						return $.bX;
					}),
				deduped.bJ)));
	var altCache = A3(
		$elm$core$List$foldl,
		F2(
			function (c, acc) {
				return A3(
					$elm$core$Dict$update,
					c.bq,
					function (prev) {
						return $elm$core$Maybe$Just(
							$author$project$Main$mergeAlts(
								_Utils_ap(
									A2($elm$core$Maybe$withDefault, _List_Nil, prev),
									_List_fromArray(
										[
											{bL: c.bT, bT: c.bT, d: c.d, aV: c.aV}
										]))));
					},
					acc);
			}),
		$elm$core$Dict$empty,
		A2(
			$elm$core$List$filter,
			function (c) {
				return c.bb === 'coa';
			},
			deduped.bJ));
	return A2(
		$author$project$Main$fillPool,
		_List_Nil,
		{
			aG: altCache,
			aH: primaryCache,
			_: flags._,
			ad: 0,
			af: 0,
			a9: flags.a9,
			S: flags.S,
			g: $elm$core$Dict$empty,
			T: flags.T,
			b5: deduped.b5,
			am: flags.am,
			aN: parsedOverrides,
			N: queue,
			bk: places,
			U: $elm$core$Dict$empty,
			aq: flags.aq,
			V: 0,
			W: (flags.W > 0) ? flags.W : 1000,
			ar: $author$project$Learn$train(flags.bw),
			K: langs
		});
};
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $elm$json$Json$Decode$list = _Json_decodeList;
var $elm$json$Json$Decode$value = _Json_decodeValue;
var $author$project$Main$recvEvent = _Platform_incomingPort('recvEvent', $elm$json$Json$Decode$value);
var $elm$json$Json$Decode$string = _Json_decodeString;
var $elm$json$Json$Decode$succeed = _Json_succeed;
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$json$Json$Decode$decodeString = _Json_runOnString;
var $author$project$Sources$Wiki$matchesKind = F2(
	function (kind, fn) {
		var l = $elm$core$String$toLower(fn);
		var isFlag = A2(
			$elm$core$List$any,
			function (fk) {
				return A2($elm$core$String$contains, fk, l);
			},
			_List_fromArray(
				['flag', 'vlajka', 'flagge', 'flaga', 'drapeau', 'bandera', 'banner', 'header', 'skyline', 'panorama', 'map']));
		return (!kind) ? ((!isFlag) && ($author$project$Sources$Wiki$hasHeraldicToken(l) || A2(
			$elm$core$List$any,
			function (k) {
				return A2($elm$core$String$contains, k, l);
			},
			_List_fromArray(
				['seal', 'emblem', 'logo'])))) : A2(
			$elm$core$List$any,
			function (fk) {
				return A2($elm$core$String$contains, fk, l);
			},
			_List_fromArray(
				['flag', 'vlajka', 'flagge', 'flaga', 'drapeau']));
	});
var $elm$core$Result$withDefault = F2(
	function (def, result) {
		if (!result.$) {
			var a = result.a;
			return a;
		} else {
			return def;
		}
	});
var $author$project$Sources$Wiki$decodeAllImages = function (jsonBody) {
	var searchImgs = A2(
		$elm$core$List$map,
		function (t) {
			return A2($elm$core$String$startsWith, 'File:', t) ? A2($elm$core$String$dropLeft, 5, t) : t;
		},
		A2(
			$elm$core$Result$withDefault,
			_List_Nil,
			A2(
				$elm$json$Json$Decode$decodeString,
				A2(
					$elm$json$Json$Decode$at,
					_List_fromArray(
						['query', 'search']),
					$elm$json$Json$Decode$list(
						A2($elm$json$Json$Decode$field, 'title', $elm$json$Json$Decode$string))),
				jsonBody)));
	var allImgs = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeString,
			A2(
				$elm$json$Json$Decode$at,
				_List_fromArray(
					['query', 'allimages']),
				$elm$json$Json$Decode$list(
					A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string))),
			jsonBody));
	return A2(
		$elm$core$List$filter,
		A2($elm$core$Basics$composeL, $elm$core$Basics$not, $author$project$Sources$Wiki$isIgnored),
		A2(
			$elm$core$List$filter,
			$author$project$Sources$Wiki$matchesKind(0),
			_Utils_ap(allImgs, searchImgs)));
};
var $elm$json$Json$Decode$fail = _Json_fail;
var $elm$json$Json$Decode$index = _Json_decodeIndex;
var $elm$json$Json$Decode$keyValuePairs = _Json_decodeKeyValuePairs;
var $elm$json$Json$Decode$map3 = _Json_map3;
var $elm$json$Json$Decode$oneOf = _Json_oneOf;
var $author$project$Sources$Wiki$decodeImageInfo = F2(
	function (minScore, jsonBody) {
		var infoDec = A4(
			$elm$json$Json$Decode$map3,
			F3(
				function (u, w, h) {
					return {a7: h, bx: u, by: w};
				}),
			A2($elm$json$Json$Decode$field, 'url', $elm$json$Json$Decode$string),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'width', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(0)
					])),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'height', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(0)
					])));
		var pagesDec = A2(
			$elm$json$Json$Decode$at,
			_List_fromArray(
				['query', 'pages']),
			$elm$json$Json$Decode$keyValuePairs(
				$elm$json$Json$Decode$oneOf(
					_List_fromArray(
						[
							A2(
							$elm$json$Json$Decode$field,
							'imageinfo',
							A2($elm$json$Json$Decode$index, 0, infoDec)),
							$elm$json$Json$Decode$fail('no info')
						]))));
		var _v0 = A2($elm$json$Json$Decode$decodeString, pagesDec, jsonBody);
		if ((!_v0.$) && _v0.a.b) {
			var _v1 = _v0.a;
			var _v2 = _v1.a;
			var info = _v2.b;
			var score = A2(
				$elm$core$String$endsWith,
				'.svg',
				$elm$core$String$toLower(info.bx)) ? 100000000 : (info.by * info.a7);
			return (_Utils_cmp(score, minScore) > 0) ? $elm$core$Maybe$Just(
				{aD: 'wikimedia_imageinfo', bx: info.bx}) : $elm$core$Maybe$Nothing;
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$json$Json$Decode$decodeValue = _Json_run;
var $author$project$Sources$Homepage$extractAttr = F2(
	function (marker, html) {
		var endChar = A2($elm$core$String$endsWith, '\"', marker) ? '\"' : '\'';
		return A2(
			$elm$core$List$filterMap,
			function (part) {
				return $elm$core$List$head(
					A2($elm$core$String$split, endChar, part));
			},
			A2(
				$elm$core$List$drop,
				1,
				A2($elm$core$String$split, marker, html)));
	});
var $author$project$Sources$Homepage$extractOrigin = function (u) {
	var _v0 = A2($elm$core$String$split, '://', u);
	if (_v0.b && _v0.b.b) {
		var proto = _v0.a;
		var _v1 = _v0.b;
		var rest = _v1.a;
		return proto + ('://' + A2(
			$elm$core$Maybe$withDefault,
			'',
			$elm$core$List$head(
				A2($elm$core$String$split, '/', rest))));
	} else {
		return u;
	}
};
var $author$project$Sources$Homepage$isRelevantAsset = F2(
	function (kind, url) {
		var l = $elm$core$String$toLower(url);
		var keywords = function () {
			if (!kind) {
				return _List_fromArray(
					['erb', 'znak', 'pecat', 'crest', 'coat', 'portals_pictures']);
			} else {
				return _List_fromArray(
					['vlajka', 'flag', 'portals_pictures']);
			}
		}();
		var isImg = A2(
			$elm$core$List$any,
			function (ext) {
				return A2($elm$core$String$endsWith, ext, l);
			},
			_List_fromArray(
				['.svg', '.png', '.jpg', '.jpeg', '.webp']));
		var blocked = A2(
			$elm$core$List$any,
			function (b) {
				return A2($elm$core$String$contains, b, l);
			},
			_List_fromArray(
				['flag-sk', 'flag-en', 'logo-webex', 'logo_sk_gc', 'cookie', 'banner', 'plagat', 'oznam', 'pozvanka', 'header', 'slider', 'uvod']));
		return isImg && ((!blocked) && A2(
			$elm$core$List$any,
			function (k) {
				return A2($elm$core$String$contains, k, l);
			},
			keywords));
	});
var $author$project$Sources$Homepage$resolveUrl = F2(
	function (origin, raw) {
		var clean = A2(
			$elm$core$Maybe$withDefault,
			'',
			$elm$core$List$head(
				A2(
					$elm$core$String$split,
					'?',
					$elm$core$String$trim(raw))));
		return (A2($elm$core$String$startsWith, 'http://', clean) || A2($elm$core$String$startsWith, 'https://', clean)) ? clean : (A2($elm$core$String$startsWith, '//', clean) ? ('https:' + clean) : (A2($elm$core$String$startsWith, '/', clean) ? _Utils_ap(origin, clean) : (origin + ('/' + clean))));
	});
var $author$project$Sources$Homepage$extractCandidates = F3(
	function (kind, siteUrl, html) {
		var origin = $author$project$Sources$Homepage$extractOrigin(siteUrl);
		var lower = $elm$core$String$toLower(html);
		return (A2($elm$core$String$contains, 'hcaptcha', lower) || (A2($elm$core$String$contains, 'bezpečnostné overenie', lower) || A2($elm$core$String$contains, 'cf-browser-verification', lower))) ? _List_Nil : A2(
			$elm$core$List$map,
			function (u) {
				return {aD: 'municipal_homepage', bx: u};
			},
			A2(
				$elm$core$List$take,
				4,
				A3(
					$elm$core$List$foldl,
					F2(
						function (x, acc) {
							return A2($elm$core$List$member, x, acc) ? acc : _Utils_ap(
								acc,
								_List_fromArray(
									[x]));
						}),
					_List_Nil,
					A2(
						$elm$core$List$filter,
						$author$project$Sources$Homepage$isRelevantAsset(kind),
						A2(
							$elm$core$List$map,
							$author$project$Sources$Homepage$resolveUrl(origin),
							_Utils_ap(
								A2($author$project$Sources$Homepage$extractAttr, 'src=\"', html),
								_Utils_ap(
									A2($author$project$Sources$Homepage$extractAttr, 'src=\'', html),
									A2($author$project$Sources$Homepage$extractAttr, 'href=\"', html))))))));
	});
var $elm$json$Json$Decode$map2 = _Json_map2;
var $author$project$Sources$Wiki$extractCandidates = F2(
	function (kind, jsonBody) {
		var dec = A2(
			$elm$json$Json$Decode$at,
			_List_fromArray(
				['parse']),
			A3(
				$elm$json$Json$Decode$map2,
				$elm$core$Tuple$pair,
				$elm$json$Json$Decode$oneOf(
					_List_fromArray(
						[
							A2(
							$elm$json$Json$Decode$at,
							_List_fromArray(
								['text', '*']),
							$elm$json$Json$Decode$string),
							$elm$json$Json$Decode$succeed('')
						])),
				$elm$json$Json$Decode$oneOf(
					_List_fromArray(
						[
							A2(
							$elm$json$Json$Decode$field,
							'images',
							$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
							$elm$json$Json$Decode$succeed(_List_Nil)
						]))));
		var _v0 = A2($elm$json$Json$Decode$decodeString, dec, jsonBody);
		if (_v0.$ === 1) {
			return _List_Nil;
		} else {
			var _v1 = _v0.a;
			var html = _v1.a;
			var images = _v1.b;
			var thumbs = A2(
				$elm$core$List$filterMap,
				function (c) {
					var _v2 = A2($elm$core$String$split, '/', c);
					if ((_v2.b && _v2.b.b) && _v2.b.b.b) {
						var _v3 = _v2.b;
						var _v4 = _v3.b;
						var file = _v4.a;
						return $elm$core$Maybe$Just(file);
					} else {
						return $elm$core$Maybe$Nothing;
					}
				},
				A2(
					$elm$core$List$drop,
					1,
					A2($elm$core$String$split, '/thumb/', html)));
			return A3(
				$elm$core$List$foldl,
				F2(
					function (x, acc) {
						return A2($elm$core$List$member, x, acc) ? acc : _Utils_ap(
							acc,
							_List_fromArray(
								[x]));
					}),
				_List_Nil,
				A2(
					$elm$core$List$filter,
					A2($elm$core$Basics$composeL, $elm$core$Basics$not, $author$project$Sources$Wiki$isIgnored),
					A2(
						$elm$core$List$filter,
						$author$project$Sources$Wiki$matchesKind(kind),
						_Utils_ap(thumbs, images))));
		}
	});
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Main$update = F2(
	function (_v0, model) {
		var val = _v0;
		var jid = A2(
			$elm$core$Result$withDefault,
			'',
			A2(
				$elm$json$Json$Decode$decodeValue,
				A2($elm$json$Json$Decode$field, 'jid', $elm$json$Json$Decode$string),
				val));
		var body = A2(
			$elm$core$Result$withDefault,
			'',
			A2(
				$elm$json$Json$Decode$decodeValue,
				A2($elm$json$Json$Decode$field, 'body', $elm$json$Json$Decode$string),
				val));
		var _v1 = A2($elm$core$Dict$get, jid, model.g);
		if (_v1.$ === 1) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var job = _v1.a;
			var _v2 = A2(
				$elm$json$Json$Decode$decodeValue,
				A2($elm$json$Json$Decode$field, 'type', $elm$json$Json$Decode$string),
				val);
			_v2$3:
			while (true) {
				if (!_v2.$) {
					switch (_v2.a) {
						case 'text':
							var _v3 = job.n;
							switch (_v3.$) {
								case 1:
									return A3(
										$author$project$Main$stepJob,
										jid,
										_Utils_update(
											job,
											{
												I: _Utils_ap(
													job.I,
													A2($author$project$Sources$Wiki$extractCandidates, job.bb, body))
											}),
										model);
								case 2:
									return A3(
										$author$project$Main$stepJob,
										jid,
										_Utils_update(
											job,
											{
												I: _Utils_ap(
													job.I,
													$author$project$Sources$Wiki$decodeAllImages(body))
											}),
										model);
								default:
									var _v4 = A2($author$project$Sources$Wiki$decodeImageInfo, 0, body);
									if (!_v4.$) {
										var cand = _v4.a;
										return _Utils_Tuple2(
											model,
											A5(
												$author$project$Main$fetchCmd,
												'media',
												jid,
												cand.bx,
												$elm$core$List$length(job.x),
												model));
									} else {
										return A3($author$project$Main$stepJob, jid, job, model);
									}
							}
						case 'html':
							return A3(
								$author$project$Main$stepJob,
								jid,
								_Utils_update(
									job,
									{
										n: $author$project$Main$CheckHomepageUrls(
											A2(
												$elm$core$List$map,
												function ($) {
													return $.bx;
												},
												A3($author$project$Sources$Homepage$extractCandidates, job.bb, job.E.ap, body)))
									}),
								model);
						case 'media':
							var vKey = A2(
								$elm$core$Result$withDefault,
								'',
								A2(
									$elm$json$Json$Decode$decodeValue,
									A2($elm$json$Json$Decode$field, 'visualKey', $elm$json$Json$Decode$string),
									val));
							var sc = A2(
								$elm$core$Result$withDefault,
								0,
								A2(
									$elm$json$Json$Decode$decodeValue,
									A2($elm$json$Json$Decode$field, 'score', $elm$json$Json$Decode$int),
									val));
							var p = A2(
								$elm$core$Result$withDefault,
								'',
								A2(
									$elm$json$Json$Decode$decodeValue,
									A2($elm$json$Json$Decode$field, 'path', $elm$json$Json$Decode$string),
									val));
							var fname = A2(
								$elm$core$Maybe$withDefault,
								'',
								$elm$core$List$head(
									$elm$core$List$reverse(
										A2($elm$core$String$split, '/', p))));
							var nextAlts = ((!job.bb) && ((sc > 0) && (!$elm$core$String$isEmpty(fname)))) ? $author$project$Main$mergeAlts(
								_Utils_ap(
									job.x,
									_List_fromArray(
										[
											{bL: job.aa, bT: fname, d: sc, aV: vKey}
										]))) : job.x;
							var dim = A2(
								$elm$core$Result$withDefault,
								'0x0',
								A2(
									$elm$json$Json$Decode$decodeValue,
									A2($elm$json$Json$Decode$field, 'dim', $elm$json$Json$Decode$string),
									val));
							var cHash = A2(
								$elm$core$Result$withDefault,
								'',
								A2(
									$elm$json$Json$Decode$decodeValue,
									A2($elm$json$Json$Decode$field, 'contentHash', $elm$json$Json$Decode$string),
									val));
							var best = (_Utils_cmp(sc, job.y.d) > 0) ? {au: cHash, ac: dim, aO: p, d: sc} : job.y;
							return A3(
								$author$project$Main$stepJob,
								jid,
								_Utils_update(
									job,
									{x: nextAlts, y: best}),
								model);
						default:
							break _v2$3;
					}
				} else {
					break _v2$3;
				}
			}
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		}
	});
var $elm$core$Platform$worker = _Platform_worker;
var $author$project$Main$main = $elm$core$Platform$worker(
	{
		bW: $author$project$Main$init,
		cm: function (_v0) {
			return $author$project$Main$recvEvent($elm$core$Basics$identity);
		},
		cq: $author$project$Main$update
	});
_Platform_export({'Main':{'init':$author$project$Main$main(
	A2(
		$elm$json$Json$Decode$andThen,
		function (wikiLangs) {
			return A2(
				$elm$json$Json$Decode$andThen,
				function (wikiLang) {
					return A2(
						$elm$json$Json$Decode$andThen,
						function (trainingData) {
							return A2(
								$elm$json$Json$Decode$andThen,
								function (targetGood) {
									return A2(
										$elm$json$Json$Decode$andThen,
										function (slow) {
											return A2(
												$elm$json$Json$Decode$andThen,
												function (refresh) {
													return A2(
														$elm$json$Json$Decode$andThen,
														function (rawTsv) {
															return A2(
																$elm$json$Json$Decode$andThen,
																function (overridesTsv) {
																	return A2(
																		$elm$json$Json$Decode$andThen,
																		function (offline) {
																			return A2(
																				$elm$json$Json$Decode$andThen,
																				function (limit) {
																					return A2(
																						$elm$json$Json$Decode$andThen,
																						function (iso3) {
																							return A2(
																								$elm$json$Json$Decode$andThen,
																								function (iso2) {
																									return A2(
																										$elm$json$Json$Decode$andThen,
																										function (existingCache) {
																											return A2(
																												$elm$json$Json$Decode$andThen,
																												function (coatPrefixes) {
																													return $elm$json$Json$Decode$succeed(
																														{_: coatPrefixes, a2: existingCache, a9: iso2, S: iso3, T: limit, am: offline, bj: overridesTsv, bm: rawTsv, ce: refresh, aq: slow, W: targetGood, bw: trainingData, bA: wikiLang, K: wikiLangs});
																												},
																												A2(
																													$elm$json$Json$Decode$field,
																													'coatPrefixes',
																													$elm$json$Json$Decode$list($elm$json$Json$Decode$string)));
																										},
																										A2(
																											$elm$json$Json$Decode$field,
																											'existingCache',
																											$elm$json$Json$Decode$list(
																												A2(
																													$elm$json$Json$Decode$andThen,
																													function (visualKey) {
																														return A2(
																															$elm$json$Json$Decode$andThen,
																															function (slug) {
																																return A2(
																																	$elm$json$Json$Decode$andThen,
																																	function (score) {
																																		return A2(
																																			$elm$json$Json$Decode$andThen,
																																			function (path) {
																																				return A2(
																																					$elm$json$Json$Decode$andThen,
																																					function (kind) {
																																						return A2(
																																							$elm$json$Json$Decode$andThen,
																																							function (isAlt) {
																																								return A2(
																																									$elm$json$Json$Decode$andThen,
																																									function (file) {
																																										return A2(
																																											$elm$json$Json$Decode$andThen,
																																											function (dim) {
																																												return A2(
																																													$elm$json$Json$Decode$andThen,
																																													function (contentHash) {
																																														return $elm$json$Json$Decode$succeed(
																																															{au: contentHash, ac: dim, bT: file, bX: isAlt, bb: kind, aO: path, d: score, bq: slug, aV: visualKey});
																																													},
																																													A2($elm$json$Json$Decode$field, 'contentHash', $elm$json$Json$Decode$string));
																																											},
																																											A2($elm$json$Json$Decode$field, 'dim', $elm$json$Json$Decode$string));
																																									},
																																									A2($elm$json$Json$Decode$field, 'file', $elm$json$Json$Decode$string));
																																							},
																																							A2($elm$json$Json$Decode$field, 'isAlt', $elm$json$Json$Decode$bool));
																																					},
																																					A2($elm$json$Json$Decode$field, 'kind', $elm$json$Json$Decode$string));
																																			},
																																			A2($elm$json$Json$Decode$field, 'path', $elm$json$Json$Decode$string));
																																	},
																																	A2($elm$json$Json$Decode$field, 'score', $elm$json$Json$Decode$int));
																															},
																															A2($elm$json$Json$Decode$field, 'slug', $elm$json$Json$Decode$string));
																													},
																													A2($elm$json$Json$Decode$field, 'visualKey', $elm$json$Json$Decode$string)))));
																								},
																								A2($elm$json$Json$Decode$field, 'iso2', $elm$json$Json$Decode$string));
																						},
																						A2($elm$json$Json$Decode$field, 'iso3', $elm$json$Json$Decode$string));
																				},
																				A2($elm$json$Json$Decode$field, 'limit', $elm$json$Json$Decode$int));
																		},
																		A2($elm$json$Json$Decode$field, 'offline', $elm$json$Json$Decode$bool));
																},
																A2($elm$json$Json$Decode$field, 'overridesTsv', $elm$json$Json$Decode$string));
														},
														A2($elm$json$Json$Decode$field, 'rawTsv', $elm$json$Json$Decode$string));
												},
												A2($elm$json$Json$Decode$field, 'refresh', $elm$json$Json$Decode$bool));
										},
										A2($elm$json$Json$Decode$field, 'slow', $elm$json$Json$Decode$bool));
								},
								A2($elm$json$Json$Decode$field, 'targetGood', $elm$json$Json$Decode$int));
						},
						A2(
							$elm$json$Json$Decode$field,
							'trainingData',
							$elm$json$Json$Decode$list(
								A2(
									$elm$json$Json$Decode$andThen,
									function (places) {
										return A2(
											$elm$json$Json$Decode$andThen,
											function (overrides) {
												return A2(
													$elm$json$Json$Decode$andThen,
													function (iso2) {
														return $elm$json$Json$Decode$succeed(
															{a9: iso2, aN: overrides, bk: places});
													},
													A2($elm$json$Json$Decode$field, 'iso2', $elm$json$Json$Decode$string));
											},
											A2(
												$elm$json$Json$Decode$field,
												'overrides',
												$elm$json$Json$Decode$list(
													A2(
														$elm$json$Json$Decode$andThen,
														function (quality) {
															return A2(
																$elm$json$Json$Decode$andThen,
																function (name) {
																	return $elm$json$Json$Decode$succeed(
																		{b3: name, ay: quality});
																},
																A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string));
														},
														A2($elm$json$Json$Decode$field, 'quality', $elm$json$Json$Decode$string)))));
									},
									A2(
										$elm$json$Json$Decode$field,
										'places',
										$elm$json$Json$Decode$list(
											A2(
												$elm$json$Json$Decode$andThen,
												function (source) {
													return A2(
														$elm$json$Json$Decode$andThen,
														function (shape) {
															return A2(
																$elm$json$Json$Decode$andThen,
																function (quality) {
																	return A2(
																		$elm$json$Json$Decode$andThen,
																		function (name) {
																			return A2(
																				$elm$json$Json$Decode$andThen,
																				function (file) {
																					return A2(
																						$elm$json$Json$Decode$andThen,
																						function (alternatives) {
																							return $elm$json$Json$Decode$succeed(
																								{bD: alternatives, bT: file, b3: name, ay: quality, aC: shape, aD: source});
																						},
																						A2(
																							$elm$json$Json$Decode$field,
																							'alternatives',
																							$elm$json$Json$Decode$list($elm$json$Json$Decode$string)));
																				},
																				A2($elm$json$Json$Decode$field, 'file', $elm$json$Json$Decode$string));
																		},
																		A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string));
																},
																A2($elm$json$Json$Decode$field, 'quality', $elm$json$Json$Decode$string));
														},
														A2($elm$json$Json$Decode$field, 'shape', $elm$json$Json$Decode$string));
												},
												A2($elm$json$Json$Decode$field, 'source', $elm$json$Json$Decode$string))))))));
				},
				A2($elm$json$Json$Decode$field, 'wikiLang', $elm$json$Json$Decode$string));
		},
		A2(
			$elm$json$Json$Decode$field,
			'wikiLangs',
			$elm$json$Json$Decode$list($elm$json$Json$Decode$string))))(0)}});}(this));